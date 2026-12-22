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
  const n = c.codePointAt(0)!;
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
  const n = c.codePointAt(0)!;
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

// Custom emoji names and IDs are ASCII, so the matched length also counts code points.
export function customAt(text: string) {
  const match = /^<a?:([A-Za-z0-9_~]{1,64}):([0-9]{1,21})>/.exec(text);
  if (!match) return;
  return { length: match[0].length, id: match[2], name: match[1].split("~", 1)[0] };
}

export function unicodeAt(chars: string[], at: number) {
  const c = chars[at];
  const next = chars[at + 1];
  if (regional(c)) return next && regional(next) ? 2 : 0;
  if (/[0-9#*]/.test(c)) {
    if (next === KEYCAP) return 2;
    return next === VS16 && chars[at + 2] === KEYCAP ? 3 : 0;
  }
  if (!pictographic(c) && !(textDefault(c) && next === VS16)) return 0;
  let end = at + 1;
  while (end < chars.length) {
    const part = chars[end];
    if (part === VS16 || modifier(part) || tag(part)) {
      end++;
      continue;
    }
    const joined = chars[end + 1];
    if (part !== ZWJ || !joined || !(pictographic(joined) || textDefault(joined))) break;
    end += 2;
  }
  return end - at;
}

type Emoji = { variant: "Custom"; id: string; name: string } | { variant: "Unicode"; data: string };

export function scan(text: string) {
  const found: Emoji[] = [];
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; ) {
    // Limit lookahead to the longest possible custom emoji.
    const custom = chars[i] === "<" && customAt(chars.slice(i, i + 91).join(""));
    if (custom) {
      const { id, name, length } = custom;
      found.push({ variant: "Custom", id, name });
      i += length;
      continue;
    }
    const length = unicodeAt(chars, i);
    if (length) found.push({ variant: "Unicode", data: chars.slice(i, i + length).join("") });
    i += length || 1;
  }
  return found;
}

export function base(emoji: string) {
  return Array.from(emoji)
    .filter((c) => c !== VS16 && !modifier(c))
    .join("");
}

export function unicodeIn(text: string) {
  const seen = new Set<string>();
  for (const emoji of scan(text)) {
    if (emoji.variant === "Unicode") seen.add(emoji.data);
  }
  return [...seen];
}
