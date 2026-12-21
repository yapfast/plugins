import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  difference,
  get as getField,
  insert,
  is_some_and as matchesValue,
  replace as replaceText,
  rsplit,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { RowMark, clear } from "../../kit/rows";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

export const TYPES = [
  ["text", "Text", "Text", "accent"],
  ["voice", "Voice", "Voice", "success"],
  ["category", "Category", "Category", "muted"],
  ["announcement", "Announcement", "News", "warning"],
  ["announcement_thread", "Announcement Thread", "News Thread", "accent"],
  ["public_thread", "Public Thread", "Thread", "accent"],
  ["private_thread", "Private Thread", "Private Thread", "accent"],
  ["stage", "Stage", "Stage", "accent"],
  ["directory", "Directory", "Directory", "warning"],
  ["forum", "Forum", "Forum", "accent"],
  ["media", "Media", "Media", "accent"],
  ["nsfw", "NSFW", "NSFW", "danger"],
  ["locked", "Locked", "Locked", "muted"],
  ["rules", "Rules", "Rules", "accent"],
  ["unknown", "Unknown", "Unknown", "muted"],
];
export const TITLES = [
  ["locked", "This channel is locked."],
  ["nsfw", "This channel is marked as NSFW."],
  ["rules", "This channel is the server rules channel."],
];

/** The settings page: one section per badge, its three settings. */
export function sections() {
  const parts = [["Badges", ["one_badge", "follow_theme", "badge_look", "show_tooltip"]]];
  for (const [key, name] of TYPES) {
    parts.push([`${name} badge`, [`show_${key}`, `label_${key}`, `colour_${key}`]]);
  }
  return parts;
}

/** The badge a room's `kind` word names; a word nobody knows is Unknown, no word is none. */
export function kindOf(room: Json) {
  const word = replaceText((asString(getField(room, "kind")) ?? "").trim().toLowerCase(), [" ", "-"], "_");
  let key;
  const text = asString(word);
  if (text === "")
    return matchesValue(asArray(getField(room, "voice")), (people) => people.length !== 0)
      ? "voice"
      : undefined;
  if (text === "text" || text === "guild_text" || text === "channel" || text === "rules") {
    key = "text";
  } else if (text === "voice" || text === "guild_voice") {
    key = "voice";
  } else if (text === "category" || text === "guild_category") {
    key = "category";
  } else if (text === "announcement" || text === "news" || text === "guild_announcement") {
    key = "announcement";
  } else if (text === "announcement_thread" || text === "news_thread") {
    key = "announcement_thread";
  } else if (text === "thread" || text === "public_thread") {
    key = "public_thread";
  } else if (text === "private_thread") {
    key = "private_thread";
  } else if (text === "stage" || text === "stage_voice" || text === "guild_stage_voice") {
    key = "stage";
  } else if (text === "directory" || text === "guild_directory") {
    key = "directory";
  } else if (text === "forum" || text === "guild_forum") {
    key = "forum";
  } else if (text === "media" || text === "guild_media") {
    key = "media";
  } else {
    key = "unknown";
  }
  return TYPES.find((item) => {
    const one = item[0];
    return one === key;
  })?.[0];
}

/** The badges of one channel, in the original's order: the conditions that hold and are on, then its type; with `one` only the first condition, or the type when none holds. */
export function plan(
  locked: boolean,
  nsfw: boolean,
  rules: boolean,
  kind: string | undefined,
  on: (value: string) => boolean,
  one: boolean,
) {
  const badges: string[] = [];
  if (locked && on("locked")) badges.push("locked");
  if (nsfw && on("nsfw")) badges.push("nsfw");
  if (rules && on("rules")) badges.push("rules");
  if (kind && on(kind)) badges.push(kind);
  return one ? badges.slice(0, 1) : badges;
}

/** A room's bare channel id. */
export function bare(id: string) {
  return rsplit(id, ":").next() ?? id;
}

const host = new Host();
let started = false;
/** The open server's bare id, and its rules channel's. */
let currentServer = "";
let currentRules: string | undefined;
let rulesFor = "";
/** The rooms carrying a mark now. */
let marked: string[] = [];

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  const answer = host.ask("rooms.selected", {}, "selected");
  if (answer != null) {
    handleReply("selected", answer);
  }
  refresh();
}

function page() {
  showForm(
    "Each channel's kind, NSFW, lock and the server's rules channel come from Yapfast; Category and Directory badges have no row to go on, and archived threads aren't listed.",
    sections(),
  );
}

function isEnabled(key: string) {
  return host.boolean(`show_${key}`);
}

function makeBadge(key: string) {
  const reply = TYPES.find((item) => {
    const one = item[0];
    return one === key;
  });
  if (reply == null) return;
  const fallback = reply[2];
  const tone = reply[3];
  const label = host.string(`label_${key}`);
  const words = label.trim().length === 0 ? fallback : label.trim();
  let badge = MemberBadge.create(words, tone);
  if (!host.boolean("follow_theme")) {
    const colour = ui.hex_colour(host.string(`colour_${key}`));
    if (colour != null) badge = badge.withColour(colour);
  }
  const look = BadgeLook.parse(host.string("badge_look"));
  if (look != null) {
    badge = badge.withLook(look);
  }
  return badge;
}

function readRules() {
  if (currentServer.length === 0 || rulesFor === currentServer) return;
  rulesFor = currentServer;
  currentRules = undefined;
  const tag = `about:${currentServer}`;
  const answer = host.ask(
    "servers.details",
    {
      server: currentServer,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** An answer, at once or later. */
function handleReply(tag: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const list = answer.ok;
  if (tag === "selected") {
    currentServer = andThen(asString(getField(list, "server")), discordId) ?? "";
  } else if (tag === "rooms") {
    if (Array.isArray(list)) {
      apply(list);
    }
  } else if (stripPrefix(tag, "about:") === currentServer) {
    currentRules = andThen(asString(getField(list, "rules_channel")), bare);
    roomsAgain();
  }
}

function roomsAgain() {
  const answer = host.ask("rooms.list", {}, "rooms");
  if (answer != null) {
    handleReply("rooms", answer);
  }
}
/** Marks every channel of the open server, and takes the marks of the rooms that went. */
function refresh() {
  readRules();
  roomsAgain();
}

function apply(rooms: Json[]) {
  const one = host.boolean("one_badge");
  const tooltips = host.boolean("show_tooltip");
  const now: string[] = [];
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const selectedId = asString(room?.id);
    if (selectedId == null) continue;
    const id = selectedId;
    const here = andThen(asString(room?.server), discordId) === currentServer;
    if (!here || room?.dm === true || room?.category === true) continue;
    const locked = room?.locked === true || room?.archived === true;
    const nsfw = room?.nsfw === true;
    const rules = currentRules === bare(id);
    const keys = plan(locked, nsfw, rules, kindOf(room), (key) => isEnabled(key), one);
    if (keys.length === 0) continue;
    let mark = RowMark.room(id);
    const lines = [];
    for (const key of keys) {
      const badge = makeBadge(key);
      if (badge != null) {
        mark = mark.badge(badge);
      }
      const title = TITLES.find(([id]) => id === key)?.[1] ?? host.string(`label_${key}`);
      lines.push(title);
    }
    if (tooltips) {
      mark = mark.withTooltip(lines.join("\n"));
    }
    mark.send();
    insert(now, id);
  }
  for (const gone of difference(marked, now)) {
    clear(gone).call();
  }
  marked = now;
}

function handleResults(batch: Batch) {
  start();
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.touched()) {
    refresh();
  }
}

function handleEvent(event: Event) {
  start();
  if (event.kind === "room_selected") {
    const server = andThen(asString(getField(event.payload, "server")), discordId) ?? "";
    if (!!server?.length && server !== currentServer) {
      currentServer = server;
    }
    refresh();
  }
}

register({
  activate() {
    start();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id } = input;
      if (slot === "settings.page" && id === "#opened") {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
