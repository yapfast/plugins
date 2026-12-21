import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Json,
  type MessageView,
  type Row,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  clamp,
  clipboard_write as clipboardWrite,
  clone,
  cmp,
  failed,
  filter as filterValue,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  integer,
  isMessage,
  is_some_and as matchesValue,
  json_from_slice as jsonFromSlice,
  json_to_string as jsonToString,
  map as mapOptional,
  map_or as mapOr,
  ok as success,
  parse as parseInteger,
  partition_point as partitionPoint,
  reason as answerReason,
  remove,
  retain,
  rsplit_once as rsplitOnce,
  sort_by_key as sortByKey,
  split as splitText,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  to_string as stringify,
  trim_start_matches as trimStartMatches,
  truncate,
} from "../../kit/helpers";
import { diff, row as diffRow } from "./diff";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { FileRef, Rec, Said, Status, fromEquicord, line as modelLine, plainWords, toEquicord } from "./model";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { type Subject, Muted, shouldIgnore } from "./rules";
import { Named, Labels as ScopeLabels, Picker as ScopePicker } from "../../kit/scope";
import { Splitter } from "./split";
import { is_dm, room_parts, server_id } from "../../kit/text";
import { localText } from "./time";
import * as ui from "../../kit/ui";
import { View, confirm, draw, history as viewHistory, messageId, nodes } from "./view";

export const SEEN_MAX = 5000;
export const MOST_KEPT = 5000;
export const LOG_BYTES = 8 << 20;
export const SHARD_BYTES = 250_000;
export const WRITE_AT_ONCE = 100_000;
export const FILES_BYTES = 6 << 20;
export const OPENED = 12;
export const IMPORT_MOST = 24 << 20;
export const SAVE_BYTES = 700_000;
export const DELETED_AND_EDITED = [
  "delete_style",
  "strike_deleted",
  "fade_deleted",
  "deleted_tag",
  "log_deletes",
  "collapse_deleted",
  "log_edits",
  "inline_edits",
  "max_edits",
  "show_edit_diffs",
  "separated_diffs",
];
export const WHAT_IS_LOGGED = [
  "save_messages",
  "ignore_bots",
  "ignore_webhooks",
  "ignore_self",
  "ignore_self_edits",
  "ignore_muted_guilds",
  "ignore_muted_channels",
  "always_log_dms",
  "always_log_current_channel",
  "cache_messages_from_servers",
  "cache_limit",
];
export const SAVED_LOGS = [
  "message_limit",
  "time_cleanup_minutes",
  "preserve_current_channel",
  "clear_logs_on_restart",
  "save_images",
  "attachment_size_limit_kb",
  "attachment_file_extensions",
  "permanently_remove_log_by_default",
  "hide_message_from_message_loggers",
  "hide_message_replacement",
];
export const THE_WINDOW = [
  "sort_newest",
  "show_where_message_is_from",
  "messages_to_display_at_once",
  "export_format",
  "notify_ghost_pings",
];
export const SECTIONS = [
  ["Deleted and edited messages", DELETED_AND_EDITED],
  ["What is logged", WHAT_IS_LOGGED],
  ["Saved logs", SAVED_LOGS],
  ["The log window", THE_WINDOW],
];
// The parent caps serialized UTF-8 bytes, not JS string units.

function byteLength(text: string) {
  if (!/[^\x00-\x7f]/.test(text)) return text.length;
  let bytes = text.length;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 128) continue;
    if (code >= 0xd800 && code <= 0xdbff && (text.codePointAt(i) ?? 0) > 0xffff) i++;
    bytes += code < 2048 ? 1 : 2;
  }
  return bytes;
}

export function exportParts(log: Rec[]) {
  const wrapper = byteLength(closeFile(""));
  let bytes = wrapper;
  const parts: [string, number][] = [];
  let body = "";
  let count = 0;
  for (const rec of log) {
    const item = stringify(toEquicord(rec));
    const size = byteLength(item);
    if (count > 0 && bytes + size + 6 > SAVE_BYTES) {
      bytes = wrapper;
      parts.push([closeFile(body), count]);
      body = "";
      count = 0;
    }
    bytes += size + (count ? 6 : 4);
    body += count === 0 ? "    " : ",\n    ";
    body += item;
    count += 1;
  }
  parts.push([closeFile(body), count]);
  return parts;
}

export function closeFile(records: string) {
  return `{\n  \"messages\": [\n${records}\n  ]\n}`;
}

/** What a record remembers, as a message seen. */
export function saidOfRec(rec: Rec) {
  return {
    room: rec.room,
    author: rec.author,
    name: rec.name,
    username: rec.username,
    avatar: rec.avatar,
    body: rec.body,
    at: rec.at,
    bot: rec.bot,
    webhook: rec.webhook,
    own: false,
    mentions_me: rec.mentions_me,
    files: clone(rec.files),
    strict: false,
  };
}

export class RoomInfo {
  name = "";
  dm = false;
}

export class Reading {
  body = 0;
  offset = 0;
  splitter = new Splitter();
  found: Rec[] = [];
  skipped = 0;
}

const scopeLabels = Object.assign(new ScopeLabels(), {
  mode: "",
  except: "",
  only: "",
  servers: "Servers",
  channels: "Channels and DMs",
  empty_except: "None yet.",
  empty_only: "None yet.",
});

const peopleLabels = () =>
  Object.assign(PeopleLabels.defaults(), {
    mode: "",
    list: "Users",
    add: "Add a user",
    search: "Search for a user",
    empty_except: "None yet.",
    empty_only: "None yet.",
  });

const host = new Host();

/** The log, oldest first, read in `activate` (`undefined` while it could not be read). */
let currentLog: Rec[] | undefined = undefined;

/** What each stored piece of the log held when it was last written. */
let written: string[] = [];

/** A write is waiting for its timer. */
let saveDue = false;
const seen: Record<string, Said> = Object.create(null);
const order: string[] = [];
let currentRooms: Record<string, RoomInfo> = Object.create(null);
const serverNames: Record<string, string> = Object.create(null);
const serverIcons: Record<string, string> = Object.create(null);
let muted = new Muted();
let mutedAt = 0;
let current: string | undefined = undefined;
const opened: string[] = [];

/** People seen writing, offered to the people pickers. */
const peopleSeen: Record<string, [string, string]> = Object.create(null);
const fed: string[] = [];
const whiteScope = ScopePicker.named("white_scope").withLabels(clone(scopeLabels)).withFixed(true);
const blackScope = ScopePicker.named("black_scope").withLabels(scopeLabels).withFixed(false);
const whitePeople = PeoplePicker.named("white_people").withLabels(peopleLabels()).withFixed(true);
const blackPeople = PeoplePicker.named("black_people").withLabels(peopleLabels()).withFixed(false);
let tab = "Deleted";
let currentFilter = "";
let offset = 0;
let selected: string | undefined = undefined;
let currentDrawn: string[] = [];
let windowOpen = false;

type ClearTarget =
  | "All"
  | "Page"
  | { variant: "Visible"; data: string[] }
  | { variant: "Room"; data: string };
let clearing: ClearTarget | undefined;

/** Rows left out of view for good or until a restart, by message id. */
let hidden: string[] = [];

/** Messages whose edit lines were cleared for now. */
let cleared: string[] = [];

/** Conversations whose deleted messages were opened up (Collapse Deleted). */
const expanded: string[] = [];

/** Messages this plugin edited and deleted itself (Hide From Message Loggers). */
const hiding: string[] = [];

/** The offset east of UTC, in minutes, the window's times use. */
let offsetMinutes = 0;
let lastCleanup = 0;
let currentReading: Reading | undefined = undefined;

function enabled(key: string) {
  return host.boolean(key);
}

function withLog() {
  return currentLog ?? [];
}

function logMut() {
  return (currentLog ??= []);
}

function find(id: string) {
  const index = withLog().findIndex((rec) => rec.id === id);
  if (index >= 0) return index;
}

/** Reads the log from its stored pieces. `undefined` when a piece that should be there could not be read, so what is stored is never written over. */
function loadLog() {
  const count = getStored(host, "logs.n") ?? 0;
  const log = [];
  written = [];
  for (let index = 0; index < count; index++) {
    const piece = getStored(host, `logs.${index}`);
    if (!Array.isArray(piece)) return;
    written.push(jsonToString(piece) ?? "");
    log.push(
      ...piece.map((r: Rec) =>
        hydrate(new Rec(), {
          ...r,
          status:
            {
              DELETED: "Deleted",
              GHOST_PINGED: "Ghost",
              EDITED: "Edited",
            }[r.status] ?? r.status,
          files: (r.files ?? []).map((f: FileRef) => hydrate(new FileRef(), f)),
        }),
      ),
    );
  }
  return log;
}

/** Reads the log if it has not been read yet. Whether it is there. */
function ensureLog() {
  if (currentLog == null) {
    currentLog = loadLog();
  }
  return currentLog != null;
}

/** Writes the log soon: now while it is small, in a moment once a burst of deletions could make it a write each. */
function markDirty() {
  const weight = withLog()
    .map(
      (rec) =>
        rec.body.length +
        rec.name.length +
        rec.edits.map((edit) => edit.body.length + 40).reduce((total, value) => total + value, 0) +
        160,
    )
    .reduce((total, value) => total + value, 0);
  if (weight <= WRITE_AT_ONCE) return flush();
  if (!saveDue) {
    saveDue = true;
    post("timers.after", {
      tag: "save",
      interval_ms: 800,
    });
  }
}

/** Writes the log, cut to what the store holds, in pieces: only the ones that changed. */
function flush() {
  saveDue = false;
  const nextLog = currentLog;
  if (nextLog == null) return;
  const sizes = nextLog.map((rec) => mapOr(jsonToString(rec), 0, (text) => byteLength(text) + 1));
  const dropped = [];
  while (sizes.reduce((total, value) => total + value, 0) > LOG_BYTES && nextLog.length > 1) {
    const cut = Math.max(Math.trunc(nextLog.length / 10), 1);
    dropped.push(...nextLog.splice(0, cut));
    sizes.splice(0, cut);
  }

  for (const rec of dropped) {
    forgetFiles(rec);
  }
  const pieces = [];
  let [start, weight] = [0, 0];
  for (const [at, size] of sizes.entries()) {
    if (weight > 0 && weight + size + 1 > SHARD_BYTES) {
      pieces.push([start, at]);
      [start, weight] = [at, 0];
    }
    weight += size;
  }
  if (start < nextLog.length) {
    pieces.push([start, nextLog.length]);
  }
  for (const [index, [from, to]] of pieces.entries()) {
    const piece = nextLog.slice(from, to);
    const text = jsonToString(piece) ?? "";
    if (written[index] !== text) {
      putStored(host, `logs.${index}`, piece);
      if (index < written.length) {
        written[index] = text;
      } else {
        written.push(text);
      }
    }
  }
  for (let index = pieces.length; index < written.length; index++) {
    removeStored(host, `logs.${index}`);
  }
  truncate(written, pieces.length);
  putStored(host, "logs.n", integer(pieces.length));
}

/** How many records the log keeps: Message Limit, 0 being as many as fit. */
function getMost() {
  const limit = Math.trunc(Math.max(integerSetting(host, "message_limit"), 0));
  if (limit === 0) return MOST_KEPT;
  return Math.min(limit, MOST_KEPT);
}

/** Puts `rec` in the log (replacing its older record), keeping it by date. */
function upsert(rec: Rec) {
  const log = logMut();
  const at = log.findIndex((old) => old.id === rec.id);
  if (at >= 0) {
    log[at] = rec;
  } else {
    const at = partitionPoint(log, (old: Rec) => old.at <= rec.at);
    log.splice(at, 0, rec);
  }
}

/** Time Based Cleanup and Message Limit, then the write. */
function trimAndSave(now: number) {
  const minutes = Math.trunc(Math.max(integerSetting(host, "time_cleanup_minutes"), 0));
  if (minutes > 0 && now > 0 && Math.max(0, now - lastCleanup) > 60_000) {
    lastCleanup = now;
    const cutoff = Math.max(0, now - minutes * 60_000);
    const preserve = enabled("preserve_current_channel") ? current : undefined;
    const gone: Rec[] = [];
    retain(logMut(), (rec) => {
      const old = rec.server() != null && rec.at < cutoff && preserve !== rec.room;
      if (old) {
        gone.push(rec);
      }
      return !old;
    });
    for (const rec of gone) {
      forgetFiles(rec);
    }
  }
  const most = getMost();
  const over = Math.max(0, withLog().length - most);
  if (over > 0) {
    const gone = logMut().splice(0, over);
    for (const rec of gone) {
      forgetFiles(rec);
    }
  }
  markDirty();
}

/** Lets go of the pictures kept for `rec`. */
function forgetFiles(rec: Rec) {
  const keys = rec.files.map((file) => file.kept).filter((value) => value != null);
  if (keys.length === 0) return;
  const index: [string, number][] = getStored(host, "files") ?? [];
  for (const key of keys) {
    removeStored(host, key);
  }
  retain(index, (item) => {
    const key = item[0];
    return !keys.includes(key);
  });
  putStored(host, "files", index);
}

function getRules() {
  const ids = (scope: ScopePicker, people: PeoplePicker) => ({
    servers: scope.scope.servers.map((named) => named.id),
    channels: scope.scope.channels.map((named) => named.id),
    people: people.people.people.map((person) => person.id),
  });
  return {
    log_deletes: enabled("log_deletes"),
    log_edits: enabled("log_edits"),
    ignore_bots: enabled("ignore_bots"),
    ignore_webhooks: enabled("ignore_webhooks"),
    ignore_self: enabled("ignore_self"),
    ignore_self_edits: enabled("ignore_self_edits"),
    ignore_muted_servers: enabled("ignore_muted_guilds"),
    ignore_muted_channels: enabled("ignore_muted_channels"),
    always_dms: enabled("always_log_dms"),
    always_current: enabled("always_log_current_channel"),
    cache_from_servers: enabled("cache_messages_from_servers"),
    white: ids(whiteScope, whitePeople),
    black: ids(blackScope, blackPeople),
  };
}

/** Whether the rules leave `subject` out of the log. */
function ignoredByRules(subject: Subject, now: number) {
  if (
    (enabled("ignore_muted_guilds") || enabled("ignore_muted_channels")) &&
    Math.max(0, now - mutedAt) > 300_000
  ) {
    mutedAt = Math.max(now, 1);
    askServers();
  }
  const rules = getRules();
  const world = {
    current: current,
  };
  return shouldIgnore(rules, world, muted, subject);
}

/** `servers.list`'s answer: names, icons and what is muted. */
function serversAnswered(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return false;
  const servers = answer.ok;
  muted = new Muted();
  for (const server of servers) {
    if (!server || typeof server !== "object" || Array.isArray(server)) continue;
    const serverId = asString(server?.id);
    if (serverId == null) continue;
    const id = serverId;
    const serverName = asString(server?.name);
    if (serverName != null) {
      const name = serverName;
      serverNames[id] = name;
    }
    const iconUrl = filterValue(asString(server?.icon), (icon) => icon.startsWith("https://"));
    if (iconUrl != null) {
      const icon = iconUrl;
      serverIcons[id] = icon;
    }
    if (server?.muted === true) {
      if (!muted.servers.includes(id)) muted.servers.push(id);
    }
    for (const channel of (asArray(server?.muted_channels) ?? [])
      .map(asString)
      .filter((value) => value != null)) {
      if (!muted.channels.includes(channel)) muted.channels.push(channel);
    }
  }
  return true;
}

/** Asks for the servers: their answer comes with a later batch (it is one of the account's own calls), or at once where Yapfast has it. */
function askServers() {
  const answer = host.ask("servers.list", {}, "servers");
  if (answer != null) {
    serversAnswered(answer);
  }
}

/** A server's best name: its own, else one of its channels'. */
function serverLabel(id: string) {
  {
    const name = serverNames[id];
    if (name != null) return name;
  }
  const channels = [];
  for (const [room, info] of Object.entries(currentRooms)) {
    if (
      matchesValue(room_parts(room), (nextItem) => {
        const server = nextItem[0];
        return server === id;
      })
    ) {
      channels.push(info);
    }
  }
  channels.sort((a, b) => cmp(a.name, b.name));
  const first = channels[0];
  if (first != null) {
    return `Server with #${first.name}`;
  } else return `Server ${id}`;
}

/** The rooms the sidebar lists, by id, for the names the window shows. */
function loadRooms() {
  const answer = host.ask(
    "rooms.list",
    {
      limit: 400,
    },
    "rooms",
  );
  if (!hasField(answer, "ok") || !Array.isArray(answer.ok)) return;
  currentRooms = Object.create(null);
  for (const room of answer.ok) {
    if (!room || typeof room !== "object" || Array.isArray(room) || typeof room.id !== "string") continue;
    currentRooms[room.id] = {
      name: asString(room.name) ?? "",
      dm: room.dm === true,
    };
  }
}

function roomLabel(room: string) {
  const info = currentRooms[room];
  return info?.dm ? info.name + "'s DMs" : (info?.name ?? "");
}

/** Where a message was, as Enhanced's Show Where Message Is From says it. */
function placeOf(rec: Rec) {
  const info = currentRooms[rec.room];
  if (info == null)
    return (
      mapOptional(
        andThen(rec.server(), (server) => serverNames[server]),
        (server) => `From ${server}`,
      ) ?? ""
    );
  if (info.dm) return `From ${info.name}'s DMs`;
  const resolved = andThen(rec.server(), (server) => serverNames[server]);
  if (resolved != null) {
    const server = resolved;
    return `From #${info.name} in ${server}`;
  } else return `From #${info.name}`;
}

function clockOffset() {
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    offsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
  }
}

function remember(id: string, said: Said) {
  if (
    said.author.length !== 0 &&
    said.name.length !== 0 &&
    (Object.keys(peopleSeen).length < 500 || Object.hasOwn(peopleSeen, said.author))
  ) {
    peopleSeen[said.author] = [said.name, said.avatar];
  }
  let nextLimit;
  const limit = Math.trunc(Math.max(integerSetting(host, "cache_limit"), 0));
  if (limit === 0) {
    nextLimit = SEEN_MAX;
  } else {
    nextLimit = Math.min(limit, SEEN_MAX);
  }
  if (insert(seen, id, said) == null) {
    order.push(id);
  }
  while (order.length > nextLimit) {
    const old = order.shift();
    if (old != null) {
      delete seen[old];
    }
  }
}

/** Whether a message is remembered, and whether by Enhanced's own cache (a DM, a whitelisted id, or the setting) rather than because its conversation is one Yapfast has open. */
function cacheClass(said: Said) {
  const [server] = room_parts(said.room) ?? ["", ""];
  const nextServer = server === "@me" ? "" : server;
  const on = (
    list: {
      id: string;
    }[],
    id: string,
  ) => id.length !== 0 && list.some((named) => named.id === id);
  const whitelisted =
    whitePeople.listed(said.author) ||
    on(whiteScope.scope.channels, said.room) ||
    on(whiteScope.scope.servers, nextServer);
  if (is_dm(said.room) || enabled("cache_messages_from_servers") || whitelisted) return true;
  if (current === said.room || opened.includes(said.room)) return false;
}

function handleCreate(message: MessageView) {
  const said = Said.of(message);
  const strict = cacheClass(said);
  if (strict != null) {
    said.strict = strict;
    remember(message.id, said);
  }
}

function handleUpdate(event: Event, message: MessageView) {
  const id = message.id;
  const now = Said.of(message);
  const known = clone(seen[id]);
  const record = mapOptional(find(id), (at) => clone(withLog()[at]));
  const before = clone(known) ?? mapOptional(record, saidOfRec);
  if (before == null) {
    const strict = cacheClass(now);
    if (strict != null) {
      now.strict = strict;
      remember(id, now);
    }
    return;
  }
  now.strict = before.strict;
  now.at = before.at;
  if (!message.edited || before.body === now.body || hiding.includes(id)) {
    if (known != null) {
      if (!message.edited) {
        now.body = before.body;
      }
      remember(id, now);
    }
    return;
  }
  const subject = {
    room: before.room,
    author: before.author,
    own: before.own || event.own,
    bot: before.bot,
    webhook: before.webhook,
    ghost: false,
    from_cache: before.strict,
    edit: true,
  };
  const at = event.at;
  const ignored = ignoredByRules(subject, at);
  if (known != null || record != null) {
    remember(id, clone(now));
  }
  if (ignored || !enabled("save_messages")) return;
  const edit = {
    at,
    body: before.body,
  };
  const rec = record ?? Rec.of(id, before, "Edited");
  rec.edits.push(edit);
  rec.body = now.body;
  rec.name = now.name;
  upsert(rec);
  trimAndSave(at);
  redecorate();
}

function handleDelete(event: Event<"message_delete">) {
  if (!("id" in event.payload)) return;
  const { id, message } = event.payload;
  const loaded = message ? Said.of(message) : undefined;
  const fromCache = loaded == null;
  const record = mapOptional(find(id), (at) => clone(withLog()[at]));
  const strict = matchesValue(seen[id], (said) => said.strict);
  const said = loaded ?? clone(seen[id]) ?? mapOptional(record, saidOfRec);
  delete seen[id];
  if (said == null) return;
  said.strict = strict;
  if (remove(hiding, id)) {
    if (!hidden.includes(id)) hidden.push(id);
    redecorate();
    return;
  }
  const ghost = said.mentions_me;
  const subject = {
    room: said.room,
    author: said.author,
    own: said.own,
    bot: said.bot,
    webhook: said.webhook,
    ghost,
    from_cache: fromCache && strict,
    edit: false,
  };
  const at = event.at;
  if (ignoredByRules(subject, at) || !enabled("save_messages")) {
    if (!hidden.includes(id)) hidden.push(id);
    redecorate();
    return;
  }
  const status = ghost ? "Ghost" : "Deleted";
  const rec = record ?? Rec.of(id, said, status);
  rec.status = status;
  rec.deleted_at = at;
  if ((said.body?.length ?? 0) > 0 || !rec.body?.length) {
    rec.body = said.body;
  }
  rec.mentions_me = ghost;
  if (!rec.files?.length) {
    rec.files = said.files.map((file: FileRef) =>
      Object.assign(clone(file), {
        media: "",
      }),
    );
  }
  if (status === "Deleted" && enabled("save_images")) {
    keepFiles(id, said, rec);
  }
  upsert(rec);
  trimAndSave(at);
  if (ghost && enabled("notify_ghost_pings")) {
    post("notify.send", {
      text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${ui.clip(plainWords(said.body), 200)}`,
      room: said.room,
    });
  }
  banner();
  redecorate();
  if (windowOpen) {
    drawLog();
  }
}

function keepFiles(id: string, said: Said, rec: Rec) {
  const most = Math.trunc(clamp(integerSetting(host, "attachment_size_limit_kb"), 1, 700)) * 1024;
  const wanted = host
    .string("attachment_file_extensions")
    .split(",")
    .map((ext) => trimStartMatches(ext.trim(), ".").toLowerCase())
    .filter((ext) => (ext?.length ?? 0) > 0);
  const index: [string, number][] = getStored(host, "files") ?? [];
  for (const [number, file] of said.files.entries()) {
    const ext =
      mapOptional(rsplitOnce(file.name, "."), (nextItem) => {
        const ext = nextItem[1];
        return ext.toLowerCase();
      }) ?? "";
    if ((wanted.length !== 0 && !wanted.includes(ext)) || file.bytes > most || !file.media?.length) continue;
    const reply = host.ask(
      "media.get",
      {
        url: file.media,
      },
      "media",
    );
    if (!(reply != null && hasField(reply, "ok"))) continue;
    const got = reply.ok;
    const bytes = asUnsigned(getField(got, "bytes")) ?? MAX;
    if (bytes > most || asString(getField(got, "bytes_base64")) == null) continue;
    const key = `file:${id}:${number}`;
    putStored(host, key, {
      name: file.name,
      bytes_base64: getField(got, "bytes_base64"),
    });
    index.push([key, bytes]);
    const slot = rec.files[number];
    if (slot != null) {
      slot.kept = key;
    }
  }
  let storedBytes = index.reduce((sum, [, bytes]) => sum + bytes, 0);
  while (storedBytes > FILES_BYTES && index.length) {
    const [old, bytes] = index[0];
    index.shift();
    storedBytes -= bytes;
    removeStored(host, old);
    for (const other of logMut()) {
      for (const file of other.files) {
        if (file.kept === asString(old)) {
          file.kept = undefined;
        }
      }
    }
    for (const file of rec.files) {
      if (file.kept === asString(old)) {
        file.kept = undefined;
      }
    }
  }
  putStored(host, "files", index);
}

function pageSize() {
  return Math.trunc(clamp(integerSetting(host, "messages_to_display_at_once"), 1, 1000));
}

function openLog(filter: string) {
  currentFilter = filter;
  tab = "Deleted";
  offset = 0;
  selected = undefined;
  windowOpen = true;
  loadRooms();
  clockOffset();
  drawLog();
}

function drawLog() {
  let drawn;
  const places = Object.assign(new Places(), {
    rooms: currentRooms,
    servers: serverNames,
  });
  const place = (rec: Rec) => placeOf(rec);
  const avatar = (person: string) =>
    mapOptional(peopleSeen[person], (item) => {
      const avatar = item[1];
      return avatar;
    }) ?? "";
  const view = Object.assign(new View(), {
    tab,
    filter: currentFilter,
    newest: enabled("sort_newest"),
    offset,
    page: pageSize(),
    selected,
    where_from: enabled("show_where_message_is_from"),
    offset_minutes: offsetMinutes,
    names: places,
    place,
    avatar,
  });
  drawn = draw(withLog(), view);
  currentDrawn = drawn.ids;
  ui.dialog(drawn.tree);
}

function recAt(row: string) {
  const index = parseInteger(row);
  if (index == null) return;
  const id = currentDrawn[index];
  if (id == null) return;
  return clone(withLog().find((rec) => rec.id === id));
}

/** Removes the records `gone` says, and the pictures kept for them. */
function removeWhere(gone: (value: Rec) => boolean) {
  const taken: Rec[] = [];
  retain(logMut(), (rec) => {
    const go = gone(rec);
    if (go) {
      taken.push(rec);
    }
    return !go;
  });
  const count = taken.length;
  for (const rec of taken) {
    remove(hidden, rec.id);
    forgetFiles(rec);
  }
  if (count > 0) {
    markDirty();
  }
  return count;
}

function clearAll() {
  const keys = getStored(host, "files") ?? [];
  for (const item of keys) {
    const key = item[0];
    removeStored(host, key);
  }
  removeStored(host, "files");
  for (let index = 0; index < written.length; index++) {
    removeStored(host, `logs.${index}`);
  }
  removeStored(host, "logs.n");
  written = [];
  saveDue = false;
  currentLog = [];
  hidden = [];
  cleared = [];
}

function askClear(what: ClearTarget) {
  let body;
  if (typeof what === "object" && what.variant === "Visible") {
    const ids = what.data;
    body = `Are you sure you want to clear ${ids.length} logs`;
  } else if (what === "All") {
    body = "Are you sure you want to clear all the logs";
  } else if (what === "Page") {
    body = "Are you sure you want to clear all logs?";
  } else if (what?.variant === "Room") {
    const room = what.data;
    const name = roomLabel(room);
    body = `Are you sure you want to clear the log of ${!name?.length ? "this conversation" : name}?`;
  }
  clearing = what;
  ui.dialog(confirm(body ?? ""));
}

function clearConfirmed() {
  const what = clearing;
  clearing = undefined;
  if (what == null) return;
  if (typeof what === "object" && what.variant === "Visible") {
    const ids = what.data;
    removeWhere((rec) => ids.includes(rec.id));
    redecorate();
    drawLog();
  } else if (what === "All") {
    clearAll();
    redecorate();
    drawLog();
  } else if (what === "Page") {
    clearAll();
    redecorate();
    ui.clear_slot("dialog");
    ui.toast_icon("Cleared message log database and cache.", "trash");
  } else if (what?.variant === "Room") {
    const room = what.data;
    const count = removeWhere((rec) => rec.room === room);
    redecorate();
    ui.clear_slot("dialog");
    ui.toast_icon(`Cleared ${count} logs`, "trash");
  }
  banner();
}

function windowInput(id: string, value: string) {
  if (id === "tab") {
    tab = Status.of_tab(value);
    offset = 0;
    selected = undefined;
  } else if (id === "filter") {
    currentFilter = value;
    offset = 0;
    selected = undefined;
  } else if (id === "sort") {
    const newest = !enabled("sort_newest");
    host.set("sort_newest", newest);
    offset = 0;
  } else if (id === "more") {
    offset += Math.max(currentDrawn.length, 1);
  } else if (id === "previous") {
    offset = Math.max(0, offset - pageSize());
  } else if (id === "import") {
    return startImport();
  } else if (id === "clear.visible") {
    const ids = currentDrawn;
    return askClear({
      variant: "Visible",
      data: ids,
    });
  } else if (id === "clear.all") {
    return askClear("All");
  } else if (id === "clear.confirm") {
    return clearConfirmed();
  } else if (id === "clear.cancel") {
    const previous = clearing;
    clearing = undefined;
    if (previous === "Page" || (typeof previous === "object" && previous?.variant === "Room")) {
      ui.clear_slot("dialog");
    } else {
      drawLog();
    }
    return;
  } else {
    const row = stripPrefix(id, "row.");
    if (row != null) {
      const rec = recAt(row);
      if (rec == null) return;
      selected = selected === asString(rec.id) ? undefined : rec.id;
    } else {
      const rest = stripPrefix(id, "save.");
      if (rest != null) return saveFile(rest);
      {
        const rest = stripPrefix(id, "act.");
        if (rest != null) return act(rest, value);
        const part = stripPrefix(id, "export.part.");
        if (part != null) {
          return savePart(part);
        }
        return;
      }
    }
  }
  drawLog();
}

function saveFile(rest: string) {
  const parts = splitText(rest, ".");
  const entry = [parts.next(), parseInteger(parts.next() ?? "")] as const;
  if (!(entry[0] != null && entry[1] != null)) return;
  const [row, number] = entry;
  const rec = recAt(row);
  if (rec == null) return;
  const key = getField(rec.files, number)?.kept;
  if (key == null) return;
  {
    const file = getStored(host, key);
    if (file != null) {
      post("files.save", {
        name: file?.name,
        bytes_base64: file?.bytes_base64,
      });
    }
  }
}

/** One of the chosen message's actions: Enhanced's per-message menu. */
function act(rest: string, value: string) {
  const parts = splitOnce(rest, ".");
  if (parts == null) return;
  const [what, row] = parts;
  const rec = recAt(row);
  if (rec == null) return;
  if (what === "jump") {
    const reply = host.ask(
      "messages.jump_to",
      {
        room: rec.room,
        message: rec.id,
      },
      "jump",
    );
    if (reply != null && (hasField(reply, "denied") || hasField(reply, "error"))) {
      ui.toast("Couldn't jump to that message");
    } else {
      ui.clear_slot("dialog");
    }
    windowOpen = false;
  } else if (what === "profile") {
    ui.clear_slot("dialog");
    windowOpen = false;
    ui.open_profile(rec.author, rec.server());
  } else if (what === "copy") {
    let text;
    if (value === "Content") {
      text = rec.body;
    } else if (value === "User ID") {
      text = rec.author;
    } else if (value === "Message ID") {
      text = messageId(rec);
    } else if (value === "Channel ID") {
      text = rec.channel();
    } else if (value === "Server ID") {
      text = rec.server() ?? "";
    } else {
      return;
    }
    if (!text?.length) return ui.toast("Nothing to copy");
    const copied = clipboardWrite(text);
    if (!failed(copied)) {
      ui.toast_icon("Copied to clipboard", "check");
    } else if (failed(copied)) {
      ui.toast("Couldn't copy that");
    }
  } else if (what === "delete") {
    selected = undefined;
    windowOpen = true;
    removeMessage(rec.id, true);
  }
}

/** The log as the saves it takes: each one's text and how many logs it holds. */
function partName(index: number, count: number, extension: string) {
  return "message-logger-logs-idb" + (count > 1 ? "-" + (index + 1) : "") + "." + extension;
}

function saveParts(): [[string, number][], string] {
  if (host.string("export_format") === "text") {
    const parts: [string, number][] = [];
    const entry = ["", 0] as const;
    let bytes = 0;
    let [text, count] = entry;
    for (const rec of withLog()) {
      const line = modelLine(rec, offsetMinutes);
      const size = byteLength(line) + 1;
      if (count > 0 && bytes + size > SAVE_BYTES) {
        bytes = 0;
        parts.push([text, count]);
        text = "";
        count = 0;
      }
      bytes += size;
      text += line;
      text += "\n";
      count += 1;
    }
    parts.push([text, count]);
    return [parts, "txt"];
  } else {
    return [exportParts(withLog()), "json"];
  }
}

function exportLogs() {
  clockOffset();
  if (withLog().length === 0) return ui.toast("There are no logs to export");
  const [parts, ext] = saveParts();
  if (parts.length === 1) {
    const [text, count] = parts[0];
    host.ask(
      "files.save",
      {
        name: partName(0, 1, ext),
        text,
      },
      `export.saved.${count}`,
    );
    return;
  }
  const rows = Array.from(parts.entries()).map((item) => {
    const index = item[0];
    const count = item[1][1];
    return ui.row([
      ui.list_row("", `Part ${index + 1} of ${parts.length}`, `${count} logs`, false, [
        ui.secondary(`export.part.${index}`, "Save"),
      ]),
    ]);
  });
  const all = [
    ui.row([ui.title("Export logs")]),
    ui.row([
      ui.muted(
        `The log is more than one file holds (a save takes 768 KiB), so it goes in ${parts.length} files.`,
      ),
    ]),
  ];
  all.push(...rows);
  ui.dialog(ui.tree(all));
}

function savePart(part: string) {
  const index = parseInteger(part);
  if (index == null) return;
  const [parts, ext] = saveParts();
  const stored = getField(parts, index);
  if (stored == null) return;
  const [text, count] = stored;
  host.ask(
    "files.save",
    {
      name: partName(index, parts.length, ext),
      text,
    },
    `export.saved.${count}`,
  );
}

function startImport() {
  const answer = host.ask(
    "files.open",
    {
      title: "Import logs",
      extensions: ["json"],
    },
    "import.opened",
  );
  if (answer != null) {
    importReply("import.opened", answer);
  }
}

function importReply(tag: string, answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (hasField(answer, "pending")) {
    return;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    currentReading = undefined;
    return ui.toast(`Couldn't import the logs: ${reason}`);
  } else {
    currentReading = undefined;
    return ui.toast("Couldn't import the logs: this Yapfast can't open files for plugins");
  }
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
  if (tag === "import.opened") {
    if (entry?.opened !== true) return;
    const bodyId = asUnsigned(entry?.body);
    if (bodyId == null) return;
    const body = bodyId;
    if ((asUnsigned(entry?.bytes) ?? 0) > IMPORT_MOST) {
      post("http.release", {
        body,
      });
      return ui.toast(`That file is more than ${IMPORT_MOST >> 20} MB, which is the most an import reads`);
    }
    currentReading = Object.assign(new Reading(), {
      body,
      offset: 0,
      splitter: new Splitter(),
      found: [],
      skipped: 0,
    });
    return readMore();
  }
  if (importChunk(entry)) {
    readMore();
  }
}

/** Reads the file in pieces while Yapfast answers at once; a piece that comes later is handled where it arrives. */
function readMore() {
  while (currentReading) {
    const reading = currentReading;
    const payload = {
      body: reading.body,
      offset: reading.offset,
      length: 512 * 1024,
    };
    const reply = host.ask("http.read", payload, "import.read");
    if (reply != null && hasField(reply, "ok")) {
      const value = reply.ok;
      if (!importChunk(value)) return;
    } else if ((reply != null && hasField(reply, "pending")) || reply == null) {
      return;
    } else if (reply != null) {
      currentReading = undefined;
      return ui.toast("Couldn't read the file");
    }
  }
}

/** One piece of the file. Whether to read the next. */
function importChunk(value: Json) {
  const nextReading = currentReading;
  if (nextReading == null) return false;
  const piece = base64Decode(getField(value, "data_base64"));
  if (!piece) return false;
  nextReading.offset += integer(piece.length);
  for (const text of nextReading.splitter.feed(piece)) {
    const rec = andThen(success(jsonFromSlice(text)), (entry) => fromEquicord(entry));
    if (rec != null) {
      nextReading.found.push(rec);
    } else {
      nextReading.skipped += 1;
    }
  }
  if (nextReading.found.length > MOST_KEPT * 2) {
    sortByKey(nextReading.found, (rec) => rec.at);
    const over = nextReading.found.length - MOST_KEPT;
    nextReading.found.splice(0, over);
  }
  if (getField(value, "eof") === true || !piece?.length) {
    finishImport();
    return false;
  }
  return true;
}

function finishImport() {
  const reading = currentReading;
  currentReading = undefined;
  if (reading == null) return;
  post("http.release", {
    body: reading.body,
  });
  const known = [...new Set(withLog().map((rec) => rec.id))];
  let added = 0;
  for (const rec of reading.found) {
    if (known.includes(rec.id)) continue;
    logMut().push(rec);
    added += 1;
  }
  const ids: string[] = [];
  const before = withLog().length;
  retain(logMut(), (rec) => insert(ids, rec.id));
  added -= before - withLog().length;
  logMut().sort((a, b) => cmp(a.at, b.at) || cmp(a.id, b.id));
  if (added === 0) return ui.toast("No messages found in log file");
  trimAndSave(0);
  redecorate();
  ui.toast_icon(`Successfully imported ${added} logs`, "check");
  if (windowOpen) {
    drawLog();
  }
}

function feedPeople() {
  for (const [id, [name, avatar]] of Object.entries(peopleSeen)) {
    if (fed.includes(id)) continue;
    whitePeople.seen(id, name, avatar);
    blackPeople.seen(id, name, avatar);
    fed.push(id);
  }
}

function refreshPickers() {
  feedPeople();
  whiteScope.refresh(host);
  blackScope.refresh(host);
  whitePeople.refresh(host);
  blackPeople.refresh(host);
}

function drawPage() {
  const list = (title: string, note: string, groups: Row[][]) => {
    const rows = [ui.row([ui.caption(title)]), ui.row([ui.muted(note)])];
    rows.push(...groups.flatMap((group) => group));
    return rows;
  };
  const white = [whiteScope.rows(""), whitePeople.rows("")];
  const black = [blackScope.rows(""), blackPeople.rows("")];
  const build = (nextWhite: Row[][], nextBlack: Row[][]) => {
    const rows = [
      ui.row([
        ui.muted(
          "Message Logger does much of the same: running both logs every message twice. Use one of them.",
        ),
      ]),
    ];
    rows.push(...formSections([SECTIONS[0], SECTIONS[1]]));
    rows.push(
      ...list(
        "Whitelist",
        "Always logged, ahead of every ignore rule below. A user outranks a channel, a channel a server.",
        [nextWhite[0], nextWhite[1]],
      ),
    );
    rows.push(
      ...list("Blacklist", "Never logged, unless a whitelist on a higher level keeps it.", [
        nextBlack[0],
        nextBlack[1],
      ]),
    );
    rows.push(...formSections([SECTIONS[2], SECTIONS[3]]));
    rows.push(ui.row([ui.caption("Logs")]));
    rows.push(
      ui.end_buttons([
        ui.secondary("export", "Export logs"),
        ui.secondary("import", "Import logs"),
        ui.danger("clear", "Clear logs"),
        ui.primary("open", "Open logs"),
      ]),
    );
    return rows;
  };
  let rows = build(white, black);
  while (nodes(ui.tree(rows)) > 250) {
    let groups;
    const [w0, w1] = white;
    const [b0, b1] = black;
    groups = [w0, w1, b0, b1];
    const cost = (group: Row[]) => group.reduce((sum, row) => sum + nodes(row), 0);
    const longest = groups.reduce((a, b) => (cost(a) > cost(b) ? a : b));
    if (longest == null) break;
    if (longest.length <= 3) break;
    const cut = longest.length - 3;
    longest.splice(2, Math.max(cut, 3) - 2);
    longest.splice(
      2,
      0,
      ui.row([ui.muted("More entries are not listed: the page holds only so many rows.")]),
    );
    rows = build(white, black);
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function pageInput(id: string, value: string) {
  if (id === "#opened") {
    refreshPickers();
    mutedAt = 0;
    return drawPage();
  } else if (id === "open") {
    return openLog("");
  } else if (id === "export") {
    return exportLogs();
  } else if (id === "import") {
    return startImport();
  } else if (id === "clear") return askClear("Page");
  const changed = [
    whiteScope.handleInput(host, id, value),
    blackScope.handleInput(host, id, value),
    whitePeople.handleInput(host, id, value),
    blackPeople.handleInput(host, id, value),
  ].some(Boolean);
  const redraw = [
    whiteScope.takeRedraw(),
    blackScope.takeRedraw(),
    whitePeople.takeRedraw(),
    blackPeople.takeRedraw(),
  ].includes(true);
  if (changed || redraw) {
    drawPage();
  }
}

/** How kept deleted messages look: Yapfast's `messages.retain_style`. */
function applyLook() {
  const overlay = host.string("delete_style") === "overlay";
  post("messages.retain_style", {
    red_text: !overlay,
    red_ground: overlay,
    strike: enabled("strike_deleted"),
    faded: enabled("fade_deleted"),
    tag: enabled("deleted_tag"),
  });
}

/** Collapse Deleted: a strip over the conversation says how many deleted messages are folded away, and opens them. */
function banner() {
  const room = filterValue(current, (item) => enabled("collapse_deleted"));
  if (room == null) return ui.clear_slot("banner");
  const count = withLog().filter(
    (rec) => rec.room === room && rec.status !== "Edited" && !hidden.includes(rec.id),
  ).length;
  if (count === 0) return ui.clear_slot("banner");
  const open = expanded.includes(room);
  const words = `${count} deleted message${count === 1 ? "" : "s"} ${open ? "shown" : "collapsed"}`;
  ui.set_slot(
    "banner",
    ui.tree([
      ui.row([
        ui.with_icon(ui.text(words), "trash"),
        ui.small(ui.secondary("banner.toggle", open ? "Hide" : "Show")),
        ui.small(ui.ghost("banner.logs", "Open logs")),
      ]),
    ]),
  );
}

/** What a menu row is about, when it names a message. */
function messageInfo(target: string) {
  {
    const said = seen[target];
    if (said != null)
      return {
        id: target,
        room: said.room,
        author: said.author,
        name: said.name,
        avatar: said.avatar,
      } satisfies Msg;
  }
  const at = find(target);
  if (at != null) {
    const rec = withLog()[at];
    return {
      id: target,
      room: rec.room,
      author: rec.author,
      name: rec.name,
      avatar: rec.avatar,
    } satisfies Msg;
  }
  const room = current;
  if (room == null) return;
  const reply = host.ask(
    "messages.get",
    {
      room,
      message: target,
    },
    "message",
  );
  if (!(reply != null && hasField(reply, "ok"))) return;
  const found = reply.ok;
  const message = success(found);
  if (!isMessage(message)) return;
  const said = Said.of(message);
  return {
    id: target,
    room: message.room,
    author: said.author,
    name: said.name,
    avatar: said.avatar,
  } satisfies Msg;
}

/** The name and icon a list shows for what a menu named. */
function namedFor(kind: string, id: string, who: Msg | undefined) {
  loadRooms();
  if (Object.keys(serverNames).length === 0) {
    askServers();
  }
  if (kind === "Server")
    return {
      id,
      name: serverLabel(id),
      icon: serverIcons[id] || undefined,
    };
  if (kind === "Channel") {
    const info = currentRooms[id];
    const [server] = room_parts(id) ?? ["", ""];
    let nextName;
    if (info != null && info.dm) {
      nextName = info.name;
    } else if (info != null) {
      const name = serverNames[server];
      if (name != null) {
        nextName = `#${info.name} · ${name}`;
      } else {
        nextName = `#${info.name}`;
      }
    } else {
      nextName = id;
    }
    return {
      id,
      name: nextName,
      icon: serverIcons[server] || undefined,
    };
  } else if (kind === "User")
    return {
      id,
      name: who?.name ?? "",
      icon: who?.avatar ?? "",
    };
}

/** Enhanced's Blacklist / Whitelist rows: the id goes on that list and off the other; on that list already, it comes off. */
function toggleList(white: boolean, kind: string, id: string, who: Msg | undefined) {
  if (id.length === 0) return;
  const named = namedFor(kind, id, who);
  const [targetScope, otherScope, targetPeople, otherPeople] = white
    ? [whiteScope, blackScope, whitePeople, blackPeople]
    : [blackScope, whiteScope, blackPeople, whitePeople];
  let listed;
  if (kind === "User") {
    listed = targetPeople.listed(id);
  } else if (kind === "Server") {
    listed = targetScope.scope.servers.some((entry) => entry.id === id);
  } else if (kind === "Channel") {
    listed = targetScope.scope.channels.some((entry) => entry.id === id);
  }
  let wasOther;
  if (kind === "User") {
    wasOther = otherPeople.listed(id);
  } else if (kind === "Server") {
    wasOther = otherScope.scope.servers.some((entry) => entry.id === id);
  } else if (kind === "Channel") {
    wasOther = otherScope.scope.channels.some((entry) => entry.id === id);
  }
  if (kind === "User") {
    if (listed) {
      targetPeople.remove(host, id);
    } else {
      otherPeople.remove(host, id);
      targetPeople.addFromMenu(host, id, named?.name ?? id);
    }
  } else if (kind === "Server" || kind === "Channel") {
    function pick(nextKind: string, scope: ScopePicker) {
      if (nextKind === "Server") return scope.scope.servers;
      return scope.scope.channels;
    }
    if (listed) {
      retain(pick(kind, targetScope), (entry) => entry.id !== id);
    } else {
      retain(pick(kind, otherScope), (entry) => entry.id !== id);
      pick(kind, targetScope).push(new Named(id, named?.name ?? id, named?.icon));
    }
    putStored(host, targetScope.withName(), targetScope.scope);
    putStored(host, otherScope.withName(), otherScope.scope);
  }
  const list = white ? "whitelist" : "blacklist";
  const opposite = white ? "blacklist" : "whitelist";
  let words;
  if (listed) {
    words = `Removed the ${(Kind.word(kind) ?? "").toLowerCase()} from the ${list}`;
  } else if (wasOther) {
    words = `Moved the ${(Kind.word(kind) ?? "").toLowerCase()} from the ${opposite} to the ${list}`;
  } else {
    words = `Put the ${(Kind.word(kind) ?? "").toLowerCase()} on the ${list}`;
  }
  ui.toast(words);
  drawPage();
}

function removeMessage(target: string, permanent: boolean) {
  const at = find(target);
  if (at == null) return ui.toast("Nothing was logged for that message");
  const deleted = withLog()[at].status !== "Edited";
  if (permanent || enabled("permanently_remove_log_by_default")) {
    removeWhere((rec) => rec.id === target);
    if (deleted) {
      if (!hidden.includes(target)) hidden.push(target);
    }
  } else if (deleted) {
    if (!hidden.includes(target)) hidden.push(target);
  } else {
    if (!cleared.includes(target)) cleared.push(target);
  }
  redecorate();
  banner();
  if (windowOpen) {
    drawLog();
  }
}

/** Enhanced's Delete message (hide from message loggers): the message is edited to the replacement words first, so a logger that kept the last version kept those, and then deleted. */
function hideFromLoggers(target: string) {
  const msg = messageInfo(target);
  if (msg == null) return ui.toast("Couldn't find that message");
  const replacement = host.string("hide_message_replacement");
  const nextReplacement = replacement.trim().length === 0 ? "redacted eh" : replacement;
  if (!hiding.includes(msg.id)) hiding.push(msg.id);
  const edited = host.ask(
    "messages.edit",
    {
      room: msg.room,
      message: msg.id,
      body: nextReplacement,
    },
    "hide.edit",
  );
  if (
    !!(
      edited != null &&
      (hasField(edited, "denied") || hasField(edited, "error") || edited === "unsupported")
    )
  ) {
    remove(hiding, msg.id);
    return ui.toast("Couldn't change the message, so it was left alone");
  }
  const deleted = host.ask(
    "messages.delete",
    {
      room: msg.room,
      message: msg.id,
    },
    "hide.delete",
  );
  if (
    !!(
      deleted != null &&
      (hasField(deleted, "denied") || hasField(deleted, "error") || deleted === "unsupported")
    )
  ) {
    remove(hiding, msg.id);
    ui.toast("Couldn't delete the message");
  }
}

function menu(action: string, target: string) {
  if (action === "open-logs") {
    openLog("");
  } else if (action === "history") {
    const versions = mapOptional(find(target), (at) => withLog()[at].edits.map((edit) => edit.body)) ?? [];
    const now = seen[target]?.body ?? mapOptional(find(target), (at) => withLog()[at].body);
    ui.dialog(viewHistory(versions, now));
  } else if (action === "m_remove_temp") {
    removeMessage(target, false);
  } else if (action === "m_remove_perm") {
    removeMessage(target, true);
  } else if (action === "m_hide") {
    hideFromLoggers(target);
  } else if (
    action === "m_open_channel" ||
    action === "m_open_user" ||
    action === "m_black_channel" ||
    action === "m_white_channel" ||
    action === "m_black_user" ||
    action === "m_white_user"
  ) {
    const msg = messageInfo(target);
    if (msg == null) return ui.toast("Couldn't find that message");
    if (action === "m_open_channel") {
      openLog(`channel:${msg.room}`);
    } else if (action === "m_open_user") {
      openLog(`user:${msg.author}`);
    } else if (action === "m_black_channel") {
      toggleList(false, "Channel", msg.room, msg);
    } else if (action === "m_white_channel") {
      toggleList(true, "Channel", msg.room, msg);
    } else if (action === "m_black_user") {
      toggleList(false, "User", msg.author, msg);
    } else {
      toggleList(true, "User", msg.author, msg);
    }
  } else if (action === "c_open") {
    openLog(`channel:${target}`);
  } else if (action === "c_black") {
    toggleList(false, "Channel", target, undefined);
  } else if (action === "c_white") {
    toggleList(true, "Channel", target, undefined);
  } else if (action === "c_clear") {
    askClear({
      variant: "Room",
      data: target,
    });
  } else if (action === "s_open") {
    openLog(`server:${server_id(target)}`);
  } else if (action === "s_black") {
    toggleList(false, "Server", server_id(target), undefined);
  } else if (action === "s_white") {
    toggleList(true, "Server", server_id(target), undefined);
  } else if (action === "u_open") {
    openLog(`user:${target}`);
  } else if (action === "u_black") {
    toggleList(false, "User", target, undefined);
  } else if (action === "u_white") {
    toggleList(true, "User", target, undefined);
  }
}

/** What a decoration says of a message that was edited: its earlier versions, as Inline Edits says. */
function editsDecoration(rec: Rec, now: string) {
  const mode = host.string("inline_edits");
  if (mode === "menu" || rec.edits.length === 0) return;
  const shown = Math.trunc(clamp(integerSetting(host, "max_edits"), 1, 50));
  const start = Math.max(0, rec.edits.length - shown);
  const readable = rec.edits.slice(start).map((edit) => plainWords(edit.body));
  const versions = readable;
  const times = rec.edits.map((edit) => edit.at);
  const nowWords = plainWords(now.length === 0 ? rec.body : now);
  const diffs = enabled("show_edit_diffs");
  const separated = diffs && enabled("separated_diffs");
  const lines = (nextVersions: string[]) => {
    const rows = [];
    for (const [index, body] of nextVersions.entries()) {
      const next = nextVersions[index + 1] ?? nowWords;
      if (diffs) {
        const parts = diff(body, next);
        if (separated) {
          rows.push(diffRow(parts, "Original"));
        } else {
          rows.push(diffRow(parts, "Both"));
        }
      } else {
        const line = ui.muted(`${body} (edited)`);
        const at = times[start + index];
        rows.push(ui.row([at != null ? ui.tip(line, `Edited ${localText(at, offsetMinutes)}`) : line]));
      }
    }
    return rows;
  };
  if (mode === "line") {
    const last = versions.at(-1);
    if (last == null) return;
    return Decoration.annotation(`Before the edit: ${last}`, "muted").intoAnswer();
  } else if (mode === "card") {
    const rows = [ui.row([ui.caption("Earlier versions")])];
    rows.push(...lines(versions));
    return Decoration.card(ui.tree(rows)).intoAnswer();
  } else {
    return Decoration.card(ui.tree(lines(versions))).intoAnswer();
  }
}

function decorate(request: DecorateRequest) {
  const id = request.message;
  if (hidden.includes(id))
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  const at = find(id);
  if (at == null) return;
  const rec = withLog()[at];
  if (rec.status !== "Edited" && enabled("collapse_deleted") && !expanded.includes(rec.room))
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  if (cleared.includes(id)) return;
  return editsDecoration(rec, request.body);
}

function handleTimer(tag: string) {
  if (tag === "save") {
    flush();
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    const selectedTag = asString(tag);
    if (selectedTag === "servers") {
      redraw = serversAnswered(answer) || redraw;
    } else if (selectedTag === "import.opened" || selectedTag === "import.read") {
      importReply(tag, answer);
    } else if (selectedTag.startsWith("export.saved.")) {
      if (hasField(answer, "ok")) {
        const done = answer.ok;
        if (getField(done, "saved") === true) {
          const count = trimStartMatches(selectedTag, "export.saved.");
          ui.toast(`Successfully exported ${count} logs`);
        }
      }
    } else {
      redraw =
        [
          whiteScope.handleResults(selectedTag, answer),
          blackScope.handleResults(selectedTag, answer),
          whitePeople.handleResults(selectedTag, answer),
          blackPeople.handleResults(selectedTag, answer),
        ].some(Boolean) || redraw;
    }
  }
  for (const key of answers.settings) {
    const selectedKey = asString(key);
    if (
      selectedKey === "delete_style" ||
      selectedKey === "strike_deleted" ||
      selectedKey === "fade_deleted" ||
      selectedKey === "deleted_tag"
    ) {
      applyLook();
    } else if (selectedKey === "collapse_deleted") {
      banner();
      redecorate();
    } else if (
      selectedKey === "inline_edits" ||
      selectedKey === "max_edits" ||
      selectedKey === "show_edit_diffs" ||
      selectedKey === "separated_diffs"
    ) {
      redecorate();
    } else if (
      (selectedKey === "sort_newest" ||
        selectedKey === "show_where_message_is_from" ||
        selectedKey === "messages_to_display_at_once") &&
      windowOpen
    ) {
      drawLog();
    } else if (
      selectedKey === "message_limit" ||
      selectedKey === "time_cleanup_minutes" ||
      selectedKey === "cache_limit"
    ) {
      lastCleanup = 0;
      trimAndSave(appNowMs());
    }
  }
  if (redraw) {
    drawPage();
  }
}

function handleEvent(event: Event) {
  if (!ensureLog()) return;
  if (event.kind === "message_create" || event.kind === "message_update") {
    const message = event.payload;
    if (!("author" in message) || !message.room.startsWith("discord:")) return;
    if (event.kind === "message_create") handleCreate(message);
    else handleUpdate(event, message);
  } else if (event.kind === "message_delete") {
    if (event.room?.startsWith("discord:")) {
      handleDelete(event);
    }
  } else if (event.kind === "room_selected") {
    const room = event.room ?? asString(getField(event.payload, "id"));
    if (room != null) {
      retain(opened, (known) => known !== room);
      opened.push(room);
      while (opened.length > OPENED) {
        opened.shift();
      }
      current = room;
      if (room.startsWith("discord:")) {
        const history = host.ask(
          "messages.history",
          {
            room,
            limit: 100,
          },
          "history",
        );
        if (hasField(history, "ok") && Array.isArray(history.ok)) {
          for (const message of history.ok)
            if (isMessage(message) && !Object.hasOwn(seen, message.id)) handleCreate(message);
        }
      }
      banner();
    }
  } else {
    if (event.kind === "server_join" && "server" in event.payload) {
      serverNames[event.payload.server] = event.payload.name;
    } else if (event.kind === "account_ready" && enabled("clear_logs_on_restart")) {
      clearAll();
      redecorate();
    }
  }
}

function handleInput(input: Input) {
  if (!ensureLog()) return ui.toast("Couldn't read the log just now. Try again in a moment.");
  if (input.kind === "dismissed" && input.slot === "dialog") {
    windowOpen = false;
    clearing = undefined;
  } else if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    menu(action, target);
  } else if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot === "settings.page") {
      pageInput(id, value);
    } else if (slot === "dialog") {
      windowInput(id, value);
    } else if (slot === "banner") {
      if (id === "banner.toggle") {
        const room = current;
        if (room != null) {
          if (!remove(expanded, room)) {
            if (!expanded.includes(room)) expanded.push(room);
          }
        }
        redecorate();
        banner();
      } else if (id === "banner.logs") {
        const filter = mapOptional(current, (room) => `channel:${room}`) ?? "";
        openLog(filter);
      }
    }
  }
}

export class Places {
  rooms: Record<string, RoomInfo> = Object.create(null);
  servers: Record<string, string> = Object.create(null);
  channel(room: string) {
    return this.rooms[room]?.name;
  }
  server(server: string) {
    return this.servers[server];
  }
}

export interface Msg {
  id: string;
  room: string;
  author: string;
  name: string;
  avatar: string;
}

export class Kind {
  static word(kind: string) {
    if (kind === "Server") return "Server";
    if (kind === "Channel") return "Channel";
    if (kind === "User") return "User";
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    currentLog = loadLog();
    whiteScope.load(host);
    blackScope.load(host);
    whitePeople.load(host);
    blackPeople.load(host);
    applyLook();
    clockOffset();
    askServers();
    drawPage();
    banner();
  },
  deactivate() {
    if (saveDue) {
      flush();
    }
  },
  command(command: Command) {
    ensureLog();
    openLog(asString(command.options.search) ?? "");
    return "none";
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
