import { register, type Fields, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  binary_search_by_key as binarySearchByKey,
  chars as characters,
  collect,
  contains,
  discord_Emoji_parse as parseEmoji,
  discord_emoji_url as discordEmojiUrl,
  filter_map as filterMap,
  find_map as findMap,
  get as getField,
  has as hasField,
  is_some_and as matchesValue,
  iter as sequence,
  lines,
  map as mapValue,
  max,
  ok as success,
  parse as parseInteger,
  position as findPosition,
  range,
  reason as answerReason,
  rev,
  sort_unstable as sortUnstable,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { is_snowflake as isSnowflake } from "../../kit/text";
import * as ui from "../../kit/ui";
import NAMES from "./src/names.tsv" with { type: "text" };
export { NAMES };

type Emoji =
  | { variant: "Custom"; name: string; id: string; animated: boolean }
  | { variant: "Standard"; data: string };

/** The custom emoji written in a text as `<:name:id>` or `<a:name:id>`. */
export function customAt(text: string) {
  const match = /^<(a?):([a-zA-Z0-9_~]{1,32}):(\d+)>/.exec(text);
  if (!match || !isSnowflake(match[3])) return;
  const [token, flag, name, id] = match;
  return [
    {
      variant: "Custom",
      name: plainName(name),
      id,
      animated: flag === "a",
    },
    token.length,
  ] as const;
}

/** A name without the `~1` Discord's picker adds to a second emoji of the same name. */
export function plainName(name: string) {
  return name.replace(/(?<=.)~\d+$/, "");
}
export const TONES = ["\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"];

/** An emoji as text to copy. */
export function written(emoji: Emoji, style: Style, names: Names) {
  if (emoji?.variant === "Custom") {
    const { name, id, animated } = emoji;
    const format = style.format;
    if (format === "url") return `${discordEmojiUrl(id, animated)}?size=${style.size}`;
    if (format === "id") return id;
    if (format === "name") return `:${name}:`;
    return `<${animated ? "a" : ""}:${name}:${id}>`;
  } else if (emoji?.variant === "Standard") {
    const glyph = emoji.data;
    const named = () => mapValue(names.nameOf(glyph), (name) => `:${name}:`);
    const format = style.format;
    if (format === "name") return named() ?? glyph;
    if (style.unicode) return glyph;
    return named() ?? glyph;
  }
}

/** Every emoji in a message's text, custom ones and (when asked) standard ones, in order and each once. */
export function emojiIn(text: string, standard: boolean, names: Names) {
  const out: Emoji[] = [];
  let plain = "";
  let rest = text;
  while (true) {
    const open = rest.indexOf("<");
    if (open < 0) break;
    plain += rest.slice(0, open);
    const selectedEmoji = customAt(rest.slice(open));
    if (selectedEmoji != null) {
      const [emoji, used] = selectedEmoji;
      if (!contains(out, emoji)) {
        out.push(emoji);
      }
      plain += " ";
      rest = rest.slice(open + used);
    } else {
      plain += "<";
      rest = rest.slice(open + 1);
    }
  }
  plain += rest;
  if (standard) {
    for (const glyph of names.standardIn(plain)) {
      const emoji: Emoji = {
        variant: "Standard",
        data: glyph,
      };
      if (!contains(out, emoji)) {
        out.push(emoji);
      }
    }
  }
  return out;
}

export class Names {
  rows: [string, string][] = [];
  longest = 0;
  static load() {
    const rows = collect(filterMap(lines(NAMES), (line) => splitOnce(line, "\t")));
    sortUnstable(rows);
    const longest =
      max(
        mapValue(sequence(rows), (item) => {
          const glyph = item[0];
          return Array.from(glyph).length;
        }),
      ) ?? 1;
    return Object.assign(new Names(), {
      rows,
      longest,
    });
  }
  find(glyph: string) {
    return mapValue(
      success(binarySearchByKey(this.rows, glyph, (item: string[]) => item[0])),
      (at) => this.rows[at][1],
    );
  }

  /** Discord's name for a standard emoji, with `_toneN` for a skin tone. */
  nameOf(emoji: string) {
    const plain = Array.from(emoji)
      .filter((c) => c !== "\u{FE0F}")
      .join("");
    {
      const name = this.find(plain);
      if (name != null) return name;
    }
    const tone = findMap(characters(plain), (c) => findPosition(sequence(TONES), (t) => t === c));
    if (tone == null) return;
    const base = Array.from(plain)
      .filter((c) => !contains(TONES, c))
      .join("");
    return mapValue(this.find(base), (name) => `${name}_tone${tone + 1}`);
  }

  /** The standard emoji in a text, longest first at each place, with the skin tone that follows one. */
  standardIn(text: string) {
    const chars = Array.from(text).filter((c) => c !== "\u{FE0F}");
    const out = [];
    let at = 0;
    while (at < chars.length) {
      let matched = 0;
      for (const length of rev(range(1, Math.min(this.longest, chars.length - at) + 1))) {
        const piece = chars.slice(at, at + length).join("");
        if (this.find(piece) != null) {
          matched = length;
          break;
        }
      }
      if (matched === 0) {
        at += 1;
        continue;
      }
      let end = at + matched;
      if (matchesValue(chars[end], (c) => contains(TONES, c))) {
        end += 1;
      }
      while (chars[end] === "\u{200D}" && end + 1 < chars.length) {
        end += 2;
        if (matchesValue(chars[end], (c) => contains(TONES, c))) {
          end += 1;
        }
      }
      out.push(chars.slice(at, end).join(""));
      at = end;
    }
    return out;
  }
}

export type Style = {
  format: string;
  unicode: boolean;
  size: number;
};

const host = new Host();

let currentNames: Names | undefined;
let currentRoom = "";
/** What the open dialog offers, by row. */
let currentOffered: Emoji[] = [];
/** A copy that was refused, for the window's Copy. */
let again: string | undefined;
/** The page: the manifest's settings in groups. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Emoji", [form(["copy_unicode", "format", "size"])]);
  rows.push(...ui.group("Messages", [form(["message_standard", "several", "toast"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function withNames() {
  return (currentNames ??= Names.load());
}

function textOf(emoji: Emoji) {
  return written(
    emoji,
    {
      format: host.string("format"),
      unicode: host.boolean("copy_unicode"),
      size: parseInteger(host.string("size")) ?? 48,
    },
    withNames(),
  );
}
/** Copies; when the copy is refused (the click is a few seconds old by the time every server was read), a window with Copy does it. */
function copy(text: string, what: string) {
  const reply = host.ask(
    "clipboard.write",
    {
      text,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) {
    again = text;
    ui.dialog(
      ui.tree([
        ui.row([ui.title("Ready to copy")]),
        ui.row([ui.code(ui.clip(text, 2000))]),
        ui.end_buttons([ui.primary("copy.again", "Copy")]),
      ]),
    );
  } else if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Couldn't copy: ${message}`);
  } else if (host.boolean("toast")) {
    if (what === ui.clip(text, 120) && host.string("format") === "markdown") {
      ui.toast("Success! Copied emoji markdown.");
    } else {
      ui.toast(`Copied ${what}`);
    }
  }
}

function copyEmoji(emoji: Emoji) {
  const text = textOf(emoji);
  const shown = ui.clip(text, 120);
  copy(text, shown);
}
/** An emoji's or a reaction's right-click. The host names a custom emoji `name:id` and its menu input carries it as `emoji` (with whether it moves); a standard one is the character itself. */
function reaction(key: string, emoji: Fields | undefined) {
  const nextKey = key.trim();
  if (nextKey.length === 0) return;
  const parsed = emoji ?? parseEmoji(nextKey);
  const named = /^([^:]+):(\d+)$/.exec(nextKey);
  if (parsed && "id" in parsed && typeof parsed.id === "string" && typeof parsed.name === "string") {
    copyEmoji({
      variant: "Custom",
      name: plainName(parsed.name),
      id: parsed.id,
      animated: !!parsed.animated,
    });
  } else if (named && isSnowflake(named[2])) {
    copyEmoji({ variant: "Custom", name: plainName(named[1]), id: named[2], animated: false });
  } else if (parsed && typeof parsed.key === "string") {
    copyEmoji({ variant: "Standard", data: parsed.key });
  } else {
    const what = `${nextKey}: no ID came with this emoji`;
    copy(nextKey, what);
    if (!host.boolean("toast")) ui.toast(what);
  }
}
/** A dialog of emoji to copy, one row each, and Copy all. */
function offer(title: string, emoji: Emoji[], places: string[] | undefined) {
  const rows = [ui.row([ui.title(title)])];
  for (const [index, one] of emoji.entries()) {
    const text = textOf(one);
    let picture = "",
      shown: string;
    if (one?.variant === "Standard") {
      const names = (currentNames ??= Names.load());
      const label = names.nameOf(one.data);
      shown = label == null ? one.data : `:${label}:`;
    } else if (one?.variant === "Custom") {
      picture = `${discordEmojiUrl(one.id, one.animated)}?size=48`;
      shown = `:${one.name}:`;
    } else continue;
    const name = places?.[index] || shown;
    const entry = ui.list_row(picture, name, ui.clip(text, 200), false, [ui.ghost(`copy.${index}`, "Copy")]);
    entry.width = 32;
    rows.push(ui.row([entry]));
  }
  if (emoji.length > 1 && places == null) {
    rows.push(ui.end_buttons([ui.primary("copy.all", "Copy all")]));
  }
  currentOffered = emoji;
  ui.dialog(ui.tree(rows));
}
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}

function readMessage(message: string) {
  const room = openRoom();
  const answer = host.ask(
    "messages.get",
    {
      room,
      message,
    },
    "message",
  );
  if (answer != null) {
    handleReply("message", answer);
  }
}

function listed(message: Json) {
  const body =
    (asString(getField(message, "body_raw")) || undefined) ?? asString(getField(message, "body")) ?? "";
  const standard = host.boolean("message_standard");
  const found = emojiIn(body, standard, withNames());
  finishListing(found);
}

function finishListing(found: Emoji[]) {
  const count = found.length;
  if (count === 0) {
    ui.toast("No emoji in that message's text");
  } else if (count === 1) {
    copyEmoji(found[0]);
  } else if (host.string("several") === "all") {
    copyAll(found);
  } else {
    offer("Emoji in this message", found, undefined);
  }
}

function copyAll(all: Emoji[]) {
  const text = all.map((one) => textOf(one));
  const separator = host.string("format") === "url" ? "\n" : " ";
  const joined = text.join(separator);
  copy(joined, `${all.length} emoji`);
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "message") {
    if (answer !== "unsupported" && "ok" in answer) {
      const message = answer.ok;
      listed(message);
    } else if (
      (answer !== "unsupported" && "error" in answer) ||
      (answer !== "unsupported" && "denied" in answer)
    ) {
      const message = answerReason(answer);
      ui.toast(`Couldn't read that message: ${message}`);
    }
    return;
  }
  if (tag === "copy") {
    if ((answer !== "unsupported" && "denied" in answer) || (answer !== "unsupported" && "error" in answer)) {
      const reason = answerReason(answer);
      ui.toast(`Couldn't copy: ${reason}`);
    }
    return;
  }
}

function handleResults(batch: Batch) {
  for (const [tag, answer] of host.absorb(batch).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    if (id === "#opened") {
      page();
    }
  } else if (input.kind === "menu") {
    const { action, target } = input;
    if (action === "reaction") {
      reaction(target, input.emoji);
    } else if (action === "message") {
      readMessage(target);
    }
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const offered = currentOffered;
    if (id === "copy.again") {
      const text = again;
      again = undefined;
      if (text != null) {
        copy(text, "it");
      }
    } else if (id === "copy.all") {
      copyAll(offered);
    } else {
      const one = mapValue(parseInteger(stripPrefix(id, "copy.")), (n) => getField(offered, n));
      if (one != null) {
        copyEmoji(one);
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    page();
  },
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
