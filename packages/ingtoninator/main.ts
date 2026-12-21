import { register, type Batch, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, putStored } from "../../kit/host";
import { marker, migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";

export function protected_(text: any, code: any) {
  let out = [];
  let at = 0;
  while (at < h.len(text)) {
    const rest = text.slice(at);
    let end;
    if (code && h.starts_with(rest, "```")) {
      end = h.map_or(h.find(rest.slice(3), "```"), h.len(rest), (e) => e + 6);
    } else if (code && h.starts_with(rest, "`")) {
      end = h.map_or(h.find(rest.slice(1), "`"), h.len(rest), (e) => e + 2);
    } else if (h.starts_with(rest, "http://") || h.starts_with(rest, "https://")) {
      end = h.find(rest, h.is_whitespace) ?? h.len(rest);
    } else if (h.starts_with(rest, "<")) {
      end = h.map(h.find(rest, ">"), (e) => e + 1);
    } else if (
      (h.starts_with(rest, "@") || h.starts_with(rest, "#")) &&
      !h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_alphanumeric)
    ) {
      const word =
        h.find(rest.slice(1), (c) => !(h.is_alphanumeric(c) || !!(c === "_" || c === "-" || c === "."))) ??
        h.len(rest) - 1;
      end = 1 + word;
    } else if (
      h.starts_with(rest, ":") &&
      !h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_alphanumeric)
    ) {
      const word = h.find(rest.slice(1), (c) => !(h.is_alphanumeric(c) || c === "_")) ?? h.len(rest) - 1;
      end = word > 0 && h.starts_with(rest.slice(1 + word), ":") ? word + 2 : undefined;
    } else {
      end = undefined;
    }
    const length = end;
    if (length != null && length > 0) {
      out = h.append(out, [at, at + length]);
      at += length;
    } else {
      at += 1;
      while (at < h.len(text) && !h.is_char_boundary(text, at)) {
        at += 1;
      }
    }
  }
  return out;
}

/** Whether a word may take the ending. */
export function legal(word: string) {
  if (h.eq_ignore_ascii_case(word, "i")) return false;
  return !(() => {
    const mapResult = h.map(h.last(h.chars(word)), (c) => c.toLowerCase());
    return (
      mapResult != null &&
      (mapResult === "a" || mapResult === "e" || mapResult === "o" || mapResult === "u" || mapResult === "y")
    );
  })();
}

/** The word with the ending on, sharing any overlap; `undefined` if it already has it. */
export function ingtonise(word: string, suffix: string) {
  const lower = word.toLowerCase();
  const suffixLower = suffix.toLowerCase();
  const chars = h.collect(h.chars(suffixLower));
  let overlap = 0;
  for (const k of h.items(h.rev(h.range(1, Math.min(chars.length, h.chars(lower).count()) + 1)))) {
    const head = h.joinText(h.iter(chars.slice(0, k)));
    if (h.ends_with(lower, head)) {
      overlap = k;
      break;
    }
  }
  if (overlap === chars.length) return;
  const tail = h.joinText(h.skip(h.chars(suffix), overlap));
  const shout = h.chars(word).count() > 1 && h.all(h.chars(word), (c) => !h.is_lowercase(c));
  return `${word}${shout ? tail.toUpperCase() : tail}`;
}

/** `body` with `count` random words changed, `seed` choosing which. */
export function apply(body: string, suffix: string, count: number, code: boolean, seed: number) {
  if (suffix.length === 0) return;
  const skip = protected_(body, code);
  let words = [];
  let start = undefined;
  for (const item of h.items(h.chain(h.char_indices(body), h.iter_once([body.length, " "])))) {
    const [at, c] = item;
    const inside = h.any(h.iter(skip), (nextItem) => {
      const [a, b] = nextItem;
      return at >= a && at < b;
    });
    if (h.is_alphabetic(c) && !inside) {
      start ??= at;
    } else {
      const from = h.take(start, (v) => (start = undefined));
      if (from != null) {
        if (legal(body.slice(from, at))) {
          words = h.append(words, [from, at]);
        }
      }
    }
  }
  if (h.is_empty(words)) return;
  let chosen = [];
  const pool = words;
  for (let remaining = Math.min(count, h.len(pool)); remaining > 0; remaining--) {
    seed ^= seed << 13;
    seed ^= seed >> 7;
    seed ^= seed << 17;
    chosen.push(h.remove(pool, Math.trunc((seed >>> 0) % h.integer(h.len(pool)))));
  }
  h.sort_unstable(chosen);
  let out = "";
  let last = 0;
  let changed = false;
  for (const item of chosen) {
    const [from, to] = item;
    out += body.slice(last, from);
    const word = ingtonise(body.slice(from, to), suffix);
    if (word != null) {
      out += word;
      changed = true;
    } else {
      out += body.slice(from, to);
    }
    last = to;
  }
  out += body.slice(last);
  return changed ? out : undefined;
}

export class Ington {
  host = new Host();
  on = false;

  draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }
    const words = this.on ? "Ingtoninator Enabled" : "Ingtoninator Disabled";
    const button = uiLib.icon_button("toggle", "star", words);
    if (!this.on) {
      button.selected = true;
      button.tone = "danger";
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const migrateResult = migrate(this.host, "on", "is_enabled", h.to_owned);
    if (
      (typeof migrateResult !== "string" && migrateResult?.variant === "Moved") ||
      migrateResult === "Kept"
    ) {
      putStored(this.host, marker("start_on", "is_enabled"), true);
    } else if (migrateResult === "Nothing") {
      migrate(this.host, "start_on", "is_enabled", h.to_owned);
    } else if (migrateResult === "Later") {
    }
    this.on = this.host.boolean("is_enabled");
    this.draw();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.on = this.host.boolean("is_enabled");
      this.draw();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = h.filter(
      "draft" in hook.subject ? hook.subject.draft : undefined,
      (item) => this.on && hook.hook === "message_pre_send",
    );
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const seed =
      appNowMs() ^
      h.fold(h.bytes(draft.body), 0xcbf2_9ce4_8422_2325, (h16, b) =>
        h.wrapping_mul(h16 ^ Number(b), 0x100_0000_01b3),
      );
    const count = Math.trunc(Math.max(integerSetting(this.host, "words"), 1));
    const suffix = this.host.string("suffix");
    const applyResult = apply(draft.body, suffix, count, this.host.boolean("skip_code"), seed | 1);
    if (applyResult != null) {
      const body = applyResult;
      return {
        changed: {
          draft: Object.assign(h.clone(draft), {
            body,
          }),
        },
      };
    } else return "unchanged";
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "toggle") {
        this.on = !this.on;
        this.host.set("is_enabled", this.on);
        this.draw();
      }
    }
  }
}

const plugin = new Ington();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
