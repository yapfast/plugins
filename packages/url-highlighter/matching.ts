import * as h from "../../kit/helpers";
import { own_colour } from "../../kit/look";
import * as uiLib from "../../kit/ui";

export const DEFAULT_COLOUR = "#eb7396";

export function firstLine(text: string) {
  const line = (h.find(h.lines(text), (line) => !h.is_empty(line.trim())) ?? text).trim();
  return uiLib.clip(line, 120);
}

/** The host of a web address: `example.com` in `https://user@Example.com:8/a`. */
export function host(url: string) {
  const rest = h.map_or(h.split_once(url, "://"), url, (item) => item[1]);
  const authority = h.split(rest, ["/", "?", "#"]).next() ?? rest;
  const nextAuthority = h.map_or(h.rsplit_once(authority, "@"), authority, (item) => item[1]);
  const nextHost = h.starts_with(nextAuthority, "[")
    ? (h.split_inclusive(nextAuthority, "]").next() ?? nextAuthority)
    : (h.split(nextAuthority, ":").next() ?? nextAuthority);
  return h.trim_end_matches(nextHost, ".").toLowerCase();
}

/** Whether `text` matches the whole wildcard `pattern`: `*` any run, `?` one character. */
export function glob(pattern: string, text: string) {
  const nextPattern = h.collect(h.chars(pattern));
  const nextText = h.collect(h.chars(text));
  let [p, t] = [0, 0];
  let star = undefined;
  while (t < nextText.length) {
    if (p < nextPattern.length && (nextPattern[p] === "?" || h.equal(nextPattern[p], nextText[t]))) {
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
  let found = [];
  for (const item of h.items(h.match_indices(text, "]("))) {
    const middle = item[0];
    const rfindResult = h.rfind(text.slice(0, middle), "[");
    if (rfindResult == null) continue;
    const open = rfindResult;
    if (h.contains(text.slice(open + 1, middle), "]")) continue;
    const after = text.slice(middle + 2);
    const result = (() => {
      const inner = h.strip_prefix(after, "<");
      if (inner != null) {
        const findResult = h.find(inner, ">)");
        if (findResult != null) {
          const close = findResult;
          return [inner.slice(0, close), close + 3];
        } else return;
      } else {
        const findResult = h.find(after, (c) => c === ")" || h.is_whitespace(c));
        if (findResult != null && after.slice(findResult).startsWith(")")) {
          const close = findResult;
          return [after.slice(0, close), close + 1];
        } else {
          return;
        }
      }
    })();
    if (!result) continue;
    const [dest, length] = result;
    const lower = dest.toLowerCase();
    if (h.starts_with(lower, "https://") || h.starts_with(lower, "http://")) {
      found = h.append(found, [h.range(open, middle + 2 + length), text.slice(open + 1, middle), dest]);
    }
  }
  return found;
}

export function links(text: string) {
  const masked = maskedLinks(text);
  let found = h.collect(
    h.map(h.iter(masked), (item) => {
      const range = item[0];
      const words = item[1];
      const dest = item[2];
      return [
        range.start,
        Object.assign(new Found(), {
          url: dest,
          masked: !shows(words, dest),
        }),
      ];
    }),
  );
  const lower = text.toLowerCase();
  let from = 0;
  let entry;
  let offset;
  while (((entry = h.find(lower.slice(from), "http")), entry != null) && ((offset = entry), true)) {
    const start = from + offset;
    const scheme = ["https://", "http://"].find((scheme) => h.starts_with(lower.slice(start), scheme));
    const inWord = h.is_some_and(h.next_back(h.chars(text.slice(0, start))), h.is_alphanumeric);
    const filterResult = h.filter(scheme, (item) => !inWord);
    if (filterResult == null) {
      from = start + 4;
      continue;
    }
    const findResult = h.find(h.iter(masked), (item) => {
      const range = item[0];
      return h.contains(range, start);
    });
    if (findResult != null) {
      const range = findResult[0];
      from = range.end;
      continue;
    }
    const length =
      h.find(
        text.slice(start),
        (c) => h.is_whitespace(c) || h.is_control(c) || !!(c === "<" || c === ">" || c === '"'),
      ) ?? text.length - start;
    let end = start + length;
    let nextEntry;
    let last;
    while (
      ((nextEntry = h.next_back(h.chars(text.slice(start, end)))), nextEntry != null) &&
      ((last = nextEntry), true)
    ) {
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
        (last === ")" && h.matches(slice, "(").count() < h.matches(slice, ")").count()) ||
        (last === "]" && h.matches(slice, "[").count() < h.matches(slice, "]").count())
      ) {
        end -= h.len_utf8(last);
      } else {
        break;
      }
    }
    if (end > start + h.len(filterResult)) {
      found = h.append(found, [
        start,
        Object.assign(new Found(), {
          url: text.slice(start, end),
          masked: false,
        }),
      ]);
    }
    from = Math.max(end, start + h.len(filterResult));
  }
  h.sort_by_key(found, (item) => item[0]);
  const out: Found[] = [];
  for (const item of h.items(found)) {
    const link = item[1];
    if (!out.some((known) => h.equal(known.url, link.url))) {
      out.push(link);
    }
  }
  return out;
}

/** Whether a link's words are its address, with or without the scheme or a trailing slash: then it isn't masked. */
export function shows(words: string, url: string) {
  const bare = (link: string) => {
    const nextLink = h.trim_end_matches(link.trim(), "/").toLowerCase();
    return (
      h.otherwise(h.strip_prefix(nextLink, "https://"), () => h.strip_prefix(nextLink, "http://")) ?? nextLink
    );
  };
  return h.equal(bare(words), bare(url));
}

export function plainAddresses(text: string) {
  let found = [];
  for (const word of h.items(
    h.split(
      text,
      (c: string) =>
        h.is_whitespace(c) ||
        !!(
          c === "<" ||
          c === ">" ||
          c === '"' ||
          c === "(" ||
          c === ")" ||
          c === "[" ||
          c === "]" ||
          c === "`" ||
          c === "*" ||
          c === "|" ||
          c === "~"
        ),
    ),
  )) {
    const nextWord = h.trim_start_matches(h.trim_end_matches(word, [".", ",", ":", ";", "!", "?", "'"]), "'");
    if (
      h.len(nextWord) < 4 ||
      h.len(nextWord) > 200 ||
      h.contains(nextWord, "://") ||
      h.contains(nextWord, "@") ||
      h.starts_with(nextWord, ".")
    )
      continue;
    const nextHost = h.split(nextWord, ["/", "?", "#"]).next() ?? nextWord;
    const host33 = h.split(nextHost, ":").next() ?? nextHost;
    const labels = h.collect(h.split(host33, "."));
    if (
      labels.length < 2 ||
      labels.some(
        (label) =>
          h.is_empty(label) ||
          h.len(label) > 63 ||
          !h.all(h.chars(label), (c) => h.is_ascii_alphanumeric(c) || c === "-"),
      )
    )
      continue;
    const tld = labels[labels.length - 1];
    if (h.len(tld) < 2 || !h.all(h.chars(tld), (c) => h.is_ascii_alphabetic(c))) continue;
    if (
      h.contains(
        [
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
        ],
        h.as_str(tld.toLowerCase()),
      ) &&
      !h.starts_with(host33.toLowerCase(), "www.")
    )
      continue;
    if (!h.any(h.iter(found), (known) => h.equal(known, nextWord))) {
      found = h.append(found, nextWord);
    }
  }
  return found;
}

export class Pattern {
  kind = "";
  pattern = "";
  label = "";

  /** Its own colour, `#rrggbb` (the original's default #eb7396 for none). */
  colour = "";
  regex: any = undefined;

  static create(kind: any, pattern: any, label: any, colour: any, case_: any) {
    try {
      const nextPattern = pattern.trim();
      if (h.is_empty(nextPattern)) return h.error("it's empty");
      const nextKind = kind === "domain" || kind === "contains" || kind === "regex" ? kind : "glob";
      const regex =
        nextKind === "regex"
          ? h.requireValue(
              h.map_err(
                new h.Pattern(nextPattern)
                  .caseInsensitive(!case_)
                  .sizeLimit(1 << 20)
                  .build(),
                (error: unknown) => firstLine(h.to_string(error)),
              ),
            )
          : undefined;
      const nextColour = h.otherwise(own_colour(colour), () => DEFAULT_COLOUR);
      const entry = [nextPattern, label.trim()] as const;
      const [pattern40, nextLabel] = entry;
      return Object.assign(new Pattern(), {
        kind: nextKind,
        pattern: case_ || nextKind === "regex" ? pattern40 : pattern40.toLowerCase(),
        label: nextLabel,
        colour: nextColour,
        regex,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** What a person reads for it: its label, or the pattern itself. */
  withName() {
    if (this.label.length === 0) return this.pattern;
    return this.label;
  }

  /** `name`, as a line or a tooltip says it: a glob with no label loses its wildcard characters (`*youtu*` reads `youtu`). */
  withShown() {
    if (this.label.length === 0 && this.kind === "glob") {
      const bare = h.joinText(h.filter(h.chars(this.pattern), (c) => !!!(c === "*" || c === "?")));
      const nextBare = h.trim_matches(bare, (c: string) => c === "." || c === "/" || h.is_whitespace(c));
      if (!h.is_empty(nextBare)) return nextBare;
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
    const asStrResult = this.kind;
    if (asStrResult === "regex") return h.is_some_and(this.regex, (regex) => regex.isMatch(nextUrl));
    if (asStrResult === "contains") return h.contains(nextUrl, this.pattern);
    if (asStrResult === "domain") {
      const nextHost = host(nextUrl);
      const domain = this.pattern.toLowerCase();
      const nextDomain = h.trim_start_matches(h.trim_start_matches(domain, "*."), ".");
      return h.equal(nextHost, nextDomain) || h.ends_with(nextHost, `.${nextDomain}`);
    } else {
      return glob(`*${this.pattern}*`, nextUrl);
    }
  }
}

export class Found {
  /** The address as written, which a tooltip names. */
  url = "";

  /** It is a masked link's: words in brackets that link here. */
  masked = false;
}
