import * as h from "../../kit/helpers";
import { bareId } from "./model";
import { parseIso } from "./time";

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

/** One word of the query: a filter, or plain text. */
export function parseWord(word: string) {
  const trimmed = word.trim();
  const result = (() => {
    const stripPrefixResult = h.strip_prefix(trimmed, "!");
    if (stripPrefixResult != null) {
      const rest = stripPrefixResult;
      return [true, rest];
    } else return [false, trimmed];
  })();
  const [negate, rest] = result;
  const splitOnceResult = h.split_once(rest, ":");
  if (splitOnceResult != null) {
    const [key, value] = splitOnceResult;
    if (!h.is_empty(value) && h.contains(KEYS, key))
      return Object.assign(new Filter(), {
        key,
        value,
        negate,
      });
  }
  return h.error(word);
}

/** The filters and the plain words of a whole query. */
export function tokenize(query: string) {
  let filters = [];
  let words = [];
  for (const item of h.items(h.filter(h.split(query, " "), (word) => !h.is_empty(word.trim())))) {
    const word = item;
    const parseWordResult = parseWord(word);
    if (!h.failed(parseWordResult)) {
      const filter = parseWordResult;
      filters = h.append(filters, filter);
    } else if (h.failed(parseWordResult)) {
      const nextWord = parseWordResult.failure;
      words = h.append(words, nextWord);
    }
  }
  return [filters, words];
}
export const LINK = ["http://", "https://", "www."];

export function containsCi(haystack: string, needle: string) {
  return h.contains(haystack.toLowerCase(), needle.toLowerCase());
}

/** Enhanced's `doesMatch`. */
export function doesMatch(filter: Filter, rec: any, names: any) {
  const value = filter.value;
  const asStrResult = filter.key;
  if (asStrResult === "in" || asStrResult === "channel") {
    const channelResult = names.channel(rec.room);
    if (channelResult == null) return h.equal(rec.channel(), value) || h.equal(rec.room, value);
    const name = channelResult;
    return (
      h.equal(rec.channel(), value) ||
      h.equal(rec.room, value) ||
      containsCi(h.trim_start_matches(name, "#"), h.trim_start_matches(value, "#"))
    );
  } else if (asStrResult === "message") {
    return h.equal(rec.id, value) || h.equal(bareId(rec.id), value);
  } else if (asStrResult === "from" || asStrResult === "user") {
    return h.equal(rec.author, value) || containsCi(rec.username, value) || containsCi(rec.name, value);
  } else if (asStrResult === "guild" || asStrResult === "server") {
    const serverResult = rec.server();
    if (serverResult == null) return false;
    const server = serverResult;
    const nextServerResult = names.server(server);
    if (nextServerResult == null) return h.equal(server, value);
    const name = nextServerResult;
    return h.equal(server, value) || containsCi(name, value);
  } else if (asStrResult === "before") {
    return h.is_some_and(parseIso(value), (at) => rec.at < at);
  } else if (asStrResult === "after") {
    return h.is_some_and(parseIso(value), (at) => rec.at > at);
  } else if (asStrResult === "around" || asStrResult === "near" || asStrResult === "during") {
    return h.is_some_and(parseIso(value), (at) => h.abs_diff(rec.at, at) < 24 * 3_600_000);
  } else if (asStrResult === "has") {
    if (value === "attachment") return !h.is_empty(rec.files);
    if (value === "image") return h.any(h.iter(rec.files), (file) => file.isImage());
    if (value === "video") return h.any(h.iter(rec.files), (file) => file.isVideo());
    if (value === "embed" || value === "link") return LINK.some((link) => h.contains(rec.body, link));
    return false;
  } else {
    return false;
  }
}

/** Whether `rec` passes the whole query. */
export function passes(query: string, rec: any, names: any) {
  const tokenizeResult = tokenize(query);
  const [filters, words] = tokenizeResult;
  return (
    h.all(h.iter(filters), (filter) => !h.equal(doesMatch(filter, rec, names), filter.negate)) &&
    h.all(
      h.iter(words),
      (word) => containsCi(rec.body, word) || h.any(h.iter(rec.edits), (edit) => containsCi(edit.body, word)),
    )
  );
}

export class Filter {
  key = "";
  value = "";
  negate = false;
}
