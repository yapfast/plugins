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

  // packages/clear-urls/main.js
  var exports_main = {};
  __export(exports_main, {
    CLEANING: () => CLEANING,
    CLEAR_URLS_JSON_URL: () => CLEAR_URLS_JSON_URL,
    ClearUrls: () => ClearUrls,
    LISTS: () => LISTS
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/clear-urls/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.clear-urls",
    name: "ClearURLs",
    version: "1.0.3",
    description: "Adds to the tracking removal Yapfast already does (utm_ tags, fbclid, gclid and the like, under Settings > Messages): ClearURLs' rules for 205 sites, referral tags, redirect links, and parameters of your own to always keep or remove, with a choice of where it works. The rule list is ClearURLs' own, fetched from GitHub each time the plugin starts, as Vencord's does. A port of Vencord's and Equicord's ClearURLs and BetterDiscord's LinkCleaner, trimmed to what Yapfast doesn't do itself.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/clear-urls",
    source: "https://github.com/yapfast/plugins/tree/main/packages/clear-urls",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "command"] },
    permissions: { capabilities: ["messages.intercept", "servers.read", "storage", "network"], network: ["raw.githubusercontent.com"] },
    commands: [
      { name: "clean-url", description: "Show what ClearURLs would make of a link, without sending anything", options: [{ name: "url", type: "string", required: !0 }] }
    ],
    settings: [
      { key: "edits", type: "bool", label: "Clean links in edits too", description: "The same for a message you edit. Off, only new messages are cleaned.", default: !0 },
      { key: "skip_code", type: "bool", label: "Leave code alone", description: "Links inside inline code and code blocks go as you wrote them. Off, they are cleaned too, as the originals do.", default: !0 },
      { key: "notify", type: "bool", label: "Say when a link was cleaned", description: "A line at the top after a message goes out with cleaned links.", default: !1 },
      { key: "whole_name", type: "bool", label: "Match whole parameter names", description: "Off, as in Vencord: a rule matches a parameter when it is found anywhere in its name (the rule ei also takes out height). On, as ClearURLs itself does: only a parameter named exactly so.", default: !1 },
      { key: "repair", type: "bool", label: "Mend broken queries", description: "LinkCleaner's repair: a second ? in a link becomes &, and youtu.be/id&t=5 becomes youtu.be/id?t=5.", default: !0 },
      { key: "referral", type: "bool", label: "Remove referral and affiliate tags", description: "ClearURLs keeps these apart from tracking (Amazon's tag, a site's ref). Off, as in Vencord, they stay: they can be how a friend credits a link, or what makes it work.", default: !1 },
      { key: "redirects", type: "bool", label: "Open redirect links", description: "A link that only bounces you through a site (google.com/url?q=...) is swapped for the page it leads to. Off, as in Vencord and LinkCleaner.", default: !1 },
      { key: "skip_sites", type: "list", label: "Sites to leave alone", description: "Links on these sites, and their subdomains, are sent exactly as they are.", max_rows: 256, fields: [{ key: "site", type: "string", label: "Site", max_length: 253, placeholder: "example.com" }, { key: "on", type: "bool", label: "On", default: !0 }] },
      { key: "keep", type: "list", label: "Parameters to always keep", description: "Never taken out, whatever the rule list says. Leave the site empty for every site.", max_rows: 256, fields: [{ key: "site", type: "string", label: "Site", max_length: 253, placeholder: "Any site" }, { key: "param", type: "string", label: "Parameter", max_length: 256, placeholder: "t" }, { key: "regex", type: "bool", label: "Regular expression" }, { key: "on", type: "bool", label: "On", default: !0 }] },
      { key: "custom", type: "list", label: "Parameters to always remove", description: "Your own rules, on top of ClearURLs'. A parameter is matched by its whole name, ignoring case. Leave the site empty for every site.", max_rows: 256, fields: [{ key: "site", type: "string", label: "Site", max_length: 253, placeholder: "Any site" }, { key: "param", type: "string", label: "Parameter", max_length: 256, placeholder: "session_id" }, { key: "regex", type: "bool", label: "Regular expression" }, { key: "on", type: "bool", label: "On", default: !0 }] }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  var as_bytes = bytesArray;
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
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
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  function replace_range(x, r, v) {
    return x.slice(0, r.start) + v + x.slice(r.end);
  }
  class OnceCell {
    $get_or_init(fn) {
      if (!has(this, "value"))
        this.value = fn();
      return this.value;
    }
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
  var pattern = (s) => new Pattern(s).$build();
  // packages/clear-urls/clean.js
  function compile(source) {
    return ok(new Pattern(source).$case_insensitive(!0).$build());
  }
  function host_of(base) {
    let rest = map_or(split_once(base, "://"), base, (arg1) => arg1[1]), authority = split(rest, ["/", "?", "#"]).next() ?? "", host = rsplit(authority, "@").next() ?? "", host2 = (split(host, ":").next() ?? "").toLowerCase();
    return map(strip_prefix(host2, "www."), to_owned) ?? host2;
  }
  function site_covers(site, host) {
    let site3 = site.trim().toLowerCase(), site4 = trim_start_matches(trim_start_matches(site3, "https://"), "http://"), site5 = split(site4, "/").next() ?? "", site6 = trim_start_matches(trim_start_matches(site5, "*."), "www.");
    return is_empty(site6) || equal(host, site6) || ends_with(host, `.${site6}`);
  }
  function decode(text) {
    let bytes = as_bytes(text), out = [], at = 0;
    while (at < len(bytes)) {
      let value7 = bytes[at];
      if (value7 === 37 && (() => at + 2 < len(bytes) && is_ascii_hexdigit(bytes[at + 1]) && is_ascii_hexdigit(bytes[at + 2]))()) {
        let pair = from_utf8(bytes.slice(at + 1, at + 3)) ?? "00";
        out = append(out, from_str_radix(pair, 16) ?? 37), at += 3;
      } else
        out = append(out, value7), at += 1;
    }
    return from_utf8_lossy(out);
  }
  function param_name(part) {
    return map_or(split_once(part, "="), part, (arg8) => arg8[0]);
  }
  function repair(url) {
    let out = url;
    {
      let value9, first, value10, second;
      if ((value9 = find(out, "?"), value9 != null) && (first = value9, !0) && (value10 = find(out.slice(first + 1, void 0), "?"), value10 != null) && (second = value10, !0) && !contains(out.slice(0, first), "#"))
        out = replace_range(out, range(first + 1 + second, first + 2 + second), "&");
    }
    if (!contains(out, "?") && !contains(out, "#")) {
      let value11, at;
      if ((value11 = filter(find(out, "&"), (at) => contains(out.slice(at, void 0), "=")), value11 != null) && (at = value11, !0))
        out = replace_range(out, range(at, at + 1), "?");
    }
    {
      let start = find(out, "youtu.be/");
      if (start != null) {
        let after = start + len("youtu.be/");
        {
          let value13, at;
          if ((value13 = map(find(out.slice(after, void 0), ["?", "&"]), (at) => at + after), value13 != null) && (at = value13, !0) && equal(as_bytes(out)[at], 38))
            out = replace_range(out, range(at, at + 1), "?");
        }
      }
    }
    return out;
  }
  function pieces(text, skip_code) {
    let out = [], rest = text;
    while (!is_empty(rest)) {
      let fence = skip_code ? (() => find(rest, "```"))() : void 0, tick = skip_code ? (() => find(rest, "`"))() : void 0, value14 = iter([fence, tick]).flatten().min();
      if (value14 == null) {
        out = append(out, [!0, rest]);
        break;
      }
      let at = value14;
      if (at > 0)
        out = append(out, [!0, rest.slice(0, at)]);
      let from = rest.slice(at, void 0), length15;
      if (equal(at, fence))
        length15 = map_or(find(from.slice(3, void 0), "```"), len(from), (end) => end + 6);
      else
        length15 = map_or(find(from.slice(1, void 0), "`"), len(from), (end) => end + 2);
      out = append(out, [!1, from.slice(0, length15)]), rest = from.slice(length15, void 0);
    }
    return out;
  }
  var MOST_LINKS = 20;
  function clean_text(cleaner, text, options, skip_code) {
    if (!contains(text, "http"))
      return [text, 0, []];
    let pattern2 = cleaner.links ?? pattern("https?://[^\\s<>]+"), out = "", changed = 0, removed = [], seen = 0;
    for (let item16 of items(pieces(text, skip_code))) {
      let open = item16[0], piece = item16[1];
      if (!open) {
        out += piece;
        continue;
      }
      let last = 0;
      for (let item17 of items(pattern2.$find_iter(piece))) {
        let found = item17;
        if (out += piece.slice(last, found.$start()), seen += 1, seen > MOST_LINKS) {
          out += as_str(found), last = found.$end();
          continue;
        }
        let outcome = cleaner.$clean(as_str(found), options);
        if (outcome.$changed(as_str(found)))
          changed += 1, removed = extended(removed, outcome.removed);
        out += outcome.url, last = found.$end();
      }
      out += piece.slice(last, void 0);
    }
    return [out, changed, removed];
  }
  class Outcome {
    url = "";
    removed = [];
    $changed(original) {
      return !equal(this.url, original);
    }
  }

  class Many {
    constructor(value) {
      this[0] = value;
    }
    static new_(sources) {
      if (is_empty(sources))
        return new Many([]);
      let joined = collect(map(iter(sources), (source) => `(?:${source})`)).join("|");
      {
        let value18 = compile(joined);
        if (value18 != null)
          return new Many([value18]);
        else if (value18 == null)
          return new Many(collect(iter(sources).filter_map((source) => compile(source))));
      }
    }
    $is_match(text) {
      return iter(this[0]).any((regex) => regex.$is_match(text));
    }
  }

  class Names {
    literals = [];
    patterns = new Many([]);
    static new_(rules, whole) {
      if (!whole)
        return Object.assign(new Names, { literals: [], patterns: Many.new_(rules) });
      let value19 = iter(rules).partition((rule) => chars(rule).all((c) => is_ascii_alphanumeric(c) || equal(c, "_") || equal(c, "-"))), plain = value19[0], patterns = value19[1], anchored = collect(map(iter(patterns), (rule) => `^(?:${rule})$`));
      return Object.assign(new Names, {
        literals: collect(map(iter(plain), (rule) => rule.toLowerCase())),
        patterns: Many.new_(anchored)
      });
    }
    $hits(name) {
      return contains(this.literals, name.toLowerCase()) || this.patterns.$is_match(name);
    }
  }

  class Built {
    url = new OnceCell;
    exceptions = new OnceCell;
    rules = new OnceCell;
    referral = new OnceCell;
    raw = new OnceCell;
    redirections = new OnceCell;
  }

  class Cleaner {
    providers = [];
    built = [];
    cache = void 0;
    links = void 0;
    whole = !1;
    static default_() {
      return Cleaner.new_('{"providers":{}}', !1);
    }
    static new_(rules, whole) {
      let data = json(rules);
      if (!object(data?.providers))
        return;
      for (let p of Object.values(data.providers)) {
        if (!object(p) || typeof p.urlPattern !== "string")
          return;
        for (let key of ["rawRules", "referralMarketing", "exceptions", "rules", "redirections"])
          if (key in p && (!Array.isArray(p[key]) || !p[key].every((x) => typeof x === "string")))
            return;
      }
      let providers = Object.values(data.providers).map((p) => ({
        ...p,
        url_pattern: p.urlPattern,
        raw_rules: p.rawRules ?? [],
        referral_marketing: p.referralMarketing ?? [],
        exceptions: p.exceptions ?? [],
        rules: p.rules ?? [],
        redirections: p.redirections ?? []
      })), built = collect(map(iter(providers), (arg20) => new Built)), links = pattern("https?://[^\\s<`]+[^<`.,:;\"'>)|\\]\\s]");
      return Object.assign(new Cleaner, {
        providers,
        built,
        cache: Object.create(null),
        links,
        whole
      });
    }
    $warm() {
      for (let item21 of items(range(0, len(this.providers)))) {
        let index = item21;
        if (this.$url_regex(index), equal(this.providers[index].url_pattern, ".*"))
          this.$exceptions(index), this.$rules(index), this.$referral(index);
      }
    }
    $whole() {
      return this.whole;
    }
    $sites() {
      return filter(iter(this.providers), (provider) => !equal(provider.url_pattern, ".*")).count();
    }
    $parameter_rules() {
      return map(iter(this.providers), (provider) => len(provider.rules)).sum();
    }
    $url_regex(index) {
      return this.built[index].url.$get_or_init(() => compile(this.providers[index].url_pattern));
    }
    $exceptions(index) {
      return this.built[index].exceptions.$get_or_init(() => Many.new_(this.providers[index].exceptions));
    }
    $rules(index) {
      return this.built[index].rules.$get_or_init(() => Names.new_(this.providers[index].rules, this.whole));
    }
    $referral(index) {
      return this.built[index].referral.$get_or_init(() => Names.new_(this.providers[index].referral_marketing, this.whole));
    }
    $raw(index) {
      return this.built[index].raw.$get_or_init(() => collect(iter(this.providers[index].raw_rules).filter_map((rule) => compile(rule))));
    }
    $redirections(index) {
      return this.built[index].redirections.$get_or_init(() => collect(iter(this.providers[index].redirections).filter_map((rule) => compile(rule))));
    }
    $regex(source) {
      {
        let found = get(this.cache, source);
        if (found != null)
          return clone(found);
      }
      let built = map(compile(`^(?:${source})$`), to_owned);
      return insert(this.cache, source, clone(built)), built;
    }
    $param_hits(param, host, name) {
      if (is_empty(param.name.trim()) || !site_covers(param.site, host))
        return !1;
      let name23 = name.trim();
      if (param.regex)
        return is_some_and(this.$regex(param.name.trim()), (regex) => regex.$is_match(name23));
      else
        return eq_ignore_ascii_case(param.name.trim(), name23);
    }
    $strip(params, removed, keep, host, drop) {
      retain(params, (part) => {
        let raw = param_name(part), decoded = decode(replace(raw, "+", " "));
        if (iter(keep).any((param) => this.$param_hits(param, host, decoded)))
          return !0;
        if (drop(raw, decoded))
          return removed = append(removed, decoded), !1;
        return !0;
      });
    }
    $clean(url, options) {
      let current24;
      if (options.repair)
        current24 = repair(url);
      else
        current24 = url;
      let removed = [];
      for (let item25 of items(range(0, 4))) {
        let value26 = Link.parse(current24);
        if (value26 == null)
          break;
        let link = value26;
        if (iter(options.skip_sites).any((site) => site_covers(site, link.$host()) && !is_empty(site.trim())))
          return Object.assign(new Outcome, { url, removed: [] });
        let value27 = this.$redirect(link, options);
        if (value27 == null)
          break;
        let target = value27;
        removed = append(removed, `redirect to ${target}`), current24 = target;
      }
      let value28 = Link.parse(current24);
      if (value28 == null)
        return Object.assign(new Outcome, { url, removed });
      let link = value28, host = link.$host();
      for (let item29 of items(range(0, len(this.providers)))) {
        let index = item29;
        if (!this.$matches(index, link.$render()))
          continue;
        let value30 = [this.$rules(index), options.referral ? (() => this.$referral(index))() : void 0], rules = value30[0], referral = value30[1], drop = (raw, decoded) => rules.$hits(raw) || rules.$hits(decoded) || is_some_and(referral, (names) => names.$hits(raw) || names.$hits(decoded));
        {
          let value31, query;
          if ((value31 = link.query, value31 != null) && (query = value31, !0))
            this.$strip(query, removed, options.keep, host, drop);
        }
        {
          let params = link.fragment_params;
          if (params != null)
            this.$strip(params, removed, options.keep, host, drop);
        }
        if (!is_empty(this.providers[index].raw_rules)) {
          let text = link.$render();
          for (let item33 of items(zip(iter(this.$raw(index)), this.providers[index].raw_rules))) {
            let regex = item33[0], source = item33[1], cut = regex.$replace_all(text, "");
            if (!equal(cut, text))
              removed = append(removed, clone(source)), text = cut;
          }
          {
            let value34 = Link.parse(text);
            if (value34 != null)
              link = value34;
            else if (value34 == null)
              break;
          }
        }
      }
      let own = (raw, decoded) => iter(options.custom).any((param) => this.$param_hits(param, host, raw) || this.$param_hits(param, host, decoded));
      {
        let value35, query;
        if ((value35 = link.query, value35 != null) && (query = value35, !0))
          this.$strip(query, removed, options.keep, host, own);
      }
      {
        let params = link.fragment_params;
        if (params != null)
          this.$strip(params, removed, options.keep, host, own);
      }
      let cleaned = link.$render();
      if (is_empty(removed) && !options.repair)
        return Object.assign(new Outcome, { url, removed });
      return Object.assign(new Outcome, { url: cleaned, removed });
    }
    $matches(index, url) {
      return is_some_and(this.$url_regex(index), (regex) => regex.$is_match(url)) && !this.$exceptions(index).$is_match(url);
    }
    $redirect(link, options) {
      if (!options.redirects)
        return;
      let url = link.$render();
      for (let item37 of items(range(0, len(this.providers)))) {
        let index = item37;
        if (is_empty(this.providers[index].redirections) || !this.$matches(index, url))
          continue;
        for (let item38 of items(this.$redirections(index))) {
          let value39 = map(and_then(item38.$captures(url), (caps) => get(caps, 1)), (found) => decode(as_str(found)));
          if (value39 == null)
            continue;
          let target = value39;
          if (starts_with(target, "http://") || starts_with(target, "https://"))
            return target;
        }
      }
      return;
    }
  }

  class Link {
    base = "";
    query = void 0;
    fragment = void 0;
    fragment_params = void 0;
    static parse(url) {
      let value41 = (() => {
        let value40 = split_once(url, "#");
        if (value40 != null) {
          let rest = value40[0], fragment = value40[1];
          return [rest, fragment];
        } else if (value40 == null)
          return [url, void 0];
      })(), rest = value41[0], fragment = value41[1], value43 = (() => {
        let value42 = split_once(rest, "?");
        if (value42 != null) {
          let base = value42[0], query = value42[1];
          return [
            base,
            collect(map(filter(split(query, "&"), (part) => !is_empty(part)), to_owned))
          ];
        } else if (value42 == null)
          return [rest, void 0];
      })(), base = value43[0], query = value43[1];
      if (!(starts_with(base, "http://") || starts_with(base, "https://")) || is_empty(host_of(base)))
        return;
      let fragment_params = map(filter(fragment, (fragment45) => contains(fragment45, "=") && !contains(fragment45, "/")), (fragment44) => collect(map(filter(split(fragment44, "&"), (part) => !is_empty(part)), to_owned)));
      return Object.assign(new Link, {
        base,
        query,
        fragment,
        fragment_params
      });
    }
    $render() {
      let out = clone(this.base);
      {
        let value46, query;
        if ((value46 = filter(this.query, (query) => !is_empty(query)), value46 != null) && (query = value46, !0))
          out = append(out, "?"), out += query.join("&");
      }
      {
        let params = this.fragment_params;
        if (params != null) {
          if (!is_empty(params))
            out = append(out, "#"), out += params.join("&");
        } else {
          let value48, fragment;
          if ((value48 = this.fragment, value48 != null) && (fragment = value48, !0))
            out = append(out, "#"), out += fragment;
        }
      }
      return out;
    }
    $host() {
      return host_of(this.base);
    }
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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }

  // kit/text.js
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
  function text(text2) {
    return cell("text", text2);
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

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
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

  class Labels {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Where it works",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker {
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
    labels = Labels.default_();
    fixed = void 0;
    static default_() {
      return Picker.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker, {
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
        labels: Labels.default_(),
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
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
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

  // packages/clear-urls/main.js
  var CLEAR_URLS_JSON_URL = "https://raw.githubusercontent.com/ClearURLs/Rules/master/data.min.json", CLEANING = [
    ["Cleaning", ["edits", "skip_code", "notify", "whole_name"]],
    ["What counts as tracking", ["repair", "referral", "redirects"]]
  ], LISTS = [["Sites and parameters", ["skip_sites", "keep", "custom"]]];

  class ClearUrls {
    host = new Host;
    picker = Picker.default_();
    cleaner = new Cleaner;
    test = "";
    rules = "";
    failed = void 0;
    $params(key) {
      return collect(filter(map(filter(iter(this.host.rows(key)), (row) => flag(row, "on", !0)), (row) => ({
        site: field(row, "site"),
        name: field(row, "param"),
        regex: flag(row, "regex", !1)
      })), (param) => !is_empty(param.name.trim())));
    }
    $options() {
      return {
        referral: this.host.boolean("referral"),
        redirects: this.host.boolean("redirects"),
        repair: this.host.boolean("repair"),
        skip_sites: collect(filter(map(filter(iter(this.host.rows("skip_sites")), (row) => flag(row, "on", !0)), (row) => field(row, "site")), (site) => !is_empty(site.trim()))),
        keep: this.$params("keep"),
        custom: this.$params("custom")
      };
    }
    static labels() {
      return {
        mode: "Clean links",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels, DMs and people",
        empty_except: "None yet, so links are cleaned everywhere.",
        empty_only: "None yet, so links are cleaned nowhere."
      };
    }
    $page() {
      let state1;
      {
        let value2 = [this.failed, is_empty(this.rules)];
        if (value2[0] != null)
          state1 = `The rule list could not be fetched (${value2[0]}), so nothing is cleaned until the plugin starts again with a connection.`;
        else if (value2[0] == null && value2[1] === !0)
          state1 = "Fetching ClearURLs' rule list; nothing is cleaned until it is in.";
        else if (value2[0] == null && value2[1] === !1)
          state1 = `${this.cleaner.$sites()} sites and ${this.cleaner.$parameter_rules()} parameter rules from ClearURLs, fetched when the plugin started.`;
      }
      let rows = [
        row([
          muted(`Adds to Yapfast's own tracking removal (Settings > Messages): ${state1} utm_ tags, fbclid, gclid and the other common click ids are left to Yapfast.`)
        ])
      ];
      rows = extended(rows, sections(CLEANING)), rows = append(rows, row([caption("Where")])), rows = extended(rows, this.picker.$rows("Links are cleaned everywhere except what you list, or only in what you list.")), rows = extended(rows, sections(LISTS));
      let test = [row([input("test", "Paste a link to see it cleaned", this.test)])];
      if (!is_empty(this.test.trim())) {
        let outcome = this.cleaner.$clean(this.test.trim(), this.$options());
        if (test = append(test, row([muted("Result")])), test = append(test, row([text(outcome.url)])), is_empty(outcome.removed))
          test = append(test, row([muted("Nothing to remove.")]));
        else
          test = append(test, row([muted(`Removed: ${outcome.removed.join(", ")}`)]));
      }
      rows = extended(rows, group("Try a link", test)), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $arrived(answer) {
      let body3;
      {
        let value4 = answer;
        if (has(value4, "ok")) {
          let value = value4.ok;
          body3 = and_then(map_err(value, (error) => to_string(error)), (response) => {
            let value5 = http_body(response);
            if ((() => !http_HttpResponse_is_success(response))())
              return error(`answered ${response.status}`);
            else if (!failed(value5))
              return map_err(from_utf8(value5), (error) => to_string(error));
            else if (failed(value5)) {
              let error2 = value5.failure;
              return error(to_string(error2));
            }
          });
        } else if (has(value4, "denied") || has(value4, "error")) {
          let reason = value4.error?.message ?? value4.denied?.reason;
          body3 = error(reason);
        } else
          body3 = error("no answer");
      }
      {
        let value6 = body3;
        if (!failed(value6)) {
          let text = value6, cleaner = Cleaner.new_(text, this.host.boolean("whole_name"));
          if (!cleaner || !cleaner.$sites()) {
            this.failed = "invalid rule list", log_warn("ClearURLs: invalid rule list");
            return;
          }
          cleaner.$warm(), this.rules = text, this.failed = void 0, this.cleaner = cleaner;
        } else if (failed(value6)) {
          let why = value6.failure;
          log_warn(`ClearURLs: the rule list was not fetched: ${why}`), this.failed = why;
        }
      }
    }
    $rebuild() {
      if (is_empty(this.rules))
        return;
      this.cleaner = Cleaner.new_(this.rules, this.host.boolean("whole_name")), this.cleaner.$warm();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.cleaner = new Cleaner, this.rules = clear(this.rules), this.failed = void 0;
      {
        let answer = this.host.ask("http.fetch", http_HttpRequest_get(CLEAR_URLS_JSON_URL), "rules");
        if (answer != null)
          this.$arrived(answer);
      }
      this.picker = Picker.default_().$labels(ClearUrls.labels()), this.picker.$load(this.host), this.$refresh_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = answers.touched();
      for (let item8 of items(answers.replies)) {
        let tag = item8[0], answer = item8[1];
        if (equal(tag, "rules"))
          this.$arrived(clone(answer)), redraw = !0;
        else if (this.picker.$answered(tag, answer))
          redraw = !0;
      }
      if (answers.touched() && !equal(this.cleaner.$whole(), this.host.boolean("whole_name")))
        this.$rebuild();
      if (redraw)
        this.$page();
    }
    $input(_ctx, input) {
      let value9 = input;
      if (value9?.kind !== "widget")
        return;
      let { slot, id, value } = value9;
      if (!equal(slot, "settings.page"))
        return;
      if (equal(id, "#opened"))
        this.$refresh_page();
      else if (equal(id, "test"))
        this.test = value, this.$page();
      else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
        this.$page();
    }
    $hook(_ctx, hook) {
      let wanted10;
      {
        let value11 = hook.hook;
        if (value11 === "message_pre_send")
          wanted10 = !0;
        else if (value11 === "message_pre_edit")
          wanted10 = this.host.boolean("edits");
        else
          wanted10 = !1;
      }
      let value13 = filter(hook.subject.draft, (arg12) => wanted10);
      if (value13 == null)
        return "unchanged";
      let draft = value13;
      if (!this.picker.scope.$covers(draft.room))
        return "unchanged";
      let value14 = clean_text(this.cleaner, draft.body, this.$options(), this.host.boolean("skip_code")), body = value14[0], changed = value14[1];
      if (equal(changed, 0) || equal(body, draft.body))
        return "unchanged";
      if (this.host.boolean("notify"))
        toast_icon((() => {
          if (equal(changed, 1))
            return "Cleaned a link";
          else
            return `Cleaned ${changed} links`;
        })(), "chain");
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
    $command(_ctx, command) {
      try {
        let url = requireValue(command.options.url).trim(), outcome = this.cleaner.$clean(url, this.$options());
        return {
          notice: {
            text: (() => {
              if (is_empty(outcome.removed) && equal(outcome.url, url))
                return `Nothing to remove: ${url}`;
              else
                return `Would send: ${outcome.url}`;
            })()
          }
        };
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new ClearUrls;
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
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
