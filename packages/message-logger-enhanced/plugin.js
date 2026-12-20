(() => {
  var { defineProperty: __defProp, getOwnPropertyNames: __getOwnPropNames, getOwnPropertyDescriptor: __getOwnPropDesc } = Object, __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toCommonJS = (from) => {
    var entry = (__moduleCache ??= /* @__PURE__ */ new WeakMap).get(from), desc;
    if (entry)
      return entry;
    if (entry = __defProp({}, "__esModule", { value: !0 }), from && typeof from === "object" || typeof from === "function") {
      for (var key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(entry, key))
          __defProp(entry, key, {
            get: __accessProp.bind(from, key),
            enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
          });
    }
    return __moduleCache.set(from, entry), entry;
  }, __moduleCache;
  var __returnValue = (v) => v;
  function __exportSetter(name, newValue) {
    this[name] = __returnValue.bind(null, newValue);
  }
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: !0,
        configurable: !0,
        set: __exportSetter.bind(all, name)
      });
  };

  // packages/message-logger-enhanced/main.js
  var exports_main = {};
  __export(exports_main, {
    DELETED_AND_EDITED: () => DELETED_AND_EDITED,
    FILES_BYTES: () => FILES_BYTES,
    IMPORT_MOST: () => IMPORT_MOST,
    Kind: () => Kind,
    LOG_BYTES: () => LOG_BYTES,
    Logger: () => Logger,
    MOST_KEPT: () => MOST_KEPT,
    Msg: () => Msg,
    OPENED: () => OPENED,
    Places: () => Places,
    Reading: () => Reading,
    RoomInfo: () => RoomInfo,
    SAVED_LOGS: () => SAVED_LOGS,
    SAVE_BYTES: () => SAVE_BYTES,
    SECTIONS: () => SECTIONS,
    SEEN_MAX: () => SEEN_MAX,
    SHARD_BYTES: () => SHARD_BYTES,
    THE_WINDOW: () => THE_WINDOW,
    WHAT_IS_LOGGED: () => WHAT_IS_LOGGED,
    WRITE_AT_ONCE: () => WRITE_AT_ONCE,
    close_file: () => close_file,
    export_parts: () => export_parts,
    said_of_rec: () => said_of_rec
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-logger-enhanced/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-logger-enhanced",
    name: "Message Logger Enhanced",
    version: "1.0.3",
    description: "Keeps deleted messages on screen and remembers edits, with ghost-ping detection, a whitelist and blacklist of servers, channels and people, saved pictures, edit diffs and a log window with search filters (user:, channel:, has:, before:). Export and import read Equicord's own log file. A port of Equicord's MessageLoggerEnhanced with the MessageLogger it builds on. Message Logger does much of the same: running both logs every message twice, so use one.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-logger-enhanced",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-logger-enhanced",
    script: "plugin.js",
    limits: { memory_pages: 512, storage_bytes: 16777216 },
    activation: { on: ["startup", "event:message_create", "event:message_update", "event:message_delete", "event:room_selected", "event:server_join", "event:account_ready", "decorate", "command", "menu"] },
    permissions: { capabilities: ["messages.read", "messages.retain", "messages.filter", "messages.send", "storage", "files.save", "files.open", "media.read", "servers.read", "people.read", "notifications", "clipboard.write"] },
    header_buttons: [
      { label: "Open logs", action: "open-logs", icon: "file" }
    ],
    menus: [
      { target: "message", label: "Message edit history", action: "history", icon: "history", when: { network: "discord" } },
      { target: "message", label: "Open logs for channel", action: "m_open_channel", icon: "search", when: { network: "discord" } },
      { target: "message", label: "Open logs for user", action: "m_open_user", icon: "search", when: { network: "discord" } },
      { target: "message", label: "Blacklist channel", action: "m_black_channel", icon: "eye-off", when: { network: "discord" } },
      { target: "message", label: "Whitelist channel", action: "m_white_channel", icon: "eye", when: { network: "discord" } },
      { target: "message", label: "Blacklist user", action: "m_black_user", icon: "eye-off", when: { network: "discord" } },
      { target: "message", label: "Whitelist user", action: "m_white_user", icon: "eye", when: { network: "discord" } },
      { target: "message", label: "Remove message (temporary)", action: "m_remove_temp", icon: "close", when: { network: "discord" } },
      { target: "message", label: "Remove message (permanent)", action: "m_remove_perm", icon: "trash", when: { network: "discord" } },
      { target: "message", label: "Delete message (hide from message loggers)", action: "m_hide", icon: "lock", when: { network: "discord", own: !0, setting: { setting: "hide_message_from_message_loggers", is: !0 } } },
      { target: "channel", label: "Open logs for channel", action: "c_open", icon: "search" },
      { target: "channel", label: "Blacklist channel", action: "c_black", icon: "eye-off" },
      { target: "channel", label: "Whitelist channel", action: "c_white", icon: "eye" },
      { target: "channel", label: "Clear message log", action: "c_clear", icon: "trash" },
      { target: "thread", label: "Open logs for channel", action: "c_open", icon: "search" },
      { target: "thread", label: "Blacklist channel", action: "c_black", icon: "eye-off" },
      { target: "thread", label: "Whitelist channel", action: "c_white", icon: "eye" },
      { target: "thread", label: "Clear message log", action: "c_clear", icon: "trash" },
      { target: "group_dm", label: "Open logs for channel", action: "c_open", icon: "search" },
      { target: "group_dm", label: "Blacklist channel", action: "c_black", icon: "eye-off" },
      { target: "group_dm", label: "Whitelist channel", action: "c_white", icon: "eye" },
      { target: "group_dm", label: "Clear message log", action: "c_clear", icon: "trash" },
      { target: "server", label: "Open logs for server", action: "s_open", icon: "search" },
      { target: "server", label: "Blacklist server", action: "s_black", icon: "eye-off" },
      { target: "server", label: "Whitelist server", action: "s_white", icon: "eye" },
      { target: "user", label: "Open logs for user", action: "u_open", icon: "search" },
      { target: "user", label: "Blacklist user", action: "u_black", icon: "eye-off" },
      { target: "user", label: "Whitelist user", action: "u_white", icon: "eye" }
    ],
    commands: [
      { name: "messagelog", description: "Open the log of deleted, edited and ghost-pinged messages", options: [{ name: "search", type: "string", description: "Filter Messages: words, or user:, channel:, server:, has:, before:, after:" }] }
    ],
    settings: [
      { key: "delete_style", type: "select", label: "Delete Style", description: "The style of deleted messages", default: "text", options: [{ value: "text", label: "Red text" }, { value: "overlay", label: "Red overlay" }] },
      { key: "strike_deleted", type: "bool", label: "Strikethrough Deleted", description: "Draw the words of deleted messages struck through", default: !1 },
      { key: "fade_deleted", type: "bool", label: "Fade Deleted", description: "Draw deleted messages faded", default: !1 },
      { key: "deleted_tag", type: "bool", label: "Deleted Tag", description: "Mark deleted messages with a deleted tag beside the time", default: !1 },
      { key: "log_deletes", type: "bool", label: "Log Deletes", description: "Whether to log deleted messages", default: !0 },
      { key: "collapse_deleted", type: "bool", label: "Collapse Deleted", description: "Whether to collapse deleted messages, similar to blocked messages. A strip over the conversation opens them.", default: !1 },
      { key: "log_edits", type: "bool", label: "Log Edits", description: "Whether to log edited messages", default: !0 },
      { key: "inline_edits", type: "select", label: "Inline Edits", description: "Whether to display edit history as part of message content, and how", default: "inline", options: [{ value: "inline", label: "Inline" }, { value: "line", label: "A line under it" }, { value: "card", label: "A card" }, { value: "menu", label: "Only in the menu" }] },
      { key: "max_edits", type: "integer", label: "Edits Shown", description: "How many earlier versions of an edited message show", default: 5, min: 1, max: 50 },
      { key: "show_edit_diffs", type: "bool", label: "Show Edit Diffs", description: "Show visual differences between edited message versions", default: !1 },
      { key: "separated_diffs", type: "bool", label: "Separated Diffs", description: "Separate addition and removals in diffs for a more readable differential", default: !1, when: { enable: { setting: "show_edit_diffs", is: !0 } } },
      { key: "save_messages", type: "bool", label: "Save Messages", description: "Whether to save the deleted and edited messages.", default: !0 },
      { key: "ignore_bots", type: "bool", label: "Ignore Bots", description: "Whether to ignore messages by bots", default: !1 },
      { key: "ignore_webhooks", type: "bool", label: "Ignore Webhooks", description: "Whether to ignore messages by webhooks", default: !1 },
      { key: "ignore_self", type: "bool", label: "Ignore Self", description: "Whether to ignore messages by yourself", default: !1 },
      { key: "ignore_self_edits", type: "bool", label: "Ignore Self Edits", description: "Whether to ignore edits by yourself", default: !1, when: { enable: { setting: "ignore_self", is: !1 } } },
      { key: "ignore_muted_guilds", type: "bool", label: "Ignore Muted Guilds", description: "Messages in muted guilds will not be logged. Whitelisted users/channels in muted guilds will still be logged.", default: !1 },
      { key: "ignore_muted_channels", type: "bool", label: "Ignore Muted Channels", description: "Messages in muted channels will not be logged. Whitelisted users/channels in muted guilds will still be logged.", default: !1 },
      { key: "always_log_dms", type: "bool", label: "Always Log Direct Messages", description: "Always log DMs", default: !0 },
      { key: "always_log_current_channel", type: "bool", label: "Always Log Current Channel", description: "Always log current selected channel. Blacklisted channels/users will still be ignored.", default: !0 },
      { key: "cache_messages_from_servers", type: "bool", label: "Cache Messages From Servers", description: "Usually only DMs, whitelisted ids and the conversations you opened are remembered. On, messages from every server are too, up to the cache limit, so more edits and deletes are caught.", default: !1 },
      { key: "cache_limit", type: "integer", label: "Cache Limit", description: "Maximum number of messages to remember. The oldest are forgotten past it. 0 means as many as fit (5000).", default: 1000, min: 0, max: 5000 },
      { key: "message_limit", type: "integer", label: "Message Limit", description: "Maximum number of messages to save. Older messages are deleted when the limit is reached. 0 means no limit (up to 5000).", default: 200, min: 0, max: 5000 },
      { key: "time_cleanup_minutes", type: "integer", label: "Time Based Cleanup Minutes", description: "Automatically remove messages from servers that are older than this many minutes. Set to 0 to disable time-based cleanup.", default: 0, min: 0, max: 5256000 },
      { key: "preserve_current_channel", type: "bool", label: "Preserve Current Channel", description: "When enabled, messages in your currently selected channel are not affected by time-based cleanup.", default: !0, when: { enable: { setting: "time_cleanup_minutes", not: 0 } } },
      { key: "clear_logs_on_restart", type: "bool", label: "Clear Logs On Restart", description: "Clear logs when Yapfast signs in to Discord.", default: !1 },
      { key: "save_images", type: "bool", label: "Save Images", description: "Save deleted attachments.", default: !1 },
      { key: "attachment_size_limit_kb", type: "integer", label: "Attachment Size Limit In Kilobytes", description: "Maximum size of an attachment in kilobytes to save. Larger attachments are not saved.", default: 512, min: 16, max: 700 },
      { key: "attachment_file_extensions", type: "string", label: "Attachment File Extensions", description: "Comma separated list of file extensions to save. Attachments with file extensions not in this list will not be saved.", default: "png,jpg,jpeg,gif,webp,mp4,webm,mp3,ogg,wav", max_length: 400 },
      { key: "permanently_remove_log_by_default", type: "bool", label: "Permanently Remove Log By Default", description: "A message menu's remove-history row deletes the log permanently.", default: !1 },
      { key: "hide_message_from_message_loggers", type: "bool", label: "Hide Message From Message Loggers", description: "Adds a message menu row to delete your own message without other loggers keeping it: it is edited to the replacement text first, then deleted. Might not be safe, use at your own risk.", default: !1 },
      { key: "hide_message_replacement", type: "string", label: "Hidden Message Replacement", description: "The message content to replace the message with when using the hide message from message loggers feature.", default: "redacted eh", max_length: 2000, when: { show: { setting: "hide_message_from_message_loggers", is: !0 } } },
      { key: "sort_newest", type: "bool", label: "Sort Newest", description: "Sort logs by newest.", default: !0 },
      { key: "show_where_message_is_from", type: "bool", label: "Show Where Message Is From", description: "Show message channel/author name and server name", default: !1 },
      { key: "messages_to_display_at_once", type: "integer", label: "Messages To Display At Once In Logs", description: "Number of messages to display at once in logs & number of messages to load when loading more messages in logs.", default: 100, min: 1, max: 1000 },
      { key: "export_format", type: "select", label: "Export Format", description: "What Export logs writes. Import logs reads the JSON file, Equicord's own format.", default: "json", options: [{ value: "json", label: "JSON" }, { value: "text", label: "Plain text" }] },
      { key: "notify_ghost_pings", type: "bool", label: "Notify On Ghost Pings", description: "Show a notification when a message that mentioned you is deleted.", default: !1 }
    ]
  };

  // kit/helpers.js
  class Sequence {
    constructor(values) {
      this.values = values, this.index = 0;
    }
    [Symbol.iterator]() {
      return this.values.slice(this.index)[Symbol.iterator]();
    }
    next() {
      return this.values[this.index++];
    }
    peek() {
      return this.values[this.index];
    }
    next_back() {
      return this.values.pop();
    }
    count() {
      return Math.max(this.values.length - this.index, 0);
    }
    nth(n) {
      return this.index += n, this.next();
    }
    enumerate() {
      return iter([...this].map((x, i) => [i, x]));
    }
    position(fn) {
      return index([...this].findIndex(fn));
    }
    rposition(fn) {
      return index([...this].findLastIndex(fn));
    }
    any(fn) {
      return [...this].some(fn);
    }
    all(fn) {
      return [...this].every(fn);
    }
    map_while(fn) {
      let a = [];
      for (let x of this) {
        let value = fn(x);
        if (value == null)
          break;
        a.push(value);
      }
      return iter(a);
    }
    filter_map(fn) {
      return iter([...this].map((x) => fn(x)).filter((x) => x != null));
    }
    flat_map(fn) {
      return iter([...this].flatMap((x) => array(fn(x))));
    }
    flatten() {
      return this.flat_map(to_owned);
    }
    find_map(fn) {
      for (let x of this) {
        let value = fn(x);
        if (value != null)
          return value;
      }
    }
    rev() {
      return iter([...this].reverse());
    }
    chain(other) {
      return iter([...this, ...array(other)]);
    }
    take(n) {
      return iter([...this].slice(0, n));
    }
    skip(n) {
      return iter([...this].slice(n));
    }
    take_while(fn) {
      return this.take(this.position((x) => !fn(x)) ?? this.count());
    }
    skip_while(fn) {
      return this.skip(this.position((x) => !fn(x)) ?? this.count());
    }
    step_by(n) {
      return iter([...this].filter((x, i) => i % n === 0));
    }
    zip(other) {
      let a = array(other);
      return iter([...this].slice(0, a.length).map((x, i) => [x, a[i]]));
    }
    sum() {
      return this.fold(0, (a, b) => a + b);
    }
    fold(init, fn) {
      return [...this].reduce(fn, init);
    }
    reduce(fn) {
      return this.count() ? [...this].reduce(fn) : void 0;
    }
    for_each(fn) {
      for (let x of this)
        fn(x);
    }
    min() {
      return this.reduce((a, b) => a < b ? a : b);
    }
    max() {
      return this.reduce((a, b) => a > b ? a : b);
    }
    min_by_key(fn) {
      return this.reduce((a, b) => fn(a) <= fn(b) ? a : b);
    }
    max_by_key(fn) {
      return this.reduce((a, b) => fn(a) > fn(b) ? a : b);
    }
    min_by(fn) {
      return this.reduce((a, b) => fn(a, b) <= 0 ? a : b);
    }
    max_by(fn) {
      return this.reduce((a, b) => fn(a, b) > 0 ? a : b);
    }
    partition(fn) {
      let yes = [], no = [];
      for (let x of this)
        (fn(x) ? yes : no).push(x);
      return [yes, no];
    }
  }
  function array(x) {
    return x == null ? [] : x instanceof Sequence ? [...x] : Array.isArray(x) ? x : ArrayBuffer.isView(x) ? Array.from(x) : [x];
  }
  function items(x) {
    return x == null ? [] : x[Symbol.iterator] ? x : Object.entries(x);
  }
  function iter(x) {
    return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
  }
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x), unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
  function range(start, end) {
    if (end === void 0 || end - start > 1e6)
      return {
        start,
        end,
        [Symbol.iterator]: function* () {
          for (let i = start;i < (end ?? 1 / 0); i++)
            yield i;
        }
      };
    return Object.assign(iter(Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i)), {
      start,
      end
    });
  }
  function clone(x) {
    if (x instanceof RegExp)
      return new RegExp(x.source, x.flags);
    if (x == null || typeof x !== "object" || x instanceof Sequence)
      return x;
    if (ArrayBuffer.isView(x))
      return x.slice();
    if (Array.isArray(x))
      return x.map(clone);
    let copy = Object.create(Object.getPrototypeOf(x));
    for (let k of Object.keys(x))
      Object.defineProperty(copy, k, {
        value: clone(x[k]),
        writable: !0,
        configurable: !0,
        enumerable: !0
      });
    return copy;
  }
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x;
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  class EarlyReturn {
    constructor(value) {
      this.value = value;
    }
  }
  function requireValue(x) {
    if (x == null || failed(x))
      throw new EarlyReturn(x);
    return x;
  }
  function propagate(x) {
    if (x instanceof EarlyReturn)
      return x.value;
    throw x;
  }
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has, first = (x) => x?.[0], last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
  var values = (x) => iter(Object.values(x));
  function insert(x, key, value) {
    if (Array.isArray(x)) {
      if (arguments.length === 2) {
        if (contains(x, key))
          return !1;
        return x.push(key), !0;
      }
      x.splice(key, 0, value);
      return;
    }
    let prev = get(x, key);
    return Object.defineProperty(x, key, { value, configurable: !0, writable: !0, enumerable: !0 }), prev;
  }
  function remove(x, k) {
    if (Array.isArray(x)) {
      let i = typeof k === "number" ? k : x.findIndex((v) => equal(v, k));
      return i >= 0 ? x.splice(i, 1)[0] : void 0;
    }
    let v = get(x, k);
    return delete x[k], v;
  }
  function entry(x, key) {
    let put = (make) => {
      if (!has(x, key))
        insert(x, key, make());
      return x[key];
    };
    return {
      $or_insert: (v) => put(() => v),
      $or_default: () => put(() => []),
      $or_insert_with: put,
      $and_modify(fn) {
        if (has(x, key))
          fn(x[key]);
        return this;
      }
    };
  }
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var push_back = append;
  var pop_front = (x) => x.shift();
  function retain(x, fn) {
    if (Array.isArray(x)) {
      let i = 0;
      for (let v of x)
        if (fn(v))
          x[i++] = v;
      x.length = i;
    } else
      for (let k of Object.keys(x))
        if (!fn(k, x[k]))
          delete x[k];
  }
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var concat = (x) => x.some(Array.isArray) ? x.flat() : x.join(""), as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_to_string = JSON.stringify;
  var json_from_slice = (x) => json(from_utf8(x));
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  function format(x, spec) {
    if (spec === "0<3")
      return String(x).padEnd(3, "0");
    if (spec === "+")
      return (x >= 0 ? "+" : "") + x;
    if (spec === "?")
      return JSON.stringify(x);
    let m = /^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(spec);
    if (!m)
      return String(x);
    let out = m[3] ? Number(x).toString(m[3] === "b" ? 2 : 16) : m[2] ? Number(x).toFixed(Number(m[2])) : String(x);
    return (m[3] === "X" ? out.toUpperCase() : out).padStart(Number(m[1]), spec.startsWith("0") ? "0" : " ");
  }
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var abs_diff = (a, b) => Math.abs(a - b);
  var div_euclid = (a, b) => Math.floor(a / b);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n)), pow = Math.pow;
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_whitespace = (x) => /^[\t\n\r\f ]$/.test(char(x)), is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
  var len_utf8 = (x) => String(x).length;
  var from_u32 = String.fromCodePoint;
  function index(i) {
    return i < 0 ? void 0 : i;
  }
  function test(p, c) {
    return typeof p === "function" ? p(c) : Array.isArray(p) ? p.includes(c) : p === c;
  }
  function find(x, p) {
    if (x instanceof Sequence) {
      while (x.count()) {
        let v = x.next();
        if (p(v))
          return v;
      }
      return;
    }
    if (typeof x !== "string")
      return x.find(p);
    if (typeof p === "string")
      return index(x.indexOf(p));
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        return i;
  }
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
      if (test(p, x[i]))
        return i;
  }
  function contains(x, y) {
    if (x instanceof Sequence)
      return x.values.includes(y);
    if (x?.start != null && x?.end != null)
      return y >= x.start && y < x.end;
    if (typeof x === "string" && typeof y !== "string")
      return find(x, y) != null;
    return Array.isArray(x) && typeof y === "object" ? x.some((v) => equal(v, y)) : x?.includes(y) ?? !1;
  }
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function trim_start_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.startsWith(p))
        x = x.slice(p.length);
      return x;
    }
    let i = 0;
    while (i < x.length && test(p, x[i]))
      i++;
    return x.slice(i);
  }
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function bytesArray(text) {
    if (typeof text !== "string")
      return [...text];
    let out = [];
    for (let c of text) {
      let n = c.codePointAt(0);
      if (n <= 127)
        out.push(n);
      else if (n < 2048)
        out.push(192 | n >> 6, 128 | n & 63);
      else if (n < 65536)
        out.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
      else
        out.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
    }
    return out;
  }
  var bytes = (x) => iter(bytesArray(x));
  function decodeUtf8(a, lossy) {
    if (!a)
      return;
    let s = "";
    for (let i = 0;i < a.length; ) {
      let first = a[i++];
      if (first <= 127) {
        s += String.fromCharCode(first);
        continue;
      }
      let count = first < 194 || first > 244 ? 0 : first < 224 ? 1 : first < 240 ? 2 : 3, code = first & 127 >> count + 1, j = 0;
      while (j < count && i < a.length) {
        let b = a[i];
        if (b < 128 || b > 191)
          break;
        if (!j && (first === 224 && b < 160 || first === 237 && b > 159 || first === 240 && b < 144 || first === 244 && b > 143))
          break;
        i++, j++, code = code * 64 + (b & 63);
      }
      if (!count || j !== count) {
        if (!lossy)
          return error("invalid UTF-8");
        code = 65533;
      }
      s += String.fromCodePoint(code);
    }
    return s;
  }
  var from_utf8 = (a) => decodeUtf8(a, !1);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  function base64_decode(s) {
    if (typeof s !== "string" || s.length % 4 === 1)
      return;
    let last = s.length;
    while (last && s[last - 1] === "=")
      last--;
    if (s.length - last > 2 || last % 4 === 1)
      return;
    let bits = 0, n = 0, i = 0, out = new Uint8Array(Math.floor(last * 3 / 4));
    for (let j = 0;j < last; j++) {
      let v = alphabet.indexOf(s[j]);
      if (v < 0)
        return;
      if (n = n << 6 | v, bits += 6, bits >= 8)
        bits -= 8, out[i++] = n >> bits & 255;
    }
    return out;
  }
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0, clipboard_write = (text) => call("clipboard.write", { text });
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var std_collections_HashMap_from = Object.fromEntries;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var and = (x, y) => x == null ? void 0 : y, zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var last_mut = last;
  var partition_point = (x, fn) => index(x.findIndex((v) => !fn(v))) ?? x.length;

  // kit/host.ts
  class Host {
    defaults = /* @__PURE__ */ new Map;
    kinds = /* @__PURE__ */ new Map;
    values = /* @__PURE__ */ new Map;
    storage = /* @__PURE__ */ new Map;
    pending = /* @__PURE__ */ new Map;
    watch;
    load(manifest) {
      for (let spec of manifest.settings ?? []) {
        let first = spec.options?.[0], fallback = spec.type === "select" ? first && typeof first === "object" && "value" in first ? first.value : first : spec.type === "bool" ? !1 : spec.type === "list" ? [] : ["integer", "number"].includes(spec.type) ? spec.min ?? 0 : "";
        this.defaults.set(spec.key, spec.default ?? fallback ?? null), this.kinds.set(spec.key, spec.type);
      }
      let reply = call("settings.on_change");
      if (reply !== "unsupported" && "pending" in reply)
        this.watch = reply.pending.tag;
    }
    absorb({ results }) {
      let settings = [], replies = [];
      for (let { call: id, answer } of results) {
        let key = String(id);
        if (key === this.watch) {
          if (answer !== "unsupported" && "ok" in answer) {
            let news = answer.ok;
            for (let [name, value] of Object.entries(news?.changed ?? {}))
              this.values.set(name, value), settings.push(name);
          }
        } else if (this.pending.has(key))
          replies.push([this.pending.get(key), answer]), this.pending.delete(key);
      }
      return { settings, replies, touched: () => settings.length > 0 };
    }
    ask(method, payload, tag) {
      let reply = call(method, payload);
      if (reply !== "unsupported" && "pending" in reply) {
        this.pending.set(reply.pending.tag, tag);
        return;
      }
      return reply;
    }
    asking() {
      return this.pending.size > 0;
    }
    read_all() {
      for (let key of this.defaults.keys())
        this.setting(key);
    }
    setting(key) {
      if (!this.values.has(key)) {
        let reply = call("settings.get", { key });
        if (reply !== "unsupported" && "ok" in reply && reply.ok != null)
          this.values.set(key, reply.ok);
      }
      return this.values.get(key) ?? this.defaults.get(key);
    }
    declares(key) {
      return this.defaults.has(key);
    }
    default_of(key) {
      return this.defaults.get(key);
    }
    kind_of(key) {
      return this.kinds.get(key);
    }
    string(key) {
      let v = this.setting(key);
      return typeof v === "string" || typeof v === "number" ? String(v) : "";
    }
    boolean(key) {
      return this.setting(key) === !0;
    }
    number(key) {
      return Number(this.setting(key)) || 0;
    }
    integer(key) {
      return Math.round(this.number(key));
    }
    rows(key) {
      let v = this.setting(key);
      return Array.isArray(v) ? v.filter((row) => row && typeof row === "object" && !Array.isArray(row)) : [];
    }
    set(key, value) {
      this.values.set(key, value), post("settings.set", { key, value });
    }
    get(key) {
      if (!this.storage.has(key)) {
        let reply = call("storage.get", { key });
        if (reply !== "unsupported" && "ok" in reply)
          this.storage.set(key, reply.ok);
      }
      return clone(this.storage.get(key)) ?? void 0;
    }
    put(key, value) {
      this.storage.set(key, clone(value)), post("storage.set", { key, value });
    }
    remove(key) {
      this.storage.set(key, null), post("storage.delete", { key });
    }
  }
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  function tone_or(tone, fallback) {
    if (contains(TONES, tone))
      return tone;
    else
      return fallback;
  }
  function none_if_blank(text, most) {
    let text1 = text.trim();
    return !is_empty(text1) ? (() => clip(text1, most))() : void 0;
  }
  function redecorate() {
    post("ui.redecorate", {});
  }
  class DecorateRequest {
    room = "";
    message = "";
    author = "";
    author_name = "";
    body = "";
    body_raw = "";
    own = !1;
    pinned = !1;
    stickers = [];
    previous_message = "";
    previous_author = "";
    first_of_group = !1;
    $grouping_known() {
      return this.first_of_group || !is_empty(this.previous_message);
    }
  }
  class Mark {
    toJSON() {
      let result = { ...this };
      if (this.url == null)
        delete result.url;
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.background == null)
        delete result.background;
      return result;
    }
    text = "";
    style = "";
    url = void 0;
    tooltip = void 0;
    colour = void 0;
    background = void 0;
    static MAX = 16;
    static MAX_CHARS = 200;
    static new_(text, style) {
      return Object.assign(new Mark, { text, style });
    }
    static link(text, url) {
      return Object.assign(Mark.new_(text, "link"), { url });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    static coloured(text, colour) {
      return Mark.new_(text, "colour").$colour(colour);
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $background(colour) {
      return this.background = own_colour(colour), this;
    }
    $usable() {
      return !equal(this.style, "colour") || this.colour != null || this.background != null;
    }
  }

  class AuthorBadge {
    toJSON() {
      let result = { ...this };
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      return result;
    }
    text = "";
    tone = "";
    tooltip = void 0;
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    static pictures(images) {
      return Object.assign(new AuthorBadge, {
        tone: "accent",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    static MAX = 3;
    static MAX_CHARS = 24;
    static new_(text, tone) {
      return Object.assign(new AuthorBadge, {
        text: clip(text.trim(), AuthorBadge.MAX_CHARS),
        tone: tone === "danger" ? tone : tone_or(tone, "accent")
      });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    static icon_only(icon, tooltip, tone) {
      return is_icon(icon) ? (() => Object.assign(new AuthorBadge, {
        text: "",
        tone: tone === "danger" ? tone : tone_or(tone, "accent"),
        icon
      }).$tip(tooltip))() : void 0;
    }
    $usable() {
      return !is_empty(this.text) || !is_empty(this.icon) || !is_empty(this.images);
    }
  }

  class BadgeImage {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    tooltip = "";
    static MAX = 24;
    static new_(src, tooltip) {
      return Object.assign(new BadgeImage, { src, tooltip: clip(tooltip.trim(), 120) });
    }
  }

  class Picture {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.mention))
        delete result.mention;
      if (!this.after)
        delete result.after;
      if (!this.round)
        delete result.round;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    text = "";
    mention = "";
    after = !1;
    round = !1;
    tooltip = "";
    static MAX = 16;
    static at_text(src, words) {
      return Object.assign(new Picture, { src, text: words });
    }
    static at_mention(src, person) {
      return Object.assign(new Picture, { src, mention: person });
    }
    $after(after) {
      return this.after = after, this;
    }
    $round(round) {
      return this.round = round, this;
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280) ?? "", this;
    }
  }

  class Tooltip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.link))
        delete result.link;
      if (is_empty(this.mention))
        delete result.mention;
      return result;
    }
    link = "";
    mention = "";
    text = "";
    static MAX = 16;
    static link(link, text) {
      return Object.assign(new Tooltip, { link, text: clip(text.trim(), 280) });
    }
    static mention(person, text) {
      return Object.assign(new Tooltip, { mention: person, text: clip(text.trim(), 280) });
    }
  }

  class EmojiSwap {
    toJSON() {
      let result = { ...this };
      if (this.with == null)
        delete result.with;
      if (this.with_emoji == null)
        delete result.with_emoji;
      return result;
    }
    emoji = "";
    with = void 0;
    with_emoji = void 0;
    static MAX = 64;
    static hide(emoji) {
      return Object.assign(new EmojiSwap, { emoji });
    }
    static text(emoji, with_) {
      return Object.assign(new EmojiSwap, {
        emoji,
        with: clip(with_, 32),
        with_emoji: void 0
      });
    }
    static picture(emoji, with_emoji) {
      return Object.assign(new EmojiSwap, { emoji, with: void 0, with_emoji });
    }
  }

  class Decoration {
    toJSON() {
      let result = { ...this };
      if (this.tree == null)
        delete result.tree;
      if (this.annotation == null)
        delete result.annotation;
      if (is_empty(this.marks))
        delete result.marks;
      if (is_empty(this.author))
        delete result.author;
      if (is_empty(this.pictures))
        delete result.pictures;
      if (is_empty(this.tooltips))
        delete result.tooltips;
      if (is_empty(this.emoji))
        delete result.emoji;
      if (!this.hide)
        delete result.hide;
      if (!this.hide_media)
        delete result.hide_media;
      if (!this.blur_media)
        delete result.blur_media;
      if (is_empty(this.blur_label))
        delete result.blur_label;
      if (!this.collapse)
        delete result.collapse;
      if (!this.hide_embeds)
        delete result.hide_embeds;
      if (is_empty(this.replace))
        delete result.replace;
      if (is_empty(this.reactions))
        delete result.reactions;
      return result;
    }
    tree = void 0;
    annotation = void 0;
    marks = [];
    author = [];
    pictures = [];
    tooltips = [];
    emoji = [];
    hide = !1;
    hide_media = !1;
    blur_media = !1;
    blur_label = "";
    collapse = !1;
    hide_embeds = !1;
    replace = [];
    reactions = [];
    static BLUR_LABEL_CHARS = 24;
    static blurred(label) {
      return Object.assign(new Decoration, { blur_media: !0, blur_label: label });
    }
    static hidden_with_placeholder() {
      return Object.assign(new Decoration, { hide: !0, collapse: !0 });
    }
    static annotation(text, tone) {
      return Object.assign(new Decoration, { annotation: { text: clip(text, 280), tone } });
    }
    static annotated(annotation) {
      return Object.assign(new Decoration, { annotation: annotation.$into_value() });
    }
    $annotation_colour(colour) {
      {
        let value3, line, code;
        if ((value3 = [this.annotation, own_colour(colour)], value3[0] != null && value3[1] != null) && (line = value3[0], !0) && (code = value3[1], !0))
          line.colour = code;
      }
      return this;
    }
    static card(tree) {
      return Object.assign(new Decoration, { tree });
    }
    static author(badges) {
      return Object.assign(new Decoration, { author: collect(iter(badges)) });
    }
    $is_empty() {
      return this.tree == null && this.annotation == null && is_empty(this.marks) && is_empty(this.author) && is_empty(this.pictures) && is_empty(this.tooltips) && is_empty(this.emoji) && !this.hide && !this.hide_media && !this.blur_media && !this.collapse && !this.hide_embeds && is_empty(this.replace) && is_empty(this.reactions);
    }
    $into_answer() {
      retain(this.marks, (item) => item.$usable()), truncate(this.marks, Mark.MAX), retain(this.author, (item) => item.$usable()), truncate(this.author, AuthorBadge.MAX), truncate(this.pictures, Picture.MAX), truncate(this.tooltips, Tooltip.MAX), truncate(this.emoji, EmojiSwap.MAX), this.blur_label = (() => {
        if (this.blur_media)
          return clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS);
        else
          return "";
      })(), this.collapse &&= this.hide, retain(this.replace, (item) => item.$usable()), truncate(this.replace, TextSwap.MAX);
      for (let item4 of items(this.replace)) {
        let swap = item4;
        swap.to = clip(swap.to, TextSwap.TO_CHARS);
      }
      if (retain(this.reactions, (item) => item.$usable()), truncate(this.reactions, ReactionChip.MAX), this.$is_empty())
        return;
      else
        return ok(this);
    }
  }

  class ReactionChip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatars))
        delete result.avatars;
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    key = "";
    avatars = [];
    text = "";
    tooltip = "";
    static MAX = 20;
    static AVATARS = 8;
    static TEXT_CHARS = 24;
    static new_(key) {
      return Object.assign(new ReactionChip, { key });
    }
    $avatar(address) {
      let address5 = address.trim();
      if (len(this.avatars) < ReactionChip.AVATARS && (starts_with(address5, "https://cdn.discordapp.com/") || starts_with(address5, "https://media.discordapp.net/") || starts_with(address5, "emoji:")))
        this.avatars = append(this.avatars, address5);
      return this;
    }
    $text(text) {
      return this.text = clip(text.trim(), ReactionChip.TEXT_CHARS), this;
    }
    $tooltip(tooltip) {
      return this.tooltip = (lines(tooltip).next() ?? "").trim(), this;
    }
    $usable() {
      return !is_empty(this.key) && !(is_empty(this.avatars) && is_empty(this.text));
    }
  }

  class TextSwap {
    from = "";
    to = "";
    static MAX = 32;
    static FROM_CHARS = 500;
    static TO_CHARS = 4000;
    static new_(from, to) {
      return Object.assign(new TextSwap, { from, to });
    }
    $usable() {
      return !is_empty(this.from) && chars(this.from).count() <= TextSwap.FROM_CHARS;
    }
  }

  // kit/look.js
  function own_colour(code) {
    try {
      let hex = requireValue(strip_prefix(code.trim(), "#"));
      if (!bytes(hex).all((byte) => is_ascii_hexdigit(byte)))
        return;
      let rgb1;
      {
        let value2 = len(hex);
        if (value2 === 3)
          rgb1 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value2 === 6)
          rgb1 = hex;
        else if (value2 === 8)
          rgb1 = hex.slice(0, 6);
        else
          return;
      }
      return `#${rgb1.toLowerCase()}`;
    } catch (error) {
      return propagate(error);
    }
  }

  // kit/text.js
  var room_parts = discord_room_parts;
  var server_id = discord_server_id;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

  // kit/ui.js
  function tree(rows) {
    return { rows: collect(iter(rows)) };
  }
  function row(cells) {
    return { cells: collect(iter(cells)) };
  }
  function cell(kind, text1) {
    return { kind, text: clip(text1, 4000) };
  }
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function divider() {
    return { kind: "divider" };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
  }
  function setting(label, description, control) {
    return setting_with(label, description, [control]);
  }
  function setting_with(label, description, controls) {
    return {
      kind: "setting",
      text: clip(label, 200),
      description: clip(description, 600),
      cells: collect(iter(controls))
    };
  }
  function picker_with_icons(id, label, options, value) {
    let names = collect(map(iter(options), (arg36) => {
      let name = arg36[0];
      return as_str(name);
    })), icons = collect(map(iter(options), (arg37) => {
      let icon = arg37[1];
      return as_str(icon);
    }));
    return { kind: "dropdown", id, text: clip(label, 64), options: names, icons, value };
  }
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
  }
  function list_row(picture, name, sub, round, actions) {
    let row38 = {
      kind: "item",
      src: picture,
      text: clip(name, 200),
      description: clip(sub, 400),
      cells: collect(iter(actions))
    };
    if (round)
      row38.round = !0;
    return row38;
  }
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
  }
  var ICONS = [
    "previous",
    "play",
    "shuffle",
    "repeat",
    "repeat-one",
    "pause",
    "next",
    "stop",
    "volume",
    "volume-off",
    "music",
    "star",
    "bell",
    "pin",
    "link",
    "download",
    "refresh",
    "search",
    "settings",
    "inbox",
    "users",
    "user",
    "message",
    "image",
    "clock",
    "eye",
    "eye-off",
    "shield",
    "file",
    "sticker",
    "gif",
    "trash",
    "copy",
    "pencil",
    "plus",
    "check",
    "close",
    "mic",
    "hash",
    "palette",
    "history",
    "ban",
    "at",
    "calendar",
    "globe",
    "smile",
    "forward",
    "bell-off",
    "pin-off",
    "folder",
    "headphones",
    "mic-off",
    "crown",
    "gamepad",
    "lock",
    "reply",
    "translate",
    "bold",
    "italic",
    "strikethrough",
    "code",
    "pencil-off",
    "text-case",
    "bot",
    "sparkles",
    "chevron-left",
    "chevron-right",
    "id",
    "external",
    "chain"
  ];
  function is_icon(name) {
    return contains(ICONS, name);
  }
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_muted(icon, words) {
    return with_icon(muted(words), icon);
  }
  function toned(cell45, tone) {
    return cell45.tone = cell_tone(tone), cell45;
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
  }
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
  }
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function open_profile(person, server) {
    let payload = { person };
    {
      let value60, server62;
      if ((value60 = filter(server, (server61) => !is_empty(server61)), value60 != null) && (server62 = value60, !0))
        payload.server = server62;
    }
    return answer("ui.open_profile", payload);
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }
  function answer(method, payload) {
    let value70 = call_send(method, payload);
    if (!failed(value70))
      return value70;
    else if (failed(value70)) {
      let error = value70.failure;
      return { variant: "Error", ...{ message: to_string(error) } };
    }
  }

  // packages/message-logger-enhanced/diff.js
  var MOST = 700;
  function tokens(text) {
    let out = [], at = 0;
    while (at < len(text)) {
      let rest = text.slice(at, void 0), special = starts_with(rest, "<:") || starts_with(rest, "<a:") || starts_with(rest, "<@") || starts_with(rest, "<#");
      {
        let value1, end;
        if (special && (value1 = find(rest, ">"), value1 != null) && (end = value1, !0)) {
          out = append(out, rest.slice(0, end + 1)), at += end + 1;
          continue;
        }
      }
      let len = map_or(chars(rest).next(), 1, len_utf8);
      out = append(out, rest.slice(0, len)), at += len;
    }
    return out;
  }
  function push(parts, kind, text) {
    if (is_empty(text))
      return;
    {
      let value2 = last_mut(parts);
      if (value2 != null && (() => equal(value2.kind, kind))()) {
        let last = value2;
        last.text += text;
      } else
        parts = append(parts, Object.assign(new Part, { kind, text }));
    }
  }
  function diff(old, new_) {
    let value3 = [tokens(old), tokens(new_)], old4 = value3[0], new_5 = value3[1], parts = [], prefix = zip(iter(old4), new_5).take_while((arg6) => {
      let a = arg6[0], b = arg6[1];
      return equal(a, b);
    }).count(), suffix = zip(iter(old4.slice(prefix, void 0)).rev(), iter(new_5.slice(prefix, void 0)).rev()).take_while((arg7) => {
      let a = arg7[0], b = arg7[1];
      return equal(a, b);
    }).count(), value8 = [old4.slice(prefix, len(old4) - suffix), new_5.slice(prefix, len(new_5) - suffix)], old_mid = value8[0], new_mid = value8[1];
    if (push(parts, "Same", concat(old4.slice(0, prefix))), len(old_mid) > MOST || len(new_mid) > MOST)
      push(parts, "Removed", concat(old_mid)), push(parts, "Added", concat(new_mid));
    else {
      let value9 = [len(old_mid), len(new_mid)], n = value9[0], m = value9[1], table = Array.from({ length: (n + 1) * (m + 1) }, () => 0), at = (i, j) => i * (m + 1) + j;
      for (let item10 of items(range(1, n + 1))) {
        let i = item10;
        for (let item11 of items(range(1, m + 1))) {
          let j = item11;
          table[at(i, j)] = (() => {
            if (equal(old_mid[i - 1], new_mid[j - 1]))
              return table[at(i - 1, j - 1)] + 1;
            else
              return Math.max(table[at(i - 1, j)], table[at(i, j - 1)]);
          })();
        }
      }
      let value12 = [n, m], i = value12[0], j = value12[1], back = [];
      while (i > 0 || j > 0)
        if (i > 0 && j > 0 && equal(old_mid[i - 1], new_mid[j - 1]))
          back = append(back, ["Same", old_mid[i - 1]]), i -= 1, j -= 1;
        else if (j > 0 && (equal(i, 0) || table[at(i, j - 1)] > table[at(i - 1, j)]))
          back = append(back, ["Added", new_mid[j - 1]]), j -= 1;
        else
          back = append(back, ["Removed", old_mid[i - 1]]), i -= 1;
      for (let item13 of items(iter(back).rev())) {
        let kind = item13[0], token = item13[1];
        push(parts, kind, token);
      }
    }
    return push(parts, "Same", concat(old4.slice(len(old4) - suffix, void 0))), parts;
  }
  var CELLS = 40;
  function row2(parts, view) {
    let shown = collect(filter(iter(parts), (part) => !(equal(view, "Original") && equal(part.kind, "Added")) && !(equal(view, "Updated") && equal(part.kind, "Removed"))));
    if (len(shown) > CELLS) {
      let plain = joinText(map(iter(shown), (part) => as_str(part.text)));
      return row([text(plain)]);
    }
    return row(map(iter(shown), (part) => {
      let value14 = part.kind;
      if (value14 === "Same")
        return text(part.text);
      else if (value14 === "Added")
        return toned(text(part.text), "success");
      else if (value14 === "Removed")
        return toned(text(`~~${part.text.trimEnd()}~~`), "danger");
    }));
  }

  class Part {
    kind = "Same";
    text = "";
  }

  // kit/form.js
  function sections(sections1) {
    let rows = [];
    for (let item2 of items(sections1)) {
      let title = item2[0], keys = item2[1];
      if (is_empty(keys))
        continue;
      if (!is_empty(title.trim()))
        rows = append(rows, row([caption(title)]));
      rows = append(rows, row([settings_form(keys)]));
    }
    return rows;
  }

  // packages/message-logger-enhanced/time.js
  function civil(ms) {
    let secs = Math.trunc(ms / 1000), value1 = [Math.trunc(secs / 86400), secs % 86400], days = value1[0], rest = value1[1], z = integer(days) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = integer(doy - Math.trunc((153 * mp + 2) / 5) + 1), month = integer((() => {
      if (mp < 10)
        return mp + 3;
      else
        return mp - 9;
    })()), year = yoe + era * 400 + Number(month <= 2);
    return Object.assign(new Civil, {
      year,
      month,
      day,
      hour: integer(Math.trunc(rest / 3600)),
      minute: integer(Math.trunc(rest % 3600 / 60)),
      second: integer(rest % 60),
      milli: integer(ms % 1000)
    });
  }
  function days_from_civil(year, month, day) {
    let y = year - Number(month <= 2), era = div_euclid(y, 400), yoe = y - era * 400, mp = Number((() => {
      if (month > 2)
        return month - 3;
      else
        return month + 9;
    })()), doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function iso(ms) {
    let c = civil(ms);
    return `${format(c.year, "04")}-${format(c.month, "02")}-${format(c.day, "02")}T${format(c.hour, "02")}:${format(c.minute, "02")}:${format(c.second, "02")}.${format(c.milli, "03")}Z`;
  }
  function parse_iso(text) {
    try {
      let text2 = text.trim(), value4 = (() => {
        let value3 = split_once(text2, ["T", " "]);
        if (value3 != null) {
          let date = value3[0], time = value3[1];
          return [date, time];
        } else if (value3 == null)
          return [text2, void 0];
      })(), date = value4[0], time = value4[1], parts = split(date, ["-", "/"]), year = requireValue(ok(parse(requireValue(parts.next())))), month = requireValue(map_or(parts.next(), 1, (m) => ok(parse(m)))), day = requireValue(map_or(parts.next(), 1, (d) => ok(parse(d))));
      if (parts.next() != null || !contains(range(1, 13), month) || !contains(range(1, 32), day) || year < 1970)
        return;
      let seconds = days_from_civil(year, month, day) * 86400, milli = 0;
      {
        let time6 = time;
        if (time6 != null) {
          let value8 = (() => {
            let value7 = otherwise(find(time6, ["Z", "z", "+"]), () => rfind(time6, "-"));
            if (value7 != null) {
              let at = value7;
              return [time6.slice(0, at), time6.slice(at, void 0)];
            } else if (value7 == null)
              return [time6, ""];
          })(), clock = value8[0], offset = value8[1], value9 = split_once(clock, ".") ?? [clock, ""], clock10 = value9[0], fraction = value9[1], hms = split(clock10, ":"), hour = requireValue(ok(parse(requireValue(hms.next())))), minute = requireValue(map_or(hms.next(), 0, (m) => ok(parse(m)))), second = requireValue(map_or(hms.next(), 0, (s) => ok(parse(s))));
          if (hour > 24 || minute > 59 || second > 60)
            return;
          if (seconds += hour * 3600 + minute * 60 + second, !is_empty(fraction)) {
            let digits = joinText(chars(fraction).take(3));
            milli = requireValue(ok(parse(digits))) * pow(10, 3 - integer(len(digits)));
          }
          {
            let value11, sign;
            if ((value11 = filter(chars(offset).next(), (c) => equal(c, "+") || equal(c, "-")), value11 != null) && (sign = value11, !0)) {
              let value12 = split_once(offset.slice(1, void 0), ":") ?? [offset.slice(1, void 0), "0"], h13 = value12[0], m = value12[1], shift = requireValue(ok(parse(h13))) * 3600 + requireValue(ok(parse(m))) * 60;
              seconds -= (() => {
                if (equal(sign, "+"))
                  return shift;
                else
                  return -shift;
              })();
            }
          }
        }
      }
      return ok(Number(seconds * 1000 + milli));
    } catch (error) {
      return propagate(error);
    }
  }
  function local_text(ms, offset_minutes) {
    let shifted = integer(Math.max(integer(ms) + offset_minutes * 60000, 0)), c = civil(shifted);
    return `${format(c.year, "04")}-${format(c.month, "02")}-${format(c.day, "02")} ${format(c.hour, "02")}:${format(c.minute, "02")}`;
  }

  class Civil {
    year = 0;
    month = 0;
    day = 0;
    hour = 0;
    minute = 0;
    second = 0;
    milli = 0;
  }

  // packages/message-logger-enhanced/model.js
  function has_extension(name, wanted) {
    return is_some_and(rsplit_once(name, "."), (arg1) => {
      let ext = arg1[1];
      return contains(wanted, as_str(ext.toLowerCase()));
    });
  }
  function plain_words(text) {
    let out = "", rest = text;
    {
      let value2, open;
      while ((value2 = find(rest, "<"), value2 != null) && (open = value2, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value3 = filter(find(after, ">"), (close) => close <= 64);
        if (value3 == null) {
          out = append(out, "<"), rest = after;
          continue;
        }
        let close = value3, inside = after.slice(0, close), digits = (s) => !is_empty(s) && bytes(s).all((b) => is_ascii_digit(b)), replaced4;
        if (is_some_and(strip_prefix(inside, "@&"), digits))
          replaced4 = "@role";
        else if (is_some_and(map(strip_prefix(inside, "@"), (id) => strip_prefix(id, "!") ?? id), digits))
          replaced4 = "@user";
        else if (is_some_and(strip_prefix(inside, "#"), digits))
          replaced4 = "#channel";
        else {
          let value5, emoji;
          if ((value5 = otherwise(strip_prefix(inside, "a:"), () => strip_prefix(inside, ":")), value5 != null) && (emoji = value5, !0))
            replaced4 = map(filter(split_once(emoji, ":"), (arg7) => {
              let name = arg7[0], id = arg7[1];
              return !is_empty(name) && digits(id);
            }), (arg6) => `:${arg6[0]}:`);
          else if (is_some_and(and_then(strip_prefix(inside, "t:"), (s) => split(s, ":").next()), digits))
            replaced4 = "a time";
          else
            replaced4 = void 0;
        }
        {
          let value8 = replaced4;
          if (value8 != null)
            out += value8;
          else if (value8 == null)
            out = append(out, "<"), out += inside, out = append(out, ">");
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }
  function bare_id(id) {
    return strip_prefix(id, "d:") ?? id;
  }
  function avatar_hash(url) {
    try {
      let tail = requireValue(strip_prefix(url, "https://cdn.discordapp.com/avatars/")), file = requireValue(split_once(tail, "/"))[1];
      return filter(split(file, [".", "?"]).next(), (hash) => !is_empty(hash));
    } catch (error) {
      return propagate(error);
    }
  }
  function to_equicord(rec) {
    let id = bare_id(rec.id), channel = rec.$channel(), attachments = collect(map(iter(rec.files).enumerate(), (arg10) => {
      let n = arg10[0], file = arg10[1], value = { id: `${id}${n}`, filename: file.name, size: file.bytes };
      if (!is_empty(file.content_type))
        value.content_type = file.content_type;
      return value;
    })), author = {
      id: rec.author,
      username: (() => {
        if (is_empty(rec.username))
          return rec.name;
        else
          return rec.username;
      })(),
      globalName: rec.name,
      bot: rec.bot,
      discriminator: "0"
    };
    {
      let hash = avatar_hash(rec.avatar);
      if (hash != null)
        author.avatar = hash;
    }
    let message = {
      id,
      channel_id: channel,
      content: rec.body,
      timestamp: iso(rec.at),
      author,
      attachments,
      embeds: [],
      mentions: [],
      mention_everyone: !1,
      deleted: !equal(rec.status, "Edited"),
      editHistory: collect(map(iter(rec.edits), (edit) => ({ timestamp: iso(edit.at), content: edit.body }))),
      ghostPinged: equal(rec.status, "Ghost") || rec.mentions_me,
      type: 0
    };
    {
      let value12, server;
      if ((value12 = rec.$server(), value12 != null) && (server = value12, !0))
        message.guildId = server;
    }
    if (rec.deleted_at > 0)
      message.deletedTimestamp = iso(rec.deleted_at);
    if (rec.webhook)
      message.webhookId = id;
    return { message_id: id, channel_id: channel, status: statusName(rec.status), message };
  }
  function from_equicord(entry) {
    try {
      let message = requireValue(get(entry, "message")), id = requireValue(filter(as_str(message?.id) ?? as_str(entry?.message_id), (id) => !is_empty(id))), channel = requireValue(filter(as_str(message?.channel_id) ?? as_str(entry?.channel_id), (id13) => !is_empty(id13))), at = requireValue(parse_iso(requireValue(as_str(message?.timestamp)))), server = filter(as_str(message?.guildId) ?? as_str(message?.guild_id), (id14) => !is_empty(id14)) ?? "@me", author = message?.author, author_id = as_str(author?.id) ?? "", username = as_str(author?.username) ?? "", name = filter(as_str(author?.globalName), (name) => !is_empty(name)) ?? username, avatar15;
      {
        let value16 = as_str(author?.avatar);
        if (value16 != null && (() => starts_with(value16, "https://"))())
          avatar15 = value16;
        else if (value16 != null && (() => !is_empty(value16) && !is_empty(author_id))())
          avatar15 = `https://cdn.discordapp.com/avatars/${author_id}/${value16}.png`;
        else
          avatar15 = "";
      }
      let ghost = as_bool(message?.ghostPinged) ?? !1, edits = collect(iter(as_array(message?.editHistory)).filter_map((edit) => {
        try {
          return Object.assign(new Edit, {
            at: requireValue(parse_iso(requireValue(as_str(edit?.timestamp)))),
            body: requireValue(as_str(edit?.content))
          });
        } catch (error) {
          return propagate(error);
        }
      })), deleted = as_bool(message?.deleted) ?? !1, status17;
      {
        let value18 = as_str(entry?.status);
        if (value18 != null && value18 === "GHOST_PINGED")
          status17 = "Ghost";
        else if (value18 != null && value18 === "EDITED")
          status17 = "Edited";
        else if (value18 != null && value18 === "DELETED")
          status17 = "Deleted";
        else if ((() => ghost && deleted)())
          status17 = "Ghost";
        else if ((() => deleted)())
          status17 = "Deleted";
        else
          status17 = "Edited";
      }
      if (equal(status17, "Edited") && is_empty(edits))
        return;
      return Object.assign(new Rec, {
        id: `d:${id}`,
        room: `discord:${server}:${channel}`,
        status: status17,
        author: author_id,
        name,
        username: (() => {
          if (equal(username, name))
            return "";
          else
            return username;
        })(),
        avatar: avatar15,
        body: as_str(message?.content) ?? "",
        at,
        edits,
        deleted_at: and_then(as_str(message?.deletedTimestamp), parse_iso) ?? 0,
        bot: as_bool(author?.bot) ?? !1,
        webhook: is_some_and(as_str(message?.webhookId), (id19) => !is_empty(id19)),
        mentions_me: ghost,
        files: collect(map(iter(as_array(message?.attachments)), (file) => Object.assign(new FileRef, {
          name: as_str(file?.filename) ?? "file",
          bytes: as_u64(file?.size) ?? 0,
          content_type: as_str(file?.content_type) ?? "",
          media: "",
          kept: void 0
        })))
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function line(rec, offset_minutes) {
    let when = local_text(rec.at, offset_minutes), files20;
    if (is_empty(rec.files))
      files20 = "";
    else
      files20 = ` with files ${format(collect(map(iter(rec.files), (file) => as_str(file.name))), "?")}`;
    let edits = joinText(map(iter(rec.edits), (edit) => `
    was: ${format(edit.body, "?")}`)), what21;
    {
      let value22 = rec.status;
      if (value22 === "Deleted")
        what21 = "deleted";
      else if (value22 === "Ghost")
        what21 = "ghost pinged and deleted";
      else if (value22 === "Edited")
        what21 = "edited";
    }
    return `[${when}] ${rec.name} in ${rec.room} ${what21}: ${format(rec.body, "?")}${files20}${edits}`;
  }

  class FileRef {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.content_type))
        delete result.content_type;
      if (is_empty(this.media))
        delete result.media;
      if (this.kept == null)
        delete result.kept;
      return result;
    }
    name = "";
    bytes = 0;
    content_type = "";
    media = "";
    kept = void 0;
    $is_image() {
      return starts_with(this.content_type, "image") || has_extension(this.name, ["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif"]);
    }
    $is_video() {
      return starts_with(this.content_type, "video") || has_extension(this.name, ["mp4", "webm", "mov", "mkv"]);
    }
  }

  class Said {
    room = "";
    author = "";
    name = "";
    username = "";
    avatar = "";
    body = "";
    at = 0;
    bot = !1;
    webhook = !1;
    own = !1;
    mentions_me = !1;
    files = [];
    strict = !1;
    static of(message) {
      let author = message.author;
      return Object.assign(new Said, {
        room: clone(message.room),
        author: clone(author.id),
        name: otherwise(filter(clone(author.display_name), (name) => !is_empty(name)), () => clone(author.name)),
        username: clone(author.name),
        avatar: filter(clone(author.avatar), (avatar) => starts_with(avatar, "https://")) ?? "",
        body: (() => {
          if (is_empty(message.body_raw))
            return clone(message.body);
          else
            return clone(message.body_raw);
        })(),
        at: message.at,
        bot: author.bot,
        webhook: message.webhook,
        own: author.own,
        mentions_me: message.mentions_me,
        files: collect(map(iter(message.attachments), (file) => Object.assign(new FileRef, {
          name: clone(file.name),
          bytes: file.bytes,
          content_type: clone(file.content_type) ?? "",
          media: clone(file.media),
          kept: void 0
        }))),
        strict: !1
      });
    }
  }

  class Edit {
    at = 0;
    body = "";
  }

  class Rec {
    toJSON() {
      let result = { ...this, status: statusName(this.status) };
      if (is_empty(this.username))
        delete result.username;
      if (is_empty(this.avatar))
        delete result.avatar;
      if (is_empty(this.edits))
        delete result.edits;
      if (!this.deleted_at)
        delete result.deleted_at;
      if (!this.bot)
        delete result.bot;
      if (!this.webhook)
        delete result.webhook;
      if (!this.mentions_me)
        delete result.mentions_me;
      if (is_empty(this.files))
        delete result.files;
      return result;
    }
    id = "";
    room = "";
    status = "Deleted";
    author = "";
    name = "";
    username = "";
    avatar = "";
    body = "";
    at = 0;
    edits = [];
    deleted_at = 0;
    bot = !1;
    webhook = !1;
    mentions_me = !1;
    files = [];
    static of(id, said, status) {
      return Object.assign(new Rec, {
        id,
        room: clone(said.room),
        status,
        author: clone(said.author),
        name: clone(said.name),
        username: clone(said.username),
        avatar: clone(said.avatar),
        body: clone(said.body),
        at: said.at,
        edits: [],
        deleted_at: 0,
        bot: said.bot,
        webhook: said.webhook,
        mentions_me: said.mentions_me,
        files: collect(map(iter(said.files), (file) => Object.assign(clone(file), { media: "" })))
      });
    }
    $channel() {
      return map_or(room_parts(this.room), as_str(this.room), (arg23) => arg23[1]);
    }
    $server() {
      return filter(map(room_parts(this.room), (arg24) => arg24[0]), (server) => !equal(server, "@me"));
    }
  }
  function statusName(s) {
    return { Deleted: "DELETED", Edited: "EDITED", Ghost: "GHOST_PINGED" }[s] ?? s;
  }

  class Status {
    $tab() {
      let value25 = this;
      if (value25 === "Deleted")
        return "Deleted";
      else if (value25 === "Edited")
        return "Edited";
      else if (value25 === "Ghost")
        return "Ghost Pinged";
    }
    static of_tab(tab) {
      let value26 = tab;
      if (value26 === "Edited")
        return "Edited";
      else if (value26 === "Ghost Pinged")
        return "Ghost";
      else
        return "Deleted";
    }
  }

  // kit/people.js
  var EXCEPT = "Everyone except these", ONLY = "Only these", OPTIONS = 64, SEEN = 500;

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      if (is_empty(this.username))
        delete result.username;
      return result;
    }
    id = "";
    name = "";
    avatar = "";
    username = "";
  }

  class People {
    allow = !1;
    people = [];
    $listed(person) {
      return iter(this.people).any((listed) => equal(listed.id, person));
    }
    $covers(person) {
      return equal(this.$listed(person), this.allow);
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    list = "";
    add = "";
    search = "";
    empty_except = "";
    empty_only = "";
    nobody = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Who it counts",
        except: EXCEPT,
        only: ONLY,
        list: "People",
        add: "Add a person",
        search: "Search for a person",
        empty_except: "Nobody yet, so it counts everyone.",
        empty_only: "Nobody yet. It counts nobody until you add someone.",
        nobody: "Your friends, the people in the open conversation and the people who write while it runs show up here."
      });
    }
  }

  class Candidate {
    person = new Person;
    source = "Me";
    label = "";
  }

  class Picker {
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    default_allow = !1;
    people = new People;
    known = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    static default_() {
      return Picker.named("people");
    }
    static named(name) {
      return Object.assign(new Picker, {
        name,
        labels: Labels.default_(),
        fixed: void 0,
        default_allow: !1,
        people: new People,
        known: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.people.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.people.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(person) {
      return this.people.$covers(person);
    }
    $listed(person) {
      return this.people.$listed(person);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.people = Object.assign(new People, { allow: this.default_allow, people: [] }, host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.people.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      for (let item2 of items([
        ["account.me", "me"],
        ["people.friends", "friends"],
        ["people.members", "members"]
      ])) {
        let call = item2[0], what = item2[1];
        {
          let answer = host.ask(call, {}, this.$tag(what));
          if (answer != null)
            this.$take(what, answer);
        }
      }
    }
    $answered(tag, answer) {
      let value4 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value4 == null)
        return !1;
      let what = value4;
      return (() => {
        let value5 = what;
        if (value5 === "me" || value5 === "friends" || value5 === "members")
          return !0;
        else
          return !1;
      })() && this.$take(what, answer);
    }
    $seen(id, name, avatar) {
      let id6 = discord_person_id(id), fresh = !iter(this.known).any((known) => equal(known.person.id, id6));
      if (fresh && filter(iter(this.known), (known) => equal(known.source, "Seen")).count() >= SEEN) {
        let value7, at;
        if ((value7 = iter(this.known).position((known) => equal(known.source, "Seen")), value7 != null) && (at = value7, !0))
          remove(this.known, at);
      }
      return this.$offer(Object.assign(new Person, { id: id6, name, avatar, username: "" }), "Seen"), fresh;
    }
    $take(what, answer) {
      let value8 = answer;
      if (!has(value8, "ok"))
        return !1;
      let value = value8.ok, value10 = (() => {
        let value9 = [what, value];
        if (value9[0] === "me" && object(value9[1]))
          return ["Me", [clone(value)]];
        else if (value9[0] === "friends" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Friend", clone(all)];
        } else if (value9[0] === "members" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Member", clone(all)];
        } else
          return !1;
      })(), source = value10[0], list = value10[1];
      for (let item11 of items(list)) {
        let person = item11, value12 = filter(as_str(person?.id), (id) => !is_empty(id));
        if (value12 == null)
          continue;
        let id = value12, name = as_str(person?.display_name) ?? as_str(person?.name) ?? id;
        this.$offer(Object.assign(new Person, {
          id,
          name,
          avatar: as_str(person?.avatar) ?? "",
          username: as_str(person?.username) ?? and(as_str(person?.display_name), as_str(person?.name)) ?? ""
        }), source);
      }
      return !0;
    }
    $offer(person, source) {
      if (is_empty(person.id))
        return;
      if (person.id = discord_person_id(person.id), !starts_with(person.avatar, "https://"))
        person.avatar = clear(person.avatar);
      if (is_empty(person.name.trim()))
        person.name = `User ${person.id}`;
      if (equal(person.username, person.name))
        person.username = clear(person.username);
      {
        let value13 = find(iter(this.known), (known) => equal(known.person.id, person.id));
        if (value13 != null) {
          let known = value13;
          if (source < known.source)
            known.source = source, known.person.name = person.name;
          if (!is_empty(person.avatar))
            known.person.avatar = person.avatar;
          if (!is_empty(person.username))
            known.person.username = person.username;
        } else if (value13 == null)
          this.known = append(this.known, Object.assign(new Candidate, { label: clone(person.name), person, source }));
      }
      this.$sort();
    }
    $sort() {
      sort_by(this.known, (a, b) => cmp(a.source, b.source) || (() => cmp(a.person.name.toLowerCase(), b.person.name.toLowerCase()))());
      let count = Object.create(null);
      for (let item14 of items(this.known))
        increment(count, clone(item14.person.name), 1);
      let used = Object.create(null);
      for (let item15 of items(this.known)) {
        let known = item15, name = known.person.name;
        known.label = (() => {
          if (count[name] < 2)
            return clone(name);
          else if (!is_empty(known.person.username))
            return `${name} (@${known.person.username})`;
          else {
            let n = entry(used, clone(name)).$or_default();
            return n += 1, `${name} (${n})`;
          }
        })();
      }
    }
    $offered() {
      let find = this.finding.trim().toLowerCase(), matching = collect(filter(filter(iter(this.known), (known) => !this.people.$listed(known.person.id)), (known) => is_empty(find) || contains(known.person.name.toLowerCase(), find) || contains(known.person.username.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode16;
        if (this.people.allow)
          mode16 = labels.only;
        else
          mode16 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode16))
        ]));
      }
      let listed = this.people.people, caption17;
      if (is_empty(listed))
        caption17 = clone(labels.list);
      else
        caption17 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption17)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.people.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item18 of items(iter(listed).enumerate())) {
        let index = item18[0], person = item18[1], known = map(find(iter(this.known), (known) => equal(known.person.id, person.id)), (known) => known.person), avatar = filter(map(known, (known19) => as_str(known19.avatar)), (avatar) => !is_empty(avatar)) ?? person.avatar, username20;
        if (is_empty(person.username))
          username20 = map(known, (known21) => as_str(known21.username)) ?? "";
        else
          username20 = person.username;
        let sub22;
        if (is_empty(username20))
          sub22 = "";
        else
          sub22 = `@${username20}`;
        let shown = filter(as_str(person.name), (name25) => !is_empty(name25.trim())) ?? filter(map(known, (known24) => as_str(known24.name)), (name23) => !is_empty(name23.trim())), shown26 = map_or_else(shown, () => `User ${person.id}`, to_owned);
        rows = append(rows, row([
          list_row(avatar, shown26, sub22, !0, [ghost(`${name}.remove.${index}`, "Remove")])
        ]));
      }
      let value27 = this.$offered(), free = value27[0], more = value27[1];
      if (len(this.known) > 12)
        rows = append(rows, row([input(`${name}.find`, labels.search, this.finding)]));
      if (is_empty(free)) {
        let line28;
        if (!is_empty(this.finding.trim()))
          line28 = "Nobody matches the search.";
        else if (is_empty(this.known))
          line28 = labels.nobody;
        else
          line28 = "Nobody more to add.";
        rows = append(rows, row([muted(line28)]));
      } else {
        let options = collect(map(iter(free), (c) => [clone(c.label), clone(c.person.avatar)])), chosen = clone((find(iter(free), (c) => equal(c.label, this.choosing)) ?? free[0]).label);
        if (rows = append(rows, row([
          setting_with(labels.add, "", [
            picker_with_icons(`${name}.pick`, "", options, chosen),
            small(secondary(`${name}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(host, id, value) {
      let value29 = this.$edit(id, value);
      if (value29 === "Changed")
        return host.put(this.name, this.people), !0;
      else if (value29 === "Redraw")
        return this.redraw = !0, !1;
      else if (value29 === "None")
        return !1;
    }
    $edit(id, value) {
      let value30 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value30 == null)
        return "None";
      let rest = value30;
      {
        let value31 = rest;
        if (value31 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.people.allow))
            return "None";
          this.people.allow = allow;
        } else if (value31 === "pick")
          return this.choosing = value, "None";
        else if (value31 === "find")
          return this.finding = value, "Redraw";
        else if (value31 === "add") {
          let free = this.$offered()[0], value33 = map(find(iter(free), (c) => equal(c.label, this.choosing)) ?? first(free), (c) => clone(c.person));
          if (value33 == null)
            return "None";
          let pick = value33;
          this.people.people = append(this.people.people, pick), this.choosing = clear(this.choosing);
        } else {
          let value34 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value34 == null)
            return "None";
          let index = value34;
          if (index >= len(this.people.people))
            return "None";
          remove(this.people.people, index);
        }
      }
      return "Changed";
    }
    $add_from_menu(host, id, name) {
      if (is_empty(id) || this.people.$listed(id))
        return !1;
      let person = this.$person_for(id, name);
      {
        let value35, found;
        if (is_empty(person.name) && (value35 = host.ask("people.get", { person: id }, this.$tag("person")), value35 != null && has(value35, "ok")) && (found = value35.ok, !0) && is_object(found)) {
          if (person.name = as_str(found?.display_name) ?? as_str(found?.name) ?? "", is_empty(person.avatar))
            person.avatar = filter(as_str(found?.avatar), (a) => starts_with(a, "https://")) ?? "";
        }
      }
      return this.$list(person), host.put(this.name, this.people), !0;
    }
    $remove(host, id) {
      let before = len(this.people.people);
      if (retain(this.people.people, (person) => !equal(person.id, id)), equal(len(this.people.people), before))
        return !1;
      return host.put(this.name, this.people), !0;
    }
    $person_for(id, name) {
      let known = map(find(iter(this.known), (known) => equal(known.person.id, id)), (known) => clone(known.person)), person = otherwise(known, () => Object.assign(new Person, { id }));
      if (!is_empty(name.trim()))
        person.name = name.trim();
      return person;
    }
    $list(person) {
      if (is_empty(person.name))
        person.name = `User ${person.id}`;
      this.people.people = append(this.people.people, person);
    }
  }

  // packages/message-logger-enhanced/rules.js
  function has2(list, id) {
    return !is_empty(id) && iter(list).any((item) => equal(item, id));
  }
  function should_ignore(rules, world, muted, subject) {
    if ((() => {
      if (subject.edit)
        return !rules.log_edits;
      else
        return !rules.log_deletes;
    })())
      return !0;
    let value1 = room_parts(subject.room) ?? ["", subject.room], server = value1[0], channel = value1[1], server2;
    if (equal(server, "@me"))
      server2 = "";
    else
      server2 = server;
    let dm = is_dm(subject.room), is_current = equal(world.current, subject.room);
    if (rules.ignore_self && subject.own)
      return !0;
    if (subject.own && subject.edit && rules.ignore_self_edits)
      return !0;
    if (rules.always_dms && dm)
      return !1;
    let log_current = rules.always_current && is_current, author_white = has2(rules.white.people, subject.author), channel_white = has2(rules.white.channels, subject.room), server_white = has2(rules.white.servers, server2), author_black = has2(rules.black.people, subject.author), channel_black = has2(rules.black.channels, subject.room), server_black = has2(rules.black.servers, server2), any_white = author_white || channel_white || server_white, any_black = author_black || channel_black || server_black;
    if (rules.ignore_bots && subject.bot && !author_white)
      return !0;
    if (rules.ignore_webhooks && subject.webhook && !author_white)
      return !0;
    if (subject.ghost)
      return !1;
    if (author_white)
      return !1;
    if (author_black)
      return !0;
    if (channel_white)
      return !1;
    if (channel_black)
      return !0;
    if (log_current)
      return !1;
    if (any_white)
      return !1;
    if (subject.from_cache && !rules.cache_from_servers && !is_empty(server2) && !server_white)
      return !0;
    if (any_black && (!author_white || !channel_white))
      return !0;
    if (rules.ignore_muted_servers && !is_empty(server2) && contains(muted.servers, server2))
      return !0;
    if (rules.ignore_muted_channels && !is_empty(server2) && contains(muted.channels, channel))
      return !0;
    return !1;
  }
  class Muted {
    servers = [];
    channels = [];
  }

  // kit/scope.js
  var EXCEPT2 = "Everywhere except these", ONLY2 = "Only in these", OPTIONS2 = 64;
  class Named {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    id = "";
    name = "";
    icon = "";
  }

  class Scope {
    allow = !1;
    servers = [];
    channels = [];
    $covers(room) {
      let server = filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me")), listed = iter(this.channels).any((channel) => equal(channel.id, room)) || is_some_and(server, (server2) => iter(this.servers).any((listed) => equal(listed.id, server2)));
      if (this.allow)
        return listed;
      else
        return !listed;
    }
    $list_mut(list) {
      let value3 = list;
      if (value3 === "servers")
        return this.servers;
      else if (value3 === "channels")
        return this.channels;
      else
        return;
    }
    $list(list) {
      if (list === "servers")
        return this.servers;
      else
        return this.channels;
    }
  }

  class Labels2 {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels2, {
        mode: "Where it works",
        except: EXCEPT2,
        only: ONLY2,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker2 {
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = Object.create(null);
    rooms = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    scope = new Scope;
    loaded = !1;
    redraw = !1;
    name = "";
    labels = Labels2.default_();
    fixed = void 0;
    static default_() {
      return Picker2.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker2, {
        server_names: Object.create(null),
        server_icons: Object.create(null),
        candidates: Object.create(null),
        rooms: [],
        choosing: Object.create(null),
        finding: Object.create(null),
        scope: new Scope,
        loaded: !1,
        redraw: !1,
        name,
        labels: Labels2.default_(),
        fixed: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.scope.allow = allow, this;
    }
    $name() {
      return this.name;
    }
    $servers_tag() {
      return `${this.name}.servers`;
    }
    $answered(tag, answer) {
      return equal(tag, this.$servers_tag()) && this.$servers_answered(answer);
    }
    $load(host) {
      if (!this.loaded) {
        this.loaded = !0, this.scope = Object.assign(new Scope, host.get(this.name));
        {
          let allow = this.fixed;
          if (allow != null)
            this.scope.allow = allow;
        }
      }
    }
    $refresh(host) {
      this.rooms = (() => {
        let value6 = host.ask("rooms.list", { limit: 400 }, `${this.name}.rooms`);
        if (value6 != null && has(value6, "ok") && Array.isArray(value6.ok))
          return value6.ok;
        else
          return [];
      })();
      {
        let answer = host.ask("servers.list", {}, this.$servers_tag());
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $build() {
      let rooms = this.rooms, servers = [], channels = [], dms = [];
      for (let item8 of items(rooms)) {
        let room = item8, id = as_str(room?.id) ?? "", name = as_str(room?.name) ?? "";
        if (is_empty(id))
          continue;
        if (equal(room?.dm, !0))
          dms = append(dms, Object.assign(new Named, { id, name, icon: "" }));
        else {
          let value9, server;
          if ((value9 = as_str(room?.server), value9 != null) && (server = value9, !0)) {
            if (!iter(servers).any((known) => equal(known.id, server)))
              servers = append(servers, Object.assign(new Named, { id: server }));
            let server_name = clone(get(this.server_names, server)) ?? "", label10;
            if (is_empty(server_name))
              label10 = `#${name}`;
            else
              label10 = `#${name} · ${server_name}`;
            let icon = clone(get(this.server_icons, server)) ?? "";
            channels = append(channels, Object.assign(new Named, { id, name: label10, icon }));
          }
        }
      }
      let named = collect(map(iter(this.server_names), (arg11) => {
        let id = arg11[0], name = arg11[1];
        return Object.assign(new Named, {
          id: clone(id),
          name: clone(name),
          icon: clone(get(this.server_icons, id)) ?? ""
        });
      }));
      sort_by(named, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (let item12 of items(servers)) {
        let server = item12;
        if (!iter(named).any((known) => equal(known.id, server.id))) {
          let first = and_then(find(iter(rooms), (room) => equal(room?.server, as_str(server.id))), (room) => as_str(room?.name)) ?? "";
          named = append(named, Object.assign(server, { name: `Server with #${first}` }));
        }
      }
      channels = extended(channels, dms), this.candidates = std_collections_HashMap_from([
        ["servers", named],
        ["channels", channels]
      ]);
    }
    $servers_answered(answer) {
      let value13 = answer;
      if (!(has(value13, "ok") && Array.isArray(value13.ok)))
        return !1;
      let servers = value13.ok;
      for (let item14 of items(servers)) {
        let server = item14;
        {
          let value15, id, name;
          if ((value15 = [as_str(server?.id), as_str(server?.name)], value15[0] != null && value15[1] != null) && (id = value15[0], !0) && (name = value15[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value16, icon;
              if ((value16 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value16 != null) && (icon = value16, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $candidate(list, id) {
      try {
        return clone(find(iter(requireValue(get(this.candidates, list))), (candidate) => equal(candidate.id, id)));
      } catch (error) {
        return propagate(error);
      }
    }
    $offered(list) {
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS2);
      return [collect(iter(matching).take(OPTIONS2)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let scope = this.scope, labels = this.labels, name = this.name, mode17;
      if (scope.allow)
        mode17 = labels.only;
      else
        mode17 = labels.except;
      let rows = [];
      if (this.fixed == null)
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode17))
        ]));
      for (let item18 of items([
        ["servers", as_str(labels.servers), "a server"],
        ["channels", as_str(labels.channels), "a channel or DM"]
      ])) {
        let list = item18[0], title = item18[1], singular = item18[2], entries = scope.$list(list);
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let count19;
        if (is_empty(entries))
          count19 = title;
        else
          count19 = `${title} · ${len(entries)}`;
        if (rows = append(rows, row([caption(count19)])), is_empty(entries))
          rows = append(rows, row([
            muted((() => {
              if (scope.allow)
                return labels.empty_only;
              else
                return labels.empty_except;
            })())
          ]));
        else
          for (let item20 of items(iter(entries).enumerate())) {
            let index = item20[0], entry = item20[1];
            rows = append(rows, row([
              list_row(entry.icon, entry.name, "", equal(list, "servers"), [
                ghost(`${name}.remove.${list}.${index}`, "Remove")
              ])
            ]));
          }
        let value21 = this.$offered(list), free = value21[0], more = value21[1], finding = clone(get(this.finding, list)) ?? "";
        if (is_some_and(get(this.candidates, list), (all) => len(all) > 12))
          rows = append(rows, row([input(`${name}.find.${list}`, `Search for ${singular}`, finding)]));
        if (is_empty(free))
          rows = append(rows, row([
            muted((() => {
              if (is_empty(finding))
                return "Nothing more to add.";
              else
                return "Nothing matches the search.";
            })())
          ]));
        else {
          let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name)), label = `Add ${singular}`;
          if (rows = append(rows, row([
            setting_with(label, "", [
              picker_with_icons(`${name}.pick.${list}`, "", options, chosen),
              small(secondary(`${name}.add.${list}`, "Add"))
            ])
          ])), more > 0)
            rows = append(rows, row([muted(`${more} more: search to find them.`)]));
        }
      }
      return rows;
    }
    $input(host, id, value) {
      let value22 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value22 == null)
        return !1;
      let rest = value22;
      {
        let value23 = rest;
        if ((value23 === "mode" || value23 === "mode.block" || value23 === "mode.allow") && (() => this.fixed != null)())
          return !1;
        else if (value23 === "mode")
          this.scope.allow = equal(value, this.labels.only);
        else if (value23 === "mode.block")
          this.scope.allow = !1;
        else if (value23 === "mode.allow")
          this.scope.allow = !0;
        else {
          {
            let list = strip_prefix(rest, "pick.");
            if (list != null)
              return insert(this.choosing, list, value), !1;
          }
          {
            let list = strip_prefix(rest, "find.");
            if (list != null)
              return insert(this.finding, list, value), this.redraw = !0, !1;
          }
          {
            let list = strip_prefix(rest, "add.");
            if (list != null) {
              let chosen = clone(get(this.choosing, list)), free = this.$offered(list)[0], value28 = map(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free), (c) => clone(c));
              if (value28 == null)
                return !1;
              let pick29 = value28;
              {
                let items = this.scope.$list_mut(list);
                if (items != null)
                  items = append(items, pick29);
              }
            } else {
              let rest32 = strip_prefix(rest, "remove.");
              if (rest32 != null) {
                let value33 = split_once(rest32, ".");
                if (value33 == null)
                  return !1;
                let list = value33[0], index = value33[1], value34 = parse(index);
                if (failed(value34))
                  return !1;
                let index35 = value34;
                {
                  let value36 = this.scope.$list_mut(list);
                  if (value36 != null && (() => index35 < len(value36))())
                    remove(value36, index35);
                  else
                    return !1;
                }
              } else
                return !1;
            }
          }
        }
      }
      return host.put(this.name, this.scope), !0;
    }
  }

  // packages/message-logger-enhanced/split.js
  class Splitter {
    root = void 0;
    depth = 0;
    in_string = !1;
    escaped = !1;
    capturing = !1;
    record = [];
    $depth_of_records() {
      if (equal(this.root, 123))
        return 3;
      else
        return 2;
    }
    $feed(bytes) {
      let done = [];
      for (let item1 of items(bytes)) {
        let byte = item1;
        if (this.root == null) {
          if (is_ascii_whitespace(byte) || equal(byte, 239) || equal(byte, 187) || equal(byte, 191))
            continue;
          this.root = byte;
        }
        if (this.capturing)
          this.record = append(this.record, byte);
        if (this.in_string) {
          if (this.escaped)
            this.escaped = !1;
          else if (equal(byte, 92))
            this.escaped = !0;
          else if (equal(byte, 34))
            this.in_string = !1;
          continue;
        }
        {
          let value2 = byte;
          if (value2 === 34)
            this.in_string = !0;
          else if (value2 === 123 || value2 === 91) {
            if (this.depth += 1, !this.capturing && equal(byte, 123) && equal(this.depth, this.$depth_of_records()))
              this.capturing = !0, this.record = clear(this.record), this.record = append(this.record, byte);
          } else if (value2 === 125 || value2 === 93) {
            if (this.capturing && equal(byte, 125) && equal(this.depth, this.$depth_of_records()))
              this.capturing = !1, done = append(done, take(this.record, (next) => this.record = next));
            this.depth = saturating_sub(this.depth, 1);
          }
        }
      }
      return done;
    }
  }

  // packages/message-logger-enhanced/query.js
  var KEYS = [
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
    "during"
  ];
  function parse_word(word) {
    let trimmed = word.trim(), value2 = (() => {
      let value1 = strip_prefix(trimmed, "!");
      if (value1 != null)
        return [!0, value1];
      else if (value1 == null)
        return [!1, trimmed];
    })(), negate = value2[0], rest = value2[1];
    {
      let value3, key, value;
      if ((value3 = split_once(rest, ":"), value3 != null) && (key = value3[0], !0) && (value = value3[1], !0) && !is_empty(value) && contains(KEYS, key))
        return Object.assign(new Filter, { key, value, negate });
    }
    return error(word);
  }
  function tokenize(query) {
    let filters = [], words = [];
    for (let item4 of items(filter(split(query, " "), (word) => !is_empty(word.trim())))) {
      let word = item4;
      {
        let value5 = parse_word(word);
        if (!failed(value5))
          filters = append(filters, value5);
        else if (failed(value5)) {
          let word6 = value5.failure;
          words = append(words, word6);
        }
      }
    }
    return [filters, words];
  }
  var LINK = ["http://", "https://", "www."];
  function contains_ci(haystack, needle) {
    return contains(haystack.toLowerCase(), needle.toLowerCase());
  }
  function does_match(filter, rec, names) {
    let value = as_str(filter.value);
    {
      let value7 = as_str(filter.key);
      if (value7 === "in" || value7 === "channel") {
        let value8 = names.$channel(rec.room);
        if (value8 == null)
          return equal(rec.$channel(), value) || equal(rec.room, value);
        else if (value8 != null) {
          let name = value8;
          return equal(rec.$channel(), value) || equal(rec.room, value) || contains_ci(trim_start_matches(name, "#"), trim_start_matches(value, "#"));
        }
      } else if (value7 === "message")
        return equal(rec.id, value) || equal(bare_id(rec.id), value);
      else if (value7 === "from" || value7 === "user")
        return equal(rec.author, value) || contains_ci(rec.username, value) || contains_ci(rec.name, value);
      else if (value7 === "guild" || value7 === "server") {
        let value9 = rec.$server();
        if (value9 == null)
          return !1;
        else if (value9 != null) {
          let server = value9;
          {
            let value10 = names.$server(server);
            if (value10 == null)
              return equal(server, value);
            else if (value10 != null) {
              let name = value10;
              return equal(server, value) || contains_ci(name, value);
            }
          }
        }
      } else if (value7 === "before")
        return is_some_and(parse_iso(value), (at) => rec.at < at);
      else if (value7 === "after")
        return is_some_and(parse_iso(value), (at) => rec.at > at);
      else if (value7 === "around" || value7 === "near" || value7 === "during")
        return is_some_and(parse_iso(value), (at) => abs_diff(rec.at, at) < 86400000);
      else if (value7 === "has") {
        let value11 = value;
        if (value11 === "attachment")
          return !is_empty(rec.files);
        else if (value11 === "image")
          return iter(rec.files).any((file) => file.$is_image());
        else if (value11 === "video")
          return iter(rec.files).any((file) => file.$is_video());
        else if (value11 === "embed" || value11 === "link")
          return iter(LINK).any((link) => contains(rec.body, link));
        else
          return !1;
      } else
        return !1;
    }
  }
  function passes(query, rec, names) {
    let value12 = tokenize(query), filters = value12[0], words = value12[1];
    return iter(filters).all((filter) => !equal(does_match(filter, rec, names), filter.negate)) && iter(words).all((word) => contains_ci(rec.body, word) || iter(rec.edits).any((edit) => contains_ci(edit.body, word)));
  }

  class Filter {
    key = "";
    value = "";
    negate = !1;
  }

  // packages/message-logger-enhanced/view.js
  var TABS = ["Deleted", "Edited", "Ghost Pinged"];
  function nodes(value) {
    let value1 = value;
    if (object(value1)) {
      let map2 = value1;
      return Number(contains_key(map2, "kind") || contains_key(map2, "cells")) + map(values(map2), nodes).sum();
    } else if (Array.isArray(value1))
      return map(iter(value1), nodes).sum();
    else
      return 0;
  }
  var BUDGET = 232;
  function matching(log, tab, filter2, newest, names) {
    let found = collect(filter(iter(log), (rec) => equal(rec.status, tab) && (is_empty(filter2.trim()) || passes(filter2, rec, names))));
    if (sort_by(found, (a, b) => cmp(a.at, b.at) || (() => cmp(a.id, b.id))()), newest)
      found.reverse();
    return found;
  }
  function entry2(rec, index, view, selected, kept_files) {
    let rows = [], avatar2;
    if (is_empty(rec.avatar))
      avatar2 = view.avatar(rec.author);
    else
      avatar2 = clone(rec.avatar);
    let when = local_text(rec.at, view.offset_minutes);
    if (rows = append(rows, row([list_choice(`row.${index}`, avatar2, rec.name, when, !0, selected)])), equal(view.tab, "Edited"))
      for (let item3 of items(rec.edits)) {
        let edit = item3;
        rows = append(rows, row([
          muted(`${(() => {
            if (is_empty(edit.body))
              return "(no text)";
            else
              return plain_words(edit.body);
          })()} (${local_text(edit.at, view.offset_minutes)})`)
        ]));
      }
    if (rows = append(rows, row([
      (() => {
        if (is_empty(rec.body))
          return muted("(no text)");
        else
          return text(plain_words(rec.body));
      })()
    ])), !equal(view.tab, "Edited") && !is_empty(rec.edits))
      rows = append(rows, row([
        muted(`Edited ${len(rec.edits)} time${(() => {
          if (equal(len(rec.edits), 1))
            return "";
          else
            return "s";
        })()} before it went`)
      ]));
    if (view.where_from) {
      let place = view.place(rec);
      if (!is_empty(place))
        rows = append(rows, row([
          (() => {
            if (equal(rec.status, "Edited"))
              return muted(place);
            else
              return toned(text(place), "danger");
          })()
        ]));
    }
    if (!is_empty(rec.files))
      if (selected && kept_files)
        for (let item4 of items(iter(rec.files).enumerate())) {
          let n = item4[0], file = item4[1], sub5;
          if (file.kept != null)
            sub5 = "Saved";
          else
            sub5 = "Not saved";
          let save6;
          if (file.kept != null)
            save6 = [ghost(`save.${index}.${n}`, "Save")];
          else
            save6 = [];
          rows = append(rows, row([list_row("", file.name, sub5, !1, save6)]));
        }
      else {
        let names = collect(map(iter(rec.files), (file) => as_str(file.name)));
        rows = append(rows, row([icon_muted("file", names.join(", "))]));
      }
    if (selected)
      rows = append(rows, row([
        small(secondary(`act.jump.${index}`, "Jump to message")),
        small(secondary(`act.profile.${index}`, "Open user profile")),
        dropdown(`act.copy.${index}`, "", ["Copy", "Content", "User ID", "Message ID", "Channel ID", "Server ID"], "Copy"),
        small(danger(`act.delete.${index}`, "Delete log"))
      ]));
    return rows;
  }
  function draw(log, view) {
    let found = matching(log, view.tab, view.filter, view.newest, view.names), visible_all_tabs = filter(iter(log), (rec) => is_empty(view.filter.trim()) || passes(view.filter, rec, view.names)).count(), tab_words = Status.prototype.$tab.call(view.tab), rows = [
      row([segmented("tab", TABS, tab_words)]),
      row([input("filter", "Filter Messages", view.filter)])
    ], ids = [], budget = BUDGET;
    if (is_empty(log)) {
      if (rows = append(rows, row([
        empty_state("inbox", "Empty eh", "Deleted and edited messages show up here as they happen.")
      ])), is_empty(view.filter.trim()))
        rows = append(rows, row([secondary("import", "Import logs")]));
    } else if (is_empty(found)) {
      let others = collect(filter(iter(TABS), (tab) => !equal(tab, tab_words)));
      rows = append(rows, row([
        empty_state("search", `No results in ${tab_words}.`, `Maybe try ${others[0]} or ${others[1]}`)
      ]));
    }
    let start = Math.min(view.offset, len(found)), drawn = 0;
    for (let item7 of items(iter(found).skip(start).take(Math.max(view.page, 1)))) {
      let rec = item7, index = len(ids), selected = equal(view.selected, as_str(rec.id)), part = entry2(rec, index, view, selected, !0), cost = map(iter(part), nodes).sum();
      if (cost > budget)
        break;
      budget -= cost, rows = extended(rows, part), ids = append(ids, clone(rec.id)), drawn += 1;
    }
    let end = start + drawn;
    if (start > 0 || end < len(found)) {
      let pager = [muted(`Showing ${start + 1}–${end} of ${len(found)}`)];
      if (start > 0)
        pager = append(pager, at_end(small(secondary("previous", "Previous"))));
      if (end < len(found))
        pager = append(pager, at_end(small(secondary("more", "Load more"))));
      rows = append(rows, row(pager));
    }
    return rows = append(rows, row([
      small(secondary("sort", (() => {
        if (view.newest)
          return "Sort Oldest First";
        else
          return "Sort Newest First";
      })())),
      at_end(enabled(small(danger("clear.visible", "Clear visible logs")), !is_empty(ids))),
      at_end(small(danger("clear.all", "Clear all logs")))
    ])), Object.assign(new Drawn, {
      tree: tree(rows),
      ids,
      matching: len(found),
      visible_all_tabs
    });
  }
  function history(rec_versions, now) {
    let versions = clone(rec_versions);
    {
      let now9 = now;
      if (now9 != null)
        versions = append(versions, now9);
    }
    let last = len(versions), first = saturating_sub(last, 8), panes = collect(map(iter(versions).enumerate().skip(first), (arg10) => {
      let index = arg10[0], body = arg10[1], label11;
      if (equal(index + 1, last) && now != null)
        label11 = "Current";
      else
        label11 = `Version ${index + 1}`;
      return { label: label11, rows: [row([text(plain_words(body))])] };
    })), rows = [row([title("Message edit history")])];
    if (len(panes) < 2)
      rows = append(rows, row([muted("No earlier versions of this message were logged.")])), rows = extended(rows, map(iter(versions), (body) => row([text(plain_words(body))])));
    else
      rows = append(rows, row([{ kind: "tabs", id: "versions", tabs: panes }]));
    return tree(rows);
  }
  function confirm(body) {
    return tree([
      row([title("Clear logs")]),
      row([text(body)]),
      dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger")
    ]);
  }
  function message_id(rec) {
    return bare_id(rec.id);
  }

  class View {
    tab = new Status;
    filter = "";
    newest = !1;
    offset = 0;
    page = 0;
    selected = void 0;
    where_from = !1;
    offset_minutes = 0;
    names = void 0;
    place = void 0;
    avatar = void 0;
  }

  class Drawn {
    tree = void 0;
    ids = [];
    matching = 0;
    visible_all_tabs = 0;
  }

  // packages/message-logger-enhanced/main.js
  var SEEN_MAX = 5000, MOST_KEPT = 5000, LOG_BYTES = 8388608, SHARD_BYTES = 250000, WRITE_AT_ONCE = 1e5, FILES_BYTES = 6291456, OPENED = 12, IMPORT_MOST = 25165824, SAVE_BYTES = 700000, DELETED_AND_EDITED = [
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
    "separated_diffs"
  ], WHAT_IS_LOGGED = [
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
    "cache_limit"
  ], SAVED_LOGS = [
    "message_limit",
    "time_cleanup_minutes",
    "preserve_current_channel",
    "clear_logs_on_restart",
    "save_images",
    "attachment_size_limit_kb",
    "attachment_file_extensions",
    "permanently_remove_log_by_default",
    "hide_message_from_message_loggers",
    "hide_message_replacement"
  ], THE_WINDOW = [
    "sort_newest",
    "show_where_message_is_from",
    "messages_to_display_at_once",
    "export_format",
    "notify_ghost_pings"
  ], SECTIONS = [
    ["Deleted and edited messages", DELETED_AND_EDITED],
    ["What is logged", WHAT_IS_LOGGED],
    ["Saved logs", SAVED_LOGS],
    ["The log window", THE_WINDOW]
  ];
  function byteLength(text) {
    if (!/[^\x00-\x7f]/.test(text))
      return text.length;
    let bytes = text.length;
    for (let i = 0;i < text.length; i++) {
      let code = text.charCodeAt(i);
      if (code < 128)
        continue;
      if (code >= 55296 && code <= 56319 && text.codePointAt(i) > 65535)
        i++;
      bytes += code < 2048 ? 1 : 2;
    }
    return bytes;
  }
  function export_parts(log) {
    let wrapper = byteLength(close_file("")), bytes = wrapper, parts = [], body = "", count = 0;
    for (let item1 of items(log)) {
      let item = to_string(to_equicord(item1)), size = byteLength(item);
      if (count > 0 && bytes + size + 6 > SAVE_BYTES)
        bytes = wrapper, parts = append(parts, [close_file(body), count]), body = clear(body), count = 0;
      bytes += size + (count ? 6 : 4), body += (() => {
        if (equal(count, 0))
          return "    ";
        else
          return `,
    `;
      })(), body += item, count += 1;
    }
    return parts = append(parts, [close_file(body), count]), parts;
  }
  function close_file(records) {
    return `{
  "messages": [
${records}
  ]
}`;
  }
  function said_of_rec(rec) {
    return {
      room: clone(rec.room),
      author: clone(rec.author),
      name: clone(rec.name),
      username: clone(rec.username),
      avatar: clone(rec.avatar),
      body: clone(rec.body),
      at: rec.at,
      bot: rec.bot,
      webhook: rec.webhook,
      own: !1,
      mentions_me: rec.mentions_me,
      files: clone(rec.files),
      strict: !1
    };
  }

  class RoomInfo {
    name = "";
    dm = !1;
  }

  class Reading {
    body = 0;
    offset = 0;
    splitter = new Splitter;
    found = [];
    skipped = 0;
  }

  class Logger {
    host = new Host;
    log = void 0;
    written = [];
    save_due = !1;
    seen = Object.create(null);
    order = [];
    rooms = Object.create(null);
    server_names = Object.create(null);
    server_icons = Object.create(null);
    muted = new Muted;
    muted_at = 0;
    current = void 0;
    opened = [];
    people_seen = Object.create(null);
    fed = [];
    white_scope = Picker2.default_();
    black_scope = Picker2.default_();
    white_people = Picker.default_();
    black_people = Picker.default_();
    tab = new Status;
    filter = "";
    offset = 0;
    selected = void 0;
    drawn = [];
    window_open = !1;
    clearing = void 0;
    exporting = !1;
    hidden = [];
    cleared = [];
    expanded = [];
    hiding = [];
    offset_minutes = 0;
    last_cleanup = 0;
    reading = void 0;
    static default_() {
      let scope_labels = Object.assign(new Labels2, {
        mode: "",
        except: "",
        only: "",
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet.",
        empty_only: "None yet."
      }), people_labels = () => Object.assign(Labels.default_(), {
        mode: "",
        list: "Users",
        add: "Add a user",
        search: "Search for a user",
        empty_except: "None yet.",
        empty_only: "None yet."
      });
      return Object.assign(new Logger, {
        host: new Host,
        log: void 0,
        written: [],
        save_due: !1,
        seen: Object.create(null),
        order: [],
        rooms: Object.create(null),
        server_names: Object.create(null),
        server_icons: Object.create(null),
        muted: new Muted,
        muted_at: 0,
        current: void 0,
        opened: [],
        people_seen: Object.create(null),
        fed: [],
        white_scope: Picker2.named("white_scope").$labels(clone(scope_labels)).$fixed(!0),
        black_scope: Picker2.named("black_scope").$labels(scope_labels).$fixed(!1),
        white_people: Picker.named("white_people").$labels(people_labels()).$fixed(!0),
        black_people: Picker.named("black_people").$labels(people_labels()).$fixed(!1),
        tab: "Deleted",
        filter: "",
        offset: 0,
        selected: void 0,
        drawn: [],
        window_open: !1,
        clearing: void 0,
        exporting: !1,
        hidden: [],
        cleared: [],
        expanded: [],
        hiding: [],
        offset_minutes: 0,
        last_cleanup: 0,
        reading: void 0
      });
    }
    $on(key) {
      return this.host.boolean(key);
    }
    $log() {
      return this.log ?? [];
    }
    $log_mut() {
      return this.log ??= [];
    }
    $find(id) {
      return iter(this.$log()).position((rec) => equal(rec.id, id));
    }
    $load_log() {
      try {
        let count = this.host.get("logs.n") ?? 0, log = [];
        this.written = clear(this.written);
        for (let item2 of items(range(0, count))) {
          let index = item2, piece = requireValue(this.host.get(`logs.${index}`));
          this.written = append(this.written, json_to_string(piece) ?? ""), log = extended(log, piece.map((r) => hydrate(new Rec, {
            ...r,
            status: { DELETED: "Deleted", GHOST_PINGED: "Ghost", EDITED: "Edited" }[r.status] ?? r.status,
            files: (r.files ?? []).map((f) => hydrate(new FileRef, f))
          })));
        }
        return log;
      } catch (error) {
        return propagate(error);
      }
    }
    $ensure_log() {
      if (this.log == null)
        this.log = this.$load_log();
      return this.log != null;
    }
    $mark_dirty() {
      if (map(iter(this.$log()), (rec) => len(rec.body) + len(rec.name) + map(iter(rec.edits), (edit) => len(edit.body) + 40).sum() + 160).sum() <= WRITE_AT_ONCE)
        return this.$flush();
      if (!this.save_due)
        this.save_due = !0, timers_after(800, "save");
    }
    $flush() {
      this.save_due = !1;
      let value3 = this.log;
      if (value3 == null)
        return;
      let log = value3, sizes = collect(map(iter(log), (rec) => map_or(json_to_string(rec), 0, (text) => byteLength(text) + 1))), dropped = [];
      while (iter(sizes).sum() > LOG_BYTES && len(log) > 1) {
        let cut = Math.max(Math.trunc(len(log) / 10), 1);
        dropped = extended(dropped, drain(log, range(0, cut))), drain(sizes, range(0, cut));
      }
      let log4 = clone(log);
      for (let item5 of items(dropped)) {
        let rec = item5;
        this.$forget_files(rec);
      }
      let pieces = [], value6 = [0, 0], start = value6[0], weight = value6[1];
      for (let item7 of items(iter(sizes).enumerate())) {
        let at = item7[0], size = item7[1];
        if (weight > 0 && weight + size + 1 > SHARD_BYTES)
          pieces = append(pieces, [start, at]), [start, weight] = [at, 0];
        weight += size;
      }
      if (start < len(log4))
        pieces = append(pieces, [start, len(log4)]);
      for (let item8 of items(iter(pieces).enumerate())) {
        let index = item8[0], from = item8[1][0], to = item8[1][1], text = json_to_string(log4.slice(from, to)) ?? "";
        if (!equal(get(this.written, index), text))
          if (this.host.put(`logs.${index}`, clone(log4.slice(from, to))), index < len(this.written))
            this.written[index] = text;
          else
            this.written = append(this.written, text);
      }
      for (let item9 of items(range(len(pieces), len(this.written)))) {
        let index = item9;
        this.host.remove(`logs.${index}`);
      }
      truncate(this.written, len(pieces)), this.host.put("logs.n", integer(len(pieces)));
    }
    $most() {
      let limit = integer(Math.max(this.host.integer("message_limit"), 0));
      if (equal(limit, 0))
        return MOST_KEPT;
      else
        return Math.min(limit, MOST_KEPT);
    }
    $upsert(rec) {
      let log = this.$log_mut();
      {
        let value10 = iter(log).position((old) => equal(old.id, rec.id));
        if (value10 != null) {
          let at = value10;
          log[at] = rec;
        } else if (value10 == null) {
          let at = partition_point(log, (old) => old.at <= rec.at);
          insert(log, at, rec);
        }
      }
    }
    $trim_and_save(now) {
      let minutes = integer(Math.max(this.host.integer("time_cleanup_minutes"), 0));
      if (minutes > 0 && now > 0 && saturating_sub(now, this.last_cleanup) > 60000) {
        this.last_cleanup = now;
        let cutoff = saturating_sub(now, minutes * 60000), preserve = this.$on("preserve_current_channel") ? (() => clone(this.current))() : void 0, gone = [];
        retain(this.$log_mut(), (rec) => {
          let old = rec.$server() != null && rec.at < cutoff && !equal(preserve, as_str(rec.room));
          if (old)
            gone = append(gone, clone(rec));
          return !old;
        });
        for (let item11 of items(gone)) {
          let rec = item11;
          this.$forget_files(rec);
        }
      }
      let most = this.$most(), over = saturating_sub(len(this.$log()), most);
      if (over > 0) {
        let gone = collect(drain(this.$log_mut(), range(0, over)));
        for (let item12 of items(gone)) {
          let rec = item12;
          this.$forget_files(rec);
        }
      }
      this.$mark_dirty();
    }
    $forget_files(rec) {
      let keys = collect(iter(rec.files).filter_map((file) => clone(file.kept)));
      if (is_empty(keys))
        return;
      let index = this.host.get("files") ?? [];
      for (let item13 of items(keys)) {
        let key = item13;
        this.host.remove(key);
      }
      retain(index, (arg14) => {
        let key = arg14[0];
        return !contains(keys, key);
      }), this.host.put("files", index);
    }
    $rules() {
      let ids = (scope, people) => ({
        servers: collect(map(iter(scope.scope.servers), (named) => clone(named.id))),
        channels: collect(map(iter(scope.scope.channels), (named) => clone(named.id))),
        people: collect(map(iter(people.people.people), (person) => clone(person.id)))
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
        black: ids(this.black_scope, this.black_people)
      };
    }
    $ignored(subject, now) {
      if ((this.$on("ignore_muted_guilds") || this.$on("ignore_muted_channels")) && saturating_sub(now, this.muted_at) > 300000)
        this.muted_at = Math.max(now, 1), this.$ask_servers();
      let rules = this.$rules(), world = { current: this.current };
      return should_ignore(rules, world, this.muted, subject);
    }
    $servers_answered(answer) {
      let value15 = answer;
      if (!(has(value15, "ok") && Array.isArray(value15.ok)))
        return !1;
      let servers = value15.ok;
      this.muted = new Muted;
      for (let item16 of items(servers)) {
        let server = item16, value17 = as_str(server?.id);
        if (value17 == null)
          continue;
        let id = value17;
        {
          let value18, name;
          if ((value18 = as_str(server?.name), value18 != null) && (name = value18, !0))
            insert(this.server_names, id, name);
        }
        {
          let value19, icon;
          if ((value19 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value19 != null) && (icon = value19, !0))
            insert(this.server_icons, id, icon);
        }
        if (equal(server?.muted, !0))
          insert(this.muted.servers, id);
        for (let item20 of items(iter(as_array(server?.muted_channels)).filter_map(as_str))) {
          let channel = item20;
          insert(this.muted.channels, channel);
        }
      }
      return !0;
    }
    $ask_servers() {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null)
        this.$servers_answered(answer);
    }
    $server_label(id) {
      {
        let name = get(this.server_names, id);
        if (name != null)
          return clone(name);
      }
      let channels = [];
      for (let item23 of items(this.rooms)) {
        let room = item23[0], info = item23[1];
        if (is_some_and(room_parts(room), (arg24) => {
          let server = arg24[0];
          return equal(server, id);
        }))
          channels = append(channels, info);
      }
      sort_by(channels, (a, b) => cmp(a.name, b.name));
      {
        let value25 = first(channels);
        if (value25 != null)
          return `Server with #${value25.name}`;
        else if (value25 == null)
          return `Server ${id}`;
      }
    }
    $load_rooms() {
      try {
        let value26, rooms;
        if ((value26 = this.host.ask("rooms.list", { limit: 400 }, "rooms"), value26 != null && has(value26, "ok") && Array.isArray(value26.ok)) && (rooms = value26.ok, !0))
          this.rooms = dictionary(iter(rooms).filter_map((room) => {
            try {
              return [
                requireValue(as_str(room?.id)),
                Object.assign(new RoomInfo, {
                  name: as_str(room?.name) ?? "",
                  dm: equal(room?.dm, !0)
                })
              ];
            } catch (error) {
              return propagate(error);
            }
          }));
      } catch (error) {
        return propagate(error);
      }
    }
    $room_label(room) {
      let value27 = get(this.rooms, room);
      if (value27 != null && (() => value27.dm)())
        return `${value27.name}'s DMs`;
      else if (value27 != null)
        return clone(value27.name);
      else if (value27 == null)
        return "";
    }
    $place_of(rec) {
      let value28 = get(this.rooms, rec.room);
      if (value28 == null)
        return map(and_then(rec.$server(), (server) => get(this.server_names, server)), (server) => `From ${server}`) ?? "";
      let info = value28;
      if (info.dm)
        return `From ${info.name}'s DMs`;
      {
        let value29 = and_then(rec.$server(), (server) => get(this.server_names, server));
        if (value29 != null) {
          let server = value29;
          return `From #${info.name} in ${server}`;
        } else if (value29 == null)
          return `From #${info.name}`;
      }
    }
    $clock_offset() {
      let value30, locale;
      if ((value30 = this.host.ask("app.locale", {}, "locale"), value30 != null && has(value30, "ok")) && (locale = value30.ok, !0))
        this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
    }
    $remember(id, said) {
      if (!is_empty(said.author) && !is_empty(said.name) && (len(this.people_seen) < 500 || contains_key(this.people_seen, said.author)))
        insert(this.people_seen, clone(said.author), [clone(said.name), clone(said.avatar)]);
      let limit31;
      {
        let value32 = integer(Math.max(this.host.integer("cache_limit"), 0));
        if (value32 === 0)
          limit31 = SEEN_MAX;
        else
          limit31 = Math.min(value32, SEEN_MAX);
      }
      if (insert(this.seen, clone(id), said) == null)
        push_back(this.order, id);
      while (len(this.order) > limit31) {
        let old = pop_front(this.order);
        if (old != null)
          remove(this.seen, old);
      }
    }
    $cache_class(said) {
      let server = (room_parts(said.room) ?? ["", ""])[0], server35;
      if (equal(server, "@me"))
        server35 = "";
      else
        server35 = server;
      let on = (list, id) => !is_empty(id) && iter(list).any((named) => equal(named.id, id)), whitelisted = this.white_people.$listed(said.author) || on(this.white_scope.scope.channels, said.room) || on(this.white_scope.scope.servers, server35);
      if (is_dm(said.room) || this.$on("cache_messages_from_servers") || whitelisted)
        return !0;
      else if (equal(this.current, as_str(said.room)) || contains(this.opened, said.room))
        return !1;
      else
        return;
    }
    $handle_create(message) {
      let said = Said.of(message);
      {
        let strict = this.$cache_class(said);
        if (strict != null)
          said.strict = strict, this.$remember(clone(message.id), said);
      }
    }
    $handle_update(event, message) {
      let id = clone(message.id), now = Said.of(message), known = clone(get(this.seen, id)), record = map(this.$find(id), (at) => clone(this.$log()[at])), value37 = otherwise(clone(known), () => map(record, said_of_rec));
      if (value37 == null) {
        {
          let strict = this.$cache_class(now);
          if (strict != null)
            now.strict = strict, this.$remember(id, now);
        }
        return;
      }
      let before = value37;
      if (now.strict = before.strict, now.at = before.at, !message.edited || equal(before.body, now.body) || contains(this.hiding, id)) {
        if (known != null) {
          if (!message.edited)
            now.body = clone(before.body);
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
        ghost: !1,
        from_cache: before.strict,
        edit: !0
      }, at = event.at, ignored = this.$ignored(subject, at);
      if (known != null || record != null)
        this.$remember(clone(id), clone(now));
      if (ignored || !this.$on("save_messages"))
        return;
      let edit = { at, body: clone(before.body) }, rec = otherwise(record, () => Rec.of(id, before, "Edited"));
      rec.edits = append(rec.edits, edit), rec.body = clone(now.body), rec.name = clone(now.name), this.$upsert(rec), this.$trim_and_save(at), redecorate();
    }
    $handle_delete(event) {
      let payload = event.payload, value39 = map(as_str(payload?.id), to_owned);
      if (value39 == null)
        return;
      let id = value39, loaded = map(ok(clone(payload?.message)), (message) => Said.of(message)), from_cache = loaded == null, record = map(this.$find(id), (at) => clone(this.$log()[at])), strict = is_some_and(get(this.seen, id), (said) => said.strict), said = otherwise(otherwise(loaded, () => clone(get(this.seen, id))), () => map(record, said_of_rec));
      remove(this.seen, id);
      let value40 = said;
      if (value40 == null)
        return;
      let said41 = value40;
      if (said41.strict = strict, remove(this.hiding, id)) {
        insert(this.hidden, id), redecorate();
        return;
      }
      let ghost = said41.mentions_me, subject = {
        room: said41.room,
        author: said41.author,
        own: said41.own,
        bot: said41.bot,
        webhook: said41.webhook,
        ghost,
        from_cache: from_cache && strict,
        edit: !1
      }, at = event.at;
      if (this.$ignored(subject, at) || !this.$on("save_messages")) {
        insert(this.hidden, id), redecorate();
        return;
      }
      let status42;
      if (ghost)
        status42 = "Ghost";
      else
        status42 = "Deleted";
      let rec = otherwise(record, () => Rec.of(id, said41, status42));
      if (rec.status = status42, rec.deleted_at = at, !is_empty(said41.body) || is_empty(rec.body))
        rec.body = clone(said41.body);
      if (rec.mentions_me = ghost, is_empty(rec.files))
        rec.files = collect(map(iter(said41.files), (file) => Object.assign(clone(file), { media: "" })));
      if (equal(status42, "Deleted") && this.$on("save_images"))
        this.$keep_files(id, said41, rec);
      if (this.$upsert(rec), this.$trim_and_save(at), ghost && this.$on("notify_ghost_pings"))
        post("notify.send", {
          text: `Ghost ping: ${said41.name} deleted a message that mentioned you: ${clip(plain_words(said41.body), 200)}`,
          room: said41.room
        });
      if (this.$banner(), redecorate(), this.window_open)
        this.$draw_log();
    }
    $keep_files(id, said, rec) {
      let most = integer(clamp(this.host.integer("attachment_size_limit_kb"), 1, 700)) * 1024, wanted = collect(filter(map(split(this.host.string("attachment_file_extensions"), ","), (ext) => trim_start_matches(ext.trim(), ".").toLowerCase()), (ext) => !is_empty(ext))), index = this.host.get("files") ?? [];
      for (let item43 of items(iter(said.files).enumerate())) {
        let number = item43[0], file = item43[1], ext = map(rsplit_once(file.name, "."), (arg44) => arg44[1].toLowerCase()) ?? "";
        if (!is_empty(wanted) && !contains(wanted, ext) || file.bytes > most || is_empty(file.media))
          continue;
        let value45 = this.host.ask("media.get", { url: file.media }, "media");
        if (!(value45 != null && has(value45, "ok")))
          continue;
        let got = value45.ok, bytes = as_u64(got?.bytes) ?? MAX;
        if (bytes > most || as_str(got?.bytes_base64) == null)
          continue;
        let key = `file:${id}:${number}`;
        this.host.put(key, { name: file.name, bytes_base64: got?.bytes_base64 }), index = append(index, [clone(key), bytes]);
        {
          let slot = get_mut(rec.files, number);
          if (slot != null)
            slot.kept = key;
        }
      }
      while (map(iter(index), (arg47) => arg47[1]).sum() > FILES_BYTES && !is_empty(index)) {
        let old = remove(index, 0)[0];
        this.host.remove(old);
        for (let item49 of items(iter(this.$log_mut()))) {
          let other = item49;
          for (let item50 of items(other.files)) {
            let file = item50;
            if (equal(file.kept, as_str(old)))
              file.kept = void 0;
          }
        }
        for (let item51 of items(rec.files)) {
          let file = item51;
          if (equal(file.kept, as_str(old)))
            file.kept = void 0;
        }
      }
      this.host.put("files", index);
    }
    $page_size() {
      return integer(clamp(this.host.integer("messages_to_display_at_once"), 1, 1000));
    }
    $open_log(filter) {
      this.filter = filter, this.tab = "Deleted", this.offset = 0, this.selected = void 0, this.window_open = !0, this.$load_rooms(), this.$clock_offset(), this.$draw_log();
    }
    $draw_log() {
      let drawn52;
      {
        let places = Object.assign(new Places, { rooms: this.rooms, servers: this.server_names }), place = (rec) => this.$place_of(rec), avatar = (person) => map(get(this.people_seen, person), (arg53) => {
          let avatar = arg53[1];
          return clone(avatar);
        }) ?? "", view = Object.assign(new View, {
          tab: this.tab,
          filter: this.filter,
          newest: this.$on("sort_newest"),
          offset: this.offset,
          page: this.$page_size(),
          selected: this.selected,
          where_from: this.$on("show_where_message_is_from"),
          offset_minutes: this.offset_minutes,
          names: places,
          place,
          avatar
        });
        drawn52 = draw(this.$log(), view);
      }
      this.drawn = drawn52.ids, dialog(drawn52.tree);
    }
    $rec_at(row) {
      try {
        let index = requireValue(ok(parse(row))), id = requireValue(get(this.drawn, index));
        return clone(find(iter(this.$log()), (rec) => equal(rec.id, id)));
      } catch (error) {
        return propagate(error);
      }
    }
    $remove_where(gone) {
      let taken = [];
      retain(this.$log_mut(), (rec) => {
        let go = gone(rec);
        if (go)
          taken = append(taken, clone(rec));
        return !go;
      });
      let count = len(taken);
      for (let item54 of items(taken)) {
        let rec = item54;
        remove(this.hidden, rec.id), this.$forget_files(rec);
      }
      if (count > 0)
        this.$mark_dirty();
      return count;
    }
    $clear_all() {
      let keys = this.host.get("files") ?? [];
      for (let item55 of items(keys)) {
        let key = item55[0];
        this.host.remove(key);
      }
      this.host.remove("files");
      for (let item56 of items(range(0, len(this.written)))) {
        let index = item56;
        this.host.remove(`logs.${index}`);
      }
      this.host.remove("logs.n"), this.written = clear(this.written), this.save_due = !1, this.log = [], this.hidden = clear(this.hidden), this.cleared = clear(this.cleared);
    }
    $ask_clear(what) {
      let body57;
      {
        let value58 = what;
        if (value58?.variant === "Visible") {
          let ids = value58.data;
          body57 = `Are you sure you want to clear ${len(ids)} logs`;
        } else if (value58 === "All")
          body57 = "Are you sure you want to clear all the logs";
        else if (value58 === "Page")
          body57 = "Are you sure you want to clear all logs?";
        else if (value58?.variant === "Room") {
          let room = value58.data;
          {
            let name = this.$room_label(room);
            body57 = `Are you sure you want to clear the log of ${(() => {
              if (is_empty(name))
                return "this conversation";
              else
                return name;
            })()}?`;
          }
        }
      }
      this.clearing = what, dialog(confirm(body57));
    }
    $clear_confirmed() {
      let value59 = take(this.clearing, (v) => this.clearing = void 0);
      if (value59 == null)
        return;
      let what = value59;
      {
        let value60 = what;
        if (value60?.variant === "Visible") {
          let ids = value60.data;
          this.$remove_where((rec) => contains(ids, rec.id)), redecorate(), this.$draw_log();
        } else if (value60 === "All")
          this.$clear_all(), redecorate(), this.$draw_log();
        else if (value60 === "Page")
          this.$clear_all(), redecorate(), clear_slot("dialog"), toast_icon("Cleared message log database and cache.", "trash");
        else if (value60?.variant === "Room") {
          let room = value60.data;
          {
            let count = this.$remove_where((rec) => equal(rec.room, room));
            redecorate(), clear_slot("dialog"), toast_icon(`Cleared ${count} logs`, "trash");
          }
        }
      }
      this.$banner();
    }
    $window_input(id, value) {
      {
        let value61 = id;
        if (value61 === "tab")
          this.tab = Status.of_tab(value), this.offset = 0, this.selected = void 0;
        else if (value61 === "filter")
          this.filter = value, this.offset = 0, this.selected = void 0;
        else if (value61 === "sort") {
          let newest = !this.$on("sort_newest");
          this.host.set("sort_newest", newest), this.offset = 0;
        } else if (value61 === "more")
          this.offset += Math.max(len(this.drawn), 1);
        else if (value61 === "previous")
          this.offset = saturating_sub(this.offset, this.$page_size());
        else if (value61 === "import")
          return this.$start_import();
        else if (value61 === "clear.visible") {
          let ids = clone(this.drawn);
          return this.$ask_clear({ variant: "Visible", data: ids });
        } else if (value61 === "clear.all")
          return this.$ask_clear("All");
        else if (value61 === "clear.confirm")
          return this.$clear_confirmed();
        else if (value61 === "clear.cancel") {
          if ((() => {
            let value62 = take(this.clearing, (v) => this.clearing = void 0);
            if (value62 != null && (value62 === "Page" || value62?.variant === "Room"))
              return !0;
            else
              return !1;
          })())
            clear_slot("dialog");
          else
            this.$draw_log();
          return;
        } else {
          let value63, row;
          if ((value63 = strip_prefix(id, "row."), value63 != null) && (row = value63, !0)) {
            let value64 = this.$rec_at(row);
            if (value64 == null)
              return;
            let rec = value64;
            this.selected = (() => {
              if (equal(this.selected, as_str(rec.id)))
                return;
              else
                return rec.id;
            })();
          } else {
            let rest = strip_prefix(id, "save.");
            if (rest != null)
              return this.$save_file(rest);
            else {
              let rest = strip_prefix(id, "act.");
              if (rest != null)
                return this.$act(rest, value);
              else {
                let value67, part;
                if ((value67 = strip_prefix(id, "export.part."), value67 != null) && (part = value67, !0))
                  return this.$save_part(part);
                else
                  return;
              }
            }
          }
        }
      }
      this.$draw_log();
    }
    $save_file(rest) {
      let parts = split(rest, "."), value68 = [parts.next(), and_then(parts.next(), (n) => ok(parse(n)))];
      if (!(value68[0] != null && value68[1] != null))
        return;
      let row = value68[0], number = value68[1], value69 = this.$rec_at(row);
      if (value69 == null)
        return;
      let value70 = map(get(value69.files, number), (file) => clone(file.kept));
      if (!(value70 != null && value70 != null))
        return;
      let key = value70;
      {
        let file = this.host.get(key);
        if (file != null)
          post("files.save", { name: file?.name, bytes_base64: file?.bytes_base64 });
      }
    }
    $act(rest, value) {
      let value72 = split_once(rest, ".");
      if (value72 == null)
        return;
      let what = value72[0], row = value72[1], value73 = this.$rec_at(row);
      if (value73 == null)
        return;
      let rec = value73;
      {
        let value74 = what;
        if (value74 === "jump") {
          {
            let value75 = this.host.ask("messages.jump_to", { room: rec.room, message: rec.id }, "jump");
            if (value75 != null && (has(value75, "denied") || has(value75, "error")))
              toast("Couldn't jump to that message");
            else
              clear_slot("dialog");
          }
          this.window_open = !1;
        } else if (value74 === "profile")
          clear_slot("dialog"), this.window_open = !1, open_profile(rec.author, rec.$server());
        else if (value74 === "copy") {
          let text76;
          {
            let value77 = value;
            if (value77 === "Content")
              text76 = clone(rec.body);
            else if (value77 === "User ID")
              text76 = clone(rec.author);
            else if (value77 === "Message ID")
              text76 = message_id(rec);
            else if (value77 === "Channel ID")
              text76 = rec.$channel();
            else if (value77 === "Server ID")
              text76 = rec.$server() ?? "";
            else
              return;
          }
          if (is_empty(text76))
            return toast("Nothing to copy");
          {
            let value78 = clipboard_write(text76);
            if (!failed(value78))
              toast_icon("Copied to clipboard", "check");
            else if (failed(value78))
              toast("Couldn't copy that");
          }
        } else if (value74 === "delete")
          this.selected = void 0, this.window_open = !0, this.$remove_message(rec.id, !0);
      }
    }
    $save_parts() {
      if (equal(this.host.string("export_format"), "text")) {
        let parts = [], value79 = ["", 0], bytes = 0, text = value79[0], count = value79[1];
        for (let item80 of items(this.$log())) {
          let line2 = line(item80, this.offset_minutes), size = byteLength(line2) + 1;
          if (count > 0 && bytes + size > SAVE_BYTES)
            bytes = 0, parts = append(parts, [take(text, (next) => text = next), count]), count = 0;
          bytes += size, text += line2, text = append(text, `
`), count += 1;
        }
        return parts = append(parts, [text, count]), [parts, "txt"];
      } else
        return [export_parts(this.$log()), "json"];
    }
    static part_name(index, of, ext) {
      if (of > 1)
        return `message-logger-logs-idb-${index + 1}.${ext}`;
      else
        return `message-logger-logs-idb.${ext}`;
    }
    $export() {
      if (this.$clock_offset(), is_empty(this.$log()))
        return toast("There are no logs to export");
      let value81 = this.$save_parts(), parts = value81[0], ext = value81[1];
      if (equal(len(parts), 1)) {
        let value82 = parts[0], text = value82[0], count = value82[1];
        this.exporting = !0, this.host.ask("files.save", { name: Logger.part_name(0, 1, ext), text }, `export.saved.${count}`);
        return;
      }
      let rows = map(iter(parts).enumerate(), (arg83) => {
        let index = arg83[0], count = arg83[1][1];
        return row([
          list_row("", `Part ${index + 1} of ${len(parts)}`, `${count} logs`, !1, [
            secondary(`export.part.${index}`, "Save")
          ])
        ]);
      }), all = [
        row([title("Export logs")]),
        row([
          muted(`The log is more than one file holds (a save takes 768 KiB), so it goes in ${len(parts)} files.`)
        ])
      ];
      all = extended(all, rows), dialog(tree(all));
    }
    $save_part(part) {
      let value84 = parse(part);
      if (failed(value84))
        return;
      let index = value84, value85 = this.$save_parts(), parts = value85[0], ext = value85[1], value86 = get(parts, index);
      if (value86 == null)
        return;
      let text = value86[0], count = value86[1];
      this.host.ask("files.save", { name: Logger.part_name(index, len(parts), ext), text }, `export.saved.${count}`);
    }
    $start_import() {
      let answer = this.host.ask("files.open", { title: "Import logs", extensions: ["json"] }, "import.opened");
      if (answer != null)
        this.$import_reply("import.opened", answer);
    }
    $import_reply(tag, answer) {
      let value88;
      {
        let value89 = answer;
        if (has(value89, "ok")) {
          let value = value89.ok;
          value88 = clone(value);
        } else if (has(value89, "pending"))
          return;
        else if (has(value89, "denied") || has(value89, "error")) {
          let reason = value89.error?.message ?? value89.denied?.reason;
          return this.reading = void 0, toast(`Couldn't import the logs: ${reason}`);
        } else
          return this.reading = void 0, toast("Couldn't import the logs: this Yapfast can't open files for plugins");
      }
      if (equal(tag, "import.opened")) {
        if (!equal(value88?.opened, !0))
          return;
        let value90 = as_u64(value88?.body);
        if (value90 == null)
          return;
        let body = value90;
        if ((as_u64(value88?.bytes) ?? 0) > IMPORT_MOST)
          return post("http.release", { body }), toast(`That file is more than ${IMPORT_MOST >> 20} MB, which is the most an import reads`);
        return this.reading = Object.assign(new Reading, {
          body,
          offset: 0,
          splitter: new Splitter,
          found: [],
          skipped: 0
        }), this.$read_more();
      }
      if (this.$import_chunk(value88))
        this.$read_more();
    }
    $read_more() {
      let value91, reading;
      while ((value91 = this.reading, value91 != null) && (reading = value91, !0)) {
        let payload = { body: reading.body, offset: reading.offset, length: 524288 };
        {
          let value92 = this.host.ask("http.read", payload, "import.read");
          if (value92 != null && has(value92, "ok")) {
            let value = value92.ok;
            if (!this.$import_chunk(value))
              return;
          } else if (value92 != null && has(value92, "pending") || value92 == null)
            return;
          else if (value92 != null)
            return this.reading = void 0, toast("Couldn't read the file");
        }
      }
    }
    $import_chunk(value) {
      let value93 = this.reading;
      if (value93 == null)
        return !1;
      let reading = value93, piece = and_then(as_str(value?.data_base64), base64_decode) ?? "";
      reading.offset += integer(len(piece));
      for (let item94 of items(reading.splitter.$feed(piece))) {
        let text = item94;
        {
          let value95 = and_then(ok(json_from_slice(text)), (entry) => from_equicord(entry));
          if (value95 != null) {
            let rec = value95;
            reading.found = append(reading.found, rec);
          } else if (value95 == null)
            reading.skipped += 1;
        }
      }
      if (len(reading.found) > MOST_KEPT * 2) {
        sort_by_key(reading.found, (rec) => rec.at);
        let over = len(reading.found) - MOST_KEPT;
        drain(reading.found, range(0, over));
      }
      if (equal(value?.eof, !0) || is_empty(piece))
        return this.$finish_import(), !1;
      return !0;
    }
    $finish_import() {
      let value96 = take(this.reading, (v) => this.reading = void 0);
      if (value96 == null)
        return;
      let reading = value96;
      post("http.release", { body: reading.body });
      let known = unique(map(iter(this.$log()), (rec) => clone(rec.id))), added = 0;
      for (let item97 of items(reading.found)) {
        let rec = item97;
        if (contains(known, rec.id))
          continue;
        append(this.$log_mut(), rec), added += 1;
      }
      let ids = [], before = len(this.$log());
      if (retain(this.$log_mut(), (rec) => insert(ids, clone(rec.id))), added -= before - len(this.$log()), sort_by(this.$log_mut(), (a, b) => cmp(a.at, b.at) || (() => cmp(a.id, b.id))()), equal(added, 0))
        return toast("No messages found in log file");
      if (this.$trim_and_save(0), redecorate(), toast_icon(`Successfully imported ${added} logs`, "check"), this.window_open)
        this.$draw_log();
    }
    $feed_people() {
      let fresh = collect(map(filter(iter(this.people_seen), (arg99) => {
        let id = arg99[0];
        return !contains(this.fed, id);
      }), (arg98) => {
        let id = arg98[0], who = arg98[1];
        return [clone(id), clone(who)];
      }));
      for (let item100 of items(fresh)) {
        let id = item100[0], name = item100[1][0], avatar = item100[1][1];
        this.white_people.$seen(id, name, avatar), this.black_people.$seen(id, name, avatar), insert(this.fed, id);
      }
    }
    $refresh_pickers() {
      this.$feed_people(), this.white_scope.$refresh(this.host), this.black_scope.$refresh(this.host), this.white_people.$refresh(this.host), this.black_people.$refresh(this.host);
    }
    $draw_page() {
      let list = (title, note, groups) => {
        let rows = [row([caption(title)]), row([muted(note)])];
        return rows = extended(rows, iter(groups).flat_map((group) => clone(iter(group)))), rows;
      }, white = [this.white_scope.$rows(""), this.white_people.$rows("")], black = [this.black_scope.$rows(""), this.black_people.$rows("")], build = (white101, black102) => {
        let rows = [
          row([
            muted("Message Logger does much of the same: running both logs every message twice. Use one of them.")
          ])
        ];
        return rows = extended(rows, sections([SECTIONS[0], SECTIONS[1]])), rows = extended(rows, list("Whitelist", "Always logged, ahead of every ignore rule below. A user outranks a channel, a channel a server.", [white101[0], white101[1]])), rows = extended(rows, list("Blacklist", "Never logged, unless a whitelist on a higher level keeps it.", [
          black102[0],
          black102[1]
        ])), rows = extended(rows, sections([SECTIONS[2], SECTIONS[3]])), rows = append(rows, row([caption("Logs")])), rows = append(rows, end_buttons([
          secondary("export", "Export logs"),
          secondary("import", "Import logs"),
          danger("clear", "Clear logs"),
          primary("open", "Open logs")
        ])), rows;
      }, rows = build(white, black);
      while (nodes(tree(clone(rows))) > 250) {
        let groups103;
        {
          let value104 = white, w0 = value104[0], w1 = value104[1], value105 = black, b0 = value105[0], b1 = value105[1];
          groups103 = [w0, w1, b0, b1];
        }
        let value106 = iter(groups103).max_by_key((group) => map(iter(group), nodes).sum());
        if (value106 == null)
          break;
        let longest = value106;
        if (len(longest) <= 3)
          break;
        let cut = len(longest) - 3;
        drain(longest, range(2, Math.max(cut, 3))), insert(longest, 2, row([muted("More entries are not listed: the page holds only so many rows.")])), rows = build(white, black);
      }
      set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      {
        let value107 = id;
        if (value107 === "#opened")
          return this.$refresh_pickers(), this.muted_at = 0, this.$draw_page();
        else if (value107 === "open")
          return this.$open_log("");
        else if (value107 === "export")
          return this.$export();
        else if (value107 === "import")
          return this.$start_import();
        else if (value107 === "clear")
          return this.$ask_clear("Page");
      }
      let changed = this.white_scope.$input(this.host, id, value) | this.black_scope.$input(this.host, id, value) | this.white_people.$input(this.host, id, value) | this.black_people.$input(this.host, id, value), redraw = contains([
        this.white_scope.$take_redraw(),
        this.black_scope.$take_redraw(),
        this.white_people.$take_redraw(),
        this.black_people.$take_redraw()
      ], !0);
      if (changed || redraw)
        this.$draw_page();
    }
    $apply_look() {
      let overlay = equal(this.host.string("delete_style"), "overlay");
      post("messages.retain_style", {
        red_text: !overlay,
        red_ground: overlay,
        strike: this.$on("strike_deleted"),
        faded: this.$on("fade_deleted"),
        tag: this.$on("deleted_tag")
      });
    }
    $banner() {
      let value109 = filter(clone(this.current), (arg108) => this.$on("collapse_deleted"));
      if (value109 == null)
        return clear_slot("banner");
      let room = value109, count = filter(iter(this.$log()), (rec) => equal(rec.room, room) && !equal(rec.status, "Edited") && !contains(this.hidden, rec.id)).count();
      if (equal(count, 0))
        return clear_slot("banner");
      let open = contains(this.expanded, room), words = `${count} deleted message${(() => {
        if (equal(count, 1))
          return "";
        else
          return "s";
      })()} ${(() => {
        if (open)
          return "shown";
        else
          return "collapsed";
      })()}`;
      set_slot("banner", tree([
        row([
          with_icon(text(words), "trash"),
          small(secondary("banner.toggle", (() => {
            if (open)
              return "Hide";
            else
              return "Show";
          })())),
          small(ghost("banner.logs", "Open logs"))
        ])
      ]));
    }
    $message_info(target) {
      try {
        let id = target;
        {
          let said = get(this.seen, id);
          if (said != null)
            return Object.assign(new Msg, {
              id,
              room: clone(said.room),
              author: clone(said.author),
              name: clone(said.name),
              avatar: clone(said.avatar)
            });
        }
        {
          let at = this.$find(id);
          if (at != null) {
            let rec = this.$log()[at];
            return Object.assign(new Msg, {
              id,
              room: clone(rec.room),
              author: clone(rec.author),
              name: clone(rec.name),
              avatar: clone(rec.avatar)
            });
          }
        }
        let room = requireValue(clone(this.current)), value112 = this.host.ask("messages.get", { room, message: id }, "message");
        if (!(value112 != null && has(value112, "ok")))
          return;
        let found = value112.ok, message = requireValue(ok(found)), said = Said.of(message);
        return Object.assign(new Msg, {
          id,
          room: message.room,
          author: said.author,
          name: said.name,
          avatar: said.avatar
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $named_for(kind, id, who) {
      if (this.$load_rooms(), is_empty(this.server_names))
        this.$ask_servers();
      {
        let value113 = kind;
        if (value113 === "Server")
          return { id, name: this.$server_label(id), icon: get(this.server_icons, id) || void 0 };
        else if (value113 === "Channel") {
          let info = clone(get(this.rooms, id)), server = (room_parts(id) ?? ["", ""])[0], name115;
          {
            let value116 = info;
            if (value116 != null && (() => value116.dm)())
              name115 = value116.name;
            else if (value116 != null) {
              let info118 = value116;
              {
                let value119 = get(this.server_names, server);
                if (value119 != null) {
                  let name = value119;
                  name115 = `#${info118.name} · ${name}`;
                } else if (value119 == null)
                  name115 = `#${info118.name}`;
              }
            } else if (value116 == null)
              name115 = id;
          }
          return { id, name: name115, icon: get(this.server_icons, server) || void 0 };
        } else if (value113 === "User")
          return {
            id,
            name: map(who, (who120) => clone(who120.name)) ?? "",
            icon: map(who, (who121) => clone(who121.avatar)) ?? ""
          };
      }
    }
    $toggle_list(white, kind, id, who) {
      if (is_empty(id))
        return;
      let named = this.$named_for(kind, id, who), value122 = (() => {
        if (white)
          return [this.white_scope, this.black_scope, this.white_people, this.black_people];
        else
          return [this.black_scope, this.white_scope, this.black_people, this.white_people];
      })(), target_scope = value122[0], other_scope = value122[1], target_people = value122[2], other_people = value122[3], listed123;
      {
        let value124 = kind;
        if (value124 === "User")
          listed123 = target_people.$listed(id);
        else if (value124 === "Server")
          listed123 = iter(target_scope.scope.servers).any((entry) => equal(entry.id, id));
        else if (value124 === "Channel")
          listed123 = iter(target_scope.scope.channels).any((entry) => equal(entry.id, id));
      }
      let was_other125;
      {
        let value126 = kind;
        if (value126 === "User")
          was_other125 = other_people.$listed(id);
        else if (value126 === "Server")
          was_other125 = iter(other_scope.scope.servers).any((entry) => equal(entry.id, id));
        else if (value126 === "Channel")
          was_other125 = iter(other_scope.scope.channels).any((entry) => equal(entry.id, id));
      }
      {
        let value127 = kind;
        if (value127 === "User")
          if (listed123)
            target_people.$remove(this.host, id);
          else
            other_people.$remove(this.host, id), target_people.$add_from_menu(this.host, id, named.name);
        else if (value127 === "Server" || value127 === "Channel") {
          let pick = function(kind128, scope) {
            if (kind128 === "Server")
              return scope.scope.servers;
            else
              return scope.scope.channels;
          };
          if (listed123)
            retain(pick(kind, target_scope), (entry) => !equal(entry.id, id));
          else
            retain(pick(kind, other_scope), (entry) => !equal(entry.id, id)), append(pick(kind, target_scope), named);
          this.host.put(target_scope.$name(), target_scope.scope), this.host.put(other_scope.$name(), other_scope.scope);
        }
      }
      let list130;
      if (white)
        list130 = "whitelist";
      else
        list130 = "blacklist";
      let opposite131;
      if (white)
        opposite131 = "blacklist";
      else
        opposite131 = "whitelist";
      let words132;
      if (listed123)
        words132 = `Removed the ${Kind.prototype.$word.call(kind).toLowerCase()} from the ${list130}`;
      else if (was_other125)
        words132 = `Moved the ${Kind.prototype.$word.call(kind).toLowerCase()} from the ${opposite131} to the ${list130}`;
      else
        words132 = `Put the ${Kind.prototype.$word.call(kind).toLowerCase()} on the ${list130}`;
      toast(words132), this.$draw_page();
    }
    $remove_message(target, permanent) {
      let id = target, value133 = this.$find(id);
      if (value133 == null)
        return toast("Nothing was logged for that message");
      let at = value133, deleted = !equal(this.$log()[at].status, "Edited");
      if (permanent || this.$on("permanently_remove_log_by_default")) {
        if (this.$remove_where((rec) => equal(rec.id, id)), deleted)
          insert(this.hidden, id);
      } else if (deleted)
        insert(this.hidden, id);
      else
        insert(this.cleared, id);
      if (redecorate(), this.$banner(), this.window_open)
        this.$draw_log();
    }
    $hide_from_loggers(target) {
      let value134 = this.$message_info(target);
      if (value134 == null)
        return toast("Couldn't find that message");
      let msg = value134, replacement = this.host.string("hide_message_replacement"), replacement135;
      if (is_empty(replacement.trim()))
        replacement135 = "redacted eh";
      else
        replacement135 = replacement;
      insert(this.hiding, clone(msg.id));
      let edited = this.host.ask("messages.edit", { room: msg.room, message: msg.id, body: replacement135 }, "hide.edit");
      if ((() => {
        let value136 = edited;
        if (value136 != null && (has(value136, "denied") || has(value136, "error") || value136 === "unsupported"))
          return !0;
        else
          return !1;
      })())
        return remove(this.hiding, msg.id), toast("Couldn't change the message, so it was left alone");
      let deleted = this.host.ask("messages.delete", { room: msg.room, message: msg.id }, "hide.delete");
      if ((() => {
        let value137 = deleted;
        if (value137 != null && (has(value137, "denied") || has(value137, "error") || value137 === "unsupported"))
          return !0;
        else
          return !1;
      })())
        remove(this.hiding, msg.id), toast("Couldn't delete the message");
    }
    $menu(action, target) {
      let value138 = action;
      if (value138 === "open-logs")
        this.$open_log("");
      else if (value138 === "history") {
        let id = target, versions = map(this.$find(id), (at) => collect(map(iter(this.$log()[at].edits), (edit) => clone(edit.body)))) ?? [], now = otherwise(map(get(this.seen, id), (said) => clone(said.body)), () => map(this.$find(id), (at) => clone(this.$log()[at].body)));
        dialog(history(versions, now));
      } else if (value138 === "m_remove_temp")
        this.$remove_message(target, !1);
      else if (value138 === "m_remove_perm")
        this.$remove_message(target, !0);
      else if (value138 === "m_hide")
        this.$hide_from_loggers(target);
      else if (value138 === "m_open_channel" || value138 === "m_open_user" || value138 === "m_black_channel" || value138 === "m_white_channel" || value138 === "m_black_user" || value138 === "m_white_user") {
        let value139 = this.$message_info(target);
        if (value139 == null)
          return toast("Couldn't find that message");
        let msg = value139;
        {
          let value140 = action;
          if (value140 === "m_open_channel")
            this.$open_log(`channel:${msg.room}`);
          else if (value140 === "m_open_user")
            this.$open_log(`user:${msg.author}`);
          else if (value140 === "m_black_channel")
            this.$toggle_list(!1, "Channel", msg.room, msg);
          else if (value140 === "m_white_channel")
            this.$toggle_list(!0, "Channel", msg.room, msg);
          else if (value140 === "m_black_user")
            this.$toggle_list(!1, "User", msg.author, msg);
          else
            this.$toggle_list(!0, "User", msg.author, msg);
        }
      } else if (value138 === "c_open")
        this.$open_log(`channel:${target}`);
      else if (value138 === "c_black")
        this.$toggle_list(!1, "Channel", target, void 0);
      else if (value138 === "c_white")
        this.$toggle_list(!0, "Channel", target, void 0);
      else if (value138 === "c_clear")
        this.$ask_clear({ variant: "Room", data: target });
      else if (value138 === "s_open")
        this.$open_log(`server:${server_id(target)}`);
      else if (value138 === "s_black")
        this.$toggle_list(!1, "Server", server_id(target), void 0);
      else if (value138 === "s_white")
        this.$toggle_list(!0, "Server", server_id(target), void 0);
      else if (value138 === "u_open")
        this.$open_log(`user:${target}`);
      else if (value138 === "u_black")
        this.$toggle_list(!1, "User", target, void 0);
      else if (value138 === "u_white")
        this.$toggle_list(!0, "User", target, void 0);
    }
    $edits_decoration(rec, now) {
      try {
        let mode = this.host.string("inline_edits");
        if (equal(mode, "menu") || is_empty(rec.edits))
          return;
        let shown = integer(clamp(this.host.integer("max_edits"), 1, 50)), start = saturating_sub(len(rec.edits), shown), readable = collect(map(iter(rec.edits.slice(start, void 0)), (edit) => plain_words(edit.body))), versions = collect(map(iter(readable), as_str)), times = collect(map(iter(rec.edits), (edit) => edit.at)), now_words = plain_words((() => {
          if (is_empty(now))
            return as_str(rec.body);
          else
            return now;
        })()), now141 = as_str(now_words), diffs = this.$on("show_edit_diffs"), separated = diffs && this.$on("separated_diffs"), lines = (versions142) => {
          let rows = [];
          for (let item143 of items(iter(versions142).enumerate())) {
            let index = item143[0], body = item143[1], next = get(versions142, index + 1) ?? now141;
            if (diffs) {
              let parts = diff(body, next);
              if (separated)
                rows = append(rows, row2(parts, "Original"));
              else
                rows = append(rows, row2(parts, "Both"));
            } else {
              let line = muted(`${body} (edited)`);
              rows = append(rows, row([
                (() => {
                  let value144 = get(times, start + index);
                  if (value144 != null)
                    return tip(line, `Edited ${local_text(value144, this.offset_minutes)}`);
                  else if (value144 == null)
                    return line;
                })()
              ]));
            }
          }
          return rows;
        };
        {
          let value145 = as_str(mode);
          if (value145 === "line") {
            let last2 = requireValue(last(versions));
            return Decoration.annotation(`Before the edit: ${last2}`, "muted").$into_answer();
          } else if (value145 === "card") {
            let rows = [row([caption("Earlier versions")])];
            return rows = extended(rows, lines(versions)), Decoration.card(tree(rows)).$into_answer();
          } else
            return Decoration.card(tree(lines(versions))).$into_answer();
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(request) {
      try {
        let id = clone(request.message);
        if (contains(this.hidden, id))
          return Object.assign(new Decoration, { hide: !0 }).$into_answer();
        let at = requireValue(this.$find(id)), rec = this.$log()[at];
        if (!equal(rec.status, "Edited") && this.$on("collapse_deleted") && !contains(this.expanded, rec.room))
          return Object.assign(new Decoration, { hide: !0 }).$into_answer();
        if (contains(this.cleared, id))
          return;
        return this.$edits_decoration(rec, request.body);
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.log = this.$load_log(), this.white_scope.$load(this.host), this.black_scope.$load(this.host), this.white_people.$load(this.host), this.black_people.$load(this.host), this.$apply_look(), this.$clock_offset(), this.$ask_servers(), this.$draw_page(), this.$banner();
      return;
    }
    $deactivate(_ctx) {
      if (this.save_due)
        this.$flush();
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "save"))
        this.$flush();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item146 of items(answers.replies)) {
        let tag = item146[0], answer = item146[1];
        {
          let value147 = as_str(tag);
          if (value147 === "servers")
            redraw |= this.$servers_answered(answer);
          else if (value147 === "import.opened" || value147 === "import.read")
            this.$import_reply(tag, answer);
          else if ((() => starts_with(value147, "export.saved."))()) {
            let tag148 = value147, value149, done;
            if ((value149 = answer, has(value149, "ok")) && (done = value149.ok, !0) && equal(done?.saved, !0)) {
              let count = trim_start_matches(tag148, "export.saved.");
              toast(`Successfully exported ${count} logs`);
            }
          } else {
            let tag150 = value147;
            redraw |= this.white_scope.$answered(tag150, answer) | this.black_scope.$answered(tag150, answer) | this.white_people.$answered(tag150, answer) | this.black_people.$answered(tag150, answer);
          }
        }
      }
      for (let item151 of items(answers.settings)) {
        let key = item151;
        {
          let value152 = as_str(key);
          if (value152 === "delete_style" || value152 === "strike_deleted" || value152 === "fade_deleted" || value152 === "deleted_tag")
            this.$apply_look();
          else if (value152 === "collapse_deleted")
            this.$banner(), redecorate();
          else if (value152 === "inline_edits" || value152 === "max_edits" || value152 === "show_edit_diffs" || value152 === "separated_diffs")
            redecorate();
          else if ((value152 === "sort_newest" || value152 === "show_where_message_is_from" || value152 === "messages_to_display_at_once") && (() => this.window_open)())
            this.$draw_log();
          else if (value152 === "message_limit" || value152 === "time_cleanup_minutes" || value152 === "cache_limit")
            this.last_cleanup = 0, this.$trim_and_save(now_ms());
        }
      }
      if (redraw)
        this.$draw_page();
    }
    $event(_ctx, event) {
      if (!this.$ensure_log())
        return;
      {
        let value153 = event;
        if (value153?.kind === "message_create") {
          let value154, message2;
          if ((value154 = filter(message(event), (message2) => starts_with(message2.room, "discord:")), value154 != null) && (message2 = value154, !0))
            this.$handle_create(message2);
        } else if (value153?.kind === "message_update") {
          let value155, message2;
          if ((value155 = filter(message(event), (message2) => starts_with(message2.room, "discord:")), value155 != null) && (message2 = value155, !0))
            this.$handle_update(event, message2);
        } else if (value153?.kind === "message_delete") {
          if (is_some_and(event.room, (room) => starts_with(room, "discord:")))
            this.$handle_delete(event);
        } else if (value153?.kind === "room_selected") {
          let room = otherwise(map(event.room, to_owned), () => map(as_str(event.payload?.id), to_owned));
          {
            let room157 = room;
            if (room157 != null) {
              retain(this.opened, (known) => !equal(known, room157)), push_back(this.opened, clone(room157));
              while (len(this.opened) > OPENED)
                pop_front(this.opened);
              this.current = clone(room157);
              {
                let value158, messages;
                if (starts_with(room157, "discord:") && (value158 = this.host.ask("messages.history", { room: room157, limit: 100 }, "history"), value158 != null && has(value158, "ok") && Array.isArray(value158.ok)) && (messages = value158.ok, !0))
                  for (let item159 of items(iter(messages).filter_map((message) => ok(message)))) {
                    let message = item159, id = clone(message.id);
                    if (!contains_key(this.seen, id))
                      this.$handle_create(message);
                  }
              }
              this.$banner();
            }
          }
        } else {
          let value160 = as_str(to_string(event.kind));
          if (value160 === "server_join") {
            let value161, server, name;
            if ((value161 = [as_str(event.payload?.server), as_str(event.payload?.name)], value161[0] != null && value161[1] != null) && (server = value161[0], !0) && (name = value161[1], !0))
              insert(this.server_names, server, name);
          } else if (value160 === "account_ready" && (() => this.$on("clear_logs_on_restart"))())
            this.$clear_all(), redecorate();
        }
      }
      return;
    }
    $command(_ctx, command) {
      return this.$ensure_log(), this.$open_log(command.options.search ?? ""), "none";
    }
    $input(_ctx, input) {
      if (!this.$ensure_log())
        return toast("Couldn't read the log just now. Try again in a moment.");
      {
        let value162 = input;
        if (value162?.kind === "dismissed" && (() => {
          let slot = value162.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value162.slot;
          this.window_open = !1, this.clearing = void 0;
        } else if (value162?.kind === "menu") {
          let { action, target } = value162;
          this.$menu(action, target);
        } else if (value162?.kind === "widget") {
          let { slot, id, value } = value162;
          {
            let value163 = as_str(slot);
            if (value163 === "settings.page")
              this.$page_input(id, value);
            else if (value163 === "dialog")
              this.$window_input(id, value);
            else if (value163 === "banner") {
              let value164 = as_str(id);
              if (value164 === "banner.toggle") {
                {
                  let value165, room;
                  if ((value165 = clone(this.current), value165 != null) && (room = value165, !0) && !remove(this.expanded, room))
                    insert(this.expanded, room);
                }
                redecorate(), this.$banner();
              } else if (value164 === "banner.logs") {
                let filter = map(this.current, (room) => `channel:${room}`) ?? "";
                this.$open_log(filter);
              }
            }
          }
        }
      }
    }
  }

  class Places {
    rooms = Object.create(null);
    servers = Object.create(null);
    $channel(room) {
      return map(get(this.rooms, room), (info) => clone(info.name));
    }
    $server(server) {
      return clone(get(this.servers, server));
    }
  }

  class Msg {
    id = "";
    room = "";
    author = "";
    name = "";
    avatar = "";
  }

  class Kind {
    $word() {
      let value166 = this;
      if (value166 === "Server")
        return "Server";
      else if (value166 === "Channel")
        return "Channel";
      else if (value166 === "User")
        return "User";
    }
  }
  var plugin = Logger.default_();
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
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
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
