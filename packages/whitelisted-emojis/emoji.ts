import * as h from "../../kit/helpers";

export const VS16 = "\u{FE0F}";
export const ZWJ = "\u{200D}";
export const KEYCAP = "\u{20E3}";

export function regional(c: string) {
  return c >= "\u{1F1E6}" && c <= "\u{1F1FF}";
}

export function modifier(c: string) {
  return c >= "\u{1F3FB}" && c <= "\u{1F3FF}";
}

export function tag(c: string) {
  return c >= "\u{E0020}" && c <= "\u{E007F}";
}

/** Pictures Discord draws whether or not a variation selector follows. */
export function pictographic(c: string) {
  const n = h.integer(c);
  return !!(
    (n >= 0x231a && n <= 0x231b) ||
    n === 0x2328 ||
    n === 0x23cf ||
    (n >= 0x23e9 && n <= 0x23f3) ||
    (n >= 0x23f8 && n <= 0x23fa) ||
    (n >= 0x2600 && n <= 0x2604) ||
    n === 0x260e ||
    n === 0x2611 ||
    (n >= 0x2614 && n <= 0x2615) ||
    n === 0x2618 ||
    n === 0x261d ||
    n === 0x2620 ||
    (n >= 0x2622 && n <= 0x2623) ||
    n === 0x2626 ||
    n === 0x262a ||
    (n >= 0x262e && n <= 0x262f) ||
    (n >= 0x2638 && n <= 0x263a) ||
    n === 0x2640 ||
    n === 0x2642 ||
    (n >= 0x2648 && n <= 0x2653) ||
    (n >= 0x265f && n <= 0x2660) ||
    n === 0x2663 ||
    (n >= 0x2665 && n <= 0x2666) ||
    n === 0x2668 ||
    n === 0x267b ||
    (n >= 0x267e && n <= 0x267f) ||
    (n >= 0x2692 && n <= 0x2697) ||
    n === 0x2699 ||
    (n >= 0x269b && n <= 0x269c) ||
    (n >= 0x26a0 && n <= 0x26a1) ||
    n === 0x26a7 ||
    (n >= 0x26aa && n <= 0x26ab) ||
    (n >= 0x26b0 && n <= 0x26b1) ||
    (n >= 0x26bd && n <= 0x26be) ||
    (n >= 0x26c4 && n <= 0x26c5) ||
    n === 0x26c8 ||
    (n >= 0x26ce && n <= 0x26cf) ||
    n === 0x26d1 ||
    (n >= 0x26d3 && n <= 0x26d4) ||
    (n >= 0x26e9 && n <= 0x26ea) ||
    (n >= 0x26f0 && n <= 0x26f5) ||
    (n >= 0x26f7 && n <= 0x26fa) ||
    n === 0x26fd ||
    n === 0x2702 ||
    n === 0x2705 ||
    (n >= 0x2708 && n <= 0x270d) ||
    n === 0x270f ||
    n === 0x2712 ||
    n === 0x2714 ||
    n === 0x2716 ||
    n === 0x271d ||
    n === 0x2721 ||
    n === 0x2728 ||
    (n >= 0x2733 && n <= 0x2734) ||
    n === 0x2744 ||
    n === 0x2747 ||
    n === 0x274c ||
    n === 0x274e ||
    (n >= 0x2753 && n <= 0x2755) ||
    n === 0x2757 ||
    (n >= 0x2763 && n <= 0x2764) ||
    (n >= 0x2795 && n <= 0x2797) ||
    n === 0x27a1 ||
    n === 0x27b0 ||
    n === 0x27bf ||
    (n >= 0x2b1b && n <= 0x2b1c) ||
    n === 0x2b50 ||
    n === 0x2b55 ||
    n === 0x1f004 ||
    n === 0x1f0cf ||
    (n >= 0x1f170 && n <= 0x1f171) ||
    (n >= 0x1f17e && n <= 0x1f17f) ||
    n === 0x1f18e ||
    (n >= 0x1f191 && n <= 0x1f19a) ||
    (n >= 0x1f201 && n <= 0x1f202) ||
    n === 0x1f21a ||
    n === 0x1f22f ||
    (n >= 0x1f232 && n <= 0x1f23a) ||
    (n >= 0x1f250 && n <= 0x1f251) ||
    (n >= 0x1f300 && n <= 0x1f3fa) ||
    (n >= 0x1f400 && n <= 0x1f64f) ||
    (n >= 0x1f680 && n <= 0x1f6ff) ||
    (n >= 0x1f7e0 && n <= 0x1f7ff) ||
    (n >= 0x1f900 && n <= 0x1f9ff) ||
    (n >= 0x1fa70 && n <= 0x1faff)
  );
}

/** Symbols that are text unless a variation selector asks for the picture. */
export function textDefault(c: string) {
  const n = h.integer(c);
  return !!(
    n === 0x00a9 ||
    n === 0x00ae ||
    n === 0x203c ||
    n === 0x2049 ||
    n === 0x2122 ||
    n === 0x2139 ||
    (n >= 0x2194 && n <= 0x2199) ||
    (n >= 0x21a9 && n <= 0x21aa) ||
    n === 0x24c2 ||
    (n >= 0x25aa && n <= 0x25ab) ||
    n === 0x25b6 ||
    n === 0x25c0 ||
    (n >= 0x25fb && n <= 0x25fe) ||
    (n >= 0x2934 && n <= 0x2935) ||
    (n >= 0x2b05 && n <= 0x2b07) ||
    n === 0x3030 ||
    n === 0x303d ||
    n === 0x3297 ||
    n === 0x3299
  );
}

/** The length in bytes of a custom emoji at the start of `text`, with its id and name. */
export function customAt(text: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(text, "<"));
    const nextRest = h.requireValue(h.otherwise(h.strip_prefix(rest, "a:"), () => h.strip_prefix(rest, ":")));
    const nameEnd = h.requireValue(h.find(nextRest, ":"));
    const name = nextRest.slice(0, nameEnd);
    if (
      h.is_empty(name) ||
      h.len(name) > 64 ||
      !h.all(
        h.bytes(name),
        (b) => h.is_ascii_alphanumeric(b) || b === "_".charCodeAt(0) || b === "~".charCodeAt(0),
      )
    )
      return;
    const after = nextRest.slice(nameEnd + 1);
    const idEnd = h.requireValue(h.find(after, ">"));
    const id = after.slice(0, idEnd);
    if (h.is_empty(id) || h.len(id) > 21 || !/^[0-9]*$/.test(id)) return;
    const length = text.length - h.len(after) + idEnd + 1;
    return [length, id, h.split(name, "~").next() ?? name];
  } catch (error) {
    return h.propagate(error);
  }
}

/** The Unicode emoji starting at `chars[at]`, as how many chars it takes. */
export function unicodeAt(chars: string[], at: number) {
  const c = chars[at];
  const next = h.get(chars, at + 1);
  if (regional(c)) return h.is_some_and(next, regional) ? 2 : 0;
  if (h.is_ascii_digit(c) || c === "#" || c === "*")
    return (() => {
      const entry = [next, h.get(chars, at + 2)] as const;
      if (entry[0] != null && entry[0] === KEYCAP) return 2;
      if (entry[0] != null && entry[0] === VS16 && entry[1] != null && entry[1] === KEYCAP) return 3;
      return 0;
    })();
  if (!(pictographic(c) || (textDefault(c) && h.equal(next, VS16)))) return 0;
  let end = at + 1;
  while (true) {
    const getResult = h.get(chars, end);
    if (getResult != null && (h.equal(getResult, VS16) || modifier(getResult) || tag(getResult))) {
      end += 1;
    } else if (
      getResult != null &&
      getResult === ZWJ &&
      h.is_some_and(h.get(chars, end + 1), (item) => {
        const c8 = item;
        return pictographic(c8) || textDefault(c8);
      })
    ) {
      end += 2;
    } else {
      break;
    }
  }
  return end - at;
}

/** Every emoji `text` says, in order, each as often as it appears. */
export function scan(text: string) {
  let found = [];
  const chars = h.collect(h.char_indices(text));
  const only = chars.map((item) => item[1]);
  let index = 0;
  while (index < chars.length) {
    const nextIndex = chars[index];
    const [byte, c] = nextIndex;
    let entry;
    let length;
    let id;
    let name;
    if (
      c === "<" &&
      ((entry = customAt(text.slice(byte))), entry != null) &&
      ((length = entry[0]), true) &&
      ((id = entry[1]), true) &&
      ((name = entry[2]), true)
    ) {
      found = h.append(found, {
        variant: "Custom",
        id,
        name,
      });
      const end = byte + length;
      while (index < chars.length && chars[index][0] < end) {
        index += 1;
      }
      continue;
    }
    const taken = unicodeAt(only, index);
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

/** A Unicode emoji without its variation selectors and skin tones, which is how two spellings of one emoji compare. */
export function base(emoji: string) {
  return h.joinText(
    h.filter(h.chars(emoji), (item) => {
      const c = item;
      return !h.equal(c, VS16) && !modifier(c);
    }),
  );
}

/** The Unicode emoji `text` says, each once, as typed. */
export function unicodeIn(text: string) {
  let out = [];
  for (const found of h.items(scan(text))) {
    if (found?.variant === "Unicode") {
      const emoji = found.data;
      if (!h.contains(out, emoji)) {
        out.push(emoji);
      }
    }
  }
  return out;
}
