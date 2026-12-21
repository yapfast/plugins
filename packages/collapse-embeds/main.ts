import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type EmbedView,
  type MessageView,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  equal,
  failed,
  get_mut as getMutableField,
  hydrate,
  insert,
  isMessage,
  map as mapValue,
  message as messageFromEvent,
  remove,
  retain,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { words_of as wordsOf, FLAG_SUPPRESS_EMBEDS } from "../../kit/message";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

export const NOTED = 3000;
export const SAVE_EVERY_MS = 60_000;

export const STATES = 20_000;
export const DAY_MS = 86_400_000;

export const SECTIONS = [
  ["Collapsing", ["collapse_by_default", "embeds", "attachments", "names"]],
  ["Remembering", ["save_states", "save_days"]],
];

/** A message's contents from what Yapfast says of it. Embeds Discord flagged as suppressed are not drawn by Yapfast and are left out. */
export function contents(message: MessageView): Contents {
  const embeds = ((message.flags ?? 0) & FLAG_SUPPRESS_EMBEDS) !== 0 ? [] : (message.embeds ?? []).map(label);
  return {
    embeds,
    files: (message.attachments ?? []).map((file) => file.name),
  };
}

/** What an embed is called on a folded line: as the original, its provider, else its author, else its title, else the host of its address. */
export function label(embed: EmbedView) {
  const words = [wordsOf(embed.provider), wordsOf(embed.author), embed.title];
  return words.find((text) => text?.trim()) ?? hostOf(embed.url ?? "") ?? "Embed";
}
/** The host of an address, `example.com` of `https://example.com/a?b`. */
export function hostOf(url: string) {
  const rest = stripPrefix(url, "https://") ?? stripPrefix(url, "http://");
  if (rest == null) return;
  const host = splitText(rest, ["/", "?", "#"]).next() ?? "";
  return !!host?.length ? host : undefined;
}

/** A message's state key: `e:`/`a:` and the digits of its id. */
export function key(kind: string, id: string) {
  return `${kind}:${discordId(id) ?? id}`;
}

/** The folded or open control of one kind: Yapfast's own icon button, an eye to open what is folded and a crossed eye to fold what is open, with its words as the tooltip. */
export function control(id: string, shown: boolean, what: string) {
  const [icon, words] = shown ? ["eye-off", `Collapse ${what}`] : ["eye", `Show ${what}`];
  return ui.tip(ui.icon_button(id, icon, words), words);
}

export function count(n: number, noun: string) {
  if (n === 1) return `1 ${noun}`;
  return `${n} ${noun}s`;
}

export type Contents = {
  /** One word per embed: its site, author, title or address. */ embeds: string[];
  files: string[];
};

export type State = {
  shown: boolean;
  seen: number;
};

const currentHost = new Host();
let currentStates: Record<string, State> | undefined;
const noted: Record<string, Contents> = Object.create(null);
const order: string[] = [];
/** Messages asked for, so each is asked once. */
let asked: string[] = [];
let currentNow = 0;
/** A seen stamp was refreshed and not yet saved. */
let dirty = false;
/** When the states were last saved. */
let savedAt = 0;

function loadStates(): Record<string, State> {
  return (currentStates ??= getStored(currentHost, "states") ?? Object.create(null));
}
/** Whether the kind of a message is open: its kept state, else the setting. */
function isShown(kind: string, id: string) {
  const byDefault = !currentHost.boolean("collapse_by_default");
  if (!currentHost.boolean("save_states")) return byDefault;
  const [nextKey, now] = [key(kind, id), currentNow] as const;
  const kept = mapValue(getMutableField(loadStates(), nextKey), (state) => {
    const changed = state.seen !== now;
    state.seen = now;
    return [state.shown, changed];
  });
  if (kept != null) {
    const [shown, changed] = kept;
    dirty ||= changed;
    return shown;
  } else return byDefault;
}

function toggle(kind: string, id: string) {
  const shown = !isShown(kind, id);
  currentNow = appNowMs();
  if (currentHost.boolean("save_states")) {
    const [nextKey, seen] = [key(kind, id), currentNow] as const;
    const states = loadStates();
    insert(states, nextKey, {
      shown,
      seen,
    });
    if (Object.keys(states).length > STATES) {
      const oldest = Object.entries(states).map(([key9, state]) => [state.seen, key9]);
      oldest.sort();
      for (const item of oldest.slice(0, oldest.length - STATES)) {
        const expiredKey = item[1];
        delete states[expiredKey];
      }
    }
    save();
  } else {
    const [nextKey, seen] = [key(kind, id), currentNow] as const;
    insert(loadStates(), nextKey, {
      shown,
      seen,
    });
  }
  redecorate();
}

function save() {
  const states = loadStates();
  putStored(currentHost, "states", states);
  dirty = false;
  savedAt = currentNow;
}
/** Saves refreshed stamps, at most once a minute. */
function flush() {
  if (dirty && Math.max(0, currentNow - savedAt) >= SAVE_EVERY_MS) {
    save();
  }
}
/** Forgets the states not seen for the save duration, as the original does on start and stop. */
function cleanup() {
  const oldest = Math.max(
    0,
    currentNow - Math.trunc(Math.max(integerSetting(currentHost, "save_days"), 0)) * DAY_MS,
  );
  const before = Object.keys(loadStates()).length;
  retain(loadStates(), (item, state) => state.seen >= oldest);
  if (!equal(Object.keys(loadStates()).length, before)) {
    save();
  }
}

function note(message: MessageView) {
  const userId = discordId(message.id);
  if (userId == null) return;
  const id = userId;
  const seen = contents(message);
  if (insert(noted, id, seen) == null) {
    order.push(id);
    if (order.length > NOTED) {
      const old = remove(order, 0);
      delete noted[old];
    }
  }
}

function ask(method: string, payload: Json, tag: string) {
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const value = answer.ok;
  if (tag === "history") {
    for (const message of asArray(value) ?? []) {
      if (!failed(message)) {
        insert(asked, message.id);
        note(message);
      }
    }
  } else if (tag.startsWith("get:") && isMessage(value)) {
    note(value);
  }
}

function page() {
  showForm(
    "Adds a button under messages with embeds or attachments that folds them into one line.",
    SECTIONS,
  );
}

function decorate(request: DecorateRequest) {
  currentNow = appNowMs();
  flush();
  if (asked.length > 2 * NOTED) {
    asked = [];
  }
  const id = discordId(request.message) ?? request.message;
  if (!Object.hasOwn(noted, id) && insert(asked, id)) {
    const payload = {
      room: request.room,
      message: id,
    };
    ask("messages.get", payload, `get:${id}`);
  }
  const held = noted[id];
  if (held == null) return;
  const embeds = currentHost.boolean("embeds") && !!held.embeds?.length;
  const files = currentHost.boolean("attachments") && (!!held.files?.length || request.stickers.length !== 0);
  if (!embeds && !files) return;
  const names = currentHost.boolean("names");
  const answer = new Decoration();
  const cells = [];
  if (embeds) {
    const shown = isShown("e", id);
    cells.push(control("embeds", shown, held.embeds.length === 1 ? "embed" : "embeds"));
    if (!shown) {
      answer.hide_embeds = true;
      cells.push(ui.muted(names ? held.embeds.join(", ") : count(held.embeds.length, "embed")));
    }
  }
  if (files) {
    const shown = isShown("a", id);
    cells.push(control("files", shown, "attachments"));
    if (!shown) {
      answer.hide_media = true;
      const namesOf = [...held.files];
      if (request.stickers.length !== 0) {
        namesOf.push(count(request.stickers.length, "sticker"));
      }
      cells.push(ui.muted(names ? namesOf.join(", ") : count(namesOf.length, "attachment")));
    }
  }
  answer.tree = ui.tree([ui.row(cells)]);
  return answer.intoAnswer();
}

function handleResults(batch: Batch) {
  const answers = currentHost.absorb(batch);
  const late = answers.replies.length !== 0;
  const touched = answers.touched();
  const answersDays = answers.settings.some((nextKey) => nextKey === "save_days");
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answersDays) {
    currentNow = appNowMs();
    cleanup();
  }
  if (touched || late) {
    redecorate();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    const room = event.room ?? "";
    ask(
      "messages.history",
      {
        room,
        limit: 100,
      },
      "history",
    );
  } else if (event.kind === "message_create" || event.kind === "message_update") {
    const message = messageFromEvent(event);
    if (message != null) {
      note(message);
      if (event.kind === "message_update") {
        redecorate();
      }
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    currentNow = appNowMs();
    loadStates();
    cleanup();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { id, subject } = input;
      if (id === "embeds") {
        toggle("e", subject);
      } else if (id === "files") {
        toggle("a", subject);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
