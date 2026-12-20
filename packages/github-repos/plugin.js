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

  // packages/github-repos/main.js
  var exports_main = {};
  __export(exports_main, {
    API: () => API,
    BUDGET: () => BUDGET,
    GithubRepos: () => GithubRepos,
    Kept: () => Kept,
    Lookup: () => Lookup,
    Repo: () => Repo,
    Shown: () => Shown,
    arrange: () => arrange,
    card: () => card2,
    group_rows: () => group_rows,
    nodes: () => nodes,
    rate_words: () => rate_words,
    repo_row: () => repo_row,
    valid_login: () => valid_login
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/github-repos/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.github-repos",
    name: "GitHub Repos",
    version: "1.0.1",
    description: "Displays a user's public GitHub repositories in their profile: a GitHub Repositories card that opens them, the list on the full profile with their organisations' as tabs, and the same from their menu. A port of Equicord's GitHubRepos.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/github-repos",
    source: "https://github.com/yapfast/plugins/tree/main/packages/github-repos",
    script: "plugin.js",
    limits: { memory_pages: 128, storage_bytes: 2097152 },
    activation: { on: ["startup", "menu", "event:profile_open"] },
    permissions: {
      capabilities: ["people.read", "network", "storage", "open.app"],
      network: ["api.github.com"]
    },
    menus: [
      { target: "user", icon: "folder", label: "GitHub repositories", action: "repos" },
      { target: "user_profile", icon: "folder", label: "GitHub repositories", action: "repos" }
    ],
    settings: [
      { key: "show_stars", type: "bool", label: "Show stars", description: "Show repository stars", default: !0 },
      { key: "show_language", type: "bool", label: "Show language", description: "Show repository language", default: !0 },
      { key: "section", type: "bool", label: "GitHub Repositories on profiles", default: !0 },
      {
        key: "when",
        type: "select",
        label: "Load their repositories",
        description: "When the full profile opens (a card waits for a press), whenever any profile opens, or only when you press the button. Each lookup is 3 requests to GitHub, which allows 60 an hour from one address.",
        default: "full",
        options: [{ value: "full", label: "On the full profile" }, { value: "always", label: "On any profile" }, { value: "button", label: "Only on the button" }],
        when: { show: { setting: "section", is: !0 } }
      },
      {
        key: "sort",
        type: "select",
        label: "Order",
        default: "stars",
        options: [{ value: "stars", label: "Most stars first" }, { value: "pushed", label: "Most recently pushed first" }, { value: "forks", label: "Most forks first" }, { value: "name", label: "By name" }]
      },
      { key: "count", type: "integer", label: "Repositories shown per account", default: 30, min: 1, max: 100 },
      { key: "hide_forks", type: "bool", label: "Leave out forks", default: !1 },
      { key: "orgs", type: "bool", label: "Their organisations' repositories as tabs", description: "One more GitHub lookup for each organisation.", default: !0 },
      {
        key: "org_sort",
        type: "select",
        label: "Organisations' order",
        default: "count",
        options: [{ value: "count", label: "Most repositories first" }, { value: "alpha", label: "By name" }],
        when: { show: { setting: "orgs", is: !0 } }
      },
      { key: "show_forks", type: "bool", label: "Show forks", default: !1 },
      { key: "show_description", type: "bool", label: "Show description", default: !0 },
      { key: "show_updated", type: "bool", label: "Show when it was last pushed", default: !1 },
      { key: "cache_minutes", type: "integer", label: "Keep each account's list for (minutes)", description: "GitHub allows 60 unsigned lookups an hour; a kept list costs none.", default: 30, min: 0, max: 1440 }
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
  var contains_key = has;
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
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_from_slice = (x) => json(from_utf8(x));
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
  var rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  var call_send = call, call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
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
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var header = (x, key) => x.headers?.find(([k]) => eq_ignore_ascii_case(k, key))?.[1];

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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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

  // packages/github-repos/main.js
  var API = "https://api.github.com", BUDGET = 236;
  function arrange(repos, shown) {
    if (shown.hide_forks)
      retain(repos, (repo) => !repo.fork);
    {
      let value1 = as_str(shown.sort);
      if (value1 === "name")
        sort_by_key(repos, (repo) => repo.name.toLowerCase());
      else if (value1 === "pushed")
        sort_by(repos, (a, b) => cmp(b.pushed_at, a.pushed_at));
      else if (value1 === "forks")
        sort_by(repos, (a, b) => cmp(b.forks_count, a.forks_count) || cmp(b.stargazers_count, a.stargazers_count));
      else
        sort_by(repos, (a, b) => cmp(b.stargazers_count, a.stargazers_count) || cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    }
    return truncate(repos, Math.max(shown.count, 1)), repos;
  }
  function repo_row(repo, shown, id) {
    let marks = [];
    {
      let value2, language;
      if (shown.language && (value2 = repo.language, value2 != null) && (language = value2, !0))
        marks = append(marks, badge(language, "muted"));
    }
    if (shown.stars)
      marks = append(marks, tip(badge(`⭐ ${repo.stargazers_count}`, "muted"), "Stars"));
    if (shown.forks)
      marks = append(marks, tip(badge(`⑂ ${repo.forks_count}`, "muted"), "Forks"));
    if (repo.fork)
      marks = append(marks, badge("fork", "muted"));
    if (repo.archived)
      marks = append(marks, badge("archived", "warning"));
    let under = [];
    {
      let value3, description;
      if (shown.description && (value3 = filter(map(repo.description, trim), (text) => !is_empty(text)), value3 != null) && (description = value3, !0))
        under = append(under, clip(description, 300));
    }
    {
      let value4, pushed;
      if (shown.updated && (value4 = and_then(repo.pushed_at, (at) => get(at, range(0, 10))), value4 != null) && (pushed = value4, !0))
        under = append(under, `Pushed ${pushed}`);
    }
    let row2 = list_row("", repo.name, under.join(" · "), !1, marks);
    if (starts_with(repo.html_url, "https://github.com/"))
      row2.id = id, row2.tooltip = clip(repo.html_url, 256);
    return row([row2]);
  }
  function nodes(value) {
    let value5 = value;
    if (object(value5)) {
      let map2 = value5;
      {
        let own = Number(contains_key(map2, "kind") || contains_key(map2, "cells")), items = map_or(and_then(get(map2, "items"), as_array), 0, len), table = map_or(and_then(get(map2, "table"), as_array), 0, (rows) => map(iter(rows), (row) => map_or(as_array(row), 0, len)).sum()), tabs = map_or(and_then(get(map2, "tabs"), as_array), 0, len);
        return own + items + table + tabs + map(iter(["cells", "rows", "tabs"]).filter_map((key) => get(map2, key)), nodes).sum();
      }
    } else if (Array.isArray(value5))
      return map(iter(value5), nodes).sum();
    else
      return 0;
  }
  function group_rows(repos, shown, room, urls) {
    let rows = [], used = 0;
    for (let item6 of items(iter(repos).enumerate())) {
      let index = item6[0], repo = item6[1], row2 = repo_row(repo, shown, `repo.${len(urls)}`), cost = nodes(row2);
      if (used + cost + 2 > room) {
        rows = append(rows, row([muted(`${len(repos) - index} more not shown here.`)]));
        break;
      }
      used += cost, urls = append(urls, clone(repo.html_url)), rows = append(rows, row2);
    }
    if (is_empty(repos))
      rows = append(rows, row([muted("No public repositories.")]));
    return rows;
  }
  function card2(repos) {
    let marks = [];
    {
      let repos8 = repos;
      if (repos8 != null)
        for (let item9 of items(iter(repos8).take(4).enumerate())) {
          let index = item9[0], repo = item9[1];
          if (equal(index, 3) && len(repos8) > 4) {
            marks = append(marks, muted(`+${len(repos8) - 4}`));
            break;
          }
          marks = append(marks, badge(repo.language ?? "GitHub", "muted"));
        }
    }
    let row = list_row("", "GitHub Repositories", "", !1, marks);
    return row.id = "show", tree([card([row])]);
  }
  function rate_words(response, offset_minutes) {
    try {
      let remaining = requireValue(ok(parse(requireValue(header(response, "x-ratelimit-remaining")).trim()))), limit = and_then(header(response, "x-ratelimit-limit"), (limit) => ok(parse(limit.trim()))) ?? 60, reset = and_then(header(response, "x-ratelimit-reset"), (reset) => ok(parse(reset.trim()))) ?? 0, local = rem_euclid(reset + offset_minutes * 60, 86400), at = `${format(Math.trunc(local / 3600), "02")}:${format(Math.trunc(local % 3600 / 60), "02")}`;
      return (() => {
        if (equal(remaining, 0))
          return `GitHub's limit of ${limit} unsigned lookups an hour is used up; it starts again at ${at}.`;
        else
          return `${remaining} of GitHub's ${limit} unsigned lookups an hour left (they start again at ${at}).`;
      })();
    } catch (error) {
      return propagate(error);
    }
  }
  function valid_login(login) {
    return !is_empty(login) && len(login) <= 39 && bytes(login).all((byte) => is_ascii_alphanumeric(byte) || equal(byte, 45));
  }

  class Repo {
    name = "";
    html_url = "";
    description = void 0;
    stargazers_count = 0;
    forks_count = 0;
    language = void 0;
    fork = !1;
    archived = !1;
    pushed_at = void 0;
  }

  class Shown {
    sort = "";
    count = 0;
    hide_forks = !1;
    stars = !1;
    language = !1;
    forks = !1;
    description = !1;
    updated = !1;
  }

  class Kept {
    at = 0;
    avatar = "";
    public_repos = 0;
    repos = [];
    orgs = [];
  }

  class Lookup {
    person = "";
    name = "";
    in_dialog = !1;
    auto = !1;
    fresh = !1;
    login = void 0;
    problem = void 0;
    avatar = "";
    public_repos = 0;
    repos = void 0;
    orgs = void 0;
    org_repos = Object.create(null);
    waiting = 0;
    card = !1;
  }

  class GithubRepos {
    host = new Host;
    started = !1;
    lookup = void 0;
    kept = Object.create(null);
    urls = Object.create(null);
    org_alpha = void 0;
    rate = void 0;
    rate_out = !1;
    offset_minutes = 0;
    $shown() {
      return Object.assign(new Shown, {
        sort: this.host.string("sort"),
        count: integer(clamp(this.host.integer("count"), 1, 100)),
        hide_forks: this.host.boolean("hide_forks"),
        stars: this.host.boolean("show_stars"),
        language: this.host.boolean("show_language"),
        forks: this.host.boolean("show_forks"),
        description: this.host.boolean("show_description"),
        updated: this.host.boolean("show_updated")
      });
    }
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default);
      {
        let value10, locale;
        if ((value10 = this.host.ask("app.locale", {}, "locale"), value10 != null && has(value10, "ok")) && (locale = value10.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.$draw_idle(), this.$draw_page();
    }
    $draw_idle() {
      if (!this.host.boolean("section") || !equal(this.host.string("when"), "button")) {
        clear_slot("profile.section");
        return;
      }
      set_slot("profile.section", card2(void 0));
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Where", [form(["section", "when"])]);
      rows = extended(rows, group("Which repositories", [form(["sort", "count", "hide_forks", "orgs", "org_sort"])])), rows = extended(rows, group("What each shows", [
        form(["show_stars", "show_language", "show_forks", "show_description", "show_updated"])
      ]));
      let limit = [form(["cache_minutes"])];
      {
        let value11, rate;
        if ((value11 = this.rate, value11 != null) && (rate = value11, !0))
          limit = append(limit, row([muted(rate)]));
      }
      rows = extended(rows, group("GitHub's limit", limit)), set_slot("settings.page", tree(rows));
    }
    $profile_opened(person, large) {
      if (!this.host.boolean("section")) {
        clear_slot_for("profile.section", person);
        return;
      }
      {
        let value12 = as_str(this.host.string("when"));
        if (value12 === "always")
          this.$look_up(person, !1, !1, !0, !large);
        else if (value12 === "full" && (() => large)())
          this.$look_up(person, !1, !1, !0, !1);
        else if (value12 === "full")
          set_slot_for("profile.section", person, card2(void 0));
      }
    }
    $show(person, in_dialog, fresh) {
      this.$look_up(person, in_dialog, fresh, !1, !1);
    }
    $look_up(person, in_dialog, fresh, auto, as_card) {
      let name13;
      {
        let value14 = this.host.ask("people.get", { person }, "name");
        if (value14 != null && has(value14, "ok")) {
          let found = value14.ok;
          name13 = as_str(found?.display_name) ?? as_str(found?.name) ?? "them";
        } else
          name13 = "them";
      }
      this.lookup = Object.assign(new Lookup, {
        person,
        name: name13,
        in_dialog,
        auto,
        fresh,
        card: as_card
      }), this.$draw();
      let wanted = person;
      {
        let answer = this.host.ask("people.profile", { person }, `profile:${wanted}`);
        if (answer != null)
          this.$reply(`profile:${wanted}`, answer);
      }
    }
    $fetch(url, tag) {
      {
        let value16, lookup;
        if ((value16 = this.lookup, value16 != null) && (lookup = value16, !0))
          lookup.waiting += 1;
      }
      let request = http_HttpRequest_get(url).$with_header("Accept", "application/vnd.github+json").$with_header("X-GitHub-Api-Version", "2022-11-28");
      {
        let answer = this.host.ask("http.fetch", request, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $json_of(answer) {
      try {
        let value18;
        {
          let value19 = answer;
          if (has(value19, "ok"))
            value18 = value19.ok;
          else if (has(value19, "error")) {
            let message = value19.error?.message ?? value19.denied?.reason;
            return error(message);
          } else if (has(value19, "denied")) {
            let reason = value19.error?.message ?? value19.denied?.reason;
            return error(reason);
          } else if (value19 === "unsupported")
            return error("this Yapfast can't make the request");
          else
            return error("Yapfast gave an answer this plugin didn't expect");
        }
        let response = requireValue(map_err(value18, (error) => `the answer made no sense: ${error}`));
        {
          let words = rate_words(response, this.offset_minutes);
          if (words != null)
            this.rate = words, this.rate_out = is_some_and(header(response, "x-ratelimit-remaining"), (left) => equal(left.trim(), "0"));
        }
        let body = requireValue(map_err(http_body(response), (error) => to_string(error)));
        {
          let value21 = response.status;
          if (value21 === 200)
            return map_err(json_from_slice(body), (error) => `GitHub's answer made no sense: ${error}`);
          else if (value21 === 404)
            return error("GitHub has no such account.");
          else if ((value21 === 403 || value21 === 429) && (() => is_some_and(header(response, "x-ratelimit-remaining"), (left) => equal(left.trim(), "0")))())
            return error(otherwise(clone(this.rate), () => "GitHub's hourly limit is used up."));
          else
            return error(`GitHub answered with error ${value21}.`);
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $reply(tag, answer) {
      let value22 = split_once(tag, ":");
      if (value22 == null)
        return;
      let kind = value22[0], rest = value22[1], value23 = this.lookup;
      if (value23 == null)
        return;
      let lookup = value23;
      {
        let value24 = kind;
        if (value24 === "profile") {
          if (!equal(rest, lookup.person))
            return;
          let login25;
          {
            let value26 = answer;
            if (has(value26, "ok")) {
              let profile = value26.ok;
              {
                let connection = find(iter(as_array(profile?.connections)), (connection) => is_some_and(as_str(connection?.kind), (kind27) => eq_ignore_ascii_case(kind27, "github")));
                {
                  let value28 = and_then(connection, (connection29) => as_str(connection29?.name));
                  if (value28 != null && (() => valid_login(value28))())
                    login25 = value28;
                  else if (value28 != null)
                    login25 = error("The GitHub account on this profile has a name GitHub wouldn't give.");
                  else if (value28 == null)
                    login25 = error(`${lookup.name} hasn't linked a GitHub account on their profile.`);
                }
              }
            } else if (value26 === "unsupported")
              login25 = error("This Yapfast can't read profiles yet (people.profile).");
            else if (has(value26, "error")) {
              let message = value26.error?.message ?? value26.denied?.reason;
              login25 = error(`Their profile couldn't be read: ${message}`);
            } else if (has(value26, "denied")) {
              let reason = value26.error?.message ?? value26.denied?.reason;
              login25 = error(reason);
            } else
              login25 = error("Yapfast gave an answer this plugin didn't expect.");
          }
          {
            let value30 = login25;
            if (!failed(value30)) {
              let login31 = value30;
              this.$load(login31);
            } else if (failed(value30)) {
              let problem = value30.failure;
              {
                let lookup33 = this.lookup;
                if (lookup33 != null)
                  lookup33.problem = problem;
              }
              this.$draw();
            }
          }
        } else if (value24 === "user" || value24 === "repos" || value24 === "orgs" || value24 === "org") {
          let value35 = (() => {
            let value34 = split_once(rest, ":");
            if (value34 != null) {
              let login = value34[0], org = value34[1];
              return [login, org];
            } else if (value34 == null)
              return [rest, void 0];
          })(), login = value35[0], org = value35[1];
          if (!equal(lookup.login, as_str(login)))
            return;
          let parsed = this.$json_of(answer), follow = [];
          {
            let value36 = this.lookup;
            if (value36 == null)
              return;
            let lookup37 = value36;
            lookup37.waiting = saturating_sub(lookup37.waiting, 1);
            {
              let value38 = [kind, parsed];
              if (value38[0] === "user" && !failed(value38[1])) {
                let user = value38[1];
                lookup37.avatar = filter(as_str(user?.avatar_url), (url) => starts_with(url, "https://avatars.githubusercontent.com/")) ?? "", lookup37.public_repos = as_u64(user?.public_repos) ?? 0;
              } else if (value38[0] === "repos" && !failed(value38[1])) {
                let repos = value38[1];
                lookup37.repos = map_err(repos, (error) => `GitHub's list made no sense: ${error}`);
              } else if (value38[0] === "repos" && failed(value38[1])) {
                let why = value38[1].failure;
                lookup37.repos = error(why);
              } else if (value38[0] === "orgs" && !failed(value38[1])) {
                let orgs = value38[1];
                {
                  let names = collect(map(filter(iter(as_array(orgs)).filter_map((org40) => as_str(org40?.login)), (org39) => valid_login(org39)).take(7), to_owned));
                  follow = clone(names), lookup37.orgs = names;
                }
              } else if (value38[0] === "orgs" && failed(value38[1]))
                lookup37.orgs = [];
              else if (value38[0] === "org" && !failed(value38[1])) {
                let repos = value38[1], value41, org42, repos43;
                if ((value41 = [org, repos], value41[0] != null && !failed(value41[1])) && (org42 = value41[0], !0) && (repos43 = value41[1], !0))
                  insert(lookup37.org_repos, org42, repos43);
              }
            }
          }
          for (let item44 of items(follow)) {
            let org45 = item44;
            this.$fetch(`${API}/orgs/${org45}/repos?per_page=100&type=public`, `org:${login}:${org45}`);
          }
          if (is_some_and(this.lookup, (lookup46) => equal(lookup46.waiting, 0)))
            this.$keep();
          this.$draw();
        }
      }
    }
    $load(login) {
      let minutes = integer(Math.max(this.host.integer("cache_minutes"), 0)), now = now_ms(), kept = otherwise(clone(get(this.kept, login)), () => this.host.get(`gh:${login.toLowerCase()}`)), value47 = this.lookup;
      if (value47 == null)
        return;
      let lookup = value47;
      lookup.login = clone(login);
      {
        let value48, kept50;
        if (!lookup.fresh && (value48 = filter(kept, (kept49) => saturating_sub(now, kept49.at) < minutes * 60000), value48 != null) && (kept50 = value48, !0)) {
          lookup.avatar = kept50.avatar, lookup.public_repos = kept50.public_repos, lookup.repos = kept50.repos, lookup.orgs = collect(map(iter(kept50.orgs), (arg51) => {
            let org = arg51[0];
            return clone(org);
          })), lookup.org_repos = collect(iter(kept50.orgs)), this.$draw();
          return;
        }
      }
      if (this.$fetch(`${API}/users/${login}`, `user:${login}`), this.$fetch(`${API}/users/${login}/repos?per_page=100&type=owner&sort=pushed`, `repos:${login}`), this.host.boolean("orgs"))
        this.$fetch(`${API}/users/${login}/orgs`, `orgs:${login}`);
      else {
        let lookup53 = this.lookup;
        if (lookup53 != null)
          lookup53.orgs = [];
      }
      this.$draw();
    }
    $keep() {
      let value54 = this.lookup;
      if (value54 == null)
        return;
      let lookup = value54, value55 = [lookup.login, lookup.repos];
      if (!(value55[0] != null && value55[1] != null && !failed(value55[1])))
        return;
      let login = value55[0], repos = value55[1], kept = Object.assign(new Kept, {
        at: now_ms(),
        avatar: clone(lookup.avatar),
        public_repos: lookup.public_repos,
        repos: clone(repos),
        orgs: collect(map(iter(lookup.org_repos), (arg56) => {
          let org = arg56[0], repos57 = arg56[1];
          return [clone(org), clone(repos57)];
        }))
      }), key = `gh:${login.toLowerCase()}`;
      this.host.put(key, kept), insert(this.kept, clone(login), kept);
      let order = this.host.get("order") ?? [];
      retain(order, (old) => !equal(old, key)), order = append(order, key);
      while (len(order) > 20) {
        let old = remove(order, 0);
        this.host.remove(old);
      }
      this.host.put("order", order);
    }
    $draw() {
      let value58 = this.lookup;
      if (value58 == null)
        return;
      let lookup = value58, shown = this.$shown(), urls = [];
      if (lookup.card && !lookup.in_dialog) {
        {
          let value59, repos;
          if ((value59 = lookup.repos, value59 != null && !failed(value59)) && (repos = value59, !0) && !is_empty(repos) && this.host.boolean("section"))
            set_slot_for("profile.section", lookup.person, card2(arrange(clone(repos), shown)));
        }
        return;
      }
      let owner = otherwise(clone(lookup.login), () => clone(lookup.name)), rows = [];
      if (lookup.in_dialog)
        rows = append(rows, row([title(`${owner}'s GitHub Repositories`)]));
      {
        let value60, problem;
        if ((value60 = lookup.problem, value60 != null) && (problem = value60, !0))
          rows = append(rows, row([
            (() => {
              if (lookup.in_dialog)
                return empty_state("link", problem, "");
              else
                return muted(problem);
            })()
          ]));
        else {
          let value61 = lookup.repos;
          if (value61 == null)
            rows = append(rows, row([spinner("Loading repositories...")]));
          else if (value61 != null && failed(value61)) {
            let why = value61.failure;
            rows = append(rows, row([muted(`Error: ${why}`)]));
          } else if (value61 != null && !failed(value61)) {
            let repos = value61;
            {
              let groups = [[clone(lookup.login) ?? "", arrange(clone(repos), shown)]], orgs = collect(map(filter(iter(lookup.org_repos), (arg64) => {
                let repos65 = arg64[1];
                return !is_empty(repos65);
              }), (arg62) => {
                let org = arg62[0], repos63 = arg62[1];
                return [clone(org), arrange(clone(repos63), shown)];
              })), alpha = otherwise(this.org_alpha, () => equal(this.host.string("org_sort"), "alpha"));
              if (alpha)
                sort_by_key(orgs, (arg66) => arg66[0].toLowerCase());
              else
                sort_by_key(orgs, (arg67) => {
                  let repos68 = arg67[1];
                  return -len(repos68);
                });
              if (groups = extended(groups, orgs), truncate(groups, 8), len(groups) > 2) {
                let value69 = (() => {
                  if (alpha)
                    return ["A-Z", "Sorted A-Z. Click to sort by repo count"];
                  else
                    return ["Most repos", "Sorted by repo count. Click to sort A-Z"];
                })(), words = value69[0], tip2 = value69[1];
                rows = append(rows, row([at_end(tip(small(ghost("sort", words)), tip2))]));
              }
              if (equal(len(groups), 1))
                rows = extended(rows, group_rows(groups[0][1], shown, BUDGET, urls));
              else {
                let room = BUDGET / len(groups), tabs = collect(map(iter(groups), (arg70) => {
                  let label = arg70[0], repos71 = arg70[1];
                  return {
                    label: clip(`${label} ${len(repos71)}`, 64),
                    rows: group_rows(repos71, shown, room, urls)
                  };
                }));
                rows = append(rows, row([{ kind: "tabs", id: "groups", tabs }]));
              }
              if (lookup.waiting > 0)
                rows = append(rows, row([spinner("Loading organisations")]));
            }
          }
        }
      }
      {
        let value72, rate;
        if (this.rate_out && (value72 = this.rate, value72 != null) && (rate = value72, !0))
          rows = append(rows, row([muted(rate)]));
      }
      let refresh = () => {
        let value73 = this.rate;
        if (value73 != null) {
          let rate = value73;
          return tip(small(secondary("refresh", "Refresh")), rate);
        } else if (value73 == null)
          return small(secondary("refresh", "Refresh"));
      };
      if (lookup.in_dialog) {
        let buttons = [refresh()];
        if (lookup.login != null)
          buttons = append(buttons, at_end(link_button("github", "View on GitHub")));
        buttons = append(buttons, at_end(secondary("close", "Close"))), rows = append(rows, row(buttons));
      } else
        rows = append(rows, end_buttons([refresh()]));
      this.urls = urls;
      let tree2 = tree(rows);
      if (lookup.in_dialog)
        dialog_about(lookup.person, tree2);
      else if (this.host.boolean("section"))
        if (lookup.auto && lookup.login == null) {
          if (lookup.problem != null)
            clear_slot_for("profile.section", lookup.person);
        } else
          set_slot_for("profile.section", lookup.person, tree2);
    }
    $open_url(url) {
      let value74, reason;
      if ((value74 = call_send("open.url", { url }), !failed(value74) && (has(value74, "denied") || has(value74, "error"))) && (reason = value74.error?.message ?? value74.denied?.reason, !0))
        toast(`Couldn't open the link: ${reason}`);
    }
    $pressed(id) {
      {
        let value75, index;
        if ((value75 = and_then(strip_prefix(id, "repo."), (index) => ok(parse(index))), value75 != null) && (index = value75, !0)) {
          let url = clone(get(this.urls, index));
          {
            let url77 = url;
            if (url77 != null)
              this.$open_url(url77);
          }
          return !0;
        }
      }
      {
        let value78 = id;
        if (value78 === "sort") {
          let alpha = otherwise(this.org_alpha, () => equal(this.host.string("org_sort"), "alpha"));
          this.org_alpha = !alpha, this.$draw();
        } else if (value78 === "github") {
          let value79, login;
          if ((value79 = and_then(this.lookup, (lookup) => clone(lookup.login)), value79 != null) && (login = value79, !0))
            this.$open_url(`https://github.com/${login}?tab=repositories`);
        } else if (value78 === "close") {
          if (clear_slot("dialog"), is_some_and(this.lookup, (lookup) => lookup.in_dialog))
            this.lookup = void 0;
        } else
          return !1;
      }
      return !0;
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $event(_ctx, event) {
      this.$start();
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile_opened(opened.person, opened.large);
      }
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw_page(), this.$draw_idle(), this.$draw();
      for (let item81 of items(answers.replies)) {
        let tag = item81[0], answer = item81[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value82 = input;
        if (value82?.kind === "menu" && (() => {
          let { action, target } = value82;
          return equal(action, "repos");
        })()) {
          let { action, target } = value82;
          this.$show(target, !0, !1);
        } else if (value82?.kind === "widget" && (() => {
          let { slot, id, subject } = value82;
          return equal(slot, "profile.section");
        })()) {
          let { slot, id, subject } = value82;
          {
            let value83 = as_str(id);
            if (value83 === "show")
              this.$show(subject, !0, !1);
            else if ((() => {
              let other = value83;
              return this.$pressed(other);
            })()) {
              let other = value83;
            } else if (value83 === "refresh") {
              let person = map_or(this.lookup, subject, (lookup) => clone(lookup.person));
              this.$show(person, !1, !0);
            }
          }
        } else if (value82?.kind === "widget" && (() => {
          let { slot, id, subject } = value82;
          return equal(slot, "dialog") && equal(id, "refresh");
        })()) {
          let { slot, id, subject } = value82;
          this.$show(subject, !0, !0);
        } else if (value82?.kind === "widget" && (() => {
          let { slot, id } = value82;
          return equal(slot, "dialog");
        })()) {
          let { slot, id } = value82;
          this.$pressed(id);
        } else if (value82?.kind === "dismissed" && (() => {
          let slot = value82.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value82.slot;
          if (is_some_and(this.lookup, (lookup) => lookup.in_dialog))
            this.lookup = void 0;
        } else if (value82?.kind === "widget" && (() => {
          let { slot, id } = value82;
          return equal(slot, "settings.page") && equal(id, "#opened");
        })()) {
          let { slot, id } = value82;
          this.$draw_page();
        }
      }
    }
  }
  var plugin = new GithubRepos;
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
