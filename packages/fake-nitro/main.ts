import { register, type Fields, type Outcome } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_bytes as asBytes,
  bytes as getBytes,
  char_indices as charIndices,
  chars,
  checked_sub as checkedSub,
  contains,
  dedup,
  ends_with as endsWith,
  failed,
  filter as filterValue,
  find as findItem,
  format,
  from_str_radix as fromStrRadix,
  from_utf8 as fromUtf8,
  from_utf8_lossy as fromUtf8Lossy,
  hydrate,
  is_alphanumeric as isAlphanumeric,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_digit as isAsciiDigit,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  items,
  last,
  len as lengthOf,
  map as mapValue,
  map_or as mapOr,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  take_while as takeWhile,
  trim_end_matches as trimEndMatches,
  truncate,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
export const DEFAULT_EMOJI_SIZE = 48;
export const DEFAULT_STICKER_SIZE = 160;
export const MAX_LINKS = 16;

export function emojiIn(target: string) {
  const at = findItem(target, "/emojis/");
  if (at == null) return;
  const rest = target.slice(at + "/emojis/".length, undefined);
  const digits = takeWhile(getBytes(rest), isAsciiDigit).count();
  if (digits === 0) return;
  const after = rest.slice(digits);
  const ext = ["png", "webp", "gif"].find((ext) =>
    matchesValue(stripPrefix(after, "."), (tail) => tail.startsWith(ext)),
  );
  if (ext == null) return;
  return [rest.slice(0, digits), ext === "gif"];
}

export function stickerIn(target: string) {
  const at = findItem(target, "/stickers/");
  if (at == null) return;
  const rest = target.slice(at + "/stickers/".length, undefined);
  const digits = takeWhile(getBytes(rest), isAsciiDigit).count();
  return digits > 0 && rest.slice(digits).startsWith(".") ? rest.slice(0, digits) : undefined;
}

/** A query parameter of an address, decoded (`%20` and `+` as spaces). */
export function param(target: string, key: string) {
  const start = target.indexOf("?");
  if (start < 0) return;
  for (const pair of target
    .slice(start + 1)
    .split("#", 1)[0]
    .split("&")) {
    const [name, value] = splitOnce(pair, "=") ?? [pair, ""];
    if (name === key) return decode(value);
  }
}

export function decode(value: string) {
  const bytes = asBytes(value);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    const nextAt = bytes[at];
    if (nextAt === "+".charCodeAt(0)) {
      out.push(" ".charCodeAt(0));
    } else if (nextAt === "%".charCodeAt(0) && at + 2 < bytes.length) {
      const hex = fromUtf8(bytes.slice(at + 1, at + 3)) ?? "";
      const byte = fromStrRadix(hex, 16);
      if (byte != null) {
        out.push(byte);
        at += 2;
      } else if (failed(byte)) {
        out.push("%".charCodeAt(0));
      }
    } else {
      out.push(nextAt);
    }
    at += 1;
  }
  return fromUtf8Lossy(out);
}

/** Every link in Discord's text, in order: `[text](https://…)` and bare `http(s)://` addresses (ending at whitespace), outside inline code. */
export function links(content: string) {
  const found: Link[] = [];
  let at = 0;
  if (!content.includes("http")) return found;
  while (at < content.length) {
    const rest = content.slice(at);
    if (content[at] === "`") {
      const findResult = findItem(rest.slice(1), "`");
      if (findResult != null) {
        const end = findResult;
        at += end + 2;
      } else {
        at += 1;
      }
      continue;
    }
    if (content[at] === "[") {
      const entry = findItem(rest, "](");
      if (entry != null) {
        const close = entry;
        if (close > 1 && !rest.slice(1, close).includes("\n")) {
          const targetStart = close + 2;
          const tail = rest.slice(targetStart);
          if (tail.startsWith("https://") || tail.startsWith("http://")) {
            const nextEntry = findItem(tail, ")");
            if (nextEntry != null) {
              const end = nextEntry;
              if (!contains(tail.slice(0, end), isWhitespace)) {
                const nextWritten = rest.slice(0, targetStart + end + 1);
                found.push({
                  written: nextWritten,
                  target: tail.slice(0, end),
                });
                at += nextWritten.length;
                continue;
              }
            }
          }
        }
      }
    }
    if (
      (rest.startsWith("https://") || rest.startsWith("http://")) &&
      (at === 0 || !endsWith(content.slice(0, at), (c: string) => isAlphanumeric(c)))
    ) {
      const end = findItem(rest, isWhitespace) ?? rest.length;
      const address = trimEndMatches(rest.slice(0, end), [".", ",", "!", "?", ")", ">"]);
      found.push({
        written: address,
        target: address,
      });
      at += Math.max(lengthOf(address), 1);
      continue;
    }
    at++;
  }
  return found;
}

/** The original's `hyperLinkOnlyRegex`: the whole message is one `[text](https://…)`. */
export function hyperlinkOnly(content: string, nextLinks: Link[]) {
  if (
    nextLinks.length === 1 &&
    nextLinks[0].written !== nextLinks[0].target &&
    nextLinks[0].written === content
  ) {
    return true;
  } else {
    return false;
  }
}

/** A custom emoji's name as Discord's markup takes it: letters, digits and `_`, at least two; `FakeNitroEmoji` otherwise, as the original falls back. */
export function emojiName(name: string | undefined) {
  return (
    filterValue(
      mapValue(name, (nextName) =>
        Array.from(nextName)
          .filter((c) => isAsciiAlphanumeric(c) || c === "_")
          .slice(0, 32)
          .join(""),
      ),
      (nextName) => nextName.length >= 2,
    ) ?? "FakeNitroEmoji"
  );
}

export function transform(content: string, receive: Receive) {
  const out = new Transform();
  if (!receive.emojis && !receive.stickers) return out;
  const nextContent = content.trim();
  const found = links(nextContent);
  if (found.length === 0) return out;
  const alone = found.length === 1 && found[0].written === nextContent;
  if (!receive.compound && !alone && !hyperlinkOnly(nextContent, found)) return out;
  for (const link of found) {
    if (receive.stickers && stickerIn(link.target) != null) {
      out.replace.push([link.written, ""]);
      if (!out.sticker_links.includes(link.target)) {
        out.sticker_links.push(link.target);
      }
      continue;
    }
    if (receive.emojis) {
      const entry = emojiIn(link.target);
      if (entry != null) {
        const id = entry[0];
        const gif = entry[1];
        const animated = gif || param(link.target, "animated") === "true";
        const name = emojiName(param(link.target, "name"));
        const markup = `<${animated ? "a" : ""}:${name}:${id}>`;
        out.replace.push([link.written, markup]);
        if (!out.hide_links.includes(link.target)) {
          out.hide_links.push(link.target);
        }
      }
    }
  }
  dedup(out.replace);
  truncate(out.replace, 32);
  truncate(out.hide_links, MAX_LINKS);
  truncate(out.sticker_links, MAX_LINKS);
  return out;
}

/** The original's `getWordBoundary`: a space when the character at `at` isn't whitespace (or the text's edge). */
export function wordBoundary(text: string, at: number | undefined) {
  const match = andThen(at, (nextAt) => chars(text.slice(nextAt)).next());
  if (match != null && !isWhitespace(match)) {
    return " ";
  } else {
    return "";
  }
}

/** How the sending side writes one item: the address, or `[text](address)`. */
export function written(address: string, name: string, hyperlink: boolean, text: string) {
  if (hyperlink) return `[${text.replaceAll("{{NAME}}", name)}](${address})`;
  return address;
}

/** The address the original sends for a custom emoji: `https://cdn.discordapp.com/emojis/<id>.<webp|gif>?size=N&name=…&lossless=true` (Discord's `getEmojiURL`, then `size`, `name` and `lossless` set). */
export function emojiLink(id: string, name: string, animated: boolean, size: number) {
  const ext = animated ? "gif" : "webp";
  return `https://cdn.discordapp.com/emojis/${id}.${ext}?size=${size}&name=${encode(name)}&lossless=true`;
}

/** The original's `getStickerLink` with `name` and `lossless` set: `https://media.discordapp.net/stickers/<id>.<png|gif>?size=N&name=…&lossless=true`. */
export function stickerLink(id: string, name: string, gif: boolean, size: number) {
  const ext = gif ? "gif" : "png";
  return `https://media.discordapp.net/stickers/${id}.${ext}?size=${size}&name=${encode(name)}&lossless=true`;
}

export function encode(value: string) {
  let out = "";
  for (const byte of items(getBytes(value))) {
    if (
      (byte >= "A".charCodeAt(0) && byte <= "Z".charCodeAt(0)) ||
      (byte >= "a".charCodeAt(0) && byte <= "z".charCodeAt(0)) ||
      (byte >= "0".charCodeAt(0) && byte <= "9".charCodeAt(0)) ||
      byte === "-".charCodeAt(0) ||
      byte === "_".charCodeAt(0) ||
      byte === ".".charCodeAt(0) ||
      byte === "~".charCodeAt(0)
    ) {
      out += String.fromCodePoint(byte);
    } else if (byte === " ".charCodeAt(0)) {
      out += "+";
    } else {
      out += `%${format(byte, "02X")}`;
    }
  }
  return out;
}

/** The original's emoji replacement in a draft: `markup` (`<:name:id>`) at `offset` becomes its link, with a space either side where a word touches. */
export function swapEmoji(text: string, markup: string, link: string) {
  const offset = findItem(text, markup);
  if (offset == null) return text;
  const before = wordBoundary(
    text,
    mapValue(checkedSub(offset, 1), (at) =>
      mapOr(last(charIndices(text.slice(0, offset))), at, (item) => item[0]),
    ),
  );
  const after = wordBoundary(
    text,
    filterValue(offset + markup.length, (end) => end < text.length),
  );
  return `${text.slice(0, offset)}${before}${link}${after}${text.slice(offset + markup.length, undefined)}`;
}

const host = new Host();

function onReceive() {
  return {
    emojis: host.boolean("transform_emojis"),
    stickers: host.boolean("transform_stickers"),
    compound: host.boolean("transform_compound_sentence"),
  };
}

function decorate(request: DecorateRequest) {
  const found = transform(request.body_raw, onReceive());
  if (isEmpty(found)) return;
  const replace = found.replace.map(([from, to]) => ({
    from,
    to,
  }));
  const answer: Fields = {
    replace,
  };
  if (found.hide_links.length !== 0) {
    answer.hide_links = found.hide_links;
  }
  if (found.sticker_links.length !== 0) {
    answer.sticker_links = found.sticker_links;
  }
  return answer;
}

export type Receive = {
  emojis: boolean;
  stickers: boolean;
  compound: boolean;
};

export type Link = {
  /** The link as written: the address, or the whole `[text](address)`. */ written: string;
  target: string;
};

export class Transform {
  replace: [string, string][] = [];
  hide_links: string[] = [];
  sticker_links: string[] = [];
  isEmpty() {
    return this.replace.length === 0 && this.hide_links.length === 0 && this.sticker_links.length === 0;
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
  },
  hook(): Outcome {
    return "unchanged";
  },
  event(batch) {
    if (!batch.results.length) return;
    if (host.absorb(batch).touched()) {
      redecorate();
    }
  },
});
