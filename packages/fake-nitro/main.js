import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json";
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
export const DEFAULT_EMOJI_SIZE = 48;
export const DEFAULT_STICKER_SIZE = 160;
export const MAX_LINKS = 16;
export function emoji_in(target) {
  try {
    let at = h.requireValue(h.find(target, "/emojis/"));
    let rest = target.slice(at + h.len("/emojis/"), undefined);
    let digits = h.bytes(rest).take_while(h.is_ascii_digit).count();
    if (h.equal(digits, 0)) {
      return undefined;
    }

    let after = rest.slice(digits, undefined);
    let ext = h.requireValue(
      h.find(h.iter(["png", "webp", "gif"]), (ext) =>
        h.is_some_and(h.strip_prefix(after, "."), (tail) => h.starts_with(tail, ext)),
      ),
    );
    return [rest.slice(0, digits), h.equal(ext, "gif")];
  } catch (error) {
    return h.propagate(error);
  }
}
export function sticker_in(target) {
  try {
    let at = h.requireValue(h.find(target, "/stickers/"));
    let rest = target.slice(at + h.len("/stickers/"), undefined);
    let digits = h.bytes(rest).take_while(h.is_ascii_digit).count();
    return digits > 0 && h.starts_with(rest.slice(digits, undefined), ".")
      ? (() => rest.slice(0, digits))()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function param(target, key) {
  try {
    let query = h.requireValue(h.split(h.requireValue(h.split_once(target, "?"))[1], "#").next());
    return h.split(query, "&").find_map((pair) => {
      let value1 = h.split_once(pair, "=") ?? [pair, ""];
      let name = value1[0];
      let value = value1[1];
      return h.equal(name, key) ? (() => decode(value))() : undefined;
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function decode(value) {
  let bytes = h.as_bytes(value);
  let out = [];
  let at = 0;
  while (at < h.len(bytes)) {
    {
      const value2 = bytes[at];
      if (value2 === "+".charCodeAt(0)) {
        out = h.append(out, " ".charCodeAt(0));
      } else if (value2 === "%".charCodeAt(0) && (() => at + 2 < h.len(bytes))()) {
        let hex = h.from_utf8(bytes.slice(at + 1, at + 3)) ?? "";
        {
          const value3 = h.from_str_radix(hex, 16);
          if (!h.failed(value3)) {
            let byte = value3;

            out = h.append(out, byte);
            at += 2;
          } else if (h.failed(value3)) {
            out = h.append(out, "%".charCodeAt(0));
          }
        }
      } else {
        let byte = value2;
        out = h.append(out, byte);
      }
    }
    at += 1;
  }

  return h.from_utf8_lossy(out);
}
export function links(content) {
  let found = [];
  let at = 0;
  let bytes = h.as_bytes(content);
  while (at < h.len(content)) {
    let rest = content.slice(at, undefined);
    if (h.equal(bytes[at], "`".charCodeAt(0))) {
      {
        const value4 = h.find(rest.slice(1, undefined), "`");
        if (value4 != null) {
          let end = value4;
          at += end + 2;
        } else if (value4 == null) {
          at += 1;
        }
      }
      continue;
    }

    {
      let value5;
      let close;
      if (
        h.equal(bytes[at], "[".charCodeAt(0)) &&
        ((value5 = h.find(rest, "](")), value5 != null) &&
        ((close = value5), true) &&
        close > 1 &&
        !h.contains(rest.slice(1, close), "\n")
      ) {
        let target_start = close + 2;
        let tail = rest.slice(target_start, undefined);
        {
          let value6;
          let end;
          if (
            (h.starts_with(tail, "https://") || h.starts_with(tail, "http://")) &&
            ((value6 = h.find(tail, ")")), value6 != null) &&
            ((end = value6), true) &&
            !h.contains(tail.slice(0, end), h.is_whitespace)
          ) {
            let written7 = rest.slice(0, target_start + end + 1);
            found = h.append(
              found,
              Object.assign(new Link(), { written: written7, target: tail.slice(0, end) }),
            );
            at += h.len(written7);
            continue;
          }
        }
      }
    }
    if (
      (h.starts_with(rest, "https://") || h.starts_with(rest, "http://")) &&
      (h.equal(at, 0) || !h.ends_with(content.slice(0, at), (c) => h.is_alphanumeric(c)))
    ) {
      let end = h.find(rest, h.is_whitespace) ?? h.len(rest);
      let address = h.trim_end_matches(rest.slice(0, end), [".", ",", "!", "?", ")", ">"]);
      found = h.append(found, Object.assign(new Link(), { written: address, target: address }));
      at += Math.max(h.len(address), 1);
      continue;
    }

    at += h.map_or(h.chars(rest).next(), 1, h.len_utf8);
  }

  return found;
}
export function hyperlink_only(content, links8) {
  return (() => {
    const value9 = links8;
    if (
      value9.length === 1 &&
      (() => {
        let one = value9[0];
        return !h.equal(one.written, one.target) && h.equal(one.written, content);
      })()
    ) {
      let one = value9[0];
      return true;
    } else {
      return false;
    }
  })();
}
export function emoji_name(name) {
  return h.otherwise(
    h.filter(
      h.map(name, (name11) =>
        h.joinText(h.filter(h.chars(name11), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "_")).take(32)),
      ),
      (name10) => h.len(name10) >= 2,
    ),
    () => "FakeNitroEmoji",
  );
}
export function transform(content, receive) {
  let out = new Transform();
  if (!receive.emojis && !receive.stickers) {
    return out;
  }

  let content12 = content.trim();
  let found = links(content12);
  if (h.is_empty(found)) {
    return out;
  }

  let alone = (() => {
    const value13 = found.slice(0, undefined);
    if (
      value13.length === 1 &&
      (() => {
        let one = value13[0];
        return h.equal(one.written, content12);
      })()
    ) {
      let one = value13[0];
      return true;
    } else {
      return false;
    }
  })();
  if (!receive.compound && !alone && !hyperlink_only(content12, found)) {
    return out;
  }

  for (const item14 of h.items(found)) {
    let link = item14;
    if (receive.stickers && sticker_in(link.target) != null) {
      out.replace = h.append(out.replace, [h.clone(link.written), ""]);
      if (!h.contains(out.sticker_links, link.target)) {
        out.sticker_links = h.append(out.sticker_links, link.target);
      }

      continue;
    }

    {
      let value15;
      let id;
      let gif;
      if (
        receive.emojis &&
        ((value15 = emoji_in(link.target)), value15 != null) &&
        ((id = value15[0]), true) &&
        ((gif = value15[1]), true)
      ) {
        let animated = gif || h.equal(param(link.target, "animated"), "true");
        let name = emoji_name(param(link.target, "name"));
        let markup = `<${(() => {
          if (animated) {
            return "a";
          } else {
            return "";
          }
        })()}:${name}:${id}>`;
        out.replace = h.append(out.replace, [h.clone(link.written), markup]);
        if (!h.contains(out.hide_links, link.target)) {
          out.hide_links = h.append(out.hide_links, link.target);
        }
      }
    }
  }
  h.dedup(out.replace);
  h.truncate(out.replace, 32);
  h.truncate(out.hide_links, MAX_LINKS);
  h.truncate(out.sticker_links, MAX_LINKS);
  return out;
}
export function word_boundary(text, at) {
  const value16 = h.and_then(at, (at17) => h.chars(text.slice(at17, undefined)).next());
  if (
    value16 != null &&
    (() => {
      let c = value16;
      return !h.is_whitespace(c);
    })()
  ) {
    let c = value16;
    return " ";
  } else {
    return "";
  }
}
export function written(address, name, hyperlink, text) {
  if (hyperlink) {
    return `[${h.replace(text, "{{NAME}}", name)}](${address})`;
  } else {
    return address;
  }
}
export function emoji_link(id, name, animated, size) {
  let ext18;
  if (animated) {
    ext18 = "gif";
  } else {
    ext18 = "webp";
  }

  return `https://cdn.discordapp.com/emojis/${id}.${ext18}?size=${size}&name=${encode(name)}&lossless=true`;
}
export function sticker_link(id, name, gif, size) {
  let ext19;
  if (gif) {
    ext19 = "gif";
  } else {
    ext19 = "png";
  }

  return `https://media.discordapp.net/stickers/${id}.${ext19}?size=${size}&name=${encode(name)}&lossless=true`;
}
export function encode(value) {
  let out = "";
  for (const item20 of h.items(h.bytes(value))) {
    let byte = item20;
    {
      const value21 = byte;
      if (
        (value21 >= "A".charCodeAt(0) && value21 <= "Z".charCodeAt(0)) ||
        (value21 >= "a".charCodeAt(0) && value21 <= "z".charCodeAt(0)) ||
        (value21 >= "0".charCodeAt(0) && value21 <= "9".charCodeAt(0)) ||
        value21 === "-".charCodeAt(0) ||
        value21 === "_".charCodeAt(0) ||
        value21 === ".".charCodeAt(0) ||
        value21 === "~".charCodeAt(0)
      ) {
        out = h.append(out, String.fromCodePoint(byte));
      } else if (value21 === " ".charCodeAt(0)) {
        out = h.append(out, "+");
      } else {
        out += `%${h.format(byte, "02X")}`;
      }
    }
  }
  return out;
}
export function swap_emoji(text, markup, link) {
  let value22 = h.find(text, markup);
  if (!(value22 != null)) {
    return text;
  }
  let offset = value22;
  let before = word_boundary(
    text,
    h.map(h.checked_sub(offset, 1), (at) =>
      h.map_or(h.last(h.char_indices(text.slice(0, offset))), at, (arg23) => {
        let i = arg23[0];
        return i;
      }),
    ),
  );
  let after = word_boundary(
    text,
    h.filter(offset + h.len(markup), (end) => end < h.len(text)),
  );
  return `${text.slice(0, offset)}${before}${link}${after}${text.slice(offset + h.len(markup), undefined)}`;
}
export class FakeNitro {
  host = new hostLib.Host();
  $receive() {
    return Object.assign(new Receive(), {
      emojis: this.host.boolean("transform_emojis"),
      stickers: this.host.boolean("transform_stickers"),
      compound: this.host.boolean("transform_compound_sentence"),
    });
  }
  $decorate(request) {
    let found = transform(request.body_raw, this.$receive());
    if (h.is_empty(found)) {
      return undefined;
    }

    let replace = h.collect(
      h.map(h.iter(found.replace), (arg24) => {
        let from = arg24[0];
        let to = arg24[1];
        return { from: from, to: to };
      }),
    );
    let answer = { replace: replace };
    if (!h.is_empty(found.hide_links)) {
      answer["hide_links"] = found.hide_links;
    }

    if (!h.is_empty(found.sticker_links)) {
      answer["sticker_links"] = found.sticker_links;
    }

    return answer;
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
  $hook(_ctx, _hook) {
    return "unchanged";
  }
}
export class Receive {
  emojis = false;
  stickers = false;
  compound = false;
}
export class Link {
  written = "";
  target = "";
}
export class Transform {
  replace = [];
  hide_links = [];
  sticker_links = [];
  $is_empty() {
    return h.is_empty(this.replace) && h.is_empty(this.hide_links) && h.is_empty(this.sticker_links);
  }
}
const plugin = new FakeNitro();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
