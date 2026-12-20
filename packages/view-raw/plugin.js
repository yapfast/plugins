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

  // packages/view-raw/main.js
  var exports_main = {};
  __export(exports_main, {
    CELL_BYTES: () => CELL_BYTES,
    LOGGER: () => LOGGER,
    MAX_CELLS: () => MAX_CELLS,
    SENSITIVE: () => SENSITIVE,
    ViewRaw: () => ViewRaw,
    bare_id: () => bare_id,
    canonical: () => canonical,
    chunks: () => chunks,
    strip: () => strip
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/view-raw/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.view-raw",
    name: "ViewRaw",
    version: "1.0.1",
    description: "View and copy the raw data of a message, person, profile, conversation, server or role: a View raw row in their menus, and a button on a message's hover bar. A port of Vencord's and Equicord's ViewRaw.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/view-raw",
    source: "https://github.com/yapfast/plugins/tree/main/packages/view-raw",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: { capabilities: ["clipboard.write", "messages.read", "people.read", "servers.read"] },
    menus: [
      { target: "message", icon: "code", label: "View raw", action: "message", when: { setting: { setting: "message_menu", is: !0 } } },
      { target: "message", icon: "copy", label: "Copy raw content", action: "message_copy", when: { setting: { setting: "message_menu", is: !0 } } },
      { target: "user", icon: "code", label: "View raw", action: "user", when: { setting: { setting: "user_menu", is: !0 } } },
      { target: "user_profile", icon: "code", label: "View raw profile", action: "profile", when: { setting: { setting: "profile_menu", is: !0 } } },
      { target: "channel", icon: "code", label: "View raw", action: "channel", when: { setting: { setting: "channel_menu", is: !0 } } },
      { target: "thread", icon: "code", label: "View raw", action: "channel", when: { setting: { setting: "channel_menu", is: !0 } } },
      { target: "group_dm", icon: "code", label: "View raw", action: "channel", when: { setting: { setting: "channel_menu", is: !0 } } },
      { target: "server", icon: "code", label: "View raw", action: "server", when: { setting: { setting: "server_menu", is: !0 } } },
      { target: "role", icon: "code", label: "View raw", action: "role", when: { setting: { setting: "role_menu", is: !0 } } }
    ],
    settings: [
      { key: "hover_heading", type: "heading", label: "Message toolbar", description: "The button on a message's hover bar." },
      { key: "hover_button", type: "bool", label: "Show the button", description: "A Raw button on a message's hover bar.", default: !0 },
      {
        key: "click_method",
        type: "select",
        label: "What the button does",
        description: "The original's left click and right click: the button does one, and the message's menu rows do the other.",
        default: "view",
        options: [
          { value: "view", label: "View the raw data" },
          { value: "copy", label: "Copy the raw content" }
        ],
        when: { enable: { setting: "hover_button", is: !0 } }
      },
      { key: "menus_heading", type: "heading", label: "Menu rows", description: "Where View raw is added." },
      { key: "message_menu", type: "bool", label: "Messages", description: "View raw and Copy raw content in a message's menu.", default: !0 },
      { key: "user_menu", type: "bool", label: "People", description: "View raw in a person's menu.", default: !0 },
      { key: "profile_menu", type: "bool", label: "Profiles", description: "View raw profile in a profile's menu (their bio, roles, connections and mutual servers).", default: !0 },
      { key: "channel_menu", type: "bool", label: "Conversations", description: "View raw in a channel's, thread's or group DM's menu.", default: !0 },
      { key: "server_menu", type: "bool", label: "Servers", description: "View raw in a server's menu, with its roles, emojis and stickers.", default: !0 },
      { key: "role_menu", type: "bool", label: "Roles", description: "View raw in a role's menu.", default: !0 },
      { key: "data_heading", type: "heading", label: "Data", description: "What the raw view holds." },
      { key: "strip_sensitive_data", type: "bool", label: "Remove sensitive data", description: "Leaves out email, phone and other private fields of a person, such as your own email and phone number.", default: !0 }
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
  var collect = (x) => [...x];
  var joinText = (x) => [...x].join("");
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get;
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0, as_object_mut = as_object;
  var is_object = object;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
  var is_char_boundary = (x, i) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]);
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var rsplit = (x, p) => split(x, p).rev();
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }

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

  // kit/text.js
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
  }
  function discord_id(id) {
    try {
      let tail = requireValue(find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)));
      return is_snowflake(tail) ? tail : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var room_parts = discord_room_parts;
  function role_target(target) {
    return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [void 0, target];
  }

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
  function code(text5) {
    return cell("code", text5);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/view-raw/main.js
  var CELL_BYTES = 3900, MAX_CELLS = 24, SENSITIVE = [
    "email",
    "phone",
    "storeCountry",
    "store_country",
    "personalConnectionId",
    "personal_connection_id"
  ], LOGGER = [
    "editHistory",
    "edit_history",
    "deleted",
    "firstEditTimestamp",
    "first_edit_timestamp"
  ];
  function strip(value, keys) {
    let object = as_object_mut(value);
    if (object != null)
      for (let item2 of items(keys))
        remove(object, item2);
  }
  function canonical(data) {
    let value3 = data;
    if (Array.isArray(value3))
      iter(value3).for_each(canonical);
    else if (object(value3)) {
      let object = value3;
      {
        let value4, room;
        if ((value4 = map(filter(and_then(get(object, "room"), as_str), (room) => starts_with(room, "discord:")), to_owned), value4 != null) && (room = value4, !0)) {
          remove(object, "room");
          {
            let value5, server, channel;
            if ((value5 = room_parts(room), value5 != null) && (server = value5[0], !0) && (channel = value5[1], !0)) {
              if (insert(object, "channel_id", channel), !equal(server, "@me"))
                insert(object, "guild_id", server);
            }
          }
        }
      }
      for (let item6 of items(iter(object))) {
        let key = item6[0], value = item6[1];
        {
          let value7 = [as_str(key), map(as_str(value), bare_id)];
          if ((value7[0] === "id" || value7[0] === "reply_to" || value7[0] === "message") && value7[1] != null) {
            let id = value7[1];
            object[key] = id;
          } else
            canonical(value);
        }
      }
    }
  }
  function bare_id(id) {
    {
      let value8, channel;
      if ((value8 = filter(room_parts(id), (arg9) => starts_with(id, "discord:")), value8 != null) && (channel = value8[1], !0))
        return channel;
    }
    return otherwise(strip_prefix(id, "discord:"), () => strip_prefix(id, "d:")) ?? id;
  }
  function chunks(text) {
    let out = [], current = "", cut = !1;
    for (let item10 of items(split(text, `
`))) {
      let rest = item10;
      while (!0) {
        let room = saturating_sub(CELL_BYTES, len(current) + 1);
        if (len(rest) <= room) {
          if (!is_empty(current))
            current = append(current, `
`);
          current += rest;
          break;
        }
        if (!is_empty(current) && len(rest) <= CELL_BYTES) {
          out = append(out, take(current, (next) => current = next));
          continue;
        }
        let room11;
        if (is_empty(current))
          room11 = CELL_BYTES;
        else
          room11 = room;
        let end = Math.min(room11, len(rest));
        while (end > 0 && !is_char_boundary(rest, end))
          end -= 1;
        if (equal(end, 0)) {
          out = append(out, take(current, (next) => current = next));
          continue;
        }
        if (!is_empty(current))
          current = append(current, `
`);
        current += rest.slice(0, end), out = append(out, take(current, (next) => current = next)), rest = rest.slice(end, void 0);
      }
      if (len(out) >= MAX_CELLS) {
        cut = !0;
        break;
      }
    }
    if (!is_empty(current) && len(out) < MAX_CELLS)
      out = append(out, current);
    else if (!is_empty(current))
      cut = !0;
    if (cut)
      truncate(out, MAX_CELLS), out = append(out, "… cut short here: Copy has all of it");
    return out;
  }

  class ViewRaw {
    host = new Host;
    room = "";
    open = 0;
    kind = "";
    data = void 0;
    content = void 0;
    shown = !1;
    role = "";
    $open_room() {
      return clone(this.room);
    }
    $json() {
      return JSON.stringify(this.data, (_, v) => object(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => cmp(a, b))) : v, 2) ?? "";
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Message toolbar", [form(["hover_button", "click_method"])]);
      rows = extended(rows, group("Menu rows", [
        form(["message_menu", "user_menu", "profile_menu", "channel_menu", "server_menu", "role_menu"])
      ])), rows = extended(rows, group("Data", [form(["strip_sensitive_data"])])), set_slot("settings.page", tree(rows));
    }
    $draw_button() {
      if (this.host.boolean("hover_button")) {
        let value12 = (() => {
          if (equal(this.host.string("click_method"), "copy"))
            return ["copy", "Copy raw content"];
          else
            return ["code", "View raw"];
        })(), icon = value12[0], label = value12[1];
        set_slot("message.actions", tree([row([tip(icon_button("raw", icon, label), label)])]));
      } else
        clear_slot("message.actions");
    }
    $show() {
      this.shown = !0, canonical(this.data);
      let json = this.$json(), rows = [row([title(`Raw ${this.kind} Data`)])];
      {
        let value13, content;
        if ((value13 = filter(this.content, (c) => !is_empty(c)), value13 != null) && (content = value13, !0))
          rows = append(rows, row([caption("Message Content")])), rows = extended(rows, map(iter(chunks(content)), (c) => row([code(c)]))), rows = append(rows, row([caption("Message Data")]));
      }
      rows = extended(rows, map(iter(chunks(json)), (c) => row([code(c)])));
      let buttons = [secondary("copy_data", `Copy ${this.kind} Data`)];
      if (is_some_and(this.content, (c) => !is_empty(c)))
        buttons = append(buttons, secondary("copy_content", "Copy raw content"));
      rows = append(rows, end_buttons(buttons)), dialog(tree(rows));
    }
    $fail(what) {
      toast(`Couldn't read the raw data of ${what}`);
    }
    $reset(kind) {
      this.open += 1, this.kind = kind, this.data = null, this.content = void 0, this.shown = !1, this.role = clear(this.role);
    }
    $ask(method, payload, part) {
      let tag = `${this.open}:${part}`;
      {
        let answer = this.host.ask(method, payload, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $message(target, copy) {
      this.$reset("Message");
      let room = this.$open_room();
      this.$ask("messages.get", { room, message: target }, (() => {
        if (copy)
          return "copy";
        else
          return "message";
      })());
    }
    $start(action, target) {
      let strip_server = (room) => filter(map(room_parts(room), (arg15) => arg15[0]), (s) => !equal(s, "@me"));
      {
        let value16 = action;
        if (value16 === "message")
          this.$message(target, !1);
        else if (value16 === "message_copy")
          this.$message(target, !0);
        else if (value16 === "user")
          this.$reset("User"), this.$ask("people.get", { person: target }, "user");
        else if (value16 === "profile") {
          this.$reset("Profile");
          let payload = { person: target }, room = this.$open_room();
          {
            let server = strip_server(room);
            if (server != null)
              payload.server = server;
          }
          this.$ask("people.profile", payload, "profile");
        } else if (value16 === "channel")
          this.$reset("Channel"), this.$ask("rooms.get", { room: target }, "channel");
        else if (value16 === "server") {
          this.$reset("Server");
          let id = discord_id(target) ?? target;
          this.$ask("servers.list", {}, `server:${id}`), this.$ask("servers.details", { server: id }, "details");
        } else if (value16 === "role") {
          this.$reset("Role");
          let value18 = role_target(target), server = value18[0], role = value18[1];
          this.role = discord_id(role) ?? role;
          {
            let value19 = server;
            if (value19 != null) {
              let server20 = value19;
              {
                let server21 = discord_id(server20) ?? server20;
                this.$ask("servers.details", { server: server21 }, "role");
              }
            } else if (value19 == null)
              toast("Open the role from a server to view its raw data");
          }
        }
      }
    }
    $reply(tag, answer) {
      let value22 = split_once(tag, ":");
      if (value22 == null)
        return;
      let generation = value22[0], part = value22[1];
      if (!equal(ok(parse(generation)), this.open))
        return;
      let value23 = answer;
      if (!has(value23, "ok")) {
        if (!this.shown)
          this.$fail(`that ${this.kind.toLowerCase()}`);
        return;
      }
      let value = value23.ok;
      if (value == null) {
        if (!this.shown)
          this.$fail(`that ${this.kind.toLowerCase()}`);
        return;
      }
      let strip_private = this.host.boolean("strip_sensitive_data");
      {
        let value24 = part;
        if (value24 === "message" || value24 === "copy") {
          strip(value, LOGGER);
          {
            let value25, author;
            if (strip_private && (value25 = get_mut(value, "author"), value25 != null) && (author = value25, !0))
              strip(author, SENSITIVE);
          }
          let raw = filter(as_str(value?.body_raw), (b) => !is_empty(b)) ?? as_str(value?.body) ?? "";
          if (equal(part, "copy")) {
            if (is_empty(raw))
              toast("Can't copy empty message.");
            else
              post("clipboard.write", { text: raw }), toast_icon("Content copied to clipboard!", "check");
            return;
          }
          this.content = raw, this.data = value;
        } else if (value24 === "user" || value24 === "profile") {
          if (strip_private)
            strip(value, SENSITIVE);
          this.data = value;
        } else if (value24 === "channel")
          this.data = value;
        else if (value24 === "details") {
          if (!is_object(this.data))
            this.data = {};
          {
            let value26, into, from;
            if ((value26 = [as_object_mut(this.data), as_object(value)], value26[0] != null && value26[1] != null) && (into = value26[0], !0) && (from = value26[1], !0))
              for (let item27 of items(from)) {
                let key = item27[0], item = item27[1];
                insert(into, clone(key), clone(item));
              }
          }
        } else if (value24 === "role") {
          let value28 = and_then(as_array(value?.roles), (all) => find(iter(all), (r) => equal(as_str(r?.id), as_str(this.role))));
          if (value28 == null) {
            this.$fail("that role");
            return;
          }
          let found = value28;
          this.data = clone(found);
        } else {
          let other = value24;
          {
            let value29 = strip_prefix(other, "server:");
            if (value29 == null)
              return;
            let id = value29, value30 = and_then(as_array(value), (all) => find(iter(all), (s) => equal(as_str(s?.id), id)));
            if (value30 == null) {
              if (!this.shown)
                this.$fail("that server");
              return;
            }
            let merged = clone(value30);
            {
              let value31, into, old;
              if ((value31 = [as_object_mut(merged), as_object(this.data)], value31[0] != null && value31[1] != null) && (into = value31[0], !0) && (old = value31[1], !0))
                for (let item32 of items(old)) {
                  let key = item32[0], item = item32[1];
                  insert(into, clone(key), clone(item));
                }
            }
            this.data = merged;
          }
        }
      }
      this.$show();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw_button(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw_button(), this.$page();
      for (let item33 of items(answers.replies)) {
        let tag = item33[0], answer = item33[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value34;
        if (value34 = event, value34?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value35 = input;
      if (value35?.kind === "menu") {
        let { action, target } = value35;
        this.$start(action, target);
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id, subject } = value35;
        return equal(slot, "message.actions") && equal(id, "raw");
      })()) {
        let { slot, id, subject } = value35;
        {
          let copy = equal(this.host.string("click_method"), "copy");
          this.$message(subject, copy);
        }
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id } = value35;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value35;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id } = value35;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value35;
        {
          let value36 = as_str(id);
          if (value36 === "copy_data" && (() => this.data != null)())
            post("clipboard.write", { text: this.$json() }), toast_icon(`${this.kind} data copied to clipboard!`, "check");
          else if (value36 === "copy_content") {
            let value37, content;
            if ((value37 = this.content, value37 != null) && (content = value37, !0))
              post("clipboard.write", { text: content }), toast_icon("Content copied to clipboard!", "check");
          }
        }
      }
    }
  }
  var plugin = new ViewRaw;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
