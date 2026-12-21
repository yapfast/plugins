import { call, post, register, setting } from "@yapfast/sdk";
import { value } from "../../kit/replies";
import {
  discord_id as discordId,
  is_dm as isDm,
  is_snowflake as isSnowflake,
  user_mention as mention,
} from "../../kit/text";

let people: Map<string, string> | undefined;
let unsaved = 0;

function directory() {
  if (people) return people;
  people = new Map();
  const saved = value(call("storage.get", { key: "people" }));
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    for (const [id, name] of Object.entries(saved)) {
      if (typeof name === "string") people.set(id, name);
    }
  }
  return people;
}

function save() {
  if (!people || !unsaved) return;
  post("storage.set", { key: "people", value: Object.fromEntries(people) });
  unsaved = 0;
}

function remember(id: string, name: string) {
  const known = directory();
  if (known.get(id) === name) return;
  known.set(id, name);
  const limit = Math.max(100, Math.round(setting("most", 2000)));
  for (const oldest of known.keys()) {
    if (known.size <= limit) break;
    known.delete(oldest);
  }
  if (++unsaved >= 5) save();
}

function find(query: string) {
  const search = query.replace(/^@+/, "").toLowerCase();
  const matches: { id: string; name: string; rank: number }[] = [];
  if (!search) return matches;
  for (const [id, name] of directory()) {
    const lower = name.toLowerCase();
    if (id !== search && !lower.includes(search)) continue;
    const rank = id === search || lower === search ? 0 : lower.startsWith(search) ? 1 : 2;
    matches.push({ id, name, rank });
  }
  return matches.sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

register({
  deactivate: save,
  event({ events }) {
    if (!setting("remember", false)) return;
    const directOnly = setting("dm_only", false);
    for (const { kind, payload } of events) {
      if (kind !== "message_create" || !("author" in payload)) continue;
      if (directOnly && !isDm(payload.room)) continue;
      const { author } = payload;
      remember(discordId(author.id) ?? author.id, author.display_name ?? author.name);
    }
  },
  hook({ subject }) {
    if (!("draft" in subject) || !setting("raw_ids", true)) return "unchanged";
    const { draft } = subject;
    // Leave existing mentions and IDs inside words intact.
    const body = draft.body.replace(/(^|[\s([])@(\d{15,21})(?![\p{L}\p{N}])/gu, "$1<@$2>");
    return body === draft.body ? "unchanged" : { changed: { draft: { ...draft, body } } };
  },
  command({ options, room }) {
    const who = typeof options.who === "string" ? options.who.trim() : "";
    const raw = who
      .replace(/^(?:<@)+/, "")
      .replace(/>+$/, "")
      .replace(/^[@!]+/, "");
    const matches = isSnowflake(raw) ? [{ id: raw, name: directory().get(raw) ?? raw }] : find(who);
    if (!matches.length) return { failed: { message: `Nobody called ${who} has been seen yet` } };
    if (matches.length > 1) {
      const top = matches.slice(0, 5).map(({ name, id }) => `${name} (${id})`);
      return { notice: { text: `More than one: ${top.join(", ")}. Run it again with an id.` } };
    }
    const { id, name } = matches[0];
    post("composer.insert", { room: room ?? "", text: (mention(id) ?? `<@${id}>`) + " " });
    return { notice: { text: `Mentioning ${name}` } };
  },
});
