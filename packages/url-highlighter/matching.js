import * as h from "../../kit/helpers";
import * as lookLib from "../../kit/look";
import * as uiLib from "../../kit/ui";
export const DEFAULT_COLOUR = "#eb7396";
export function first_line(text) {
  let line = (h.find(h.lines(text), (line) => !h.is_empty(line.trim())) ?? text).trim();
  return uiLib.clip(line, 120);
}
export function host(url) {
  let rest = h.map_or(h.split_once(url, "://"), url, (arg1) => {
    let rest = arg1[1];
    return rest;
  });
  let authority = h.split(rest, ["/", "?", "#"]).next() ?? rest;
  let authority4 = h.map_or(h.rsplit_once(authority, "@"), authority, (arg2) => {
    let host3 = arg2[1];
    return host3;
  });
  let host5;
  if (h.starts_with(authority4, "[")) {
    host5 = h.split_inclusive(authority4, "]").next() ?? authority4;
  } else {
    host5 = h.split(authority4, ":").next() ?? authority4;
  }

  return h.trim_end_matches(host5, ".").toLowerCase();
}
export function glob(pattern, text) {
  let pattern6 = h.collect(h.chars(pattern));
  let text7 = h.collect(h.chars(text));
  let value8 = [0, 0];
  let p = value8[0];
  let t = value8[1];
  let star = undefined;
  while (t < h.len(text7)) {
    if (p < h.len(pattern6) && (h.equal(pattern6[p], "?") || h.equal(pattern6[p], text7[t]))) {
      p += 1;
      t += 1;
    } else {
      if (p < h.len(pattern6) && h.equal(pattern6[p], "*")) {
        star = [p, t];
        p += 1;
      } else {
        let value9;
        let sp;
        let st;
        if (((value9 = star), value9 != null) && ((sp = value9[0]), true) && ((st = value9[1]), true)) {
          p = sp + 1;
          t = st + 1;
          star = [sp, st + 1];
        } else {
          return false;
        }
      }
    }
  }

  while (p < h.len(pattern6) && h.equal(pattern6[p], "*")) {
    p += 1;
  }

  return h.equal(p, h.len(pattern6));
}
export function masked_links(text) {
  let found = [];
  for (const item10 of h.items(h.match_indices(text, "]("))) {
    let middle = item10[0];
    let value11 = h.rfind(text.slice(0, middle), "[");
    if (!(value11 != null)) {
      continue;
    }
    let open = value11;
    if (h.contains(text.slice(open + 1, middle), "]")) {
      continue;
    }

    let after = text.slice(middle + 2, undefined);
    let value15 = (() => {
      let inner = h.strip_prefix(after, "<");
      if (inner != null) {
        const value13 = h.find(inner, ">)");
        if (value13 != null) {
          let close = value13;
          return [inner.slice(0, close), close + 3];
        } else if (value13 == null) {
          return;
        }
      } else {
        const value14 = h.find(after, (c) => h.equal(c, ")") || h.is_whitespace(c));
        if (
          value14 != null &&
          (() => {
            let close = value14;
            return h.starts_with(after.slice(close, undefined), ")");
          })()
        ) {
          let close = value14;
          return [after.slice(0, close), close + 1];
        } else {
          return;
        }
      }
    })();
    if (!value15) continue;
    let dest = value15[0];
    let length = value15[1];
    let lower = dest.toLowerCase();
    if (h.starts_with(lower, "https://") || h.starts_with(lower, "http://")) {
      found = h.append(found, [h.range(open, middle + 2 + length), text.slice(open + 1, middle), dest]);
    }
  }
  return found;
}
export function links(text) {
  let masked = masked_links(text);
  let found = h.collect(
    h.map(h.iter(masked), (arg16) => {
      let range = arg16[0];
      let words = arg16[1];
      let dest = arg16[2];
      return [range.start, Object.assign(new Found(), { url: dest, masked: !shows(words, dest) })];
    }),
  );
  let lower = text.toLowerCase();
  let from = 0;
  {
    let value17;
    let offset;
    while (
      ((value17 = h.find(lower.slice(from, undefined), "http")), value17 != null) &&
      ((offset = value17), true)
    ) {
      let start = from + offset;
      let scheme = h.find(h.iter(["https://", "http://"]), (scheme) =>
        h.starts_with(lower.slice(start, undefined), scheme),
      );
      let in_word = h.is_some_and(h.chars(text.slice(0, start)).next_back(), h.is_alphanumeric);
      let value19 = h.filter(scheme, (arg18) => !in_word);
      if (!(value19 != null)) {
        from = start + 4;
        continue;
      }
      let scheme20 = value19;
      {
        let value21;
        let range;
        if (
          ((value21 = h.find(h.iter(masked), (arg22) => {
            let range = arg22[0];
            return h.contains(range, start);
          })),
          value21 != null) &&
          ((range = value21[0]), true)
        ) {
          from = range.end;
          continue;
        }
      }
      let length =
        h.find(
          text.slice(start, undefined),
          (c) =>
            h.is_whitespace(c) ||
            h.is_control(c) ||
            (() => {
              const value23 = c;
              if (value23 === "<" || value23 === ">" || value23 === '"') {
                return true;
              } else {
                return false;
              }
            })(),
        ) ?? h.len(text) - start;
      let end = start + length;
      {
        let value24;
        let last;
        while (
          ((value24 = h.chars(text.slice(start, end)).next_back()), value24 != null) &&
          ((last = value24), true)
        ) {
          let slice = text.slice(start, end);
          if (
            (() => {
              const value25 = last;
              if (
                value25 === "." ||
                value25 === "," ||
                value25 === ":" ||
                value25 === ";" ||
                value25 === "!" ||
                value25 === "?" ||
                value25 === "'" ||
                value25 === "*" ||
                value25 === "~" ||
                value25 === "|"
              ) {
                return true;
              } else {
                return false;
              }
            })() ||
            (h.equal(last, ")") && h.matches(slice, "(").count() < h.matches(slice, ")").count()) ||
            (h.equal(last, "]") && h.matches(slice, "[").count() < h.matches(slice, "]").count())
          ) {
            end -= h.len_utf8(last);
          } else {
            break;
          }
        }
      }
      if (end > start + h.len(scheme20)) {
        found = h.append(found, [
          start,
          Object.assign(new Found(), { url: text.slice(start, end), masked: false }),
        ]);
      }

      from = Math.max(end, start + h.len(scheme20));
    }
  }
  h.sort_by_key(found, (arg26) => {
    let at = arg26[0];
    return at;
  });
  let out = [];
  for (const item27 of h.items(found)) {
    let link = item27[1];
    if (!h.iter(out).any((known) => h.equal(known.url, link.url))) {
      out = h.append(out, link);
    }
  }
  return out;
}
export function shows(words, url) {
  let bare = (link) => {
    let link28 = h.trim_end_matches(link.trim(), "/").toLowerCase();
    return (
      h.map(
        h.otherwise(h.strip_prefix(link28, "https://"), () => h.strip_prefix(link28, "http://")),
        h.to_owned,
      ) ?? link28
    );
  };
  return h.equal(bare(words), bare(url));
}
export function plain_addresses(text) {
  let found = [];
  for (const item30 of h.items(
    h.split(
      text,
      (c) =>
        h.is_whitespace(c) ||
        (() => {
          const value29 = c;
          if (
            value29 === "<" ||
            value29 === ">" ||
            value29 === '"' ||
            value29 === "(" ||
            value29 === ")" ||
            value29 === "[" ||
            value29 === "]" ||
            value29 === "`" ||
            value29 === "*" ||
            value29 === "|" ||
            value29 === "~"
          ) {
            return true;
          } else {
            return false;
          }
        })(),
    ),
  )) {
    let word = item30;
    let word31 = h.trim_start_matches(h.trim_end_matches(word, [".", ",", ":", ";", "!", "?", "'"]), "'");
    if (
      h.len(word31) < 4 ||
      h.len(word31) > 200 ||
      h.contains(word31, "://") ||
      h.contains(word31, "@") ||
      h.starts_with(word31, ".")
    ) {
      continue;
    }

    let host32 = h.split(word31, ["/", "?", "#"]).next() ?? word31;
    let host33 = h.split(host32, ":").next() ?? host32;
    let labels = h.collect(h.split(host33, "."));
    if (
      h.len(labels) < 2 ||
      h
        .iter(labels)
        .any(
          (label) =>
            h.is_empty(label) ||
            h.len(label) > 63 ||
            !h.chars(label).all((c) => h.is_ascii_alphanumeric(c) || h.equal(c, "-")),
        )
    ) {
      continue;
    }

    let tld = labels[h.len(labels) - 1];
    if (h.len(tld) < 2 || !h.chars(tld).all((c) => h.is_ascii_alphabetic(c))) {
      continue;
    }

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
    ) {
      continue;
    }

    if (!h.iter(found).any((known) => h.equal(known, word31))) {
      found = h.append(found, word31);
    }
  }
  return found;
}
export class Pattern {
  kind = "";
  pattern = "";
  label = "";
  colour = "";
  regex = undefined;
  static new_(kind, pattern, label, colour, case_) {
    try {
      let pattern34 = pattern.trim();
      if (h.is_empty(pattern34)) {
        return h.error("it's empty");
      }

      let kind35;
      {
        const value36 = kind;
        if (value36 === "domain" || value36 === "contains" || value36 === "regex") {
          kind35 = kind;
        } else {
          kind35 = "glob";
        }
      }
      let regex37;
      if (h.equal(kind35, "regex")) {
        regex37 = h.requireValue(
          h.map_err(
            new h.Pattern(pattern34)
              .$case_insensitive(!case_)
              .$size_limit(1 << 20)
              .$build(),
            (error) => first_line(h.to_string(error)),
          ),
        );
      } else {
        regex37 = undefined;
      }

      let colour38 = h.otherwise(lookLib.own_colour(colour), () => DEFAULT_COLOUR);
      let value39 = [pattern34, label.trim()];
      let pattern40 = value39[0];
      let label41 = value39[1];
      return Object.assign(new Pattern(), {
        kind: kind35,
        pattern: (() => {
          if (case_ || h.equal(kind35, "regex")) {
            return pattern40;
          } else {
            return pattern40.toLowerCase();
          }
        })(),
        label: label41,
        colour: colour38,
        regex: regex37,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $name() {
    if (h.is_empty(this.label)) {
      return h.clone(this.pattern);
    } else {
      return h.clone(this.label);
    }
  }
  $shown() {
    if (h.is_empty(this.label) && h.equal(this.kind, "glob")) {
      let bare = h.joinText(
        h.filter(
          h.chars(this.pattern),
          (c) =>
            !(() => {
              const value42 = c;
              if (value42 === "*" || value42 === "?") {
                return true;
              } else {
                return false;
              }
            })(),
        ),
      );
      let bare43 = h.trim_matches(bare, (c) => h.equal(c, ".") || h.equal(c, "/") || h.is_whitespace(c));
      if (!h.is_empty(bare43)) {
        return bare43;
      }
    }

    return this.$name();
  }
  $matches(url, case_) {
    let folded = undefined;
    let url44;
    if (case_ || h.equal(this.kind, "regex")) {
      url44 = url;
    } else {
      folded = url.toLowerCase();
      url44 = folded;
    }

    {
      const value45 = h.as_str(this.kind);
      if (value45 === "regex") {
        return h.is_some_and(this.regex, (regex) => regex.$is_match(url44));
      } else if (value45 === "contains") {
        return h.contains(url44, this.pattern);
      } else if (value45 === "domain") {
        let host46 = host(url44);
        let domain = this.pattern.toLowerCase();
        let domain47 = h.trim_start_matches(h.trim_start_matches(domain, "*."), ".");
        return h.equal(host46, domain47) || h.ends_with(host46, `.${domain47}`);
      } else {
        return glob(`*${this.pattern}*`, url44);
      }
    }
  }
}
export class Found {
  url = "";
  masked = false;
}
