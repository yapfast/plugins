import { register, type Batch, type Fields, type Outcome } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";

export const DEFAULT_EMOJI_SIZE = 48;
export const DEFAULT_STICKER_SIZE = 160;
export const MAX_LINKS = 16;

export function emojiIn(target: string) {
  try {
    const at = h.requireValue(h.find(target, "/emojis/"));
    const rest = target.slice(at + "/emojis/".length, undefined);
    const digits = h.take_while(h.bytes(rest), h.is_ascii_digit).count();
    if (digits === 0) return;
    const after = rest.slice(digits);
    const ext = h.requireValue(
      ["png", "webp", "gif"].find((ext) =>
        h.is_some_and(h.strip_prefix(after, "."), (tail) => h.starts_with(tail, ext)),
      ),
    );
    return [rest.slice(0, digits), ext === "gif"];
  } catch (error) {
    return h.propagate(error);
  }
}

export function stickerIn(target: string) {
  try {
    const at = h.requireValue(h.find(target, "/stickers/"));
    const rest = target.slice(at + "/stickers/".length, undefined);
    const digits = h.take_while(h.bytes(rest), h.is_ascii_digit).count();
    return digits > 0 && rest.slice(digits).startsWith(".") ? rest.slice(0, digits) : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A query parameter of an address, decoded (`%20` and `+` as spaces). */
export function param(target: string, key: string) {
  try {
    const query = h.requireValue(h.split(h.requireValue(h.split_once(target, "?"))[1], "#").next());
    return h.find_map(h.split(query, "&"), (pair) => {
      const entry = h.split_once(pair, "=") ?? [pair, ""];
      const [name, value] = entry;
      return h.equal(name, key) ? decode(value) : undefined;
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export function decode(value: string) {
  const bytes = h.as_bytes(value);
  let out = [];
  let at = 0;
  while (at < bytes.length) {
    const nextAt = bytes[at];
    if (nextAt === "+".charCodeAt(0)) {
      out = h.append(out, " ".charCodeAt(0));
    } else if (nextAt === "%".charCodeAt(0) && at + 2 < bytes.length) {
      const hex = h.from_utf8(bytes.slice(at + 1, at + 3)) ?? "";
      const byte = h.from_str_radix(hex, 16);
      if (byte != null) {
        out = h.append(out, byte);
        at += 2;
      } else if (h.failed(byte)) {
        out = h.append(out, "%".charCodeAt(0));
      }
    } else {
      out = h.append(out, nextAt);
    }
    at += 1;
  }
  return h.from_utf8_lossy(out);
}

/** Every link in Discord's text, in order: `[text](https://…)` and bare `http(s)://` addresses (ending at whitespace), outside inline code. */
export function links(content: string) {
  let found: Link[] = [];
  let at = 0;
  if (!content.includes("http")) return found;
  while (at < content.length) {
    const rest = content.slice(at);
    if (content[at] === "`") {
      const findResult = h.find(rest.slice(1), "`");
      if (findResult != null) {
        const end = findResult;
        at += end + 2;
      } else {
        at += 1;
      }
      continue;
    }
    let entry;
    let close;
    if (
      content[at] === "[" &&
      ((entry = h.find(rest, "](")), entry != null) &&
      ((close = entry), true) &&
      close > 1 &&
      !h.contains(rest.slice(1, close), "\n")
    ) {
      const targetStart = close + 2;
      const tail = rest.slice(targetStart);
      let nextEntry;
      let end;
      if (
        (tail.startsWith("https://") || tail.startsWith("http://")) &&
        ((nextEntry = h.find(tail, ")")), nextEntry != null) &&
        ((end = nextEntry), true) &&
        !h.contains(tail.slice(0, end), h.is_whitespace)
      ) {
        const nextWritten = rest.slice(0, targetStart + end + 1);
        found.push(
          Object.assign(new Link(), {
            written: nextWritten,
            target: tail.slice(0, end),
          }),
        );
        at += nextWritten.length;
        continue;
      }
    }
    if (
      (rest.startsWith("https://") || rest.startsWith("http://")) &&
      (at === 0 || !h.ends_with(content.slice(0, at), (c: string) => h.is_alphanumeric(c)))
    ) {
      const end = h.find(rest, h.is_whitespace) ?? rest.length;
      const address = h.trim_end_matches(rest.slice(0, end), [".", ",", "!", "?", ")", ">"]);
      found.push(
        Object.assign(new Link(), {
          written: address,
          target: address,
        }),
      );
      at += Math.max(h.len(address), 1);
      continue;
    }
    at++;
  }
  return found;
}

/** The original's `hyperLinkOnlyRegex`: the whole message is one `[text](https://…)`. */
export function hyperlinkOnly(content: string, nextLinks: Link[]) {
  return (() => {
    if (
      nextLinks.length === 1 &&
      nextLinks[0].written !== nextLinks[0].target &&
      nextLinks[0].written === content
    ) {
      return true;
    } else {
      return false;
    }
  })();
}

/** A custom emoji's name as Discord's markup takes it: letters, digits and `_`, at least two; `FakeNitroEmoji` otherwise, as the original falls back. */
export function emojiName(name: string | undefined) {
  return h.otherwise(
    h.filter(
      h.map(name, (nextName) =>
        h.joinText(h.filter(h.chars(nextName), (c) => h.is_ascii_alphanumeric(c) || c === "_").take(32)),
      ),
      (nextName) => nextName.length >= 2,
    ),
    () => "FakeNitroEmoji",
  );
}

export function transform(content: string, receive: Receive) {
  const out = new Transform();
  if (!receive.emojis && !receive.stickers) return out;
  const nextContent = content.trim();
  const found = links(nextContent);
  if (found.length === 0) return out;
  const alone = (() => {
    const sliceResult = found.slice(0);
    if (sliceResult.length === 1 && sliceResult[0].written === nextContent) {
      return true;
    } else {
      return false;
    }
  })();
  if (!receive.compound && !alone && !hyperlinkOnly(nextContent, found)) return out;
  for (const link of found) {
    if (receive.stickers && stickerIn(link.target) != null) {
      out.replace.push([h.clone(link.written), ""]);
      if (!h.contains(out.sticker_links, link.target)) {
        out.sticker_links.push(link.target);
      }
      continue;
    }
    let entry;
    let id;
    let gif;
    if (
      receive.emojis &&
      ((entry = emojiIn(link.target)), entry != null) &&
      ((id = entry[0]), true) &&
      ((gif = entry[1]), true)
    ) {
      const animated = gif || param(link.target, "animated") === "true";
      const name = emojiName(param(link.target, "name"));
      const markup = `<${animated ? "a" : ""}:${name}:${id}>`;
      out.replace.push([h.clone(link.written), markup]);
      if (!h.contains(out.hide_links, link.target)) {
        out.hide_links.push(link.target);
      }
    }
  }
  h.dedup(out.replace);
  h.truncate(out.replace, 32);
  h.truncate(out.hide_links, MAX_LINKS);
  h.truncate(out.sticker_links, MAX_LINKS);
  return out;
}

/** The original's `getWordBoundary`: a space when the character at `at` isn't whitespace (or the text's edge). */
export function wordBoundary(text: string, at: number | undefined) {
  const andThenResult = h.and_then(at, (nextAt) => h.chars(text.slice(nextAt)).next());
  if (andThenResult != null && !h.is_whitespace(andThenResult)) {
    return " ";
  } else {
    return "";
  }
}

/** How the sending side writes one item: the address, or `[text](address)`. */
export function written(address: string, name: string, hyperlink: boolean, text: string) {
  if (hyperlink) return `[${h.replace(text, "{{NAME}}", name)}](${address})`;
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
  for (const byte of h.items(h.bytes(value))) {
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
      out += `%${h.format(byte, "02X")}`;
    }
  }
  return out;
}

/** The original's emoji replacement in a draft: `markup` (`<:name:id>`) at `offset` becomes its link, with a space either side where a word touches. */
export function swapEmoji(text: string, markup: string, link: string) {
  const findResult = h.find(text, markup);
  if (findResult == null) return text;
  const offset = findResult;
  const before = wordBoundary(
    text,
    h.map(h.checked_sub(offset, 1), (at) =>
      h.map_or(h.last(h.char_indices(text.slice(0, offset))), at, (item) => item[0]),
    ),
  );
  const after = wordBoundary(
    text,
    h.filter(offset + markup.length, (end) => end < text.length),
  );
  return `${text.slice(0, offset)}${before}${link}${after}${text.slice(offset + markup.length, undefined)}`;
}

export class FakeNitro {
  host = new Host();

  receive() {
    return Object.assign(new Receive(), {
      emojis: this.host.boolean("transform_emojis"),
      stickers: this.host.boolean("transform_stickers"),
      compound: this.host.boolean("transform_compound_sentence"),
    });
  }

  decorate(request: DecorateRequest) {
    const found = transform(request.body_raw, this.receive());
    if (h.is_empty(found)) return;
    const replace = found.replace.map((item) => {
      const [from, to] = item;
      return {
        from,
        to,
      };
    });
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

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      redecorate();
    }
  }

  handleHook(): Outcome {
    return "unchanged";
  }
}

export class Receive {
  emojis = false;
  stickers = false;
  compound = false;
}

export class Link {
  /** The link as written: the address, or the whole `[text](address)`. */
  written = "";
  target = "";
}

export class Transform {
  replace: [string, string][] = [];
  hide_links: string[] = [];
  sticker_links: string[] = [];

  isEmpty() {
    return this.replace.length === 0 && this.hide_links.length === 0 && this.sticker_links.length === 0;
  }
}

const plugin = new FakeNitro();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
