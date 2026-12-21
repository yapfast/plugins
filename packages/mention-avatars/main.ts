import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  clone,
  equal,
  filter as filterValue,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  map as mapOptional,
  parse as parseInteger,
  remove,
  split as splitText,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, Picture, redecorate } from "../../kit/index";
import { is_snowflake, person_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KNOWN = 4000;

/** The avatar `url` at a size that suits a line of text, when it is on Discord's CDN; `undefined` for anything else, which a decoration may not use. */
export function small(url: string) {
  const lower = url.toLowerCase();
  if (!(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")))
    return;
  if ([...url].some(isWhitespace) || url.length > 2000) return;
  const bare = splitText(url, ["?", "#"]).next() ?? url;
  return `${bare}?size=32`;
}

/** Discord's default avatar for an account with no picture of its own, as Discord picks it for the new usernames: `(id >> 22) % 6`. */
export function defaultAvatar(id: string) {
  const number = parseInteger(id);
  if (number == null) return;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(number / 4194304) % 6}.png`;
}

/** The ids of the people a message mentions, `<@id>` or `<@!id>` in its raw text, in order and once each; role (`<@&id>`) and channel mentions aren't people. */
export function mentioned(raw: string) {
  const ids = new Set<string>();
  for (const [, id] of raw.matchAll(/<@!?(\d+)>/g)) if (is_snowflake(id)) ids.add(id);
  return [...ids];
}

export const SEGMENTED: [string, string, string, [string, string][]][] = [
  [
    "position",
    "Where the avatar goes",
    "Before the name is where Discord puts its own.",
    [
      ["before", "Before the name"],
      ["after", "After the name"],
    ],
  ],
  [
    "fallback",
    "People Yapfast has no picture of",
    "A mention of someone Yapfast knows nothing about (they are in no list you've opened and haven't written) can show Discord's default avatar (not their own), or nothing.",
    [
      ["none", "Nothing"],
      ["default", "Discord's default"],
    ],
  ],
];

export class Person {
  /** Their name to show on hover. */
  name = "";

  /** Their avatar's address on Discord's CDN, when Yapfast gave one. */
  avatar: string | undefined = undefined;
  bot = false;
}

const host = new Host();
const people: Record<string, Person> = Object.create(null);

/** Who each message mentions, by message id, once it has been read. */
const mentions: Record<string, string[]> = Object.create(null);

/** Messages and people already asked about, so each is asked once. */
const asked: string[] = [];
let me: string | undefined = undefined;

function forgetSome() {
  if (Object.keys(mentions).length >= KNOWN) {
    const drop = Object.keys(mentions).slice(0, Math.trunc(KNOWN / 4));
    for (const id of drop) {
      delete mentions[id];
    }
  }
  if (Object.keys(people).length >= KNOWN) {
    const drop = Object.keys(people).slice(0, Math.trunc(KNOWN / 4));
    for (const id of drop) {
      delete people[id];
      remove(asked, `person:${id}`);
    }
  }
}

function learnView(view: Json) {
  const match = filterValue(mapOptional(asString(getField(view, "id")), person_id), (id) => is_snowflake(id));
  if (match == null) return false;
  const id = match;
  forgetSome();
  const person = (people[id] ??= new Person());
  const before = clone(person);
  for (const key of ["display_name", "name", "username"]) {
    const name = asString(getField(view, key))?.trim();
    if (name) {
      person.name = name;
      break;
    }
  }
  if (getField(view, "bot") === true) {
    person.bot = true;
  }
  const resolved = andThen(asString(getField(view, "avatar")), small);
  if (resolved != null) {
    const avatar = resolved;
    person.avatar = avatar;
  }
  return !equal(person, before);
}

/** Reads who a message mentions from its raw text, and asks for the people it hasn't a picture of; whether the row's answer may change. */
function learnMessage(message: string, raw: string) {
  const ids = mentioned(raw);
  if (equal(mentions[message], ids)) return false;
  forgetSome();
  for (const id of ids) {
    want(id);
  }
  mentions[message] = ids;
  return true;
}

/** Asks `people.get` for someone not asked about yet. */
function want(id: string) {
  if (matchesValue(people[id], (person) => person.avatar != null) || !insert(asked, `person:${id}`)) return;
  ask(
    "people.get",
    {
      person: id,
    },
    `person:${id}`,
  );
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** An answer, at once or later; whether it taught anything new. */
function handleReply(tag: string, answer: Answer) {
  if (!hasField(answer, "ok")) return false;
  const value = answer.ok;
  if (tag === "me") {
    const match = filterValue(asString(getField(value, "id")), (id) => is_snowflake(id));
    if (match != null) {
      const id = match;
      me = id;
    }
    return learnView(value);
  }
  if (tag.startsWith("person:")) return learnView(value);
  return false;
}

function decorate(request: DecorateRequest) {
  if (request.own && !host.boolean("own_messages")) return;
  if (!request.body.includes("@")) return;
  if (!Object.hasOwn(mentions, request.message) && request.body_raw.length !== 0) {
    learnMessage(request.message, request.body_raw);
  }
  const ids = mentions[request.message];
  if (!ids) return;
  const after = host.string("position") === "after";
  const fallback = host.string("fallback") === "default";
  const own = host.boolean("own");
  const bots = host.boolean("bots");
  const tooltip = host.boolean("tooltip");
  const pictures = [];
  for (const id of ids) {
    if (pictures.length === Picture.MAX) break;
    const person = people[id] ?? "";
    if ((!own && me === asString(id)) || (!bots && person.bot)) continue;
    const src = person.avatar ?? (fallback ? defaultAvatar(id) : undefined);
    if (src == null) continue;
    let picture = Picture.at_mention(src, id).withRound(true).withAfter(after);
    if (tooltip && (person.name?.length ?? 0) > 0) {
      picture = picture.tip(ui.clip(person.name, 64));
    }
    pictures.push(picture);
  }
  return Object.assign(new Decoration(), {
    pictures,
  }).intoAnswer();
}

/** The settings page: the two choices as segmented controls and the manifest's form, in two groups. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const avatar = SEGMENTED.map((item) => {
    const key = item[0];
    const label = item[1];
    const description = item[2];
    const options = item[3];
    const words = options.map((nextItem) => nextItem[1]);
    const now = host.string(key);
    const chosen = (options.find((nextItem) => {
      const value = nextItem[0];
      return value === now;
    }) ?? options[0])[1];
    return ui.row([ui.setting(label, description, ui.segmented(`seg.${key}`, words, chosen))]);
  });
  avatar.push(form(["tooltip"]));
  const rows = ui.group("The avatar", avatar);
  rows.push(...ui.group("Whose mentions", [form(["own", "bots", "own_messages"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  let changed = touched;
  for (const [tag, answer] of answers.replies) {
    changed = handleReply(tag, answer) || changed;
  }
  if (touched) {
    page();
  }
  if (changed) {
    redecorate();
  }
}

function handleEvent(event: Event) {
  if (event.kind !== "message_create" && event.kind !== "message_update") return;
  const message = event.payload;
  if (!("author" in message)) return;
  learnView(message.author);
  if (learnMessage(message.id, message.body_raw || message.body) && event.kind === "message_update")
    redecorate();
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
    ask("account.me", {}, "me");
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        const match = SEGMENTED.find(([key]) => id === "seg." + key);
        if (match) {
          const [key, , , options] = match;
          const chosen = options.find(([, label]) => label === value)?.[0];
          if (chosen != null) {
            host.set(key, chosen);
            redecorate();
          }
        }
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
