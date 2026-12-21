import { register, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  char_indices as charIndices,
  chars as kitChars,
  clone,
  collect,
  extended,
  is_lowercase as isLowercase,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  len_utf8 as lenUtf8,
  remove,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Where", ["quick_toggle", "normal", "edits"]],
  ["Text", ["blocked", "lines", "skip_code"]],
];

/** Byte ranges of code that must stay as written. */
export function codeRanges(text: string) {
  const out: [number, number][] = [];
  let at = 0;
  while (at < text.length) {
    const start = text.indexOf("`", at);
    if (start < 0) break;
    let after = start + 1;
    while (text[after] === "`") after++;
    const fence = text.slice(start, after);
    const close = text.indexOf(fence, after);
    at = close < 0 ? text.length : close + fence.length;
    out.push([start, at]);
  }
  return out;
}
export function inRanges(ranges: [number, number][], at: number) {
  return ranges.some((item) => {
    const [start, end] = item;
    return at >= start && at < end;
  });
}

/** Where sentences start, as byte offsets. */
export function starts(text: string, lines: boolean) {
  const chars = collect(charIndices(text));
  const out = [0];
  let i = 0;
  while (i < chars.length) {
    if (
      (() => {
        const entry = chars[i][1];
        return entry === "." || entry === "!" || entry === "?";
      })()
    ) {
      let j = i;
      while (
        j < chars.length &&
        (() => {
          const entry = chars[j][1];
          return entry === "." || entry === "!" || entry === "?";
        })()
      ) {
        j += 1;
      }
      while (
        j < chars.length &&
        (() => {
          const entry = chars[j][1];
          return entry === "'" || entry === '"' || entry === ")" || entry === "]";
        })()
      ) {
        j += 1;
      }
      const space = j;
      while (j < chars.length && isWhitespace(chars[j][1])) {
        j += 1;
      }
      if (j > space && j < chars.length) {
        out.push(chars[j][0]);
      }
      i = Math.max(j, i + 1);
    } else if (lines && chars[i][1] === "\n") {
      let j = i + 1;
      while (j < chars.length && isWhitespace(chars[j][1])) {
        j += 1;
      }
      if (j < chars.length) {
        out.push(chars[j][0]);
      }
      i = Math.max(j, i + 1);
    } else {
      i += 1;
    }
  }
  return out;
}

/** The text with each sentence's first letter in capitals. */
export function capitalise(text: string, options: Options) {
  const ranges = options.skip_code ? codeRanges(text) : [];
  let out = "";
  let last = 0;
  for (const start of starts(text, options.lines)) {
    if (start < last || inRanges(ranges, start)) continue;
    const rest = text.slice(start);
    const first = kitChars(rest).next();
    if (first == null) continue;
    const lower = rest.toLowerCase();
    if (options.blocked.some((word) => word.length !== 0 && lower.startsWith(word))) continue;
    if (!isLowercase(first)) continue;
    out += text.slice(last, start);
    out = extended(out, first.toUpperCase());
    last = start + lenUtf8(first);
  }
  out += text.slice(last);
  return out;
}
const host = new Host();
let currentRoom = "";
/** The conversations the quick toggle turned it off in (BetterDiscord's channel blacklist). */
let currentOff: string[] = [];
function getOptions() {
  return Object.assign(new Options(), {
    blocked: host
      .string("blocked")
      .split(",")
      .map((word) => word.trim().toLowerCase())
      .filter((word) => word.length !== 0),
    lines: host.boolean("lines"),
    skip_code: host.boolean("skip_code"),
  });
}
/** BetterDiscord's quick toggle beside the composer: on or off in this conversation. A composer icon like the others (the "Aa" text-case glyph, as the original's); on, it is selected. */
function draw() {
  if (!host.boolean("quick_toggle")) {
    uiLib.clear_slot("composer");
    return;
  }
  const on = !currentOff.includes(currentRoom);
  const tip = on ? "Write Uppercase is on here" : "Write Uppercase is off here";
  const button = uiLib.icon_button("toggle", "text-case", tip);
  if (on) {
    button.selected = true;
  }
  uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
}
function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    draw();
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
    draw();
  }
}
export class Options {
  blocked: string[] = [];
  lines = false;
  skip_code = false;
}
register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
    host.read_all();
    currentOff = getStored(host, "off") ?? [];
    draw();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const subject = input.subject;
    if (slot !== "composer" || id !== "toggle") return;
    const room = subject.length === 0 ? currentRoom : subject;
    if (!remove(currentOff, room)) {
      if (!currentOff.includes(room)) currentOff.push(room);
    }
    const off = clone(currentOff);
    putStored(host, "off", off);
    draw();
  },
  hook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = host.boolean("normal");
    } else if (nextHook === "message_pre_edit") {
      wanted = host.boolean("edits");
    } else {
      wanted = false;
    }
    const nextWanted =
      wanted &&
      !(
        host.boolean("quick_toggle") &&
        "draft" in hook.subject &&
        matchesValue(hook.subject.draft, (draft) => currentOff.includes(draft.room))
      );
    const filtered = nextWanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filtered == null) return "unchanged";
    const body = capitalise(filtered.body, getOptions());
    if (body === filtered.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(clone(filtered), {
          body,
        }),
      },
    };
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
