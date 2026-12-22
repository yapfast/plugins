import { failure } from "./helpers";

// Rust rules used Unicode scalar matches, leading mode switches and (?P<name>...).
// Skip escapes and character classes when inspecting groups. Nested unbounded
// repeats can exhaust an entire hook deadline on a short non-match.
export function compileSubstitution(
  source: string,
  { ignoreCase = false, global = false, flags = "", word = false } = {},
) {
  if (source.length > 65536) return failure("Pattern too long");
  const modes = new Set(flags);
  if (ignoreCase) modes.add("i");
  if (global) modes.add("g");
  if (!modes.has("v")) modes.add("u");
  source = source.replace(/^(?:\(\?[ims]+\))+/, (prefix) => {
    for (const flag of prefix) if ("ims".includes(flag)) modes.add(flag);
    return "";
  });
  const groups: boolean[] = [];
  let nested = false;
  source = source.replace(
    /\\[\s\S]|\[(?:\\[\s\S]|[^\]\\])*\]|\(\?P<|\(|\)(?:[+*]|\{\d+,\})?|[+*]|\{\d+,\}/g,
    (token) => {
      if (token.startsWith("(")) {
        groups.push(false);
        return token === "(?P<" ? "(?<" : token;
      }
      if (token.startsWith(")")) {
        const repeated = groups.pop();
        if (repeated && token.length > 1) nested = true;
        if (!repeated && token.length === 1) return token;
      } else if (token.startsWith("\\") || token.startsWith("[")) return token;
      if (groups.length) groups[groups.length - 1] = true;
      return token;
    },
  );
  if (nested) return failure("Nested repetitions can take too long");
  try {
    return new RegExp(word ? "\\b(?:" + source + ")\\b" : source, [...modes].join(""));
  } catch (e) {
    return failure(String(e));
  }
}

export function replacement(text: string) {
  return text.replace(/\x24\{(\d+|[A-Za-z_]\w*)\}/g, (_, key) =>
    /^\d+$/.test(key) ? "$" + key : "$<" + key + ">",
  );
}
