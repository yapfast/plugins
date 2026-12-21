import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, Picture, redecorate } from "../../kit/index";
import { is_snowflake, person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KNOWN = 4000;

/** The avatar `url` at a size that suits a line of text, when it is on Discord's CDN; `undefined` for anything else, which a decoration may not use. */
export function small(url: string) {
  const lower = url.toLowerCase();
  if (!(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")))
    return;
  if (h.any(h.chars(url), h.is_whitespace) || url.length > 2000) return;
  const bare = h.split(url, ["?", "#"]).next() ?? url;
  return `${bare}?size=32`;
}

/** Discord's default avatar for an account with no picture of its own, as Discord picks it for the new usernames: `(id >> 22) % 6`. */
export function defaultAvatar(id: string) {
  try {
    const number = h.requireValue(h.ok(h.parse(id)));
    return `https://cdn.discordapp.com/embed/avatars/${Math.floor(number / 4194304) % 6}.png`;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The ids of the people a message mentions, `<@id>` or `<@!id>` in its raw text, in order and once each; role (`<@&id>`) and channel mentions aren't people. */
export function mentioned(raw: string) {
  const found: string[] = [];
  let rest = raw;
  let entry;
  let at;
  while (((entry = h.find(rest, "<@")), entry != null) && ((at = entry), true)) {
    rest = rest.slice(at + 2);
    const findResult = h.find(rest, ">");
    if (findResult == null) break;
    const end = findResult;
    const id = h.strip_prefix(rest.slice(0, end), "!") ?? rest.slice(0, end);
    if (is_snowflake(id) && !found.some((known) => h.equal(known, id))) {
      found.push(id);
    }
    rest = rest.slice(end);
  }
  return found;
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

export class Avatars {
  host = new Host();
  people: Record<string, Person> = Object.create(null);

  /** Who each message mentions, by message id, once it has been read. */
  mentions: Record<string, string[]> = Object.create(null);

  /** Messages and people already asked about, so each is asked once. */
  asked: string[] = [];
  me: string | undefined = undefined;

  forgetSome() {
    if (h.len(this.mentions) >= KNOWN) {
      const drop = h.collect(h.clone(h.keys(this.mentions).take(Math.trunc(KNOWN / 4))));
      for (const item of h.items(drop)) {
        const id = item;
        h.remove(this.mentions, id);
      }
    }
    if (h.len(this.people) >= KNOWN) {
      const drop = h.collect(h.clone(h.keys(this.people).take(Math.trunc(KNOWN / 4))));
      for (const item of h.items(drop)) {
        const id = item;
        h.remove(this.people, id);
        h.remove(this.asked, `person:${id}`);
      }
    }
  }

  learnView(view: Json) {
    const filterResult = h.filter(h.map(h.as_str(h.get(view, "id")), person_id), (id) => is_snowflake(id));
    if (filterResult == null) return false;
    const id = filterResult;
    this.forgetSome();
    const person = h.entry(this.people, id).orInsertWith(() => new Person());
    const before = h.clone(person);
    const findMapResult = h.find_map(h.iter(["display_name", "name", "username"]), (key) =>
      h.filter(h.as_str(h.get(view, key)), (name) => !h.is_empty(name.trim())),
    );
    if (findMapResult != null) {
      const name = findMapResult;
      person.name = name.trim();
    }
    if (h.get(view, "bot") === true) {
      person.bot = true;
    }
    const andThenResult = h.and_then(h.as_str(h.get(view, "avatar")), small);
    if (andThenResult != null) {
      const avatar = andThenResult;
      person.avatar = avatar;
    }
    return !h.equal(person, before);
  }

  /** Reads who a message mentions from its raw text, and asks for the people it hasn't a picture of; whether the row's answer may change. */
  learnMessage(message: string, raw: string) {
    const ids = mentioned(raw);
    if (h.equal(h.get(this.mentions, message), ids)) return false;
    this.forgetSome();
    for (const id of h.items(ids)) {
      this.want(id);
    }
    h.insert(this.mentions, message, ids);
    return true;
  }

  /** Asks `people.get` for someone not asked about yet. */
  want(id: string) {
    if (
      h.is_some_and(h.get(this.people, id), (person) => person.avatar != null) ||
      !h.insert(this.asked, `person:${id}`)
    )
      return;
    this.ask(
      "people.get",
      {
        person: id,
      },
      `person:${id}`,
    );
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** An answer, at once or later; whether it taught anything new. */
  handleReply(tag: string, answer: Answer) {
    if (!h.has(answer, "ok")) return false;
    const value = answer.ok;
    if (tag === "me") {
      const filterResult = h.filter(h.as_str(h.get(value, "id")), (id) => is_snowflake(id));
      if (filterResult != null) {
        const id = filterResult;
        this.me = id;
      }
      return this.learnView(value);
    }
    if (tag.startsWith("person:")) return this.learnView(value);
    return false;
  }

  decorate(request: DecorateRequest) {
    try {
      if (request.own && !this.host.boolean("own_messages")) return;
      if (!h.contains(request.body, "@")) return;
      if (!h.contains_key(this.mentions, request.message) && request.body_raw.length !== 0) {
        this.learnMessage(request.message, request.body_raw);
      }
      const ids = h.clone(h.requireValue(h.get(this.mentions, request.message)));
      const after = this.host.string("position") === "after";
      const fallback = this.host.string("fallback") === "default";
      const own = this.host.boolean("own");
      const bots = this.host.boolean("bots");
      const tooltip = this.host.boolean("tooltip");
      let pictures = [];
      for (const id of h.items(ids)) {
        if (h.equal(pictures.length, Picture.MAX)) break;
        const person = h.clone(h.get(this.people, id)) ?? "";
        if ((!own && h.equal(this.me, h.as_str(id))) || (!bots && person.bot)) continue;
        const otherwiseResult = h.otherwise(h.clone(person.avatar), () =>
          fallback ? defaultAvatar(id) : undefined,
        );
        if (otherwiseResult == null) continue;
        const src = otherwiseResult;
        let picture = Picture.at_mention(src, id).withRound(true).withAfter(after);
        if (tooltip && !h.is_empty(person.name)) {
          picture = picture.tip(uiLib.clip(person.name, 64));
        }
        pictures.push(picture);
      }
      return Object.assign(new Decoration(), {
        pictures,
      }).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The settings page: the two choices as segmented controls and the manifest's form, in two groups. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let avatar = SEGMENTED.map((item) => {
      const key = item[0];
      const label = item[1];
      const description = item[2];
      const options = item[3];
      const words = options.map((nextItem) => nextItem[1]);
      const now = this.host.string(key);
      const chosen = (options.find((nextItem) => {
        const value = nextItem[0];
        return value === now;
      }) ?? options[0])[1];
      return uiLib.row([uiLib.setting(label, description, uiLib.segmented(`seg.${key}`, words, chosen))]);
    });
    avatar = h.append(avatar, form(["tooltip"]));
    let rows = uiLib.group("The avatar", avatar);
    rows = h.extended(rows, uiLib.group("Whose mentions", [form(["own", "bots", "own_messages"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
    this.ask("account.me", {}, "me");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    let changed = touched;
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      changed = this.handleReply(tag, answer) || changed;
    }
    if (touched) {
      this.page();
    }
    if (changed) {
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        const findResult = SEGMENTED.find((item) => {
          const key = item[0];
          return h.equal(h.strip_prefix(id, "seg."), key);
        });
        let entry;
        let chosen;
        if (findResult != null) {
          const key = findResult[0];
          const options = findResult[3];
          if (
            ((entry = h.find(h.iter(options), (item) => {
              const words = item[1];
              return h.equal(words, value);
            })),
            entry != null) &&
            ((chosen = entry[0]), true)
          ) {
            this.host.set(key, chosen);
            redecorate();
          }
        }
        this.page();
      }
    }
  }

  handleEvent(event: Event) {
    let entry;
    let message;
    if (
      !!(event?.kind === "message_create" || event?.kind === "message_update") &&
      ((entry = h.message(event)), entry != null) &&
      ((message = entry), true)
    ) {
      const nextAuthor = message.author;
      if (!h.failed(nextAuthor)) {
        this.learnView(nextAuthor);
      }
      const raw = h.is_empty(message.body_raw) ? message.body : message.body_raw;
      if (this.learnMessage(message.id, raw) && event?.kind === "message_update") {
        redecorate();
      }
    }
  }
}

const plugin = new Avatars();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
