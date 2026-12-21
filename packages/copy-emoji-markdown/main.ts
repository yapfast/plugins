import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { is_snowflake } from "../../kit/text";
import * as uiLib from "../../kit/ui";
import NAMES from "./src/names.tsv" with { type: "text" };

export { NAMES };

/** The custom emoji written in a text as `<:name:id>` or `<a:name:id>`. */
export function customAt(text: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(text, "<"));
    const result = (() => {
      const rest2 = h.strip_prefix(rest, "a:");
      if (rest2 != null) {
        return [true, rest2];
      } else return [false, h.requireValue(h.strip_prefix(rest, ":"))];
    })();
    const [animated, nextRest] = result;
    const close = h.requireValue(h.find(nextRest, ">"));
    const requireValueResult = h.requireValue(h.split_once(nextRest.slice(0, close), ":"));
    const [name, id] = requireValueResult;
    const fits =
      !h.is_empty(name) &&
      h.len(name) <= 32 &&
      h.all(
        h.bytes(name),
        (b) => h.is_ascii_alphanumeric(b) || b === "_".charCodeAt(0) || b === "~".charCodeAt(0),
      ) &&
      is_snowflake(id);
    const used = text.length - h.len(nextRest) + close + 1;
    return fits
      ? [
          {
            variant: "Custom",
            ...{
              name: plainName(name),
              id,
              animated,
            },
          },
          used,
        ]
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A name without the `~1` Discord's picker adds to a second emoji of the same name. */
export function plainName(name: string) {
  const rsplitOnceResult = h.rsplit_once(name, "~");
  if (
    rsplitOnceResult != null &&
    (() => {
      const [base, digits] = rsplitOnceResult;
      return !h.is_empty(base) && !h.is_empty(digits) && /^[0-9]*$/.test(digits);
    })()
  ) {
    const [base] = rsplitOnceResult;
    return base;
  } else {
    return name;
  }
}
export const TONES = ["\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"];

/** An emoji as text to copy. */
export function written(emoji: any, style: Style, names: Names) {
  if (emoji?.variant === "Custom") {
    const name = emoji.name;
    const id = emoji.id;
    const animated = emoji.animated;
    const format = style.format;
    if (format === "url") return `${h.discord_emoji_url(id, animated)}?size=${style.size}`;
    if (format === "id") return h.clone(id);
    if (format === "name") return `:${name}:`;
    return `<${animated ? "a" : ""}:${name}:${id}>`;
  } else if (emoji?.variant === "Standard") {
    const glyph = emoji.data;
    const named = () => h.map(names.nameOf(glyph), (name) => `:${name}:`);
    const format = style.format;
    if (format === "name") return h.otherwise(named(), () => h.clone(glyph));
    if (style.unicode) return h.clone(glyph);
    return h.otherwise(named(), () => h.clone(glyph));
  }
}

/** Every emoji in a message's text, custom ones and (when asked) standard ones, in order and each once. */
export function emojiIn(text: string, standard: boolean, names: Names) {
  let out = [];
  let plain = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    plain += rest.slice(0, open);
    const customAtResult = customAt(rest.slice(open));
    if (customAtResult != null) {
      const [emoji, used] = customAtResult;
      if (!h.contains(out, emoji)) {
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
      const emoji = {
        variant: "Standard",
        data: glyph,
      };
      if (!h.contains(out, emoji)) {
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
    const rows = h.collect(h.filter_map(h.lines(NAMES), (line) => h.split_once(line, "\t")));
    h.sort_unstable(rows);
    const longest =
      h.max(
        h.map(h.iter(rows), (item) => {
          const glyph = item[0];
          return h.chars(glyph).count();
        }),
      ) ?? 1;
    return Object.assign(new Names(), {
      rows,
      longest,
    });
  }

  find(glyph: string) {
    return h.map(
      h.ok(h.binary_search_by_key(this.rows, glyph, (item: string[]) => item[0])),
      (at) => this.rows[at][1],
    );
  }

  /** Discord's name for a standard emoji, with `_toneN` for a skin tone. */
  nameOf(emoji: string) {
    try {
      const plain = h.joinText(h.filter(h.chars(emoji), (c) => c !== "\u{FE0F}"));
      {
        const name = this.find(plain);
        if (name != null) return name;
      }
      const tone = h.requireValue(
        h.find_map(h.chars(plain), (c) => h.position(h.iter(TONES), (t) => t === c)),
      );
      const base = h.joinText(h.filter(h.chars(plain), (c) => !h.contains(TONES, c)));
      return h.map(this.find(base), (name) => `${name}_tone${tone + 1}`);
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The standard emoji in a text, longest first at each place, with the skin tone that follows one. */
  standardIn(text: string) {
    const chars = h.collect(h.filter(h.chars(text), (c) => c !== "\u{FE0F}"));
    let out = [];
    let at = 0;
    while (at < chars.length) {
      let matched = 0;
      for (const item of h.items(h.rev(h.range(1, Math.min(this.longest, chars.length - at) + 1)))) {
        const length = item;
        const piece = h.joinText(h.iter(chars.slice(at, at + length)));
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
      if (h.is_some_and(h.get(chars, end), (c) => h.contains(TONES, c))) {
        end += 1;
      }
      while (h.get(chars, end) === "\u{200D}" && end + 1 < chars.length) {
        end += 2;
        if (h.is_some_and(h.get(chars, end), (c) => h.contains(TONES, c))) {
          end += 1;
        }
      }
      out.push(h.joinText(h.iter(chars.slice(at, end))));
      at = end;
    }
    return out;
  }
}

export class Style {
  format = "";
  unicode = false;
  size = 0;
}

export class CopyEmoji {
  host = new Host();
  names: Names | undefined = undefined;
  room = "";

  /** What the open dialog offers, by row. */
  offered: any[] = [];

  /** A copy that was refused, for the window's Copy. */
  again: string | undefined = undefined;

  /** The page: the manifest's settings in groups. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Emoji", [form(["copy_unicode", "format", "size"])]);
    rows = h.extended(rows, uiLib.group("Messages", [form(["message_standard", "several", "toast"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  withNames() {
    return (this.names ??= Names.load());
  }

  style() {
    return [
      this.host.string("format"),
      this.host.boolean("copy_unicode"),
      h.parse(this.host.string("size")) ?? 48,
    ];
  }

  textOf(emoji: any) {
    const styleResult = this.style();
    const format = styleResult[0];
    const unicode = styleResult[1];
    const size = styleResult[2];
    const style = Object.assign(new Style(), {
      format,
      unicode,
      size,
    });
    const names = (this.names ??= Names.load());
    return written(emoji, style, names);
  }

  /** Copies; when the copy is refused (the click is a few seconds old by the time every server was read), a window with Copy does it. */
  copy(text: string, what: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) {
      this.again = text;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Ready to copy")]),
          uiLib.row([uiLib.code(uiLib.clip(text, 2000))]),
          uiLib.end_buttons([uiLib.primary("copy.again", "Copy")]),
        ]),
      );
    } else if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Couldn't copy: ${message}`);
    } else if (this.host.boolean("toast")) {
      if (what === uiLib.clip(text, 120) && this.host.string("format") === "markdown") {
        uiLib.toast("Success! Copied emoji markdown.");
      } else {
        uiLib.toast(`Copied ${what}`);
      }
    }
  }

  copyEmoji(emoji: any) {
    const text = this.textOf(emoji);
    const shown = uiLib.clip(text, 120);
    this.copy(text, shown);
  }

  /** An emoji's or a reaction's right-click. The host names a custom emoji `name:id` and its menu input carries it as `emoji` (with whether it moves); a standard one is the character itself. */
  reaction(key: string, emoji: any) {
    const nextKey = key.trim();
    if (nextKey.length === 0) return;
    const namedA = h.map(
      h.filter(h.rsplit_once(nextKey, ":"), (item) => {
        const [name, id] = item;
        return !h.is_empty(name) && !h.contains(name, ":") && is_snowflake(id);
      }),
      (item) => {
        const [name, id] = item;
        return Object.assign(
          {},
          {
            name,
            id,
            animated: false,
            key: nextKey,
            url: undefined,
          },
        );
      },
    );
    const parsed = h.filter(
      h.otherwise(h.clone(emoji), () => h.discord_Emoji_parse(nextKey)),
      (found) => found.id != null || namedA == null,
    );
    const entry = parsed ?? namedA;
    if (entry != null) {
      const found = entry;
      const nextId = found.id;
      if (nextId != null) {
        this.copyEmoji({
          variant: "Custom",
          ...{
            name: plainName(found.name),
            id: nextId,
            animated: found.animated,
          },
        });
      } else {
        this.copyEmoji({
          variant: "Standard",
          data: found.key,
        });
      }
    } else {
      const what = `${nextKey}: no ID came with this emoji`;
      const toast = this.host.boolean("toast");
      this.copy(nextKey, what);
      if (!toast) {
        uiLib.toast(what);
      }
    }
  }

  /** A dialog of emoji to copy, one row each, and Copy all. */
  offer(title: string, emoji: any[], places: string[] | undefined) {
    let rows = [uiLib.row([uiLib.title(title)])];
    for (const item of h.items(h.enumerate(h.iter(emoji)))) {
      const [index, one] = item;
      const text = this.textOf(one);
      const result = (() => {
        if (one?.variant === "Standard") {
          const glyph = one.data;
          const names = (this.names ??= Names.load());
          return [
            "",
            h.map_or_else(
              names.nameOf(glyph),
              () => h.clone(glyph),
              (name) => `:${name}:`,
            ),
          ];
        } else if (one?.variant === "Custom") {
          const name = one.name;
          const id = one.id;
          const animated = one.animated;
          return [`${h.discord_emoji_url(id, animated)}?size=48`, `:${name}:`];
        }
      })();
      if (!result) continue;
      const [picture, shown] = result;
      const name =
        h.clone(
          h.filter(
            h.and_then(places, (p) => h.get(p, index)),
            (p) => !h.is_empty(p),
          ),
        ) ?? shown;
      const entry = uiLib.list_row(picture, name, uiLib.clip(text, 200), false, [
        uiLib.ghost(`copy.${index}`, "Copy"),
      ]);
      entry.width = 32;
      rows.push(uiLib.row([entry]));
    }
    if (emoji.length > 1 && places == null) {
      rows.push(uiLib.end_buttons([uiLib.primary("copy.all", "Copy all")]));
    }
    this.offered = emoji;
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  withMessage(message: string) {
    const room = this.openRoom();
    const answer = this.host.ask(
      "messages.get",
      {
        room,
        message,
      },
      "message",
    );
    if (answer != null) {
      this.handleReply("message", answer);
    }
  }

  listed(message: Json) {
    const body =
      h.filter(h.as_str(h.get(message, "body_raw")), (raw) => !h.is_empty(raw)) ??
      h.as_str(h.get(message, "body")) ??
      "";
    const standard = this.host.boolean("message_standard");
    const found = emojiIn(body, standard, this.withNames());
    this.finishListing(found);
  }

  finishListing(found: any[]) {
    const lenResult = found.length;
    if (lenResult === 0) {
      uiLib.toast("No emoji in that message's text");
    } else if (lenResult === 1) {
      this.copyEmoji(found[0]);
    } else if (this.host.string("several") === "all") {
      this.copyAll(found);
    } else {
      this.offer("Emoji in this message", found, undefined);
    }
  }

  copyAll(all: any[]) {
    const text = all.map((one) => this.textOf(one));
    const separator = this.host.string("format") === "url" ? "\n" : " ";
    const joined = text.join(separator);
    this.copy(joined, `${all.length} emoji`);
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "message") {
      if (h.has(answer, "ok")) {
        const message = answer.ok;
        this.listed(message);
      } else if (h.has(answer, "error") || h.has(answer, "denied")) {
        const message = h.reason(answer);
        uiLib.toast(`Couldn't read that message: ${message}`);
      }
      return;
    }
    if (tag === "copy") {
      if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Couldn't copy: ${reason}`);
      }
      return;
    }
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "reaction") {
        this.reaction(target, ctx.emoji);
      } else if (action === "message") {
        this.withMessage(target);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const offered = h.clone(this.offered);
      if (id === "copy.again") {
        const text = h.take(this.again, (v) => (this.again = undefined));
        if (text != null) {
          this.copy(text, "it");
        }
      } else if (id === "copy.all") {
        this.copyAll(offered);
      } else {
        const one = h.and_then(
          h.and_then(h.strip_prefix(id, "copy."), (n) => h.ok(h.parse(n))),
          (n) => h.get(offered, n),
        );
        if (one != null) {
          this.copyEmoji(one);
        }
      }
    }
  }
}

const plugin = new CopyEmoji();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
