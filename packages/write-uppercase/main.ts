import { register, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Where", ["quick_toggle", "normal", "edits"]],
  ["Text", ["blocked", "lines", "skip_code"]],
];

/** Byte ranges of code that must stay as written. */
export function codeRanges(text: string) {
  let out = [];
  let at = 0;
  let entry;
  let open;
  while (((entry = h.find(text.slice(at), "`")), entry != null) && ((open = entry), true)) {
    const start = at + open;
    const ticks = h.take_while(h.chars(text.slice(start)), (c) => c === "`").count();
    const fence = h.repeat("`", ticks);
    const after = start + ticks;
    const close = h.find(text.slice(after), fence);
    if (close != null) {
      const end = after + close + ticks;
      out = h.append(out, [start, end]);
      at = end;
    } else {
      out = h.append(out, [start, text.length]);
      break;
    }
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
  const chars = h.collect(h.char_indices(text));
  let out = [0];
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
      while (j < chars.length && h.is_whitespace(chars[j][1])) {
        j += 1;
      }
      if (j > space && j < chars.length) {
        out.push(chars[j][0]);
      }
      i = Math.max(j, i + 1);
    } else if (lines && chars[i][1] === "\n") {
      let j = i + 1;
      while (j < chars.length && h.is_whitespace(chars[j][1])) {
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
    const nextResult = h.chars(rest).next();
    if (nextResult == null) continue;
    const first = nextResult;
    const lower = rest.toLowerCase();
    if (options.blocked.some((word) => word.length !== 0 && h.starts_with(lower, word))) continue;
    if (!h.is_lowercase(first)) continue;
    out += text.slice(last, start);
    out = h.extended(out, first.toUpperCase());
    last = start + h.len_utf8(first);
  }
  out += text.slice(last);
  return out;
}

export class WriteUppercase {
  host = new Host();
  room = "";

  /** The conversations the quick toggle turned it off in (BetterDiscord's channel blacklist). */
  off: string[] = [];

  options() {
    return Object.assign(new Options(), {
      blocked: h.collect(
        h.filter(
          h.map(h.split(this.host.string("blocked"), ","), (word) => word.trim().toLowerCase()),
          (word) => !h.is_empty(word),
        ),
      ),
      lines: this.host.boolean("lines"),
      skip_code: this.host.boolean("skip_code"),
    });
  }

  /** BetterDiscord's quick toggle beside the composer: on or off in this conversation. A composer icon like the others (the "Aa" text-case glyph, as the original's); on, it is selected. */
  draw() {
    if (!this.host.boolean("quick_toggle")) {
      uiLib.clear_slot("composer");
      return;
    }
    const on = !h.contains(this.off, this.room);
    const tip = on ? "Write Uppercase is on here" : "Write Uppercase is off here";
    const button = uiLib.icon_button("toggle", "text-case", tip);
    if (on) {
      button.selected = true;
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    this.host.read_all();
    this.off = getStored(this.host, "off") ?? [];
    this.draw();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const subject = input.subject;
    if (slot !== "composer" || id !== "toggle") return;
    const room = subject.length === 0 ? this.room : subject;
    if (!h.remove(this.off, room)) {
      h.insert(this.off, room);
    }
    const off = h.clone(this.off);
    putStored(this.host, "off", off);
    this.draw();
  }

  handleHook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = this.host.boolean("normal");
    } else if (nextHook === "message_pre_edit") {
      wanted = this.host.boolean("edits");
    } else {
      wanted = false;
    }
    const nextWanted =
      wanted &&
      !(
        this.host.boolean("quick_toggle") &&
        "draft" in hook.subject &&
        h.is_some_and(hook.subject.draft, (draft) => h.contains(this.off, draft.room))
      );
    const filterResult = nextWanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const body = capitalise(draft.body, this.options());
    if (body === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }
}

export class Options {
  blocked: string[] = [];
  lines = false;
  skip_code = false;
}

const plugin = new WriteUppercase();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
