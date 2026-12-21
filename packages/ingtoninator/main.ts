import { encodeUtf8 } from "@yapfast/sdk";
import { register, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  clone,
  find as findItem,
  isAlphanumeric,
  isCodePointBoundary as isCharBoundary,
  isLowercase,
  isWhitespace,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting, putStored } from "../../kit/host";
import { marker, migrate } from "../../kit/settings";
import * as ui from "../../kit/ui";
export function protectedRanges(text: string, code: boolean) {
  const out = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    let end;
    if (code && rest.startsWith("```")) {
      const value = findItem(rest.slice(3), "```");
      end = value == null ? rest.length : value + 6;
    } else if (code && rest.startsWith("`")) {
      const matchedValue = findItem(rest.slice(1), "`");
      end = matchedValue == null ? rest.length : matchedValue + 2;
    } else if (rest.startsWith("http://") || rest.startsWith("https://")) {
      end = findItem(rest, isWhitespace) ?? rest.length;
    } else if (rest.startsWith("<")) {
      const matchedValue2 = findItem(rest, ">");
      end = matchedValue2 == null ? undefined : matchedValue2 + 1;
    } else if (
      (rest.startsWith("@") || rest.startsWith("#")) &&
      !isAlphanumeric(Array.from(text.slice(0, at)).at(-1) ?? "")
    ) {
      const word =
        findItem(rest.slice(1), (c) => !(isAlphanumeric(c) || !!(c === "_" || c === "-" || c === "."))) ??
        rest.length - 1;
      end = 1 + word;
    } else if (rest.startsWith(":") && !isAlphanumeric(Array.from(text.slice(0, at)).at(-1) ?? "")) {
      const word = findItem(rest.slice(1), (c) => !(isAlphanumeric(c) || c === "_")) ?? rest.length - 1;
      end = word > 0 && rest.slice(1 + word).startsWith(":") ? word + 2 : undefined;
    } else {
      end = undefined;
    }
    const length = end;
    if (length != null && length > 0) {
      out.push([at, at + length]);
      at += length;
    } else {
      at += 1;
      while (at < text.length && !isCharBoundary(text, at)) {
        at += 1;
      }
    }
  }
  return out;
}

/** Whether a word may take the ending. */
export function legal(word: string) {
  return word.toLowerCase() !== "i" && !/[aeouy]$/i.test(word);
}

/** The word with the ending on, sharing any overlap; `undefined` if it already has it. */
export function ingtonise(word: string, suffix: string) {
  const lower = word.toLowerCase();
  const suffixLower = suffix.toLowerCase();
  const chars = Array.from(suffixLower);
  let overlap = 0;
  for (let k = Math.min(chars.length, Array.from(lower).length); k > 0; k--) {
    const head = chars.slice(0, k).join("");
    if (lower.endsWith(head)) {
      overlap = k;
      break;
    }
  }
  if (overlap === chars.length) return;
  const tail = Array.from(suffix).slice(overlap).join("");
  const shout = Array.from(word).length > 1 && Array.from(word).every((c) => !isLowercase(c));
  return `${word}${shout ? tail.toUpperCase() : tail}`;
}

/** `body` with `count` random words changed, `seed` choosing which. */
export function apply(body: string, suffix: string, count: number, code: boolean, seed: number) {
  if (suffix.length === 0) return;
  const skip = protectedRanges(body, code);
  const words: [number, number][] = [];
  for (const match of body.matchAll(/\p{L}+/gu)) {
    const at = match.index;
    if (!skip.some(([a, b]) => at >= a && at < b) && legal(match[0])) words.push([at, at + match[0].length]);
  }
  if (!words.length) return;
  const chosen: [number, number][] = [];
  const pool = words;
  for (let remaining = Math.min(count, pool.length); remaining > 0; remaining--) {
    seed ^= seed << 13;
    seed ^= seed >> 7;
    seed ^= seed << 17;
    chosen.push(...pool.splice((seed >>> 0) % pool.length, 1));
  }
  chosen.sort(([a], [b]) => a - b);
  let out = "";
  let last = 0;
  let changed = false;
  for (const [from, to] of chosen) {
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
const host = new Host();
let on = false;
function draw() {
  if (!host.boolean("show_button")) {
    ui.clearSlot("composer");
    return;
  }
  const words = on ? "Ingtoninator Enabled" : "Ingtoninator Disabled";
  const button = ui.iconButton("toggle", "star", words);
  if (!on) {
    button.selected = true;
    button.tone = "danger";
  }
  ui.setSlot("composer", ui.tree([ui.row([button])]));
}
register({
  activate() {
    host.load(manifest);
    host.readAll();
    const migrated = migrate(host, "on", "is_enabled");
    if ((typeof migrated !== "string" && migrated?.variant === "Moved") || migrated === "Kept") {
      putStored(host, marker("start_on", "is_enabled"), true);
    } else if (migrated === "Nothing") {
      migrate(host, "start_on", "is_enabled");
    } else if (migrated === "Later") {
    }
    on = host.boolean("is_enabled");
    draw();
  },
  hook(hook: Hook) {
    const matchedValue3 = "draft" in hook.subject ? hook.subject.draft : undefined;
    const draft = matchedValue3 != null && on && hook.hook === "message_pre_send" ? matchedValue3 : undefined;
    if (draft == null) return "unchanged";
    const seed =
      appNowMs() ^
      encodeUtf8(draft.body).reduce(
        (h16, b) => Math.imul(h16 ^ Number(b), 0x100_0000_01b3) >>> 0,
        0xcbf2_9ce4_8422_2325,
      );
    const count = Math.trunc(Math.max(integerSetting(host, "words"), 1));
    const suffix = host.string("suffix");
    const applyResult = apply(draft.body, suffix, count, host.boolean("skip_code"), seed | 1);
    if (applyResult != null) {
      const body = applyResult;
      return {
        changed: {
          draft: Object.assign(clone(draft), {
            body,
          }),
        },
      };
    } else return "unchanged";
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "toggle") {
        on = !on;
        host.set("is_enabled", on);
        draw();
      }
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    if (host.absorb(batch).touched()) {
      on = host.boolean("is_enabled");
      draw();
    }
  },
});
