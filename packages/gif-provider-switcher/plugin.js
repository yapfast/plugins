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

  // packages/gif-provider-switcher/main.js
  var exports_main = {};
  __export(exports_main, {
    GIPHY_KEY: () => GIPHY_KEY,
    Gif: () => Gif,
    Gifs: () => Gifs,
    TENOR_KEY: () => TENOR_KEY,
    giphy_lang: () => giphy_lang,
    merge: () => merge,
    parse: () => parse2,
    search_url: () => search_url,
    share_url: () => share_url,
    tenor_locale: () => tenor_locale
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/gif-provider-switcher/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.gif-provider-switcher",
    name: "GIF Provider Switcher",
    version: "1.0.3",
    description: "A GIFs tab in the emoji and sticker picker that searches Tenor or Giphy, with trending GIFs when the search is empty, and sends the GIF you pick. It uses the original's own access to both, so it needs no key. Heads up: what you search for is sent to Tenor or Giphy. A port of Vencord's GifProviderSwitcher.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/gif-provider-switcher",
    source: "https://github.com/yapfast/plugins/tree/main/packages/gif-provider-switcher",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "network",
        "images.web",
        "messages.send",
        "storage",
        "servers.read"
      ],
      network: [
        "api.giphy.com",
        "media.giphy.com",
        "i.giphy.com",
        "media0.giphy.com",
        "media1.giphy.com",
        "media2.giphy.com",
        "media3.giphy.com",
        "media4.giphy.com",
        "media.tenor.com",
        "c.tenor.com",
        "api.tenor.com",
        "media1.tenor.com"
      ]
    },
    settings: [
      {
        key: "provider",
        type: "select",
        label: "Provider",
        description: "The provider to use. You can also change this directly in the GIF picker",
        default: "tenor",
        options: [
          {
            value: "tenor",
            label: "Tenor"
          },
          {
            value: "giphy",
            label: "Giphy"
          },
          {
            value: "klipy",
            label: "Klipy"
          }
        ]
      },
      {
        key: "both",
        type: "bool",
        label: "Several providers",
        description: "Search Tenor and Giphy together and show both their GIFs, as Equicord's Providers select with both picked.",
        default: !1,
        when: {
          enable: {
            setting: "provider",
            not: "klipy"
          }
        }
      },
      {
        key: "when_picked",
        type: "select",
        label: "When you pick a GIF",
        default: "send",
        options: [
          {
            value: "send",
            label: "Send it at once"
          },
          {
            value: "insert",
            label: "Add to my message"
          }
        ]
      },
      {
        key: "count",
        type: "integer",
        label: "GIFs shown",
        default: 12,
        min: 3,
        max: 24
      },
      {
        key: "rating",
        type: "select",
        label: "Content rating",
        description: "Giphy's rating, and Tenor's closest filter. The original asks for no rating at all.",
        default: "any",
        options: [
          {
            value: "any",
            label: "Any"
          },
          {
            value: "g",
            label: "G"
          },
          {
            value: "pg",
            label: "PG"
          },
          {
            value: "pg-13",
            label: "PG-13"
          },
          {
            value: "r",
            label: "R"
          }
        ]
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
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
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function url_encode(text) {
    let out = "";
    for (let item1 of items(bytes(text))) {
      let byte = item1;
      {
        let value2 = byte;
        if (value2 >= 65 && value2 <= 90 || value2 >= 97 && value2 <= 122 || value2 >= 48 && value2 <= 57 || value2 === 45 || value2 === 95 || value2 === 46 || value2 === 126)
          out = append(out, String.fromCodePoint(byte));
        else
          out += `%${format(byte, "02X")}`;
      }
    }
    return out;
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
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
  function caption(text34) {
    return cell("caption", text34);
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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

  // packages/gif-provider-switcher/main.js
  var TENOR_KEY = "3Z0688EVWYKH", GIPHY_KEY = "Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g";
  function tenor_locale(locale) {
    return replace(locale, "-", "_").toLowerCase();
  }
  function giphy_lang(locale) {
    let locale1 = locale.toLowerCase();
    if (starts_with(locale1, "zh"))
      return (() => {
        if (contains(locale1, "tw") || contains(locale1, "hant"))
          return "zh-TW";
        else
          return "zh-CN";
      })();
    return split(locale1, ["-", "_"]).next() ?? "en";
  }
  function search_url(provider, query, count, rating, locale) {
    let query2 = url_encode(query.trim());
    if (equal(provider, "giphy")) {
      let base3;
      if (is_empty(query2))
        base3 = "trending";
      else
        base3 = "search";
      let q4;
      if (is_empty(query2))
        q4 = "";
      else
        q4 = `&q=${query2}`;
      let rating5;
      if (equal(rating, "any"))
        rating5 = "";
      else
        rating5 = `&rating=${rating}`;
      return `https://api.giphy.com/v1/gifs/${base3}?api_key=${GIPHY_KEY}&lang=${giphy_lang(locale)}${q4}&limit=${count}${rating5}`;
    } else {
      let filter6;
      {
        let value7 = rating;
        if (value7 === "g")
          filter6 = "&contentfilter=high";
        else if (value7 === "pg")
          filter6 = "&contentfilter=medium";
        else if (value7 === "pg-13")
          filter6 = "&contentfilter=low";
        else if (value7 === "r")
          filter6 = "&contentfilter=off";
        else
          filter6 = "";
      }
      let value8 = (() => {
        if (is_empty(query2))
          return ["trending", ""];
        else
          return ["search", `&q=${query2}`];
      })(), base = value8[0], q = value8[1];
      return `https://api.tenor.com/v1/${base}?key=${TENOR_KEY}&locale=${tenor_locale(locale)}${q}&limit=${count}${filter6}`;
    }
  }
  function share_url(id, query, locale) {
    return `https://api.tenor.com/v1/registershare?key=${TENOR_KEY}&locale=${tenor_locale(locale)}&id=${url_encode(id)}&q=${url_encode(query.trim())}`;
  }
  function parse2(provider, text) {
    try {
      let value9 = json(text);
      if (failed(value9))
        return [];
      let value = value9;
      if (equal(provider, "giphy"))
        return collect(iter(as_array(value?.data)).filter_map((g) => {
          try {
            return Object.assign(new Gif, {
              id: as_str(g?.id) ?? "",
              title: as_str(g?.title) ?? "",
              preview: requireValue(as_str(g?.images?.fixed_height_small_still?.url) ?? as_str(g?.images?.fixed_height_still?.url) ?? as_str(g?.images?.fixed_height_small?.url) ?? as_str(g?.images?.original?.url)),
              link: requireValue(as_str(g?.url))
            });
          } catch (error) {
            return propagate(error);
          }
        }));
      else
        return collect(iter(as_array(value?.results)).filter_map((g) => {
          try {
            let media = g?.media?.[0];
            return Object.assign(new Gif, {
              id: as_str(g?.id) ?? "",
              title: filter(as_str(g?.title), (t) => !is_empty(t)) ?? as_str(g?.h1_title) ?? "",
              preview: requireValue(filter(as_str(media?.tinygif?.preview), (p) => !is_empty(p)) ?? as_str(media?.tinygif?.url) ?? as_str(media?.gif?.url)),
              link: requireValue(as_str(g?.itemurl))
            });
          } catch (error) {
            return propagate(error);
          }
        }));
    } catch (error) {
      return propagate(error);
    }
  }
  function merge(each) {
    sort_by_key(each, (arg10) => {
      let provider = arg10[0];
      return !equal(provider, "tenor");
    });
    let longest = map(iter(each), (arg11) => {
      let gifs = arg11[1];
      return len(gifs);
    }).max() ?? 0, out = [];
    for (let item12 of items(range(0, longest))) {
      let i = item12;
      for (let item13 of items(each)) {
        let gifs = item13[1];
        {
          let gif = get(gifs, i);
          if (gif != null)
            out = append(out, clone(gif));
        }
      }
    }
    return out;
  }

  class Gif {
    id = "";
    title = "";
    preview = "";
    link = "";
  }

  class Gifs {
    host = new Host;
    room = "";
    query = "";
    results = [];
    each = [];
    waiting = 0;
    loading = !1;
    error = "";
    chosen = void 0;
    started = !1;
    locale = "";
    $provider() {
      return otherwise(clone(this.chosen), () => this.host.string("provider"));
    }
    $providers() {
      let provider = this.$provider();
      if (!equal(provider, "klipy") && this.host.boolean("both"))
        return ["tenor", "giphy"];
      else
        return [provider];
    }
    $draw() {
      let PROVIDERS = ["Tenor", "Giphy", "Klipy"], provider = this.$provider(), shown15;
      {
        let value16 = as_str(provider);
        if (value16 === "giphy")
          shown15 = PROVIDERS[1];
        else if (value16 === "klipy")
          shown15 = PROVIDERS[2];
        else
          shown15 = PROVIDERS[0];
      }
      let searching17;
      if (len(this.$providers()) > 1)
        searching17 = "Search Tenor and Giphy";
      else
        searching17 = `Search ${shown15}`;
      let rows = [
        row([
          input("q", searching17, this.query),
          icon_button("search", "search", "Search"),
          tip(dropdown("provider", "", PROVIDERS, shown15), "Provider")
        ])
      ];
      if (equal(provider, "klipy")) {
        rows = append(rows, row([
          empty_state("gif", "Klipy is Discord's own GIF search", "Yapfast's own GIF tab searches it. Pick Tenor or Giphy above to search here.")
        ])), set_slot("picker.tab", tree(rows));
        return;
      }
      if (this.loading)
        rows = append(rows, row([spinner("Looking for GIFs")]));
      else if (!is_empty(this.error))
        rows = append(rows, row([empty_state("search", this.error, "")]));
      else if (is_empty(this.results) && this.started)
        rows = append(rows, row([empty_state("gif", "No GIFs found", "Try other words.")]));
      let cells = collect(map(iter(this.results).enumerate().take(24), (arg18) => {
        let i = arg18[0], gif = arg18[1], cell = image(gif.preview, gif.title);
        return cell.id = `g${i}`, tip(cell, gif.title);
      }));
      if (!is_empty(cells))
        rows = append(rows, row([grid(2, cells)]));
      set_slot("picker.tab", tree(rows));
    }
    $search() {
      let providers = this.$providers();
      if (equal(providers, ["klipy"])) {
        this.results = clear(this.results), this.$draw();
        return;
      }
      let count = integer(clamp(this.host.integer("count"), 3, 24)), each_count19;
      if (len(providers) > 1)
        each_count19 = div_ceil(count, len(providers));
      else
        each_count19 = count;
      {
        let value20, app;
        if (is_empty(this.locale) && (value20 = this.host.ask("app.locale", {}, "locale"), value20 != null && has(value20, "ok")) && (app = value20.ok, !0))
          this.locale = as_str(app?.locale) ?? "en-US";
      }
      let rating = this.host.string("rating"), urls = collect(map(iter(providers), (provider) => [
        clone(provider),
        search_url(provider, this.query, each_count19, rating, this.locale)
      ]));
      this.error = clear(this.error), this.loading = !0, this.started = !0, this.each = clear(this.each), this.waiting = len(urls);
      for (let item21 of items(urls)) {
        let provider = item21[0], url = item21[1], tag = `gifs:${provider}`;
        {
          let answer = this.host.ask("http.fetch", http_HttpRequest_get(url), tag);
          if (answer != null)
            this.$reply(tag, answer);
        }
      }
      if (this.loading)
        this.$draw();
    }
    $reply(tag, answer) {
      let value23 = strip_prefix(tag, "gifs:");
      if (value23 == null)
        return;
      let provider = value23;
      if (this.waiting > 1) {
        this.waiting -= 1;
        {
          let value24, text;
          if ((value24 = body_text(answer), !failed(value24) && value24[0] === 200) && (text = value24[1], !0))
            this.each = append(this.each, [provider, parse2(provider, text)]);
        }
        return;
      }
      if (this.waiting = 0, this.loading = !1, !is_empty(this.each)) {
        {
          let value25, text;
          if ((value25 = body_text(answer), !failed(value25) && value25[0] === 200) && (text = value25[1], !0))
            this.each = append(this.each, [provider, parse2(provider, text)]);
        }
        this.results = merge(take(this.each, (next) => this.each = next)), this.$draw();
        return;
      }
      {
        let value26 = body_text(answer);
        if (!failed(value26) && value26[0] === 200) {
          let text = value26[1];
          this.results = parse2(provider, text);
        } else if (!failed(value26) && (value26[0] === 401 || value26[0] === 403))
          this.results = clear(this.results), this.error = "Couldn't search: the provider refused the request";
        else if (!failed(value26)) {
          let status = value26[0];
          this.results = clear(this.results), this.error = `Couldn't search: the provider answered ${status}`;
        } else if (failed(value26)) {
          let why = value26.failure;
          this.results = clear(this.results), this.error = `Couldn't search: ${why}`;
        }
      }
      this.$draw();
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Provider", [form(["provider", "both"])]);
      rows = extended(rows, group("Picker", [form(["when_picked", "count", "rating"])])), set_slot("settings.page", tree(rows));
    }
    $pick(index, room) {
      let value27 = clone(get(this.results, index));
      if (value27 == null)
        return;
      let gif = value27, room28;
      if (is_empty(room))
        room28 = clone(this.room);
      else
        room28 = room;
      if (equal(this.host.string("when_picked"), "insert"))
        post("composer.insert", { room: room28, text: `${gif.link} ` });
      else
        post("messages.send", { room: room28, body: gif.link });
      if (contains(gif.link, "tenor.com") && !is_empty(gif.id))
        this.host.ask("http.fetch", http_HttpRequest_get(share_url(gif.id, this.query, this.locale)), "share");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw(), this.$page();
      for (let item29 of items(answers.replies)) {
        let tag = item29[0], answer = item29[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value30;
        if (value30 = event, value30?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value31 = input;
      if (value31?.kind !== "widget")
        return;
      let { slot, id, value, subject } = value31;
      if (equal(slot, "settings.page") && equal(id, "#opened"))
        this.$page();
      if (!equal(slot, "picker.tab"))
        return;
      {
        let value32 = as_str(id);
        if (value32 === "q")
          this.query = value;
        else if (value32 === "provider")
          this.chosen = value.toLowerCase(), this.results = clear(this.results), this.$search();
        else if (value32 === "search")
          this.$search();
        else {
          let other = value32, value33, index;
          if ((value33 = and_then(strip_prefix(other, "g"), (n) => ok(parse(n))), value33 != null) && (index = value33, !0))
            this.$pick(index, subject);
        }
      }
    }
  }
  var plugin = new Gifs;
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
