import { ensureOwn } from "../../kit/collections";
import { civilFromDays, twoDigits } from "../../kit/calendar";
import {
  call,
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
  asArray,
  asString,
  asUnsigned,
  decodeBase64 as base64Decode,
  clamp,
  clone,
  compare,
  decimal,
  appendBytes as extendFromSlice,
  isObject,
  getField,
  hasField,
  hydrate,
  parseJsonBytes as jsonFromSlice,
  parseInteger,
  answerReason,
  restore,
  filterInPlace,
  splitLast as rsplitOnce,
  sortBy as sortByKey,
  splitOnce,
  stripPrefix,
  truncate,
  setField,
} from "../../kit/helpers";
import { Config, MOST_KEPT, type Named } from "./config";
import { Host, appNowMs, getStored, putStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { discordId, roomParts, serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const SEEN = 3000;
export const EDITED = 1000;
export const LISTS = [
  ["servers", "Guilds"],
  ["channels", "Channels"],
  ["dms", "DMs"],
  ["people", "Users"],
];
export const GONE = 2000;

/** Discord's raw text (`<@id>`, `<:name:id>`, `<t:..>`, which is what a live message holds) as the words a person reads; a mention reads as the name seen for that id, else `@user`. */
export function readable(text: string, names: Record<string, string>) {
  return text.replace(/<([^>]{0,64})>/g, (original, token: string) => {
    if (/^@&\d+$/.test(token)) return "@role";
    const user = /^@!?(\d+)$/.exec(token);
    if (user) return "@" + (names[user[1]] ?? "user");
    if (/^#\d+$/.test(token)) return "#channel";
    const emoji = /^a?:([^:]+):\d+$/.exec(token);
    if (emoji) return ":" + emoji[1] + ":";
    if (/^t:\d+(?::|$)/.test(token)) return "a time";
    return original;
  });
}
export function plainWords(text: string) {
  return readable(text, Object.create(null));
}

/** A server's best name: the one Yapfast gave in a `server_join`, or else its first channels', as "#general, #memes +3". */
export function serverLabel(rooms: Json[], server: string) {
  const names = rooms
    .filter((room) => getField(room, "server") === server)
    .map((room) => asString(getField(room, "name")))
    .filter((value) => value != null);
  const count = names.length;
  if (count === 0) return `Server ${server}`;
  if (count === 1 || count === 2) return `Server · ${names.map((name) => `#${name}`).join(", ")}`;
  const more = count;
  return `Server · #${names[0]}, #${names[1]} +${more - 2}`;
}

/** One line of the text export. */
export function line(entry: Entry) {
  const files = entry.said.files.length === 0 ? "" : ` with files ${JSON.stringify(entry.said.files)}`;
  const kind = entry.kind;
  if (kind === "edited")
    return `[${entry.when}] ${entry.said.name} in ${entry.said.room} edited: ${JSON.stringify(entry.said.body)} -> ${JSON.stringify(entry.now)}`;
  return `[${entry.when}] ${entry.said.name} in ${entry.said.room} deleted: ${JSON.stringify(entry.said.body)}${files}`;
}

/** Drops entries past `keep` and older than `minutes`, except the ones in `spare` (Preserve Current Channel's open conversation) from the latter. */
export function trim(log: Entry[], keep: number, minutes: number, now: number, spare: string | undefined) {
  if (minutes > 0 && now > 0) {
    const oldest = Math.max(0, now - Math.trunc(minutes) * 60_000);
    filterInPlace(log, (entry) => entry.when >= oldest || spare === entry.said.room);
  }
  const over = Math.max(0, log.length - Math.max(keep, 1));
  log.splice(0, over);
}

/** `YYYY-MM-DD HH:MM` in UTC for Unix milliseconds. */
export function whenText(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const [days, rest] = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [year, month, day] = civilFromDays(days);
  return `${String(year).padStart(4, "0")}-${twoDigits(month)}-${twoDigits(day)} ${twoDigits(Math.trunc(rest / 3600))}:${twoDigits(Math.trunc((rest % 3600) / 60))}`;
}
export const TABS = ["Deleted", "Edited", "Ghost Pinged"];

/** Whether `entry` belongs on `tab`. */
export function onTab(entry: Entry, tab: string) {
  if (tab === "Deleted") return entry.kind === "deleted";
  if (tab === "Edited") return entry.kind === "edited";
  return entry.kind === "deleted" && entry.ghost;
}

/** Whether `entry` says `filter` or is by that name. */
export function matches(entry: Entry, filter: string) {
  const nextFilter = filter.trim().toLowerCase();
  return (
    nextFilter.length === 0 ||
    entry.said.body.toLowerCase().includes(nextFilter) ||
    entry.said.name.toLowerCase().includes(nextFilter) ||
    entry.now.toLowerCase().includes(nextFilter)
  );
}

/** Rows and cells a tree's part counts for, as Yapfast caps them. */
export function nodes(value: Json): number {
  if (!value || typeof value !== "object") return 0;
  const own = Number("kind" in value || "cells" in value);
  return Object.values(value).reduce<number>((count, child) => count + nodes(child), own);
}

/** The log window, as MessageLoggerEnhanced's: the Deleted, Edited and Ghost Pinged tabs and Filter Messages over the messages, and Sort, Clear visible logs and Clear all logs under them. */
export function logTree(log: Entry[], view: LogView) {
  const rows: Row[] = [];
  let budget = 232;
  const panes = [];
  for (const tab of TABS) {
    const order = Array.from(log.entries()).filter(
      ([, entry]) => onTab(entry, tab) && matches(entry, view.filter),
    );
    if (view.newest) {
      order.reverse();
    }
    const sort = ui.small(ui.secondary("sort", view.newest ? "Sort Oldest First" : "Sort Newest First"));
    const pane = [ui.row([ui.fill(ui.input("filter", "Filter Messages", view.filter)), sort])];
    budget = Math.max(0, budget - 2);
    if (log.length === 0) {
      pane.push(ui.row([ui.emptyState("", "Empty eh", "")]));
    } else if (order.length === 0) {
      const others = TABS.filter((other) => other !== tab);
      pane.push(
        ui.row([ui.emptyState("", `No results in ${tab}.`, `Maybe try ${others[0]} or ${others[1]}`)]),
      );
    }
    let drawn = 0;
    for (const [index, entry] of order.slice(0, view.shown)) {
      const part = [];
      const avatar = view.avatars[entry.said.author] ?? "";
      const place = view.place(entry.said.room);
      part.push(ui.row([ui.listRow(avatar, entry.said.name, whenText(entry.when), true, [])]));
      part.push(ui.row([ui.text(plainWords(entry.said.body))]));
      if ((place?.length ?? 0) > 0) {
        const edited = !entry.ghost && entry.kind === "edited";
        const verb = entry.ghost ? "Ghost pinged in" : edited ? "Edited in" : "Deleted in";
        const words = verb + " " + place;
        part.push(ui.row([edited ? ui.muted(words) : ui.toned(ui.text(words), "danger")]));
      }
      if (entry.kind === "edited") {
        part.push(ui.row([ui.muted(`Now: ${plainWords(entry.now)}`)]));
      }
      for (const [number, name] of entry.said.files.entries()) {
        const key = entry.kept?.[number];
        part.push(
          ui.row([
            key != null
              ? ui.listRow("", name, "", false, [ui.ghost(`save.${index}.${number}`, "Save")])
              : ui.listRow("", name, "Not kept", false, []),
          ]),
        );
      }
      const cost = part.map(nodes).reduce((total, value) => total + value, 0);
      if (cost > budget) break;
      budget -= cost;
      pane.push(...part);
      drawn += 1;
    }
    if (drawn < order.length && budget >= 2) {
      budget -= 2;
      pane.push(ui.row([ui.small(ui.secondary("more", "Load more"))]));
    }
    panes.push({
      label: tab,
      rows: pane,
    });
  }
  rows.push(
    ui.row([
      {
        kind: "tabs",
        id: "tab",
        tabs: panes,
      },
    ]),
  );
  const visible = log.filter((entry) => matches(entry, view.filter)).length;
  rows.push(
    ui.endButtons([
      ui.enabled(ui.danger("clear.visible", "Clear visible logs"), visible > 0),
      ui.danger("clear.all", "Clear all logs"),
    ]),
  );
  return ui.tree(rows);
}
export class Said {
  room = "";
  author = "";
  name = "";
  body = "";
  at = 0;
  bot = false;
  webhook = false;
  files: string[] = [];

  /** Its files' `media` addresses, which `media.get` reads. */
  media: string[] = [];
  mentions_me = false;

  /** Sent by this account (a delete event of a message Yapfast didn't hold carries no `own`). */
  own = false;

  /** The author's avatar, for the log's rows. */
  avatar = "";
  static of(message: MessageView) {
    return Object.assign(new Said(), {
      room: message.room,
      author: message.author.id,
      name: message.author.display_name ?? message.author.name,
      body: message.body,
      at: message.at,
      bot: message.author.bot,
      webhook: message.webhook,
      files: (message.attachments ?? []).map((file) => file.name),
      media: (message.attachments ?? []).map((file) => file.media),
      mentions_me: message.mentions_me,
      own: message.author.own,
      avatar: message.author.avatar ?? "",
    });
  }
}
export interface Gone {
  id: string;
  room: string;
  cleared: boolean;
}
type SavedMessage = Pick<Said, "room" | "author" | "name" | "body" | "at" | "bot" | "files"> & {
  webhook?: boolean;
};

function savedMessage({ room, author, name, body, at, bot, files, webhook }: SavedMessage): SavedMessage {
  return { room, author, name, body, at, bot: bot ?? false, files: files ?? [], ...(webhook && { webhook }) };
}

type Entry = {
  kind: "deleted" | "edited";
  message: string;
  when: number;
  said: SavedMessage;
  now: string;
  kept: (string | null | undefined)[];
  ghost?: boolean;
};

function parseEntry(value: unknown, importing: boolean): Entry | undefined {
  if (!isObject(value)) return;
  const { kind, message, when, said, now = "", ghost = false, kept = [] } = value;
  if (
    (kind !== "deleted" && kind !== "edited") ||
    typeof message !== "string" ||
    !Number.isSafeInteger(when) ||
    when < 0 ||
    !isObject(said) ||
    typeof now !== "string" ||
    typeof ghost !== "boolean" ||
    !Array.isArray(kept) ||
    !kept.every((key) => key === null || typeof key === "string")
  )
    return;
  const { room, author, name, body, at, files = [], bot = false, webhook = false } = said;
  if (
    ![room, author, name, body].every((field) => typeof field === "string") ||
    !Number.isSafeInteger(at) ||
    at < 0 ||
    typeof bot !== "boolean" ||
    typeof webhook !== "boolean" ||
    !Array.isArray(files) ||
    !files.every((file) => typeof file === "string")
  )
    return;
  // Imported attachments never grant access to keys in local storage.
  return {
    kind,
    message,
    when,
    said: savedMessage({ room, author, name, body, at, bot, webhook, files }),
    now,
    kept: importing ? [] : kept,
    ...(ghost && { ghost }),
  };
}

// Keep one validated log. Drawing a row must never copy or scan the whole log.
let currentLog: Entry[] | undefined;
const deleted = new Map<string, string>();
function indexLog(log: Entry[]) {
  currentLog = log;
  deleted.clear();
  for (const entry of log) if (entry.kind === "deleted") deleted.set(entry.message, entry.said.name);
}
function readLog(): Entry[] {
  if (currentLog) return currentLog;
  const reply = call("storage.get", { key: "log" });
  const stored = reply !== "unsupported" && "ok" in reply ? reply.ok : undefined;
  const log: Entry[] = [];
  if (Array.isArray(stored))
    for (const value of stored) {
      const entry = parseEntry(value, false);
      if (entry) log.push(entry);
    }
  indexLog(log);
  return log;
}
function saveLog(log: Entry[]) {
  indexLog(log);
  post("storage.set", { key: "log", value: log as Json });
}

export class LogView {
  filter = "";
  newest = false;
  shown = 0;
  avatars: Record<string, string> = Object.create(null);
  place!: (room: string) => string;
}
const host = new Host();
let currentConfig: Config | undefined;

/** The deleted rows Yapfast keeps, as stored under `gone`. */
let currentGone: Map<string, Gone> | undefined;

/** Each edited message's earlier versions, read once: every row on screen asks. */
let currentEdits: Record<string, string[]> | undefined;
const seen: Record<string, Said> = Object.create(null);
const currentOrder: string[] = [];

/** People seen, for the people picker. */
const currentNames: Record<string, string> = Object.create(null);

/** People's avatars, from their messages. */
const avatars: Record<string, string> = Object.create(null);

/** Servers' names, from `server_join` and `servers.list`. */
const serverNames: Record<string, string> = Object.create(null);

/** Servers' icons, from `servers.list`. */
const serverIcons: Record<string, string> = Object.create(null);

/** Whether `servers.list` was asked. */
let serversAsked = false;

/** Whether each room is age-restricted, as asked. */
const currentNsfw: Record<string, boolean> = Object.create(null);

/** Deleted rows the person opened up, when deleted rows are collapsed. */
const opened: string[] = [];

/** The picker's current choice in each list, by its label. */
const choosing: Record<string, string> = Object.create(null);

/** Each list's candidates, label to entry, as last drawn. */

type Choice = {
  id: string;
  name: string;
  icon: string;
};
type Candidate = [string, Choice];
let currentCandidates: Record<string, Candidate[]> = Object.create(null);

/** The log window's Filter Messages. */
let currentFilter = "";

/** How many of each tab's messages the log window shows. */
let currentShown = 0;

/** Which Clear the open "Clear logs" alert asks about. */
let confirming: string | undefined = undefined;

/** Muted servers, and muted channels by their own id, as `servers.list` last said (Ignore Muted Guilds / Channels). */
let mutedServers: string[] = [];
let mutedChannels: string[] = [];

/** People you blocked, as `people.blocked` said (Ignore Blocked Users). */
let blocked: string[] = [];

/** An Import logs file being read: its body and the bytes so far. */
let currentReading: [number, number[]] | undefined = undefined;
function withConfig(): Config {
  if (currentConfig == null) {
    const config: Config = restore(new Config(), getStored(host, "config"));
    if (config.migrate()) {
      putStored(host, "config", config);
    }
    currentConfig = config;
  }
  return currentConfig;
}
function change(edit: (config: Config) => void) {
  const config = withConfig();
  edit(config);
  if (config.collapse) readLog();
  putStored(host, "config", config);
  currentConfig = config;
}
function ignored(said: Said, own: boolean) {
  const config = withConfig();
  const [server, channel] = roomParts(said.room) ?? ["", said.room];
  const wanted =
    config.scope.wanted(said.room, said.author) ||
    // Enhanced's Always Log Current Channel: the open conversation is
    // logged though the allowlist doesn't name it.
    (config.scope.allow && config.current && selected() === said.room);
  return (
    (own && config.own) ||
    (said.bot && config.bots) ||
    (said.webhook && config.webhooks) ||
    (config.blocked && blocked.includes(said.author)) ||
    (config.muted_servers && mutedServers.includes(server)) ||
    (config.muted_channels && mutedChannels.includes(channel)) ||
    !wanted ||
    (config.nsfw && isNsfw(said.room))
  );
}

/** Asks who you blocked, for Ignore Blocked Users. */
function askBlocked() {
  if (!withConfig().blocked) return;
  const answer = host.ask("people.blocked", {}, "blocked");
  if (answer) blockedAnswered(answer);
}

/** The conversation on screen, when Yapfast says it at once. */
function selected() {
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply == null) return;
  if (hasField(reply, "ok")) {
    const room = reply.ok;
    return asString(getField(room, "id"));
  } else {
    return;
  }
}
function isNsfw(room: string) {
  const known = currentNsfw[room];
  if (known != null) return known;
  const answer = host.ask(
    "rooms.get",
    {
      room,
    },
    "room",
  );
  const nsfw = hasField(answer, "ok") && getField(answer.ok, "nsfw") === true;
  currentNsfw[room] = nsfw;
  return nsfw;
}
function remember(id: string, said: Said) {
  if (said.author.length !== 0 && said.name.length !== 0) {
    currentNames[said.author] = said.name;
  }
  if (said.author.length !== 0 && said.avatar.startsWith("https://")) {
    avatars[said.author] = said.avatar;
  }
  if (setField(seen, id, said) == null) {
    currentOrder.push(id);
    while (currentOrder.length > SEEN) {
      const old = currentOrder.shift();
      if (old != null) {
        delete seen[old];
      }
    }
  }
}
function withLog(entry: Entry) {
  const config = withConfig();
  if (!config.save) return;
  const log = readLog();
  log.push(entry);
  trimAndPut(log);
}

/** The log cut to the Message Limit and the Time Based Cleanup, stored. */
function trimAndPut(log: Entry[]) {
  const config = withConfig();
  const spare = config.preserve_current && config.minutes > 0 ? selected() : undefined;
  trim(log, config.most(), config.minutes, appNowMs(), spare);
  saveLog(log);
}

/** Keeps a deleted message's files, each up to the size set, the oldest going first past the total. */
function keepFiles(message: string, said: Said) {
  const config = withConfig();
  if (!config.attachments || !config.save)
    return Array.from(
      {
        length: said.files.length,
      },
      () => undefined,
    );
  const index: [string, number][] = getStored(host, "files") ?? [];
  const kept = [];
  for (const [number, name] of said.files.entries()) {
    if (number >= said.media.length) break;
    const media = said.media[number];
    if (!config.keepsFile(name)) {
      kept.push(undefined);
      continue;
    }
    const answer = host.ask(
      "media.get",
      {
        url: media,
      },
      "media",
    );
    if (!(answer != null && hasField(answer, "ok"))) {
      kept.push(undefined);
      continue;
    }
    const file = answer.ok;
    const bytes = asUnsigned(getField(file, "bytes")) ?? MAX;
    if (bytes > Math.trunc(config.file_kb) * 1024 || asString(getField(file, "bytes_base64")) == null) {
      kept.push(undefined);
      continue;
    }
    const key = `file:${message}:${number}`;
    putStored(host, key, {
      name,
      bytes_base64: getField(file, "bytes_base64"),
    });
    index.push([key, bytes]);
    kept.push(key);
  }
  const total = Math.trunc(config.files_total_kb) * 1024;
  let storedBytes = index.reduce((sum, [, bytes]) => sum + bytes, 0);
  while (storedBytes > total && index.length) {
    const [old, bytes] = index[0];
    index.shift();
    storedBytes -= bytes;
    removeStored(host, old);
  }
  putStored(host, "files", index);
  return kept;
}
function withEdits() {
  return (currentEdits ??= (getStored(host, "edits") ?? Object.create(null)) as Record<string, string[]>);
}
function saveEdits(edits: Record<string, string[]>) {
  currentEdits = edits;
  post("storage.set", { key: "edits", value: edits });
}
function getVersions(message: string): string[] {
  return clone(getField(withEdits(), message)) ?? [];
}

/** Tells Yapfast how kept deleted messages look; a build without the call answers `unsupported`, and the look applies once it has it. */
function applyLook() {
  const look = clone(withConfig().look);
  post("messages.retain_style", {
    red_text: look.red_text,
    red_ground: look.red_ground,
    strike: look.strike,
    faded: look.faded,
    tag: look.tag,
  });
}

/** Where a logged message was, as MessageLoggerEnhanced's "Show Where Message Is From": its channel and server, or that it was a DM. */
function placeOf(room: string) {
  const parts = roomParts(room);
  if (parts == null) return "";
  const server = parts[0];
  if (server === "@me") return "DM";
  const channel = currentCandidates["channels"]?.find(([, entry]) => entry.id === room)?.[0];
  const serverName = serverNames[server];
  const nextEntry = [channel, serverName] as const;
  if (nextEntry[0] != null && nextEntry[1] != null) {
    const [nextChannel, nextServer] = nextEntry;
    return `${nextChannel} (${nextServer})`;
  } else if (nextEntry[0] != null && nextEntry[1] == null) {
    const nextChannel = nextEntry[0];
    return nextChannel;
  } else if (nextEntry[0] == null && nextEntry[1] != null) {
    const nextServer = nextEntry[1];
    return nextServer;
  } else if (nextEntry[0] == null && nextEntry[1] == null) return "";
}
function openLog(search: string) {
  currentFilter = search;
  currentShown = pageSize();
  drawLog();
}

/** Enhanced's Messages To Display At Once In Logs: what a tab shows first and Load more adds (the window's tree cap cuts it shorter). */
function pageSize() {
  return clamp(Math.trunc(withConfig().page_size), 1, 1000);
}
function drawLog() {
  const log = readLog();
  const newest = currentConfig == null || currentConfig.newest_first;
  const whereFrom = currentConfig?.where_from ?? false;
  const place = (room: string) => {
    if (whereFrom) return placeOf(room);
    return "";
  };
  const view = Object.assign(new LogView(), {
    filter: currentFilter,
    newest,
    shown: currentShown,
    avatars,
    place,
  });
  ui.dialog(logTree(log, view));
}

/** MessageLoggerEnhanced's "Clear logs" alert, before anything is cleared. */
function confirmClear(what: string) {
  const log = readLog();
  let body;
  if (what === "visible") {
    body = `Are you sure you want to clear ${log.filter((entry) => matches(entry, currentFilter)).length} logs`;
  } else if (what === "all") {
    body = "Are you sure you want to clear all the logs";
  } else {
    body = "Are you sure you want to clear all logs?";
  }
  confirming = what;
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Clear logs")]),
      ui.row([ui.text(plainWords(body))]),
      ui.dialogButtons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
    ]),
  );
}

/** The alert's Clear: the logs it named go, and the window it came from shows again. */
function clearConfirmed() {
  const what = confirming;
  confirming = undefined;
  if (what == null) return;
  const selectedWhat = what;
  if (selectedWhat === "visible") {
    const filter = currentFilter;
    forget(
      (entry: Entry) => matches(entry, filter),
      (item: unknown) => false,
    );
    drawLog();
  } else if (selectedWhat === "all") {
    clearAll();
    drawLog();
  } else {
    clearAll();
    ui.clearSlot("dialog");
    ui.toast("Cleared Logs");
  }
}
function withGone() {
  if (!currentGone) {
    const rows: Gone[] = getStored(host, "gone") ?? [];
    currentGone = new Map(rows.map((row) => [row.id, row]));
  }
  return currentGone;
}
function saveGone(gone: Map<string, Gone>) {
  while (gone.size > GONE) gone.delete(gone.keys().next().value!);
  putStored(host, "gone", [...gone.values()]);
}
function noteGone(id: string, room: string) {
  const gone = withGone();
  if (gone.has(id)) return;
  gone.set(id, { id, room, cleared: false });
  saveGone(gone);
}
function forget(drop: (entry: Entry) => boolean, hide: (gone: Gone) => boolean) {
  const log = readLog();
  const removed: Entry[] = [],
    kept: Entry[] = [];
  for (const entry of log) (drop(entry) ? removed : kept).push(entry);
  const touched = new Set(removed.map((entry) => entry.message));
  if (removed.length !== 0) {
    saveLog(kept);
    const edits = withEdits();
    const files = getStored(host, "files") ?? [];
    for (const item of removed) {
      delete edits[item.message];
      for (const key of item.kept ?? []) {
        if (key == null) continue;
        removeStored(host, key);
        filterInPlace(files, ([name]) => name !== key);
      }
    }
    saveEdits(edits);
    putStored(host, "files", files);
  }
  let changed = false;
  const gone = withGone();
  for (const item of removed) {
    if (item.kind !== "deleted" || gone.get(item.message)?.cleared) continue;
    gone.set(item.message, { id: item.message, room: item.said.room, cleared: true });
    changed = true;
  }
  for (const g of gone.values()) {
    if (g.cleared) continue;
    if (hide(g)) {
      g.cleared = true;
      touched.add(g.id);
      changed = true;
    }
  }
  if (changed) {
    saveGone(gone);
    redecorate();
  }
  return touched.size;
}

/** Message Logger's "Clear message history" on one message. */
function clearMessage(message: string) {
  const hadEdits = (getVersions(message)?.length ?? 0) > 0;
  const touched = forget(
    (entry: Entry) => entry.message === message,
    (g: Gone) => g.id === message,
  );
  if (touched === 0 && hadEdits) {
    const edits = withEdits();
    delete edits[message];
    saveEdits(edits);
  }
  redecorate();
  ui.toast(
    touched > 0 || hadEdits ? "Cleared this message's history" : "Nothing was logged for this message",
  );
}

/** Message Logger's "Clear message log" on a conversation's menu. */
function clearRoom(room: string) {
  const touched = forget(
    (entry: Entry) => entry.said.room === room,
    (g: Gone) => g.room === room,
  );
  ui.toast(`Cleared the message log: ${touched} message${touched === 1 ? "" : "s"}`);
}
function clearAll() {
  forget(
    (item: unknown) => true,
    (item: unknown) => true,
  );
  currentLog = [];
  deleted.clear();
  removeStored(host, "log");
  removeStored(host, "edits");
  currentEdits = Object.create(null);
}
function exportLogs() {
  const log = readLog();
  const jsonWanted = currentConfig != null && currentConfig.export === "json";
  const [name, text] = jsonWanted
    ? ["message-log.json", JSON.stringify(log, null, 2) ?? ""]
    : ["message-log.txt", log.map(line).join("\n")];
  post("files.save", {
    name,
    text,
  });
}

/** Adds `entry` to a list, or takes it away. */
function scopeEdit(list: string, entry: Named, add: boolean) {
  change((config) => {
    const items = config.scope.editableList(list);
    if (items != null) {
      filterInPlace(items, (item) => item.id !== entry.id);
      if (add) {
        items.push(entry);
      }
    }
  });
}

/** A context menu's "Log or stop logging this": the target goes on its list, or comes off it, and the toast says which way it went. (The older "Don't log this" / "Log this" actions still work.) */
function menuScope(action: string, target: string): void {
  let toggled;
  if (action === "toggle-server") {
    toggled = ["servers", "server"];
  } else if (action === "toggle-channel") {
    toggled = ["channels", "channel"];
  } else if (action === "toggle-dm") {
    toggled = ["dms", "dm"];
  } else if (action === "toggle-person") {
    toggled = ["people", "person"];
  } else {
    toggled = undefined;
  }
  const nextTarget = action.endsWith("server") ? serverId(target) : target;
  const nextEntry = toggled;
  if (nextEntry != null) {
    const [list, kind] = nextEntry;
    const scope = withConfig().scope;
    const listed = scope.list(list).some((entry: { id: string }) => entry.id === nextTarget);
    const loggedNow = listed === scope.allow;
    const nextAction = `${loggedNow ? "skip" : "log"}-${kind}`;
    return menuScope(nextAction, nextTarget);
  }
  const result =
    action === "skip-server"
      ? ([false, "servers"] as const)
      : action === "log-server"
        ? ([true, "servers"] as const)
        : action === "skip-channel"
          ? ([false, "channels"] as const)
          : action === "log-channel"
            ? ([true, "channels"] as const)
            : action === "skip-dm"
              ? ([false, "dms"] as const)
              : action === "log-dm"
                ? ([true, "dms"] as const)
                : action === "skip-person"
                  ? ([false, "people"] as const)
                  : action === "log-person"
                    ? ([true, "people"] as const)
                    : undefined;
  if (!result) return;
  const [logIt, list] = result;
  const allow = withConfig().scope.allow;
  const add = logIt === allow;
  const name = nameOf(list, nextTarget);
  let icon;
  if (list === "people") {
    icon = avatars[nextTarget] ?? "";
  } else if (list === "servers") {
    icon = serverIcons[nextTarget] ?? "";
  } else {
    icon = "";
  }
  scopeEdit(
    list,
    {
      id: nextTarget,
      name,
      ...(icon
        ? {
            icon,
          }
        : {}),
    },
    add,
  );
  ui.toast(logIt ? `Logging ${name} from now on` : `Left ${name} out of the log`);
  drawPage();
}
function nameOf(list: string, id: string) {
  if (list === "people") {
    {
      const name = currentNames[id];
      if (name != null) return name;
    }
    const reply = host.ask(
      "people.get",
      {
        person: id,
      },
      "person",
    );
    if (reply != null && hasField(reply, "ok") && reply.ok != null) {
      const person = reply.ok;
      return asString(getField(person, "display_name")) ?? asString(getField(person, "name")) ?? id;
    } else {
      return `User ${id}`;
    }
  } else if (list === "servers") {
    const rooms = withRooms();
    return serverNames[id] ?? serverLabel(rooms, id);
  } else {
    const reply = host.ask(
      "rooms.get",
      {
        room: id,
      },
      "room",
    );
    if (reply != null && hasField(reply, "ok") && reply.ok != null) {
      const room = reply.ok;
      const name = asString(getField(room, "name")) ?? id;
      if (list === "channels") return `#${name}`;
      return name;
    } else {
      return id;
    }
  }
}
function withRooms() {
  const reply = host.ask(
    "rooms.list",
    {
      limit: 400,
    },
    "rooms",
  );
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const rooms = reply.ok;
    return rooms;
  } else {
    return [];
  }
}

/** What each list's picker offers: the servers and channels of the sidebar, its DMs and groups, and the people this plugin has seen. */
function refreshCandidates() {
  if (!serversAsked) {
    serversAsked = true;
    const answer = host.ask("servers.list", {}, "servers");
    if (answer != null) {
      serversAnswered(answer);
    }
  }
  const rooms = withRooms();
  const servers: Candidate[] = [];
  const channels: Candidate[] = [];
  const dms: Candidate[] = [];
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const id = asString(room?.id) ?? "";
    const name = asString(room?.name) ?? "";
    if (room?.dm === true) {
      dms.push([
        name,
        {
          id,
          name,
          icon: "",
        },
      ]);
    } else {
      const selectedServer = asString(room?.server);
      if (selectedServer != null) {
        const server = selectedServer;
        const icon = serverIcons[server] ?? "";
        if (!servers.some(([, entry]) => entry.id === server)) {
          const label = serverNames[server] ?? serverLabel(rooms, server);
          servers.push([
            label,
            {
              id: server,
              name: label,
              icon: icon,
            },
          ]);
        }
        const label = `#${name}`;
        channels.push([
          label,
          {
            id,
            name: label,
            icon,
          },
        ]);
      }
    }
  }
  const people: Candidate[] = Object.entries(currentNames).map(([id, name]) => [
    name,
    {
      id,
      name,
      icon: avatars[id] ?? "",
    },
  ]);
  people.sort((a, b) => compare(a[0].toLowerCase(), b[0].toLowerCase()));
  for (const list of [servers, channels, dms, people]) {
    truncate(list, 64);
  }
  currentCandidates = {
    servers,
    channels,
    dms,
    people,
  };
}

/** `servers.list`'s answer: each server's name and icon. */
function serversAnswered(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return false;
  const servers = answer.ok;
  mutedServers = [];
  mutedChannels = [];
  for (const server of servers) {
    if (!server || typeof server !== "object" || Array.isArray(server)) continue;
    const entry = [asString(server?.id), asString(server?.name)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [id, name] = entry;
      serverNames[id] = name;
      const matchedIcon = asString(server?.icon);
      const iconUrl = matchedIcon != null && matchedIcon.startsWith("https://") ? matchedIcon : undefined;
      if (iconUrl != null) {
        const icon = iconUrl;
        serverIcons[id] = icon;
      }
      if (server?.muted === true) {
        if (!mutedServers.includes(id)) mutedServers.push(id);
      }
      for (const channel of (asArray(server?.muted_channels) ?? [])
        .map(asString)
        .filter((value) => value != null)) {
        if (!mutedChannels.includes(channel)) mutedChannels.push(channel);
      }
    }
  }
  return true;
}

/** `people.blocked`'s answer: who Ignore Blocked Users leaves out. */
function blockedAnswered(answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
  const people = answer.ok;
  blocked = [
    ...new Set(
      people
        .map((person) => asString(getField(person, "id")))
        .filter((value) => value != null)
        .map((id) => discordId(id) ?? id),
    ),
  ];
}

/** Enhanced's Import logs: a file this plugin's Export logs wrote as JSON, its entries added to the log (ones already there are skipped). */
function importReply(tag: string, answer: Answer) {
  let nextEntry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    nextEntry = value;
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
  if (!nextEntry || typeof nextEntry !== "object" || Array.isArray(nextEntry)) return;
  if (tag === "import.opened") {
    const rawBody = asUnsigned(nextEntry?.body);
    const match = rawBody != null && nextEntry?.opened === true ? rawBody : undefined;
    if (match == null) return;
    const body = match;
    currentReading = [body, []];
    return readMore();
  }
  const pendingRead = currentReading;
  currentReading = undefined;
  if (pendingRead == null) return;
  const [body, bytes] = pendingRead;
  const data_base64 = asString(nextEntry?.data_base64);
  const piece = (data_base64 == null ? undefined : base64Decode(data_base64)) ?? [];
  extendFromSlice(bytes, piece);
  if (nextEntry?.eof !== true && (piece?.length ?? 0) > 0) {
    currentReading = [body, bytes];
    return readMore();
  }
  post("http.release", {
    body,
  });
  const found = jsonFromSlice(bytes);
  const invalid = () => ui.toast("Couldn't import the logs: the file isn't a JSON log Export logs wrote");
  if (!Array.isArray(found)) return invalid();
  const imported: Entry[] = [];
  for (const value of found) {
    const entry = parseEntry(value, true);
    if (!entry) return invalid();
    imported.push(entry);
  }
  const log = readLog();
  const before = log.length;
  const key = (entry: Entry) => JSON.stringify([entry.kind, entry.message, entry.when]);
  const seen = new Set(log.map(key));
  for (const entry of imported) {
    const id = key(entry);
    if (seen.has(id)) continue;
    seen.add(id);
    log.push(entry);
  }
  const added = log.length - before;
  sortByKey(log, (entry) => entry.when);
  trimAndPut(log);
  ui.toast(`Imported ${added} logs`);
}
function readMore() {
  const reading = currentReading;
  if (reading == null) return;
  const [body, bytes] = reading;
  const payload = {
    body,
    offset: bytes.length,
    length: 512 * 1024,
  };
  const answer = host.ask("http.read", payload, "import.read");
  if (answer != null) {
    importReply("import.read", answer);
  }
}

/** The picture a listed entry shows: what it was picked with, or what is known of it now. */
function iconOf(list: string, entry: Named) {
  if (entry.icon) return entry.icon;
  if (list === "servers") return serverIcons[entry.id] ?? "";
  if (list === "people") return avatars[entry.id] ?? "";
  if (list === "channels") {
    const server = roomParts(entry.id)?.[0];
    return server == null ? "" : (serverIcons[server] ?? "");
  }
  return "";
}
function drawPage() {
  refreshCandidates();
  const config = withConfig();
  const number = (id: string, value: number, min: number, max: number, step: number) => ({
    kind: "number" as const,
    id,
    text: "",
    value: String(value),
    min,
    max,
    step,
  });
  const toggleRow = (id: string, label: string, on: boolean, description: string) =>
    ui.row([ui.switch_(id, label, description, on)]);
  const style = config.look.red_ground && !config.look.red_text ? "Red overlay" : "Red text";
  const edits = ["Inline", "A line under it", "A card", "Only in the menu"];
  let editsShown;
  const showEdits = config.show_edits;
  if (showEdits === "inline") {
    editsShown = edits[0];
  } else if (showEdits === "card") {
    editsShown = edits[2];
  } else if (showEdits === "menu") {
    editsShown = edits[3];
  } else {
    editsShown = edits[1];
  }
  const rows = [
    ui.row([ui.caption("Deleted and edited")]),
    ui.row([
      ui.setting(
        "Delete Style",
        "The style of deleted messages",
        ui.dropdown("delete_style", "", ["Red text", "Red overlay"], style),
      ),
    ]),
    toggleRow("deletes", "Log Deletes", config.deletes, "Whether to log deleted messages"),
    toggleRow(
      "collapse",
      "Collapse Deleted",
      config.collapse,
      "Whether to collapse deleted messages, similar to blocked messages",
    ),
    toggleRow("edits", "Log Edits", config.edits, "Whether to log edited messages"),
    toggleRow(
      "attachments",
      "Log Deleted Attachments",
      config.attachments,
      "Whether to log deleted attachments",
    ),
    ui.row([
      ui.setting(
        "Inline Edits",
        "Whether to display edit history as part of message content, and how",
        ui.dropdown("show_edits", "", edits, editsShown),
      ),
    ]),
    toggleRow("bots", "Ignore Bots", config.bots, "Whether to ignore messages by bots"),
    toggleRow("own", "Ignore Self", config.own, "Whether to ignore messages by yourself"),
    ui.row([
      ui.enabled(
        ui.switch_(
          "own_edits",
          "Ignore Self Edits",
          "Whether to ignore edits by yourself",
          config.own_edits || config.own,
        ),
        !config.own,
      ),
    ]),
  ];
  rows.push(ui.row([ui.caption("What is logged")]));
  rows.push(
    ...[
      toggleRow("webhooks", "Ignore Webhooks", config.webhooks, "Whether to ignore messages by webhooks"),
      toggleRow(
        "blocked",
        "Ignore Blocked Users",
        config.blocked,
        "Whether to ignore messages by people you blocked",
      ),
      toggleRow(
        "muted_servers",
        "Ignore Muted Guilds",
        config.muted_servers,
        "Messages in muted guilds will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      toggleRow(
        "muted_channels",
        "Ignore Muted Channels",
        config.muted_channels,
        "Messages in muted channels will not be logged. Whitelisted users/channels in muted guilds will still be logged.",
      ),
      toggleRow(
        "nsfw",
        "Ignore NSFW Channels",
        config.nsfw,
        "Whether to ignore messages in age-restricted channels",
      ),
    ],
  );
  const modes = ["Everything except what's listed", "Only what's listed"];
  rows.push(ui.row([ui.setting("Log", "", ui.segmented("mode", modes, modes[Number(config.scope.allow)]))]));
  rows.push(
    ui.row([
      ui.muted("Right-click a server, channel, conversation or person for Don't log this or Log this."),
    ]),
  );
  if (config.scope.allow) {
    rows.push(
      toggleRow("always_dms", "Always Log Direct Messages", config.scope.always_dms, "Always log DMs"),
    );
    rows.push(
      toggleRow(
        "current",
        "Always Log Current Channel",
        config.current,
        "Always log current selected channel.",
      ),
    );
  }
  let unpicked = false;
  for (const [list, title] of LISTS) {
    const entries = config.scope.list(list);
    const offered = currentCandidates[list] != null && (currentCandidates[list]?.length ?? 0) > 0;
    if (!entries?.length && !offered) {
      unpicked = true;
      continue;
    }
    const nextTitle = config.scope.allow ? `Whitelisted ${title}` : `Ignore ${title}`;
    const caption = !entries?.length ? nextTitle : `${nextTitle} · ${entries.length}`;
    rows.push(ui.row([ui.caption(caption)]));
    for (const [index, entry] of entries.entries()) {
      const icon = iconOf(list, entry);
      rows.push(
        ui.row([
          ui.listRow(icon, entry.name, "", list !== "servers" && list !== "channels", [
            ui.ghost(`remove.${list}.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const options = currentCandidates[list]?.map(([label, entry]) => [label, entry.icon]) ?? [];
    if (!options?.length) {
      rows.push(ui.row([ui.muted("Nothing more to add.")]));
    } else {
      const chosen = choosing[list] ?? options[0][0];
      rows.push(
        ui.row([
          ui.settingWith("", "", [
            ui.pickerWithIcons(`pick.${list}`, "", options, chosen),
            ui.small(ui.secondary(`add.${list}`, "Add")),
          ]),
        ]),
      );
    }
  }
  if (unpicked) {
    rows.push(
      ui.row([
        ui.emptyState(
          "inbox",
          "Nothing to pick yet",
          "Servers and channels show up here once they load, and people once they write while Message Logger runs. Or right-click one.",
        ),
      ]),
    );
  }
  rows.push(
    ...ui.group("Saved logs", [
      toggleRow("save", "Save Messages", config.save, "Whether to save the deleted and edited messages."),
      ui.row([
        ui.setting(
          "Message Limit",
          "Maximum number of messages to save. Older messages are deleted when the limit is reached. 0 means there is no limit",
          number("keep", config.keep, 0, MOST_KEPT, 10),
        ),
      ]),
      ui.row([
        ui.setting(
          "Time Based Cleanup Minutes",
          "Automatically remove logged messages older than this many minutes. Set to 0 to disable time-based cleanup.",
          number("minutes", config.minutes, 0, 5_256_000, 60),
        ),
      ]),
      ui.row([
        ui.enabled(
          ui.switch_(
            "preserve_current",
            "Preserve Current Channel",
            "When enabled, messages in your currently selected channel are not affected by time-based cleanup.",
            config.preserve_current,
          ),
          config.minutes > 0,
        ),
      ]),
      toggleRow(
        "clear_on_start",
        "Clear Logs On Restart",
        config.clear_on_start,
        "Clear logs when Yapfast restarts.",
      ),
      ui.row([
        ui.setting(
          "Attachment Size Limit In Kilobytes",
          "Maximum size of an attachment in kilobytes to save. Attachments larger than this size will not be saved.",
          number("file_kb", config.file_kb, 16, 700, 16),
        ),
      ]),
      ui.row([
        ui.setting(
          "Attachment Storage Limit In Kilobytes",
          "All saved attachments together. The oldest go first past this.",
          number("files_total_kb", config.files_total_kb, 256, 15360, 256),
        ),
      ]),
      ui.row([
        ui.setting(
          "Attachment File Extensions",
          "Comma separated list of file extensions to save. Attachments with file extensions not in this list will not be saved. Empty saves every kind.",
          ui.input("extensions", "png,jpg,gif", config.extensions),
        ),
      ]),
      toggleRow("newest_first", "Sort Newest", config.newest_first, "Sort logs by newest."),
      toggleRow(
        "where_from",
        "Show Where Message Is From",
        config.where_from,
        "Show message channel/author name and server name",
      ),
      ui.row([
        ui.setting(
          "Messages To Display At Once In Logs",
          "Number of messages to display at once in logs & number of messages to load when loading more messages in logs.",
          number("page_size", config.page_size, 1, 1000, 5),
        ),
      ]),
      ui.row([
        ui.setting(
          "Export Format",
          "The file Export logs writes. Import logs reads a JSON one.",
          ui.segmented("export_as", ["Text", "JSON"], config.export === "json" ? "JSON" : "Text"),
        ),
      ]),
    ]),
  );
  rows.push(
    ...ui.group("Deleted look", [
      toggleRow(
        "strike",
        "Strikethrough Deleted",
        config.look.strike,
        "Draw deleted messages struck through",
      ),
      toggleRow("faded", "Fade Deleted", config.look.faded, "Draw deleted messages faded"),
      toggleRow("tag", "Deleted Tag", config.look.tag, "Mark deleted messages with a deleted tag"),
      ui.row([
        ui.setting(
          "Edits Shown",
          "How many earlier versions an edited message shows",
          number("max_edits", config.max_edits, 1, 50, 1),
        ),
      ]),
    ]),
  );
  rows.push(
    ...ui.group("Notifications", [
      toggleRow(
        "ghost_pings",
        "Ghost Ping Notifications",
        config.ghost_pings,
        "Notify you when a message that mentioned you is deleted",
      ),
      toggleRow(
        "toast_deletes",
        "Toast On Delete",
        config.toast_deletes,
        "Show a toast for each deleted message",
      ),
      toggleRow("toast_edits", "Toast On Edit", config.toast_edits, "Show a toast for each edited message"),
    ]),
  );
  rows.push(
    ui.endButtons([
      ui.secondary("export", "Export logs"),
      ui.secondary("import", "Import logs"),
      ui.secondary("clear", "Clear logs"),
      ui.primary("open", "Open logs"),
    ]),
  );
  ui.setSlot("settings.page", ui.tree(rows));
}
function pageInput(id: string, value: string): void {
  const radios: [string, string[]][] = [
    ["show_edits", ["Inline", "A line under it", "A card", "Only in the menu"]],
    ["export_as", ["Text", "JSON"]],
  ];
  const parts = rsplitOnce(id, ".");
  if (parts) {
    const [name, index] = parts;
    const position = parseInteger(index);
    const choices = radios.find(([key]) => key === name)?.[1];
    const choice = position == null ? undefined : choices?.[position];
    if (choice != null) return pageInput(name, choice);
  }
  const on = value === "true";
  const matchedValue3 = decimal(value.trim());
  const number = matchedValue3 == null ? undefined : Math.trunc(Math.max(Math.round(matchedValue3), 0.0));
  if (id === "deletes") {
    change((c) => (c.deletes = on));
  } else if (id === "edits") {
    change((c) => (c.edits = on));
  } else if (id === "bots") {
    change((c) => (c.bots = on));
  } else if (id === "own") {
    change((c) => (c.own = on));
  } else if (id === "#opened") {
    serversAsked = false;
    askBlocked();
  } else if (id === "own_edits") {
    change((c) => (c.own_edits = on));
  } else if (id === "save") {
    change((c) => (c.save = on));
  } else if (id === "webhooks") {
    change((c) => (c.webhooks = on));
  } else if (id === "blocked") {
    change((c) => (c.blocked = on));
    askBlocked();
  } else if (id === "muted_servers") {
    change((c) => (c.muted_servers = on));
  } else if (id === "muted_channels") {
    change((c) => (c.muted_channels = on));
  } else if (id === "current") {
    change((c) => (c.current = on));
  } else if (id === "preserve_current") {
    change((c) => (c.preserve_current = on));
  } else if (id === "clear_on_start") {
    change((c) => (c.clear_on_start = on));
  } else if (id === "toast_edits") {
    change((c) => (c.toast_edits = on));
  } else if (id === "where_from") {
    change((c) => (c.where_from = on));
  } else if (id === "extensions") {
    const typed = [...value].slice(0, 400).join("");
    change((c) => (c.extensions = typed));
    return;
  } else if (id === "nsfw") {
    change((c) => (c.nsfw = on));
  } else if (id === "ghost_pings") {
    change((c) => (c.ghost_pings = on));
  } else if (id === "toast_deletes") {
    change((c) => (c.toast_deletes = on));
  } else if (id === "collapse") {
    change((c) => (c.collapse = on));
    redecorate();
  } else if (id === "always_dms") {
    change((c) => (c.scope.always_dms = on));
  } else if (id === "attachments") {
    change((c) => (c.attachments = on));
  } else if (id === "newest_first") {
    change((c) => (c.newest_first = on));
  } else if (id === "red_text" || id === "red_ground" || id === "strike" || id === "faded" || id === "tag") {
    change((c) => {
      if (id === "red_text") return (c.look.red_text = on);
      if (id === "red_ground") return (c.look.red_ground = on);
      if (id === "strike") return (c.look.strike = on);
      if (id === "faded") return (c.look.faded = on);
      return (c.look.tag = on);
    });
    applyLook();
  } else if (id === "mode") {
    change((c) => (c.scope.allow = value.startsWith("Only")));
  } else if (id === "delete_style") {
    const overlay = value === "Red overlay";
    change((c) => {
      c.look.red_text = !overlay;
      c.look.red_ground = overlay;
    });
    applyLook();
  } else if (id === "mode.block") {
    change((c) => (c.scope.allow = false));
  } else if (id === "mode.allow") {
    change((c) => (c.scope.allow = true));
  } else if (id === "show_edits") {
    let mode;
    if (value === "Inline") {
      mode = "inline";
    } else if (value === "A card") {
      mode = "card";
    } else if (value === "Only in the menu") {
      mode = "menu";
    } else {
      mode = "line";
    }
    change((c) => (c.show_edits = mode));
    redecorate();
  } else if (id === "export_as") {
    change((c) => (c.export = value === "JSON" ? "json" : "text"));
  } else if (
    id === "max_edits" ||
    id === "file_kb" ||
    id === "files_total_kb" ||
    id === "keep" ||
    id === "minutes" ||
    id === "page_size"
  ) {
    if (number == null) return;
    change((c) => {
      if (id === "max_edits") return (c.max_edits = clamp(number, 1, 50));
      if (id === "file_kb") return (c.file_kb = clamp(number, 16, 700));
      if (id === "files_total_kb") return (c.files_total_kb = clamp(number, 256, 15360));
      if (id === "keep") return (c.keep = Math.min(number, MOST_KEPT));
      if (id === "page_size") return (c.page_size = clamp(number, 1, 1000));
      return (c.minutes = Math.min(number, 5_256_000));
    });
  } else if (id === "import") {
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
    return;
  } else if (id === "open") {
    openLog("");
    return;
  } else if (id === "export") {
    exportLogs();
    return;
  } else if (id === "clear") {
    confirmClear("page");
    return;
  } else {
    {
      const list = stripPrefix(id, "pick.");
      if (list != null) {
        choosing[list] = value;
        return;
      }
    }
    {
      const list = stripPrefix(id, "add.");
      if (list != null) {
        const candidates = currentCandidates[list];
        if (candidates == null) return;
        const label = choosing[list] ?? candidates?.[0]?.[0];
        const match = candidates.find(([l]) => l === label);
        if (match != null) {
          const entry = match[1];
          scopeEdit(list, entry, true);
        }
      } else {
        const rest = stripPrefix(id, "remove.");
        if (rest != null) {
          const selectedParts = splitOnce(rest, ".");
          if (selectedParts == null) return;
          const [list, index] = selectedParts;
          const parsedIndex = parseInteger(index);
          if (parsedIndex == null) return;
          change((c) => {
            const items = c.scope.editableList(list);
            if (items != null) {
              if (parsedIndex < items.length) {
                items.splice(parsedIndex, 1);
              }
            }
          });
        } else {
          return;
        }
      }
    }
  }
  drawPage();
}
function decorate(request: DecorateRequest) {
  if (withGone().get(request.message)?.cleared)
    return {
      hide: true,
    };
  const config = withConfig();
  if (config.collapse && !opened.includes(request.message)) {
    const name = deleted.get(request.message);
    if (name != null) {
      const tree = ui.tree([
        ui.row([ui.muted(`A deleted message from ${name}`), ui.link("show-deleted", "Show")]),
      ]);
      return {
        hide: true,
        tree,
      };
    }
  }
  if (config.show_edits === "menu") return;
  const versions = getVersions(request.message);
  const shown = versions
    .slice()
    .reverse()
    .slice(0, Math.trunc(Math.max(config.max_edits, 1)));
  const last = shown[0];
  if (last == null) return;
  const showEdits = config.show_edits;
  if (showEdits === "card") {
    const rows = [
      ui.row([ui.caption("Earlier versions")]),
      ...shown.map((body) => ui.row([ui.text(plainWords(body))])),
    ];
    return Decoration.card(ui.tree(rows)).toAnswer();
  } else if (showEdits === "inline") {
    const chain = shown
      .slice()
      .reverse()
      .map((body) => `${plainWords(body)} (edited)`);
    return Decoration.annotation(chain.join("\n"), "muted").toAnswer();
  } else {
    return Decoration.annotation(`Before the edit: ${plainWords(last)}`, "muted").toAnswer();
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    const selectedTag = tag;
    if (selectedTag === "servers") {
      redraw = serversAnswered(answer) || redraw;
    } else if (selectedTag === "blocked") {
      blockedAnswered(answer);
    } else if (selectedTag === "import.opened" || selectedTag === "import.read") {
      importReply(tag, answer);
    }
  }
  if (redraw) {
    drawPage();
  }
}
function handleEvent(event: Event) {
  const { own } = event;
  if (event.kind === "server_join" && "server" in event.payload)
    serverNames[event.payload.server] = event.payload.name;
  if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      const said = Said.of(message);
      remember(message.id, said);
    }
  } else if (event.kind === "message_update") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message == null) return;
    const before = clone(seen[message.id]);
    if (before == null) {
      remember(message.id, Said.of(message));
      return;
    }
    if (
      !message.edited ||
      before.body === message.body ||
      !withConfig().edits ||
      (own && withConfig().own_edits) ||
      ignored(before, own)
    )
      return;
    if (withConfig().toast_edits) {
      ui.toast(`${before.name} edited: ${ui.clip(readable(message.body, currentNames), 120)}`);
    }
    const edits = withEdits();
    ensureOwn(edits, message.id, (): string[] => []).push(before.body);
    while (Object.keys(edits).length > EDITED) {
      const first = Object.keys(edits)[0];
      if (first != null) {
        delete edits[first];
      }
    }
    saveEdits(edits);
    withLog({
      kind: "edited",
      message: message.id,
      said: savedMessage(before),
      now: message.body,
      when: event.at,
      kept: [],
    });
    seen[message.id] = Object.assign(before, {
      body: message.body,
    });
  } else if (event.kind === "message_delete") {
    if (!("id" in event.payload)) return;
    const { id, message } = event.payload;
    const room = event.room ?? "";
    noteGone(id, room);
    const said = message ? Said.of(message) : seen[id];
    if (said == null) return;
    const nextOwn = own || said.own;
    const config = withConfig();
    if (config.ghost_pings && said.mentions_me && !nextOwn) {
      post("notify.send", {
        text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${ui.clip(readable(said.body, currentNames), 200)}`,
      });
    }
    if (!config.deletes || ignored(said, nextOwn)) return;
    if (config.toast_deletes) {
      ui.toast(`${said.name} deleted: ${ui.clip(readable(said.body, currentNames), 120)}`);
    }
    const kept = keepFiles(id, said);
    const ghost = said.mentions_me && !nextOwn;
    withLog({
      kind: "deleted",
      message: id,
      said: savedMessage(said),
      now: "",
      when: event.at,
      kept,
      ...(ghost && { ghost }),
    });
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    if (withConfig().clear_on_start) {
      clearAll();
    }
    if (withConfig().collapse) readLog();
    // A row has 16 ms, too little to read these on the first one.
    withGone();
    withEdits();
    applyLook();
    askBlocked();
    drawPage();
  },
  command(command: Command) {
    if (command.name === "logger-clear") {
      clearAll();
      return {
        notice: {
          text: "Cleared the message log",
        },
      };
    }
    withConfig();
    openLog(asString(command.options.search) ?? "");
    return "none";
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
function handleInput(input: Input) {
  if (input.kind === "dismissed" && input.slot === "dialog") {
    confirming = undefined;
  } else if (input.kind === "menu" && input.action === "history") {
    const target = input.target;
    const versions = getVersions(target);
    const now = seen[target];
    if (now != null) {
      versions.push(now.body);
    }
    const last = versions.length;
    const first = Math.max(0, last - 8);
    const panes = Array.from(versions.entries())
      .slice(first)
      .map(([index, body]) => {
        const label = index + 1 === last && Object.hasOwn(seen, target) ? "Current" : `Version ${index + 1}`;
        return {
          label,
          rows: [ui.row([ui.text(plainWords(body))])],
        };
      });
    const rows = [ui.row([ui.title("Message edit history")])];
    if (panes.length < 2) {
      rows.push(ui.row([ui.muted("No earlier versions of this message were logged.")]));
      rows.push(...versions.map((body) => ui.row([ui.text(plainWords(body))])));
    } else {
      rows.push(
        ui.row([
          {
            kind: "tabs",
            id: "versions",
            tabs: panes,
          },
        ]),
      );
    }
    ui.dialog(ui.tree(rows));
  } else if (input.kind === "menu" && input.action === "clear-history") {
    const target = input.target;
    clearMessage(target);
  } else if (input.kind === "menu" && input.action === "clear-log") {
    const target = input.target;
    clearRoom(target);
  } else if (input.kind === "menu" && input.action === "open-logs") {
    withConfig();
    openLog("");
  } else if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    menuScope(action, target);
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    pageInput(id, value);
  } else if (input.kind === "widget" && input.slot === "message" && input.id === "show-deleted") {
    const subject = input.subject;
    if (!opened.includes(subject)) opened.push(subject);
    redecorate();
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const value = input.value;
    if (id === "export") return exportLogs();
    if (id === "filter") {
      currentFilter = value;
      return drawLog();
    } else if (id === "more") {
      currentShown += pageSize();
      return drawLog();
    } else if (id === "sort") {
      change((c) => (c.newest_first = !c.newest_first));
      return drawLog();
    } else if (id === "clear.visible") {
      return confirmClear("visible");
    } else if (id === "clear.all") {
      return confirmClear("all");
    } else if (id === "clear.confirm") {
      return clearConfirmed();
    } else if (id === "clear.cancel") {
      const fromPage = confirming === "page";
      confirming = undefined;
      if (fromPage) {
        ui.clearSlot("dialog");
      } else {
        drawLog();
      }
      return;
    }
    const rest = stripPrefix(id, "save.");
    if (rest != null) {
      const log = readLog();
      const parts = rest.split(".");
      const nextEntry = [parseInteger(parts[0] ?? ""), parseInteger(parts[1] ?? "")] as const;
      if (!(nextEntry[0] != null && nextEntry[1] != null)) return;
      const [index, number] = nextEntry;
      const rawIndex = log[index];
      const key = clone(rawIndex == null ? undefined : getField(rawIndex.kept, number));
      if (key == null) return;
      const file = getStored(host, key);
      if (file != null) {
        post("files.save", {
          name: file?.name,
          bytes_base64: file?.bytes_base64,
        });
      }
    }
  }
}
