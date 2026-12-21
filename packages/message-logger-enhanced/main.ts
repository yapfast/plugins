import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Json,
  type MessageView,
  type Reply,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { diff, row as diffRow } from "./diff";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { FileRef, Rec, Said, Status, fromEquicord, line as modelLine, plainWords, toEquicord } from "./model";
import * as peopleLib from "../../kit/people";
import { Muted, shouldIgnore } from "./rules";
import * as scopeLib from "../../kit/scope";
import { Splitter } from "./split";
import { is_dm, room_parts, server_id } from "../../kit/text";
import { localText } from "./time";
import * as uiLib from "../../kit/ui";
import * as viewLib from "./view";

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
  let parts = [];
  let body = "";
  let count = 0;
  for (const rec of h.items(log)) {
    const item = h.to_string(toEquicord(rec));
    const size = byteLength(item);
    if (count > 0 && bytes + size + 6 > SAVE_BYTES) {
      bytes = wrapper;
      parts = h.append(parts, [closeFile(body), count]);
      body = h.clear(body);
      count = 0;
    }
    bytes += size + (count ? 6 : 4);
    body += count === 0 ? "    " : ",\n    ";
    body += item;
    count += 1;
  }
  parts = h.append(parts, [closeFile(body), count]);
  return parts;
}

export function closeFile(records: string) {
  return `{\n  \"messages\": [\n${records}\n  ]\n}`;
}

/** What a record remembers, as a message seen. */
export function saidOfRec(rec: Rec) {
  return {
    room: h.clone(rec.room),
    author: h.clone(rec.author),
    name: h.clone(rec.name),
    username: h.clone(rec.username),
    avatar: h.clone(rec.avatar),
    body: h.clone(rec.body),
    at: rec.at,
    bot: rec.bot,
    webhook: rec.webhook,
    own: false,
    mentions_me: rec.mentions_me,
    files: h.clone(rec.files),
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
  found: any[] = [];
  skipped = 0;
}

export class Logger {
  host = new Host();

  /** The log, oldest first, read in `activate` (`undefined` while it could not be read). */
  log: Rec[] | undefined = undefined;

  /** What each stored piece of the log held when it was last written. */
  written: string[] = [];

  /** A write is waiting for its timer. */
  save_due = false;
  seen: Record<string, any> = Object.create(null);
  order: string[] = [];
  rooms: Record<string, RoomInfo> = Object.create(null);
  server_names: Record<string, string> = Object.create(null);
  server_icons: Record<string, string> = Object.create(null);
  muted = new Muted();
  muted_at = 0;
  current: string | undefined = undefined;
  opened: string[] = [];

  /** People seen writing, offered to the people pickers. */
  people_seen: Record<string, [string, string]> = Object.create(null);
  fed: string[] = [];
  white_scope = scopeLib.Picker.defaults();
  black_scope = scopeLib.Picker.defaults();
  white_people = peopleLib.Picker.defaults();
  black_people = peopleLib.Picker.defaults();
  tab = "Deleted";
  filter = "";
  offset = 0;
  selected: string | undefined = undefined;
  drawn: string[] = [];
  window_open = false;
  clearing: any = undefined;
  exporting = false;

  /** Rows left out of view for good or until a restart, by message id. */
  hidden: string[] = [];

  /** Messages whose edit lines were cleared for now. */
  cleared: string[] = [];

  /** Conversations whose deleted messages were opened up (Collapse Deleted). */
  expanded: string[] = [];

  /** Messages this plugin edited and deleted itself (Hide From Message Loggers). */
  hiding: string[] = [];

  /** The offset east of UTC, in minutes, the window's times use. */
  offset_minutes = 0;
  last_cleanup = 0;
  reading: Reading | undefined = undefined;

  static defaults() {
    const scopeLabels = Object.assign(new scopeLib.Labels(), {
      mode: "",
      except: "",
      only: "",
      servers: "Servers",
      channels: "Channels and DMs",
      empty_except: "None yet.",
      empty_only: "None yet.",
    });
    const peopleLabels = () =>
      Object.assign(peopleLib.Labels.defaults(), {
        mode: "",
        list: "Users",
        add: "Add a user",
        search: "Search for a user",
        empty_except: "None yet.",
        empty_only: "None yet.",
      });
    return Object.assign(new Logger(), {
      host: new Host(),
      log: undefined,
      written: [],
      save_due: false,
      seen: Object.create(null),
      order: [],
      rooms: Object.create(null),
      server_names: Object.create(null),
      server_icons: Object.create(null),
      muted: new Muted(),
      muted_at: 0,
      current: undefined,
      opened: [],
      people_seen: Object.create(null),
      fed: [],
      white_scope: scopeLib.Picker.named("white_scope").withLabels(h.clone(scopeLabels)).withFixed(true),
      black_scope: scopeLib.Picker.named("black_scope").withLabels(scopeLabels).withFixed(false),
      white_people: peopleLib.Picker.named("white_people").withLabels(peopleLabels()).withFixed(true),
      black_people: peopleLib.Picker.named("black_people").withLabels(peopleLabels()).withFixed(false),
      tab: "Deleted",
      filter: "",
      offset: 0,
      selected: undefined,
      drawn: [],
      window_open: false,
      clearing: undefined,
      exporting: false,
      hidden: [],
      cleared: [],
      expanded: [],
      hiding: [],
      offset_minutes: 0,
      last_cleanup: 0,
      reading: undefined,
    });
  }

  on(key: string) {
    return this.host.boolean(key);
  }

  withLog() {
    return this.log ?? [];
  }

  logMut() {
    return (this.log ??= []);
  }

  find(id: string) {
    return h.position(h.iter(this.withLog()), (rec) => h.equal(rec.id, id));
  }

  /** Reads the log from its stored pieces. `undefined` when a piece that should be there could not be read, so what is stored is never written over. */
  loadLog() {
    try {
      const count = getStored(this.host, "logs.n") ?? 0;
      let log = [];
      this.written = h.clear(this.written);
      for (const index of h.items(h.range(0, count))) {
        const piece = h.requireValue(getStored(this.host, `logs.${index}`));
        this.written = h.append(this.written, h.json_to_string(piece) ?? "");
        log = h.extended(
          log,
          piece.map((r: Rec) =>
            h.hydrate(new Rec(), {
              ...r,
              status:
                {
                  DELETED: "Deleted",
                  GHOST_PINGED: "Ghost",
                  EDITED: "Edited",
                }[r.status] ?? r.status,
              files: (r.files ?? []).map((f: FileRef) => h.hydrate(new FileRef(), f)),
            }),
          ),
        );
      }
      return log;
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Reads the log if it has not been read yet. Whether it is there. */
  ensureLog() {
    if (this.log == null) {
      this.log = this.loadLog();
    }
    return this.log != null;
  }

  /** Writes the log soon: now while it is small, in a moment once a burst of deletions could make it a write each. */
  markDirty() {
    const weight = h.sum(
      h.map(
        h.iter(this.withLog()),
        (rec) =>
          h.len(rec.body) +
          h.len(rec.name) +
          h.sum(h.map(h.iter(rec.edits), (edit) => h.len(edit.body) + 40)) +
          160,
      ),
    );
    if (weight <= WRITE_AT_ONCE) return this.flush();
    if (!this.save_due) {
      this.save_due = true;
      h.timers_after(800, "save");
    }
  }

  /** Writes the log, cut to what the store holds, in pieces: only the ones that changed. */
  flush() {
    this.save_due = false;
    const nextLog = this.log;
    if (nextLog == null) return;
    const sizes = nextLog.map((rec) => h.map_or(h.json_to_string(rec), 0, (text) => byteLength(text) + 1));
    let dropped = [];
    while (h.sum(h.iter(sizes)) > LOG_BYTES && nextLog.length > 1) {
      const cut = Math.max(Math.trunc(nextLog.length / 10), 1);
      dropped = h.extended(dropped, h.drain(nextLog, h.range(0, cut)));
      h.drain(sizes, h.range(0, cut));
    }
    const log4 = h.clone(nextLog);
    for (const item of h.items(dropped)) {
      const rec = item;
      this.forgetFiles(rec);
    }
    let pieces = [];
    let [start, weight] = [0, 0];
    for (const item of h.items(h.enumerate(h.iter(sizes)))) {
      const [at, size] = item;
      if (weight > 0 && weight + size + 1 > SHARD_BYTES) {
        pieces.push([start, at]);
        [start, weight] = [at, 0];
      }
      weight += size;
    }
    if (start < h.len(log4)) {
      pieces.push([start, h.len(log4)]);
    }
    for (const item of h.items(h.enumerate(h.iter(pieces)))) {
      const index = item[0];
      const from = item[1][0];
      const to = item[1][1];
      const text = h.json_to_string(log4.slice(from, to)) ?? "";
      if (!h.equal(h.get(this.written, index), text)) {
        putStored(this.host, `logs.${index}`, h.clone(log4.slice(from, to)));
        if (index < this.written.length) {
          this.written[index] = text;
        } else {
          this.written = h.append(this.written, text);
        }
      }
    }
    for (const item of h.items(h.range(pieces.length, this.written.length))) {
      const index = item;
      removeStored(this.host, `logs.${index}`);
    }
    h.truncate(this.written, pieces.length);
    putStored(this.host, "logs.n", h.integer(pieces.length));
  }

  /** How many records the log keeps: Message Limit, 0 being as many as fit. */
  most() {
    const limit = Math.trunc(Math.max(integerSetting(this.host, "message_limit"), 0));
    if (limit === 0) return MOST_KEPT;
    return Math.min(limit, MOST_KEPT);
  }

  /** Puts `rec` in the log (replacing its older record), keeping it by date. */
  upsert(rec: Rec) {
    const log = this.logMut();
    const positionResult = h.position(h.iter(log), (old) => h.equal(old.id, rec.id));
    if (positionResult != null) {
      const at = positionResult;
      log[at] = rec;
    } else {
      const at = h.partition_point(log, (old: Rec) => old.at <= rec.at);
      h.insert(log, at, rec);
    }
  }

  /** Time Based Cleanup and Message Limit, then the write. */
  trimAndSave(now: number) {
    const minutes = Math.trunc(Math.max(integerSetting(this.host, "time_cleanup_minutes"), 0));
    if (minutes > 0 && now > 0 && h.saturating_sub(now, this.last_cleanup) > 60_000) {
      this.last_cleanup = now;
      const cutoff = h.saturating_sub(now, minutes * 60_000);
      const preserve = this.on("preserve_current_channel") ? h.clone(this.current) : undefined;
      let gone: string[] = [];
      h.retain(this.logMut(), (rec) => {
        const old = rec.server() != null && rec.at < cutoff && !h.equal(preserve, h.as_str(rec.room));
        if (old) {
          gone = h.append(gone, h.clone(rec));
        }
        return !old;
      });
      for (const item of h.items(gone)) {
        const rec = item;
        this.forgetFiles(rec);
      }
    }
    const most = this.most();
    const over = h.saturating_sub(this.withLog().length, most);
    if (over > 0) {
      const gone = h.collect(h.drain(this.logMut(), h.range(0, over)));
      for (const item of h.items(gone)) {
        const rec = item;
        this.forgetFiles(rec);
      }
    }
    this.markDirty();
  }

  /** Lets go of the pictures kept for `rec`. */
  forgetFiles(rec: Rec) {
    const keys = h.collect(h.filter_map(h.iter(rec.files), (file) => h.clone(file.kept)));
    if (keys.length === 0) return;
    const index = getStored(this.host, "files") ?? [];
    for (const item of h.items(keys)) {
      const key = item;
      removeStored(this.host, key);
    }
    h.retain(index, (item) => {
      const key = item[0];
      return !h.contains(keys, key);
    });
    putStored(this.host, "files", index);
  }

  rules() {
    const ids = (scope: scopeLib.Picker, people: peopleLib.Picker) => ({
      servers: scope.scope.servers.map((named) => h.clone(named.id)),
      channels: scope.scope.channels.map((named) => h.clone(named.id)),
      people: people.people.people.map((person) => h.clone(person.id)),
    });
    return {
      log_deletes: this.on("log_deletes"),
      log_edits: this.on("log_edits"),
      ignore_bots: this.on("ignore_bots"),
      ignore_webhooks: this.on("ignore_webhooks"),
      ignore_self: this.on("ignore_self"),
      ignore_self_edits: this.on("ignore_self_edits"),
      ignore_muted_servers: this.on("ignore_muted_guilds"),
      ignore_muted_channels: this.on("ignore_muted_channels"),
      always_dms: this.on("always_log_dms"),
      always_current: this.on("always_log_current_channel"),
      cache_from_servers: this.on("cache_messages_from_servers"),
      white: ids(this.white_scope, this.white_people),
      black: ids(this.black_scope, this.black_people),
    };
  }

  /** Whether the rules leave `subject` out of the log. */
  ignored(subject: any, now: number) {
    if (
      (this.on("ignore_muted_guilds") || this.on("ignore_muted_channels")) &&
      h.saturating_sub(now, this.muted_at) > 300_000
    ) {
      this.muted_at = Math.max(now, 1);
      this.askServers();
    }
    const rules = this.rules();
    const world = {
      current: this.current,
    };
    return shouldIgnore(rules, world, this.muted, subject);
  }

  /** `servers.list`'s answer: names, icons and what is muted. */
  serversAnswered(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    this.muted = new Muted();
    for (const server of h.items(servers)) {
      const asStrResult = h.as_str(server?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const nextAsStrResult = h.as_str(server?.name);
      if (nextAsStrResult != null) {
        const name = nextAsStrResult;
        h.insert(this.server_names, id, name);
      }
      const filterResult = h.filter(h.as_str(server?.icon), (icon) => h.starts_with(icon, "https://"));
      if (filterResult != null) {
        const icon = filterResult;
        h.insert(this.server_icons, id, icon);
      }
      if (server?.muted === true) {
        h.insert(this.muted.servers, id);
      }
      for (const channel of h.items(h.filter_map(h.iter(h.as_array(server?.muted_channels)), h.as_str))) {
        h.insert(this.muted.channels, channel);
      }
    }
    return true;
  }

  /** Asks for the servers: their answer comes with a later batch (it is one of the account's own calls), or at once where Yapfast has it. */
  askServers() {
    const answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.serversAnswered(answer);
    }
  }

  /** A server's best name: its own, else one of its channels'. */
  serverLabel(id: string) {
    {
      const name = h.get(this.server_names, id);
      if (name != null) return h.clone(name);
    }
    let channels = [];
    for (const item of h.items(this.rooms)) {
      const [room, info] = item;
      if (
        h.is_some_and(room_parts(room), (nextItem) => {
          const server = nextItem[0];
          return server === id;
        })
      ) {
        channels.push(info);
      }
    }
    h.sort_by(channels, (a, b) => h.cmp(a.name, b.name));
    const firstResult = h.first(channels);
    if (firstResult != null) {
      const first = firstResult;
      return `Server with #${first.name}`;
    } else return `Server ${id}`;
  }

  /** The rooms the sidebar lists, by id, for the names the window shows. */
  loadRooms() {
    try {
      const askResult = this.host.ask(
        "rooms.list",
        {
          limit: 400,
        },
        "rooms",
      );
      if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
        const rooms = askResult.ok;
        this.rooms = h.dictionary(
          h.filter_map(h.iter(rooms), (room) => {
            try {
              return [
                h.requireValue(h.as_str(h.get(room, "id"))),
                Object.assign(new RoomInfo(), {
                  name: h.as_str(h.get(room, "name")) ?? "",
                  dm: h.get(room, "dm") === true,
                }),
              ];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  roomLabel(room: string) {
    const getResult = h.get(this.rooms, room);
    if (getResult != null && getResult.dm) {
      const info = getResult;
      return `${info.name}'s DMs`;
    } else if (getResult != null) {
      const info = getResult;
      return h.clone(info.name);
    } else return "";
  }

  /** Where a message was, as Enhanced's Show Where Message Is From says it. */
  placeOf(rec: Rec) {
    const getResult = h.get(this.rooms, rec.room);
    if (getResult == null)
      return (
        h.map(
          h.and_then(rec.server(), (server) => h.get(this.server_names, server)),
          (server) => `From ${server}`,
        ) ?? ""
      );
    const info = getResult;
    if (info.dm) return `From ${info.name}'s DMs`;
    const andThenResult = h.and_then(rec.server(), (server) => h.get(this.server_names, server));
    if (andThenResult != null) {
      const server = andThenResult;
      return `From #${info.name} in ${server}`;
    } else return `From #${info.name}`;
  }

  clockOffset() {
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
  }

  remember(id: string, said: Said) {
    if (
      !h.is_empty(said.author) &&
      !h.is_empty(said.name) &&
      (h.len(this.people_seen) < 500 || h.contains_key(this.people_seen, said.author))
    ) {
      h.insert(this.people_seen, h.clone(said.author), [h.clone(said.name), h.clone(said.avatar)]);
    }
    let nextLimit;
    const limit = Math.trunc(Math.max(integerSetting(this.host, "cache_limit"), 0));
    if (limit === 0) {
      nextLimit = SEEN_MAX;
    } else {
      nextLimit = Math.min(limit, SEEN_MAX);
    }
    if (h.insert(this.seen, id, said) == null) {
      h.push_back(this.order, id);
    }
    while (this.order.length > nextLimit) {
      const old = h.pop_front(this.order);
      if (old != null) {
        h.remove(this.seen, old);
      }
    }
  }

  /** Whether a message is remembered, and whether by Enhanced's own cache (a DM, a whitelisted id, or the setting) rather than because its conversation is one Yapfast has open. */
  cacheClass(said: Said) {
    const entry = room_parts(said.room) ?? ["", ""];
    const server = entry[0];
    const nextServer = server === "@me" ? "" : server;
    const on = (
      list: {
        id: string;
      }[],
      id: string,
    ) => id.length !== 0 && list.some((named) => named.id === id);
    const whitelisted =
      this.white_people.listed(said.author) ||
      on(this.white_scope.scope.channels, said.room) ||
      on(this.white_scope.scope.servers, nextServer);
    if (is_dm(said.room) || this.on("cache_messages_from_servers") || whitelisted) return true;
    if (h.equal(this.current, h.as_str(said.room)) || h.contains(this.opened, said.room)) return false;
  }

  handleCreate(message: MessageView) {
    const said = Said.of(message);
    const strict = this.cacheClass(said);
    if (strict != null) {
      said.strict = strict;
      this.remember(h.clone(message.id), said);
    }
  }

  handleUpdate(event: Event, message: MessageView) {
    const id = h.clone(message.id);
    const now = Said.of(message);
    const known = h.clone(h.get(this.seen, id));
    const record = h.map(this.find(id), (at) => h.clone(this.withLog()[at]));
    const otherwiseResult = h.otherwise(h.clone(known), () => h.map(record, saidOfRec));
    if (otherwiseResult == null) {
      const strict = this.cacheClass(now);
      if (strict != null) {
        now.strict = strict;
        this.remember(id, now);
      }
      return;
    }
    const before = otherwiseResult;
    now.strict = before.strict;
    now.at = before.at;
    if (!message.edited || h.equal(before.body, now.body) || h.contains(this.hiding, id)) {
      if (known != null) {
        if (!message.edited) {
          now.body = h.clone(before.body);
        }
        this.remember(id, now);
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
    const ignored = this.ignored(subject, at);
    if (known != null || record != null) {
      this.remember(h.clone(id), h.clone(now));
    }
    if (ignored || !this.on("save_messages")) return;
    const edit = {
      at,
      body: h.clone(before.body),
    };
    const rec = h.otherwise(record, () => Rec.of(id, before, "Edited"));
    rec.edits = h.append(rec.edits, edit);
    rec.body = h.clone(now.body);
    rec.name = h.clone(now.name);
    this.upsert(rec);
    this.trimAndSave(at);
    redecorate();
  }

  handleDelete(event: Event) {
    const payload = event.payload;
    const asStrResult = h.as_str(h.get(payload, "id"));
    if (asStrResult == null) return;
    const id = asStrResult;
    const loaded = h.map(h.ok(h.clone(h.get(payload, "message"))), (message) => Said.of(message));
    const fromCache = loaded == null;
    const record = h.map(this.find(id), (at) => h.clone(this.withLog()[at]));
    const strict = h.is_some_and(h.get(this.seen, id), (said) => said.strict);
    const said = h.otherwise(
      h.otherwise(loaded, () => h.clone(h.get(this.seen, id))),
      () => h.map(record, saidOfRec),
    );
    h.remove(this.seen, id);
    if (said == null) return;
    said.strict = strict;
    if (h.remove(this.hiding, id)) {
      h.insert(this.hidden, id);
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
    if (this.ignored(subject, at) || !this.on("save_messages")) {
      h.insert(this.hidden, id);
      redecorate();
      return;
    }
    const status = ghost ? "Ghost" : "Deleted";
    const rec = h.otherwise(record, () => Rec.of(id, said, status));
    rec.status = status;
    rec.deleted_at = at;
    if (!h.is_empty(said.body) || h.is_empty(rec.body)) {
      rec.body = h.clone(said.body);
    }
    rec.mentions_me = ghost;
    if (h.is_empty(rec.files)) {
      rec.files = h.collect(
        h.map(h.iter(said.files), (file) =>
          Object.assign(h.clone(file), {
            media: "",
          }),
        ),
      );
    }
    if (status === "Deleted" && this.on("save_images")) {
      this.keepFiles(id, said, rec);
    }
    this.upsert(rec);
    this.trimAndSave(at);
    if (ghost && this.on("notify_ghost_pings")) {
      post("notify.send", {
        text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${uiLib.clip(plainWords(said.body), 200)}`,
        room: said.room,
      });
    }
    this.banner();
    redecorate();
    if (this.window_open) {
      this.drawLog();
    }
  }

  keepFiles(id: string, said: Said, rec: Rec) {
    const most = Math.trunc(h.clamp(integerSetting(this.host, "attachment_size_limit_kb"), 1, 700)) * 1024;
    const wanted = h.collect(
      h.filter(
        h.map(h.split(this.host.string("attachment_file_extensions"), ","), (ext) =>
          h.trim_start_matches(ext.trim(), ".").toLowerCase(),
        ),
        (ext) => !h.is_empty(ext),
      ),
    );
    let index = getStored(this.host, "files") ?? [];
    for (const item of h.items(h.enumerate(h.iter(said.files)))) {
      const [number, file] = item;
      const ext =
        h.map(h.rsplit_once(file.name, "."), (nextItem) => {
          const ext = nextItem[1];
          return ext.toLowerCase();
        }) ?? "";
      if ((wanted.length !== 0 && !h.contains(wanted, ext)) || file.bytes > most || h.is_empty(file.media))
        continue;
      const askResult = this.host.ask(
        "media.get",
        {
          url: file.media,
        },
        "media",
      );
      if (!(askResult != null && h.has(askResult, "ok"))) continue;
      const got = askResult.ok;
      const bytes = h.as_u64(h.get(got, "bytes")) ?? h.MAX;
      if (bytes > most || h.as_str(h.get(got, "bytes_base64")) == null) continue;
      const key = `file:${id}:${number}`;
      putStored(this.host, key, {
        name: file.name,
        bytes_base64: h.get(got, "bytes_base64"),
      });
      index = h.append(index, [key, bytes]);
      const slot = h.get_mut(rec.files, number);
      if (slot != null) {
        slot.kept = key;
      }
    }
    while (h.sum(h.map(h.iter(index), (item) => item[1])) > FILES_BYTES && !h.is_empty(index)) {
      const removeResult = h.remove(index, 0);
      const old = removeResult[0];
      removeStored(this.host, old);
      for (const other of h.items(h.iter(this.logMut()))) {
        for (const nextItem of h.items(other.files)) {
          const file = nextItem;
          if (h.equal(file.kept, h.as_str(old))) {
            file.kept = undefined;
          }
        }
      }
      for (const item of h.items(rec.files)) {
        const file = item;
        if (h.equal(file.kept, h.as_str(old))) {
          file.kept = undefined;
        }
      }
    }
    putStored(this.host, "files", index);
  }

  pageSize() {
    return Math.trunc(h.clamp(integerSetting(this.host, "messages_to_display_at_once"), 1, 1000));
  }

  openLog(filter: string) {
    this.filter = filter;
    this.tab = "Deleted";
    this.offset = 0;
    this.selected = undefined;
    this.window_open = true;
    this.loadRooms();
    this.clockOffset();
    this.drawLog();
  }

  drawLog() {
    let drawn;
    const places = Object.assign(new Places(), {
      rooms: this.rooms,
      servers: this.server_names,
    });
    const place = (rec: Rec) => this.placeOf(rec);
    const avatar = (person: string) =>
      h.map(h.get(this.people_seen, person), (item) => {
        const avatar = item[1];
        return h.clone(avatar);
      }) ?? "";
    const view = Object.assign(new viewLib.View(), {
      tab: this.tab,
      filter: this.filter,
      newest: this.on("sort_newest"),
      offset: this.offset,
      page: this.pageSize(),
      selected: this.selected,
      where_from: this.on("show_where_message_is_from"),
      offset_minutes: this.offset_minutes,
      names: places,
      place,
      avatar,
    });
    drawn = viewLib.draw(this.withLog(), view);
    this.drawn = drawn.ids;
    uiLib.dialog(drawn.tree);
  }

  recAt(row: string) {
    try {
      const index = h.requireValue(h.ok(h.parse(row)));
      const id = h.requireValue(h.get(this.drawn, index));
      return h.clone(this.withLog().find((rec) => h.equal(rec.id, id)));
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Removes the records `gone` says, and the pictures kept for them. */
  removeWhere(gone: (value: any) => boolean) {
    let taken: Rec[] = [];
    h.retain(this.logMut(), (rec) => {
      const go = gone(rec);
      if (go) {
        taken.push(h.clone(rec));
      }
      return !go;
    });
    const count = taken.length;
    for (const item of h.items(taken)) {
      const rec = item;
      h.remove(this.hidden, rec.id);
      this.forgetFiles(rec);
    }
    if (count > 0) {
      this.markDirty();
    }
    return count;
  }

  clearAll() {
    const keys = getStored(this.host, "files") ?? [];
    for (const item of h.items(keys)) {
      const key = item[0];
      removeStored(this.host, key);
    }
    removeStored(this.host, "files");
    for (const index of h.items(h.range(0, this.written.length))) {
      removeStored(this.host, `logs.${index}`);
    }
    removeStored(this.host, "logs.n");
    this.written = h.clear(this.written);
    this.save_due = false;
    this.log = [];
    this.hidden = h.clear(this.hidden);
    this.cleared = h.clear(this.cleared);
  }

  askClear(what: any) {
    let body;
    if (what?.variant === "Visible") {
      const ids = what.data;
      body = `Are you sure you want to clear ${h.len(ids)} logs`;
    } else if (what === "All") {
      body = "Are you sure you want to clear all the logs";
    } else if (what === "Page") {
      body = "Are you sure you want to clear all logs?";
    } else if (what?.variant === "Room") {
      const room = what.data;
      const name = this.roomLabel(room);
      body = `Are you sure you want to clear the log of ${h.is_empty(name) ? "this conversation" : name}?`;
    }
    this.clearing = what;
    uiLib.dialog(viewLib.confirm(body ?? ""));
  }

  clearConfirmed() {
    const takeResult = h.take(this.clearing, (v) => (this.clearing = undefined));
    if (takeResult == null) return;
    const what = takeResult;
    if (what?.variant === "Visible") {
      const ids = what.data;
      this.removeWhere((rec) => h.contains(ids, rec.id));
      redecorate();
      this.drawLog();
    } else if (what === "All") {
      this.clearAll();
      redecorate();
      this.drawLog();
    } else if (what === "Page") {
      this.clearAll();
      redecorate();
      uiLib.clear_slot("dialog");
      uiLib.toast_icon("Cleared message log database and cache.", "trash");
    } else if (what?.variant === "Room") {
      const room = what.data;
      const count = this.removeWhere((rec) => h.equal(rec.room, room));
      redecorate();
      uiLib.clear_slot("dialog");
      uiLib.toast_icon(`Cleared ${count} logs`, "trash");
    }
    this.banner();
  }

  windowInput(id: string, value: string) {
    if (id === "tab") {
      this.tab = Status.of_tab(value);
      this.offset = 0;
      this.selected = undefined;
    } else if (id === "filter") {
      this.filter = value;
      this.offset = 0;
      this.selected = undefined;
    } else if (id === "sort") {
      const newest = !this.on("sort_newest");
      this.host.set("sort_newest", newest);
      this.offset = 0;
    } else if (id === "more") {
      this.offset += Math.max(this.drawn.length, 1);
    } else if (id === "previous") {
      this.offset = h.saturating_sub(this.offset, this.pageSize());
    } else if (id === "import") {
      return this.startImport();
    } else if (id === "clear.visible") {
      const ids = h.clone(this.drawn);
      return this.askClear({
        variant: "Visible",
        data: ids,
      });
    } else if (id === "clear.all") {
      return this.askClear("All");
    } else if (id === "clear.confirm") {
      return this.clearConfirmed();
    } else if (id === "clear.cancel") {
      if (
        (() => {
          const takeResult = h.take(this.clearing, (v) => (this.clearing = undefined));
          return takeResult != null && (takeResult === "Page" || takeResult?.variant === "Room");
        })()
      ) {
        uiLib.clear_slot("dialog");
      } else {
        this.drawLog();
      }
      return;
    } else {
      const row = h.strip_prefix(id, "row.");
      if (row != null) {
        const recAtResult = this.recAt(row);
        if (recAtResult == null) return;
        const rec = recAtResult;
        this.selected = h.equal(this.selected, h.as_str(rec.id)) ? undefined : rec.id;
      } else {
        const rest = h.strip_prefix(id, "save.");
        if (rest != null) return this.saveFile(rest);
        {
          const rest = h.strip_prefix(id, "act.");
          if (rest != null) return this.act(rest, value);
          const part = h.strip_prefix(id, "export.part.");
          if (part != null) {
            return this.savePart(part);
          }
          return;
        }
      }
    }
    this.drawLog();
  }

  saveFile(rest: string) {
    const parts = h.split(rest, ".");
    const entry = [parts.next(), h.and_then(parts.next(), (n) => h.ok(h.parse(n)))] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [row, number] = entry;
    const recAtResult = this.recAt(row);
    if (recAtResult == null) return;
    const rec = recAtResult;
    const mapResult = h.map(h.get(rec.files, number), (file) => h.clone(file.kept));
    if (mapResult == null) return;
    const key = mapResult;
    {
      const file = getStored(this.host, key);
      if (file != null) {
        post("files.save", {
          name: file?.name,
          bytes_base64: file?.bytes_base64,
        });
      }
    }
  }

  /** One of the chosen message's actions: Enhanced's per-message menu. */
  act(rest: string, value: string) {
    const splitOnceResult = h.split_once(rest, ".");
    if (splitOnceResult == null) return;
    const [what, row] = splitOnceResult;
    const recAtResult = this.recAt(row);
    if (recAtResult == null) return;
    const rec = recAtResult;
    if (what === "jump") {
      const askResult = this.host.ask(
        "messages.jump_to",
        {
          room: rec.room,
          message: rec.id,
        },
        "jump",
      );
      if (askResult != null && (h.has(askResult, "denied") || h.has(askResult, "error"))) {
        uiLib.toast("Couldn't jump to that message");
      } else {
        uiLib.clear_slot("dialog");
      }
      this.window_open = false;
    } else if (what === "profile") {
      uiLib.clear_slot("dialog");
      this.window_open = false;
      uiLib.open_profile(rec.author, rec.server());
    } else if (what === "copy") {
      let text;
      if (value === "Content") {
        text = h.clone(rec.body);
      } else if (value === "User ID") {
        text = h.clone(rec.author);
      } else if (value === "Message ID") {
        text = viewLib.messageId(rec);
      } else if (value === "Channel ID") {
        text = rec.channel();
      } else if (value === "Server ID") {
        text = rec.server() ?? "";
      } else {
        return;
      }
      if (h.is_empty(text)) return uiLib.toast("Nothing to copy");
      const clipboardWriteResult = h.clipboard_write(text);
      if (!h.failed(clipboardWriteResult)) {
        uiLib.toast_icon("Copied to clipboard", "check");
      } else if (h.failed(clipboardWriteResult)) {
        uiLib.toast("Couldn't copy that");
      }
    } else if (what === "delete") {
      this.selected = undefined;
      this.window_open = true;
      this.removeMessage(rec.id, true);
    }
  }

  /** The log as the saves it takes: each one's text and how many logs it holds. */
  saveParts() {
    if (this.host.string("export_format") === "text") {
      let parts = [];
      const entry = ["", 0] as const;
      let bytes = 0;
      let [text, count] = entry;
      for (const rec of h.items(this.withLog())) {
        const line = modelLine(rec, this.offset_minutes);
        const size = byteLength(line) + 1;
        if (count > 0 && bytes + size > SAVE_BYTES) {
          bytes = 0;
          parts = h.append(parts, [h.take(text, (next) => (text = next)), count]);
          count = 0;
        }
        bytes += size;
        text += line;
        text += "\n";
        count += 1;
      }
      parts = h.append(parts, [text, count]);
      return [parts, "txt"];
    } else {
      return [exportParts(this.withLog()), "json"];
    }
  }

  static part_name(index: number, of: number, ext: string) {
    if (of > 1) return `message-logger-logs-idb-${index + 1}.${ext}`;
    return `message-logger-logs-idb.${ext}`;
  }

  export() {
    this.clockOffset();
    if (this.withLog().length === 0) return uiLib.toast("There are no logs to export");
    const savePartsResult = this.saveParts();
    const [parts, ext] = savePartsResult;
    if (h.len(parts) === 1) {
      const entry = parts[0];
      const [text, count] = entry;
      this.exporting = true;
      this.host.ask(
        "files.save",
        {
          name: Logger.part_name(0, 1, ext),
          text,
        },
        `export.saved.${count}`,
      );
      return;
    }
    const rows = h.map(h.enumerate(h.iter(parts)), (item) => {
      const index = item[0];
      const count = item[1][1];
      return uiLib.row([
        uiLib.list_row("", `Part ${index + 1} of ${h.len(parts)}`, `${count} logs`, false, [
          uiLib.secondary(`export.part.${index}`, "Save"),
        ]),
      ]);
    });
    let all = [
      uiLib.row([uiLib.title("Export logs")]),
      uiLib.row([
        uiLib.muted(
          `The log is more than one file holds (a save takes 768 KiB), so it goes in ${h.len(parts)} files.`,
        ),
      ]),
    ];
    all = h.extended(all, rows);
    uiLib.dialog(uiLib.tree(all));
  }

  savePart(part: string) {
    const parseResult = h.parse(part);
    if (parseResult == null) return;
    const index = parseResult;
    const savePartsResult = this.saveParts();
    const [parts, ext] = savePartsResult;
    const getResult = h.get(parts, index);
    if (getResult == null) return;
    const [text, count] = getResult;
    this.host.ask(
      "files.save",
      {
        name: Logger.part_name(index, h.len(parts), ext),
        text,
      },
      `export.saved.${count}`,
    );
  }

  startImport() {
    const answer = this.host.ask(
      "files.open",
      {
        title: "Import logs",
        extensions: ["json"],
      },
      "import.opened",
    );
    if (answer != null) {
      this.importReply("import.opened", answer);
    }
  }

  importReply(tag: string, answer: Answer) {
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = h.clone(value);
    } else if (h.has(answer, "pending")) {
      return;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      this.reading = undefined;
      return uiLib.toast(`Couldn't import the logs: ${reason}`);
    } else {
      this.reading = undefined;
      return uiLib.toast("Couldn't import the logs: this Yapfast can't open files for plugins");
    }
    if (tag === "import.opened") {
      if (entry?.opened !== true) return;
      const asU64Result = h.as_u64(entry?.body);
      if (asU64Result == null) return;
      const body = asU64Result;
      if ((h.as_u64(entry?.bytes) ?? 0) > IMPORT_MOST) {
        post("http.release", {
          body,
        });
        return uiLib.toast(
          `That file is more than ${IMPORT_MOST >> 20} MB, which is the most an import reads`,
        );
      }
      this.reading = Object.assign(new Reading(), {
        body,
        offset: 0,
        splitter: new Splitter(),
        found: [],
        skipped: 0,
      });
      return this.readMore();
    }
    if (this.importChunk(entry)) {
      this.readMore();
    }
  }

  /** Reads the file in pieces while Yapfast answers at once; a piece that comes later is handled where it arrives. */
  readMore() {
    let entry;
    let reading;
    while (((entry = this.reading), entry != null) && ((reading = entry), true)) {
      const payload = {
        body: reading.body,
        offset: reading.offset,
        length: 512 * 1024,
      };
      const askResult = this.host.ask("http.read", payload, "import.read");
      if (askResult != null && h.has(askResult, "ok")) {
        const value = askResult.ok;
        if (!this.importChunk(value)) return;
      } else if ((askResult != null && h.has(askResult, "pending")) || askResult == null) {
        return;
      } else if (askResult != null) {
        this.reading = undefined;
        return uiLib.toast("Couldn't read the file");
      }
    }
  }

  /** One piece of the file. Whether to read the next. */
  importChunk(value: Json) {
    const nextReading = this.reading;
    if (nextReading == null) return false;
    const piece = h.and_then(h.as_str(h.get(value, "data_base64")), h.base64_decode) ?? "";
    nextReading.offset += h.integer(h.len(piece));
    for (const text of h.items(nextReading.splitter.feed(piece))) {
      const andThenResult = h.and_then(h.ok(h.json_from_slice(text)), (entry) => fromEquicord(entry));
      if (andThenResult != null) {
        const rec = andThenResult;
        nextReading.found = h.append(nextReading.found, rec);
      } else {
        nextReading.skipped += 1;
      }
    }
    if (nextReading.found.length > MOST_KEPT * 2) {
      h.sort_by_key(nextReading.found, (rec) => rec.at);
      const over = nextReading.found.length - MOST_KEPT;
      h.drain(nextReading.found, h.range(0, over));
    }
    if (h.get(value, "eof") === true || h.is_empty(piece)) {
      this.finishImport();
      return false;
    }
    return true;
  }

  finishImport() {
    const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
    if (takeResult == null) return;
    const reading = takeResult;
    post("http.release", {
      body: reading.body,
    });
    const known = h.unique(h.map(h.iter(this.withLog()), (rec) => h.clone(rec.id)));
    let added = 0;
    for (const item of h.items(reading.found)) {
      const rec = item;
      if (h.contains(known, rec.id)) continue;
      h.append(this.logMut(), rec);
      added += 1;
    }
    const ids: string[] = [];
    const before = this.withLog().length;
    h.retain(this.logMut(), (rec) => h.insert(ids, h.clone(rec.id)));
    added -= before - this.withLog().length;
    h.sort_by(this.logMut(), (a, b) => h.cmp(a.at, b.at) || h.cmp(a.id, b.id));
    if (added === 0) return uiLib.toast("No messages found in log file");
    this.trimAndSave(0);
    redecorate();
    uiLib.toast_icon(`Successfully imported ${added} logs`, "check");
    if (this.window_open) {
      this.drawLog();
    }
  }

  feedPeople() {
    const fresh = h.collect(
      h.map(
        h.filter(h.iter(this.people_seen), (item) => {
          const id = item[0];
          return !h.contains(this.fed, id);
        }),
        (item) => {
          const [id, who] = item;
          return [id, h.clone(who)];
        },
      ),
    );
    for (const item of h.items(fresh)) {
      const id = item[0];
      const name = item[1][0];
      const avatar = item[1][1];
      this.white_people.seen(id, name, avatar);
      this.black_people.seen(id, name, avatar);
      h.insert(this.fed, id);
    }
  }

  refreshPickers() {
    this.feedPeople();
    this.white_scope.refresh(this.host);
    this.black_scope.refresh(this.host);
    this.white_people.refresh(this.host);
    this.black_people.refresh(this.host);
  }

  drawPage() {
    const list = (title: string, note: string, groups: Row[][]) => {
      let rows = [uiLib.row([uiLib.caption(title)]), uiLib.row([uiLib.muted(note)])];
      rows = h.extended(
        rows,
        h.flat_map(h.iter(groups), (group) => h.clone(h.iter(group))),
      );
      return rows;
    };
    const white = [this.white_scope.rows(""), this.white_people.rows("")];
    const black = [this.black_scope.rows(""), this.black_people.rows("")];
    const build = (nextWhite: Row[][], nextBlack: Row[][]) => {
      let rows = [
        uiLib.row([
          uiLib.muted(
            "Message Logger does much of the same: running both logs every message twice. Use one of them.",
          ),
        ]),
      ];
      rows = h.extended(rows, formSections([SECTIONS[0], SECTIONS[1]]));
      rows = h.extended(
        rows,
        list(
          "Whitelist",
          "Always logged, ahead of every ignore rule below. A user outranks a channel, a channel a server.",
          [nextWhite[0], nextWhite[1]],
        ),
      );
      rows = h.extended(
        rows,
        list("Blacklist", "Never logged, unless a whitelist on a higher level keeps it.", [
          nextBlack[0],
          nextBlack[1],
        ]),
      );
      rows = h.extended(rows, formSections([SECTIONS[2], SECTIONS[3]]));
      rows = h.append(rows, uiLib.row([uiLib.caption("Logs")]));
      rows = h.append(
        rows,
        uiLib.end_buttons([
          uiLib.secondary("export", "Export logs"),
          uiLib.secondary("import", "Import logs"),
          uiLib.danger("clear", "Clear logs"),
          uiLib.primary("open", "Open logs"),
        ]),
      );
      return rows;
    };
    let rows = build(white, black);
    while (viewLib.nodes(uiLib.tree(h.clone(rows))) > 250) {
      let groups;
      const [w0, w1] = white;
      const [b0, b1] = black;
      groups = [w0, w1, b0, b1];
      const maxByKeyResult = h.max_by_key(h.iter(groups), (group: Row[]) =>
        h.sum(h.map(h.iter(group), viewLib.nodes)),
      );
      if (maxByKeyResult == null) break;
      const longest = maxByKeyResult;
      if (h.len(longest) <= 3) break;
      const cut = h.len(longest) - 3;
      h.drain(longest, h.range(2, Math.max(cut, 3)));
      h.insert(
        longest,
        2,
        uiLib.row([uiLib.muted("More entries are not listed: the page holds only so many rows.")]),
      );
      rows = build(white, black);
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.refreshPickers();
      this.muted_at = 0;
      return this.drawPage();
    } else if (id === "open") {
      return this.openLog("");
    } else if (id === "export") {
      return this.export();
    } else if (id === "import") {
      return this.startImport();
    } else if (id === "clear") return this.askClear("Page");
    const changed = [
      this.white_scope.handleInput(this.host, id, value),
      this.black_scope.handleInput(this.host, id, value),
      this.white_people.handleInput(this.host, id, value),
      this.black_people.handleInput(this.host, id, value),
    ].some(Boolean);
    const redraw = h.contains(
      [
        this.white_scope.takeRedraw(),
        this.black_scope.takeRedraw(),
        this.white_people.takeRedraw(),
        this.black_people.takeRedraw(),
      ],
      true,
    );
    if (changed || redraw) {
      this.drawPage();
    }
  }

  /** How kept deleted messages look: Yapfast's `messages.retain_style`. */
  applyLook() {
    const overlay = this.host.string("delete_style") === "overlay";
    post("messages.retain_style", {
      red_text: !overlay,
      red_ground: overlay,
      strike: this.on("strike_deleted"),
      faded: this.on("fade_deleted"),
      tag: this.on("deleted_tag"),
    });
  }

  /** Collapse Deleted: a strip over the conversation says how many deleted messages are folded away, and opens them. */
  banner() {
    const filterResult = h.filter(h.clone(this.current), (item) => this.on("collapse_deleted"));
    if (filterResult == null) return uiLib.clear_slot("banner");
    const room = filterResult;
    const count = h
      .filter(
        h.iter(this.withLog()),
        (rec) => h.equal(rec.room, room) && rec.status !== "Edited" && !h.contains(this.hidden, rec.id),
      )
      .count();
    if (count === 0) return uiLib.clear_slot("banner");
    const open = h.contains(this.expanded, room);
    const words = `${count} deleted message${count === 1 ? "" : "s"} ${open ? "shown" : "collapsed"}`;
    uiLib.set_slot(
      "banner",
      uiLib.tree([
        uiLib.row([
          uiLib.with_icon(uiLib.text(words), "trash"),
          uiLib.small(uiLib.secondary("banner.toggle", open ? "Hide" : "Show")),
          uiLib.small(uiLib.ghost("banner.logs", "Open logs")),
        ]),
      ]),
    );
  }

  /** What a menu row is about, when it names a message. */
  messageInfo(target: string) {
    try {
      {
        const said = h.get(this.seen, target);
        if (said != null)
          return Object.assign(new Msg(), {
            id: target,
            room: h.clone(said.room),
            author: h.clone(said.author),
            name: h.clone(said.name),
            avatar: h.clone(said.avatar),
          });
      }
      const at = this.find(target);
      if (at != null) {
        const rec = this.withLog()[at];
        return Object.assign(new Msg(), {
          id: target,
          room: h.clone(rec.room),
          author: h.clone(rec.author),
          name: h.clone(rec.name),
          avatar: h.clone(rec.avatar),
        });
      }
      const room = h.requireValue(h.clone(this.current));
      const askResult = this.host.ask(
        "messages.get",
        {
          room,
          message: target,
        },
        "message",
      );
      if (!(askResult != null && h.has(askResult, "ok"))) return;
      const found = askResult.ok;
      const message = h.requireValue(h.ok(found));
      const said = Said.of(message);
      return Object.assign(new Msg(), {
        id: target,
        room: message.room,
        author: said.author,
        name: said.name,
        avatar: said.avatar,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The name and icon a list shows for what a menu named. */
  namedFor(kind: string, id: string, who: Msg | undefined) {
    this.loadRooms();
    if (h.is_empty(this.server_names)) {
      this.askServers();
    }
    if (kind === "Server")
      return {
        id,
        name: this.serverLabel(id),
        icon: h.get(this.server_icons, id) || undefined,
      };
    if (kind === "Channel") {
      const info = h.clone(h.get(this.rooms, id));
      const entry = room_parts(id) ?? ["", ""];
      const server = entry[0];
      let nextName;
      if (info != null && info.dm) {
        nextName = info.name;
      } else if (info != null) {
        const getResult = h.get(this.server_names, server);
        if (getResult != null) {
          const name = getResult;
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
        icon: h.get(this.server_icons, server) || undefined,
      };
    } else if (kind === "User")
      return {
        id,
        name: h.map(who, (nextWho) => nextWho.name) ?? "",
        icon: h.map(who, (nextWho) => nextWho.avatar) ?? "",
      };
  }

  /** Enhanced's Blacklist / Whitelist rows: the id goes on that list and off the other; on that list already, it comes off. */
  toggleList(white: boolean, kind: string, id: string, who: Msg | undefined) {
    if (id.length === 0) return;
    const named = this.namedFor(kind, id, who);
    const nextEntry: [scopeLib.Picker, scopeLib.Picker, peopleLib.Picker, peopleLib.Picker] = white
      ? [this.white_scope, this.black_scope, this.white_people, this.black_people]
      : [this.black_scope, this.white_scope, this.black_people, this.white_people];
    const targetScope = nextEntry[0];
    const otherScope = nextEntry[1];
    const targetPeople = nextEntry[2];
    const otherPeople = nextEntry[3];
    let listed;
    if (kind === "User") {
      listed = targetPeople.listed(id);
    } else if (kind === "Server") {
      listed = targetScope.scope.servers.some((entry) => h.equal(entry.id, id));
    } else if (kind === "Channel") {
      listed = targetScope.scope.channels.some((entry) => h.equal(entry.id, id));
    }
    let wasOther;
    if (kind === "User") {
      wasOther = otherPeople.listed(id);
    } else if (kind === "Server") {
      wasOther = otherScope.scope.servers.some((entry) => h.equal(entry.id, id));
    } else if (kind === "Channel") {
      wasOther = otherScope.scope.channels.some((entry) => h.equal(entry.id, id));
    }
    if (kind === "User") {
      if (listed) {
        targetPeople.remove(this.host, id);
      } else {
        otherPeople.remove(this.host, id);
        targetPeople.addFromMenu(this.host, id, named?.name ?? id);
      }
    } else if (kind === "Server" || kind === "Channel") {
      function pick(nextKind: any, scope: any) {
        if (nextKind === "Server") return scope.scope.servers;
        return scope.scope.channels;
      }
      if (listed) {
        h.retain(pick(kind, targetScope), (entry) => !h.equal(entry.id, id));
      } else {
        h.retain(pick(kind, otherScope), (entry) => !h.equal(entry.id, id));
        h.append(pick(kind, targetScope), named);
      }
      putStored(this.host, targetScope.withName(), targetScope.scope);
      putStored(this.host, otherScope.withName(), otherScope.scope);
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
    uiLib.toast(words);
    this.drawPage();
  }

  removeMessage(target: string, permanent: boolean) {
    const findResult = this.find(target);
    if (findResult == null) return uiLib.toast("Nothing was logged for that message");
    const at = findResult;
    const deleted = this.withLog()[at].status !== "Edited";
    if (permanent || this.on("permanently_remove_log_by_default")) {
      this.removeWhere((rec) => h.equal(rec.id, target));
      if (deleted) {
        h.insert(this.hidden, target);
      }
    } else if (deleted) {
      h.insert(this.hidden, target);
    } else {
      h.insert(this.cleared, target);
    }
    redecorate();
    this.banner();
    if (this.window_open) {
      this.drawLog();
    }
  }

  /** Enhanced's Delete message (hide from message loggers): the message is edited to the replacement words first, so a logger that kept the last version kept those, and then deleted. */
  hideFromLoggers(target: string) {
    const messageInfoResult = this.messageInfo(target);
    if (messageInfoResult == null) return uiLib.toast("Couldn't find that message");
    const msg = messageInfoResult;
    const replacement = this.host.string("hide_message_replacement");
    const nextReplacement = replacement.trim().length === 0 ? "redacted eh" : replacement;
    h.insert(this.hiding, h.clone(msg.id));
    const edited = this.host.ask(
      "messages.edit",
      {
        room: msg.room,
        message: msg.id,
        body: nextReplacement,
      },
      "hide.edit",
    );
    if (
      !!(edited != null && (h.has(edited, "denied") || h.has(edited, "error") || edited === "unsupported"))
    ) {
      h.remove(this.hiding, msg.id);
      return uiLib.toast("Couldn't change the message, so it was left alone");
    }
    const deleted = this.host.ask(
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
        (h.has(deleted, "denied") || h.has(deleted, "error") || deleted === "unsupported")
      )
    ) {
      h.remove(this.hiding, msg.id);
      uiLib.toast("Couldn't delete the message");
    }
  }

  menu(action: string, target: string) {
    if (action === "open-logs") {
      this.openLog("");
    } else if (action === "history") {
      const versions =
        h.map(this.find(target), (at) =>
          h.collect(h.map(h.iter(this.withLog()[at].edits), (edit) => h.clone(edit.body))),
        ) ?? [];
      const now = h.otherwise(
        h.map(h.get(this.seen, target), (said) => h.clone(said.body)),
        () => h.map(this.find(target), (at) => h.clone(this.withLog()[at].body)),
      );
      uiLib.dialog(viewLib.history(versions, now));
    } else if (action === "m_remove_temp") {
      this.removeMessage(target, false);
    } else if (action === "m_remove_perm") {
      this.removeMessage(target, true);
    } else if (action === "m_hide") {
      this.hideFromLoggers(target);
    } else if (
      action === "m_open_channel" ||
      action === "m_open_user" ||
      action === "m_black_channel" ||
      action === "m_white_channel" ||
      action === "m_black_user" ||
      action === "m_white_user"
    ) {
      const messageInfoResult = this.messageInfo(target);
      if (messageInfoResult == null) return uiLib.toast("Couldn't find that message");
      const msg = messageInfoResult;
      if (action === "m_open_channel") {
        this.openLog(`channel:${msg.room}`);
      } else if (action === "m_open_user") {
        this.openLog(`user:${msg.author}`);
      } else if (action === "m_black_channel") {
        this.toggleList(false, "Channel", msg.room, msg);
      } else if (action === "m_white_channel") {
        this.toggleList(true, "Channel", msg.room, msg);
      } else if (action === "m_black_user") {
        this.toggleList(false, "User", msg.author, msg);
      } else {
        this.toggleList(true, "User", msg.author, msg);
      }
    } else if (action === "c_open") {
      this.openLog(`channel:${target}`);
    } else if (action === "c_black") {
      this.toggleList(false, "Channel", target, undefined);
    } else if (action === "c_white") {
      this.toggleList(true, "Channel", target, undefined);
    } else if (action === "c_clear") {
      this.askClear({
        variant: "Room",
        data: target,
      });
    } else if (action === "s_open") {
      this.openLog(`server:${server_id(target)}`);
    } else if (action === "s_black") {
      this.toggleList(false, "Server", server_id(target), undefined);
    } else if (action === "s_white") {
      this.toggleList(true, "Server", server_id(target), undefined);
    } else if (action === "u_open") {
      this.openLog(`user:${target}`);
    } else if (action === "u_black") {
      this.toggleList(false, "User", target, undefined);
    } else if (action === "u_white") {
      this.toggleList(true, "User", target, undefined);
    }
  }

  /** What a decoration says of a message that was edited: its earlier versions, as Inline Edits says. */
  editsDecoration(rec: Rec, now: string) {
    try {
      const mode = this.host.string("inline_edits");
      if (mode === "menu" || h.is_empty(rec.edits)) return;
      const shown = Math.trunc(h.clamp(integerSetting(this.host, "max_edits"), 1, 50));
      const start = h.saturating_sub(h.len(rec.edits), shown);
      const readable = h.collect(h.map(h.iter(rec.edits.slice(start)), (edit) => plainWords(edit.body)));
      const versions = h.collect(h.map(h.iter(readable), h.as_str));
      const times = h.collect(h.map(h.iter(rec.edits), (edit) => edit.at));
      const nowWords = plainWords(now.length === 0 ? h.as_str(rec.body) : now);
      const diffs = this.on("show_edit_diffs");
      const separated = diffs && this.on("separated_diffs");
      const lines = (nextVersions: string[]) => {
        let rows = [];
        for (const item of h.items(h.enumerate(h.iter(nextVersions)))) {
          const [index, body] = item;
          const next = h.get(nextVersions, index + 1) ?? nowWords;
          if (diffs) {
            const parts = diff(body, next);
            if (separated) {
              rows = h.append(rows, diffRow(parts, "Original"));
            } else {
              rows = h.append(rows, diffRow(parts, "Both"));
            }
          } else {
            const line = uiLib.muted(`${body} (edited)`);
            rows = h.append(
              rows,
              uiLib.row([
                (() => {
                  const at = h.get(times, start + index);
                  if (at != null) {
                    return uiLib.tip(line, `Edited ${localText(at, this.offset_minutes)}`);
                  } else return line;
                })(),
              ]),
            );
          }
        }
        return rows;
      };
      if (mode === "line") {
        const last = h.requireValue(h.last(versions));
        return Decoration.annotation(`Before the edit: ${last}`, "muted").intoAnswer();
      } else if (mode === "card") {
        let rows = [uiLib.row([uiLib.caption("Earlier versions")])];
        rows = h.extended(rows, lines(versions));
        return Decoration.card(uiLib.tree(rows)).intoAnswer();
      } else {
        return Decoration.card(uiLib.tree(lines(versions))).intoAnswer();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(request: DecorateRequest) {
    try {
      const id = request.message;
      if (h.contains(this.hidden, id))
        return Object.assign(new Decoration(), {
          hide: true,
        }).intoAnswer();
      const at = h.requireValue(this.find(id));
      const rec = this.withLog()[at];
      if (rec.status !== "Edited" && this.on("collapse_deleted") && !h.contains(this.expanded, rec.room))
        return Object.assign(new Decoration(), {
          hide: true,
        }).intoAnswer();
      if (h.contains(this.cleared, id)) return;
      return this.editsDecoration(rec, request.body);
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.log = this.loadLog();
    this.white_scope.load(this.host);
    this.black_scope.load(this.host);
    this.white_people.load(this.host);
    this.black_people.load(this.host);
    this.applyLook();
    this.clockOffset();
    this.askServers();
    this.drawPage();
    this.banner();
  }

  deactivate() {
    if (this.save_due) {
      this.flush();
    }
  }

  handleTimer(tag: string) {
    if (tag === "save") {
      this.flush();
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "servers") {
        redraw = this.serversAnswered(answer) || redraw;
      } else if (asStrResult === "import.opened" || asStrResult === "import.read") {
        this.importReply(tag, answer);
      } else if (h.starts_with(asStrResult, "export.saved.")) {
        if (h.has(answer, "ok")) {
          const done = answer.ok;
          if (h.get(done, "saved") === true) {
            const count = h.trim_start_matches(asStrResult, "export.saved.");
            uiLib.toast(`Successfully exported ${count} logs`);
          }
        }
      } else {
        redraw =
          [
            this.white_scope.handleResults(asStrResult, answer),
            this.black_scope.handleResults(asStrResult, answer),
            this.white_people.handleResults(asStrResult, answer),
            this.black_people.handleResults(asStrResult, answer),
          ].some(Boolean) || redraw;
      }
    }
    for (const key of h.items(answers.settings)) {
      const asStrResult = h.as_str(key);
      if (
        asStrResult === "delete_style" ||
        asStrResult === "strike_deleted" ||
        asStrResult === "fade_deleted" ||
        asStrResult === "deleted_tag"
      ) {
        this.applyLook();
      } else if (asStrResult === "collapse_deleted") {
        this.banner();
        redecorate();
      } else if (
        asStrResult === "inline_edits" ||
        asStrResult === "max_edits" ||
        asStrResult === "show_edit_diffs" ||
        asStrResult === "separated_diffs"
      ) {
        redecorate();
      } else if (
        (asStrResult === "sort_newest" ||
          asStrResult === "show_where_message_is_from" ||
          asStrResult === "messages_to_display_at_once") &&
        this.window_open
      ) {
        this.drawLog();
      } else if (
        asStrResult === "message_limit" ||
        asStrResult === "time_cleanup_minutes" ||
        asStrResult === "cache_limit"
      ) {
        this.last_cleanup = 0;
        this.trimAndSave(appNowMs());
      }
    }
    if (redraw) {
      this.drawPage();
    }
  }

  handleEvent(event: Event) {
    if (!this.ensureLog()) return;
    if (event?.kind === "message_create") {
      const filterResult = h.filter(h.message(event), (message) => h.starts_with(message.room, "discord:"));
      if (filterResult != null) {
        const message = filterResult;
        this.handleCreate(message);
      }
    } else if (event?.kind === "message_update") {
      const filterResult = h.filter(h.message(event), (message) => h.starts_with(message.room, "discord:"));
      if (filterResult != null) {
        const message = filterResult;
        this.handleUpdate(event, message);
      }
    } else if (event?.kind === "message_delete") {
      if (h.is_some_and(event.room, (room) => room.startsWith("discord:"))) {
        this.handleDelete(event);
      }
    } else if (event?.kind === "room_selected") {
      const room = h.otherwise(event.room, () => h.as_str(h.get(event.payload, "id")));
      if (room != null) {
        h.retain(this.opened, (known) => known !== room);
        h.push_back(this.opened, h.clone(room));
        while (this.opened.length > OPENED) {
          h.pop_front(this.opened);
        }
        this.current = h.clone(room);
        let entry;
        let messages;
        if (
          h.starts_with(room, "discord:") &&
          ((entry = this.host.ask(
            "messages.history",
            {
              room,
              limit: 100,
            },
            "history",
          )),
          entry != null && h.has(entry, "ok") && Array.isArray(entry.ok)) &&
          ((messages = h.get(entry, "ok")), true)
        ) {
          for (const item of h.items(h.filter_map(h.iter(messages), (message) => h.ok(message)))) {
            const message = item;
            const id = h.clone(message.id);
            if (!h.contains_key(this.seen, id)) {
              this.handleCreate(message);
            }
          }
        }
        this.banner();
      }
    } else {
      const kind = event.kind;
      if (kind === "server_join") {
        const entry = [
          h.as_str(h.get(event.payload, "server")),
          h.as_str(h.get(event.payload, "name")),
        ] as const;
        if (entry[0] != null && entry[1] != null) {
          const [server, name] = entry;
          h.insert(this.server_names, server, name);
        }
      } else if (kind === "account_ready" && this.on("clear_logs_on_restart")) {
        this.clearAll();
        redecorate();
      }
    }
  }

  handleCommand(command: Command): Reply {
    this.ensureLog();
    this.openLog(h.as_str(command.options.search) ?? "");
    return "none";
  }

  handleInput(input: Input) {
    if (!this.ensureLog()) return uiLib.toast("Couldn't read the log just now. Try again in a moment.");
    if (input.kind === "dismissed" && input.slot === "dialog") {
      this.window_open = false;
      this.clearing = undefined;
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menu(action, target);
    } else if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        this.pageInput(id, value);
      } else if (slot === "dialog") {
        this.windowInput(id, value);
      } else if (slot === "banner") {
        if (id === "banner.toggle") {
          const cloneResult = h.clone(this.current);
          if (cloneResult != null) {
            const room = cloneResult;
            if (!h.remove(this.expanded, room)) {
              h.insert(this.expanded, room);
            }
          }
          redecorate();
          this.banner();
        } else if (id === "banner.logs") {
          const filter = h.map(this.current, (room) => `channel:${room}`) ?? "";
          this.openLog(filter);
        }
      }
    }
  }
}

export class Places {
  rooms: Record<string, RoomInfo> = Object.create(null);
  servers: Record<string, string> = Object.create(null);

  channel(room: string) {
    return h.map(h.get(this.rooms, room), (info) => h.clone(info.name));
  }

  server(server: string) {
    return h.clone(h.get(this.servers, server));
  }
}

export class Msg {
  id = "";
  room = "";
  author = "";
  name = "";
  avatar = "";
}

export class Kind {
  static word(kind: string) {
    if (kind === "Server") return "Server";
    if (kind === "Channel") return "Channel";
    if (kind === "User") return "User";
  }
}

const plugin = Logger.defaults();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  deactivate() {
    plugin.deactivate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
