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

  // packages/timezones/main.js
  var exports_main = {};
  __export(exports_main, {
    DATABASE: () => DATABASE,
    Look: () => Look,
    OLD_ACCOUNT_KEY: () => OLD_ACCOUNT_KEY,
    OPTIONS: () => OPTIONS,
    Picker: () => Picker,
    Saved: () => Saved,
    TICKS: () => TICKS,
    Timezones: () => Timezones,
    ago: () => ago,
    bare: () => bare,
    describe: () => describe,
    pack: () => pack,
    people_s: () => people_s,
    read_database: () => read_database,
    sent_at: () => sent_at,
    unpack: () => unpack
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/timezones/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.timezones",
    name: "Timezones",
    version: "1.0.2",
    description: "Shows the local time of users in profiles and message headers. Set someone's timezone from their menu, and read the timezones people shared on timezone.creations.works. A port of Equicord's Timezones.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/timezones",
    source: "https://github.com/yapfast/plugins/tree/main/packages/timezones",
    script: "plugin.js",
    limits: { memory_pages: 256, storage_bytes: 2097152 },
    activation: { on: ["startup", "decorate", "menu", "event:profile_open"] },
    permissions: {
      capabilities: ["storage", "network", "people.read"],
      network: ["timezone.creations.works"]
    },
    menus: [
      { target: "user", icon: "globe", label: "Set local timezone", action: "set" },
      { target: "user_profile", icon: "globe", label: "Set local timezone", action: "set" },
      { target: "user", icon: "clock", label: "Their local time", action: "time" }
    ],
    settings: [
      { key: "show_own", type: "bool", label: "Show Own Timezone", description: "Show your own timezone in profiles and message headers", default: !0 },
      { key: "twenty_four", type: "bool", label: "24h Time", description: "Show time in 24h format", default: !1 },
      { key: "show_info", type: "bool", label: "Show Timezone Info", description: "Show timezone info next to time", default: !0 },
      { key: "message_time", type: "bool", label: "Show Message Header Time", description: "Show time in message headers", default: !0 },
      { key: "recipient_in_dms", type: "bool", label: "Recipient Timezone In Dms", description: "In DMs, show the recipient's timezone on your messages", default: !1 },
      { key: "profile_time", type: "bool", label: "Show Profile Time", description: "Show time in profiles", default: !0 },
      { key: "use_database", type: "bool", label: "Use Database", description: "Enable database for getting user timezones", default: !0 },
      { key: "database_url", type: "string", label: "Database URL", description: "Database URL for timezone storage (its list is read at /list).", default: "https://timezone.creations.works", max_length: 512, pattern: "https://.+", pattern_message: "An https:// address." },
      { key: "prefer_database", type: "bool", label: "Prefer Database Over Local", description: "Prefer database over local storage for timezones", default: !0 },
      { key: "show_local_name", type: "bool", label: "Show Local Timezone", description: "Show Local Timezone instead of just local", default: !1 },
      { key: "seconds", type: "bool", label: "Show seconds", default: !1 },
      { key: "database_hours", type: "integer", label: "Read the database again after this many hours", default: 12, min: 1, max: 168 }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
  var joinText = (x) => [...x].join("");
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
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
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
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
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
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b, div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
  var is_ascii_alphabetic = (x) => /^[a-zA-Z]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function trim_end_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.endsWith(p))
        x = x.slice(0, -p.length);
      return x;
    }
    let i = x.length;
    while (i && test(p, x[i - 1]))
      i--;
    return x.slice(0, i);
  }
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
  var split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var as_bytes = bytesArray;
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
  var from_utf8 = (a) => decodeUtf8(a, !1), from_utf8_lossy = (a) => decodeUtf8(a, !0);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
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
  var call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported"), log_warn = (x) => log(x, "warn");
  class HttpRequest {
    constructor(method, url) {
      this.method = method, this.url = url, this.headers = [];
    }
    $with_header(name, value) {
      return this.headers.push([name, value]), this;
    }
    $with_body(value) {
      return this.body_base64 = base64_encode(value), this;
    }
    $with_upload(upload, form) {
      return this.body_upload = { upload, replacement: !1, form }, this;
    }
    $with_tag(tag) {
      return this.tag = tag, this;
    }
  }
  var http_HttpRequest_get = (url) => new HttpRequest("GET", url);
  var http_HttpResponse_is_success = (x) => x.status >= 200 && x.status < 300;
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"), discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1], discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function discord_snowflake_ms(id) {
    let key = discord_message_id(id) ?? discord_person_id(id);
    if (discord_is_snowflake(key))
      return Number(BigInt(key) >> 22n) + 1420070400000;
  }
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
  }
  function http_body(response) {
    if (response.body_base64 != null)
      return base64_decode(response.body_base64) ?? error("invalid base64");
    let out = [], body = response.body_id;
    if (body == null)
      return out;
    try {
      while (out.length <= response.bytes) {
        let r = call("http.read", { body, offset: out.length });
        if (!has(r, "ok"))
          return call_value("", r);
        let bytes = base64_decode(r.ok.data_base64);
        if (!bytes)
          return error("invalid base64");
        if (extend(out, bytes), !bytes.length || r.ok.eof)
          return out;
      }
      return error("invalid response size");
    } finally {
      post("http.release", { body });
    }
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var partition_point = (x, fn) => index(x.findIndex((v) => !fn(v))) ?? x.length;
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
  function binary_search_by(x, cmp) {
    let i = partition_point(x, (v) => cmp(v) < 0);
    return i < x.length && cmp(x[i]) === 0 ? i : error(i);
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  // kit/text.js
  var room_parts = discord_room_parts, person_id = discord_person_id;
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function heading(text4) {
    return cell("heading", text4);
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function fill(cell49) {
    return cell49.fill = !0, cell49;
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
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
  }
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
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

  class ProfileOpen {
    person = "";
    server = void 0;
    large = !1;
    beside_dm = !1;
    static of(event) {
      try {
        if (!equal(to_string(event.kind), "profile_open"))
          return;
        let payload = event.payload;
        return Object.assign(new ProfileOpen, {
          person: requireValue(filter(as_str(payload?.person), (person) => !is_empty(person))),
          server: map(filter(as_str(payload?.server), (server) => !is_empty(server)), to_owned),
          large: as_bool(payload?.large) ?? !1,
          beside_dm: as_bool(payload?.beside_dm) ?? !1
        });
      } catch (error) {
        return propagate(error);
      }
    }
  }

  // packages/timezones/zones.js
  var RULES = [
    "GMT0",
    "EAT-3",
    "CET-1",
    "WAT-1",
    "CAT-2",
    "EET-2EEST,M4.5.5/0,M10.5.4/24",
    "<+00>0",
    "CET-1CEST,M3.5.0,M10.5.0/3",
    "SAST-2",
    "EET-2",
    "HST10HDT,M3.2.0,M11.1.0",
    "AKST9AKDT,M3.2.0,M11.1.0",
    "AST4",
    "<-03>3",
    "EST5",
    "CST6",
    "<-04>4",
    "<-05>5",
    "MST7MDT,M3.2.0,M11.1.0",
    "CST6CDT,M3.2.0,M11.1.0",
    "MST7",
    "EST5EDT,M3.2.0,M11.1.0",
    "PST8PDT,M3.2.0,M11.1.0",
    "AST4ADT,M3.2.0,M11.1.0",
    "<-02>2<-01>,M3.5.0/-1,M10.5.0/0",
    "CST5CDT,M3.2.0/0,M11.1.0/1",
    "<-03>3<-02>,M3.2.0,M11.1.0",
    "<-02>2",
    "<-04>4<-03>,M9.1.6/24,M4.1.6/24",
    "NST3:30NDT,M3.2.0,M11.1.0",
    "<+08>-8",
    "<+07>-7",
    "<+10>-10",
    "AEST-10AEDT,M10.1.0,M4.1.0/3",
    "<+05>-5",
    "NZST-12NZDT,M9.5.0,M4.1.0/3",
    "<+03>-3",
    "<+00>0<+02>-2,M3.5.0/1,M10.5.0/3",
    "<+12>-12",
    "<+04>-4",
    "EET-2EEST,M3.5.0/0,M10.5.0/0",
    "<+06>-6",
    "IST-5:30",
    "<+09>-9",
    "CST-8",
    "<+0530>-5:30",
    "EET-2EEST,M3.5.0/3,M10.5.0/4",
    "EET-2EEST,M3.4.4/50,M10.4.4/50",
    "HKT-8",
    "WIB-7",
    "WIT-9",
    "IST-2IDT,M3.4.4/26,M10.5.0",
    "<+0430>-4:30",
    "PKT-5",
    "<+0545>-5:45",
    "<+11>-11",
    "WITA-8",
    "PST-8",
    "KST-9",
    "<+0630>-6:30",
    "<+0330>-3:30",
    "JST-9",
    "<-01>1<+00>,M3.5.0/0,M10.5.0/1",
    "WET0WEST,M3.5.0/1,M10.5.0",
    "<-01>1",
    "ACST-9:30ACDT,M10.1.0,M4.1.0/3",
    "AEST-10",
    "ACST-9:30",
    "<+0845>-8:45",
    "<+1030>-10:30<+11>-11,M10.1.0,M4.1.0",
    "AWST-8",
    "<-06>6<-05>,M9.1.6/22,M4.1.6/22",
    "IST-1GMT0,M10.5.0,M3.5.0/1",
    "<-10>10",
    "<-11>11",
    "<-12>12",
    "<-06>6",
    "<-07>7",
    "<-08>8",
    "<-09>9",
    "<+01>-1",
    "<+13>-13",
    "<+14>-14",
    "<+02>-2",
    "UTC0",
    "GMT0BST,M3.5.0/1,M10.5.0",
    "MSK-3",
    "<-00>0",
    "HST10",
    "<+1245>-12:45<+1345>,M9.5.0/2:45,M4.1.0/3:45",
    "ChST-10",
    "<-0930>9:30",
    "SST11",
    "<+11>-11<+12>,M10.1.0,M4.1.0/3"
  ], ZONES = [
    ["Africa/Abidjan", 0, !0],
    ["Africa/Accra", 0, !0],
    ["Africa/Addis_Ababa", 1, !0],
    ["Africa/Algiers", 2, !0],
    ["Africa/Asmara", 1, !0],
    ["Africa/Asmera", 1, !1],
    ["Africa/Bamako", 0, !0],
    ["Africa/Bangui", 3, !0],
    ["Africa/Banjul", 0, !0],
    ["Africa/Bissau", 0, !0],
    ["Africa/Blantyre", 4, !0],
    ["Africa/Brazzaville", 3, !0],
    ["Africa/Bujumbura", 4, !0],
    ["Africa/Cairo", 5, !0],
    ["Africa/Casablanca", 6, !0],
    ["Africa/Ceuta", 7, !0],
    ["Africa/Conakry", 0, !0],
    ["Africa/Dakar", 0, !0],
    ["Africa/Dar_es_Salaam", 1, !0],
    ["Africa/Djibouti", 1, !0],
    ["Africa/Douala", 3, !0],
    ["Africa/El_Aaiun", 6, !0],
    ["Africa/Freetown", 0, !0],
    ["Africa/Gaborone", 4, !0],
    ["Africa/Harare", 4, !0],
    ["Africa/Johannesburg", 8, !0],
    ["Africa/Juba", 4, !0],
    ["Africa/Kampala", 1, !0],
    ["Africa/Khartoum", 4, !0],
    ["Africa/Kigali", 4, !0],
    ["Africa/Kinshasa", 3, !0],
    ["Africa/Lagos", 3, !0],
    ["Africa/Libreville", 3, !0],
    ["Africa/Lome", 0, !0],
    ["Africa/Luanda", 3, !0],
    ["Africa/Lubumbashi", 4, !0],
    ["Africa/Lusaka", 4, !0],
    ["Africa/Malabo", 3, !0],
    ["Africa/Maputo", 4, !0],
    ["Africa/Maseru", 8, !0],
    ["Africa/Mbabane", 8, !0],
    ["Africa/Mogadishu", 1, !0],
    ["Africa/Monrovia", 0, !0],
    ["Africa/Nairobi", 1, !0],
    ["Africa/Ndjamena", 3, !0],
    ["Africa/Niamey", 3, !0],
    ["Africa/Nouakchott", 0, !0],
    ["Africa/Ouagadougou", 0, !0],
    ["Africa/Porto-Novo", 3, !0],
    ["Africa/Sao_Tome", 0, !0],
    ["Africa/Timbuktu", 0, !1],
    ["Africa/Tripoli", 9, !0],
    ["Africa/Tunis", 2, !0],
    ["Africa/Windhoek", 4, !0],
    ["America/Adak", 10, !0],
    ["America/Anchorage", 11, !0],
    ["America/Anguilla", 12, !0],
    ["America/Antigua", 12, !0],
    ["America/Araguaina", 13, !0],
    ["America/Argentina/Buenos_Aires", 13, !0],
    ["America/Argentina/Catamarca", 13, !0],
    ["America/Argentina/ComodRivadavia", 13, !1],
    ["America/Argentina/Cordoba", 13, !0],
    ["America/Argentina/Jujuy", 13, !0],
    ["America/Argentina/La_Rioja", 13, !0],
    ["America/Argentina/Mendoza", 13, !0],
    ["America/Argentina/Rio_Gallegos", 13, !0],
    ["America/Argentina/Salta", 13, !0],
    ["America/Argentina/San_Juan", 13, !0],
    ["America/Argentina/San_Luis", 13, !0],
    ["America/Argentina/Tucuman", 13, !0],
    ["America/Argentina/Ushuaia", 13, !0],
    ["America/Aruba", 12, !0],
    ["America/Asuncion", 13, !0],
    ["America/Atikokan", 14, !0],
    ["America/Atka", 10, !1],
    ["America/Bahia", 13, !0],
    ["America/Bahia_Banderas", 15, !0],
    ["America/Barbados", 12, !0],
    ["America/Belem", 13, !0],
    ["America/Belize", 15, !0],
    ["America/Blanc-Sablon", 12, !0],
    ["America/Boa_Vista", 16, !0],
    ["America/Bogota", 17, !0],
    ["America/Boise", 18, !0],
    ["America/Buenos_Aires", 13, !1],
    ["America/Cambridge_Bay", 18, !0],
    ["America/Campo_Grande", 16, !0],
    ["America/Cancun", 14, !0],
    ["America/Caracas", 16, !0],
    ["America/Catamarca", 13, !1],
    ["America/Cayenne", 13, !0],
    ["America/Cayman", 14, !0],
    ["America/Chicago", 19, !0],
    ["America/Chihuahua", 15, !0],
    ["America/Ciudad_Juarez", 18, !0],
    ["America/Coral_Harbour", 14, !1],
    ["America/Cordoba", 13, !1],
    ["America/Costa_Rica", 15, !0],
    ["America/Coyhaique", 13, !0],
    ["America/Creston", 20, !0],
    ["America/Cuiaba", 16, !0],
    ["America/Curacao", 12, !0],
    ["America/Danmarkshavn", 0, !0],
    ["America/Dawson", 20, !0],
    ["America/Dawson_Creek", 20, !0],
    ["America/Denver", 18, !0],
    ["America/Detroit", 21, !0],
    ["America/Dominica", 12, !0],
    ["America/Edmonton", 15, !0],
    ["America/Eirunepe", 17, !0],
    ["America/El_Salvador", 15, !0],
    ["America/Ensenada", 22, !1],
    ["America/Fort_Nelson", 20, !0],
    ["America/Fort_Wayne", 21, !1],
    ["America/Fortaleza", 13, !0],
    ["America/Glace_Bay", 23, !0],
    ["America/Godthab", 24, !1],
    ["America/Goose_Bay", 23, !0],
    ["America/Grand_Turk", 21, !0],
    ["America/Grenada", 12, !0],
    ["America/Guadeloupe", 12, !0],
    ["America/Guatemala", 15, !0],
    ["America/Guayaquil", 17, !0],
    ["America/Guyana", 16, !0],
    ["America/Halifax", 23, !0],
    ["America/Havana", 25, !0],
    ["America/Hermosillo", 20, !0],
    ["America/Indiana/Indianapolis", 21, !0],
    ["America/Indiana/Knox", 19, !0],
    ["America/Indiana/Marengo", 21, !0],
    ["America/Indiana/Petersburg", 21, !0],
    ["America/Indiana/Tell_City", 19, !0],
    ["America/Indiana/Vevay", 21, !0],
    ["America/Indiana/Vincennes", 21, !0],
    ["America/Indiana/Winamac", 21, !0],
    ["America/Indianapolis", 21, !1],
    ["America/Inuvik", 15, !0],
    ["America/Iqaluit", 21, !0],
    ["America/Jamaica", 14, !0],
    ["America/Jujuy", 13, !1],
    ["America/Juneau", 11, !0],
    ["America/Kentucky/Louisville", 21, !0],
    ["America/Kentucky/Monticello", 21, !0],
    ["America/Knox_IN", 19, !1],
    ["America/Kralendijk", 12, !0],
    ["America/La_Paz", 16, !0],
    ["America/Lima", 17, !0],
    ["America/Los_Angeles", 22, !0],
    ["America/Louisville", 21, !1],
    ["America/Lower_Princes", 12, !0],
    ["America/Maceio", 13, !0],
    ["America/Managua", 15, !0],
    ["America/Manaus", 16, !0],
    ["America/Marigot", 12, !0],
    ["America/Martinique", 12, !0],
    ["America/Matamoros", 19, !0],
    ["America/Mazatlan", 20, !0],
    ["America/Mendoza", 13, !1],
    ["America/Menominee", 19, !0],
    ["America/Merida", 15, !0],
    ["America/Metlakatla", 11, !0],
    ["America/Mexico_City", 15, !0],
    ["America/Miquelon", 26, !0],
    ["America/Moncton", 23, !0],
    ["America/Monterrey", 15, !0],
    ["America/Montevideo", 13, !0],
    ["America/Montreal", 21, !1],
    ["America/Montserrat", 12, !0],
    ["America/Nassau", 21, !0],
    ["America/New_York", 21, !0],
    ["America/Nipigon", 21, !1],
    ["America/Nome", 11, !0],
    ["America/Noronha", 27, !0],
    ["America/North_Dakota/Beulah", 19, !0],
    ["America/North_Dakota/Center", 19, !0],
    ["America/North_Dakota/New_Salem", 19, !0],
    ["America/Nuuk", 24, !0],
    ["America/Ojinaga", 19, !0],
    ["America/Panama", 14, !0],
    ["America/Pangnirtung", 21, !1],
    ["America/Paramaribo", 13, !0],
    ["America/Phoenix", 20, !0],
    ["America/Port-au-Prince", 21, !0],
    ["America/Port_of_Spain", 12, !0],
    ["America/Porto_Acre", 17, !1],
    ["America/Porto_Velho", 16, !0],
    ["America/Puerto_Rico", 12, !0],
    ["America/Punta_Arenas", 13, !0],
    ["America/Rainy_River", 14, !1],
    ["America/Rankin_Inlet", 19, !0],
    ["America/Recife", 13, !0],
    ["America/Regina", 15, !0],
    ["America/Resolute", 19, !0],
    ["America/Rio_Branco", 17, !0],
    ["America/Rosario", 13, !1],
    ["America/Santa_Isabel", 22, !1],
    ["America/Santarem", 13, !0],
    ["America/Santiago", 28, !0],
    ["America/Santo_Domingo", 12, !0],
    ["America/Sao_Paulo", 13, !0],
    ["America/Scoresbysund", 24, !0],
    ["America/Shiprock", 18, !1],
    ["America/Sitka", 11, !0],
    ["America/St_Barthelemy", 12, !0],
    ["America/St_Johns", 29, !0],
    ["America/St_Kitts", 12, !0],
    ["America/St_Lucia", 12, !0],
    ["America/St_Thomas", 12, !0],
    ["America/St_Vincent", 12, !0],
    ["America/Swift_Current", 15, !0],
    ["America/Tegucigalpa", 15, !0],
    ["America/Thule", 23, !0],
    ["America/Thunder_Bay", 21, !1],
    ["America/Tijuana", 22, !0],
    ["America/Toronto", 21, !0],
    ["America/Tortola", 12, !0],
    ["America/Vancouver", 20, !0],
    ["America/Virgin", 12, !1],
    ["America/Whitehorse", 20, !0],
    ["America/Winnipeg", 14, !0],
    ["America/Yakutat", 11, !0],
    ["America/Yellowknife", 15, !1],
    ["Antarctica/Casey", 30, !0],
    ["Antarctica/Davis", 31, !0],
    ["Antarctica/DumontDUrville", 32, !0],
    ["Antarctica/Macquarie", 33, !0],
    ["Antarctica/Mawson", 34, !0],
    ["Antarctica/McMurdo", 35, !0],
    ["Antarctica/Palmer", 13, !0],
    ["Antarctica/Rothera", 13, !0],
    ["Antarctica/South_Pole", 35, !1],
    ["Antarctica/Syowa", 36, !0],
    ["Antarctica/Troll", 37, !0],
    ["Antarctica/Vostok", 34, !0],
    ["Arctic/Longyearbyen", 7, !0],
    ["Asia/Aden", 36, !0],
    ["Asia/Almaty", 34, !0],
    ["Asia/Amman", 36, !0],
    ["Asia/Anadyr", 38, !0],
    ["Asia/Aqtau", 34, !0],
    ["Asia/Aqtobe", 34, !0],
    ["Asia/Ashgabat", 34, !0],
    ["Asia/Ashkhabad", 34, !1],
    ["Asia/Atyrau", 34, !0],
    ["Asia/Baghdad", 36, !0],
    ["Asia/Bahrain", 36, !0],
    ["Asia/Baku", 39, !0],
    ["Asia/Bangkok", 31, !0],
    ["Asia/Barnaul", 31, !0],
    ["Asia/Beirut", 40, !0],
    ["Asia/Bishkek", 41, !0],
    ["Asia/Brunei", 30, !0],
    ["Asia/Calcutta", 42, !1],
    ["Asia/Chita", 43, !0],
    ["Asia/Choibalsan", 30, !1],
    ["Asia/Chongqing", 44, !1],
    ["Asia/Chungking", 44, !1],
    ["Asia/Colombo", 45, !0],
    ["Asia/Dacca", 41, !1],
    ["Asia/Damascus", 36, !0],
    ["Asia/Dhaka", 41, !0],
    ["Asia/Dili", 43, !0],
    ["Asia/Dubai", 39, !0],
    ["Asia/Dushanbe", 34, !0],
    ["Asia/Famagusta", 46, !0],
    ["Asia/Gaza", 47, !0],
    ["Asia/Harbin", 44, !1],
    ["Asia/Hebron", 47, !0],
    ["Asia/Ho_Chi_Minh", 31, !0],
    ["Asia/Hong_Kong", 48, !0],
    ["Asia/Hovd", 31, !0],
    ["Asia/Irkutsk", 30, !0],
    ["Asia/Istanbul", 36, !1],
    ["Asia/Jakarta", 49, !0],
    ["Asia/Jayapura", 50, !0],
    ["Asia/Jerusalem", 51, !0],
    ["Asia/Kabul", 52, !0],
    ["Asia/Kamchatka", 38, !0],
    ["Asia/Karachi", 53, !0],
    ["Asia/Kashgar", 41, !1],
    ["Asia/Kathmandu", 54, !0],
    ["Asia/Katmandu", 54, !1],
    ["Asia/Khandyga", 43, !0],
    ["Asia/Kolkata", 42, !0],
    ["Asia/Krasnoyarsk", 31, !0],
    ["Asia/Kuala_Lumpur", 30, !0],
    ["Asia/Kuching", 30, !0],
    ["Asia/Kuwait", 36, !0],
    ["Asia/Macao", 44, !1],
    ["Asia/Macau", 44, !0],
    ["Asia/Magadan", 55, !0],
    ["Asia/Makassar", 56, !0],
    ["Asia/Manila", 57, !0],
    ["Asia/Muscat", 39, !0],
    ["Asia/Nicosia", 46, !0],
    ["Asia/Novokuznetsk", 31, !0],
    ["Asia/Novosibirsk", 31, !0],
    ["Asia/Omsk", 41, !0],
    ["Asia/Oral", 34, !0],
    ["Asia/Phnom_Penh", 31, !0],
    ["Asia/Pontianak", 49, !0],
    ["Asia/Pyongyang", 58, !0],
    ["Asia/Qatar", 36, !0],
    ["Asia/Qostanay", 34, !0],
    ["Asia/Qyzylorda", 34, !0],
    ["Asia/Rangoon", 59, !1],
    ["Asia/Riyadh", 36, !0],
    ["Asia/Saigon", 31, !1],
    ["Asia/Sakhalin", 55, !0],
    ["Asia/Samarkand", 34, !0],
    ["Asia/Seoul", 58, !0],
    ["Asia/Shanghai", 44, !0],
    ["Asia/Singapore", 30, !0],
    ["Asia/Srednekolymsk", 55, !0],
    ["Asia/Taipei", 44, !0],
    ["Asia/Tashkent", 34, !0],
    ["Asia/Tbilisi", 39, !0],
    ["Asia/Tehran", 60, !0],
    ["Asia/Tel_Aviv", 51, !1],
    ["Asia/Thimbu", 41, !1],
    ["Asia/Thimphu", 41, !0],
    ["Asia/Tokyo", 61, !0],
    ["Asia/Tomsk", 31, !0],
    ["Asia/Ujung_Pandang", 56, !1],
    ["Asia/Ulaanbaatar", 30, !0],
    ["Asia/Ulan_Bator", 30, !1],
    ["Asia/Urumqi", 41, !0],
    ["Asia/Ust-Nera", 32, !0],
    ["Asia/Vientiane", 31, !0],
    ["Asia/Vladivostok", 32, !0],
    ["Asia/Yakutsk", 43, !0],
    ["Asia/Yangon", 59, !0],
    ["Asia/Yekaterinburg", 34, !0],
    ["Asia/Yerevan", 39, !0],
    ["Atlantic/Azores", 62, !0],
    ["Atlantic/Bermuda", 23, !0],
    ["Atlantic/Canary", 63, !0],
    ["Atlantic/Cape_Verde", 64, !0],
    ["Atlantic/Faeroe", 63, !1],
    ["Atlantic/Faroe", 63, !0],
    ["Atlantic/Jan_Mayen", 7, !1],
    ["Atlantic/Madeira", 63, !0],
    ["Atlantic/Reykjavik", 0, !0],
    ["Atlantic/South_Georgia", 27, !0],
    ["Atlantic/St_Helena", 0, !0],
    ["Atlantic/Stanley", 13, !0],
    ["Australia/ACT", 33, !1],
    ["Australia/Adelaide", 65, !0],
    ["Australia/Brisbane", 66, !0],
    ["Australia/Broken_Hill", 65, !0],
    ["Australia/Canberra", 33, !1],
    ["Australia/Currie", 33, !1],
    ["Australia/Darwin", 67, !0],
    ["Australia/Eucla", 68, !0],
    ["Australia/Hobart", 33, !0],
    ["Australia/LHI", 69, !1],
    ["Australia/Lindeman", 66, !0],
    ["Australia/Lord_Howe", 69, !0],
    ["Australia/Melbourne", 33, !0],
    ["Australia/NSW", 33, !1],
    ["Australia/North", 67, !1],
    ["Australia/Perth", 70, !0],
    ["Australia/Queensland", 66, !1],
    ["Australia/South", 65, !1],
    ["Australia/Sydney", 33, !0],
    ["Australia/Tasmania", 33, !1],
    ["Australia/Victoria", 33, !1],
    ["Australia/West", 70, !1],
    ["Australia/Yancowinna", 65, !1],
    ["Brazil/Acre", 17, !1],
    ["Brazil/DeNoronha", 27, !1],
    ["Brazil/East", 13, !1],
    ["Brazil/West", 16, !1],
    ["CET", 7, !1],
    ["CST6CDT", 19, !1],
    ["Canada/Atlantic", 23, !1],
    ["Canada/Central", 14, !1],
    ["Canada/Eastern", 21, !1],
    ["Canada/Mountain", 15, !1],
    ["Canada/Newfoundland", 29, !1],
    ["Canada/Pacific", 20, !1],
    ["Canada/Saskatchewan", 15, !1],
    ["Canada/Yukon", 20, !1],
    ["Chile/Continental", 28, !1],
    ["Chile/EasterIsland", 71, !1],
    ["Cuba", 25, !1],
    ["EET", 46, !1],
    ["EST", 14, !1],
    ["EST5EDT", 21, !1],
    ["Egypt", 5, !1],
    ["Eire", 72, !1],
    ["Etc/GMT", 0, !1],
    ["Etc/GMT+0", 0, !1],
    ["Etc/GMT+1", 64, !0],
    ["Etc/GMT+10", 73, !0],
    ["Etc/GMT+11", 74, !0],
    ["Etc/GMT+12", 75, !0],
    ["Etc/GMT+2", 27, !0],
    ["Etc/GMT+3", 13, !0],
    ["Etc/GMT+4", 16, !0],
    ["Etc/GMT+5", 17, !0],
    ["Etc/GMT+6", 76, !0],
    ["Etc/GMT+7", 77, !0],
    ["Etc/GMT+8", 78, !0],
    ["Etc/GMT+9", 79, !0],
    ["Etc/GMT-0", 0, !1],
    ["Etc/GMT-1", 80, !0],
    ["Etc/GMT-10", 32, !0],
    ["Etc/GMT-11", 55, !0],
    ["Etc/GMT-12", 38, !0],
    ["Etc/GMT-13", 81, !0],
    ["Etc/GMT-14", 82, !0],
    ["Etc/GMT-2", 83, !0],
    ["Etc/GMT-3", 36, !0],
    ["Etc/GMT-4", 39, !0],
    ["Etc/GMT-5", 34, !0],
    ["Etc/GMT-6", 41, !0],
    ["Etc/GMT-7", 31, !0],
    ["Etc/GMT-8", 30, !0],
    ["Etc/GMT-9", 43, !0],
    ["Etc/GMT0", 0, !1],
    ["Etc/Greenwich", 0, !1],
    ["Etc/UCT", 84, !1],
    ["Etc/UTC", 84, !1],
    ["Etc/Universal", 84, !1],
    ["Etc/Zulu", 84, !1],
    ["Europe/Amsterdam", 7, !0],
    ["Europe/Andorra", 7, !0],
    ["Europe/Astrakhan", 39, !0],
    ["Europe/Athens", 46, !0],
    ["Europe/Belfast", 85, !1],
    ["Europe/Belgrade", 7, !0],
    ["Europe/Berlin", 7, !0],
    ["Europe/Bratislava", 7, !0],
    ["Europe/Brussels", 7, !0],
    ["Europe/Bucharest", 46, !0],
    ["Europe/Budapest", 7, !0],
    ["Europe/Busingen", 7, !0],
    ["Europe/Chisinau", 46, !0],
    ["Europe/Copenhagen", 7, !0],
    ["Europe/Dublin", 72, !0],
    ["Europe/Gibraltar", 7, !0],
    ["Europe/Guernsey", 85, !0],
    ["Europe/Helsinki", 46, !0],
    ["Europe/Isle_of_Man", 85, !0],
    ["Europe/Istanbul", 36, !0],
    ["Europe/Jersey", 85, !0],
    ["Europe/Kaliningrad", 9, !0],
    ["Europe/Kiev", 46, !1],
    ["Europe/Kirov", 86, !0],
    ["Europe/Kyiv", 46, !0],
    ["Europe/Lisbon", 63, !0],
    ["Europe/Ljubljana", 7, !0],
    ["Europe/London", 85, !0],
    ["Europe/Luxembourg", 7, !0],
    ["Europe/Madrid", 7, !0],
    ["Europe/Malta", 7, !0],
    ["Europe/Mariehamn", 46, !0],
    ["Europe/Minsk", 36, !0],
    ["Europe/Monaco", 7, !0],
    ["Europe/Moscow", 86, !0],
    ["Europe/Nicosia", 46, !1],
    ["Europe/Oslo", 7, !0],
    ["Europe/Paris", 7, !0],
    ["Europe/Podgorica", 7, !0],
    ["Europe/Prague", 7, !0],
    ["Europe/Riga", 46, !0],
    ["Europe/Rome", 7, !0],
    ["Europe/Samara", 39, !0],
    ["Europe/San_Marino", 7, !0],
    ["Europe/Sarajevo", 7, !0],
    ["Europe/Saratov", 39, !0],
    ["Europe/Simferopol", 86, !0],
    ["Europe/Skopje", 7, !0],
    ["Europe/Sofia", 46, !0],
    ["Europe/Stockholm", 7, !0],
    ["Europe/Tallinn", 46, !0],
    ["Europe/Tirane", 7, !0],
    ["Europe/Tiraspol", 46, !1],
    ["Europe/Ulyanovsk", 39, !0],
    ["Europe/Uzhgorod", 46, !1],
    ["Europe/Vaduz", 7, !0],
    ["Europe/Vatican", 7, !0],
    ["Europe/Vienna", 7, !0],
    ["Europe/Vilnius", 46, !0],
    ["Europe/Volgograd", 86, !0],
    ["Europe/Warsaw", 7, !0],
    ["Europe/Zagreb", 7, !0],
    ["Europe/Zaporozhye", 46, !1],
    ["Europe/Zurich", 7, !0],
    ["Factory", 87, !1],
    ["GB", 85, !1],
    ["GB-Eire", 85, !1],
    ["GMT", 0, !1],
    ["GMT+0", 0, !1],
    ["GMT-0", 0, !1],
    ["GMT0", 0, !1],
    ["Greenwich", 0, !1],
    ["HST", 88, !1],
    ["Hongkong", 48, !1],
    ["Iceland", 0, !1],
    ["Indian/Antananarivo", 1, !0],
    ["Indian/Chagos", 41, !0],
    ["Indian/Christmas", 31, !0],
    ["Indian/Cocos", 59, !0],
    ["Indian/Comoro", 1, !0],
    ["Indian/Kerguelen", 34, !0],
    ["Indian/Mahe", 39, !0],
    ["Indian/Maldives", 34, !0],
    ["Indian/Mauritius", 39, !0],
    ["Indian/Mayotte", 1, !0],
    ["Indian/Reunion", 39, !0],
    ["Iran", 60, !1],
    ["Israel", 51, !1],
    ["Jamaica", 14, !1],
    ["Japan", 61, !1],
    ["Kwajalein", 38, !1],
    ["Libya", 9, !1],
    ["MET", 7, !1],
    ["MST", 20, !1],
    ["MST7MDT", 18, !1],
    ["Mexico/BajaNorte", 22, !1],
    ["Mexico/BajaSur", 20, !1],
    ["Mexico/General", 15, !1],
    ["NZ", 35, !1],
    ["NZ-CHAT", 89, !1],
    ["Navajo", 18, !1],
    ["PRC", 44, !1],
    ["PST8PDT", 22, !1],
    ["Pacific/Apia", 81, !0],
    ["Pacific/Auckland", 35, !0],
    ["Pacific/Bougainville", 55, !0],
    ["Pacific/Chatham", 89, !0],
    ["Pacific/Chuuk", 32, !0],
    ["Pacific/Easter", 71, !0],
    ["Pacific/Efate", 55, !0],
    ["Pacific/Enderbury", 81, !1],
    ["Pacific/Fakaofo", 81, !0],
    ["Pacific/Fiji", 38, !0],
    ["Pacific/Funafuti", 38, !0],
    ["Pacific/Galapagos", 76, !0],
    ["Pacific/Gambier", 79, !0],
    ["Pacific/Guadalcanal", 55, !0],
    ["Pacific/Guam", 90, !0],
    ["Pacific/Honolulu", 88, !0],
    ["Pacific/Johnston", 88, !1],
    ["Pacific/Kanton", 81, !0],
    ["Pacific/Kiritimati", 82, !0],
    ["Pacific/Kosrae", 55, !0],
    ["Pacific/Kwajalein", 38, !0],
    ["Pacific/Majuro", 38, !0],
    ["Pacific/Marquesas", 91, !0],
    ["Pacific/Midway", 92, !0],
    ["Pacific/Nauru", 38, !0],
    ["Pacific/Niue", 74, !0],
    ["Pacific/Norfolk", 93, !0],
    ["Pacific/Noumea", 55, !0],
    ["Pacific/Pago_Pago", 92, !0],
    ["Pacific/Palau", 43, !0],
    ["Pacific/Pitcairn", 78, !0],
    ["Pacific/Pohnpei", 55, !0],
    ["Pacific/Ponape", 55, !1],
    ["Pacific/Port_Moresby", 32, !0],
    ["Pacific/Rarotonga", 73, !0],
    ["Pacific/Saipan", 90, !0],
    ["Pacific/Samoa", 92, !1],
    ["Pacific/Tahiti", 73, !0],
    ["Pacific/Tarawa", 38, !0],
    ["Pacific/Tongatapu", 81, !0],
    ["Pacific/Truk", 32, !1],
    ["Pacific/Wake", 38, !0],
    ["Pacific/Wallis", 38, !0],
    ["Pacific/Yap", 32, !1],
    ["Poland", 7, !1],
    ["Portugal", 63, !1],
    ["ROC", 44, !1],
    ["ROK", 58, !1],
    ["Singapore", 30, !1],
    ["Turkey", 36, !1],
    ["UCT", 84, !1],
    ["US/Alaska", 11, !1],
    ["US/Aleutian", 10, !1],
    ["US/Arizona", 20, !1],
    ["US/Central", 19, !1],
    ["US/East-Indiana", 21, !1],
    ["US/Eastern", 21, !1],
    ["US/Hawaii", 88, !1],
    ["US/Indiana-Starke", 19, !1],
    ["US/Michigan", 21, !1],
    ["US/Mountain", 18, !1],
    ["US/Pacific", 22, !1],
    ["US/Samoa", 92, !1],
    ["UTC", 84, !0],
    ["Universal", 84, !1],
    ["W-SU", 86, !1],
    ["WET", 63, !1],
    ["Zulu", 84, !1]
  ];

  // packages/timezones/tz.js
  function short_name(name1, offset) {
    if (starts_with(name1, ["+", "-"]) || bytes(name1).all((byte) => is_ascii_digit(byte)))
      return utc_offset(offset);
    return name1;
  }
  function utc_offset(seconds) {
    if (equal(seconds, 0))
      return "UTC";
    let sign2;
    if (seconds < 0)
      sign2 = "-";
    else
      sign2 = "+";
    let minutes = Math.trunc(Math.abs(seconds) / 60);
    if (equal(minutes % 60, 0))
      return `UTC${sign2}${Math.trunc(minutes / 60)}`;
    else
      return `UTC${sign2}${Math.trunc(minutes / 60)}:${format(minutes % 60, "02")}`;
  }
  function leap(year) {
    return equal(year % 4, 0) && !equal(year % 100, 0) || equal(year % 400, 0);
  }
  function month_days(year, month) {
    let value3 = month;
    if (value3 === 2 && (() => leap(year))())
      return 29;
    else if (value3 === 2)
      return 28;
    else if (value3 === 4 || value3 === 6 || value3 === 9 || value3 === 11)
      return 30;
    else
      return 31;
  }
  function days_from(year, month, day) {
    let year4;
    if (month <= 2)
      year4 = year - 1;
    else
      year4 = year;
    let era = div_euclid(year4, 400), yoe = year4 - era * 400, mp = (Number(month) + 9) % 12, doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function day_of(year, day) {
    let first = days_from(year, 1, 1);
    {
      let value5 = day;
      if (value5?.variant === "Julian") {
        let n = value5.data;
        return first + Number(n) - 1 + Number(leap(year) && n >= 60);
      } else if (value5?.variant === "Zero") {
        let n = value5.data;
        return first + Number(n);
      } else if (value5?.variant === "Month") {
        let month = value5.data[0], week = value5.data[1], weekday = value5.data[2];
        {
          let start = days_from(year, Number(month), 1), first_weekday = rem_euclid(start + 4, 7), date = 1 + rem_euclid(Number(weekday) - first_weekday, 7) + (Number(week) - 1) * 7, last = Number(month_days(year, Number(month)));
          while (date > last)
            date -= 7;
          return start + date - 1;
        }
      }
    }
  }
  function civil(seconds) {
    let days = div_euclid(seconds, 86400), rest = rem_euclid(seconds, 86400), z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = integer(doy - Math.trunc((153 * mp + 2) / 5) + 1), month = integer((() => {
      if (mp < 10)
        return mp + 3;
      else
        return mp - 9;
    })()), year = yoe + era * 400 + Number(month <= 2), weekday = integer(rem_euclid(days + 4, 7));
    return [
      year,
      month,
      day,
      integer(Math.trunc(rest / 3600)),
      integer(Math.trunc(rest % 3600 / 60)),
      integer(rest % 60),
      weekday
    ];
  }
  var MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ], WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function clock(seconds, style) {
    let value6 = civil(seconds), hour = value6[3], minute = value6[4], second = value6[5], tail7;
    if (style.seconds)
      tail7 = `:${format(second, "02")}`;
    else
      tail7 = "";
    if (style.twenty_four)
      return `${format(hour, "02")}:${format(minute, "02")}${tail7}`;
    else {
      let half8;
      if (hour < 12)
        half8 = "AM";
      else
        half8 = "PM";
      let twelve9;
      {
        let value10 = hour % 12;
        if (value10 === 0)
          twelve9 = 12;
        else
          twelve9 = value10;
      }
      return `${twelve9}:${format(minute, "02")}${tail7} ${half8}`;
    }
  }
  function long(seconds, style) {
    let value11 = civil(seconds), year = value11[0], month = value11[1], day = value11[2], weekday = value11[6];
    return `${WEEKDAYS[integer(weekday)]} ${day} ${MONTHS[integer(month) - 1]} ${year}, ${clock(seconds, style)}`;
  }
  function find2(name12) {
    return ok(binary_search_by(ZONES, (arg13) => {
      let zone = arg13[0];
      return cmp(zone, name12);
    }));
  }
  function name(index) {
    return map_or(get(ZONES, index), "UTC", (arg14) => arg14[0]);
  }
  function at(index, utc) {
    let rule = and_then(get(ZONES, index), (arg16) => {
      let rule = arg16[1];
      return get(RULES, Number(rule));
    });
    {
      let value17 = and_then(rule, (text) => Rule.parse(text));
      if (value17 != null)
        return value17.$at(utc);
      else if (value17 == null)
        return Object.assign(new Local, { offset: 0, short: "UTC" });
    }
  }
  function city(index) {
    let name19 = name(index);
    {
      let hours = strip_prefix(name19, "Etc/GMT");
      if (hours != null) {
        let hours21 = parse(hours) ?? 0;
        return utc_offset(-hours21 * 3600);
      }
    }
    {
      let value22 = split_once(name19, "/");
      if (value22 != null) {
        let city23 = value22[1];
        return replace(city23, "_", " ");
      } else if (value22 == null)
        return replace(name19, "_", " ");
    }
  }
  function regions() {
    let areas = [];
    for (let item24 of items(iter(ZONES).enumerate())) {
      let index = item24[0], name25 = item24[1][0];
      if (!item24[1][2])
        continue;
      let area26;
      {
        let value27 = split_once(name25, "/");
        if (value27 != null && value27[0] === "Etc" || value27 == null)
          area26 = "UTC offsets";
        else if (value27 != null)
          area26 = value27[0];
      }
      {
        let value28 = find(iter(areas), (arg29) => {
          let name30 = arg29[0];
          return equal(name30, area26);
        });
        if (value28 != null) {
          let zones = value28[1];
          zones = append(zones, index);
        } else if (value28 == null)
          areas = append(areas, [area26, [index]]);
      }
    }
    let regions31 = [];
    for (let item32 of items(areas)) {
      let area = item32[0], zones = item32[1];
      if (equal(area, "UTC offsets")) {
        sort_by_key(zones, (index) => at(index, 0).offset), regions31 = append(regions31, Object.assign(new Region, { label: area, zones }));
        continue;
      }
      sort_by_key(zones, (index) => city(index));
      let parts = div_ceil(len(zones), 50);
      if (parts <= 1) {
        regions31 = append(regions31, Object.assign(new Region, { label: area, zones }));
        continue;
      }
      let size = div_ceil(len(zones), parts);
      for (let item33 of items(chunks(zones, size))) {
        let chunk = item33, first = city(chunk[0]), last = city(chunk[len(chunk) - 1]);
        regions31 = append(regions31, Object.assign(new Region, {
          label: `${area} (${initial(first)}–${initial(last)})`,
          zones: clone(chunk)
        }));
      }
    }
    return regions31;
  }
  function initial(city34) {
    return joinText(chars(city34).take(3));
  }
  function search(query, most) {
    let words = collect(map(split_whitespace(query), (word) => replace(word.toLowerCase(), " ", "_")));
    if (is_empty(words))
      return [];
    let found = collect(map(filter(iter(ZONES).enumerate(), (arg36) => {
      let index = arg36[0], name38 = arg36[1][0].toLowerCase(), city39 = city(index).toLowerCase();
      return iter(words).all((word) => contains(name38, as_str(word)) || contains(city39, replace(word, "_", " ")));
    }), (arg35) => {
      let index = arg35[0];
      return [!arg35[1][2], index];
    }));
    return found.sort(), collect(map(iter(found).take(most), (arg40) => arg40[1]));
  }

  class Summer {
    name = "";
    offset = 0;
    start = [];
    end = [];
    $covers(standard, utc) {
      let year = civil(utc + Number(standard))[0], start = day_of(year, this.start[0]) * 86400 + Number(this.start[1]) - Number(standard), end = day_of(year, this.end[0]) * 86400 + Number(this.end[1]) - Number(this.offset);
      if (start < end)
        return start <= utc && utc < end;
      else
        return !(end <= utc && utc < start);
    }
  }

  class Rule {
    name = "";
    offset = 0;
    summer = void 0;
    static parse(text) {
      try {
        let reader = Object.assign(new Reader, { text: as_bytes(text), at: 0 }), name41 = requireValue(reader.$name()), offset = -requireValue(reader.$time());
        if (reader.$peek() == null)
          return Object.assign(new Rule, { name: name41, offset, summer: void 0 });
        let summer_name = requireValue(reader.$name()), summer_offset42;
        {
          let value43 = reader.$peek();
          if (value43 != null && value43 === 44 || value43 == null)
            summer_offset42 = offset + 3600;
          else
            summer_offset42 = -requireValue(reader.$time());
        }
        let value44 = (() => {
          if (reader.$eat(44)) {
            let start = requireValue(reader.$day());
            return requireValue(reader.$eat(44) ? !0 : void 0), [start, requireValue(reader.$day())];
          } else
            return [
              [{ variant: "Month", data: [3, 2, 0] }, 7200],
              [{ variant: "Month", data: [11, 1, 0] }, 7200]
            ];
        })(), start = value44[0], end = value44[1];
        return Object.assign(new Rule, {
          name: name41,
          offset,
          summer: Object.assign(new Summer, {
            name: summer_name,
            offset: summer_offset42,
            start,
            end
          })
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $at(utc) {
      let value46 = (() => {
        let value45 = this.summer;
        if (value45 != null && (() => value45.$covers(this.offset, utc))()) {
          let summer = value45;
          return [summer.offset, as_str(summer.name)];
        } else
          return [this.offset, as_str(this.name)];
      })(), offset = value46[0], name47 = value46[1];
      return Object.assign(new Local, { offset, short: short_name(name47, offset) });
    }
  }

  class Local {
    offset = 0;
    short = "";
  }

  class Reader {
    text = [];
    at = 0;
    $peek() {
      return get(this.text, this.at);
    }
    $eat(byte) {
      if (equal(this.$peek(), byte))
        return this.at += 1, !0;
      else
        return !1;
    }
    $name() {
      try {
        if (this.$eat(60)) {
          let start = this.at;
          while (!equal(requireValue(this.$peek()), 62))
            this.at += 1;
          let name48 = requireValue(ok(from_utf8(this.text.slice(start, this.at))));
          return this.at += 1, name48;
        }
        let start = this.at;
        while (is_some_and(this.$peek(), (byte) => is_ascii_alphabetic(byte)))
          this.at += 1;
        return this.at - start >= 3 ? (() => from_utf8_lossy(this.text.slice(start, this.at)))() : void 0;
      } catch (error) {
        return propagate(error);
      }
    }
    $number() {
      try {
        let start = this.at;
        while (is_some_and(this.$peek(), (byte) => is_ascii_digit(byte)))
          this.at += 1;
        return ok(parse(requireValue(ok(from_utf8(this.text.slice(start, this.at))))));
      } catch (error) {
        return propagate(error);
      }
    }
    $time() {
      try {
        let sign49;
        if (this.$eat(45))
          sign49 = -1;
        else
          this.$eat(43), sign49 = 1;
        let seconds = requireValue(this.$number()) * 3600;
        if (this.$eat(58)) {
          if (seconds += requireValue(this.$number()) * 60, this.$eat(58))
            seconds += requireValue(this.$number());
        }
        return sign49 * seconds;
      } catch (error) {
        return propagate(error);
      }
    }
    $day() {
      try {
        let day50;
        if (this.$eat(74))
          day50 = { variant: "Julian", data: integer(clamp(requireValue(this.$number()), 1, 365)) };
        else if (this.$eat(77)) {
          let month = requireValue(this.$number());
          requireValue(this.$eat(46) ? !0 : void 0);
          let week = requireValue(this.$number());
          requireValue(this.$eat(46) ? !0 : void 0);
          let weekday = requireValue(this.$number());
          day50 = {
            variant: "Month",
            data: [
              integer(clamp(month, 1, 12)),
              integer(clamp(week, 1, 5)),
              integer(clamp(weekday, 0, 6))
            ]
          };
        } else
          day50 = { variant: "Zero", data: integer(clamp(requireValue(this.$number()), 0, 365)) };
        let time51;
        if (this.$eat(47))
          time51 = requireValue(this.$time());
        else
          time51 = 7200;
        return [day50, time51];
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Style {
    twenty_four = !1;
    seconds = !1;
  }

  class Region {
    label = "";
    zones = [];
  }

  // packages/timezones/main.js
  var DATABASE = "https://timezone.creations.works/list", TICKS = 60;
  function bare(person) {
    return person_id(person);
  }
  var OLD_ACCOUNT_KEY = "Discord";
  function sent_at(message) {
    return discord_snowflake_ms(message);
  }
  function read_database(body) {
    try {
      let entries = requireValue(map_err(json(body), (error) => `its list made no sense: ${error}`));
      return dictionary(iter(entries).filter_map((arg1) => {
        try {
          let id = arg1[0], entry = arg1[1];
          return [
            requireValue(/^\d+$/.test(id) ? id : void 0),
            integer(requireValue(find2(requireValue(entry.timezone))))
          ];
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function pack(database) {
    let out = "";
    for (let item2 of items(database)) {
      let id = item2[0], zone = item2[1];
      if (!is_empty(out))
        out = append(out, ",");
      out += `${id}:${zone}`;
    }
    return out;
  }
  function unpack(text) {
    try {
      return dictionary(split(text, ",").filter_map((pair) => {
        try {
          let value3 = requireValue(split_once(pair, ":")), id = value3[0], zone = value3[1], zone4 = requireValue(ok(parse(zone)));
          return requireValue(Number(zone4) < len(ZONES) ? !0 : void 0), [requireValue(/^\d+$/.test(id) ? id : void 0), zone4];
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function describe(zone, at_ms, look, system) {
    let utc = integer(Math.trunc(at_ms / 1000)), local = at(zone, utc), shifted = utc + Number(local.offset), time = clock(shifted, look.style), name2 = name(zone), is_local = look.info && !look.name_local && equal(system, name2), short5;
    if (!look.info)
      short5 = time;
    else if (is_local)
      short5 = "local";
    else
      short5 = `${time} ${local.short}`;
    let long2 = long(shifted, look.style), tip6;
    if (is_local)
      tip6 = `${long2} (Your local timezone)`;
    else
      tip6 = long2;
    return [short5, tip6];
  }
  var OPTIONS = 64;
  function people_s(count) {
    if (equal(count, 1))
      return "1 person's";
    else
      return `${count} people's`;
  }
  function ago(now, then) {
    let minutes = Math.trunc(saturating_sub(now, then) / 60000);
    {
      let value7 = minutes;
      if (value7 === 0)
        return "just now";
      else if (value7 >= 1 && value7 <= 59)
        return `${minutes} min ago`;
      else
        return `${Math.trunc(minutes / 60)} h ago`;
    }
  }

  class Saved {
    zone = "";
    name = "";
  }

  class Look {
    style = new Style;
    info = !1;
    name_local = !1;
  }

  class Picker {
    person = "";
    name = "";
    region = 0;
    chosen = void 0;
    search = "";
  }

  class Timezones {
    host = new Host;
    started = !1;
    saved = Object.create(null);
    database = Object.create(null);
    database_at = 0;
    database_state = "";
    me = "";
    system_zone = void 0;
    dm_other = Object.create(null);
    shown = [];
    ticks = 0;
    picker = void 0;
    regions = [];
    friends = [];
    avatars = Object.create(null);
    page_friend = "";
    refresh_asked = !1;
    names = Object.create(null);
    $look() {
      return Object.assign(new Look, {
        style: { twenty_four: this.host.boolean("twenty_four"), seconds: this.host.boolean("seconds") },
        info: this.host.boolean("show_info"),
        name_local: this.host.boolean("show_local_name")
      });
    }
    $zone_of(person) {
      try {
        let person8 = bare(person), saved = and_then(get(this.saved, person8), (saved) => find2(saved.zone)), from_database = () => {
          try {
            if (!this.host.boolean("use_database"))
              return;
            let id = person8;
            return map(get(this.database, id), (zone) => Number(zone));
          } catch (error) {
            return propagate(error);
          }
        };
        if (this.host.boolean("prefer_database"))
          return from_database() ?? saved;
        else
          return otherwise(saved, from_database);
      } catch (error) {
        return propagate(error);
      }
    }
    $name_of(person) {
      let person9 = bare(person);
      {
        let name = get(this.names, person9);
        if (name != null)
          return clone(name);
      }
      {
        let value11, saved;
        if ((value11 = filter(get(this.saved, person9), (saved) => !is_empty(saved.name)), value11 != null) && (saved = value11, !0))
          return clone(saved.name);
      }
      {
        let value12, name;
        if ((value12 = find(iter(this.friends), (arg13) => {
          let id = arg13[0];
          return equal(bare(id), person9);
        }), value12 != null) && (name = value12[1], !0))
          return clone(name);
      }
      return "this person";
    }
    $learn_name(person) {
      let key = bare(person);
      if (contains_key(this.names, key))
        return;
      {
        let value14, found, value15, name;
        if ((value14 = this.host.ask("people.get", { person }, "name"), value14 != null && has(value14, "ok")) && (found = value14.ok, !0) && (value15 = as_str(found?.display_name) ?? as_str(found?.name), value15 != null) && (name = value15, !0))
          insert(this.names, key, name);
      }
    }
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.saved = this.host.get("zones") ?? Object.create(null);
      {
        let value16, me;
        if ((value16 = this.host.ask("account.me", {}, "me"), value16 != null && has(value16, "ok")) && (me = value16.ok, !0))
          this.me = bare(as_str(me?.id) ?? "");
      }
      this.$move_old_own_zone();
      {
        let value17, locale;
        if ((value17 = this.host.ask("app.locale", {}, "locale"), value17 != null && has(value17, "ok")) && (locale = value17.ok, !0))
          this.system_zone = map(filter(as_str(locale?.time_zone), (zone) => find2(zone) != null), to_owned);
      }
      this.regions = regions(), this.$load_database(), this.$draw_section(), this.$draw_page();
    }
    $move_old_own_zone() {
      if (is_empty(this.me) || equal(this.me, OLD_ACCOUNT_KEY) || !discord_is_snowflake(this.me))
        return;
      let value18 = remove(this.saved, OLD_ACCOUNT_KEY);
      if (value18 == null)
        return;
      let old = value18;
      entry(this.saved, clone(this.me)).$or_insert(old), this.host.put("zones", this.saved);
    }
    $load_database() {
      if (!this.host.boolean("use_database")) {
        this.database_state = "Off.";
        return;
      }
      let kept = this.host.get("database");
      {
        let value19, kept20;
        if ((value19 = kept, value19 != null) && (kept20 = value19, !0) && equal(as_u64(kept20?.table), integer(len(ZONES))))
          this.database = unpack(as_str(kept20?.data) ?? ""), this.database_at = as_u64(kept20?.at) ?? 0;
      }
      let hours = integer(Math.max(this.host.integer("database_hours"), 1)), now = now_ms();
      if (is_empty(this.database) || saturating_sub(now, this.database_at) > hours * 3600000)
        this.$fetch_database();
      else
        this.database_state = `${people_s(len(this.database))} time zones, read ${ago(now, this.database_at)}.`;
    }
    $fetch_database() {
      this.database_state = "Reading the list…";
      let chosen = this.host.string("database_url"), base = trim_end_matches(chosen.trim(), "/"), url21;
      if (!starts_with(base, "https://"))
        url21 = DATABASE;
      else if (ends_with(base, "/list"))
        url21 = base;
      else
        url21 = `${base}/list`;
      let request = http_HttpRequest_get(url21).$with_header("Accept", "application/json");
      {
        let answer = this.host.ask("http.fetch", request, "database");
        if (answer != null)
          this.$reply("database", answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value23 = tag;
        if (value23 === "database") {
          let outcome24;
          {
            let value25 = answer;
            if (has(value25, "ok")) {
              let value = value25.ok;
              {
                let value26 = value;
                if (!failed(value26) && (() => http_HttpResponse_is_success(value26))()) {
                  let response = value26;
                  {
                    let value27 = http_body(response);
                    if (!failed(value27))
                      outcome24 = read_database(from_utf8_lossy(value27));
                    else if (failed(value27)) {
                      let error2 = value27.failure;
                      outcome24 = error(`its answer couldn't be read: ${error2}`);
                    }
                  }
                } else if (!failed(value26))
                  outcome24 = error(`it answered ${value26.status}`);
                else if (failed(value26)) {
                  let error2 = value26.failure;
                  outcome24 = error(`the answer made no sense: ${error2}`);
                }
              }
            } else if (has(value25, "error")) {
              let message = value25.error?.message ?? value25.denied?.reason;
              outcome24 = error(message);
            } else if (has(value25, "denied")) {
              let reason = value25.error?.message ?? value25.denied?.reason;
              outcome24 = error(reason);
            } else
              outcome24 = error("Yapfast gave an answer this plugin didn't expect");
          }
          {
            let value28 = outcome24;
            if (!failed(value28)) {
              let database = value28;
              {
                this.database = database, this.database_at = now_ms();
                let kept = { table: len(ZONES), at: this.database_at, data: pack(this.database) };
                if (this.host.put("database", kept), this.database_state = `${people_s(len(this.database))} time zones, read just now.`, redecorate(), this.$draw_section(), take(this.refresh_asked, (next) => this.refresh_asked = next))
                  toast("Timezones refreshed successfully!");
              }
            } else if (failed(value28)) {
              let why = value28.failure;
              if (this.database_state = `Couldn't read the list: ${why}.`, take(this.refresh_asked, (next) => this.refresh_asked = next))
                toast("Timezones Failed to refresh!");
            }
          }
          this.$draw_page();
        } else if (value23 === "friends") {
          let value29, friends;
          if ((value29 = answer, has(value29, "ok") && Array.isArray(value29.ok)) && (friends = value29.ok, !0))
            this.avatars = dictionary(iter(friends).filter_map((friend) => {
              try {
                return [
                  requireValue(as_str(friend?.id)),
                  requireValue(as_str(friend?.avatar))
                ];
              } catch (error) {
                return propagate(error);
              }
            })), this.friends = collect(iter(friends).filter_map((friend) => {
              try {
                return [requireValue(as_str(friend?.id)), requireValue(as_str(friend?.name))];
              } catch (error) {
                return propagate(error);
              }
            })), sort_by_key(this.friends, (arg30) => arg30[1].toLowerCase()), truncate(this.friends, 64), this.$draw_page();
          else
            log_warn(`the friends list didn't come: ${format(answer, "?")}`);
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $section_for(person) {
      try {
        if (equal(bare(person), this.me) && !this.host.boolean("show_own"))
          return;
        let zone = requireValue(this.$zone_of(person)), value31 = describe(zone, now_ms(), this.$look(), this.system_zone), short = value31[0], tip2 = value31[1], shown32;
        if (equal(short, "local"))
          shown32 = "*local*";
        else
          shown32 = short;
        return tree([row([tip(muted(shown32), tip2)])]);
      } catch (error) {
        return propagate(error);
      }
    }
    $draw_section() {
      if (!this.host.boolean("profile_time")) {
        clear_slot("profile.section");
        return;
      }
      for (let item33 of items(this.shown)) {
        let person = item33[0];
        {
          let value34 = this.$section_for(person);
          if (value34 != null)
            set_slot_for("profile.section", person, value34);
          else if (value34 == null)
            clear_slot_for("profile.section", person);
        }
      }
    }
    $show(person) {
      this.$learn_name(person);
      let name = this.$name_of(person);
      if (retain(this.shown, (arg35) => {
        let shown = arg35[0];
        return !equal(bare(shown), bare(person));
      }), this.shown = append(this.shown, [person, name]), len(this.shown) > 4)
        remove(this.shown, 0);
      if (equal(this.ticks, 0))
        post("timers.every", { interval_ms: 60000, tag: "clock" });
      this.ticks = TICKS, this.$draw_section();
    }
    $open_picker(person) {
      this.$learn_name(person);
      let chosen = otherwise(this.$zone_of(person), () => and_then(this.system_zone, find2)), region = and_then(chosen, (zone) => iter(this.regions).position((region) => contains(region.zones, zone))) ?? 0;
      this.picker = Object.assign(new Picker, {
        person,
        name: this.$name_of(person),
        region,
        chosen,
        search: ""
      }), this.$draw_picker();
    }
    $draw_picker() {
      let value36 = this.picker;
      if (value36 == null)
        return;
      let picker = value36, now = now_ms(), option = (zone) => `${name(zone)} (${at(zone, integer(Math.trunc(now / 1000))).short})`, zones37;
      if (is_empty(picker.search.trim()))
        zones37 = map(get(this.regions, picker.region), (region) => clone(region.zones)) ?? "";
      else
        zones37 = search(picker.search, OPTIONS);
      {
        let value38, chosen;
        if ((value38 = picker.chosen, value38 != null) && (chosen = value38, !0) && !contains(zones37, chosen))
          insert(zones37, 0, chosen);
      }
      truncate(zones37, OPTIONS);
      let options = collect(map(iter(zones37), (zone) => option(zone))), options39 = collect(map(iter(options), as_str)), chosen = map(picker.chosen, option) ?? "", rows = [
        row([title("Timezones")]),
        row([heading("Select Timezone")]),
        row([input("search", "Search", picker.search)])
      ];
      if (is_empty(options39))
        rows = append(rows, row([muted("No results found")]));
      else
        rows = append(rows, row([fill(dropdown("zone", "Select a Timezone", options39, chosen))]));
      rows = append(rows, row([
        at_end(danger("remove", "Delete timezone")),
        at_end(enabled(primary("save", "Save"), picker.chosen != null))
      ])), dialog_about(picker.person, tree(rows));
    }
    $picker_input(id, value) {
      let value40 = this.picker;
      if (value40 == null)
        return;
      let picker = value40;
      {
        let value41 = id;
        if (value41 === "search")
          picker.search = value;
        else if (value41 === "zone") {
          let name = split(value, " (").next() ?? value;
          {
            let zone = find2(name);
            if (zone != null) {
              picker.chosen = zone;
              {
                let value43, index;
                if ((value43 = iter(this.regions).position((region) => contains(region.zones, zone)), value43 != null) && (index = value43, !0))
                  picker.region = index;
              }
            }
          }
        } else if (value41 === "save") {
          let value44 = [picker.chosen, clone(picker.person), clone(picker.name)];
          if (value44[0] == null)
            return;
          let zone = value44[0], person = value44[1], name2 = value44[2];
          insert(this.saved, bare(person), Object.assign(new Saved, { zone: name(zone), name: name2 })), this.$after_change(person, void 0);
          return;
        } else if (value41 === "remove") {
          let person = clone(picker.person);
          remove(this.saved, bare(person)), this.$after_change(person, void 0);
          return;
        } else
          return;
      }
      this.$draw_picker();
    }
    $after_change(person, said) {
      this.host.put("zones", this.saved), this.picker = void 0, clear_slot("dialog");
      {
        let said46 = said;
        if (said46 != null)
          toast(said46);
      }
      if (redecorate(), iter(this.shown).any((arg47) => {
        let shown = arg47[0];
        return equal(bare(shown), bare(person));
      }))
        this.$draw_section();
      this.$draw_page();
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Time", [
        form(["show_own", "twenty_four", "show_info", "message_time", "recipient_in_dms", "profile_time"])
      ]);
      rows = extended(rows, group("Database", [
        form(["use_database", "database_url", "prefer_database", "database_hours"]),
        row([
          setting("Refresh Database Timezones", this.database_state, small(secondary("refresh", "Refresh")))
        ]),
        row([
          muted("To put your own timezone on the shared database, set it on timezone.creations.works.")
        ])
      ])), rows = extended(rows, group("More", [form(["show_local_name", "seconds"])]));
      let now = now_ms(), look = this.$look(), caption48;
      if (is_empty(this.saved))
        caption48 = "Local timezones";
      else
        caption48 = `Local timezones · ${Math.min(len(this.saved), 60)}`;
      if (rows = append(rows, row([caption(caption48)])), is_empty(this.saved))
        rows = append(rows, row([
          empty_state("clock", "No timezones set yet", "Right-click someone and choose Set local timezone, or pick a friend below.")
        ]));
      else
        for (let item49 of items(iter(this.saved).take(60).enumerate())) {
          let index = item49[0], person = item49[1][0], saved = item49[1][1], short = map(find2(saved.zone), (zone) => describe(zone, now, look, this.system_zone)[0]) ?? "", name50;
          if (is_empty(saved.name))
            name50 = as_str(person);
          else
            name50 = as_str(saved.name);
          let sub51;
          if (is_empty(short))
            sub51 = clone(saved.zone);
          else
            sub51 = `${saved.zone} · ${short}`;
          let avatar = clone(and_then(find(iter(this.friends), (arg53) => {
            let id = arg53[0];
            return equal(bare(id), person);
          }), (arg52) => {
            let id = arg52[0];
            return get(this.avatars, id);
          })) ?? "";
          rows = append(rows, row([
            list_row(avatar, name50, sub51, !0, [
              ghost(`change.${index}`, "Change"),
              ghost(`forget.${index}`, "Delete")
            ])
          ]));
        }
      if (is_empty(this.friends))
        rows = append(rows, row([muted("Your friends appear here to pick from once Yapfast lists them.")]));
      else {
        let options = collect(map(iter(this.friends), (arg54) => {
          let id = arg54[0], name = arg54[1];
          return [clone(name), clone(get(this.avatars, id)) ?? ""];
        })), chosen55;
        if (iter(this.friends).any((arg56) => {
          let name = arg56[1];
          return equal(name, this.page_friend);
        }))
          chosen55 = as_str(this.page_friend);
        else
          chosen55 = as_str(options[0][0]);
        rows = append(rows, row([
          setting_with("Set a friend's timezone", "", [
            picker_with_icons("friend", "", options, chosen55),
            small(secondary("add", "Set"))
          ])
        ]));
      }
      if (!is_empty(this.me)) {
        let mine57;
        {
          let value58 = this.$zone_of(this.me);
          if (value58 != null)
            mine57 = name(value58);
          else if (value58 == null) {
            let value59 = this.system_zone;
            if (value59 != null)
              mine57 = `Not set. This computer says ${value59}.`;
            else if (value59 == null)
              mine57 = "Not set.";
          }
        }
        rows = append(rows, row([setting("Your timezone", mine57, small(secondary("own", "Set yours")))]));
      }
      set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      let value60 = id;
      if (value60 === "#opened") {
        {
          let answer = this.host.ask("people.friends", {}, "friends");
          if (answer != null)
            this.$reply("friends", answer);
        }
        this.$draw_page();
      } else if (value60 === "friend")
        this.page_friend = value, this.$draw_page();
      else if (value60 === "add") {
        let person = map(find(iter(this.friends), (arg64) => {
          let name = arg64[1];
          return equal(name, this.page_friend);
        }) ?? first(this.friends), (arg62) => {
          let id63 = arg62[0], name = arg62[1];
          return [clone(id63), clone(name)];
        });
        {
          let value65, person66, name;
          if ((value65 = person, value65 != null) && (person66 = value65[0], !0) && (name = value65[1], !0))
            insert(this.names, bare(person66), name), this.$open_picker(person66);
        }
      } else if (value60 === "own") {
        let me = clone(this.me);
        entry(this.names, clone(me)).$or_insert_with(() => "you"), this.$open_picker(me);
      } else if (value60 === "refresh")
        this.refresh_asked = !0, this.$fetch_database(), this.$draw_page();
      else {
        let other = value60;
        {
          let saved = (prefix) => and_then(and_then(strip_prefix(other, prefix), (index) => ok(parse(index))), (index) => clone(keys(this.saved).nth(index)));
          {
            let person = saved("change.");
            if (person != null)
              this.$open_picker(person);
            else {
              let person = saved("forget.");
              if (person != null) {
                let name = this.$name_of(person);
                remove(this.saved, person), this.$after_change(person, `Deleted the timezone set for ${name}`);
              }
            }
          }
        }
      }
    }
    $decorate(request) {
      try {
        this.$start();
        let author = bare(request.author), dm = is_dm(request.room);
        if (dm && !request.own && !is_empty(author)) {
          if (insert(this.dm_other, clone(request.room), clone(author)) == null && this.host.boolean("recipient_in_dms"))
            redecorate();
        }
        if (!this.host.boolean("message_time"))
          return;
        let person69;
        if (request.own || !is_empty(this.me) && equal(author, this.me)) {
          let value70 = get(this.dm_other, request.room);
          if (value70 != null && (() => {
            let other = value70;
            return dm && this.host.boolean("recipient_in_dms");
          })())
            person69 = clone(value70);
          else if ((() => this.host.boolean("show_own"))())
            person69 = author;
          else
            return;
        } else
          person69 = author;
        let zone = requireValue(this.$zone_of(person69)), at = otherwise(sent_at(request.message), now_ms), value71 = describe(zone, at, this.$look(), this.system_zone), short = value71[0], tip = value71[1];
        return Decoration.author([AuthorBadge.new_(short, "muted").$tip(tip)]).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (iter(answers.settings).any((key) => equal(key, "use_database")) && this.host.boolean("use_database") && is_empty(this.database))
          this.$load_database();
        redecorate(), this.$draw_section(), this.$draw_page();
      }
      for (let item72 of items(answers.replies)) {
        let tag = item72[0], answer = item72[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      if (this.$start(), equal(tag, "clock")) {
        if (this.ticks = saturating_sub(this.ticks, 1), equal(this.ticks, 0))
          post("timers.cancel", { tag: "clock" });
        this.$draw_section();
      }
      return;
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value73, opened;
        if ((value73 = ProfileOpen.of(event), value73 != null) && (opened = value73, !0) && this.host.boolean("profile_time"))
          this.$show(opened.person);
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value74 = input;
        if (value74?.kind === "menu" && (() => {
          let { action, target } = value74;
          return equal(action, "set");
        })()) {
          let { action, target } = value74;
          this.$open_picker(target);
        } else if (value74?.kind === "menu" && (() => {
          let { action, target } = value74;
          return equal(action, "time");
        })()) {
          let { action, target } = value74;
          {
            this.$show(target);
            let name = this.$name_of(target);
            {
              let value75 = this.$zone_of(target);
              if (value75 != null) {
                let zone = value75;
                {
                  let value76 = describe(zone, now_ms(), this.$look(), this.system_zone), short = value76[0], tip = value76[1];
                  toast(`${name}: ${short} · ${tip}`);
                }
              } else if (value75 == null)
                toast(`No timezone is known for ${name}: choose Set local timezone in their menu`);
            }
          }
        } else if (value74?.kind === "widget" && (() => {
          let { slot, id, value } = value74;
          return equal(slot, "dialog");
        })()) {
          let { slot, id, value } = value74;
          this.$picker_input(id, value);
        } else if (value74?.kind === "dismissed" && (() => {
          let slot = value74.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value74.slot;
          this.picker = void 0;
        } else if (value74?.kind === "widget" && (() => {
          let { slot, id, value } = value74;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id, value } = value74;
          this.$page_input(id, value);
        }
      }
    }
  }
  var plugin = new Timezones;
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
