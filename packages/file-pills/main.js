import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
export const STARTS = [
  "https://cdn.discordapp.com/attachments/",
  "https://media.discordapp.net/attachments/",
];
export function attachment_name(address) {
  try {
    let path = h.requireValue(h.iter(STARTS).find_map((start) => h.strip_prefix(address, start)));
    let path1 = h.split(path, ["?", "#"]).next() ?? "";
    let parts = h.split(path1, "/");
    let ids = [h.requireValue(parts.next()), h.requireValue(parts.next())];
    let name = h.requireValue(parts.next());
    return h.iter(ids).all((id) => !h.is_empty(id) && h.bytes(id).all((b) => h.is_ascii_digit(b))) &&
      !h.is_empty(name) &&
      parts.next() == null
      ? name
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function percent_decode(name) {
  let bytes = h.as_bytes(name);
  let out = [];
  let at = 0;
  while (at < h.len(bytes)) {
    let hex = (b) => h.to_digit(String.fromCodePoint(b), 16);
    {
      let value2;
      let high;
      let low;
      if (
        h.equal(bytes[at], "%".charCodeAt(0)) &&
        at + 2 < h.len(bytes) &&
        ((value2 = [hex(bytes[at + 1]), hex(bytes[at + 2])]), value2[0] != null && value2[1] != null) &&
        ((high = value2[0]), true) &&
        ((low = value2[1]), true)
      ) {
        out = h.append(out, h.integer(high * 16 + low));
        at += 3;
      } else {
        out = h.append(out, bytes[at]);
        at += 1;
      }
    }
  }

  return h.otherwise(h.from_utf8(out), (arg3) => name);
}
export function escaped(name) {
  let out = "";
  for (const item4 of h.items(h.chars(name))) {
    let ch = item4;
    if (h.contains("\\`*_[]<>|~", ch)) {
      out = h.append(out, "\\");
    }

    out = h.append(out, ch);
  }
  return out;
}
export function addresses(text) {
  let found = Object.create(null);
  for (const item5 of h.items(STARTS)) {
    let start = item5;
    for (const item6 of h.items(h.match_indices(text, start))) {
      let at = item6[0];
      let tail = text.slice(at, undefined);
      let end = h.find(tail, (c) => h.is_whitespace(c) || h.equal(c, "<") || h.equal(c, ">")) ?? h.len(tail);
      let raw = tail.slice(0, end);
      let address = h.trim_end_matches(raw, [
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
      if (attachment_name(address) == null) {
        continue;
      }

      let before = h.chars(text.slice(0, at)).next_back();
      let after = h.chars(text.slice(at + h.len(address), undefined)).next();
      let entry = h.entry(found, address).$or_insert_with(() => [0, 0]);
      let tail_clean =
        h.equal(h.len(address), h.len(raw)) ||
        !h.contains(raw.slice(h.len(address), undefined), ["*", "_", "~", "|", "]"]);
      {
        const value7 = [before, after];
        if (
          (value7[0] == null ||
            (value7[0] != null &&
              (value7[0] === " " || value7[0] === "\n" || value7[0] === "\t" || value7[0] === "\r"))) &&
          (() => tail_clean && !h.equal(after, ">"))()
        ) {
          entry[0] += 1;
        } else if (value7[0] != null && value7[0] === "<" && value7[1] != null && value7[1] === ">") {
          entry[1] += 1;
        } else {
        }
      }
    }
  }
  return found;
}
export function swaps(text, decode) {
  if (!h.contains(text, "/attachments/")) {
    return [];
  }

  let out = [];
  for (const item8 of h.items(addresses(text))) {
    let address = item8[0];
    let bare = item8[1][0];
    let bracketed = item8[1][1];
    let total = h.matches(text, h.as_str(address)).count();
    let from9;
    {
      const value10 = [bare, bracketed];
      if (
        value10[1] === 0 &&
        (() => {
          let n = value10[0];
          return h.equal(n, total);
        })()
      ) {
        let n = value10[0];
        from9 = h.clone(address);
      } else if (
        value10[0] === 0 &&
        (() => {
          let n = value10[1];
          return h.equal(n, total);
        })()
      ) {
        let n = value10[1];
        from9 = `<${address}>`;
      } else {
        continue;
      }
    }
    let value11 = attachment_name(address);
    if (!(value11 != null)) {
      continue;
    }
    let name = value11;
    let name12;
    if (decode) {
      name12 = percent_decode(name);
    } else {
      name12 = name;
    }

    let target = h.replace(h.replace(address, "(", "%28"), ")", "%29");
    out = h.append(out, indexLib.TextSwap.new_(from9, `[${escaped(name12)}](${target})`));
  }
  return out;
}
export class Pills {
  host = new hostLib.Host();
  $decorate(request) {
    let replace = swaps(request.body, this.host.boolean("decode"));
    return Object.assign(new indexLib.Decoration(), { replace: replace }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
    }
  }
}
const plugin = new Pills();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
