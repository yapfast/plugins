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

  // packages/client-side-block/main.js
  var exports_main = {};
  __export(exports_main, {
    Block: () => Block,
    ids: () => ids
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/client-side-block/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.client-side-block",
    name: "Client Side Block",
    version: "1.0.1",
    description: "Hide everything chosen people write, only on your side, without blocking them on Discord: add them by id or from their menu, and pick which servers it applies to. A port of Equicord's ClientSideBlock.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/client-side-block",
    source: "https://github.com/yapfast/plugins/tree/main/packages/client-side-block",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "decorate",
        "menu",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "messages.filter",
        "storage",
        "servers.read",
        "people.read"
      ]
    },
    menus: [
      {
        target: "user",
        label: "Hide or show this person",
        icon: "ban",
        action: "toggle"
      }
    ],
    commands: [
      {
        name: "hidden-people",
        description: "List the people hidden by Client Side Block"
      }
    ],
    settings: [
      {
        key: "servers_off",
        type: "string",
        label: "Guild Black List",
        description: "Guild ids to disable functionality in",
        default: "",
        max_length: 2000
      },
      {
        key: "servers_only",
        type: "string",
        label: "Guild White List",
        description: "Guild ids to enable functionality in. Empty works in every server.",
        default: "",
        max_length: 2000
      },
      {
        key: "dms",
        type: "bool",
        label: "Hide In DMs",
        description: "Should messages from blocked users also be hidden in DMs and group chats",
        default: !0
      },
      {
        key: "users",
        type: "string",
        label: "Users To Block",
        description: "Kept for older versions: moved once into Users To Block on the plugin's page.",
        default: "",
        max_length: 4000,
        when: {
          show: [
            {
              setting: "dms",
              is: !0
            },
            {
              setting: "dms",
              is: !1
            }
          ]
        }
      }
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0];
  var keys = (x) => iter(Object.keys(x));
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var is_object = object;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var and = (x, y) => x == null ? void 0 : y;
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/client-side-block/servers.js
  var SERVERS_TAG = "servers.list", OPTIONS2 = 64;
  function store(host, key, ids) {
    host.ask("settings.set", { key, value: ids.join(", ") }, "servers.set");
  }

  class Server {
    id = "";
    name = "";
    icon = "";
  }

  class Servers {
    candidates = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    redraw = !1;
    $refresh(host) {
      let answer = host.ask("servers.list", {}, SERVERS_TAG);
      if (answer != null)
        this.$servers_answered(answer);
    }
    $servers_answered(answer) {
      try {
        let value2 = answer;
        if (!(has(value2, "ok") && Array.isArray(value2.ok)))
          return !1;
        let servers = value2.ok;
        return this.candidates = collect(iter(servers).filter_map((server) => {
          try {
            return Object.assign(new Server, {
              id: requireValue(as_str(server?.id)),
              name: requireValue(as_str(server?.name)),
              icon: filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")) ?? ""
            });
          } catch (error) {
            return propagate(error);
          }
        })), sort_by(this.candidates, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase())), !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $named(id) {
      return clone(find(iter(this.candidates), (c) => equal(c.id, id))) ?? Object.assign(new Server, { id, name: id, icon: "" });
    }
    $offered(list, taken) {
      let find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = collect(filter(filter(iter(this.candidates), (c) => !contains(taken, c.id)), (c) => is_empty(find) || contains(c.name.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS2);
      return [collect(iter(matching).take(OPTIONS2)), more];
    }
    $rows(list, caption2, description, empty, taken) {
      let title3;
      if (is_empty(taken))
        title3 = caption2;
      else
        title3 = `${caption2} · ${len(taken)}`;
      let rows = [row([caption(title3)])];
      if (!is_empty(description))
        rows = append(rows, row([muted(description)]));
      if (is_empty(taken))
        rows = append(rows, row([muted(empty)]));
      for (let item4 of items(iter(taken).enumerate())) {
        let index = item4[0], id = item4[1], server = this.$named(id);
        rows = append(rows, row([
          list_row(server.icon, server.name, "", !1, [
            ghost(`${list}.remove.${index}`, "Remove")
          ])
        ]));
      }
      let value5 = this.$offered(list, taken), free = value5[0], more = value5[1], finding = clone(get(this.finding, list)) ?? "";
      if (len(this.candidates) > 12)
        rows = append(rows, row([input(`${list}.find`, "Search for a server", finding)]));
      if (is_empty(free))
        rows = append(rows, row([
          muted((() => {
            if (!is_empty(finding))
              return "Nothing matches the search.";
            else if (is_empty(this.candidates))
              return "Your servers load here.";
            else
              return "Nothing more to add.";
          })())
        ]));
      else {
        let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name));
        if (rows = append(rows, row([
          setting_with("Add a server", "", [
            picker_with_icons(`${list}.pick`, "", options, chosen),
            small(secondary(`${list}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(list, id, value, taken) {
      try {
        let rest = requireValue(strip_prefix(requireValue(strip_prefix(id, list)), "."));
        {
          let value6 = rest;
          if (value6 === "pick") {
            insert(this.choosing, list, value);
            return;
          } else if (value6 === "find") {
            insert(this.finding, list, value), this.redraw = !0;
            return;
          } else if (value6 === "add") {
            let chosen = clone(get(this.choosing, list)), free = this.$offered(list, taken)[0], pick = clone(requireValue(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free)).id), out = clone(taken);
            return out = append(out, pick), out;
          } else {
            let index = requireValue(ok(parse(requireValue(strip_prefix(rest, "remove.")))));
            return index < len(taken) ? (() => {
              let out = clone(taken);
              return remove(out, index), out;
            })() : void 0;
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
  }

  // kit/settings.js
  function marker(old, new_) {
    return `kit.migrated.${old}.${new_}`;
  }
  function migrate(host, old_key, new_key, convert) {
    let mark = marker(old_key, new_key);
    {
      let value2 = read("storage.get", mark);
      if (value2?.variant === "Value" && value2.data === null)
        ;
      else if (value2?.variant === "Value")
        return "Nothing";
      else if (value2 === "Later")
        return "Later";
    }
    let old3;
    if (host.declares(old_key)) {
      let value4 = read("settings.get", old_key);
      if (value4?.variant === "Value" && (() => {
        let value = value4.data;
        return equal(value, host.default_of(old_key));
      })()) {
        let value = value4.data;
        old3 = null;
      } else if (value4?.variant === "Value")
        old3 = value4.data;
      else if (value4 === "Later")
        return "Later";
    } else {
      let value5 = read("storage.get", old_key);
      if (value5?.variant === "Value")
        old3 = value5.data;
      else if (value5 === "Later")
        return "Later";
    }
    let as_setting = host.declares(new_key) && !(() => {
      let value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget"))
        return !0;
      else
        return !1;
    })(), outcome7;
    {
      let value8 = [old3 == null, convert_value(old3, convert)];
      if (value8[0] === !0 || value8[0] === !1 && value8[1] == null)
        outcome7 = "Nothing";
      else if (value8[0] === !1 && value8[1] != null && (() => {
        let new_ = value8[1];
        return as_setting;
      })()) {
        let new_ = value8[1];
        {
          let value9 = read("settings.get", new_key);
          if (value9?.variant === "Value" && (() => {
            let now = value9.data;
            return now != null && !equal(now, host.default_of(new_key));
          })()) {
            let now = value9.data;
            outcome7 = "Kept";
          } else if (value9?.variant === "Value")
            host.set(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value9 === "Later")
            return "Later";
        }
      } else if (value8[0] === !1 && value8[1] != null) {
        let new_ = value8[1];
        {
          let value10 = read("storage.get", new_key);
          if (value10?.variant === "Value" && value10.data === null)
            host.put(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value10?.variant === "Value")
            outcome7 = "Kept";
          else if (value10 === "Later")
            return "Later";
        }
      }
    }
    return host.put(mark, !0), outcome7;
  }
  function convert_value(old, convert) {
    if (old == null)
      return;
    else
      return filter(convert(old), (new_) => new_ != null);
  }
  function read(method, key) {
    let value11 = call_send(method, { key });
    if (!failed(value11) && has(value11, "ok"))
      return { variant: "Value", data: value11.ok };
    else if (!failed(value11) && has(value11, "pending"))
      return "Later";
    else
      return { variant: "Value", data: null };
  }

  // packages/client-side-block/main.js
  function ids(list) {
    return collect(map(filter(split(list, (c) => !is_ascii_digit(c)), (part) => is_snowflake(part)), to_owned));
  }

  class Block {
    host = new Host;
    users = Picker.default_();
    off = [];
    only = [];
    servers = new Servers;
    static default_() {
      return Object.assign(new Block, {
        host: new Host,
        users: Picker.named("blocked").$fixed(!1).$labels(Object.assign(Labels.default_(), {
          list: "Users To Block",
          empty_except: "Nobody yet. Add someone here or from their menu's Hide this person."
        })),
        off: [],
        only: [],
        servers: new Servers
      });
    }
    $migrate() {
      try {
        migrate(this.host, "users", "blocked", (old) => {
          try {
            return { allow: !1, people: collect(map(iter(ids(requireValue(as_str(old)))), (id) => ({ id, name: "" }))) };
          } catch (error) {
            return propagate(error);
          }
        }), this.users.$load(this.host);
        {
          let menu = this.host.get("hidden");
          if (menu != null) {
            for (let item2 of items(keys(menu))) {
              let id = item2;
              this.users.$add_from_menu(this.host, id, "");
            }
            this.host.remove("hidden");
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $hidden(person) {
      let value3 = discord_id(person);
      if (value3 == null)
        return !1;
      let id = value3;
      return this.users.$listed(id);
    }
    $here(room) {
      let value4 = room_parts(room);
      if (value4 != null && value4[0] === "@me")
        return this.host.boolean("dms");
      else if (value4 != null) {
        let server = value4[0];
        return !iter(this.off).any((id) => equal(id, server)) && (is_empty(this.only) || iter(this.only).any((id) => equal(id, server)));
      } else if (value4 == null)
        return !0;
    }
    $read_lists() {
      this.off = ids(this.host.string("servers_off")), this.only = ids(this.host.string("servers_only"));
    }
    $page() {
      let rows = this.users.$rows("Their messages are hidden, on this screen only.");
      rows = extended(rows, this.servers.$rows("off", "Guild Black List", "Guilds to disable functionality in.", "None yet.", this.off)), rows = extended(rows, this.servers.$rows("only", "Guild White List", "Guilds to enable functionality in. Empty works in every server.", "None yet, so it works in every server.", this.only)), rows = append(rows, row([settings_form(["dms"])])), set_slot("settings.page", tree(rows));
    }
    $decorate(request) {
      if (request.own || !this.$hidden(request.author) || !this.$here(request.room))
        return;
      return Object.assign(new Decoration, { hide: !0 }).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$migrate(), this.$read_lists(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item5 of items(answers.replies)) {
        let tag = item5[0], answer = item5[1];
        if (redraw |= this.users.$answered(tag, answer), equal(tag, SERVERS_TAG) && this.servers.$servers_answered(answer))
          redraw = !0;
      }
      if (answers.touched())
        this.$read_lists(), redecorate(), redraw = !0;
      if (redraw)
        this.$page();
    }
    $input(_ctx, input) {
      let value6 = input;
      if (value6?.kind === "widget" && (() => {
        let { slot, id, value } = value6;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value6;
        if (equal(id, "#opened"))
          return this.users.$refresh(this.host), this.servers.$refresh(this.host), this.$page();
        if (this.users.$input(this.host, id, value))
          return redecorate(), this.$page();
        if (this.users.$take_redraw())
          return this.$page();
        for (let item7 of items([
          ["off", "servers_off"],
          ["only", "servers_only"]
        ])) {
          let list = item7[0], key = item7[1], taken8;
          if (equal(list, "off"))
            taken8 = clone(this.off);
          else
            taken8 = clone(this.only);
          {
            let changed = this.servers.$input(list, id, value, taken8);
            if (changed != null) {
              if (store(this.host, key, changed), equal(list, "off"))
                this.off = changed;
              else
                this.only = changed;
              return redecorate(), this.$page();
            }
          }
        }
        if (this.servers.$take_redraw())
          this.$page();
      } else if (value6?.kind === "menu") {
        let { action, target } = value6;
        {
          let value10 = map(discord_id(target), to_owned);
          if (value10 == null)
            return;
          let id = value10, hide11;
          {
            let value12 = as_str(action);
            if (value12 === "toggle")
              hide11 = !this.users.people.$listed(id);
            else if (value12 === "hide")
              hide11 = !0;
            else if (value12 === "show")
              hide11 = !1;
            else
              return;
          }
          let known = (people) => map(find(iter(people.people), (person) => equal(person.id, id) && !is_empty(person.name)), (person) => clone(person.name)), before = known(this.users.people), changed13;
          if (hide11)
            changed13 = this.users.$add_from_menu(this.host, id, "");
          else
            changed13 = this.users.$remove(this.host, id);
          if (changed13 && equal(action, "toggle")) {
            let name = otherwise(known(this.users.people) ?? before, () => `User ${id}`);
            toast((() => {
              if (hide11)
                return `${name} is hidden now`;
              else
                return `${name} shows again`;
            })());
          }
          if (changed13)
            redecorate(), this.$page();
        }
      }
    }
    $command(_ctx, _command) {
      let people = this.users.people.people;
      if (is_empty(people))
        return { notice: { text: "Nobody is hidden" } };
      return { notice: { text: `Hidden: ${collect(map(iter(people), (person) => {
        if (is_empty(person.name))
          return clone(person.id);
        else
          return clone(person.name);
      })).join(", ")}` } };
    }
  }
  var plugin = Block.default_();
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
