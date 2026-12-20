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

  // packages/toast-notifications/main.js
  var exports_main = {};
  __export(exports_main, {
    KEEP_MS: () => KEEP_MS,
    Toasts: () => Toasts,
    channel_of: () => channel_of2,
    ids: () => ids2
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/toast-notifications/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.toast-notifications",
    name: "Toast Notifications",
    version: "1.0.2",
    description: "Show a pop-up toast in Yapfast for messages in your DMs, in channels you list, from friends in servers and that mention you: the server and channel over the message, and a click opens it. Yapfast already sends a desktop notification for DMs and mentions while you're away, so this adds only the in-app toast. A port of Equicord's ToastNotifications. Similar: Message Notifier, Ping Notifications.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/toast-notifications",
    source: "https://github.com/yapfast/plugins/tree/main/packages/toast-notifications",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:message_create",
        "event:room_selected",
        "event:app_focus"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "people.read",
        "storage"
      ]
    },
    settings: [
      {
        key: "max",
        type: "slider",
        label: "Max Notifications",
        description: "Maximum number of notifications displayed at once.",
        default: 3,
        min: 1,
        max: 5,
        step: 1
      },
      {
        key: "dms",
        type: "bool",
        label: "Direct Messages",
        default: !0,
        description: "Show notifications for direct messages and group messages."
      },
      {
        key: "mentions",
        type: "bool",
        label: "Mentions",
        default: !0,
        description: "Show notifications for messages that mention you in servers."
      },
      {
        key: "friends",
        type: "bool",
        label: "Friend Server Notifications",
        default: !1,
        description: "Show notifications when friends send messages in servers they share with you."
      },
      {
        key: "ignored",
        type: "string",
        label: "Ignore Users",
        description: "Kept for older versions: moved once into Ignore Users on the plugin's page.",
        default: "",
        max_length: 1000,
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
      },
      {
        key: "channels",
        type: "string",
        label: "Notify For",
        description: "A list of channel IDs (separate by commas) to always receive notifications from.",
        default: "",
        max_length: 1000,
        placeholder: "000000000000000000,111111111111111111,222222222222222222"
      },
      {
        key: "when_away",
        type: "bool",
        label: "Also while Yapfast isn't in front",
        description: "Yapfast's own desktop notification already covers DMs and mentions then; on, the toast shows as well.",
        default: !1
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
  var unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var first = (x) => x?.[0];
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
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
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  var call_send = call;
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var and = (x, y) => x == null ? void 0 : y;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  class Pattern {
    constructor(source) {
      this.source = source, this.flags = "";
    }
    $case_insensitive(yes) {
      if (yes)
        this.flags += "i";
      return this;
    }
    $multi_line(yes) {
      if (yes)
        this.flags += "m";
      return this;
    }
    $dot_matches_new_line(yes) {
      if (yes)
        this.flags += "s";
      return this;
    }
    $size_limit(limit) {
      return this.limit = limit, this;
    }
    $build() {
      if (this.source.length > (this.limit ?? 65536))
        return error("Pattern too long");
      try {
        return this.re = new RegExp(this.source.replace(/^\(\?i\)/, ""), this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g"), this;
      } catch (e) {
        return error(String(e));
      }
    }
    $is_match(text) {
      return this.re.lastIndex = 0, this.re.test(text);
    }
    $replace_all(text, replacement) {
      return text.replace(this.re, replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n));
    }
    $find_iter(text) {
      return iter([...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        $start: () => m.index,
        $end: () => m.index + m[0].length
      })));
    }
    $captures(text) {
      return this.re.lastIndex = 0, this.re.exec(text) ?? void 0;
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
  var server_id = discord_server_id;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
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

  // packages/toast-notifications/channels.js
  var SERVERS_TAG = "channels.servers", OPTIONS = 64;
  function ids(value) {
    let out = [];
    for (let item1 of items(filter(map(split(value, [",", " ", `
`]), trim), (id) => !is_empty(id)))) {
      let id = item1;
      if (!iter(out).any((known) => equal(known, id)))
        out = append(out, id);
    }
    return out;
  }
  function channel_of(room) {
    return map(room_parts(room), (arg2) => arg2[1]) ?? room;
  }
  function store(host, key, ids3) {
    host.ask("settings.set", { key, value: ids3.join(", ") }, "channels.set");
  }

  class Channel {
    id = "";
    name = "";
    icon = "";
  }

  class Channels {
    rooms = [];
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    redraw = !1;
    $refresh(host) {
      {
        let value4, rooms;
        if ((value4 = host.ask("rooms.list", { limit: 400 }, "channels.rooms"), value4 != null && has(value4, "ok") && Array.isArray(value4.ok)) && (rooms = value4.ok, !0))
          this.rooms = rooms;
      }
      {
        let answer = host.ask("servers.list", {}, SERVERS_TAG);
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $servers_answered(answer) {
      let value6 = answer;
      if (!(has(value6, "ok") && Array.isArray(value6.ok)))
        return !1;
      let servers = value6.ok;
      for (let item7 of items(servers)) {
        let server = item7;
        {
          let value8, id, name;
          if ((value8 = [as_str(server?.id), as_str(server?.name)], value8[0] != null && value8[1] != null) && (id = value8[0], !0) && (name = value8[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value9, icon;
              if ((value9 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value9 != null) && (icon = value9, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $build() {
      try {
        this.candidates = collect(filter(iter(this.rooms), (room) => !equal(room?.dm, !0)).filter_map((room) => {
          try {
            let id = requireValue(as_str(room?.id)), server = requireValue(as_str(room?.server)), name = as_str(room?.name) ?? "", server_name = clone(get(this.server_names, server)) ?? "";
            return Object.assign(new Channel, {
              id: channel_of(id),
              name: (() => {
                if (is_empty(server_name))
                  return `#${name}`;
                else
                  return `#${name} · ${server_name}`;
              })(),
              icon: clone(get(this.server_icons, server)) ?? ""
            });
          } catch (error) {
            return propagate(error);
          }
        }));
      } catch (error) {
        return propagate(error);
      }
    }
    $named(id) {
      return clone(find(iter(this.candidates), (c) => equal(c.id, id))) ?? Object.assign(new Channel, { id, name: id, icon: "" });
    }
    $offered(list, taken) {
      let find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = collect(filter(filter(iter(this.candidates), (c) => !contains(taken, c.id)), (c) => is_empty(find) || contains(c.name.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $rows(list, caption2, description, empty, taken) {
      let title10;
      if (is_empty(taken))
        title10 = caption2;
      else
        title10 = `${caption2} · ${len(taken)}`;
      let rows = [row([caption(title10)])];
      if (!is_empty(description))
        rows = append(rows, row([muted(description)]));
      if (is_empty(taken))
        rows = append(rows, row([muted(empty)]));
      for (let item11 of items(iter(taken).enumerate())) {
        let index = item11[0], id = item11[1], channel = this.$named(id);
        rows = append(rows, row([
          list_row(channel.icon, channel.name, "", !1, [
            ghost(`${list}.remove.${index}`, "Remove")
          ])
        ]));
      }
      let value12 = this.$offered(list, taken), free = value12[0], more = value12[1], finding = clone(get(this.finding, list)) ?? "";
      if (len(this.candidates) > 12)
        rows = append(rows, row([input(`${list}.find`, "Search for a channel", finding)]));
      if (is_empty(free))
        rows = append(rows, row([
          muted((() => {
            if (!is_empty(finding))
              return "Nothing matches the search.";
            else if (is_empty(this.candidates))
              return "Your channels load here.";
            else
              return "Nothing more to add.";
          })())
        ]));
      else {
        let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name));
        if (rows = append(rows, row([
          setting_with("Add a channel", "", [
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
          let value13 = rest;
          if (value13 === "pick") {
            insert(this.choosing, list, value);
            return;
          } else if (value13 === "find") {
            insert(this.finding, list, value), this.redraw = !0;
            return;
          } else if (value13 === "add") {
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

  // kit/people.js
  var EXCEPT = "Everyone except these", ONLY = "Only these", OPTIONS2 = 64, SEEN = 500;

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
      let find = this.finding.trim().toLowerCase(), matching = collect(filter(filter(iter(this.known), (known) => !this.people.$listed(known.person.id)), (known) => is_empty(find) || contains(known.person.name.toLowerCase(), find) || contains(known.person.username.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS2);
      return [collect(iter(matching).take(OPTIONS2)), more];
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

  // packages/toast-notifications/stack.js
  var AVATAR = 40;
  function picture(address) {
    return filter(address, (address1) => starts_with(address1, "https://")) ?? "";
  }

  class Entry {
    n = 0;
    at = 0;
    shown = new Shown;
    room = "";
    message = "";
  }

  class Shown {
    header = void 0;
    picture = "";
    name = "";
    line = "";
    static new_(avatar, name, line) {
      return Object.assign(new Shown, {
        header: void 0,
        picture: picture(avatar),
        name,
        line
      });
    }
    static card(avatar, title, line) {
      return Shown.new_(avatar, title, line);
    }
  }

  class Stack {
    entries = [];
    next = 0;
    names = Object.create(null);
    servers = Object.create(null);
    servers_asked = !1;
    servers_answered = !1;
    $room_name(room) {
      return get(this.names, room);
    }
    $remember_servers(answer) {
      for (let item2 of items(iter(as_array(answer)))) {
        let server = item2;
        {
          let value3, id, name;
          if ((value3 = [as_str(server?.id), as_str(server?.name)], value3[0] != null && value3[1] != null) && (id = value3[0], !0) && (name = value3[1], !0)) {
            let id4 = server_id(id);
            insert(this.servers, id4, [name, picture(as_str(server?.icon))]);
          }
        }
      }
    }
    $server_of(room) {
      try {
        let server = requireValue(room_parts(room))[0];
        return get(this.servers, server);
      } catch (error) {
        return propagate(error);
      }
    }
    $remember_room(room, name) {
      if (len(this.names) > 400)
        this.names = clear(this.names);
      insert(this.names, room, name);
    }
    $push(at, shown, room, message, most) {
      this.next += 1, this.entries = append(this.entries, Object.assign(new Entry, { n: this.next, at, shown, room, message }));
      let over = saturating_sub(len(this.entries), Math.max(most, 1));
      drain(this.entries, range(0, over));
    }
    $clear() {
      this.entries = clear(this.entries);
    }
    $draw(now, keep_ms) {
      if (retain(this.entries, (entry) => saturating_sub(now, entry.at) < keep_ms), is_empty(this.entries)) {
        clear_slot("toast");
        return;
      }
      let rows = [];
      for (let item6 of items(this.entries)) {
        let entry = item6, shown = entry.shown;
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let sub7;
        {
          let value8 = shown.header;
          if (value8 != null && (() => {
            let words = value8[1];
            return !is_empty(shown.line);
          })())
            sub7 = `${value8[1]}
${shown.line}`;
          else if (value8 != null) {
            let words = value8[1];
            sub7 = clone(words);
          } else if (value8 == null)
            sub7 = clone(shown.line);
        }
        let message = list_choice(`open.${entry.n}`, shown.picture, shown.name, sub7, !0, !1);
        message.width = AVATAR, rows = append(rows, row([message]));
      }
      set_slot("toast", tree(rows));
    }
    $open(id) {
      let value9 = and_then(strip_prefix(id, "open."), (n) => ok(parse(n)));
      if (value9 == null)
        return !1;
      let n = value9;
      {
        let value10, entry;
        if ((value10 = find(iter(this.entries), (entry) => equal(entry.n, n) && !is_empty(entry.room)), value10 != null) && (entry = value10, !0))
          post("messages.jump_to", { room: entry.room, message: entry.message });
      }
      return !0;
    }
  }

  // packages/toast-notifications/tags.js
  function name_in(found) {
    return map(find(iter(["display_name", "name"]).filter_map((key) => as_str(found[key])), (name) => !is_empty(name)), to_owned);
  }
  function stamp(unix, style, offset_minutes) {
    let seconds = unix + offset_minutes * 60, value1 = [div_euclid(seconds, 86400), rem_euclid(seconds, 86400)], days = value1[0], day = value1[1], z = days + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), date = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    let year = yoe + era * 400 + Number(month2 <= 2), name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][integer(month2 - 1)], time = `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc(day % 3600 / 60), "02")}`, on = `${date} ${name} ${year}`;
    {
      let value3 = style;
      if (value3 === "t" || value3 === "T")
        return time;
      else if (value3 === "d" || value3 === "D")
        return on;
      else
        return `${on}, ${time}`;
    }
  }
  function readable(body, names) {
    let out = "", rest = body;
    {
      let value4, open;
      while ((value4 = find(rest, "<"), value4 != null) && (open = value4, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value5 = find(after, ">");
        if (value5 == null)
          return out += rest.slice(open, void 0), out;
        let close = value5, inner = after.slice(0, close), digits = (text) => !is_empty(text) && bytes(text).all((b) => is_ascii_digit(b)), words6;
        if (is_some_and(strip_prefix(inner, "@&"), digits))
          words6 = "@role";
        else {
          let value7, id;
          if ((value7 = filter(otherwise(strip_prefix(inner, "@!"), () => strip_prefix(inner, "@")), (id) => digits(id)), value7 != null) && (id = value7, !0))
            words6 = map_or_else(names.$user(id), () => "@user", (name) => `@${name}`);
          else {
            let value8, id;
            if ((value8 = filter(strip_prefix(inner, "#"), (id) => digits(id)), value8 != null) && (id = value8, !0))
              words6 = map_or_else(names.$channel(id), () => "#channel", (name) => `#${name}`);
            else {
              let time = strip_prefix(inner, "t:");
              if (time != null) {
                let parts = split(time, ":");
                words6 = map(and_then(parts.next(), (unix) => ok(parse(unix))), (unix) => stamp(unix, parts.next() ?? "f", names.$offset()));
              } else
                words6 = map(filter(and_then(otherwise(strip_prefix(inner, "a:"), () => strip_prefix(inner, ":")), (emoji) => split_once(emoji, ":")), (arg11) => {
                  let name = arg11[0], id = arg11[1];
                  return !is_empty(name) && digits(id);
                }), (arg10) => `:${arg10[0]}:`);
            }
          }
        }
        {
          let value12 = words6;
          if (value12 != null)
            out += value12;
          else if (value12 == null)
            out += rest.slice(open, open + close + 2);
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }

  class Lookup {
    host = void 0;
    users = void 0;
    server = void 0;
    offset = 0;
    $user(id) {
      try {
        {
          let name = get(this.users, id);
          if (name != null)
            return clone(name);
        }
        let answer = this.host.ask("people.get", { person: id }, `person:${id}`), name15;
        {
          let value16 = answer;
          if (value16 != null && has(value16, "ok")) {
            let found = value16.ok;
            name15 = requireValue(name_in(found));
          } else
            return;
        }
        if (len(this.users) < 4000)
          insert(this.users, id, clone(name15));
        return name15;
      } catch (error) {
        return propagate(error);
      }
    }
    $channel(id) {
      try {
        let room = `discord:${requireValue(this.server)}:${id}`;
        {
          let value17 = this.host.ask("rooms.get", { room }, "channel");
          if (value17 != null && has(value17, "ok")) {
            let found = value17.ok;
            return map(filter(as_str(found?.name), (name) => !is_empty(name)), to_owned);
          } else
            return;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $offset() {
      return this.offset;
    }
  }

  // packages/toast-notifications/main.js
  var KEEP_MS = 5500;
  function ids2(text) {
    return unique(filter(map(split(text, ","), (id) => id.trim()), (id) => !is_empty(id)));
  }
  function channel_of2(room) {
    return rsplit(room, ":").next() ?? room;
  }

  class Toasts {
    host = new Host;
    stack = new Stack;
    open = "";
    focused = !1;
    waiting = [];
    notify_for = [];
    channels = new Channels;
    friends = [];
    ignored = Picker.default_();
    names = Object.create(null);
    offset = 0;
    static default_() {
      return Object.assign(new Toasts, {
        host: new Host,
        stack: new Stack,
        open: "",
        focused: !0,
        waiting: [],
        notify_for: [],
        channels: new Channels,
        friends: [],
        names: Object.create(null),
        offset: 0,
        ignored: Picker.named("ignored_users").$fixed(!1).$labels(Object.assign(Labels.default_(), { list: "Ignore Users", empty_except: "Nobody yet." }))
      });
    }
    static plain(id) {
      return discord_id(id) ?? id;
    }
    $ask_friends() {
      let value1, answer;
      if (this.host.boolean("friends") && (value1 = this.host.ask("people.friends", {}, "friends"), value1 != null) && (answer = value1, !0))
        this.$reply("friends", answer);
    }
    $page() {
      let rows = [row([settings_form(["max", "dms", "mentions", "friends"])])];
      rows = extended(rows, this.ignored.$rows("People to ignore displaying notifications for.")), rows = extended(rows, this.channels.$rows("channels", "Notify For", "Channels to always receive notifications from.", "None yet.", this.notify_for)), rows = append(rows, row([settings_form(["when_away"])])), rows = append(rows, row([
        setting("Example Button", "Show an example toast notification.", small(secondary("example", "Show example")))
      ])), set_slot("settings.page", tree(rows));
    }
    $open_room() {}
    $wanted(message) {
      if (message.author.own || this.ignored.$listed(message.author.id))
        return !1;
      if (equal(message.room, this.open))
        return !1;
      if (!this.focused && !this.host.boolean("when_away"))
        return !1;
      let direct = is_dm(message.room);
      return this.host.boolean("dms") && direct || this.host.boolean("mentions") && message.mentions_me || !direct && this.host.boolean("friends") && contains(this.friends, Toasts.plain(message.author.id)) || iter(this.notify_for).any((id) => equal(id, channel_of2(message.room)));
    }
    $show(message) {
      let who = message.author.display_name ?? message.author.name, room_name = filter(clone(this.stack.$room_name(message.room)), (arg2) => !is_dm(message.room)), body3;
      if (!is_empty(message.body)) {
        let lookup = Object.assign(new Lookup, {
          host: this.host,
          users: this.names,
          server: map(room_parts(message.room), (arg4) => arg4[0]),
          offset: this.offset
        });
        body3 = clip(replace(readable(message.body, lookup), `
`, " "), 500);
      } else if (!is_empty(message.attachments))
        body3 = "Sent a file";
      else
        body3 = "";
      let header5;
      {
        let value6 = [this.stack.$server_of(message.room), room_name];
        if (value6[0] != null && value6[1] != null) {
          let server = value6[0][0], icon = value6[0][1], name = value6[1];
          header5 = [clone(icon), `${clip(server, 32)} › #${clip(name, 40)}`];
        } else if (value6[0] == null && value6[1] != null) {
          let name = value6[1];
          header5 = ["", `#${clip(name, 60)}`];
        } else
          header5 = void 0;
      }
      let shown = Object.assign(Shown.new_(message.author.avatar, who, body3), { header: header5 }), most = integer(clamp(this.host.integer("max"), 1, 5)), now = now_ms();
      this.stack.$push(now, shown, message.room, message.id, most), this.stack.$draw(now, KEEP_MS);
    }
    $arrived(message) {
      let name = otherwise(clone(message.author.display_name), () => clone(message.author.name));
      if (this.ignored.$seen(message.author.id, name, message.author.avatar ?? ""))
        this.$page();
      if (len(this.names) < 4000 && !is_empty(message.author.id))
        insert(this.names, Toasts.plain(message.author.id), clone(name));
      if (this.$open_room(), !this.$wanted(message))
        return;
      this.$place(message);
    }
    $place(message) {
      if (!is_dm(message.room) && !this.stack.servers_answered) {
        if (this.waiting = append(this.waiting, message), !this.stack.servers_asked) {
          this.stack.servers_asked = !0;
          {
            let answer = this.host.ask("servers.list", {}, "servers");
            if (answer != null)
              this.$reply("servers", answer);
          }
        }
        return;
      }
      if (is_dm(message.room) || this.stack.$room_name(message.room) != null) {
        this.$show(message);
        return;
      }
      let room = clone(message.room);
      this.waiting = append(this.waiting, message);
      {
        let answer = this.host.ask("rooms.get", { room }, `room:${room}`);
        if (answer != null)
          this.$reply(`room:${room}`, answer);
      }
    }
    $reply(tag, answer) {
      {
        let id = strip_prefix(tag, "person:");
        if (id != null) {
          {
            let value10, name;
            if ((value10 = (() => {
              let value11, found;
              if ((value11 = answer, has(value11, "ok")) && (found = value11.ok, !0))
                return name_in(found);
              else
                return;
            })(), value10 != null) && (name = value10, !0))
              insert(this.names, id, name);
          }
          return;
        }
      }
      if (equal(tag, "locale")) {
        {
          let value12, value;
          if ((value12 = answer, has(value12, "ok")) && (value = value12.ok, !0))
            this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
        }
        return;
      }
      if (equal(tag, "friends")) {
        {
          let value13, people;
          if ((value13 = answer, has(value13, "ok") && Array.isArray(value13.ok)) && (people = value13.ok, !0))
            this.friends = unique(map(iter(people).filter_map((person) => as_str(person?.id)), Toasts.plain));
        }
        return;
      }
      if (equal(tag, SERVERS_TAG)) {
        if (this.channels.$servers_answered(answer))
          this.$page();
        return;
      }
      if (equal(tag, "servers")) {
        {
          let value14, value;
          if ((value14 = answer, has(value14, "ok")) && (value = value14.ok, !0))
            this.stack.$remember_servers(value);
        }
        this.stack.servers_answered = !0;
        for (let item15 of items(take(this.waiting, (next) => this.waiting = next))) {
          let message = item15;
          this.$place(message);
        }
        return;
      }
      let value16 = strip_prefix(tag, "room:");
      if (value16 == null)
        return;
      let room = value16;
      {
        let value17, value;
        if ((value17 = answer, has(value17, "ok")) && (value = value17.ok, !0)) {
          let value18, name;
          if ((value18 = as_str(value?.name), value18 != null) && (name = value18, !0))
            this.stack.$remember_room(room, name);
        }
      }
      let value19 = iter(take(this.waiting, (next) => this.waiting = next)).partition((m) => equal(m.room, room)), ready = value19[0], rest = value19[1];
      this.waiting = rest;
      for (let item20 of items(ready)) {
        let message = item20;
        this.$show(message);
      }
    }
    $example() {
      let avatar21;
      {
        let value22 = this.host.ask("account.me", {}, "me");
        if (value22 != null && has(value22, "ok")) {
          let me = value22.ok;
          avatar21 = map(as_str(me?.avatar), to_owned);
        } else
          avatar21 = void 0;
      }
      let shown = Shown.new_(avatar21, "Example Notification", "This is an example toast notification!"), most = integer(clamp(this.host.integer("max"), 1, 5)), now = now_ms();
      this.stack.$push(now, shown, "", "", most), this.stack.$draw(now, KEEP_MS);
    }
    $activate(_ctx, _activation) {
      try {
        this.host.load(yapfast_plugin_default), this.notify_for = ids(this.host.string("channels")), migrate(this.host, "ignored", "ignored_users", (old) => {
          try {
            return { allow: !1, people: collect(map(iter(ids2(requireValue(as_str(old)))), (id) => ({ id, name: "" }))) };
          } catch (error) {
            return propagate(error);
          }
        }), this.ignored.$load(this.host), this.$ask_friends();
        {
          let answer = this.host.ask("app.locale", {}, "locale");
          if (answer != null)
            this.$reply("locale", answer);
        }
        this.$page();
        return;
      } catch (error) {
        return propagate(error);
      }
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched(), friends_changed = iter(answers.settings).any((key) => equal(key, "friends")), redraw = !1;
      for (let item24 of items(answers.replies)) {
        let tag = item24[0], answer = item24[1];
        if (this.ignored.$answered(tag, answer))
          redraw = !0;
        else
          this.$reply(tag, answer);
      }
      if (redraw && !touched)
        this.$page();
      if (touched) {
        if (this.notify_for = ids(this.host.string("channels")), friends_changed)
          this.$ask_friends();
        this.$page();
      }
    }
    $event(_ctx, event) {
      {
        let value25 = event;
        if (value25?.kind === "room_selected")
          this.open = event.room ?? "";
        else if (value25?.kind === "message_create") {
          let value26, message2;
          if ((value26 = message(event), value26 != null) && (message2 = value26, !0))
            this.$arrived(message2);
        } else if ((() => equal(to_string(event.kind), "app_focus"))())
          this.focused = as_bool(event.payload?.focused) ?? !0;
      }
      return;
    }
    $input(_ctx, input) {
      let value27 = input;
      if (value27?.kind === "widget" && (() => {
        let { slot, id, value } = value27;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value27;
        {
          let value28 = as_str(id);
          if (value28 === "#opened")
            this.ignored.$refresh(this.host), this.channels.$refresh(this.host), this.$ask_friends(), this.$page();
          else if (value28 === "example")
            this.$example();
          else if ((() => this.ignored.$input(this.host, id, value) || this.ignored.$take_redraw())())
            this.$page();
          else {
            let taken = clone(this.notify_for);
            {
              let changed = this.channels.$input("channels", id, value, taken);
              if (changed != null)
                store(this.host, "channels", changed), this.notify_for = changed, this.$page();
              else if (this.channels.$take_redraw())
                this.$page();
            }
          }
        }
      } else if (value27?.kind === "widget") {
        let id = value27.id;
        this.stack.$open(id);
      } else if (value27?.kind === "dismissed")
        this.stack.$clear();
    }
  }
  var plugin = Toasts.default_();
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
