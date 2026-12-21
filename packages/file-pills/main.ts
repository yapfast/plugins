import { register, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, TextSwap, redecorate } from "../../kit/index";

export const STARTS = [
  "https://cdn.discordapp.com/attachments/",
  "https://media.discordapp.net/attachments/",
];

/** The file name a link to a file sent in a Discord message shows as: for an address on Discord's CDN or media proxy under `/attachments/`, with two numeric ids before the name; none for any other. */
export function attachmentName(address: string) {
  try {
    const path = h.requireValue(h.find_map(h.iter(STARTS), (start) => h.strip_prefix(address, start)));
    const nextPath = h.split(path, ["?", "#"]).next() ?? "";
    const parts = h.split(nextPath, "/");
    const ids = [h.requireValue(parts.next()), h.requireValue(parts.next())];
    const name = h.requireValue(parts.next());
    return ids.every((id) => !h.is_empty(id) && /^[0-9]*$/.test(id)) &&
      !h.is_empty(name) &&
      parts.next() == null
      ? name
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** `%20` and the like as the characters they spell; text that isn't valid UTF-8 once decoded stays as it was. */
export function percentDecode(name: string) {
  const bytes = h.as_bytes(name);
  let out = [];
  let at = 0;
  while (at < bytes.length) {
    const hex = (b: number) => h.to_digit(String.fromCodePoint(b), 16);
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
  return h.otherwise(h.from_utf8(out), (item: unknown) => name);
}

/** Markdown characters in a name, backslashed so the name shows as it is. */
export function escaped(name: string) {
  let out = "";
  for (const ch of h.items(h.chars(name))) {
    if (h.contains("\\`*_[]<>|~", ch)) {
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
    for (const nextItem of h.items(h.match_indices(text, start))) {
      const at = nextItem[0];
      const tail = text.slice(at);
      const end = h.find(tail, (c) => h.is_whitespace(c) || c === "<" || c === ">") ?? tail.length;
      const raw = tail.slice(0, end);
      const address = h.trim_end_matches(raw, [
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
      const before = h.next_back(h.chars(text.slice(0, at)));
      const after = h.chars(text.slice(at + h.len(address), undefined)).next();
      const entry = h.entry(found, address).orInsertWith(() => [0, 0]);
      const tailClean =
        h.equal(h.len(address), raw.length) ||
        !h.contains(raw.slice(h.len(address), undefined), ["*", "_", "~", "|", "]"]);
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
  if (!h.contains(text, "/attachments/")) return [];
  let out = [];
  for (const item of h.items(addresses(text))) {
    const address = item[0];
    const bare = item[1][0];
    const bracketed = item[1][1];
    const total = h.matches(text, h.as_str(address)).count();
    let from;
    const entry = [bare, bracketed] as const;
    if (entry[1] === 0 && h.equal(entry[0], total)) {
      from = h.clone(address);
    } else if (entry[0] === 0 && h.equal(entry[1], total)) {
      from = `<${address}>`;
    } else {
      continue;
    }
    const attachmentNameResult = attachmentName(address);
    if (attachmentNameResult == null) continue;
    const name = attachmentNameResult;
    const nextName = decode ? percentDecode(name) : name;
    const target = h.replace(h.replace(address, "(", "%28"), ")", "%29");
    out = h.append(out, TextSwap.create(from, `[${escaped(nextName)}](${target})`));
  }
  return out;
}

export class Pills {
  host = new Host();

  decorate(request: DecorateRequest) {
    const replace = swaps(request.body, this.host.boolean("decode"));
    return Object.assign(new Decoration(), {
      replace,
    }).intoAnswer();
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
}

const plugin = new Pills();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
