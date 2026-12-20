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

  // packages/user-messages-pronouns/main.js
  var exports_main = {};
  __export(exports_main, {
    BATCH: () => BATCH,
    FRESH_MS: () => FRESH_MS,
    IN_FLIGHT: () => IN_FLIGHT,
    MOST_KEPT: () => MOST_KEPT,
    PACE_MS: () => PACE_MS,
    Pronouns: () => Pronouns,
    READS_PER_WINDOW: () => READS_PER_WINDOW,
    READ_WINDOW_MS: () => READ_WINDOW_MS,
    bare: () => bare,
    choose: () => choose,
    formatted: () => formatted,
    page: () => page,
    pronoundb_words: () => pronoundb_words,
    read_pronoundb: () => read_pronoundb,
    window_full: () => window_full
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/user-messages-pronouns/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.user-messages-pronouns",
    name: "User Messages Pronouns",
    version: "1.0.1",
    description: "Shows people's pronouns beside their names in chat, from their Discord profile (their server profile first) or from PronounDB, whichever you prefer, lowercase or capitalised. Yapfast already shows Discord's pronouns on profile cards, so the plugin adds PronounDB's there. A port of Vencord's UserMessagesPronouns and its earlier PronounDB.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/user-messages-pronouns",
    source: "https://github.com/yapfast/plugins/tree/main/packages/user-messages-pronouns",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "decorate", "identity"] },
    permissions: {
      capabilities: ["people.read", "messages.read", "network"],
      network: ["pronoundb.org"]
    },
    settings: [
      {
        key: "format",
        type: "select",
        label: "Pronouns format",
        description: "The format for pronouns to appear in chat",
        default: "lowercase",
        options: [{ value: "lowercase", label: "Lowercase" }, { value: "capitalized", label: "Capitalized" }, { value: "as_written", label: "As the person wrote them" }]
      },
      {
        key: "source",
        type: "select",
        label: "Pronoun source",
        default: "discord",
        description: "PronounDB (pronoundb.org) lets people set pronouns once for many apps; using it sends it the IDs of the people on screen. Discord's pronouns are read from each author's profile, one every 1.5 s; heavy use can hit Discord's limits.",
        options: [
          { value: "discord", label: "Discord" },
          { value: "prefer_pdb", label: "PronounDB, then Discord" },
          { value: "prefer_discord", label: "Discord, then PronounDB" },
          { value: "pdb", label: "PronounDB" }
        ]
      },
      {
        key: "tone",
        type: "select",
        label: "Badge style",
        default: "muted",
        options: [{ value: "muted", label: "Quiet, as the time is" }, { value: "normal", label: "Plain" }, { value: "accent", label: "Accent" }]
      },
      { key: "self", type: "bool", label: "Show self", description: "Enable or disable showing pronouns for yourself", default: !0 },
      { key: "messages", type: "bool", label: "Show in messages", description: "Show pronouns beside names in chat", default: !0 },
      {
        key: "profile",
        type: "bool",
        label: "PronounDB on profile cards",
        description: "Yapfast already shows Discord's own pronouns on profile cards; this puts PronounDB's there too.",
        default: !0,
        when: { show: { setting: "source", not: "discord" } }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0];
  var front = first;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_alphabetic = (x) => /^\p{L}$/u.test(char(x));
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
  var log_warn = (x) => log(x, "warn");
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }
  function status_of(answer) {
    if (answer === "unsupported")
      return error("unsupported");
    if ("ok" in answer)
      return answer.ok.status;
    return error("denied" in answer ? answer.denied.reason : ("error" in answer) ? answer.error.message : "pending");
  }
  function body_text(answer) {
    let status = status_of(answer);
    if (answer === "unsupported" || !("ok" in answer))
      return status;
    let { bytes, body_base64 } = answer.ok;
    if (!body_base64 && bytes)
      return error("the answer was " + bytes + " bytes, more than one answer carries");
    let text = body_base64 ? from_utf8(base64_decode(body_base64)) : "";
    return typeof text === "string" ? [status, text] : error("invalid response text");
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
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
  function refresh_identity(person) {
    post("identity.refresh", { person });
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

  // packages/user-messages-pronouns/main.js
  var FRESH_MS = 1800000, IN_FLIGHT = 1, PACE_MS = 1500, READS_PER_WINDOW = 60, READ_WINDOW_MS = 600000, BATCH = 50, MOST_KEPT = 4000;
  function window_full(times, now) {
    while (is_some_and(front(times), (at) => saturating_sub(now, at) >= READ_WINDOW_MS))
      pop_front(times);
    return len(times) >= READS_PER_WINDOW;
  }
  function formatted(pronouns, format) {
    let one_line = collect(filter(map(split(pronouns, [`
`, "\r"]), trim), (part) => !is_empty(part))).join(" ");
    {
      let value1 = format;
      if (value1 === "lowercase")
        return one_line.toLowerCase();
      else if (value1 === "capitalized") {
        let out = "", start = !0;
        for (let item2 of items(chars(one_line))) {
          let c = item2;
          if (start && is_alphabetic(c))
            out = extended(out, c.toUpperCase()), start = !1;
          else
            out = append(out, c), start = equal(c, "/") || equal(c, " ") || equal(c, "-");
        }
        return out;
      } else
        return one_line;
    }
  }
  function pronoundb_words(codes, format) {
    try {
      let full = (code) => (() => {
        let value3 = code;
        if (value3 === "he")
          return ["He/Him", "He/Him"];
        else if (value3 === "it")
          return ["It/Its", "It/Its"];
        else if (value3 === "she")
          return ["She/Her", "She/Her"];
        else if (value3 === "they")
          return ["They/Them", "They/Them"];
        else if (value3 === "any")
          return ["Any pronouns", "Any pronouns"];
        else if (value3 === "other")
          return ["Other pronouns", "Other pronouns"];
        else if (value3 === "ask")
          return ["Ask me", "Ask me my pronouns"];
        else if (value3 === "avoid")
          return ["Use my name", "Avoid pronouns, use my name"];
        else
          return;
      })(), codes4 = collect(filter(map(iter(codes), as_str), (code) => full(code) != null));
      {
        let value5 = codes4;
        if (value5.length === 0)
          return;
        else if (value5.length === 1) {
          let one = value5[0];
          {
            let value6 = requireValue(full(one)), short = value6[0], sentence = value6[1], special = (() => {
              let value7 = one;
              if (value7 === "any" || value7 === "other" || value7 === "ask" || value7 === "avoid")
                return !0;
              else
                return !1;
            })(), short8;
            if (special || !equal(format, "lowercase"))
              short8 = short;
            else
              short8 = short.toLowerCase();
            return [short8, sentence];
          }
        } else {
          let many = value5;
          {
            let joined = collect(map(iter(many), (code) => formatted(code, "capitalized"))).join("/"), shown9;
            if (equal(format, "lowercase"))
              shown9 = joined.toLowerCase();
            else
              shown9 = clone(joined);
            return [shown9, joined];
          }
        }
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function read_pronoundb(body, asked) {
    let answer = json(body) ?? null;
    return dictionary(map(iter(asked), (id) => {
      let codes = collect(map(iter(as_array(answer[as_str(id)]?.sets?.en)).filter_map(as_str), to_owned));
      return [clone(id), codes];
    }));
  }
  function choose(source, discord, pronoundb) {
    let discord10 = map(filter(discord, (text) => !is_empty(text.trim())), (text) => [text, !1]), pronoundb11 = map(pronoundb, (text) => [text, !0]);
    {
      let value12 = source;
      if (value12 === "pdb")
        return pronoundb11;
      else if (value12 === "prefer_pdb")
        return pronoundb11 ?? discord10;
      else if (value12 === "prefer_discord")
        return discord10 ?? pronoundb11;
      else
        return discord10;
    }
  }
  function bare(id) {
    return discord_id(id) ?? id;
  }
  function page() {
    let form = (keys) => row([settings_form(keys)]), rows = group("Pronouns", [form(["format", "source", "tone"])]);
    rows = extended(rows, group("Where they show", [form(["self", "messages", "profile"])])), set_slot("settings.page", tree(rows));
  }

  class Pronouns {
    host = new Host;
    discord = Object.create(null);
    pronoundb = Object.create(null);
    bots = [];
    queue = [];
    reading = [];
    read_times = [];
    pump_waiting = !1;
    capped_logged = !1;
    asked = [];
    pdb_queue = [];
    pdb_asked = [];
    pdb_waiting = !1;
    pdb_batch = [];
    cards = [];
    clock = 0;
    $fresh(at) {
      return equal(this.clock, 0) || saturating_sub(this.clock, at) < FRESH_MS;
    }
    $tick_clock() {
      let now = now_ms();
      if (now > 0)
        this.clock = now;
      return this.clock;
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    static uses_discord(source) {
      return !equal(source, "pdb");
    }
    static uses_pronoundb(source) {
      return !equal(source, "discord");
    }
    $discord_for(server, person) {
      let key = [server, person];
      {
        let value14 = get(this.discord, key);
        if (value14 != null && (() => {
          let at = value14[0], pronouns = value14[1];
          return this.$fresh(at);
        })()) {
          let at = value14[0], pronouns = value14[1];
          return clone(pronouns);
        } else if (value14 != null)
          remove(this.asked, key);
        else if (value14 == null)
          ;
      }
      if (insert(this.asked, clone(key)))
        push_back(this.queue, key), this.$pump();
      return and_then(get(this.discord, [server, person]), (arg15) => {
        let pronouns = arg15[1];
        return clone(pronouns);
      });
    }
    $pronoundb_for(person) {
      {
        let value16 = get(this.pronoundb, person);
        if (value16 != null && (() => {
          let at = value16[0], codes = value16[1];
          return this.$fresh(at);
        })()) {
          let at = value16[0], codes = value16[1];
          return clone(codes);
        } else if (value16 != null)
          remove(this.pdb_asked, person);
        else if (value16 == null)
          ;
      }
      if (is_snowflake(person) && insert(this.pdb_asked, person)) {
        if (push_back(this.pdb_queue, person), !this.pdb_waiting)
          this.pdb_waiting = !0, post("timers.after", { interval_ms: 300, tag: "pronoundb" });
      }
      return map(get(this.pronoundb, person), (arg17) => {
        let codes = arg17[1];
        return clone(codes);
      });
    }
    $pump() {
      if (this.pump_waiting || len(this.reading) >= IN_FLIGHT)
        return;
      let now = this.clock;
      if (window_full(this.read_times, now)) {
        if (!this.capped_logged)
          this.capped_logged = !0, log_warn(`Discord pronouns: ${READS_PER_WINDOW} profile reads in 10 minutes; the rest wait`);
        let wait = Math.max(map(front(this.read_times), (at) => saturating_sub(at + READ_WINDOW_MS, now)) ?? 0, PACE_MS);
        this.pump_waiting = !0, post("timers.after", { interval_ms: wait, tag: "pump" });
        return;
      }
      this.capped_logged = !1;
      let value18 = pop_front(this.queue);
      if (value18 == null)
        return;
      let server = value18[0], person = value18[1];
      push_back(this.read_times, now), insert(this.reading, [clone(server), clone(person)]), this.pump_waiting = !0, post("timers.after", { interval_ms: PACE_MS, tag: "pump" });
      let payload19;
      if (is_empty(server))
        payload19 = { person };
      else
        payload19 = { person, server };
      this.$ask("people.profile", payload19, `profile:${server}:${person}`);
    }
    $send_pronoundb() {
      if (!is_empty(this.pdb_batch))
        return;
      let batch = collect(range(0, BATCH).map_while((arg20) => pop_front(this.pdb_queue)));
      if (is_empty(batch)) {
        this.pdb_waiting = !1;
        return;
      }
      let request = http_HttpRequest_get(`https://pronoundb.org/api/v2/lookup?platform=discord&ids=${batch.join(",")}`).$with_header("Accept", "application/json").$with_header("X-PronounDB-Source", "Yapfast-Ports/1.0 (UserMessagesPronouns)");
      this.pdb_batch = batch, this.$ask("http.fetch", request ?? null, "pronoundb");
    }
    $trim() {
      if (len(this.discord) > MOST_KEPT)
        this.discord = clear(this.discord), this.asked = clear(this.asked);
      if (len(this.pronoundb) > MOST_KEPT)
        this.pronoundb = clear(this.pronoundb), this.pdb_asked = clear(this.pdb_asked);
    }
    $reply(tag, answer) {
      {
        let rest = strip_prefix(tag, "profile:");
        if (rest != null) {
          let value22 = split_once(rest, ":");
          if (value22 == null)
            return;
          let server = value22[0], person = value22[1], key = [server, person];
          remove(this.reading, key);
          let pronouns23;
          {
            let value24 = answer;
            if (has(value24, "ok")) {
              let profile = value24.ok;
              pronouns23 = filter(map(as_str(profile?.pronouns), to_owned), (text) => !is_empty(text.trim()));
            } else
              pronouns23 = void 0;
          }
          {
            let value25, seen;
            if ((value25 = this.host.ask("people.get", { person }, "person"), value25 != null && has(value25, "ok")) && (seen = value25.ok, !0) && equal(as_bool(seen?.bot), !0))
              insert(this.bots, person);
          }
          let changed = !equal(map(get(this.discord, key), (arg26) => arg26[1]), pronouns23), now = this.$tick_clock();
          if (insert(this.discord, key, [now, pronouns23]), this.$trim(), changed)
            redecorate();
          return;
        }
      }
      if (equal(tag, "pronoundb")) {
        let batch = take(this.pdb_batch, (next) => this.pdb_batch = next), read27;
        {
          let value28 = body_text(answer);
          if (!failed(value28) && value28[0] === 200) {
            let body = value28[1];
            read27 = read_pronoundb(body, batch);
          } else if (!failed(value28)) {
            let status = value28[0];
            log_warn(`PronounDB answered ${status}`), read27 = collect(map(iter(batch), (id) => [clone(id), []]));
          } else if (failed(value28)) {
            let why = value28.failure;
            log_warn(`PronounDB: ${why}`), read27 = collect(map(iter(batch), (id) => [clone(id), []]));
          }
        }
        let now = this.$tick_clock(), any = !1;
        for (let item29 of items(read27)) {
          let id = item29[0], codes = item29[1];
          if (any |= !is_empty(codes), remove(this.cards, id) && !is_empty(codes))
            refresh_identity(id);
          insert(this.pronoundb, id, [now, codes]);
        }
        if (this.$trim(), any)
          redecorate();
        if (is_empty(this.pdb_queue))
          this.pdb_waiting = !1;
        else
          post("timers.after", { interval_ms: 2000, tag: "pronoundb" });
      }
    }
    $shown(server, person) {
      try {
        let source = this.host.string("source"), format = this.host.string("format"), discord30;
        if (Pronouns.uses_discord(source))
          discord30 = this.$discord_for(server, person);
        else
          discord30 = void 0;
        let pronoundb31;
        if (Pronouns.uses_pronoundb(source))
          pronoundb31 = this.$pronoundb_for(person);
        else
          pronoundb31 = void 0;
        let pdb_words = and_then(pronoundb31, (codes) => pronoundb_words(codes, format)), value33 = requireValue(choose(source, discord30, map(pdb_words, (arg32) => {
          let short = arg32[0];
          return as_str(short);
        }))), text = value33[0];
        if (value33[1]) {
          let sentence = map(pdb_words, (arg34) => {
            let sentence = arg34[1];
            return clone(sentence);
          }) ?? "";
          return [text, `Pronouns · PronounDB: ${sentence}`];
        } else
          return [formatted(text, format), "Pronouns"];
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(request) {
      try {
        if (!this.host.boolean("messages") || request.own && !this.host.boolean("self"))
          return;
        let person = bare(request.author);
        if (contains(this.bots, person))
          return;
        let server35;
        {
          let value36 = room_parts(request.room);
          if (value36 != null && (() => {
            let server = value36[0];
            return !equal(server, "@me");
          })()) {
            let server = value36[0];
            server35 = bare(server);
          } else
            server35 = "";
        }
        let value37 = requireValue(this.$shown(server35, person)), text = value37[0], tooltip = value37[1];
        return Decoration.author([
          AuthorBadge.new_(text, this.host.string("tone")).$tip(tooltip)
        ]).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $identity(request) {
      try {
        let source = this.host.string("source");
        if (!this.host.boolean("profile") || !Pronouns.uses_pronoundb(source) || request.own && !this.host.boolean("self"))
          return;
        let person = bare(request.person), codes38;
        {
          let value39 = this.$pronoundb_for(person);
          if (value39 != null)
            codes38 = value39;
          else if (value39 == null) {
            insert(this.cards, person);
            return;
          }
        }
        let format = this.host.string("format"), short = requireValue(pronoundb_words(codes38, format))[0];
        if (equal(source, "prefer_discord")) {
          let server = map(request.server, bare) ?? "";
          if (is_some_and(get(this.discord, [server, person]), (arg41) => arg41[1] != null))
            return;
        }
        return { pronouns: short };
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), page(), this.$tick_clock(), post("timers.every", { interval_ms: 60000, tag: "clock" });
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (redecorate(), iter(answers.settings).any((key) => equal(key, "source") || equal(key, "format") || equal(key, "profile") || equal(key, "self")))
          refresh_identity(void 0);
      }
      for (let item42 of items(answers.replies)) {
        let tag = item42[0], answer = item42[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      {
        let value43 = tag;
        if (value43 === "pronoundb")
          this.$send_pronoundb();
        else if (value43 === "pump")
          this.pump_waiting = !1, this.$tick_clock(), this.$pump();
        else if (value43 === "clock")
          this.$tick_clock();
      }
      return;
    }
  }
  var plugin = new Pronouns;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    identity(request) {
      return plugin.$identity(request);
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
