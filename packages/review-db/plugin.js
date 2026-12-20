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

  // packages/review-db/main.js
  var exports_main = {};
  __export(exports_main, {
    API: () => API,
    CARD_REVIEWS: () => CARD_REVIEWS,
    FRESH_MS: () => FRESH_MS,
    LINKS: () => LINKS,
    Look: () => Look,
    REVIEWS_PER_PAGE: () => REVIEWS_PER_PAGE,
    ReviewDb: () => ReviewDb,
    SHORT: () => SHORT,
    avatar_src: () => avatar_src,
    date: () => date,
    failure: () => failure,
    is_system: () => is_system,
    page: () => page,
    paginator: () => paginator,
    read_answer: () => read_answer,
    review_rows: () => review_rows,
    visible: () => visible
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/review-db/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.review-db",
    name: "ReviewDB",
    version: "1.0.1",
    description: "Review other users: see what people wrote about someone on ReviewDB, from a User Reviews card on their profile or View reviews in their menu, and a server's from its menu. A port of Vencord's ReviewDB (reading).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/review-db",
    source: "https://github.com/yapfast/plugins/tree/main/packages/review-db",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["startup", "menu", "event:profile_open"] },
    permissions: { capabilities: ["network", "people.read", "servers.read", "storage", "open.app"], network: ["manti.vendicated.dev"] },
    menus: [
      { target: "user", icon: "star", label: "View reviews", action: "reviews" },
      { target: "server", icon: "star", label: "View reviews", action: "server_reviews" },
      { target: "server_header", icon: "star", label: "View reviews", action: "server_reviews" }
    ],
    settings: [
      { key: "notices", type: "bool", label: "Show Warning", description: "Display warning to be respectful at the top of the reviews list", default: !0 },
      { key: "hide_timestamps", type: "bool", label: "Hide Timestamps", description: "Hide timestamps on reviews", default: !1 },
      { key: "hide_blocked", type: "bool", label: "Hide Blocked Users", description: "Hide reviews from blocked users", default: !0 },
      { key: "section", type: "bool", label: "User Reviews on profiles", description: "A card on each profile that opens, with its newest reviewers. Each profile that opens asks ReviewDB.", default: !0 },
      {
        key: "blocked",
        type: "string",
        label: "Reviewers to hide (old)",
        description: "Moved to the Reviewers to hide list on the plugin's page.",
        default: "",
        max_length: 2000,
        when: { show: [{ setting: "notices", is: !0 }, { setting: "notices", is: !1 }] }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b);
  var div_ceil = (a, b) => Math.ceil(a / b);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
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
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function spacer() {
    return { kind: "spacer" };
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
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function link_button(id, text31) {
    return button_kind(id, text31, "link");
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // kit/index.js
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
  function ids_in(text) {
    return collect(map(filter(map(split(text, (c) => equal(c, ",") || equal(c, ";") || is_whitespace(c)), trim), (id) => !is_empty(id)), to_owned));
  }

  // packages/review-db/main.js
  var API = "https://manti.vendicated.dev/api/reviewdb", REVIEWS_PER_PAGE = 50, CARD_REVIEWS = 4, SHORT = 200, LINKS = [
    ["support", "https://github.com/sponsors/mantikafasi"],
    ["website", "https://reviewdb.mantikafasi.dev"],
    ["server", "https://discord.gg/eWPBSbvznt"]
  ], FRESH_MS = 300000;
  function avatar_src(sender) {
    let photo = as_str(sender?.profilePhoto) ?? "", lower = photo.toLowerCase();
    if ((starts_with(lower, "https://cdn.discordapp.com/") || starts_with(lower, "https://media.discordapp.net/")) && len(photo) <= 2000)
      return `${split(photo, ["?", "#"]).next() ?? photo}?size=32`;
    let id = and_then(as_str(sender?.discordID), (id) => ok(parse(id))) ?? 0;
    return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
  }
  function is_system(review) {
    return equal(review?.type, 3);
  }
  function visible(answer, look, blocked) {
    let reviews = collect(filter(filter(iter(as_array(answer?.reviews)), (review) => look.show_warning || !(is_system(review) && equal(review?.id, 0))), (review) => !iter(blocked).any((id) => equal(as_str(review?.sender?.discordID), id)))), value1 = iter(reviews).partition((review) => is_system(review)), system = value1[0], normal = value1[1];
    return collect(iter(system).chain(normal));
  }
  function review_rows(review, look, expanded) {
    let sender = review?.sender, name = as_str(sender?.username) ?? "someone", when2;
    if (look.hide_timestamps || is_system(review))
      when2 = "";
    else
      when2 = map(as_i64(review?.timestamp), date) ?? 0;
    let marks = [];
    if (is_system(review))
      marks = append(marks, badge("System", "accent"));
    for (let item3 of items(iter(as_array(sender?.badges)).take(4))) {
      let badge2 = item3;
      {
        let badge5 = as_str(badge2?.name);
        if (badge5 != null)
          marks = append(marks, badge(badge5, "muted"));
      }
    }
    {
      let value6, score;
      if (!equal(review?.id, 0) && (value6 = as_i64(review?.score), value6 != null) && (score = value6, !0)) {
        if (!equal(score, 0)) {
          let tone7;
          if (score > 0)
            tone7 = "success";
          else
            tone7 = "danger";
          marks = append(marks, tip(toned(text(`**${score}**`), tone7), "Score"));
        }
      }
    }
    let comment = as_str(review?.comment) ?? "", header = list_row(avatar_src(sender), name, when2, !0, marks);
    header.width = 36;
    let under = (cell) => {
      let row2 = row([cell]);
      return row2.indent = 3, row2;
    }, rows = [row([header])];
    if (chars(comment).count() > SHORT && !expanded) {
      let cut = joinText(chars(comment).take(SHORT));
      rows = append(rows, under(text(`${cut}...`)));
      let id = as_i64(review?.id) ?? 0;
      rows = append(rows, under(link(`more.${id}`, "Read more")));
    } else
      rows = append(rows, under(text(comment)));
    return rows;
  }
  function date(seconds) {
    let z = div_euclid(seconds, 86400) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month8;
    if (mp < 10)
      month8 = mp + 3;
    else
      month8 = mp - 9;
    let year = yoe + era * 400 + Number(month8 <= 2);
    return `${month8}/${day}/${year}`;
  }
  function paginator(page9, total) {
    let pages = Math.max(div_ceil(total, REVIEWS_PER_PAGE), 1), first = Math.min(Math.max(saturating_sub(page9, 2), 1), Math.max(saturating_sub(pages, 4), 1)), last = Math.min(first + 4, pages), cells = [enabled(secondary("newer", "Back"), page9 > 1)];
    for (let item10 of items(range(first, last + 1))) {
      let number = item10, kind11;
      if (equal(number, page9))
        kind11 = "primary";
      else
        kind11 = "secondary";
      cells = append(cells, button_kind(`page.${number}`, to_string(number), kind11));
    }
    cells = append(cells, enabled(secondary("older", "Next"), page9 < pages));
    let row2 = row(cells);
    return row2.center = !0, row2;
  }
  function page(answer, name, page_number, look, blocked, expanded, server) {
    let total = integer(as_u64(answer?.reviewCount) ?? 0), title12;
    if (total > 0)
      title12 = `${name}'s Reviews (${total} Reviews)`;
    else
      title12 = `${name}'s Reviews`;
    let rows = [row([title(title12)])], reviews = visible(answer, look, blocked);
    for (let item13 of items(iter(reviews).enumerate())) {
      let index = item13[0], review = item13[1], id = as_i64(review?.id) ?? 0;
      if (index > 0)
        rows = append(rows, row([spacer()]));
      if (rows = extended(rows, review_rows(review, look, contains(expanded, id))), len(rows) > 220)
        break;
    }
    if (is_empty(reviews)) {
      let what14;
      if (server)
        what14 = "server";
      else
        what14 = "user";
      rows = append(rows, row([
        muted(`***Looks like nobody reviewed this ${what14} yet. You could be the first!***`)
      ]));
    }
    if (rows = append(rows, row([enabled(input("review", "You need to authorize to review users!", ""), !1)])), total > 0)
      rows = append(rows, paginator(page_number, total));
    return tree(rows);
  }
  function failure(message) {
    return {
      reviewCount: 0,
      hasNextPage: !1,
      reviews: [
        {
          id: 0,
          type: 3,
          comment: message,
          timestamp: 0,
          sender: {
            discordID: "1134864775000629298",
            username: "ReviewDB",
            profilePhoto: "https://cdn.discordapp.com/avatars/1134864775000629298/3f87ad315b32ee464d84f1270c8d1b37.png",
            badges: []
          }
        }
      ]
    };
  }
  function read_answer(answer) {
    let value15 = body_text(answer);
    if (!failed(value15) && value15[0] === 200) {
      let body = value15[1];
      return otherwise(json(body), (arg16) => failure("An Error occured while fetching reviews. Please try again later."));
    } else if (!failed(value15) && value15[0] === 429)
      return failure("You are sending requests too fast. Wait a few seconds and try again.");
    else
      return failure("An Error occured while fetching reviews. Please try again later.");
  }

  class ReviewDb {
    host = new Host;
    showing = void 0;
    server = !1;
    answer = void 0;
    expanded = [];
    waiting = Object.create(null);
    seen = Object.create(null);
    blocked_people = [];
    hidden = Picker.default_();
    static default_() {
      return Object.assign(new ReviewDb, {
        host: new Host,
        showing: void 0,
        server: !1,
        answer: void 0,
        expanded: [],
        waiting: Object.create(null),
        seen: Object.create(null),
        blocked_people: [],
        hidden: Picker.named("hidden").$labels(Object.assign(Labels.default_(), {
          list: "Reviewers to hide",
          add: "Hide a reviewer",
          empty_except: "Nobody yet: every reviewer's reviews show.",
          nobody: "Your friends, the people in the open conversation and the reviewers of the reviews you open show up here."
        })).$fixed(!1)
      });
    }
    $look() {
      return Object.assign(new Look, {
        show_warning: this.host.boolean("notices"),
        hide_timestamps: this.host.boolean("hide_timestamps")
      });
    }
    $blocked() {
      let blocked = collect(map(iter(this.hidden.people.people), (person) => clone(person.id)));
      if (this.host.boolean("hide_blocked"))
        blocked = extended(blocked, clone(iter(this.blocked_people)));
      return blocked;
    }
    $name_of(person) {
      let value17 = this.host.ask("people.get", { person }, "name");
      if (value17 != null && has(value17, "ok") && (() => {
        let found = value17.ok;
        return is_object(found);
      })()) {
        let found = value17.ok;
        return as_str(found?.username) ?? as_str(found?.name) ?? "Someone";
      } else
        return "Someone";
    }
    $open(person) {
      let value18 = map(discord_id(person), to_owned);
      if (value18 == null) {
        toast("ReviewDB only has reviews of Discord accounts");
        return;
      }
      let id = value18, name = this.$name_of(person);
      this.server = !1, this.expanded = clear(this.expanded), this.$fetch(id, name, 1);
    }
    $open_server(target) {
      let value19 = map(filter(otherwise(discord_id(target), () => rsplit(target, ":").next()), (id) => !is_empty(id)), to_owned);
      if (value19 == null)
        return;
      let id = value19, name20;
      {
        let value21 = this.host.ask("servers.list", {}, "servers");
        if (value21 != null && has(value21, "ok") && Array.isArray(value21.ok)) {
          let servers = value21.ok;
          name20 = and_then(find(iter(servers), (server) => equal(as_str(server?.id), as_str(id))), (server) => as_str(server?.name)) ?? "This server";
        } else
          name20 = "This server";
      }
      this.server = !0, this.expanded = clear(this.expanded), this.$fetch(id, name20, 1);
    }
    $fetch(id, name, page22) {
      let offset = (page22 - 1) * REVIEWS_PER_PAGE, url23;
      if (offset > 0)
        url23 = `${API}/users/${id}/reviews?offset=${offset}&limit=${REVIEWS_PER_PAGE}`;
      else
        url23 = `${API}/users/${id}/reviews?limit=${REVIEWS_PER_PAGE}`;
      dialog(tree([
        row([title(`${name}'s Reviews`)]),
        row([spinner("Loading reviews")])
      ])), this.showing = [id, name, page22], this.$ask("http.fetch", http_HttpRequest_get(url23), "reviews");
    }
    $draw_dialog() {
      let value24 = [this.showing, this.answer];
      if (!(value24[0] != null && value24[1] != null))
        return;
      let name = value24[0][1], page_number = value24[0][2], answer = value24[1], blocked = this.$blocked(), blocked25 = collect(map(iter(blocked), as_str));
      dialog(page(answer, name, page_number, this.$look(), blocked25, this.expanded, this.server));
    }
    $profile(person) {
      let value26 = map(discord_id(person), to_owned);
      if (value26 == null)
        return;
      let id = value26;
      if (!this.host.boolean("section")) {
        clear_slot_for("profile.section", person);
        return;
      }
      let now = now_ms();
      {
        let value27, at, answer;
        if ((value27 = clone(get(this.seen, id)), value27 != null) && (at = value27[0], !0) && (answer = value27[1], !0) && saturating_sub(now, at) < FRESH_MS) {
          this.$draw_card(person, answer);
          return;
        }
      }
      insert(this.waiting, clone(id), person);
      let url = `${API}/users/${id}/reviews?limit=${CARD_REVIEWS}`;
      this.$ask("http.fetch", http_HttpRequest_get(url), `section:${id}`);
    }
    $draw_card(person, answer) {
      let total = as_u64(answer?.reviewCount) ?? 0, opted_out = equal(answer?.hasOptedOut, !0), avatars = [];
      if (total > 0) {
        let reviews = collect(filter(iter(as_array(answer?.reviews)), (review) => !equal(review?.id, 0)).take(CARD_REVIEWS));
        for (let item28 of items(iter(reviews).enumerate())) {
          let index = item28[0], review = item28[1];
          if (equal(index, 3) && total > 4) {
            avatars = append(avatars, muted(`+${total - 3}`));
            break;
          }
          let sender = review?.sender, picture = image(avatar_src(sender), as_str(sender?.username) ?? "reviewer");
          picture.width = 24, picture.height = 24, picture.round = !0, avatars = append(avatars, picture);
        }
      }
      let under29;
      if (total > 0)
        under29 = "";
      else if (opted_out)
        under29 = "User opted out";
      else
        under29 = "No reviews yet";
      let card = list_row("", "User Reviews", under29, !1, avatars);
      if (!opted_out)
        card.id = "open";
      set_slot_for("profile.section", person, tree([row([card])]));
    }
    $draw_page() {
      let rows = [
        row([settings_form(["notices", "hide_timestamps", "hide_blocked", "section"])]),
        end_buttons([
          link_button("website", "ReviewDB website"),
          link_button("server", "ReviewDB support server"),
          button_kind("support", "Support ReviewDB development", "success")
        ]),
        row([
          muted("Authorize with ReviewDB, Notify about new reviews and Manage Blocked Users need ReviewDB's sign-in, which a Yapfast plugin can't do: reading only.")
        ])
      ];
      rows = extended(rows, this.hidden.$rows("Their reviews are left out, as Hide Blocked Users leaves out the people you blocked.")), set_slot("settings.page", tree(rows));
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      if (this.hidden.$answered(tag, answer)) {
        this.$draw_page();
        return;
      }
      if (equal(tag, "blocked")) {
        {
          let value31, people;
          if ((value31 = answer, has(value31, "ok") && Array.isArray(value31.ok)) && (people = value31.ok, !0))
            this.blocked_people = collect(map(iter(people).filter_map((person) => as_str(person?.id)).filter_map(discord_id), to_owned));
        }
        return;
      }
      {
        let id = strip_prefix(tag, "section:");
        if (id != null) {
          let value33 = remove(this.waiting, id);
          if (value33 == null)
            return;
          let person = value33;
          {
            let value34, body, value35, answer36;
            if ((value34 = body_text(answer), !failed(value34) && value34[0] === 200) && (body = value34[1], !0) && (value35 = json(body), !failed(value35)) && (answer36 = value35, !0))
              insert(this.seen, id, [now_ms(), clone(answer36)]), this.$draw_card(person, answer36);
          }
          return;
        }
      }
      if (equal(tag, "name")) {
        {
          let value37, found, value38, name, value39, shown;
          if ((value37 = answer, has(value37, "ok")) && (found = value37.ok, !0) && (value38 = filter(as_str(found?.username) ?? as_str(found?.name), (name) => !is_empty(name)), value38 != null) && (name = value38, !0) && (value39 = this.showing, value39 != null) && (shown = value39[1], !0) && !this.server)
            shown = name, this.$draw_dialog();
        }
        return;
      }
      if (!equal(tag, "reviews"))
        return;
      let answer40 = read_answer(answer);
      if (equal(answer40?.reviews[0]?.sender?.username, "ReviewDB") && equal(answer40?.reviewCount, 0))
        toast(as_str(answer40?.reviews[0]?.comment) ?? "");
      for (let item41 of items(iter(as_array(answer40?.reviews)))) {
        let sender = item41?.sender;
        {
          let value42, id;
          if ((value42 = filter(as_str(sender?.discordID), (id) => !equal(id, "1134864775000629298")), value42 != null) && (id = value42, !0))
            this.hidden.$seen(id, as_str(sender?.username) ?? "", avatar_src(sender));
        }
      }
      this.answer = answer40, this.$draw_dialog();
    }
    $activate(_ctx, _activation) {
      try {
        this.host.load(yapfast_plugin_default), migrate(this.host, "blocked", "hidden", (old) => {
          try {
            let people = collect(map(iter(ids_in(requireValue(as_str(old)))), (id) => ({
              id,
              name: `User ${id}`
            })));
            return !is_empty(people) ? (() => ({ allow: !1, people }))() : void 0;
          } catch (error) {
            return propagate(error);
          }
        }), this.hidden.$load(this.host), clear_slot("profile.section"), this.$ask("people.blocked", {}, "blocked"), this.$draw_page();
        return;
      } catch (error) {
        return propagate(error);
      }
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.seen = clear(this.seen), this.$draw_dialog();
      for (let item43 of items(answers.replies)) {
        let tag = item43[0], answer = item43[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile(opened.person);
      }
      return;
    }
    $input(_ctx, input) {
      let value45 = input;
      if (value45?.kind === "menu" && (() => {
        let { action, target } = value45;
        return equal(action, "reviews");
      })()) {
        let { action, target } = value45;
        this.$open(target);
      } else if (value45?.kind === "menu" && (() => {
        let { action, target } = value45;
        return equal(action, "server_reviews");
      })()) {
        let { action, target } = value45;
        this.$open_server(target);
      } else if (value45?.kind === "widget" && (() => {
        let { slot, id, subject } = value45;
        return equal(slot, "profile.section") && equal(id, "open");
      })()) {
        let { slot, id, subject } = value45;
        this.$open(subject);
      } else if (value45?.kind === "widget" && (() => {
        let { slot, id } = value45;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value45;
        {
          let value46 = clone(this.showing);
          if (value46 == null)
            return;
          let person = value46[0], name = value46[1], page47 = value46[2], pages = map_or(this.answer, 1, (answer) => Math.max(div_ceil(integer(as_u64(answer?.reviewCount) ?? 0), REVIEWS_PER_PAGE), 1));
          {
            let value48 = as_str(id);
            if (value48 === "older" && (() => page47 < pages)())
              this.$fetch(person, name, page47 + 1);
            else if (value48 === "newer" && (() => page47 > 1)())
              this.$fetch(person, name, page47 - 1);
            else {
              let other = value48, value49, number;
              if ((value49 = and_then(strip_prefix(other, "page."), (number) => ok(parse(number))), value49 != null) && (number = value49, !0)) {
                if (!equal(number, page47) && contains(range(1, pages + 1), number))
                  this.$fetch(person, name, number);
              } else {
                let value50, review;
                if ((value50 = and_then(strip_prefix(other, "more."), (review) => ok(parse(review))), value50 != null) && (review = value50, !0))
                  insert(this.expanded, review), this.$draw_dialog();
              }
            }
          }
        }
      } else if (value45?.kind === "widget" && (() => {
        let { slot, id, value } = value45;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value45;
        if (equal(id, "#opened"))
          this.hidden.$refresh(this.host), this.$draw_page();
        else {
          let value51, url;
          if ((value51 = find(iter(LINKS), (arg52) => {
            let link = arg52[0];
            return equal(link, id);
          }), value51 != null) && (url = value51[1], !0))
            this.host.ask("open.url", { url }, "open");
          else if (this.hidden.$input(this.host, id, value))
            this.seen = clear(this.seen), this.$draw_dialog(), this.$draw_page();
          else if (this.hidden.$take_redraw())
            this.$draw_page();
        }
      } else if (value45?.kind === "dismissed" && (() => {
        let slot = value45.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value45.slot;
        this.showing = void 0, this.answer = void 0;
      }
    }
  }

  class Look {
    show_warning = !1;
    hide_timestamps = !1;
  }
  var plugin = ReviewDb.default_();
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
