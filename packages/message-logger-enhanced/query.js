import * as h from "../../kit/helpers";
import * as modelLib from "./model";
import * as timeLib from "./time";
export const KEYS = [
  "server",
  "guild",
  "channel",
  "in",
  "user",
  "from",
  "message",
  "has",
  "before",
  "after",
  "around",
  "near",
  "during",
];
export function parse_word(word) {
  let trimmed = word.trim();
  let value2 = (() => {
    const value1 = h.strip_prefix(trimmed, "!");
    if (value1 != null) {
      let rest = value1;
      return [true, rest];
    } else if (value1 == null) {
      return [false, trimmed];
    }
  })();
  let negate = value2[0];
  let rest = value2[1];
  {
    let value3;
    let key;
    let value;
    if (
      ((value3 = h.split_once(rest, ":")), value3 != null) &&
      ((key = value3[0]), true) &&
      ((value = value3[1]), true) &&
      !h.is_empty(value) &&
      h.contains(KEYS, key)
    ) {
      return Object.assign(new Filter(), { key: key, value: value, negate: negate });
    }
  }
  return h.error(word);
}
export function tokenize(query) {
  let filters = [];
  let words = [];
  for (const item4 of h.items(h.filter(h.split(query, " "), (word) => !h.is_empty(word.trim())))) {
    let word = item4;
    {
      const value5 = parse_word(word);
      if (!h.failed(value5)) {
        let filter = value5;
        filters = h.append(filters, filter);
      } else if (h.failed(value5)) {
        let word6 = value5.failure;
        words = h.append(words, word6);
      }
    }
  }
  return [filters, words];
}
export const LINK = ["http://", "https://", "www."];
export function contains_ci(haystack, needle) {
  return h.contains(haystack.toLowerCase(), needle.toLowerCase());
}
export function does_match(filter, rec, names) {
  let value = h.as_str(filter.value);
  {
    const value7 = h.as_str(filter.key);
    if (value7 === "in" || value7 === "channel") {
      const value8 = names.$channel(rec.room);
      if (value8 == null) {
        return h.equal(rec.$channel(), value) || h.equal(rec.room, value);
      } else if (value8 != null) {
        let name = value8;
        return (
          h.equal(rec.$channel(), value) ||
          h.equal(rec.room, value) ||
          contains_ci(h.trim_start_matches(name, "#"), h.trim_start_matches(value, "#"))
        );
      }
    } else if (value7 === "message") {
      return h.equal(rec.id, value) || h.equal(modelLib.bare_id(rec.id), value);
    } else if (value7 === "from" || value7 === "user") {
      return h.equal(rec.author, value) || contains_ci(rec.username, value) || contains_ci(rec.name, value);
    } else if (value7 === "guild" || value7 === "server") {
      const value9 = rec.$server();
      if (value9 == null) {
        return false;
      } else if (value9 != null) {
        let server = value9;
        {
          const value10 = names.$server(server);
          if (value10 == null) {
            return h.equal(server, value);
          } else if (value10 != null) {
            let name = value10;
            return h.equal(server, value) || contains_ci(name, value);
          }
        }
      }
    } else if (value7 === "before") {
      return h.is_some_and(timeLib.parse_iso(value), (at) => rec.at < at);
    } else if (value7 === "after") {
      return h.is_some_and(timeLib.parse_iso(value), (at) => rec.at > at);
    } else if (value7 === "around" || value7 === "near" || value7 === "during") {
      return h.is_some_and(timeLib.parse_iso(value), (at) => h.abs_diff(rec.at, at) < 24 * 3_600_000);
    } else if (value7 === "has") {
      const value11 = value;
      if (value11 === "attachment") {
        return !h.is_empty(rec.files);
      } else if (value11 === "image") {
        return h.any(h.iter(rec.files), (file) => file.$is_image());
      } else if (value11 === "video") {
        return h.any(h.iter(rec.files), (file) => file.$is_video());
      } else if (value11 === "embed" || value11 === "link") {
        return h.any(h.iter(LINK), (link) => h.contains(rec.body, link));
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
}
export function passes(query, rec, names) {
  let value12 = tokenize(query);
  let filters = value12[0];
  let words = value12[1];
  return (
    h.all(h.iter(filters), (filter) => !h.equal(does_match(filter, rec, names), filter.negate)) &&
    h.all(
      h.iter(words),
      (word) =>
        contains_ci(rec.body, word) || h.any(h.iter(rec.edits), (edit) => contains_ci(edit.body, word)),
    )
  );
}
export class Filter {
  key = "";
  value = "";
  negate = false;
}
