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

  // packages/song-link/main.js
  var exports_main = {};
  __export(exports_main, {
    Found: () => Found,
    KEPT: () => KEPT,
    NATIVE: () => NATIVE,
    SERVICES: () => SERVICES,
    SongLink: () => SongLink,
    music_links: () => music_links,
    native_setting: () => native_setting,
    parse: () => parse2,
    service_name: () => service_name,
    setting: () => setting,
    with_prefix: () => with_prefix
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/song-link/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.song-link",
    name: "Song Link",
    version: "1.0.1",
    description: "Under a Spotify, Apple Music, YouTube Music or Tidal link, shows buttons that open the same song on the other streaming services, found through song.link. /songlink looks any music link up. Heads up: each link you see is sent to song.link to be looked up. A port of Equicord's SongLink.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/song-link",
    source: "https://github.com/yapfast/plugins/tree/main/packages/song-link",
    script: "plugin.js",
    limits: {
      memory_pages: 96,
      storage_bytes: 1048576
    },
    activation: {
      on: [
        "decorate",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "network",
        "open.app",
        "storage"
      ],
      network: [
        "api.song.link"
      ],
      schemes: [
        "https",
        "spotify",
        "itunes",
        "music",
        "tidal",
        "deezer",
        "soundcloud",
        "pandora"
      ]
    },
    commands: [
      {
        name: "songlink",
        description: "Find a music link on the other streaming services",
        options: [
          {
            name: "url",
            type: "string",
            required: !0,
            description: "A Spotify, Apple Music, YouTube, Tidal, Deezer or SoundCloud link"
          }
        ]
      }
    ],
    settings: [
      {
        key: "country",
        type: "string",
        label: "User country",
        description: "Country used for lookup (Two letter country code)",
        default: "US",
        max_length: 2,
        pattern: "[A-Za-z]{2}",
        pattern_message: "Two letters."
      },
      {
        key: "metadata",
        type: "bool",
        label: "Include metadata",
        description: "Include the track title and artist name as a header.",
        default: !0
      },
      {
        key: "show_amazon_music",
        type: "bool",
        label: "Amazon Music",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_spotify",
        type: "bool",
        label: "Spotify",
        description: "Show if available",
        default: !0
      },
      {
        key: "native_spotify",
        type: "bool",
        label: "Open Spotify in the desktop app",
        default: !0,
        when: {
          enable: {
            setting: "show_spotify",
            is: !0
          }
        }
      },
      {
        key: "show_itunes",
        type: "bool",
        label: "iTunes",
        description: "Show if available",
        default: !0
      },
      {
        key: "native_itunes",
        type: "bool",
        label: "Open iTunes in the desktop app",
        default: !0,
        when: {
          enable: {
            setting: "show_itunes",
            is: !0
          }
        }
      },
      {
        key: "show_apple_music",
        type: "bool",
        label: "Apple Music",
        description: "Show if available",
        default: !0
      },
      {
        key: "native_apple_music",
        type: "bool",
        label: "Open Apple Music in the desktop app",
        default: !0,
        when: {
          enable: {
            setting: "show_apple_music",
            is: !0
          }
        }
      },
      {
        key: "show_youtube",
        type: "bool",
        label: "YouTube",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_youtube_music",
        type: "bool",
        label: "YouTube Music",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_google",
        type: "bool",
        label: "Google",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_google_store",
        type: "bool",
        label: "Google Music",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_pandora",
        type: "bool",
        label: "Pandora",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_deezer",
        type: "bool",
        label: "Deezer",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_tidal",
        type: "bool",
        label: "Tidal",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_amazon_store",
        type: "bool",
        label: "Amazon Store",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_soundcloud",
        type: "bool",
        label: "SoundCloud",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_napster",
        type: "bool",
        label: "Napster",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_yandex",
        type: "bool",
        label: "Yandex",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_spinrilla",
        type: "bool",
        label: "Spinrilla",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_audius",
        type: "bool",
        label: "Audius",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_audiomack",
        type: "bool",
        label: "Audiomack",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_anghami",
        type: "bool",
        label: "Anghami",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_boomplay",
        type: "bool",
        label: "Boomplay",
        description: "Show if available",
        default: !0
      },
      {
        key: "show_bandcamp",
        type: "bool",
        label: "Bandcamp",
        description: "Show if available",
        default: !0
      },
      {
        key: "native",
        type: "bool",
        label: "Open every service in its desktop app",
        description: "Also the services without their own switch above, when song.link knows their app's address.",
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
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0;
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
  var is_ascii_uppercase = (x) => /^[A-Z]$/.test(char(x));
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
  var trim_matches = (x, p) => trim_start_matches(trim_end_matches(x, p), p);
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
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
  function text(text2) {
    return cell("text", text2);
  }
  function heading(text4) {
    return cell("heading", text4);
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function notice(text69) {
    post("ui.notice", { text: clip(text69, 2000) });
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

  // packages/song-link/main.js
  var KEPT = 150, SERVICES = [
    ["spotify", "Spotify"],
    ["appleMusic", "Apple Music"],
    ["itunes", "iTunes"],
    ["youtubeMusic", "YouTube Music"],
    ["youtube", "YouTube"],
    ["tidal", "Tidal"],
    ["deezer", "Deezer"],
    ["soundcloud", "SoundCloud"],
    ["amazonMusic", "Amazon Music"],
    ["pandora", "Pandora"],
    ["bandcamp", "Bandcamp"],
    ["audius", "Audius"],
    ["google", "Google"],
    ["googleStore", "Google Music"],
    ["amazonStore", "Amazon Store"],
    ["napster", "Napster"],
    ["yandex", "Yandex"],
    ["spinrilla", "Spinrilla"],
    ["audiomack", "Audiomack"],
    ["anghami", "Anghami"],
    ["boomplay", "Boomplay"]
  ], NATIVE = ["spotify", "itunes", "appleMusic"];
  function setting(key) {
    return with_prefix("show_", key);
  }
  function native_setting(key) {
    return with_prefix("native_", key);
  }
  function with_prefix(prefix, key) {
    let out = prefix;
    for (let item1 of items(chars(key))) {
      let c = item1;
      if (is_ascii_uppercase(c))
        out = append(out, "_");
      out = append(out, c.toLowerCase());
    }
    return out;
  }
  function music_links(body) {
    let out = [];
    for (let item2 of items(split(body, (c) => is_whitespace(c) || equal(c, "<") || equal(c, ">") || equal(c, "|")))) {
      let word3 = trim_matches(item2, (c) => equal(c, "(") || equal(c, ")")), spotify = (starts_with(word3, "https://open.spotify.com/track/") || starts_with(word3, "https://play.spotify.com/track/")) && len(word3) > 32, apple = (starts_with(word3, "https://music.apple.com/") || starts_with(word3, "https://itunes.apple.com/")) && contains(word3, "/album/"), ytm = starts_with(word3, "https://music.youtube.com/watch?v="), tidal = starts_with(word3, "https://tidal.com/track/") || starts_with(word3, "https://listen.tidal.com/track/");
      if ((spotify || apple || ytm || tidal) && !contains(out, word3))
        out = append(out, word3);
    }
    return out;
  }
  function parse2(text) {
    try {
      let value = requireValue(ok(json(text))), platforms = requireValue(as_object(value?.linksByPlatform)), found = new Found;
      {
        let value4, entities, value5, entity;
        if ((value4 = as_object(value?.entitiesByUniqueId), value4 != null) && (entities = value4, !0) && (value5 = find(iter(entities), (arg6) => {
          let key = arg6[0];
          return !contains(key, "YOUTUBE");
        }), value5 != null) && (entity = value5[1], !0))
          found.title = as_str(entity?.title) ?? "", found.artist = as_str(entity?.artistName) ?? "";
      }
      for (let item7 of items(platforms)) {
        let key = item7[0], data = item7[1];
        {
          let value8, url;
          if ((value8 = as_str(data?.url), value8 != null) && (url = value8, !0))
            found.links = append(found.links, [
              clone(key),
              url,
              as_str(data?.nativeAppUriDesktop) ?? ""
            ]);
        }
      }
      return !is_empty(found.links) ? found : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function service_name(key) {
    return otherwise(map(find(iter(SERVICES), (arg10) => {
      let k = arg10[0];
      return equal(k, key);
    }), (arg9) => arg9[1]), () => key);
  }

  class Found {
    title = "";
    artist = "";
    links = [];
  }

  class SongLink {
    host = new Host;
    cache = Object.create(null);
    order = [];
    loaded = !1;
    asked = [];
    shown = Object.create(null);
    waiting = [];
    dialog_for = "";
    blocked_until = 0;
    $load() {
      if (!this.loaded) {
        let saved = this.host.get("cache") ?? [];
        for (let item11 of items(saved)) {
          let url = item11[0], found = item11[1];
          this.order = append(this.order, clone(url)), insert(this.cache, url, found);
        }
        this.loaded = !0;
      }
    }
    $remember(url, found) {
      if (insert(this.cache, url, found) == null) {
        this.order = append(this.order, url);
        while (len(this.order) > KEPT) {
          let old = remove(this.order, 0);
          remove(this.cache, old);
        }
      }
      let all = collect(iter(this.order).filter_map((u) => map(get(this.cache, u), (f) => [clone(u), clone(f)])));
      this.host.put("cache", all);
    }
    $lookup(url) {
      if (contains(this.asked, url) || now_ms() < this.blocked_until)
        return;
      insert(this.asked, url);
      let country = this.host.string("country"), country12;
      if (equal(len(country), 2))
        country12 = country.toUpperCase();
      else
        country12 = "US";
      let request = http_HttpRequest_get(`https://api.song.link/v1-alpha.1/links?url=${url_encode(url)}&userCountry=${country12}`);
      {
        let answer = this.host.ask("http.fetch", request, `link:${url}`);
        if (answer != null)
          this.$reply(`link:${url}`, answer);
      }
    }
    $reply(tag, answer) {
      let value14 = strip_prefix(tag, "link:");
      if (value14 == null)
        return;
      let url = value14;
      {
        let value15 = body_text(answer);
        if (!failed(value15) && value15[0] === 200) {
          let text = value15[1], found = parse2(text);
          if (found != null)
            this.$remember(url, found);
        } else if (!failed(value15) && value15[0] === 429)
          this.blocked_until = now_ms() + 60000, remove(this.asked, url);
        else if (!failed(value15)) {
          let status = value15[0];
          log_warn(`song.link answered ${status} for a link`);
        } else if (failed(value15)) {
          let why = value15.failure;
          log_warn(`song.link: ${why}`);
        }
      }
      if (remove(this.waiting, url))
        if (contains_key(this.cache, url))
          this.$dialog(url);
        else if (now_ms() < this.blocked_until)
          notice("Failed to resolve music link: song.link is busy, try again in a minute");
        else
          notice("No alternative platforms found for this link.");
      redecorate();
    }
    $visible(found) {
      let out = collect(clone(filter(iter(found.links), (arg17) => {
        let key = arg17[0];
        return this.host.boolean(setting(key));
      })));
      return sort_by_key(out, (arg18) => {
        let key = arg18[0];
        return iter(SERVICES).position((arg19) => {
          let k = arg19[0];
          return equal(k, key);
        }) ?? 99;
      }), out;
    }
    $card(found, ids) {
      let rows = [];
      if (this.host.boolean("metadata") && !is_empty(found.title)) {
        let head20;
        if (is_empty(found.artist))
          head20 = clone(found.title);
        else
          head20 = `${found.title} - ${found.artist}`;
        rows = append(rows, row([with_icon(heading(head20), "headphones")]));
      }
      let buttons = collect(map(iter(this.$visible(found)), (arg21) => {
        let key = arg21[0];
        return secondary(`${ids}.${key}`, service_name(key));
      }));
      if (!is_empty(buttons))
        rows = append(rows, row(buttons));
      else if (equal(ids, "dlg"))
        rows = append(rows, row([text("No alternative platforms found for this link.")]));
      return tree(rows);
    }
    $dialog(url) {
      let value22 = clone(get(this.cache, url));
      if (value22 == null)
        return;
      let found = value22;
      this.dialog_for = url;
      let tree = this.$card(found, "dlg");
      dialog(tree);
    }
    $open(found, key) {
      let value24 = find(iter(found.links), (arg23) => {
        let k = arg23[0];
        return equal(k, key);
      });
      if (value24 == null)
        return;
      let web = value24[1], native = value24[2], scheme_ok = is_some_and(split(native, ":").next(), (s) => contains(["spotify", "itunes", "music", "tidal", "deezer", "soundcloud", "pandora"], s)), app = this.host.boolean("native") || contains(NATIVE, key) && this.host.boolean(native_setting(key)), target25;
      if (app && !is_empty(native) && scheme_ok)
        target25 = native;
      else
        target25 = web;
      post("open.url", { url: target25 });
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Lookup", [form(["country", "metadata"])]), services = this.$services_keys(), keys = collect(map(iter(services), as_str));
      rows = extended(rows, group("Services", [form(keys)])), rows = extended(rows, group("Desktop app", [form(["native"])])), set_slot("settings.page", tree(rows));
    }
    $services_keys() {
      return collect(map(filter(iter(as_array(yapfast_plugin_default?.settings)).filter_map((s) => as_str(s?.key)), (k) => starts_with(k, "show_") || starts_with(k, "native_")), to_owned));
    }
    $decorate(request) {
      try {
        this.$load();
        let url = requireValue(iter(music_links(request.body)).next());
        insert(this.shown, clone(request.message), clone(url));
        {
          let value26 = clone(get(this.cache, url));
          if (value26 != null) {
            let found = value26;
            {
              let card = this.$card(found, "go");
              if (is_some_and(as_array(card?.rows), is_empty))
                return;
              else
                return Decoration.card(card).$into_answer();
            }
          } else if (value26 == null) {
            this.$lookup(url);
            return;
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$page();
      return;
    }
    $answered(ctx) {
      this.$load();
      for (let item27 of items(this.host.absorb(ctx).replies)) {
        let tag = item27[0], answer = item27[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      this.$load();
      let value28 = input;
      if (value28?.kind !== "widget")
        return;
      let { slot, id, subject } = value28;
      if (equal(slot, "settings.page")) {
        if (equal(id, "#opened"))
          this.$page();
        return;
      }
      let value31 = (() => {
        let key = strip_prefix(id, "go.");
        if (key != null)
          return [clone(get(this.shown, subject)), key];
        else {
          let key = strip_prefix(id, "dlg.");
          if (key != null)
            return [clone(this.dialog_for), key];
          else
            return;
        }
      })(), url = value31[0], key = value31[1];
      {
        let value32, found;
        if ((value32 = and_then(url, (u) => clone(get(this.cache, u))), value32 != null) && (found = value32, !0))
          this.$open(found, key);
      }
    }
    $command(_ctx, command) {
      try {
        this.$load();
        let url = requireValue(command.options.url).trim();
        if (!starts_with(url, "https://"))
          return { failed: { message: "Give it a link that starts with https://" } };
        if (contains_key(this.cache, url))
          return this.$dialog(url), "none";
        return remove(this.asked, url), insert(this.waiting, clone(url)), this.blocked_until = 0, this.$lookup(url), { notice: { text: "This will take a moment…" } };
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new SongLink;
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
