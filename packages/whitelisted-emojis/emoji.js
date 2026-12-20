import * as h from "../../kit/helpers";
export const VS16 = "\u{FE0F}";
export const ZWJ = "\u{200D}";
export const KEYCAP = "\u{20E3}";
export function regional(c) {
  return c >= "\u{1F1E6}" && c <= "\u{1F1FF}";
}
export function modifier(c) {
  return c >= "\u{1F3FB}" && c <= "\u{1F3FF}";
}
export function tag(c) {
  return c >= "\u{E0020}" && c <= "\u{E007F}";
}
export function pictographic(c) {
  let n = h.integer(c);
  return (() => {
    const value1 = n;
    if (
      (value1 >= 0x231a && value1 <= 0x231b) ||
      value1 === 0x2328 ||
      value1 === 0x23cf ||
      (value1 >= 0x23e9 && value1 <= 0x23f3) ||
      (value1 >= 0x23f8 && value1 <= 0x23fa) ||
      (value1 >= 0x2600 && value1 <= 0x2604) ||
      value1 === 0x260e ||
      value1 === 0x2611 ||
      (value1 >= 0x2614 && value1 <= 0x2615) ||
      value1 === 0x2618 ||
      value1 === 0x261d ||
      value1 === 0x2620 ||
      (value1 >= 0x2622 && value1 <= 0x2623) ||
      value1 === 0x2626 ||
      value1 === 0x262a ||
      (value1 >= 0x262e && value1 <= 0x262f) ||
      (value1 >= 0x2638 && value1 <= 0x263a) ||
      value1 === 0x2640 ||
      value1 === 0x2642 ||
      (value1 >= 0x2648 && value1 <= 0x2653) ||
      (value1 >= 0x265f && value1 <= 0x2660) ||
      value1 === 0x2663 ||
      (value1 >= 0x2665 && value1 <= 0x2666) ||
      value1 === 0x2668 ||
      value1 === 0x267b ||
      (value1 >= 0x267e && value1 <= 0x267f) ||
      (value1 >= 0x2692 && value1 <= 0x2697) ||
      value1 === 0x2699 ||
      (value1 >= 0x269b && value1 <= 0x269c) ||
      (value1 >= 0x26a0 && value1 <= 0x26a1) ||
      value1 === 0x26a7 ||
      (value1 >= 0x26aa && value1 <= 0x26ab) ||
      (value1 >= 0x26b0 && value1 <= 0x26b1) ||
      (value1 >= 0x26bd && value1 <= 0x26be) ||
      (value1 >= 0x26c4 && value1 <= 0x26c5) ||
      value1 === 0x26c8 ||
      (value1 >= 0x26ce && value1 <= 0x26cf) ||
      value1 === 0x26d1 ||
      (value1 >= 0x26d3 && value1 <= 0x26d4) ||
      (value1 >= 0x26e9 && value1 <= 0x26ea) ||
      (value1 >= 0x26f0 && value1 <= 0x26f5) ||
      (value1 >= 0x26f7 && value1 <= 0x26fa) ||
      value1 === 0x26fd ||
      value1 === 0x2702 ||
      value1 === 0x2705 ||
      (value1 >= 0x2708 && value1 <= 0x270d) ||
      value1 === 0x270f ||
      value1 === 0x2712 ||
      value1 === 0x2714 ||
      value1 === 0x2716 ||
      value1 === 0x271d ||
      value1 === 0x2721 ||
      value1 === 0x2728 ||
      (value1 >= 0x2733 && value1 <= 0x2734) ||
      value1 === 0x2744 ||
      value1 === 0x2747 ||
      value1 === 0x274c ||
      value1 === 0x274e ||
      (value1 >= 0x2753 && value1 <= 0x2755) ||
      value1 === 0x2757 ||
      (value1 >= 0x2763 && value1 <= 0x2764) ||
      (value1 >= 0x2795 && value1 <= 0x2797) ||
      value1 === 0x27a1 ||
      value1 === 0x27b0 ||
      value1 === 0x27bf ||
      (value1 >= 0x2b1b && value1 <= 0x2b1c) ||
      value1 === 0x2b50 ||
      value1 === 0x2b55 ||
      value1 === 0x1f004 ||
      value1 === 0x1f0cf ||
      (value1 >= 0x1f170 && value1 <= 0x1f171) ||
      (value1 >= 0x1f17e && value1 <= 0x1f17f) ||
      value1 === 0x1f18e ||
      (value1 >= 0x1f191 && value1 <= 0x1f19a) ||
      (value1 >= 0x1f201 && value1 <= 0x1f202) ||
      value1 === 0x1f21a ||
      value1 === 0x1f22f ||
      (value1 >= 0x1f232 && value1 <= 0x1f23a) ||
      (value1 >= 0x1f250 && value1 <= 0x1f251) ||
      (value1 >= 0x1f300 && value1 <= 0x1f3fa) ||
      (value1 >= 0x1f400 && value1 <= 0x1f64f) ||
      (value1 >= 0x1f680 && value1 <= 0x1f6ff) ||
      (value1 >= 0x1f7e0 && value1 <= 0x1f7ff) ||
      (value1 >= 0x1f900 && value1 <= 0x1f9ff) ||
      (value1 >= 0x1fa70 && value1 <= 0x1faff)
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function text_default(c) {
  let n = h.integer(c);
  return (() => {
    const value2 = n;
    if (
      value2 === 0x00a9 ||
      value2 === 0x00ae ||
      value2 === 0x203c ||
      value2 === 0x2049 ||
      value2 === 0x2122 ||
      value2 === 0x2139 ||
      (value2 >= 0x2194 && value2 <= 0x2199) ||
      (value2 >= 0x21a9 && value2 <= 0x21aa) ||
      value2 === 0x24c2 ||
      (value2 >= 0x25aa && value2 <= 0x25ab) ||
      value2 === 0x25b6 ||
      value2 === 0x25c0 ||
      (value2 >= 0x25fb && value2 <= 0x25fe) ||
      (value2 >= 0x2934 && value2 <= 0x2935) ||
      (value2 >= 0x2b05 && value2 <= 0x2b07) ||
      value2 === 0x3030 ||
      value2 === 0x303d ||
      value2 === 0x3297 ||
      value2 === 0x3299
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function custom_at(text) {
  try {
    let rest = h.requireValue(h.strip_prefix(text, "<"));
    let rest3 = h.requireValue(h.otherwise(h.strip_prefix(rest, "a:"), () => h.strip_prefix(rest, ":")));
    let name_end = h.requireValue(h.find(rest3, ":"));
    let name = rest3.slice(0, name_end);
    if (
      h.is_empty(name) ||
      h.len(name) > 64 ||
      !h
        .bytes(name)
        .all(
          (b) => h.is_ascii_alphanumeric(b) || h.equal(b, "_".charCodeAt(0)) || h.equal(b, "~".charCodeAt(0)),
        )
    ) {
      return undefined;
    }

    let after = rest3.slice(name_end + 1, undefined);
    let id_end = h.requireValue(h.find(after, ">"));
    let id = after.slice(0, id_end);
    if (h.is_empty(id) || h.len(id) > 21 || !h.bytes(id).all((b) => h.is_ascii_digit(b))) {
      return undefined;
    }

    let length = h.len(text) - h.len(after) + id_end + 1;
    return [length, id, h.split(name, "~").next() ?? name];
  } catch (error) {
    return h.propagate(error);
  }
}
export function unicode_at(chars, at) {
  let c = chars[at];
  let next = h.get(chars, at + 1);
  if (regional(c)) {
    return (() => {
      if (h.is_some_and(next, regional)) {
        return 2;
      } else {
        return 0;
      }
    })();
  }

  if (h.is_ascii_digit(c) || h.equal(c, "#") || h.equal(c, "*")) {
    return (() => {
      const value4 = [next, h.get(chars, at + 2)];
      if (value4[0] != null && value4[0] === KEYCAP) {
        return 2;
      } else if (value4[0] != null && value4[0] === VS16 && value4[1] != null && value4[1] === KEYCAP) {
        return 3;
      } else {
        return 0;
      }
    })();
  }

  if (!(pictographic(c) || (text_default(c) && h.equal(next, VS16)))) {
    return 0;
  }

  let end = at + 1;
  while (true) {
    const value5 = h.get(chars, end);
    if (
      value5 != null &&
      (() => {
        let c6 = value5;
        return h.equal(c6, VS16) || modifier(c6) || tag(c6);
      })()
    ) {
      let c6 = value5;
      end += 1;
    } else if (
      value5 != null &&
      value5 === ZWJ &&
      (() =>
        h.is_some_and(h.get(chars, end + 1), (arg7) => {
          let c8 = arg7;
          return pictographic(c8) || text_default(c8);
        }))()
    ) {
      end += 2;
    } else {
      break;
    }
  }

  return end - at;
}
export function scan(text) {
  let found = [];
  let chars = h.collect(h.char_indices(text));
  let only = h.collect(
    h.map(h.iter(chars), (arg9) => {
      let c = arg9[1];
      return c;
    }),
  );
  let index = 0;
  while (index < h.len(chars)) {
    let value10 = chars[index];
    let byte = value10[0];
    let c = value10[1];
    {
      let value11;
      let length;
      let id;
      let name;
      if (
        h.equal(c, "<") &&
        ((value11 = custom_at(text.slice(byte, undefined))), value11 != null) &&
        ((length = value11[0]), true) &&
        ((id = value11[1]), true) &&
        ((name = value11[2]), true)
      ) {
        found = h.append(found, { variant: "Custom", ...{ id: id, name: name } });
        let end = byte + length;
        while (index < h.len(chars) && chars[index][0] < end) {
          index += 1;
        }

        continue;
      }
    }
    let taken = unicode_at(only, index);
    if (taken > 0) {
      found = h.append(found, {
        variant: "Unicode",
        data: h.joinText(h.iter(only.slice(index, index + taken))),
      });
      index += taken;
    } else {
      index += 1;
    }
  }

  return found;
}
export function base(emoji) {
  return h.joinText(
    h.filter(h.chars(emoji), (arg12) => {
      let c = arg12;
      return !h.equal(c, VS16) && !modifier(c);
    }),
  );
}
export function unicode_in(text) {
  let out = [];
  for (const item13 of h.items(scan(text))) {
    let found = item13;
    {
      let value14;
      let emoji;
      if (
        ((value14 = found), value14?.variant === "Unicode") &&
        ((emoji = value14.data), true) &&
        !h.contains(out, emoji)
      ) {
        out = h.append(out, emoji);
      }
    }
  }
  return out;
}
