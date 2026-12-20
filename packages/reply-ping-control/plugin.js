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

  // packages/reply-ping-control/main.js
  var exports_main = {};
  __export(exports_main, {
    Choice: () => Choice,
    Facts: () => Facts,
    PAGE: () => PAGE,
    ReplyPingControl: () => ReplyPingControl,
    Rules: () => Rules,
    decide: () => decide
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/reply-ping-control/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.reply-ping-control",
    name: "Reply Ping Control",
    version: "1.0.1",
    description: "Decide which replies ping their author, person by person and server by server. Yapfast's own Settings > Messages switch and the reply bar's @ already set one default; this adds lists on top: people, and roles, you never or always ping when you reply, replies to bots and to yourself, and people whose replies to you stay quiet (no pop-up, no sound), and where it works (servers, channels, DMs), with the lists picked by name. A port of Vencord's NoReplyMention and Equicord's ReplyPingControl, trimmed to what Yapfast doesn't do itself.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/reply-ping-control",
    source: "https://github.com/yapfast/plugins/tree/main/packages/reply-ping-control",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:reply_start"
      ]
    },
    permissions: {
      capabilities: [
        "messages.intercept",
        "notifications.intercept",
        "messages.read",
        "people.read",
        "servers.read",
        "storage"
      ]
    },
    settings: [
      {
        key: "others",
        type: "select",
        label: "Replies to everyone not listed",
        description: "What happens to a reply when no list below says otherwise. Keep means Yapfast's own switch and the reply bar's @ decide, as they do without the plugin.",
        default: "keep",
        options: [
          {
            value: "keep",
            label: "Keep what Yapfast has"
          },
          {
            value: "never",
            label: "Never ping"
          },
          {
            value: "always",
            label: "Always ping"
          }
        ]
      },
      {
        key: "bots",
        type: "select",
        label: "Replies to bots",
        description: "Bots are told apart from people before the lists are read; a bot you listed by name follows its list.",
        default: "keep",
        options: [
          {
            value: "keep",
            label: "Same as everyone else"
          },
          {
            value: "never",
            label: "Never ping"
          },
          {
            value: "always",
            label: "Always ping"
          }
        ]
      },
      {
        key: "skip_own",
        type: "bool",
        label: "Leave replies to my own messages alone",
        description: "Replying to yourself pings nobody on Discord. On, the plugin does not touch these; off, your lists and the choices above apply to them too.",
        default: !0
      },
      {
        key: "notify",
        type: "bool",
        label: "Say when a reply's ping was changed",
        description: "A short line at the top when the plugin turned a reply's @ on or off.",
        default: !0
      }
    ],
    limits: {
      memory_pages: 64
    }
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x, as_slice = to_owned;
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var std_collections_HashMap_from = Object.fromEntries;
  var and = (x, y) => x == null ? void 0 : y;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var values_mut = values;
  var actions_reply_ping = (room, ping) => call("composer.reply_ping", { room, ping })?.ok;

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
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function divider() {
    return { kind: "divider" };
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

  // kit/hooks.js
  function notification(pending) {
    return new Notify(clone(pending));
  }
  function reply_ping(draft, ping) {
    if (draft.reply_to == null || equal(draft.reply_ping, ping))
      return "unchanged";
    return { changed: { draft: Object.assign(clone(draft), { reply_ping: ping }) } };
  }

  class Notify {
    constructor(value) {
      this[0] = value;
    }
    $title(title) {
      return this[0].title = title, this;
    }
    $body(body) {
      return this[0].body = body, this;
    }
    $quiet(quiet) {
      return this[0].quiet = quiet, this;
    }
    $volume(percent) {
      return this[0].volume = Math.min(percent, 100), this;
    }
    $avatar(avatar) {
      return this[0].avatar = avatar, this;
    }
    $show() {
      return this[0].show = !0, { changed: { notification: this[0] } };
    }
    $keep_back() {
      return this[0].show = !1, { changed: { notification: this[0] } };
    }
    $answer() {
      return { changed: { notification: this[0] } };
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

  // kit/roles.js
  var EXCEPT2 = "Every role except these", ONLY2 = "Only these roles", CHOOSE = "Choose a server", OPTIONS2 = 64;
  function sub_line(server, colour) {
    let value1 = [is_empty(server), colour];
    if (value1[0] === !0 && value1[1] == null)
      return "";
    else if (value1[0] === !0 && value1[1] != null) {
      let colour2 = value1[1];
      return `#${format(colour2, "06x")}`;
    } else if (value1[0] === !1 && value1[1] == null)
      return server;
    else if (value1[0] === !1 && value1[1] != null) {
      let colour3 = value1[1];
      return `${server} · #${format(colour3, "06x")}`;
    }
  }

  class Role {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    server = "";
    server_name = "";
    id = "";
    name = "";
    colour = void 0;
    icon = "";
  }

  class Roles {
    allow = !1;
    roles = [];
    $listed(server, role) {
      return iter(this.roles).any((listed) => equal(listed.id, role) && equal(listed.server, server));
    }
    $covers(server, role) {
      return equal(this.$listed(server, role), this.allow);
    }
    $covers_any(server, roles) {
      return equal(iter(roles).any((role) => this.$listed(server, role)), this.allow);
    }
  }

  class Labels2 {
    mode = "";
    except = "";
    only = "";
    list = "";
    server = "";
    add = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels2, {
        mode: "Which roles",
        except: EXCEPT2,
        only: ONLY2,
        list: "Roles",
        server: "Server",
        add: "Add a role",
        empty_except: "None yet, so every role counts.",
        empty_only: "None yet. No role counts until you add one."
      });
    }
  }

  class Server {
    id = "";
    name = "";
    icon = "";
  }

  class Picker2 {
    name = "";
    labels = Labels2.default_();
    fixed = void 0;
    default_allow = !1;
    roles = new Roles;
    servers = [];
    server = void 0;
    details = Object.create(null);
    asked = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    want = void 0;
    static default_() {
      return Picker2.named("roles");
    }
    static named(name) {
      return Object.assign(new Picker2, {
        name,
        labels: Labels2.default_(),
        fixed: void 0,
        default_allow: !1,
        roles: new Roles,
        servers: [],
        server: void 0,
        details: Object.create(null),
        asked: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1,
        want: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.roles.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.roles.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(server, role) {
      return this.roles.$covers(server, role);
    }
    $covers_any(server, roles) {
      return this.roles.$covers_any(server, roles);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.roles = hydrate(Object.assign(new Roles, { allow: this.default_allow }), host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.roles.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      {
        let answer = host.ask("servers.list", {}, this.$tag("servers"));
        if (answer != null)
          this.$take_servers(answer);
      }
      {
        let value6, server;
        if ((value6 = clone(this.server), value6 != null) && (server = value6, !0))
          this.$ask_roles(host, server);
      }
    }
    $choose_server(host, server) {
      if (is_empty(server) || equal(server, "@me"))
        return;
      this.server = server, this.$ask_roles(host, server);
    }
    $ask_roles(host, server) {
      if (contains_key(this.details, server) || !insert(this.asked, server))
        return;
      {
        let answer = host.ask("servers.details", { server }, this.$tag(`roles.${server}`));
        if (answer != null)
          this.$take_roles(server, answer);
      }
    }
    $answered(tag, answer) {
      let value8 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value8 == null)
        return !1;
      let what = value8;
      if (equal(what, "servers"))
        return this.$take_servers(answer);
      {
        let value9 = strip_prefix(what, "roles.");
        if (value9 != null) {
          let server = value9;
          {
            let server10 = server;
            return this.$take_roles(server10, answer);
          }
        } else if (value9 == null)
          return !1;
      }
    }
    $take_servers(answer) {
      try {
        let value11 = answer;
        if (!(has(value11, "ok") && Array.isArray(value11.ok)))
          return !1;
        let servers = value11.ok;
        this.servers = collect(iter(servers).filter_map((server) => {
          try {
            return Object.assign(new Server, {
              id: requireValue(as_str(server?.id)),
              name: requireValue(as_str(server?.name)),
              icon: filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")) ?? ""
            });
          } catch (error) {
            return propagate(error);
          }
        })), sort_by(this.servers, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
        for (let item12 of items(values_mut(this.details))) {
          let roles = item12;
          for (let item13 of items(roles)) {
            let role = item13;
            {
              let value14, server;
              if ((value14 = find(iter(this.servers), (server) => equal(server.id, role.server)), value14 != null) && (server = value14, !0))
                role.server_name = clone(server.name);
            }
          }
        }
        return !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $take_roles(server, answer) {
      try {
        let value15 = answer;
        if (!has(value15, "ok"))
          return insert(this.details, server, []), !0;
        let details = value15.ok, server_name = this.$server_name(server), roles = collect(iter(as_array(details?.roles)).filter_map((role) => {
          try {
            let id = requireValue(as_str(role?.id));
            if (equal(id, server))
              return;
            return [
              as_i64(role?.position) ?? 0,
              Object.assign(new Role, {
                server,
                server_name: clone(server_name),
                id,
                name: as_str(role?.name) ?? id,
                colour: filter(map(as_u64(role?.colour), (colour) => integer(colour)), (colour) => !equal(colour, 0)),
                icon: filter(as_str(role?.icon), (icon) => starts_with(icon, "https://")) ?? ""
              })
            ];
          } catch (error) {
            return propagate(error);
          }
        }));
        return sort_by(roles, (a, b) => cmp(b[0], a[0])), insert(this.details, server, collect(map(iter(roles), (arg16) => arg16[1]))), !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $server_name(server) {
      return map(find(iter(this.servers), (known) => equal(known.id, server)), (known) => clone(known.name)) ?? "";
    }
    $server_icon(server) {
      return map(find(iter(this.servers), (known) => equal(known.id, server)), (known) => clone(known.icon)) ?? "";
    }
    $offered() {
      let value17 = this.server;
      if (value17 == null)
        return [[], 0];
      let server = value17, find = this.finding.trim().toLowerCase(), all = map(get(this.details, server), as_slice) ?? [], seen = Object.create(null), matching = [];
      for (let item18 of items(all)) {
        let role = item18, n = entry(seen, as_str(role.name)).$or_default();
        if (n += 1, this.roles.$listed(role.server, role.id) || !(is_empty(find) || contains(role.name.toLowerCase(), find)))
          continue;
        let label19;
        if (n > 1)
          label19 = `${role.name} (${n})`;
        else
          label19 = clone(role.name);
        matching = append(matching, [label19, role]);
      }
      let more = saturating_sub(len(matching), OPTIONS2);
      return truncate(matching, OPTIONS2), [matching, more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode20;
        if (this.roles.allow)
          mode20 = labels.only;
        else
          mode20 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode20))
        ]));
      }
      let listed = this.roles.roles, caption21;
      if (is_empty(listed))
        caption21 = clone(labels.list);
      else
        caption21 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption21)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.roles.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item22 of items(iter(listed).enumerate())) {
        let index = item22[0], role = item22[1], picture23;
        if (is_empty(role.icon))
          picture23 = this.$server_icon(role.server);
        else
          picture23 = clone(role.icon);
        let server_name24;
        if (is_empty(role.server_name))
          server_name24 = this.$server_name(role.server);
        else
          server_name24 = clone(role.server_name);
        rows = append(rows, row([
          list_row(picture23, role.name, sub_line(server_name24, role.colour), !1, [
            ghost(`${name}.remove.${index}`, "Remove")
          ])
        ]));
      }
      if (is_empty(this.servers))
        return rows = append(rows, row([muted("Your servers show up here once Yapfast lists them.")])), rows;
      let options = [];
      if (this.server == null)
        options = append(options, [CHOOSE, ""]);
      options = extended(options, map(iter(this.servers).take(200), (server) => [clone(server.name), clone(server.icon)]));
      let chosen = otherwise(filter(map(this.server, (id) => this.$server_name(id)), (name25) => !is_empty(name25)), () => CHOOSE);
      rows = append(rows, row([
        setting(labels.server, "", picker_with_icons(`${name}.server`, "", options, chosen))
      ]));
      let value26 = this.server;
      if (value26 == null)
        return rows;
      let server = value26, value27 = get(this.details, server);
      if (value27 == null)
        return rows = append(rows, row([spinner("Reading the server's roles")])), rows;
      let all = value27;
      if (len(all) > 12)
        rows = append(rows, row([input(`${name}.find`, "Search for a role", this.finding)]));
      let value28 = this.$offered(), free = value28[0], more = value28[1];
      if (is_empty(free))
        return rows = append(rows, row([
          muted((() => {
            if (is_empty(all))
              return "This server has no roles to pick.";
            else if (!is_empty(this.finding.trim()))
              return "No role matches the search.";
            else
              return "Every role of this server is listed.";
          })())
        ])), rows;
      let options30 = collect(map(iter(free), (arg29) => {
        let label = arg29[0], role = arg29[1];
        return [clone(label), clone(role.icon)];
      })), chosen32 = clone((find(iter(free), (arg31) => {
        let label = arg31[0];
        return equal(label, this.choosing);
      }) ?? free[0])[0]);
      if (rows = append(rows, row([
        setting_with(labels.add, "", [
          picker_with_icons(`${name}.pick`, "", options30, chosen32),
          small(secondary(`${name}.add`, "Add"))
        ])
      ])), more > 0)
        rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      return rows;
    }
    $input(host, id, value) {
      let edit = this.$edit(id, value);
      {
        let server = take(this.want, (v) => this.want = void 0);
        if (server != null)
          this.$ask_roles(host, server);
      }
      {
        let value34 = edit;
        if (value34 === "Changed")
          return host.put(this.name, this.roles), !0;
        else if (value34 === "Redraw")
          return this.redraw = !0, !1;
        else if (value34 === "None")
          return !1;
      }
    }
    $edit(id, value) {
      let value35 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value35 == null)
        return "None";
      let rest = value35;
      {
        let value36 = rest;
        if (value36 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.roles.allow))
            return "None";
          this.roles.allow = allow;
        } else if (value36 === "server") {
          let value37 = map(find(iter(this.servers), (server) => equal(server.name, value)), (server) => clone(server.id));
          if (value37 == null)
            return "None";
          let server = value37;
          if (!equal(this.server, server))
            this.server = clone(server), this.choosing = clear(this.choosing), this.finding = clear(this.finding), this.want = server;
          return "Redraw";
        } else if (value36 === "pick")
          return this.choosing = value, "None";
        else if (value36 === "find")
          return this.finding = value, "Redraw";
        else if (value36 === "add") {
          let free = this.$offered()[0], value41 = map(find(iter(free), (arg40) => {
            let label = arg40[0];
            return equal(label, this.choosing);
          }) ?? first(free), (arg39) => {
            let role = arg39[1];
            return clone(role);
          });
          if (value41 == null)
            return "None";
          let pick = value41;
          this.roles.roles = append(this.roles.roles, pick), this.choosing = clear(this.choosing);
        } else {
          let value42 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value42 == null)
            return "None";
          let index = value42;
          if (index >= len(this.roles.roles))
            return "None";
          remove(this.roles.roles, index);
        }
      }
      return "Changed";
    }
  }

  // kit/scope.js
  var EXCEPT3 = "Everywhere except these", ONLY3 = "Only in these", OPTIONS3 = 64;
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

  class Labels3 {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels3, {
        mode: "Where it works",
        except: EXCEPT3,
        only: ONLY3,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker3 {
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
    labels = Labels3.default_();
    fixed = void 0;
    static default_() {
      return Picker3.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker3, {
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
        labels: Labels3.default_(),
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
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS3);
      return [collect(iter(matching).take(OPTIONS3)), more];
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

  // packages/reply-ping-control/main.js
  var PAGE = [["Replies", ["others", "bots", "skip_own", "notify"]]];
  function decide(facts, rules) {
    if (facts.own && rules.skip_own)
      return;
    if (facts.never_person)
      return !1;
    if (facts.always_person)
      return !0;
    if (facts.never_role)
      return !1;
    if (facts.always_role)
      return !0;
    if (facts.bot && !equal(rules.bots, "Keep"))
      return Choice.prototype.$ping.call(rules.bots);
    return Choice.prototype.$ping.call(rules.others);
  }

  class Facts {
    own = !1;
    bot = !1;
    never_person = !1;
    always_person = !1;
    never_role = !1;
    always_role = !1;
  }

  class Rules {
    others = "Keep";
    bots = "Keep";
    skip_own = !1;
  }

  class ReplyPingControl {
    host = new Host;
    never = Picker.default_();
    always = Picker.default_();
    quiet = Picker.default_();
    never_roles = Picker2.default_();
    always_roles = Picker2.default_();
    places = Picker3.default_();
    me = void 0;
    static default_() {
      let people_labels = (list, empty) => Object.assign(Labels.default_(), { list, empty_only: empty }), role_labels = (list, empty) => Object.assign(Labels2.default_(), { list, empty_only: empty });
      return Object.assign(new ReplyPingControl, {
        host: new Host,
        never: Picker.named("never").$fixed(!0).$labels(people_labels("Never ping these people", "Nobody yet.")),
        always: Picker.named("always").$fixed(!0).$labels(people_labels("Always ping these people", "Nobody yet.")),
        quiet: Picker.named("quiet_from").$fixed(!0).$labels(people_labels("Don't notify me of their replies", "Nobody yet.")),
        never_roles: Picker2.named("never_roles").$fixed(!0).$labels(role_labels("Never ping people with these roles", "No role yet.")),
        always_roles: Picker2.named("always_roles").$fixed(!0).$labels(role_labels("Always ping people with these roles", "No role yet.")),
        places: Picker3.default_().$labels(Object.assign(new Labels3, {
          mode: "Where it works",
          except: EXCEPT3,
          only: ONLY3,
          servers: "Servers",
          channels: "Channels, DMs and people",
          empty_except: "None yet, so the lists work everywhere.",
          empty_only: "None yet, so the lists work nowhere."
        })),
        me: void 0
      });
    }
    $rules() {
      return Object.assign(new Rules, {
        others: Choice.of(this.host.string("others")),
        bots: Choice.of(this.host.string("bots")),
        skip_own: this.host.boolean("skip_own")
      });
    }
    $replied_to(room, message) {
      try {
        let value1 = requireValue(this.host.ask("messages.get", { room, message }, "replied"));
        if (has(value1, "ok")) {
          let value = value1.ok;
          return ok(value);
        } else
          return;
      } catch (error) {
        return propagate(error);
      }
    }
    $roles_of(room, person) {
      let wanted = !is_empty(this.never_roles.roles.roles) || !is_empty(this.always_roles.roles.roles), value3 = filter(room_parts(room), (arg2) => {
        let server = arg2[0];
        return wanted && !equal(server, "@me");
      });
      if (value3 == null)
        return [];
      let server = value3[0];
      {
        let value4 = this.host.ask("people.member", { server, person }, "member");
        if (value4 != null && has(value4, "ok")) {
          let member = value4.ok;
          return map(as_array(member?.roles), (roles) => collect(iter(roles).filter_map((role) => map(as_str(role), to_owned)))) ?? [];
        } else
          return [];
      }
    }
    $me() {
      {
        let value5, me;
        if (this.me == null && (value5 = this.host.ask("account.me", {}, "me"), value5 != null && has(value5, "ok")) && (me = value5.ok, !0))
          this.me = map(as_str(me?.id), to_owned);
      }
      return clone(this.me);
    }
    $quiet_reply(n) {
      if (!n.show || is_empty(n.reply_author) || !this.quiet.$listed(discord_person_id(n.author)) || !this.places.scope.$covers(n.room))
        return !1;
      return is_some_and(this.$me(), (me) => equal(discord_person_id(n.reply_author), me));
    }
    $decision(room, author, own, bot) {
      let person = discord_id(author) ?? author, roles = this.$roles_of(room, person), server = map(room_parts(room), (arg6) => arg6[0]) ?? "", facts = Object.assign(new Facts, {
        own,
        bot,
        never_person: this.never.$listed(person),
        always_person: this.always.$listed(person),
        never_role: this.never_roles.$covers_any(server, roles),
        always_role: this.always_roles.$covers_any(server, roles)
      });
      return decide(facts, this.$rules());
    }
    $reply_start(event) {
      let start = event.payload, value7 = [as_str(start?.room), as_str(start?.message), as_str(start?.author)];
      if (!(value7[0] != null && value7[1] != null && value7[2] != null))
        return;
      let room = value7[0], message = value7[1], author = value7[2];
      if (!this.places.scope.$covers(room))
        return;
      let bot = !equal(this.$rules().bots, "Keep") && is_some_and(this.$replied_to(room, message), (original) => original.author.bot), value8 = this.$decision(room, author, as_bool(start?.own) ?? !1, bot);
      if (value8 == null)
        return;
      let ping = value8;
      if (equal(as_bool(start?.ping), ping) || !(actions_reply_ping(room, ping) ?? !1))
        return;
      if (this.host.boolean("notify")) {
        let name = filter(as_str(start?.author_name), (name) => !is_empty(name)) ?? "them";
        toast_icon((() => {
          if (ping)
            return `Pinging ${name}`;
          else
            return `Not pinging ${name}`;
        })(), "at");
      }
    }
    $page() {
      let rows = [
        row([
          muted("Yapfast's own switch (Settings > Messages > Mention people you reply to) and the reply bar's @ set the choice when nobody is listed. A listed person's rule wins over the reply bar's @ for that reply, decided when you send. A person's entry wins over their roles, Never wins over Always.")
        ])
      ];
      rows = extended(rows, sections(PAGE)), rows = extended(rows, this.never.$rows("A reply to them goes out without the @.")), rows = extended(rows, this.always.$rows("A reply to them goes out with the @.")), rows = extended(rows, this.never_roles.$rows("Roles in the server the reply is sent in.")), rows = extended(rows, this.always_roles.$rows("Roles in the server the reply is sent in.")), rows = append(rows, row([caption("Incoming replies")])), rows = extended(rows, this.quiet.$rows("Their replies to you show no pop-up and make no sound. The badge count stays Discord's.")), rows = append(rows, row([caption("Where")])), rows = extended(rows, this.places.$rows("The lists work everywhere except what you list, or only in what you list.")), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.never.$refresh(this.host), this.always.$refresh(this.host), this.quiet.$refresh(this.host), this.never_roles.$refresh(this.host), this.always_roles.$refresh(this.host), this.places.$refresh(this.host), this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.never.$load(this.host), this.always.$load(this.host), this.quiet.$load(this.host), this.never_roles.$load(this.host), this.always_roles.$load(this.host), this.places.$load(this.host), this.$refresh_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = answers.touched();
      for (let item9 of items(answers.replies)) {
        let tag = item9[0], answer = item9[1];
        redraw |= this.never.$answered(tag, answer), redraw |= this.always.$answered(tag, answer), redraw |= this.quiet.$answered(tag, answer), redraw |= this.never_roles.$answered(tag, answer), redraw |= this.always_roles.$answered(tag, answer), redraw |= this.places.$answered(tag, answer);
      }
      if (redraw)
        this.$page();
    }
    $input(_ctx, input) {
      let value10 = input;
      if (value10?.kind !== "widget")
        return;
      let { slot, id, value } = value10;
      if (!equal(slot, "settings.page"))
        return;
      if (equal(id, "#opened"))
        return this.$refresh_page();
      let host = this.host;
      if (this.never.$input(host, id, value) || this.always.$input(host, id, value) || this.quiet.$input(host, id, value) || this.never_roles.$input(host, id, value) || this.always_roles.$input(host, id, value) || this.places.$input(host, id, value) || this.never.$take_redraw() || this.always.$take_redraw() || this.quiet.$take_redraw() || this.never_roles.$take_redraw() || this.always_roles.$take_redraw() || this.places.$take_redraw())
        this.$page();
    }
    $event(_ctx, event) {
      if (equal(as_str(event.kind), "reply_start"))
        this.$reply_start(event);
      return;
    }
    $hook(_ctx, hook) {
      {
        let value11, n;
        if ((value11 = filter(hook.subject.notification, (arg12) => equal(hook.hook, "notification_pre_show")), value11 != null) && (n = value11, !0))
          return (() => {
            if (this.$quiet_reply(n))
              return notification(n).$keep_back();
            else
              return "unchanged";
          })();
      }
      let value13 = filter(hook.subject.draft, (draft) => equal(hook.hook, "message_pre_send") && draft.reply_to != null);
      if (value13 == null)
        return "unchanged";
      let draft = value13;
      if (!this.places.scope.$covers(draft.room))
        return "unchanged";
      let value14 = and_then(draft.reply_to, (id) => this.$replied_to(draft.room, id));
      if (value14 == null)
        return "unchanged";
      let message = value14, value15 = this.$decision(draft.room, message.author.id, message.author.own, message.author.bot);
      if (value15 == null)
        return "unchanged";
      let ping = value15, outcome = reply_ping(draft, ping);
      if (this.host.boolean("notify") && !(() => {
        if (outcome === "unchanged")
          return !0;
        else
          return !1;
      })()) {
        let name = otherwise(clone(message.author.display_name), () => clone(message.author.name));
        toast_icon((() => {
          if (ping)
            return `Pinging ${name}`;
          else
            return `Not pinging ${name}`;
        })(), "at");
      }
      return outcome;
    }
  }

  class Choice {
    static of(setting) {
      let value17 = setting;
      if (value17 === "never")
        return "Never";
      else if (value17 === "always")
        return "Always";
      else
        return "Keep";
    }
    $ping() {
      let value18 = this;
      if (value18 === "Keep")
        return;
      else if (value18 === "Never")
        return !1;
      else if (value18 === "Always")
        return !0;
    }
  }
  var plugin = ReplyPingControl.default_();
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
