import { register, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  bytes,
  chars as getChars,
  clone,
  filter as filterValue,
  find as findItem,
  fold,
  is_alphanumeric as isAlphanumeric,
  is_char_boundary as isCharBoundary,
  is_lowercase as isLowercase,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  items,
  len as lengthOf,
  map as mapValue,
  map_or as mapOr,
  next_back as nextBack,
  range,
  rev,
  to_owned as toOwned,
  wrapping_mul as wrappingMul,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting, putStored } from "../../kit/host";
import { marker, migrate } from "../../kit/settings";
import * as ui from "../../kit/ui";

export function protectedRanges(text: string, code: boolean) {
  const out = [];
  let at = 0;
  while (at < lengthOf(text)) {
    const rest = text.slice(at);
    let end;
    if (code && rest.startsWith("```")) {
      end = mapOr(findItem(rest.slice(3), "```"), lengthOf(rest), (e) => e + 6);
    } else if (code && rest.startsWith("`")) {
      end = mapOr(findItem(rest.slice(1), "`"), lengthOf(rest), (e) => e + 2);
    } else if (rest.startsWith("http://") || rest.startsWith("https://")) {
      end = findItem(rest, isWhitespace) ?? lengthOf(rest);
    } else if (rest.startsWith("<")) {
      end = mapValue(findItem(rest, ">"), (e) => e + 1);
    } else if (
      (rest.startsWith("@") || rest.startsWith("#")) &&
      !matchesValue(nextBack(getChars(text.slice(0, at))), isAlphanumeric)
    ) {
      const word =
        findItem(rest.slice(1), (c) => !(isAlphanumeric(c) || !!(c === "_" || c === "-" || c === "."))) ??
        lengthOf(rest) - 1;
      end = 1 + word;
    } else if (rest.startsWith(":") && !matchesValue(nextBack(getChars(text.slice(0, at))), isAlphanumeric)) {
      const word = findItem(rest.slice(1), (c) => !(isAlphanumeric(c) || c === "_")) ?? lengthOf(rest) - 1;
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
      while (at < lengthOf(text) && !isCharBoundary(text, at)) {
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
  for (const k of items(rev(range(1, Math.min(chars.length, getChars(lower).count()) + 1)))) {
    const head = chars.slice(0, k).join("");
    if (lower.endsWith(head)) {
      overlap = k;
      break;
    }
  }
  if (overlap === chars.length) return;
  const tail = Array.from(suffix).slice(overlap).join("");
  const shout = getChars(word).count() > 1 && Array.from(word).every((c) => !isLowercase(c));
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
    ui.clear_slot("composer");
    return;
  }
  const words = on ? "Ingtoninator Enabled" : "Ingtoninator Disabled";
  const button = ui.icon_button("toggle", "star", words);
  if (!on) {
    button.selected = true;
    button.tone = "danger";
  }
  ui.set_slot("composer", ui.tree([ui.row([button])]));
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const migrated = migrate(host, "on", "is_enabled", toOwned);
    if ((typeof migrated !== "string" && migrated?.variant === "Moved") || migrated === "Kept") {
      putStored(host, marker("start_on", "is_enabled"), true);
    } else if (migrated === "Nothing") {
      migrate(host, "start_on", "is_enabled", toOwned);
    } else if (migrated === "Later") {
    }
    on = host.boolean("is_enabled");
    draw();
  },
  hook(hook: Hook) {
    const draft = filterValue(
      "draft" in hook.subject ? hook.subject.draft : undefined,
      (item) => on && hook.hook === "message_pre_send",
    );
    if (draft == null) return "unchanged";
    const seed =
      appNowMs() ^
      fold(bytes(draft.body), 0xcbf2_9ce4_8422_2325, (h16, b) =>
        wrappingMul(h16 ^ Number(b), 0x100_0000_01b3),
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
