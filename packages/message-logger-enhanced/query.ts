export type Names = {
  channel(room: string): string | undefined;
  server(id: string): string | undefined;
};
import type { Rec } from "./model";
import { trimStartMatches } from "../../kit/helpers";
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

type Filter = {
  key: string;
  value: string;
  negate: boolean;
};
export function parseWord(word: string): Filter | undefined {
  const trimmed = word.trim();
  const negate = trimmed.startsWith("!");
  const rest = negate ? trimmed.slice(1) : trimmed;
  const colon = rest.indexOf(":");
  if (colon < 1 || colon === rest.length - 1) return;
  const key = rest.slice(0, colon);
  if (KEYS.includes(key))
    return {
      key,
      value: rest.slice(colon + 1),
      negate,
    };
}
export function tokenize(query: string) {
  const filters: Filter[] = [];
  const words: string[] = [];
  for (const word of query.split(" ")) {
    if (!word.trim()) continue;
    const filter = parseWord(word);
    if (filter) filters.push(filter);
    else words.push(word);
  }
  return {
    filters,
    words,
  };
}
export const LINK = ["http://", "https://", "www."];
export function containsCi(haystack: string, needle: string) {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

/** Enhanced's `doesMatch`. */
export function doesMatch(filter: Filter, rec: Rec, names: Names) {
  const value = filter.value;
  const { key } = filter;
  if (key === "in" || key === "channel") {
    const name = names.channel(rec.room);
    if (name == null) return rec.channel() === value || rec.room === value;
    return (
      rec.channel() === value ||
      rec.room === value ||
      containsCi(trimStartMatches(name, "#"), trimStartMatches(value, "#"))
    );
  } else if (key === "message") {
    return rec.id === value || bareId(rec.id) === value;
  } else if (key === "from" || key === "user") {
    return rec.author === value || containsCi(rec.username, value) || containsCi(rec.name, value);
  } else if (key === "guild" || key === "server") {
    const serverId = rec.server();
    if (serverId == null) return false;
    const server = serverId;
    const name = names.server(server);
    if (name == null) return server === value;
    return server === value || containsCi(name, value);
  } else if (key === "before") {
    const matchedAt = parseIso(value);
    return matchedAt != null && rec.at < matchedAt;
  } else if (key === "after") {
    const matchedAt2 = parseIso(value);
    return matchedAt2 != null && rec.at > matchedAt2;
  } else if (key === "around" || key === "near" || key === "during") {
    const matchedAt3 = parseIso(value);
    return matchedAt3 != null && Math.abs(rec.at - matchedAt3) < 24 * 3_600_000;
  } else if (key === "has") {
    if (value === "attachment") return (rec.files?.length ?? 0) > 0;
    if (value === "image") return rec.files.some((file) => file.isImage());
    if (value === "video") return rec.files.some((file) => file.isVideo());
    if (value === "embed" || value === "link") return LINK.some((link) => rec.body.includes(link));
    return false;
  } else {
    return false;
  }
}

/** Whether `rec` passes the whole query. */
export function passes(query: string, rec: Rec, names: Names) {
  const { filters, words } = tokenize(query);
  return (
    filters.every((filter) => doesMatch(filter, rec, names) !== filter.negate) &&
    words.every(
      (word) =>
        containsCi(rec.body, word) || rec.edits.some((edit: { body: string }) => containsCi(edit.body, word)),
    )
  );
}
