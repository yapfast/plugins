import {
  compileRegex,
  isFailure,
  failure,
  find as findItem,
  isAlphanumeric,
  isControl,
  isWhitespace,
  lines,
  findOccurrences as matchIndices,
  findMatches as matches,
  findLastIndex,
  sortBy as sortByKey,
  stripPrefix,
  trimEndMatches,
  trimMatches,
  trimStartMatches,
} from "../../kit/helpers";
import { ownColour } from "../../kit/look";
import * as uiLib from "../../kit/ui";
export const DEFAULT_COLOUR = "#eb7396";
export function firstLine(text: string) {
  const line = (lines(text).find((line) => !(line.trim().length === 0)) ?? text).trim();
  return uiLib.clip(line, 120);
}

/** The host of a web address: `example.com` in `https://user@Example.com:8/a`. */
export function host(url: string) {
  const scheme = url.indexOf("://");
  const authority = url.slice(scheme < 0 ? 0 : scheme + 3).split(/[/?#]/, 1)[0];
  const address = authority.slice(authority.lastIndexOf("@") + 1);
  const close = address.indexOf("]");
  const name = address.startsWith("[")
    ? close < 0
      ? address
      : address.slice(0, close + 1)
    : address.split(":", 1)[0];
  return name.replace(/\.+$/, "").toLowerCase();
}

/** Whether `text` matches the whole wildcard `pattern`: `*` any run, `?` one character. */
export function glob(pattern: string, text: string) {
  const nextPattern = Array.from(pattern);
  const nextText = Array.from(text);
  let [p, t] = [0, 0];
  let star = undefined;
  while (t < nextText.length) {
    if (p < nextPattern.length && (nextPattern[p] === "?" || nextPattern[p] === nextText[t])) {
      p += 1;
      t += 1;
    } else if (p < nextPattern.length && nextPattern[p] === "*") {
      star = [p, t];
      p += 1;
    } else {
      const entry: number[] | undefined = star;
      if (entry != null) {
        const sp: number = entry[0],
          st: number = entry[1];
        p = sp + 1;
        t = st + 1;
        star = [sp, st + 1];
      } else {
        return false;
      }
    }
  }
  while (p < nextPattern.length && nextPattern[p] === "*") {
    p += 1;
  }
  return p === nextPattern.length;
}

/** The masked links of a text, `[words](address)` or `[words](<address>)`: where each sits, its words and its address. */
export function maskedLinks(text: string) {
  const found = [];
  for (const item of matchIndices(text, "](")) {
    const middle = item[0];
    const position = findLastIndex(text.slice(0, middle), "[");
    if (position == null) continue;
    if (text.slice(position + 1, middle).includes("]")) continue;
    const after = text.slice(middle + 2);
    const result = (() => {
      const inner = after.startsWith("<") ? after.slice("<".length) : undefined;
      if (inner != null) {
        const close = findItem(inner, ">)");
        if (close != null) {
          return [inner.slice(0, close), close + 3] as const;
        }
        return;
      } else {
        const match = findItem(after, (c) => c === ")" || isWhitespace(c));
        if (match != null && after.slice(match).startsWith(")")) {
          return [after.slice(0, match), match + 1] as const;
        }
        return;
      }
    })();
    if (!result) continue;
    const [dest, length] = result;
    const lower = dest.toLowerCase();
    if (lower.startsWith("https://") || lower.startsWith("http://")) {
      found.push([
        {
          start: position,
          end: middle + 2 + length,
        },
        text.slice(position + 1, middle),
        dest,
      ] as const);
    }
  }
  return found;
}
export function links(text: string) {
  const masked = maskedLinks(text);
  const found = masked.map(([range, words, dest]): [number, Found] => [
    range.start,
    Object.assign(new Found(), {
      url: dest,
      masked: !shows(words, dest),
    }),
  ]);
  const lower = text.toLowerCase();
  let from = 0;
  while (from < text.length) {
    const start = lower.indexOf("http", from);
    if (start < 0) break;
    const scheme = ["https://", "http://"].find((scheme) => lower.slice(start).startsWith(scheme));
    const value = Array.from(text.slice(0, start)).at(-1);
    const inWord = value != null && isAlphanumeric(value);
    if (!scheme || inWord) {
      from = start + 4;
      continue;
    }
    const findResult = masked.find(([range]) => start >= range.start && start < range.end);
    if (findResult != null) {
      const range = findResult[0];
      from = range.end;
      continue;
    }
    const length =
      findItem(
        text.slice(start),
        (c) => isWhitespace(c) || isControl(c) || !!(c === "<" || c === ">" || c === '"'),
      ) ?? text.length - start;
    let end = start + length;
    while (end > start) {
      const last = text[end - 1];
      const slice = text.slice(start, end);
      if (
        last === "." ||
        last === "," ||
        last === ":" ||
        last === ";" ||
        last === "!" ||
        last === "?" ||
        last === "'" ||
        last === "*" ||
        last === "~" ||
        last === "|" ||
        (last === ")" && matches(slice, "(").length < matches(slice, ")").length) ||
        (last === "]" && matches(slice, "[").length < matches(slice, "]").length)
      ) {
        end--;
      } else {
        break;
      }
    }
    if (end > start + scheme.length) {
      found.push([
        start,
        Object.assign(new Found(), {
          url: text.slice(start, end),
          masked: false,
        }),
      ]);
    }
    from = Math.max(end, start + scheme.length);
  }
  sortByKey(found, (item) => item[0]);
  const out: Found[] = [];
  for (const item of found) {
    const link = item[1];
    if (!out.some((known) => known.url === link.url)) {
      out.push(link);
    }
  }
  return out;
}

/** Whether a link's words are its address, with or without the scheme or a trailing slash: then it isn't masked. */
export function shows(words: string, url: string) {
  const bare = (link: string) => {
    const nextLink = trimEndMatches(link.trim(), "/").toLowerCase();
    return stripPrefix(nextLink, "https://") ?? stripPrefix(nextLink, "http://") ?? nextLink;
  };
  return bare(words) === bare(url);
}
export function plainAddresses(text: string) {
  const found = new Set<string>();
  const fileTypes = new Set([
    "txt",
    "png",
    "jpg",
    "jpeg",
    "gif",
    "mp4",
    "mp3",
    "exe",
    "zip",
    "rs",
    "js",
    "ts",
    "py",
    "md",
    "json",
    "toml",
    "lock",
    "webp",
    "pdf",
  ]);
  for (const part of text.split(/[\s<>"()\[\]`*|~]+/)) {
    const word = part.replace(/^'+|[.,:;!?']+$/g, "");
    if (
      word.length < 4 ||
      word.length > 200 ||
      word.includes("://") ||
      word.includes("@") ||
      word.startsWith(".")
    )
      continue;
    const host = word.split(/[/?#:]/, 1)[0];
    const labels = host.split(".");
    if (labels.length < 2 || !labels.every((label) => /^[a-z0-9-]{1,63}$/i.test(label))) continue;
    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,}$/i.test(tld)) continue;
    if (fileTypes.has(tld.toLowerCase()) && !host.toLowerCase().startsWith("www.")) continue;
    found.add(word);
  }
  return [...found];
}
export class Pattern {
  kind = "";
  pattern = "";
  label = "";

  /** Its own colour, `#rrggbb` (the original's default #eb7396 for none). */
  colour = "";
  regex?: RegExp;
  static create(kind: string, pattern: string, label: string, colour: string, caseSensitive: boolean) {
    const nextPattern = pattern.trim();
    if (nextPattern.length === 0) return failure("it's empty");
    const nextKind = kind === "domain" || kind === "contains" || kind === "regex" ? kind : "glob";
    const regex =
      nextKind === "regex"
        ? compileRegex(nextPattern, {
            ignoreCase: !caseSensitive,
            limit: 1 << 20,
          })
        : undefined;
    if (isFailure(regex)) return failure(firstLine(regex.failure));
    return Object.assign(new Pattern(), {
      kind: nextKind,
      pattern: caseSensitive || nextKind === "regex" ? nextPattern : nextPattern.toLowerCase(),
      label: label.trim(),
      colour: ownColour(colour) ?? DEFAULT_COLOUR,
      regex,
    });
  }

  /** What a person reads for it: its label, or the pattern itself. */
  withName() {
    if (this.label.length === 0) return this.pattern;
    return this.label;
  }

  /** `name`, as a line or a tooltip says it: a glob with no label loses its wildcard characters (`*youtu*` reads `youtu`). */
  withShown() {
    if (this.label.length === 0 && this.kind === "glob") {
      const bare = Array.from(this.pattern)
        .filter((c) => !!!(c === "*" || c === "?"))
        .join("");
      const nextBare = trimMatches(bare, (c: string) => c === "." || c === "/" || isWhitespace(c));
      if (nextBare.length !== 0) return nextBare;
    }
    return this.withName();
  }

  /** Whether `url` matches. `case` says whether the person asked patterns to match case; a lower-cased pattern meets a lower-cased address. */
  matches(url: string, case_: any) {
    let folded = undefined;
    let nextUrl;
    if (case_ || this.kind === "regex") {
      nextUrl = url;
    } else {
      folded = url.toLowerCase();
      nextUrl = folded;
    }
    const kind = this.kind;
    if (kind === "regex") return this.regex?.test(nextUrl) ?? false;
    if (kind === "contains") return nextUrl.includes(this.pattern);
    if (kind === "domain") {
      const nextHost = host(nextUrl);
      const domain = this.pattern.toLowerCase();
      const nextDomain = trimStartMatches(trimStartMatches(domain, "*."), ".");
      return nextHost === nextDomain || nextHost.endsWith(`.${nextDomain}`);
    }
    return glob(`*${this.pattern}*`, nextUrl);
  }
}
export class Found {
  /** The address as written, which a tooltip names. */
  url = "";

  /** It is a masked link's: words in brackets that link here. */
  masked = false;
}
