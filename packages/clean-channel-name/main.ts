import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, putStored } from "../../kit/host";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [["What to clean", ["emoji", "bars", "small_caps", "categories", "direct"]]];
export const SMALL_CAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";

/** A letter or digit written in a fancy style, as plain ASCII (what NFKC does to them), else `undefined`. */
export function plain(c: string) {
  const n = h.integer(c);
  const positionResult = h.position(h.chars(SMALL_CAPS), (small) => h.equal(small, c));
  if (positionResult != null) {
    const at = positionResult;
    return String.fromCodePoint("a".charCodeAt(0) + Math.trunc(at));
  }
  if (n >= 0xff01 && n <= 0xff5e) return h.from_u32(n - 0xff01 + 0x21);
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
  const integerResult = h.integer(c);
  return (
    integerResult === 0xa9 ||
    integerResult === 0xae ||
    integerResult === 0x203c ||
    integerResult === 0x2049 ||
    integerResult === 0x2122 ||
    integerResult === 0x2139 ||
    (integerResult >= 0x2194 && integerResult <= 0x21aa) ||
    (integerResult >= 0x231a && integerResult <= 0x23ff) ||
    integerResult === 0x24c2 ||
    (integerResult >= 0x25a0 && integerResult <= 0x27bf) ||
    (integerResult >= 0x2900 && integerResult <= 0x2bff) ||
    integerResult === 0x3030 ||
    integerResult === 0x303d ||
    integerResult === 0x3297 ||
    integerResult === 0x3299 ||
    (integerResult >= 0x1f000 && integerResult <= 0x1faff)
  );
}

export function asciiPrintable(c: string) {
  return c >= " " && c <= "~";
}

/** The name with its decoration taken off, or the name itself when nothing would be left of it. */
export function clean(name: string, voice: boolean, rules: Rules) {
  const separator = voice ? " " : "-";
  let chars = h.collect(
    h.map(h.chars(name), (c) => {
      if (rules.small_caps) return plain(c) ?? c;
      return c;
    }),
  );
  if (rules.emoji) {
    let kept = [];
    let at = 0;
    while (at < chars.length) {
      const entry: [string, string | undefined] = [chars[at], h.last(kept)];
      const [c, previous] = entry;
      if (pictographic(c)) {
        if (h.is_some_and(previous, (p) => !asciiPrintable(p) && !h.is_alphanumeric(p))) {
          kept.pop();
        }
        at += 1;
        if (
          h.is_some_and(
            h.get(chars, at),
            (n) => !asciiPrintable(n) && !h.is_alphanumeric(n) && !pictographic(n),
          )
        ) {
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
    const mark =
      rules.bars && (c === "|" || (!h.is_alphabetic(c) && !asciiPrintable(c) && !h.is_alphanumeric(c)));
    if (mark) {
      if (out.endsWith("-")) {
        out = out.slice(0, -1);
      }
      out += separator;
      if (h.get(chars, at + 1) === "-") {
        at += 1;
      }
    } else {
      out += c;
    }
    at += 1;
  }
  let collapsed = "";
  for (const item of h.items(h.chars(out))) {
    const c = item;
    if (c === "-" && collapsed.endsWith("-")) continue;
    collapsed += c;
  }
  const cleaned = h.trim_matches(collapsed, "-").trim();
  if (h.is_empty(cleaned)) return name;
  return cleaned;
}

export class Rules {
  emoji = false;
  bars = false;
  small_caps = false;
}

export class Clean {
  host = new Host();
  scope = scopeLib.Picker.defaults();

  /** The rows renamed now (a room id or a category id). */
  marked: string[] = [];

  static defaults() {
    return Object.assign(new Clean(), {
      host: new Host(),
      scope: scopeLib.Picker.defaults().withLabels(
        Object.assign(scopeLib.Labels.defaults(), {
          mode: "Where names are cleaned",
          except: "Everywhere except these",
          only: "Only in these",
        }),
      ),
      marked: [],
    });
  }

  rules() {
    return Object.assign(new Rules(), {
      emoji: this.host.boolean("emoji"),
      bars: this.host.boolean("bars"),
      small_caps: this.host.boolean("small_caps"),
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(
      rows,
      this.scope.rows(
        "A channel on the second list keeps its name as it is. Right-click a channel and choose Keep original name to add it.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Renames every channel and category of the sidebar whose cleaned name differs, and puts back the rest. */
  apply() {
    const callResult = Request.create("rooms.list", {}).call();
    if (!(h.has(callResult, "ok") && Array.isArray(callResult.ok))) return;
    const list = callResult.ok;
    const rules = this.rules();
    const entry = [this.host.boolean("categories"), this.host.boolean("direct")] as const;
    const [categories, direct] = entry;
    let wanted = [];
    for (const item of h.items(list)) {
      const room = item;
      const nextEntry = [h.as_str(room?.id), h.as_str(room?.name)] as const;
      if (!(nextEntry[0] != null && nextEntry[1] != null)) continue;
      const [id, name] = nextEntry;
      const oneToOne = (h.as_bool(room?.dm) ?? false) && !(h.as_bool(room?.group) ?? false);
      if (oneToOne || ((h.as_bool(room?.dm) ?? false) && !direct) || !this.scope.scope.covers(id)) continue;
      const cleaned = clean(name, h.as_bool(room?.voice) ?? false, rules);
      if (!h.equal(cleaned, name)) {
        wanted.push([id, cleaned]);
      }
      let value11;
      let category: string | undefined;
      let label;
      if (
        categories &&
        ((value11 = [h.as_str(room?.category_id), h.as_str(room?.category_name)]),
        value11[0] != null && value11[1] != null) &&
        ((category = value11[0]), true) &&
        ((label = value11[1]), true)
      ) {
        const nextCleaned = clean(label, false, rules);
        if (
          !h.equal(nextCleaned, label) &&
          !wanted.some((nextItem) => {
            const nextId = nextItem[0];
            return h.equal(nextId, category);
          })
        ) {
          wanted.push([category, nextCleaned]);
        }
      }
    }
    const keep = h.unique(
      h.map(h.iter(wanted), (item) => {
        const id = item[0];
        return h.as_str(id);
      }),
    );
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const id = item;
      if (!h.contains(keep, h.as_str(id))) {
        rowsLib.clear(id).done();
      }
    }
    for (const item of h.items(wanted)) {
      const [id, name] = item;
      rowsLib.RowMark.room(id).withName(name).send();
      h.insert(this.marked, h.clone(id));
    }
  }

  /** Keeps `room`'s name as it is, or cleans it again. */
  toggle(room: string) {
    const cleaned = this.scope.scope.covers(room);
    const allow = this.scope.scope.allow;
    let channels = this.scope.scope.channels;
    const listed = channels.some((channel) => h.equal(channel.id, room));
    if (cleaned === allow) {
      h.retain(channels, (channel) => !h.equal(channel.id, room));
    } else if (!listed) {
      channels = h.append(
        channels,
        Object.assign(new scopeLib.Named(), {
          id: room,
          name: h.rsplit(room, ":").next() ?? room,
          icon: "",
        }),
      );
    }
    putStored(this.host, this.scope.withName(), this.scope.scope);
    uiLib.toast(cleaned ? "Keeping this channel's name as it is" : "Cleaning this channel's name again");
    this.apply();
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.load(this.host);
    this.apply();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      redraw = this.scope.handleResults(tag, answer) || redraw;
    }
    if (redraw) {
      this.apply();
      this.page();
    }
  }

  handleEvent() {
    this.apply();
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "keep") {
      const target = input.target;
      this.toggle(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.scope.refresh(this.host);
        return this.page();
      }
      if ([this.scope.handleInput(this.host, id, value), this.scope.takeRedraw()].some(Boolean)) {
        this.apply();
        this.page();
      }
    }
  }
}

const plugin = Clean.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const _event of batch.events) plugin.handleEvent();
  },
});
