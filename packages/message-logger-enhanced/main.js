import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as diffLib from "./diff";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as modelLib from "./model";
import * as peopleLib from "../../kit/people";
import * as rulesLib from "./rules";
import * as scopeLib from "../../kit/scope";
import * as splitLib from "./split";
import * as textLib from "../../kit/text";
import * as timeLib from "./time";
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
function byteLength(text) {
  if (!/[^\x00-\x7f]/.test(text)) return text.length;
  let bytes = text.length;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 128) continue;
    if (code >= 0xd800 && code <= 0xdbff && text.codePointAt(i) > 0xffff) i++;
    bytes += code < 2048 ? 1 : 2;
  }
  return bytes;
}
export function export_parts(log) {
  const wrapper = byteLength(close_file(""));
  let bytes = wrapper;
  let parts = [];
  let body = "";
  let count = 0;
  for (const item1 of h.items(log)) {
    let rec = item1;
    let item = h.to_string(modelLib.to_equicord(rec));
    const size = byteLength(item);
    if (count > 0 && bytes + size + 6 > SAVE_BYTES) {
      bytes = wrapper;
      parts = h.append(parts, [close_file(body), count]);
      body = h.clear(body);
      count = 0;
    }

    bytes += size + (count ? 6 : 4);
    body += (() => {
      if (h.equal(count, 0)) {
        return "    ";
      } else {
        return ",\n    ";
      }
    })();
    body += item;
    count += 1;
  }
  parts = h.append(parts, [close_file(body), count]);
  return parts;
}
export function close_file(records) {
  return `{\n  \"messages\": [\n${records}\n  ]\n}`;
}
export function said_of_rec(rec) {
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
  splitter = new splitLib.Splitter();
  found = [];
  skipped = 0;
}
export class Logger {
  host = new hostLib.Host();
  log = undefined;
  written = [];
  save_due = false;
  seen = Object.create(null);
  order = [];
  rooms = Object.create(null);
  server_names = Object.create(null);
  server_icons = Object.create(null);
  muted = new rulesLib.Muted();
  muted_at = 0;
  current = undefined;
  opened = [];
  people_seen = Object.create(null);
  fed = [];
  white_scope = scopeLib.Picker.default_();
  black_scope = scopeLib.Picker.default_();
  white_people = peopleLib.Picker.default_();
  black_people = peopleLib.Picker.default_();
  tab = new modelLib.Status();
  filter = "";
  offset = 0;
  selected = undefined;
  drawn = [];
  window_open = false;
  clearing = undefined;
  exporting = false;
  hidden = [];
  cleared = [];
  expanded = [];
  hiding = [];
  offset_minutes = 0;
  last_cleanup = 0;
  reading = undefined;
  static default_() {
    let scope_labels = Object.assign(new scopeLib.Labels(), {
      mode: "",
      except: "",
      only: "",
      servers: "Servers",
      channels: "Channels and DMs",
      empty_except: "None yet.",
      empty_only: "None yet.",
    });
    let people_labels = () =>
      Object.assign(peopleLib.Labels.default_(), {
        mode: "",
        list: "Users",
        add: "Add a user",
        search: "Search for a user",
        empty_except: "None yet.",
        empty_only: "None yet.",
      });
    return Object.assign(new Logger(), {
      host: new hostLib.Host(),
      log: undefined,
      written: [],
      save_due: false,
      seen: Object.create(null),
      order: [],
      rooms: Object.create(null),
      server_names: Object.create(null),
      server_icons: Object.create(null),
      muted: new rulesLib.Muted(),
      muted_at: 0,
      current: undefined,
      opened: [],
      people_seen: Object.create(null),
      fed: [],
      white_scope: scopeLib.Picker.named("white_scope").$labels(h.clone(scope_labels)).$fixed(true),
      black_scope: scopeLib.Picker.named("black_scope").$labels(scope_labels).$fixed(false),
      white_people: peopleLib.Picker.named("white_people").$labels(people_labels()).$fixed(true),
      black_people: peopleLib.Picker.named("black_people").$labels(people_labels()).$fixed(false),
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
  $on(key) {
    return this.host.boolean(key);
  }
  $log() {
    return this.log ?? [];
  }
  $log_mut() {
    return (this.log ??= []);
  }
  $find(id) {
    return h.position(h.iter(this.$log()), (rec) => h.equal(rec.id, id));
  }
  $load_log() {
    try {
      let count = hostLib.get(this.host, "logs.n") ?? 0;
      let log = [];
      this.written = h.clear(this.written);
      for (const item2 of h.items(h.range(0, count))) {
        let index = item2;
        let piece = h.requireValue(hostLib.get(this.host, `logs.${index}`));
        this.written = h.append(this.written, h.json_to_string(piece) ?? "");
        log = h.extended(
          log,
          piece.map((r) =>
            h.hydrate(new modelLib.Rec(), {
              ...r,
              status: { DELETED: "Deleted", GHOST_PINGED: "Ghost", EDITED: "Edited" }[r.status] ?? r.status,
              files: (r.files ?? []).map((f) => h.hydrate(new modelLib.FileRef(), f)),
            }),
          ),
        );
      }
      return log;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $ensure_log() {
    if (this.log == null) {
      this.log = this.$load_log();
    }

    return this.log != null;
  }
  $mark_dirty() {
    let weight = h.sum(
      h.map(
        h.iter(this.$log()),
        (rec) =>
          h.len(rec.body) +
          h.len(rec.name) +
          h.sum(h.map(h.iter(rec.edits), (edit) => h.len(edit.body) + 40)) +
          160,
      ),
    );
    if (weight <= WRITE_AT_ONCE) {
      return this.$flush();
    }

    if (!this.save_due) {
      this.save_due = true;
      h.timers_after(800, "save");
    }
  }
  $flush() {
    this.save_due = false;
    let value3 = this.log;
    if (!(value3 != null)) {
      return;
    }
    let log = value3;
    let sizes = h.collect(
      h.map(h.iter(log), (rec) => h.map_or(h.json_to_string(rec), 0, (text) => byteLength(text) + 1)),
    );
    let dropped = [];
    while (h.sum(h.iter(sizes)) > LOG_BYTES && h.len(log) > 1) {
      let cut = Math.max(Math.trunc(h.len(log) / 10), 1);
      dropped = h.extended(dropped, h.drain(log, h.range(0, cut)));
      h.drain(sizes, h.range(0, cut));
    }

    let log4 = h.clone(log);
    for (const item5 of h.items(dropped)) {
      let rec = item5;
      this.$forget_files(rec);
    }
    let pieces = [];
    let value6 = [0, 0];
    let start = value6[0];
    let weight = value6[1];
    for (const item7 of h.items(h.enumerate(h.iter(sizes)))) {
      let at = item7[0];
      let size = item7[1];
      if (weight > 0 && weight + size + 1 > SHARD_BYTES) {
        pieces = h.append(pieces, [start, at]);
        [start, weight] = [at, 0];
      }

      weight += size;
    }
    if (start < h.len(log4)) {
      pieces = h.append(pieces, [start, h.len(log4)]);
    }

    for (const item8 of h.items(h.enumerate(h.iter(pieces)))) {
      let index = item8[0];
      let from = item8[1][0];
      let to = item8[1][1];
      let text = h.json_to_string(log4.slice(from, to)) ?? "";
      if (!h.equal(h.get(this.written, index), text)) {
        hostLib.put(this.host, `logs.${index}`, h.clone(log4.slice(from, to)));
        if (index < h.len(this.written)) {
          this.written[index] = text;
        } else {
          this.written = h.append(this.written, text);
        }
      }
    }
    for (const item9 of h.items(h.range(h.len(pieces), h.len(this.written)))) {
      let index = item9;
      hostLib.remove(this.host, `logs.${index}`);
    }
    h.truncate(this.written, h.len(pieces));
    hostLib.put(this.host, "logs.n", h.integer(h.len(pieces)));
  }
  $most() {
    let limit = h.integer(Math.max(hostLib.integer(this.host, "message_limit"), 0));
    if (h.equal(limit, 0)) {
      return MOST_KEPT;
    } else {
      return Math.min(limit, MOST_KEPT);
    }
  }
  $upsert(rec) {
    let log = this.$log_mut();
    {
      const value10 = h.position(h.iter(log), (old) => h.equal(old.id, rec.id));
      if (value10 != null) {
        let at = value10;
        log[at] = rec;
      } else if (value10 == null) {
        let at = h.partition_point(log, (old) => old.at <= rec.at);
        h.insert(log, at, rec);
      }
    }
  }
  $trim_and_save(now) {
    let minutes = h.integer(Math.max(hostLib.integer(this.host, "time_cleanup_minutes"), 0));
    if (minutes > 0 && now > 0 && h.saturating_sub(now, this.last_cleanup) > 60_000) {
      this.last_cleanup = now;
      let cutoff = h.saturating_sub(now, minutes * 60_000);
      let preserve = this.$on("preserve_current_channel") ? (() => h.clone(this.current))() : undefined;
      let gone = [];
      h.retain(this.$log_mut(), (rec) => {
        let old = rec.$server() != null && rec.at < cutoff && !h.equal(preserve, h.as_str(rec.room));
        if (old) {
          gone = h.append(gone, h.clone(rec));
        }

        return !old;
      });
      for (const item11 of h.items(gone)) {
        let rec = item11;
        this.$forget_files(rec);
      }
    }

    let most = this.$most();
    let over = h.saturating_sub(h.len(this.$log()), most);
    if (over > 0) {
      let gone = h.collect(h.drain(this.$log_mut(), h.range(0, over)));
      for (const item12 of h.items(gone)) {
        let rec = item12;
        this.$forget_files(rec);
      }
    }

    this.$mark_dirty();
  }
  $forget_files(rec) {
    let keys = h.collect(h.filter_map(h.iter(rec.files), (file) => h.clone(file.kept)));
    if (h.is_empty(keys)) {
      return;
    }

    let index = hostLib.get(this.host, "files") ?? [];
    for (const item13 of h.items(keys)) {
      let key = item13;
      hostLib.remove(this.host, key);
    }
    h.retain(index, (arg14) => {
      let key = arg14[0];
      return !h.contains(keys, key);
    });
    hostLib.put(this.host, "files", index);
  }
  $rules() {
    let ids = (scope, people) => ({
      servers: h.collect(h.map(h.iter(scope.scope.servers), (named) => h.clone(named.id))),
      channels: h.collect(h.map(h.iter(scope.scope.channels), (named) => h.clone(named.id))),
      people: h.collect(h.map(h.iter(people.people.people), (person) => h.clone(person.id))),
    });
    return {
      log_deletes: this.$on("log_deletes"),
      log_edits: this.$on("log_edits"),
      ignore_bots: this.$on("ignore_bots"),
      ignore_webhooks: this.$on("ignore_webhooks"),
      ignore_self: this.$on("ignore_self"),
      ignore_self_edits: this.$on("ignore_self_edits"),
      ignore_muted_servers: this.$on("ignore_muted_guilds"),
      ignore_muted_channels: this.$on("ignore_muted_channels"),
      always_dms: this.$on("always_log_dms"),
      always_current: this.$on("always_log_current_channel"),
      cache_from_servers: this.$on("cache_messages_from_servers"),
      white: ids(this.white_scope, this.white_people),
      black: ids(this.black_scope, this.black_people),
    };
  }
  $ignored(subject, now) {
    if (
      (this.$on("ignore_muted_guilds") || this.$on("ignore_muted_channels")) &&
      h.saturating_sub(now, this.muted_at) > 300_000
    ) {
      this.muted_at = Math.max(now, 1);
      this.$ask_servers();
    }

    let rules = this.$rules();
    let world = { current: this.current };
    return rulesLib.should_ignore(rules, world, this.muted, subject);
  }
  $servers_answered(answer) {
    let value15 = answer;
    if (!(h.has(value15, "ok") && Array.isArray(value15.ok))) {
      return false;
    }
    let servers = value15.ok;
    this.muted = new rulesLib.Muted();
    for (const item16 of h.items(servers)) {
      let server = item16;
      let value17 = h.as_str(server?.["id"]);
      if (!(value17 != null)) {
        continue;
      }
      let id = value17;
      {
        let value18;
        let name;
        if (((value18 = h.as_str(server?.["name"])), value18 != null) && ((name = value18), true)) {
          h.insert(this.server_names, id, name);
        }
      }
      {
        let value19;
        let icon;
        if (
          ((value19 = h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://"))),
          value19 != null) &&
          ((icon = value19), true)
        ) {
          h.insert(this.server_icons, id, icon);
        }
      }
      if (h.equal(server?.["muted"], true)) {
        h.insert(this.muted.servers, id);
      }

      for (const item20 of h.items(h.filter_map(h.iter(h.as_array(server?.["muted_channels"])), h.as_str))) {
        let channel = item20;
        h.insert(this.muted.channels, channel);
      }
    }
    return true;
  }
  $ask_servers() {
    let answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.$servers_answered(answer);
    }
  }
  $server_label(id) {
    {
      let name = h.get(this.server_names, id);
      if (name != null) {
        return h.clone(name);
      }
    }
    let channels = [];
    for (const item23 of h.items(this.rooms)) {
      let room = item23[0];
      let info = item23[1];
      if (
        h.is_some_and(textLib.room_parts(room), (arg24) => {
          let server = arg24[0];
          return h.equal(server, id);
        })
      ) {
        channels = h.append(channels, info);
      }
    }
    h.sort_by(channels, (a, b) => h.cmp(a.name, b.name));
    {
      const value25 = h.first(channels);
      if (value25 != null) {
        let first = value25;
        return `Server with #${first.name}`;
      } else if (value25 == null) {
        return `Server ${id}`;
      }
    }
  }
  $load_rooms() {
    try {
      let value26;
      let rooms;
      if (
        ((value26 = this.host.ask("rooms.list", { limit: 400 }, "rooms")),
        value26 != null && h.has(value26, "ok") && Array.isArray(value26.ok)) &&
        ((rooms = value26.ok), true)
      ) {
        this.rooms = h.dictionary(
          h.filter_map(h.iter(rooms), (room) => {
            try {
              return [
                h.requireValue(h.as_str(room?.["id"])),
                Object.assign(new RoomInfo(), {
                  name: h.as_str(room?.["name"]) ?? "",
                  dm: h.equal(room?.["dm"], true),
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
  $room_label(room) {
    const value27 = h.get(this.rooms, room);
    if (
      value27 != null &&
      (() => {
        let info = value27;
        return info.dm;
      })()
    ) {
      let info = value27;
      return `${info.name}'s DMs`;
    } else if (value27 != null) {
      let info = value27;
      return h.clone(info.name);
    } else if (value27 == null) {
      return "";
    }
  }
  $place_of(rec) {
    let value28 = h.get(this.rooms, rec.room);
    if (!(value28 != null)) {
      return (
        h.map(
          h.and_then(rec.$server(), (server) => h.get(this.server_names, server)),
          (server) => `From ${server}`,
        ) ?? ""
      );
    }
    let info = value28;
    if (info.dm) {
      return `From ${info.name}'s DMs`;
    }

    {
      const value29 = h.and_then(rec.$server(), (server) => h.get(this.server_names, server));
      if (value29 != null) {
        let server = value29;
        return `From #${info.name} in ${server}`;
      } else if (value29 == null) {
        return `From #${info.name}`;
      }
    }
  }
  $clock_offset() {
    let value30;
    let locale;
    if (
      ((value30 = this.host.ask("app.locale", {}, "locale")), value30 != null && h.has(value30, "ok")) &&
      ((locale = value30.ok), true)
    ) {
      this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
    }
  }
  $remember(id, said) {
    if (
      !h.is_empty(said.author) &&
      !h.is_empty(said.name) &&
      (h.len(this.people_seen) < 500 || h.contains_key(this.people_seen, said.author))
    ) {
      h.insert(this.people_seen, h.clone(said.author), [h.clone(said.name), h.clone(said.avatar)]);
    }

    let limit31;
    {
      const value32 = h.integer(Math.max(hostLib.integer(this.host, "cache_limit"), 0));
      if (value32 === 0) {
        limit31 = SEEN_MAX;
      } else {
        let limit = value32;
        limit31 = Math.min(limit, SEEN_MAX);
      }
    }
    if (h.insert(this.seen, h.clone(id), said) == null) {
      h.push_back(this.order, id);
    }

    while (h.len(this.order) > limit31) {
      let old = h.pop_front(this.order);
      if (old != null) {
        h.remove(this.seen, old);
      }
    }
  }
  $cache_class(said) {
    let value34 = textLib.room_parts(said.room) ?? ["", ""];
    let server = value34[0];
    let server35;
    if (h.equal(server, "@me")) {
      server35 = "";
    } else {
      server35 = server;
    }

    let on = (list, id) => !h.is_empty(id) && h.any(h.iter(list), (named) => h.equal(named.id, id));
    let whitelisted =
      this.white_people.$listed(said.author) ||
      on(this.white_scope.scope.channels, said.room) ||
      on(this.white_scope.scope.servers, server35);
    if (textLib.is_dm(said.room) || this.$on("cache_messages_from_servers") || whitelisted) {
      return true;
    } else {
      if (h.equal(this.current, h.as_str(said.room)) || h.contains(this.opened, said.room)) {
        return false;
      } else {
        return undefined;
      }
    }
  }
  $handle_create(message) {
    let said = modelLib.Said.of(message);
    {
      let strict = this.$cache_class(said);
      if (strict != null) {
        said.strict = strict;
        this.$remember(h.clone(message.id), said);
      }
    }
  }
  $handle_update(event, message) {
    let id = h.clone(message.id);
    let now = modelLib.Said.of(message);
    let known = h.clone(h.get(this.seen, id));
    let record = h.map(this.$find(id), (at) => h.clone(this.$log()[at]));
    let value37 = h.otherwise(h.clone(known), () => h.map(record, said_of_rec));
    if (!(value37 != null)) {
      {
        let strict = this.$cache_class(now);
        if (strict != null) {
          now.strict = strict;
          this.$remember(id, now);
        }
      }
      return;
    }
    let before = value37;
    now.strict = before.strict;
    now.at = before.at;
    if (!message.edited || h.equal(before.body, now.body) || h.contains(this.hiding, id)) {
      if (known != null) {
        if (!message.edited) {
          now.body = h.clone(before.body);
        }

        this.$remember(id, now);
      }

      return;
    }

    let subject = {
      room: before.room,
      author: before.author,
      own: before.own || event.own,
      bot: before.bot,
      webhook: before.webhook,
      ghost: false,
      from_cache: before.strict,
      edit: true,
    };
    let at = event.at;
    let ignored = this.$ignored(subject, at);
    if (known != null || record != null) {
      this.$remember(h.clone(id), h.clone(now));
    }

    if (ignored || !this.$on("save_messages")) {
      return;
    }

    let edit = { at: at, body: h.clone(before.body) };
    let rec = h.otherwise(record, () => modelLib.Rec.of(id, before, "Edited"));
    rec.edits = h.append(rec.edits, edit);
    rec.body = h.clone(now.body);
    rec.name = h.clone(now.name);
    this.$upsert(rec);
    this.$trim_and_save(at);
    indexLib.redecorate();
  }
  $handle_delete(event) {
    let payload = event.payload;
    let value39 = h.map(h.as_str(payload?.["id"]), h.to_owned);
    if (!(value39 != null)) {
      return;
    }
    let id = value39;
    let loaded = h.map(h.ok(h.clone(payload?.["message"])), (message) => modelLib.Said.of(message));
    let from_cache = loaded == null;
    let record = h.map(this.$find(id), (at) => h.clone(this.$log()[at]));
    let strict = h.is_some_and(h.get(this.seen, id), (said) => said.strict);
    let said = h.otherwise(
      h.otherwise(loaded, () => h.clone(h.get(this.seen, id))),
      () => h.map(record, said_of_rec),
    );
    h.remove(this.seen, id);
    let value40 = said;
    if (!(value40 != null)) {
      return;
    }
    let said41 = value40;
    said41.strict = strict;
    if (h.remove(this.hiding, id)) {
      h.insert(this.hidden, id);
      indexLib.redecorate();
      return;
    }

    let ghost = said41.mentions_me;
    let subject = {
      room: said41.room,
      author: said41.author,
      own: said41.own,
      bot: said41.bot,
      webhook: said41.webhook,
      ghost: ghost,
      from_cache: from_cache && strict,
      edit: false,
    };
    let at = event.at;
    if (this.$ignored(subject, at) || !this.$on("save_messages")) {
      h.insert(this.hidden, id);
      indexLib.redecorate();
      return;
    }

    let status42;
    if (ghost) {
      status42 = "Ghost";
    } else {
      status42 = "Deleted";
    }

    let rec = h.otherwise(record, () => modelLib.Rec.of(id, said41, status42));
    rec.status = status42;
    rec.deleted_at = at;
    if (!h.is_empty(said41.body) || h.is_empty(rec.body)) {
      rec.body = h.clone(said41.body);
    }

    rec.mentions_me = ghost;
    if (h.is_empty(rec.files)) {
      rec.files = h.collect(
        h.map(h.iter(said41.files), (file) => Object.assign(h.clone(file), { media: "" })),
      );
    }

    if (h.equal(status42, "Deleted") && this.$on("save_images")) {
      this.$keep_files(id, said41, rec);
    }

    this.$upsert(rec);
    this.$trim_and_save(at);
    if (ghost && this.$on("notify_ghost_pings")) {
      hostLib.post("notify.send", {
        text: `Ghost ping: ${said41.name} deleted a message that mentioned you: ${uiLib.clip(modelLib.plain_words(said41.body), 200)}`,
        room: said41.room,
      });
    }

    this.$banner();
    indexLib.redecorate();
    if (this.window_open) {
      this.$draw_log();
    }
  }
  $keep_files(id, said, rec) {
    let most = h.integer(h.clamp(hostLib.integer(this.host, "attachment_size_limit_kb"), 1, 700)) * 1024;
    let wanted = h.collect(
      h.filter(
        h.map(h.split(this.host.string("attachment_file_extensions"), ","), (ext) =>
          h.trim_start_matches(ext.trim(), ".").toLowerCase(),
        ),
        (ext) => !h.is_empty(ext),
      ),
    );
    let index = hostLib.get(this.host, "files") ?? [];
    for (const item43 of h.items(h.enumerate(h.iter(said.files)))) {
      let number = item43[0];
      let file = item43[1];
      let ext =
        h.map(h.rsplit_once(file.name, "."), (arg44) => {
          let ext = arg44[1];
          return ext.toLowerCase();
        }) ?? "";
      if ((!h.is_empty(wanted) && !h.contains(wanted, ext)) || file.bytes > most || h.is_empty(file.media)) {
        continue;
      }

      let value45 = this.host.ask("media.get", { url: file.media }, "media");
      if (!(value45 != null && h.has(value45, "ok"))) {
        continue;
      }
      let got = value45.ok;
      let bytes = h.as_u64(got?.["bytes"]) ?? h.MAX;
      if (bytes > most || h.as_str(got?.["bytes_base64"]) == null) {
        continue;
      }

      let key = `file:${id}:${number}`;
      hostLib.put(this.host, key, { name: file.name, bytes_base64: got?.["bytes_base64"] });
      index = h.append(index, [h.clone(key), bytes]);
      {
        let slot = h.get_mut(rec.files, number);
        if (slot != null) {
          slot.kept = key;
        }
      }
    }
    while (
      h.sum(
        h.map(h.iter(index), (arg47) => {
          let bytes = arg47[1];
          return bytes;
        }),
      ) > FILES_BYTES &&
      !h.is_empty(index)
    ) {
      let value48 = h.remove(index, 0);
      let old = value48[0];
      hostLib.remove(this.host, old);
      for (const item49 of h.items(h.iter(this.$log_mut()))) {
        let other = item49;
        for (const item50 of h.items(other.files)) {
          let file = item50;
          if (h.equal(file.kept, h.as_str(old))) {
            file.kept = undefined;
          }
        }
      }
      for (const item51 of h.items(rec.files)) {
        let file = item51;
        if (h.equal(file.kept, h.as_str(old))) {
          file.kept = undefined;
        }
      }
    }

    hostLib.put(this.host, "files", index);
  }
  $page_size() {
    return h.integer(h.clamp(hostLib.integer(this.host, "messages_to_display_at_once"), 1, 1000));
  }
  $open_log(filter) {
    this.filter = filter;
    this.tab = "Deleted";
    this.offset = 0;
    this.selected = undefined;
    this.window_open = true;
    this.$load_rooms();
    this.$clock_offset();
    this.$draw_log();
  }
  $draw_log() {
    let drawn52;
    {
      let places = Object.assign(new Places(), { rooms: this.rooms, servers: this.server_names });
      let place = (rec) => this.$place_of(rec);
      let avatar = (person) =>
        h.map(h.get(this.people_seen, person), (arg53) => {
          let avatar = arg53[1];
          return h.clone(avatar);
        }) ?? "";
      let view = Object.assign(new viewLib.View(), {
        tab: this.tab,
        filter: this.filter,
        newest: this.$on("sort_newest"),
        offset: this.offset,
        page: this.$page_size(),
        selected: this.selected,
        where_from: this.$on("show_where_message_is_from"),
        offset_minutes: this.offset_minutes,
        names: places,
        place: place,
        avatar: avatar,
      });
      drawn52 = viewLib.draw(this.$log(), view);
    }
    this.drawn = drawn52.ids;
    uiLib.dialog(drawn52.tree);
  }
  $rec_at(row) {
    try {
      let index = h.requireValue(h.ok(h.parse(row)));
      let id = h.requireValue(h.get(this.drawn, index));
      return h.clone(h.find(h.iter(this.$log()), (rec) => h.equal(rec.id, id)));
    } catch (error) {
      return h.propagate(error);
    }
  }
  $remove_where(gone) {
    let taken = [];
    h.retain(this.$log_mut(), (rec) => {
      let go = gone(rec);
      if (go) {
        taken = h.append(taken, h.clone(rec));
      }

      return !go;
    });
    let count = h.len(taken);
    for (const item54 of h.items(taken)) {
      let rec = item54;
      h.remove(this.hidden, rec.id);
      this.$forget_files(rec);
    }
    if (count > 0) {
      this.$mark_dirty();
    }

    return count;
  }
  $clear_all() {
    let keys = hostLib.get(this.host, "files") ?? [];
    for (const item55 of h.items(keys)) {
      let key = item55[0];
      hostLib.remove(this.host, key);
    }
    hostLib.remove(this.host, "files");
    for (const item56 of h.items(h.range(0, h.len(this.written)))) {
      let index = item56;
      hostLib.remove(this.host, `logs.${index}`);
    }
    hostLib.remove(this.host, "logs.n");
    this.written = h.clear(this.written);
    this.save_due = false;
    this.log = [];
    this.hidden = h.clear(this.hidden);
    this.cleared = h.clear(this.cleared);
  }
  $ask_clear(what) {
    let body57;
    {
      const value58 = what;
      if (value58?.variant === "Visible") {
        let ids = value58.data;
        body57 = `Are you sure you want to clear ${h.len(ids)} logs`;
      } else if (value58 === "All") {
        body57 = "Are you sure you want to clear all the logs";
      } else if (value58 === "Page") {
        body57 = "Are you sure you want to clear all logs?";
      } else if (value58?.variant === "Room") {
        let room = value58.data;
        {
          let name = this.$room_label(room);
          body57 = `Are you sure you want to clear the log of ${(() => {
            if (h.is_empty(name)) {
              return "this conversation";
            } else {
              return name;
            }
          })()}?`;
        }
      }
    }
    this.clearing = what;
    uiLib.dialog(viewLib.confirm(body57));
  }
  $clear_confirmed() {
    let value59 = h.take(this.clearing, (v) => (this.clearing = undefined));
    if (!(value59 != null)) {
      return;
    }
    let what = value59;
    {
      const value60 = what;
      if (value60?.variant === "Visible") {
        let ids = value60.data;

        this.$remove_where((rec) => h.contains(ids, rec.id));
        indexLib.redecorate();
        this.$draw_log();
      } else if (value60 === "All") {
        this.$clear_all();
        indexLib.redecorate();
        this.$draw_log();
      } else if (value60 === "Page") {
        this.$clear_all();
        indexLib.redecorate();
        uiLib.clear_slot("dialog");
        uiLib.toast_icon("Cleared message log database and cache.", "trash");
      } else if (value60?.variant === "Room") {
        let room = value60.data;
        {
          let count = this.$remove_where((rec) => h.equal(rec.room, room));
          indexLib.redecorate();
          uiLib.clear_slot("dialog");
          uiLib.toast_icon(`Cleared ${count} logs`, "trash");
        }
      }
    }
    this.$banner();
  }
  $window_input(id, value) {
    {
      const value61 = id;
      if (value61 === "tab") {
        this.tab = modelLib.Status.of_tab(value);
        this.offset = 0;
        this.selected = undefined;
      } else if (value61 === "filter") {
        this.filter = value;
        this.offset = 0;
        this.selected = undefined;
      } else if (value61 === "sort") {
        let newest = !this.$on("sort_newest");
        this.host.set("sort_newest", newest);
        this.offset = 0;
      } else if (value61 === "more") {
        this.offset += Math.max(h.len(this.drawn), 1);
      } else if (value61 === "previous") {
        this.offset = h.saturating_sub(this.offset, this.$page_size());
      } else if (value61 === "import") {
        return this.$start_import();
      } else if (value61 === "clear.visible") {
        let ids = h.clone(this.drawn);
        return this.$ask_clear({ variant: "Visible", data: ids });
      } else if (value61 === "clear.all") {
        return this.$ask_clear("All");
      } else if (value61 === "clear.confirm") {
        return this.$clear_confirmed();
      } else if (value61 === "clear.cancel") {
        if (
          (() => {
            const value62 = h.take(this.clearing, (v) => (this.clearing = undefined));
            if (value62 != null && (value62 === "Page" || value62?.variant === "Room")) {
              return true;
            } else {
              return false;
            }
          })()
        ) {
          uiLib.clear_slot("dialog");
        } else {
          this.$draw_log();
        }

        return;
      } else {
        let value63;
        let row;
        if (((value63 = h.strip_prefix(id, "row.")), value63 != null) && ((row = value63), true)) {
          let value64 = this.$rec_at(row);
          if (!(value64 != null)) {
            return;
          }
          let rec = value64;
          this.selected = (() => {
            if (h.equal(this.selected, h.as_str(rec.id))) {
              return undefined;
            } else {
              return rec.id;
            }
          })();
        } else {
          let rest = h.strip_prefix(id, "save.");
          if (rest != null) {
            return this.$save_file(rest);
          } else {
            let rest = h.strip_prefix(id, "act.");
            if (rest != null) {
              return this.$act(rest, value);
            } else {
              let value67;
              let part;
              if (
                ((value67 = h.strip_prefix(id, "export.part.")), value67 != null) &&
                ((part = value67), true)
              ) {
                return this.$save_part(part);
              } else {
                return;
              }
            }
          }
        }
      }
    }
    this.$draw_log();
  }
  $save_file(rest) {
    let parts = h.split(rest, ".");
    let value68 = [parts.next(), h.and_then(parts.next(), (n) => h.ok(h.parse(n)))];
    if (!(value68[0] != null && value68[1] != null)) {
      return;
    }
    let row = value68[0];
    let number = value68[1];
    let value69 = this.$rec_at(row);
    if (!(value69 != null)) {
      return;
    }
    let rec = value69;
    let value70 = h.map(h.get(rec.files, number), (file) => h.clone(file.kept));
    if (!(value70 != null && value70 != null)) {
      return;
    }
    let key = value70;
    {
      let file = hostLib.get(this.host, key);
      if (file != null) {
        hostLib.post("files.save", { name: file?.["name"], bytes_base64: file?.["bytes_base64"] });
      }
    }
  }
  $act(rest, value) {
    let value72 = h.split_once(rest, ".");
    if (!(value72 != null)) {
      return;
    }
    let what = value72[0];
    let row = value72[1];
    let value73 = this.$rec_at(row);
    if (!(value73 != null)) {
      return;
    }
    let rec = value73;
    {
      const value74 = what;
      if (value74 === "jump") {
        {
          const value75 = this.host.ask("messages.jump_to", { room: rec.room, message: rec.id }, "jump");
          if (value75 != null && (h.has(value75, "denied") || h.has(value75, "error"))) {
            uiLib.toast("Couldn't jump to that message");
          } else {
            uiLib.clear_slot("dialog");
          }
        }
        this.window_open = false;
      } else if (value74 === "profile") {
        uiLib.clear_slot("dialog");
        this.window_open = false;
        uiLib.open_profile(rec.author, rec.$server());
      } else if (value74 === "copy") {
        let text76;
        {
          const value77 = value;
          if (value77 === "Content") {
            text76 = h.clone(rec.body);
          } else if (value77 === "User ID") {
            text76 = h.clone(rec.author);
          } else if (value77 === "Message ID") {
            text76 = viewLib.message_id(rec);
          } else if (value77 === "Channel ID") {
            text76 = rec.$channel();
          } else if (value77 === "Server ID") {
            text76 = rec.$server() ?? "";
          } else {
            return;
          }
        }
        if (h.is_empty(text76)) {
          return uiLib.toast("Nothing to copy");
        }

        {
          const value78 = h.clipboard_write(text76);
          if (!h.failed(value78)) {
            uiLib.toast_icon("Copied to clipboard", "check");
          } else if (h.failed(value78)) {
            uiLib.toast("Couldn't copy that");
          }
        }
      } else if (value74 === "delete") {
        this.selected = undefined;
        this.window_open = true;
        this.$remove_message(rec.id, true);
      } else {
      }
    }
  }
  $save_parts() {
    if (h.equal(this.host.string("export_format"), "text")) {
      let parts = [];
      let value79 = ["", 0];
      let bytes = 0;
      let text = value79[0];
      let count = value79[1];
      for (const item80 of h.items(this.$log())) {
        let rec = item80;
        let line = modelLib.line(rec, this.offset_minutes);
        const size = byteLength(line) + 1;
        if (count > 0 && bytes + size > SAVE_BYTES) {
          bytes = 0;
          parts = h.append(parts, [h.take(text, (next) => (text = next)), count]);
          count = 0;
        }

        bytes += size;
        text += line;
        text = h.append(text, "\n");
        count += 1;
      }
      parts = h.append(parts, [text, count]);
      return [parts, "txt"];
    } else {
      return [export_parts(this.$log()), "json"];
    }
  }
  static part_name(index, of, ext) {
    if (of > 1) {
      return `message-logger-logs-idb-${index + 1}.${ext}`;
    } else {
      return `message-logger-logs-idb.${ext}`;
    }
  }
  $export() {
    this.$clock_offset();
    if (h.is_empty(this.$log())) {
      return uiLib.toast("There are no logs to export");
    }

    let value81 = this.$save_parts();
    let parts = value81[0];
    let ext = value81[1];
    if (h.equal(h.len(parts), 1)) {
      let value82 = parts[0];
      let text = value82[0];
      let count = value82[1];
      this.exporting = true;
      this.host.ask("files.save", { name: Logger.part_name(0, 1, ext), text: text }, `export.saved.${count}`);
      return;
    }

    let rows = h.map(h.enumerate(h.iter(parts)), (arg83) => {
      let index = arg83[0];
      let count = arg83[1][1];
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
  $save_part(part) {
    let value84 = h.parse(part);
    if (!!h.failed(value84)) {
      return;
    }
    let index = value84;
    let value85 = this.$save_parts();
    let parts = value85[0];
    let ext = value85[1];
    let value86 = h.get(parts, index);
    if (!(value86 != null)) {
      return;
    }
    let text = value86[0];
    let count = value86[1];
    this.host.ask(
      "files.save",
      { name: Logger.part_name(index, h.len(parts), ext), text: text },
      `export.saved.${count}`,
    );
  }
  $start_import() {
    let answer = this.host.ask("files.open", { title: "Import logs", extensions: ["json"] }, "import.opened");
    if (answer != null) {
      this.$import_reply("import.opened", answer);
    }
  }
  $import_reply(tag, answer) {
    let value88;
    {
      const value89 = answer;
      if (h.has(value89, "ok")) {
        let value = value89.ok;
        value88 = h.clone(value);
      } else if (h.has(value89, "pending")) {
        return;
      } else if (h.has(value89, "denied") || h.has(value89, "error")) {
        let reason = value89.error?.message ?? value89.denied?.reason;

        this.reading = undefined;
        return uiLib.toast(`Couldn't import the logs: ${reason}`);
      } else {
        this.reading = undefined;
        return uiLib.toast("Couldn't import the logs: this Yapfast can't open files for plugins");
      }
    }
    if (h.equal(tag, "import.opened")) {
      if (!h.equal(value88?.["opened"], true)) {
        return;
      }

      let value90 = h.as_u64(value88?.["body"]);
      if (!(value90 != null)) {
        return;
      }
      let body = value90;
      if ((h.as_u64(value88?.["bytes"]) ?? 0) > IMPORT_MOST) {
        hostLib.post("http.release", { body: body });
        return uiLib.toast(
          `That file is more than ${IMPORT_MOST >> 20} MB, which is the most an import reads`,
        );
      }

      this.reading = Object.assign(new Reading(), {
        body: body,
        offset: 0,
        splitter: new splitLib.Splitter(),
        found: [],
        skipped: 0,
      });
      return this.$read_more();
    }

    if (this.$import_chunk(value88)) {
      this.$read_more();
    }
  }
  $read_more() {
    let value91;
    let reading;
    while (((value91 = this.reading), value91 != null) && ((reading = value91), true)) {
      let payload = { body: reading.body, offset: reading.offset, length: 512 * 1024 };
      {
        const value92 = this.host.ask("http.read", payload, "import.read");
        if (value92 != null && h.has(value92, "ok")) {
          let value = value92.ok;

          if (!this.$import_chunk(value)) {
            return;
          }
        } else if ((value92 != null && h.has(value92, "pending")) || value92 == null) {
          return;
        } else if (value92 != null) {
          this.reading = undefined;
          return uiLib.toast("Couldn't read the file");
        }
      }
    }
  }
  $import_chunk(value) {
    let value93 = this.reading;
    if (!(value93 != null)) {
      return false;
    }
    let reading = value93;
    let piece = h.and_then(h.as_str(value?.["data_base64"]), h.base64_decode) ?? "";
    reading.offset += h.integer(h.len(piece));
    for (const item94 of h.items(reading.splitter.$feed(piece))) {
      let text = item94;
      {
        const value95 = h.and_then(h.ok(h.json_from_slice(text)), (entry) => modelLib.from_equicord(entry));
        if (value95 != null) {
          let rec = value95;
          reading.found = h.append(reading.found, rec);
        } else if (value95 == null) {
          reading.skipped += 1;
        }
      }
    }
    if (h.len(reading.found) > MOST_KEPT * 2) {
      h.sort_by_key(reading.found, (rec) => rec.at);
      let over = h.len(reading.found) - MOST_KEPT;
      h.drain(reading.found, h.range(0, over));
    }

    if (h.equal(value?.["eof"], true) || h.is_empty(piece)) {
      this.$finish_import();
      return false;
    }

    return true;
  }
  $finish_import() {
    let value96 = h.take(this.reading, (v) => (this.reading = undefined));
    if (!(value96 != null)) {
      return;
    }
    let reading = value96;
    hostLib.post("http.release", { body: reading.body });
    let known = h.unique(h.map(h.iter(this.$log()), (rec) => h.clone(rec.id)));
    let added = 0;
    for (const item97 of h.items(reading.found)) {
      let rec = item97;
      if (h.contains(known, rec.id)) {
        continue;
      }

      h.append(this.$log_mut(), rec);
      added += 1;
    }
    let ids = [];
    let before = h.len(this.$log());
    h.retain(this.$log_mut(), (rec) => h.insert(ids, h.clone(rec.id)));
    added -= before - h.len(this.$log());
    h.sort_by(this.$log_mut(), (a, b) => h.cmp(a.at, b.at) || (() => h.cmp(a.id, b.id))());
    if (h.equal(added, 0)) {
      return uiLib.toast("No messages found in log file");
    }

    this.$trim_and_save(0);
    indexLib.redecorate();
    uiLib.toast_icon(`Successfully imported ${added} logs`, "check");
    if (this.window_open) {
      this.$draw_log();
    }
  }
  $feed_people() {
    let fresh = h.collect(
      h.map(
        h.filter(h.iter(this.people_seen), (arg99) => {
          let id = arg99[0];
          return !h.contains(this.fed, id);
        }),
        (arg98) => {
          let id = arg98[0];
          let who = arg98[1];
          return [h.clone(id), h.clone(who)];
        },
      ),
    );
    for (const item100 of h.items(fresh)) {
      let id = item100[0];
      let name = item100[1][0];
      let avatar = item100[1][1];
      this.white_people.$seen(id, name, avatar);
      this.black_people.$seen(id, name, avatar);
      h.insert(this.fed, id);
    }
  }
  $refresh_pickers() {
    this.$feed_people();
    this.white_scope.$refresh(this.host);
    this.black_scope.$refresh(this.host);
    this.white_people.$refresh(this.host);
    this.black_people.$refresh(this.host);
  }
  $draw_page() {
    let list = (title, note, groups) => {
      let rows = [uiLib.row([uiLib.caption(title)]), uiLib.row([uiLib.muted(note)])];
      rows = h.extended(
        rows,
        h.flat_map(h.iter(groups), (group) => h.clone(h.iter(group))),
      );
      return rows;
    };
    let white = [this.white_scope.$rows(""), this.white_people.$rows("")];
    let black = [this.black_scope.$rows(""), this.black_people.$rows("")];
    let build = (white101, black102) => {
      let rows = [
        uiLib.row([
          uiLib.muted(
            "Message Logger does much of the same: running both logs every message twice. Use one of them.",
          ),
        ]),
      ];
      rows = h.extended(rows, formLib.sections([SECTIONS[0], SECTIONS[1]]));
      rows = h.extended(
        rows,
        list(
          "Whitelist",
          "Always logged, ahead of every ignore rule below. A user outranks a channel, a channel a server.",
          [white101[0], white101[1]],
        ),
      );
      rows = h.extended(
        rows,
        list("Blacklist", "Never logged, unless a whitelist on a higher level keeps it.", [
          black102[0],
          black102[1],
        ]),
      );
      rows = h.extended(rows, formLib.sections([SECTIONS[2], SECTIONS[3]]));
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
      let groups103;
      {
        let value104 = white;
        let w0 = value104[0];
        let w1 = value104[1];
        let value105 = black;
        let b0 = value105[0];
        let b1 = value105[1];
        groups103 = [w0, w1, b0, b1];
      }
      let value106 = h.max_by_key(h.iter(groups103), (group) => h.sum(h.map(h.iter(group), viewLib.nodes)));
      if (!(value106 != null)) {
        break;
      }
      let longest = value106;
      if (h.len(longest) <= 3) {
        break;
      }

      let cut = h.len(longest) - 3;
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
  $page_input(id, value) {
    {
      const value107 = id;
      if (value107 === "#opened") {
        this.$refresh_pickers();
        this.muted_at = 0;
        return this.$draw_page();
      } else if (value107 === "open") {
        return this.$open_log("");
      } else if (value107 === "export") {
        return this.$export();
      } else if (value107 === "import") {
        return this.$start_import();
      } else if (value107 === "clear") {
        return this.$ask_clear("Page");
      } else {
      }
    }
    let changed =
      this.white_scope.$input(this.host, id, value) |
      this.black_scope.$input(this.host, id, value) |
      this.white_people.$input(this.host, id, value) |
      this.black_people.$input(this.host, id, value);
    let redraw = h.contains(
      [
        this.white_scope.$take_redraw(),
        this.black_scope.$take_redraw(),
        this.white_people.$take_redraw(),
        this.black_people.$take_redraw(),
      ],
      true,
    );
    if (changed || redraw) {
      this.$draw_page();
    }
  }
  $apply_look() {
    let overlay = h.equal(this.host.string("delete_style"), "overlay");
    hostLib.post("messages.retain_style", {
      red_text: !overlay,
      red_ground: overlay,
      strike: this.$on("strike_deleted"),
      faded: this.$on("fade_deleted"),
      tag: this.$on("deleted_tag"),
    });
  }
  $banner() {
    let value109 = h.filter(h.clone(this.current), (arg108) => this.$on("collapse_deleted"));
    if (!(value109 != null)) {
      return uiLib.clear_slot("banner");
    }
    let room = value109;
    let count = h
      .filter(
        h.iter(this.$log()),
        (rec) =>
          h.equal(rec.room, room) && !h.equal(rec.status, "Edited") && !h.contains(this.hidden, rec.id),
      )
      .count();
    if (h.equal(count, 0)) {
      return uiLib.clear_slot("banner");
    }

    let open = h.contains(this.expanded, room);
    let words = `${count} deleted message${(() => {
      if (h.equal(count, 1)) {
        return "";
      } else {
        return "s";
      }
    })()} ${(() => {
      if (open) {
        return "shown";
      } else {
        return "collapsed";
      }
    })()}`;
    uiLib.set_slot(
      "banner",
      uiLib.tree([
        uiLib.row([
          uiLib.with_icon(uiLib.text(words), "trash"),
          uiLib.small(
            uiLib.secondary(
              "banner.toggle",
              (() => {
                if (open) {
                  return "Hide";
                } else {
                  return "Show";
                }
              })(),
            ),
          ),
          uiLib.small(uiLib.ghost("banner.logs", "Open logs")),
        ]),
      ]),
    );
  }
  $message_info(target) {
    try {
      let id = target;
      {
        let said = h.get(this.seen, id);
        if (said != null) {
          return Object.assign(new Msg(), {
            id: id,
            room: h.clone(said.room),
            author: h.clone(said.author),
            name: h.clone(said.name),
            avatar: h.clone(said.avatar),
          });
        }
      }
      {
        let at = this.$find(id);
        if (at != null) {
          let rec = this.$log()[at];
          return Object.assign(new Msg(), {
            id: id,
            room: h.clone(rec.room),
            author: h.clone(rec.author),
            name: h.clone(rec.name),
            avatar: h.clone(rec.avatar),
          });
        }
      }
      let room = h.requireValue(h.clone(this.current));
      let value112 = this.host.ask("messages.get", { room: room, message: id }, "message");
      if (!(value112 != null && h.has(value112, "ok"))) {
        return undefined;
      }
      let found = value112.ok;
      let message = h.requireValue(h.ok(found));
      let said = modelLib.Said.of(message);
      return Object.assign(new Msg(), {
        id: id,
        room: message.room,
        author: said.author,
        name: said.name,
        avatar: said.avatar,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $named_for(kind, id, who) {
    this.$load_rooms();
    if (h.is_empty(this.server_names)) {
      this.$ask_servers();
    }

    {
      const value113 = kind;
      if (value113 === "Server") {
        return { id: id, name: this.$server_label(id), icon: h.get(this.server_icons, id) || undefined };
      } else if (value113 === "Channel") {
        let info = h.clone(h.get(this.rooms, id));
        let value114 = textLib.room_parts(id) ?? ["", ""];
        let server = value114[0];
        let name115;
        {
          const value116 = info;
          if (
            value116 != null &&
            (() => {
              let info117 = value116;
              return info117.dm;
            })()
          ) {
            let info117 = value116;
            name115 = info117.name;
          } else if (value116 != null) {
            let info118 = value116;
            {
              const value119 = h.get(this.server_names, server);
              if (value119 != null) {
                let name = value119;
                name115 = `#${info118.name} · ${name}`;
              } else if (value119 == null) {
                name115 = `#${info118.name}`;
              }
            }
          } else if (value116 == null) {
            name115 = id;
          }
        }
        return { id: id, name: name115, icon: h.get(this.server_icons, server) || undefined };
      } else if (value113 === "User") {
        return {
          id: id,
          name: h.map(who, (who120) => h.clone(who120.name)) ?? "",
          icon: h.map(who, (who121) => h.clone(who121.avatar)) ?? "",
        };
      }
    }
  }
  $toggle_list(white, kind, id, who) {
    if (h.is_empty(id)) {
      return;
    }

    let named = this.$named_for(kind, id, who);
    let value122 = (() => {
      if (white) {
        return [this.white_scope, this.black_scope, this.white_people, this.black_people];
      } else {
        return [this.black_scope, this.white_scope, this.black_people, this.white_people];
      }
    })();
    let target_scope = value122[0];
    let other_scope = value122[1];
    let target_people = value122[2];
    let other_people = value122[3];
    let listed123;
    {
      const value124 = kind;
      if (value124 === "User") {
        listed123 = target_people.$listed(id);
      } else if (value124 === "Server") {
        listed123 = h.any(h.iter(target_scope.scope.servers), (entry) => h.equal(entry.id, id));
      } else if (value124 === "Channel") {
        listed123 = h.any(h.iter(target_scope.scope.channels), (entry) => h.equal(entry.id, id));
      }
    }
    let was_other125;
    {
      const value126 = kind;
      if (value126 === "User") {
        was_other125 = other_people.$listed(id);
      } else if (value126 === "Server") {
        was_other125 = h.any(h.iter(other_scope.scope.servers), (entry) => h.equal(entry.id, id));
      } else if (value126 === "Channel") {
        was_other125 = h.any(h.iter(other_scope.scope.channels), (entry) => h.equal(entry.id, id));
      }
    }
    {
      const value127 = kind;
      if (value127 === "User") {
        if (listed123) {
          target_people.$remove(this.host, id);
        } else {
          other_people.$remove(this.host, id);
          target_people.$add_from_menu(this.host, id, named.name);
        }
      } else if (value127 === "Server" || value127 === "Channel") {
        function pick(kind128, scope) {
          const value129 = kind128;
          if (value129 === "Server") {
            return scope.scope.servers;
          } else {
            return scope.scope.channels;
          }
        }
        if (listed123) {
          h.retain(pick(kind, target_scope), (entry) => !h.equal(entry.id, id));
        } else {
          h.retain(pick(kind, other_scope), (entry) => !h.equal(entry.id, id));
          h.append(pick(kind, target_scope), named);
        }

        hostLib.put(this.host, target_scope.$name(), target_scope.scope);
        hostLib.put(this.host, other_scope.$name(), other_scope.scope);
      }
    }
    let list130;
    if (white) {
      list130 = "whitelist";
    } else {
      list130 = "blacklist";
    }

    let opposite131;
    if (white) {
      opposite131 = "blacklist";
    } else {
      opposite131 = "whitelist";
    }

    let words132;
    if (listed123) {
      words132 = `Removed the ${Kind.prototype.$word.call(kind).toLowerCase()} from the ${list130}`;
    } else {
      if (was_other125) {
        words132 = `Moved the ${Kind.prototype.$word.call(kind).toLowerCase()} from the ${opposite131} to the ${list130}`;
      } else {
        words132 = `Put the ${Kind.prototype.$word.call(kind).toLowerCase()} on the ${list130}`;
      }
    }

    uiLib.toast(words132);
    this.$draw_page();
  }
  $remove_message(target, permanent) {
    let id = target;
    let value133 = this.$find(id);
    if (!(value133 != null)) {
      return uiLib.toast("Nothing was logged for that message");
    }
    let at = value133;
    let deleted = !h.equal(this.$log()[at].status, "Edited");
    if (permanent || this.$on("permanently_remove_log_by_default")) {
      this.$remove_where((rec) => h.equal(rec.id, id));
      if (deleted) {
        h.insert(this.hidden, id);
      }
    } else {
      if (deleted) {
        h.insert(this.hidden, id);
      } else {
        h.insert(this.cleared, id);
      }
    }

    indexLib.redecorate();
    this.$banner();
    if (this.window_open) {
      this.$draw_log();
    }
  }
  $hide_from_loggers(target) {
    let value134 = this.$message_info(target);
    if (!(value134 != null)) {
      return uiLib.toast("Couldn't find that message");
    }
    let msg = value134;
    let replacement = this.host.string("hide_message_replacement");
    let replacement135;
    if (h.is_empty(replacement.trim())) {
      replacement135 = "redacted eh";
    } else {
      replacement135 = replacement;
    }

    h.insert(this.hiding, h.clone(msg.id));
    let edited = this.host.ask(
      "messages.edit",
      { room: msg.room, message: msg.id, body: replacement135 },
      "hide.edit",
    );
    if (
      (() => {
        const value136 = edited;
        if (
          value136 != null &&
          (h.has(value136, "denied") || h.has(value136, "error") || value136 === "unsupported")
        ) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      h.remove(this.hiding, msg.id);
      return uiLib.toast("Couldn't change the message, so it was left alone");
    }

    let deleted = this.host.ask("messages.delete", { room: msg.room, message: msg.id }, "hide.delete");
    if (
      (() => {
        const value137 = deleted;
        if (
          value137 != null &&
          (h.has(value137, "denied") || h.has(value137, "error") || value137 === "unsupported")
        ) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      h.remove(this.hiding, msg.id);
      uiLib.toast("Couldn't delete the message");
    }
  }
  $menu(action, target) {
    const value138 = action;
    if (value138 === "open-logs") {
      this.$open_log("");
    } else if (value138 === "history") {
      let id = target;
      let versions =
        h.map(this.$find(id), (at) =>
          h.collect(h.map(h.iter(this.$log()[at].edits), (edit) => h.clone(edit.body))),
        ) ?? [];
      let now = h.otherwise(
        h.map(h.get(this.seen, id), (said) => h.clone(said.body)),
        () => h.map(this.$find(id), (at) => h.clone(this.$log()[at].body)),
      );
      uiLib.dialog(viewLib.history(versions, now));
    } else if (value138 === "m_remove_temp") {
      this.$remove_message(target, false);
    } else if (value138 === "m_remove_perm") {
      this.$remove_message(target, true);
    } else if (value138 === "m_hide") {
      this.$hide_from_loggers(target);
    } else if (
      value138 === "m_open_channel" ||
      value138 === "m_open_user" ||
      value138 === "m_black_channel" ||
      value138 === "m_white_channel" ||
      value138 === "m_black_user" ||
      value138 === "m_white_user"
    ) {
      let value139 = this.$message_info(target);
      if (!(value139 != null)) {
        return uiLib.toast("Couldn't find that message");
      }
      let msg = value139;
      {
        const value140 = action;
        if (value140 === "m_open_channel") {
          this.$open_log(`channel:${msg.room}`);
        } else if (value140 === "m_open_user") {
          this.$open_log(`user:${msg.author}`);
        } else if (value140 === "m_black_channel") {
          this.$toggle_list(false, "Channel", msg.room, msg);
        } else if (value140 === "m_white_channel") {
          this.$toggle_list(true, "Channel", msg.room, msg);
        } else if (value140 === "m_black_user") {
          this.$toggle_list(false, "User", msg.author, msg);
        } else {
          this.$toggle_list(true, "User", msg.author, msg);
        }
      }
    } else if (value138 === "c_open") {
      this.$open_log(`channel:${target}`);
    } else if (value138 === "c_black") {
      this.$toggle_list(false, "Channel", target, undefined);
    } else if (value138 === "c_white") {
      this.$toggle_list(true, "Channel", target, undefined);
    } else if (value138 === "c_clear") {
      this.$ask_clear({ variant: "Room", data: target });
    } else if (value138 === "s_open") {
      this.$open_log(`server:${textLib.server_id(target)}`);
    } else if (value138 === "s_black") {
      this.$toggle_list(false, "Server", textLib.server_id(target), undefined);
    } else if (value138 === "s_white") {
      this.$toggle_list(true, "Server", textLib.server_id(target), undefined);
    } else if (value138 === "u_open") {
      this.$open_log(`user:${target}`);
    } else if (value138 === "u_black") {
      this.$toggle_list(false, "User", target, undefined);
    } else if (value138 === "u_white") {
      this.$toggle_list(true, "User", target, undefined);
    } else {
    }
  }
  $edits_decoration(rec, now) {
    try {
      let mode = this.host.string("inline_edits");
      if (h.equal(mode, "menu") || h.is_empty(rec.edits)) {
        return undefined;
      }

      let shown = h.integer(h.clamp(hostLib.integer(this.host, "max_edits"), 1, 50));
      let start = h.saturating_sub(h.len(rec.edits), shown);
      let readable = h.collect(
        h.map(h.iter(rec.edits.slice(start, undefined)), (edit) => modelLib.plain_words(edit.body)),
      );
      let versions = h.collect(h.map(h.iter(readable), h.as_str));
      let times = h.collect(h.map(h.iter(rec.edits), (edit) => edit.at));
      let now_words = modelLib.plain_words(
        (() => {
          if (h.is_empty(now)) {
            return h.as_str(rec.body);
          } else {
            return now;
          }
        })(),
      );
      let now141 = h.as_str(now_words);
      let diffs = this.$on("show_edit_diffs");
      let separated = diffs && this.$on("separated_diffs");
      let lines = (versions142) => {
        let rows = [];
        for (const item143 of h.items(h.enumerate(h.iter(versions142)))) {
          let index = item143[0];
          let body = item143[1];
          let next = h.get(versions142, index + 1) ?? now141;
          if (diffs) {
            let parts = diffLib.diff(body, next);
            if (separated) {
              rows = h.append(rows, diffLib.row(parts, "Original"));
            } else {
              rows = h.append(rows, diffLib.row(parts, "Both"));
            }
          } else {
            let line = uiLib.muted(`${body} (edited)`);
            rows = h.append(
              rows,
              uiLib.row([
                (() => {
                  const value144 = h.get(times, start + index);
                  if (value144 != null) {
                    let at = value144;
                    return uiLib.tip(line, `Edited ${timeLib.local_text(at, this.offset_minutes)}`);
                  } else if (value144 == null) {
                    return line;
                  }
                })(),
              ]),
            );
          }
        }
        return rows;
      };
      {
        const value145 = h.as_str(mode);
        if (value145 === "line") {
          let last = h.requireValue(h.last(versions));
          return indexLib.Decoration.annotation(`Before the edit: ${last}`, "muted").$into_answer();
        } else if (value145 === "card") {
          let rows = [uiLib.row([uiLib.caption("Earlier versions")])];
          rows = h.extended(rows, lines(versions));
          return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
        } else {
          return indexLib.Decoration.card(uiLib.tree(lines(versions))).$into_answer();
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(request) {
    try {
      let id = h.clone(request.message);
      if (h.contains(this.hidden, id)) {
        return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
      }

      let at = h.requireValue(this.$find(id));
      let rec = this.$log()[at];
      if (
        !h.equal(rec.status, "Edited") &&
        this.$on("collapse_deleted") &&
        !h.contains(this.expanded, rec.room)
      ) {
        return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
      }

      if (h.contains(this.cleared, id)) {
        return undefined;
      }

      return this.$edits_decoration(rec, request.body);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.log = this.$load_log();
    this.white_scope.$load(this.host);
    this.black_scope.$load(this.host);
    this.white_people.$load(this.host);
    this.black_people.$load(this.host);
    this.$apply_look();
    this.$clock_offset();
    this.$ask_servers();
    this.$draw_page();
    this.$banner();
    return undefined;
  }
  $deactivate(_ctx) {
    if (this.save_due) {
      this.$flush();
    }

    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "save")) {
      this.$flush();
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item146 of h.items(answers.replies)) {
      let tag = item146[0];
      let answer = item146[1];
      {
        const value147 = h.as_str(tag);
        if (value147 === "servers") {
          redraw |= this.$servers_answered(answer);
        } else if (value147 === "import.opened" || value147 === "import.read") {
          this.$import_reply(tag, answer);
        } else if (
          true &&
          (() => {
            let tag148 = value147;
            return h.starts_with(tag148, "export.saved.");
          })()
        ) {
          let tag148 = value147;

          let value149;
          let done;
          if (
            ((value149 = answer), h.has(value149, "ok")) &&
            ((done = value149.ok), true) &&
            h.equal(done?.["saved"], true)
          ) {
            let count = h.trim_start_matches(tag148, "export.saved.");
            uiLib.toast(`Successfully exported ${count} logs`);
          }
        } else {
          let tag150 = value147;

          redraw |=
            this.white_scope.$answered(tag150, answer) |
            this.black_scope.$answered(tag150, answer) |
            this.white_people.$answered(tag150, answer) |
            this.black_people.$answered(tag150, answer);
        }
      }
    }
    for (const item151 of h.items(answers.settings)) {
      let key = item151;
      {
        const value152 = h.as_str(key);
        if (
          value152 === "delete_style" ||
          value152 === "strike_deleted" ||
          value152 === "fade_deleted" ||
          value152 === "deleted_tag"
        ) {
          this.$apply_look();
        } else if (value152 === "collapse_deleted") {
          this.$banner();
          indexLib.redecorate();
        } else if (
          value152 === "inline_edits" ||
          value152 === "max_edits" ||
          value152 === "show_edit_diffs" ||
          value152 === "separated_diffs"
        ) {
          indexLib.redecorate();
        } else if (
          (value152 === "sort_newest" ||
            value152 === "show_where_message_is_from" ||
            value152 === "messages_to_display_at_once") &&
          (() => this.window_open)()
        ) {
          this.$draw_log();
        } else if (
          value152 === "message_limit" ||
          value152 === "time_cleanup_minutes" ||
          value152 === "cache_limit"
        ) {
          this.last_cleanup = 0;
          this.$trim_and_save(hostLib.now_ms());
        } else {
        }
      }
    }
    if (redraw) {
      this.$draw_page();
    }
  }
  $event(_ctx, event) {
    if (!this.$ensure_log()) {
      return undefined;
    }

    {
      const value153 = event;
      if (value153?.kind === "message_create") {
        let value154;
        let message;
        if (
          ((value154 = h.filter(h.message(event), (message) => h.starts_with(message.room, "discord:"))),
          value154 != null) &&
          ((message = value154), true)
        ) {
          this.$handle_create(message);
        }
      } else if (value153?.kind === "message_update") {
        let value155;
        let message;
        if (
          ((value155 = h.filter(h.message(event), (message) => h.starts_with(message.room, "discord:"))),
          value155 != null) &&
          ((message = value155), true)
        ) {
          this.$handle_update(event, message);
        }
      } else if (value153?.kind === "message_delete") {
        if (h.is_some_and(event.room, (room) => h.starts_with(room, "discord:"))) {
          this.$handle_delete(event);
        }
      } else if (value153?.kind === "room_selected") {
        let room = h.otherwise(h.map(event.room, h.to_owned), () =>
          h.map(h.as_str(event.payload?.["id"]), h.to_owned),
        );
        {
          let room157 = room;
          if (room157 != null) {
            h.retain(this.opened, (known) => !h.equal(known, room157));
            h.push_back(this.opened, h.clone(room157));
            while (h.len(this.opened) > OPENED) {
              h.pop_front(this.opened);
            }

            this.current = h.clone(room157);
            {
              let value158;
              let messages;
              if (
                h.starts_with(room157, "discord:") &&
                ((value158 = this.host.ask("messages.history", { room: room157, limit: 100 }, "history")),
                value158 != null && h.has(value158, "ok") && Array.isArray(value158.ok)) &&
                ((messages = value158.ok), true)
              ) {
                for (const item159 of h.items(h.filter_map(h.iter(messages), (message) => h.ok(message)))) {
                  let message = item159;
                  let id = h.clone(message.id);
                  if (!h.contains_key(this.seen, id)) {
                    this.$handle_create(message);
                  }
                }
              }
            }
            this.$banner();
          }
        }
      } else {
        const value160 = h.as_str(h.to_string(event.kind));
        if (value160 === "server_join") {
          let value161;
          let server;
          let name;
          if (
            ((value161 = [h.as_str(event.payload?.["server"]), h.as_str(event.payload?.["name"])]),
            value161[0] != null && value161[1] != null) &&
            ((server = value161[0]), true) &&
            ((name = value161[1]), true)
          ) {
            h.insert(this.server_names, server, name);
          }
        } else if (value160 === "account_ready" && (() => this.$on("clear_logs_on_restart"))()) {
          this.$clear_all();
          indexLib.redecorate();
        } else {
        }
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    this.$ensure_log();
    this.$open_log(command.options["search"] ?? "");
    return "none";
  }
  $input(_ctx, input) {
    if (!this.$ensure_log()) {
      return uiLib.toast("Couldn't read the log just now. Try again in a moment.");
    }

    {
      const value162 = input;
      if (
        value162?.kind === "dismissed" &&
        (() => {
          let slot = value162.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value162.slot;

        this.window_open = false;
        this.clearing = undefined;
      } else if (value162?.kind === "menu") {
        let action = value162.action;
        let target = value162.target;
        this.$menu(action, target);
      } else if (value162?.kind === "widget") {
        let slot = value162.slot;
        let id = value162.id;
        let value = value162.value;
        {
          const value163 = h.as_str(slot);
          if (value163 === "settings.page") {
            this.$page_input(id, value);
          } else if (value163 === "dialog") {
            this.$window_input(id, value);
          } else if (value163 === "banner") {
            const value164 = h.as_str(id);
            if (value164 === "banner.toggle") {
              {
                let value165;
                let room;
                if (
                  ((value165 = h.clone(this.current)), value165 != null) &&
                  ((room = value165), true) &&
                  !h.remove(this.expanded, room)
                ) {
                  h.insert(this.expanded, room);
                }
              }
              indexLib.redecorate();
              this.$banner();
            } else if (value164 === "banner.logs") {
              let filter = h.map(this.current, (room) => `channel:${room}`) ?? "";
              this.$open_log(filter);
            } else {
            }
          } else {
          }
        }
      } else {
      }
    }
  }
}
export class Places {
  rooms = Object.create(null);
  servers = Object.create(null);
  $channel(room) {
    return h.map(h.get(this.rooms, room), (info) => h.clone(info.name));
  }
  $server(server) {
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
  $word() {
    const value166 = this;
    if (value166 === "Server") {
      return "Server";
    } else if (value166 === "Channel") {
      return "Channel";
    } else if (value166 === "User") {
      return "User";
    }
  }
}
const plugin = Logger.default_();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
