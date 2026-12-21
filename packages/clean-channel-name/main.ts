import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  chars as characters,
  from_u32 as fromU32,
  has as hasField,
  integer as integerValue,
  is_alphabetic as isAlphabetic,
  is_alphanumeric as isAlphanumeric,
  is_some_and as matchesValue,
  last,
  position as findPosition,
  retain,
  rsplit,
  trim_matches as trimMatches,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, putStored } from "../../kit/host";
import { Request } from "../../kit/request";
import { RowMark, clear } from "../../kit/rows";
import { Labels, Named, Picker } from "../../kit/scope";
import * as ui from "../../kit/ui";

export const SECTIONS = [["What to clean", ["emoji", "bars", "small_caps", "categories", "direct"]]];
export const SMALL_CAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";

/** A letter or digit written in a fancy style, as plain ASCII (what NFKC does to them), else `undefined`. */
export function plain(c: string) {
  const n = integerValue(c);
  const at = findPosition(characters(SMALL_CAPS), (small) => small === c);
  if (at != null) {
    return String.fromCodePoint("a".charCodeAt(0) + Math.trunc(at));
  }
  if (n >= 0xff01 && n <= 0xff5e) return fromU32(n - 0xff01 + 0x21);
  if (n >= 0x1d400 && n <= 0x1d6a3) {
    const at = (n - 0x1d400) % 52;
    return at < 26
      ? String.fromCodePoint("A".charCodeAt(0) + Math.trunc(at))
      : String.fromCodePoint("a".charCodeAt(0) + Math.trunc(at - 26));
  } else if (n >= 0x1d7ce && n <= 0x1d7ff) {
    return String.fromCodePoint("0".charCodeAt(0) + Math.trunc((n - 0x1d7ce) % 10));
  } else if (n >= 0x24b6 && n <= 0x24cf) {
    return String.fromCodePoint("A".charCodeAt(0) + Math.trunc(n - 0x24b6));
  } else if (n >= 0x24d0 && n <= 0x24e9) {
    return String.fromCodePoint("a".charCodeAt(0) + Math.trunc(n - 0x24d0));
  } else {
    return;
  }
}

/** Emoji and pictures (an approximation of Unicode's Extended_Pictographic). */
export function pictographic(c: string) {
  const codePoint = integerValue(c);
  return (
    codePoint === 0xa9 ||
    codePoint === 0xae ||
    codePoint === 0x203c ||
    codePoint === 0x2049 ||
    codePoint === 0x2122 ||
    codePoint === 0x2139 ||
    (codePoint >= 0x2194 && codePoint <= 0x21aa) ||
    (codePoint >= 0x231a && codePoint <= 0x23ff) ||
    codePoint === 0x24c2 ||
    (codePoint >= 0x25a0 && codePoint <= 0x27bf) ||
    (codePoint >= 0x2900 && codePoint <= 0x2bff) ||
    codePoint === 0x3030 ||
    codePoint === 0x303d ||
    codePoint === 0x3297 ||
    codePoint === 0x3299 ||
    (codePoint >= 0x1f000 && codePoint <= 0x1faff)
  );
}

export function asciiPrintable(c: string) {
  return c >= " " && c <= "~";
}

/** The name with its decoration taken off, or the name itself when nothing would be left of it. */
export function clean(name: string, voice: boolean, rules: Rules) {
  const separator = voice ? " " : "-";
  let chars = Array.from(name).map((c) => {
    if (rules.small_caps) return plain(c) ?? c;
    return c;
  });
  if (rules.emoji) {
    const kept: string[] = [];
    let at = 0;
    while (at < chars.length) {
      const [c, previous] = [chars[at], last(kept)];
      if (pictographic(c)) {
        if (matchesValue(previous, (p) => !asciiPrintable(p) && !isAlphanumeric(p))) {
          kept.pop();
        }
        at += 1;
        if (matchesValue(chars[at], (n) => !asciiPrintable(n) && !isAlphanumeric(n) && !pictographic(n))) {
          at += 1;
        }
        continue;
      }
      kept.push(c);
      at += 1;
    }
    chars = kept;
  }
  let out = "";
  let at = 0;
  while (at < chars.length) {
    const c = chars[at];
    const mark = rules.bars && (c === "|" || (!isAlphabetic(c) && !asciiPrintable(c) && !isAlphanumeric(c)));
    if (mark) {
      if (out.endsWith("-")) {
        out = out.slice(0, -1);
      }
      out += separator;
      if (chars[at + 1] === "-") {
        at += 1;
      }
    } else {
      out += c;
    }
    at += 1;
  }
  let collapsed = "";
  for (const c of Array.from(out)) {
    if (c === "-" && collapsed.endsWith("-")) continue;
    collapsed += c;
  }
  const cleaned = trimMatches(collapsed, "-").trim();
  if (!cleaned?.length) return name;
  return cleaned;
}

export type Rules = {
  emoji: boolean;
  bars: boolean;
  small_caps: boolean;
};

const host = new Host();
const scope = Picker.defaults().withLabels(
  Object.assign(Labels.defaults(), {
    mode: "Where names are cleaned",
    except: "Everywhere except these",
    only: "Only in these",
  }),
);
/** The rows renamed now (a room id or a category id). */
let marked: string[] = [];

function readRules(): Rules {
  return {
    emoji: host.boolean("emoji"),
    bars: host.boolean("bars"),
    small_caps: host.boolean("small_caps"),
  };
}

function page(): undefined {
  const rows = formSections(SECTIONS);
  rows.push(
    ...scope.rows(
      "A channel on the second list keeps its name as it is. Right-click a channel and choose Keep original name to add it.",
    ),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}
/** Renames every channel and category of the sidebar whose cleaned name differs, and puts back the rest. */
function apply() {
  const reply = Request.create("rooms.list", {}).call();
  if (!(hasField(reply, "ok") && Array.isArray(reply.ok))) return;
  const list = reply.ok;
  const rules = readRules();
  const [categories, direct] = [host.boolean("categories"), host.boolean("direct")] as const;
  const wanted = new Map<string, string>();
  for (const room of list) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const { id, name, dm, group, kind, category_id, category_name } = room;
    if (typeof id !== "string" || typeof name !== "string") continue;
    if ((dm === true && (group !== true || !direct)) || !scope.scope.covers(id)) continue;
    const cleaned = clean(name, kind === "voice" || kind === "stage", rules);
    if (cleaned !== name) wanted.set(id, cleaned);
    if (
      !categories ||
      typeof category_id !== "string" ||
      typeof category_name !== "string" ||
      wanted.has(category_id)
    )
      continue;
    const label = clean(category_name, false, rules);
    if (label !== category_name) wanted.set(category_id, label);
  }
  for (const id of marked) if (!wanted.has(id)) clear(id).done();
  for (const [id, name] of wanted) RowMark.room(id).withName(name).send();
  marked = [...wanted.keys()];
}
/** Keeps `room`'s name as it is, or cleans it again. */
function toggle(room: string) {
  const cleaned = scope.scope.covers(room);
  const allow = scope.scope.allow;
  const channels = scope.scope.channels;
  const listed = channels.some((channel) => channel.id === room);
  if (cleaned === allow) {
    retain(channels, (channel) => channel.id !== room);
  } else if (!listed) {
    channels.push(
      Object.assign(new Named(), {
        id: room,
        name: rsplit(room, ":").next() ?? room,
        icon: "",
      }),
    );
  }
  putStored(host, scope.withName(), scope.scope);
  ui.toast(cleaned ? "Keeping this channel's name as it is" : "Cleaning this channel's name again");
  apply();
  page();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    redraw = scope.handleResults(tag, answer) || redraw;
  }
  if (redraw) {
    apply();
    page();
  }
}

function handleEvent() {
  apply();
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    scope.load(host);
    apply();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "keep") {
      const target = input.target;
      toggle(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        scope.refresh(host);
        return page();
      }
      if ([scope.handleInput(host, id, value), scope.takeRedraw()].some(Boolean)) {
        apply();
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const _event of batch.events) handleEvent();
  },
});
