import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bytes as asBytes,
  as_str as asString,
  chars,
  contains,
  entry as mapEntry,
  find as findItem,
  from_utf8 as fromUtf8,
  hydrate,
  is_whitespace as isWhitespace,
  items,
  len as lengthOf,
  match_indices as matchIndices,
  matches,
  next_back as nextBack,
  otherwise,
  to_digit as toDigit,
  trim_end_matches as trimEndMatches,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, TextSwap, redecorate } from "../../kit/index";
export const STARTS = [
  "https://cdn.discordapp.com/attachments/",
  "https://media.discordapp.net/attachments/",
];

/** The file name a link to a file sent in a Discord message shows as: for an address on Discord's CDN or media proxy under `/attachments/`, with two numeric ids before the name; none for any other. */
export function attachmentName(address: string) {
  const prefix = STARTS.find((start) => address.startsWith(start));
  if (!prefix) return;
  return /^\d+\/\d+\/([^/]+)$/.exec(address.slice(prefix.length).split(/[?#]/, 1)[0])?.[1];
}

/** `%20` and the like as the characters they spell; text that isn't valid UTF-8 once decoded stays as it was. */
export function percentDecode(name: string) {
  const bytes = asBytes(name);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    const hex = (b: number) => toDigit(String.fromCodePoint(b), 16);
    if (bytes[at] === 37 && at + 2 < bytes.length) {
      const high = hex(bytes[at + 1]);
      const low = hex(bytes[at + 2]);
      if (high != null && low != null) {
        out.push(high * 16 + low);
        at += 3;
        continue;
      }
    }
    out.push(bytes[at++]);
  }
  return otherwise(fromUtf8(out), (item: unknown) => name);
}

/** Markdown characters in a name, backslashed so the name shows as it is. */
export function escaped(name: string) {
  let out = "";
  for (const ch of Array.from(name)) {
    if (contains("\\`*_[]<>|~", ch)) {
      out += "\\";
    }
    out += ch;
  }
  return out;
}

/** How each address in `text` stands: how many times it is bare (after whitespace or at the start, before whitespace, the end or a sentence's punctuation) and how many times in `<...>`. */
export function addresses(text: string) {
  const found = Object.create(null);
  for (const start of STARTS) {
    for (const nextItem of items(matchIndices(text, start))) {
      const at = nextItem[0];
      const tail = text.slice(at);
      const end = findItem(tail, (c) => isWhitespace(c) || c === "<" || c === ">") ?? tail.length;
      const raw = tail.slice(0, end);
      const address = trimEndMatches(raw, [
        ".",
        ",",
        ";",
        ":",
        "!",
        "?",
        ")",
        "]",
        "'",
        '"',
        "*",
        "_",
        "~",
        "|",
      ]);
      if (attachmentName(address) == null) continue;
      const before = nextBack(chars(text.slice(0, at)));
      const after = chars(text.slice(at + lengthOf(address), undefined)).next();
      const entry = mapEntry(found, address).orInsertWith(() => [0, 0]);
      const tailClean =
        lengthOf(address) === raw.length ||
        !contains(raw.slice(lengthOf(address), undefined), ["*", "_", "~", "|", "]"]);
      const nextEntry = [before, after] as const;
      if (
        (nextEntry[0] == null ||
          (nextEntry[0] != null &&
            (nextEntry[0] === " " ||
              nextEntry[0] === "\n" ||
              nextEntry[0] === "\t" ||
              nextEntry[0] === "\r"))) &&
        tailClean &&
        after !== ">"
      ) {
        entry[0] += 1;
      } else if (
        nextEntry[0] != null &&
        nextEntry[0] === "<" &&
        nextEntry[1] != null &&
        nextEntry[1] === ">"
      ) {
        entry[1] += 1;
      }
    }
  }
  return found;
}

export function swaps(text: string, decode: boolean) {
  if (!text.includes("/attachments/")) return [];
  const out = [];
  for (const item of items(addresses(text))) {
    const address = item[0];
    const bare = item[1][0];
    const bracketed = item[1][1];
    const total = matches(text, asString(address)).count();
    let from;

    if (bracketed === 0 && bare === total) {
      from = address;
    } else if (bare === 0 && bracketed === total) {
      from = `<${address}>`;
    } else {
      continue;
    }
    const name = attachmentName(address);
    if (name == null) continue;
    const nextName = decode ? percentDecode(name) : name;
    const target = address.replaceAll("(", "%28").replaceAll(")", "%29");
    out.push(TextSwap.create(from, `[${escaped(nextName)}](${target})`));
  }
  return out;
}

const host = new Host();

function decorate(request: DecorateRequest) {
  const replace = swaps(request.body, host.boolean("decode"));
  return Object.assign(new Decoration(), {
    replace,
  }).intoAnswer();
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    if (!batch.results.length) return;
    if (host.absorb(batch).touched()) {
      redecorate();
    }
  },
});
