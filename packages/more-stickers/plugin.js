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

  // packages/more-stickers/main.js
  var exports_main = {};
  __export(exports_main, {
    Adding: () => Adding,
    GESTURE_MS: () => GESTURE_MS,
    MOST_PACKS: () => MOST_PACKS,
    MOST_SAVED: () => MOST_SAVED,
    More: () => More,
    PER_PAGE: () => PER_PAGE,
    Sending: () => Sending,
    file_name: () => file_name,
    one_line: () => one_line,
    pack_key: () => pack_key,
    packs_file: () => packs_file,
    search: () => search
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/more-stickers/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.more-stickers",
    name: "More Stickers",
    version: "1.0.1",
    description: "A tab of its own in the emoji and sticker picker with sticker and emoji packs from LINE, added by their store link, and packs from MoreStickers files: search, recently used and favourites, and a pick sends the sticker as a picture, or its link. Heads up: the packs and pictures come from LINE's servers, which see your address. A port of Equicord's MoreStickers.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/more-stickers",
    source: "https://github.com/yapfast/plugins/tree/main/packages/more-stickers",
    script: "plugin.js",
    limits: { memory_pages: 128, storage_bytes: 4194304 },
    activation: { on: ["startup"] },
    permissions: {
      capabilities: ["network", "images.web", "messages.send", "messages.attach", "storage", "files.save", "files.open"],
      network: ["store.line.me", "stickershop.line-scdn.net"]
    },
    settings: [
      {
        key: "when_picked",
        type: "select",
        label: "When you pick a sticker",
        default: "send",
        options: [
          { value: "send", label: "Send it as a picture" },
          { value: "link", label: "Send its link" },
          { value: "insert", label: "Put its link in your message" }
        ]
      },
      {
        key: "size",
        type: "select",
        label: "Sticker size",
        description: "LINE keeps each sticker at two sizes; Large is what LINE's iPhone app shows.",
        default: "large",
        options: [{ value: "large", label: "Large" }, { value: "small", label: "Small" }]
      },
      { key: "animated", type: "bool", label: "Send animated stickers moving", description: "As LINE's animated PNG. Discord may show an animated PNG still, as its first frame.", default: !0 },
      {
        key: "language",
        type: "select",
        label: "Pack names in",
        default: "en",
        options: [{ value: "en", label: "English" }, { value: "ja", label: "Japanese" }, { value: "ko", label: "Korean" }, { value: "zh_TW", label: "Chinese (Traditional)" }, { value: "zh_CN", label: "Chinese (Simplified)" }, { value: "th", label: "Thai" }, { value: "id", label: "Indonesian" }]
      },
      { key: "columns", type: "integer", label: "Stickers in a row", default: 4, min: 2, max: 8 },
      { key: "recent", type: "integer", label: "Recent stickers kept", default: 16, min: 0, max: 48 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
  var is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  var extend_from_slice = extend;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_to_string = JSON.stringify;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  var rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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

  // packages/more-stickers/packs.js
  var CDN = "https://stickershop.line-scdn.net";
  function line_pack(text) {
    let text1 = text.trim(), ok_id = (id) => !is_empty(id) && len(id) <= 40 && bytes(id).all((b) => is_ascii_alphanumeric(b));
    for (let item2 of items([
      ["/stickershop/product/", !1],
      ["/emojishop/product/", !0]
    ])) {
      let shop = item2[0], emoji = item2[1];
      {
        let at = find(text1, shop);
        if (at != null) {
          let host_ok = ends_with(trim_end_matches(trim_start_matches(trim_start_matches(text1.slice(0, at), "https://"), "http://"), "/"), "line.me"), id = split(text1.slice(at + len(shop), void 0), ["/", "?", "#"]).next() ?? "";
          if (host_ok && ok_id(id))
            return (() => {
              if (emoji)
                return { variant: "Emoji", data: id };
              else
                return { variant: "Stickers", data: id };
            })();
          return;
        }
      }
    }
    if (!is_empty(text1) && len(text1) <= 12 && bytes(text1).all((b) => is_ascii_digit(b)))
      return { variant: "Stickers", data: text1 };
    if (equal(len(text1), 24) && bytes(text1).all((b) => is_ascii_hexdigit(b)))
      return { variant: "Emoji", data: text1.toLowerCase() };
    return;
  }
  function line_pack_in_html(html) {
    if (!contains(html, "line.me"))
      return;
    let best = void 0;
    for (let item4 of items([
      ["/stickershop/product/", !1],
      ["/emojishop/product/", !0]
    ])) {
      let shop = item4[0], emoji = item4[1];
      {
        let at = find(html, shop);
        if (at != null) {
          let id = joinText(chars(html.slice(at + len(shop), void 0)).take_while(is_ascii_alphanumeric));
          if (!is_empty(id) && len(id) <= 40 && is_none_or(best, (arg6) => {
            let first = arg6[0];
            return at < first;
          }))
            best = [
              at,
              (() => {
                if (emoji)
                  return { variant: "Emoji", data: id };
                else
                  return { variant: "Stickers", data: id };
              })()
            ];
        }
      }
    }
    return map(best, (arg7) => arg7[1]);
  }
  function meta_url(line) {
    let value8 = line;
    if (value8?.variant === "Stickers") {
      let id = value8.data;
      return `${CDN}/stickershop/v1/product/${id}/iphone/productInfo.meta`;
    } else if (value8?.variant === "Emoji") {
      let id = value8.data;
      return `${CDN}/sticonshop/v1/${id}/sticon/iphone/meta.json`;
    }
  }
  function store_url(line, language) {
    let lang9;
    {
      let value10 = language;
      if (value10 === "zh_TW")
        lang9 = "zh-Hant";
      else if (value10 === "zh_CN")
        lang9 = "zh-Hans";
      else
        lang9 = value10;
    }
    {
      let value11 = line;
      if (value11?.variant === "Stickers")
        return `https://store.line.me/stickershop/product/${value11.data}/${lang9}`;
      else if (value11?.variant === "Emoji")
        return `https://store.line.me/emojishop/product/${value11.data}/${lang9}`;
    }
  }
  function localized(names, language) {
    let keys12;
    {
      let value13 = language;
      if (value13 === "zh_TW")
        keys12 = ["zh_TW", "zh-Hant"];
      else if (value13 === "zh_CN")
        keys12 = ["zh_CN", "zh-Hans"];
      else if (value13 === "id")
        keys12 = ["id", "in"];
      else
        keys12 = [value13];
    }
    for (let item14 of items(iter(keys12).chain(["en"]))) {
      let key = item14;
      {
        let value15, name;
        if ((value15 = filter(as_str(names[key]), (name) => !is_empty(name)), value15 != null) && (name = value15, !0))
          return name;
      }
    }
    return and_then(as_object(names), (all) => values(all).find_map(as_str)) ?? "";
  }
  function sticker_pack(id, meta, language) {
    try {
      let stickers = requireValue(as_array(meta?.stickers)), kind = as_str(meta?.stickerResourceType) ?? "STATIC", moving = equal(meta?.hasAnimation, !0) || contains(kind, "ANIMATION") || contains(kind, "POPUP"), pack = `line:${id}`, list = collect(iter(stickers).filter_map((sticker) => {
        let sid16;
        {
          let value17 = sticker?.id;
          if (typeof value17 === "number")
            sid16 = to_string(value17);
          else if (typeof value17 === "string")
            sid16 = clone(value17);
          else
            return;
        }
        let base = `${CDN}/stickershop/v1/sticker/${sid16}/iPhone`, anim18;
        if (contains(kind, "POPUP"))
          anim18 = `${base}/sticker_popup.png`;
        else if (moving)
          anim18 = `${base}/sticker_animation@2x.png`;
        else
          anim18 = "";
        return Object.assign(new Sticker, {
          id: clone(sid16),
          title: sid16,
          image: `${base}/sticker@2x.png`,
          anim: anim18,
          pack: clone(pack)
        });
      }));
      return Object.assign(new Pack, {
        id: pack,
        title: localized(meta?.title, language),
        author: localized(meta?.author, language),
        logo: `${CDN}/stickershop/v1/product/${id}/LINEStorePC/main.png`,
        stickers: list
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function emoji_pack(id, meta, title) {
    try {
      let orders = requireValue(as_array(meta?.orders)), pack = `line-emoji:${id}`, stickers = collect(map(iter(orders).filter_map(as_str), (order) => Object.assign(new Sticker, {
        id: `${id}:${order}`,
        title: as_str(meta?.altTexts[order]) ?? order,
        image: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/${order}.png`,
        anim: "",
        pack: clone(pack)
      })));
      return Object.assign(new Pack, {
        id: pack,
        title: (() => {
          if (is_empty(title))
            return `LINE emoji ${id}`;
          else
            return title;
        })(),
        author: "",
        logo: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/tab_on.png`,
        stickers
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function unescape(text) {
    return replace(replace(replace(replace(replace(replace(text, "&quot;", '"'), "&#39;", "'"), "&#x27;", "'"), "&lt;", "<"), "&gt;", ">"), "&amp;", "&");
  }
  function page_title(html) {
    let value19 = find(html, 'property="og:title"');
    if (value19 == null)
      return "";
    let at = value19, tag_start = rfind(html.slice(0, at), "<") ?? 0, tag_end = map(find(html.slice(at, void 0), ">"), (end) => at + end) ?? len(html), tag = html.slice(tag_start, tag_end), value20 = find(tag, 'content="');
    if (value20 == null)
      return "";
    let content = value20, value = tag.slice(content + 9, void 0), value21 = split(value, '"').next() ?? "", title = unescape(value21), title22 = split(title, " – LINE").next() ?? title;
    return (split(title22, " - LINE").next() ?? title22).trim();
  }
  function small(url) {
    return replace(url, "@2x.", ".");
  }
  function reachable(url) {
    return starts_with(url, "https://stickershop.line-scdn.net/") || starts_with(url, "https://store.line.me/");
  }
  function import_(text) {
    try {
      let value = requireValue(map_err(json(text), (error) => `it isn't JSON: ${error}`)), list23;
      {
        let value24 = value;
        if (Array.isArray(value24))
          list23 = value24;
        else if (object(value24))
          list23 = [value24];
        else
          return error("it holds no sticker pack");
      }
      let packs = [];
      for (let item25 of items(list23)) {
        let item = item25, id = as_str(item?.id) ?? "", stickers = collect(iter(as_array(item?.stickers)).filter_map((sticker) => {
          try {
            let image = requireValue(filter(as_str(sticker?.image), (image) => starts_with(image, "https://"))), moving = equal(sticker?.isAnimated, !0);
            return Object.assign(new Sticker, {
              id: as_str(sticker?.id) ?? image,
              title: as_str(sticker?.title) ?? "",
              anim: (() => {
                if (moving)
                  return clone(image);
                else
                  return "";
              })(),
              image,
              pack: clone(id)
            });
          } catch (error) {
            return propagate(error);
          }
        }));
        if (is_empty(id) || is_empty(stickers))
          continue;
        let author26;
        {
          let value27 = item?.author;
          if (typeof value27 === "string")
            author26 = clone(value27);
          else
            author26 = as_str(value27?.name) ?? "";
        }
        let logo = otherwise(map(as_str(item?.logo?.image) ?? as_str(item?.logo), to_owned), () => clone(stickers[0].image));
        packs = append(packs, Object.assign(new Pack, {
          title: filter(as_str(item?.title), (t) => !equal(t, "null")) ?? id,
          id,
          author: author26,
          logo,
          stickers
        }));
      }
      if (is_empty(packs))
        return error("it holds no sticker pack with pictures");
      return packs;
    } catch (error) {
      return propagate(error);
    }
  }
  function export_(packs) {
    let as_sticker = (sticker) => {
      let moving = !is_empty(sticker.anim);
      return {
        id: sticker.id,
        image: (() => {
          if (moving)
            return sticker.anim;
          else
            return sticker.image;
        })(),
        title: sticker.title,
        stickerPackId: sticker.pack,
        isAnimated: moving
      };
    }, list = collect(map(iter(packs), (pack) => ({
      id: pack.id,
      title: pack.title,
      author: { name: pack.author },
      logo: { id: `${pack.id}:logo`, image: pack.logo, title: pack.title, stickerPackId: pack.id },
      stickers: collect(map(iter(pack.stickers), as_sticker))
    })));
    return json_to_string(list) ?? "";
  }

  class Sticker {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.anim))
        delete result.anim;
      return result;
    }
    id = "";
    title = "";
    image = "";
    anim = "";
    pack = "";
  }

  class Pack {
    id = "";
    title = "";
    author = "";
    logo = "";
    stickers = [];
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function toggle(id, text12, checked) {
    return { kind: "toggle", id, text: clip(text12, 64), checked };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function textarea(id, label, value) {
    return { kind: "textarea", id, text: clip(label, 64), value };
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
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small2(cell32) {
    return cell32.small = !0, cell32;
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }
  function toast_with(text66, room, id) {
    let payload = { text: clip(text66, 400), id };
    {
      let room68 = room;
      if (room68 != null)
        payload.room = room68;
    }
    post("ui.toast", payload);
  }

  // packages/more-stickers/main.js
  var PER_PAGE = 40, MOST_PACKS = 24, GESTURE_MS = 4500, MOST_SAVED = 757760;
  function file_name(sticker, url) {
    let base1;
    if (is_empty(sticker.title.trim()))
      base1 = clone(sticker.id);
    else
      base1 = clone(sticker.title);
    let base2 = joinText(map(chars(base1), (c) => {
      if (is_alphanumeric(c) || equal(c, "-") || equal(c, "_"))
        return c;
      else
        return "_";
    }).take(60)), ext = otherwise(filter(map(and_then(split(url, ["?", ";", "#"]).next(), (path) => rsplit_once(path, ".")), (arg4) => arg4[1].toLowerCase()), (ext) => (() => {
      let value3 = as_str(ext);
      if (value3 === "png" || value3 === "gif" || value3 === "jpg" || value3 === "jpeg" || value3 === "webp")
        return !0;
      else
        return !1;
    })()), () => "png");
    return `${(() => {
      if (is_empty(base2))
        return "sticker";
      else
        return base2;
    })()}.${ext}`;
  }
  function search(packs, query) {
    let query5 = query.trim().toLowerCase();
    if (is_empty(query5))
      return [];
    return collect(iter(packs).flat_map((pack) => {
      let pack_hit = contains(pack.title.toLowerCase(), query5), query6 = clone(query5);
      return filter(iter(pack.stickers), (sticker) => pack_hit || contains(sticker.title.toLowerCase(), query6));
    }).take(200));
  }
  function one_line(text, most) {
    if (chars(text).count() <= most)
      return replace(text, " ", " ");
    let cut = joinText(chars(text).take(saturating_sub(most, 1)));
    return replace(`${cut.trimEnd()}…`, " ", " ");
  }
  function pack_key(id) {
    return `pack.${joinText(map(chars(id), (c) => {
      if (is_ascii_alphanumeric(c) || equal(c, "-") || equal(c, "_"))
        return c;
      else
        return "_";
    }))}`;
  }
  function packs_file(sticker, url) {
    return file_name(sticker, url);
  }

  class Adding {
    line = void 0;
    meta = void 0;
  }

  class Sending {
    room = "";
    name = "";
    file = void 0;
    body = void 0;
  }

  class More {
    host = new Host;
    packs = [];
    recent = [];
    favourites = [];
    view = void 0;
    query = "";
    searching = !1;
    page = 0;
    star_mode = !1;
    status = "";
    page_open = !1;
    link = "";
    html = "";
    page_status = "";
    adding = void 0;
    reading = void 0;
    sending = void 0;
    asked_at = 0;
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $load() {
      let ids = this.host.get("packs") ?? [];
      this.packs = collect(iter(ids).filter_map((id) => this.host.get(pack_key(id)))), this.recent = this.host.get("recent") ?? [], this.favourites = this.host.get("favourites") ?? [], this.view = (() => {
        if (is_empty(this.recent) && !is_empty(this.packs))
          return { variant: "Pack", data: 0 };
        else
          return "Recent";
      })();
    }
    $keep_packs() {
      let ids = collect(map(iter(this.packs), (pack) => clone(pack.id)));
      this.host.put("packs", ids);
    }
    $add_pack(pack) {
      let key = pack_key(pack.id);
      this.host.put(key, pack);
      {
        let value8 = iter(this.packs).position((known) => equal(known.id, pack.id));
        if (value8 != null) {
          let at = value8;
          this.packs[at] = pack;
        } else if (value8 == null)
          this.packs = append(this.packs, pack);
      }
      this.$keep_packs();
    }
    $remove_pack(index) {
      if (index >= len(this.packs))
        return;
      let pack = remove(this.packs, index);
      this.host.remove(pack_key(pack.id)), retain(this.recent, (sticker) => !equal(sticker.pack, pack.id));
      let recent = clone(this.recent);
      this.host.put("recent", recent), this.$keep_packs(), this.view = "Recent", this.page = 0;
    }
    $shown() {
      if (this.searching) {
        let found = search(this.packs, this.query);
        return [`Stickers matching “${this.query.trim()}”`, collect(clone(iter(found)))];
      }
      {
        let value9 = clone(this.view) ?? "Recent";
        if (value9 === "Recent")
          return ["Recently used", clone(this.recent)];
        else if (value9 === "Favourites")
          return ["Favourites", clone(this.favourites)];
        else if (value9?.variant === "Pack") {
          let index = value9.data;
          {
            let value10 = get(this.packs, index);
            if (value10 != null) {
              let pack = value10;
              return [
                (() => {
                  if (is_empty(pack.author))
                    return clone(pack.title);
                  else
                    return `${pack.title} · ${pack.author}`;
                })(),
                clone(pack.stickers)
              ];
            } else if (value10 == null)
              return ["Recently used", clone(this.recent)];
          }
        }
      }
    }
    $draw_tab() {
      let rows = [
        row([
          input("q", "Search stickers", this.query),
          tip(toggle("star", "Pick favourites", this.star_mode), "While on, a click stars a sticker or takes its star away instead of sending it")
        ])
      ], view = clone(this.view) ?? "Recent", nav = [
        {
          kind: "tile",
          id: "view.recent",
          text: "Recent",
          icon: "clock",
          width: 64,
          height: 48,
          selected: equal(view, "Recent") && !this.searching
        },
        {
          kind: "tile",
          id: "view.favs",
          text: "Starred",
          icon: "star",
          width: 64,
          height: 48,
          tooltip: "Favourites",
          selected: equal(view, "Favourites") && !this.searching
        }
      ];
      for (let item11 of items(iter(this.packs).enumerate().take(MOST_PACKS))) {
        let index = item11[0], pack = item11[1], tile = {
          kind: "tile",
          id: `view.p${index}`,
          text: one_line(pack.title, 6),
          width: 64,
          height: 48,
          tooltip: clip(pack.title, 200)
        };
        if (reachable(pack.logo))
          tile.src = pack.logo;
        if (equal(view, { variant: "Pack", data: index }) && !this.searching)
          tile.selected = !0;
        nav = append(nav, tile);
      }
      if (rows = append(rows, row([grid(8, nav)])), !is_empty(this.status))
        rows = append(rows, row([muted(this.status)]));
      let value12 = this.$shown(), title = value12[0], stickers = value12[1];
      if (rows = append(rows, row([caption(title)])), is_empty(this.packs))
        rows = append(rows, row([
          empty_state("sticker", "No packs yet", "Add LINE sticker and emoji packs by their store link on this plugin's settings page.")
        ]));
      else if (is_empty(stickers)) {
        let value13 = (() => {
          if (this.searching)
            return ["search", "No stickers match", "Try other words."];
          else if (equal(view, "Favourites"))
            return [
              "star",
              "No favourites yet",
              "Turn on Pick favourites and click stickers to star them."
            ];
          else
            return ["history", "No recent stickers", "Stickers you send show here."];
        })(), icon = value13[0], what = value13[1], how = value13[2];
        rows = append(rows, row([empty_state(icon, what, how)]));
      }
      let pages = Math.max(div_ceil(len(stickers), PER_PAGE), 1), page = Math.min(this.page, pages - 1), columns = integer(clamp(this.host.integer("columns"), 2, 8)), cells = collect(map(iter(stickers).enumerate().skip(page * PER_PAGE).take(PER_PAGE), (arg14) => {
        let index = arg14[0], sticker = arg14[1], starred = iter(this.favourites).any((fav) => equal(fav.id, sticker.id) && equal(fav.pack, sticker.pack)), named15;
        if (is_empty(sticker.title.trim()) || bytes(sticker.title).all((b) => is_ascii_digit(b)))
          named15 = map_or_else(find(iter(this.packs), (pack) => equal(pack.id, sticker.pack)), () => "Sticker", (pack) => clone(pack.title));
        else
          named15 = clone(sticker.title);
        let tile = {
          kind: "tile",
          id: `s.${index}`,
          text: clip(named15, 12),
          width: 72,
          tooltip: clip(`${(() => {
            if (starred)
              return "⭐ ";
            else
              return "";
          })()}${named15}`, 200)
        };
        if (reachable(sticker.image))
          tile.src = small(sticker.image);
        if (this.star_mode && starred)
          tile.selected = !0;
        return tile;
      }));
      if (!is_empty(cells))
        rows = append(rows, row([grid(columns, cells)]));
      if (pages > 1)
        rows = append(rows, row([
          small2(secondary("page.prev", "Back")),
          muted(`Page ${page + 1} of ${pages}`),
          small2(secondary("page.next", "More"))
        ]));
      set_slot("picker.tab", tree(rows));
    }
    $draw_page() {
      if (!this.page_open)
        return;
      let tab = (label, rows) => ({ label, rows }), add_url = [
        row([heading("Add sticker pack from URL")]),
        row([muted("Currently LINE stickers/emojis supported only.")]),
        row([
          input("link", "Sticker Pack URL", this.link),
          small2(primary("add", "Insert"))
        ])
      ], add_html = [
        row([heading("Add sticker pack from HTML")]),
        row([
          muted("When encountering errors while adding a sticker pack, you can try to add it using the HTML source code of the sticker pack page. This applies to stickers which are region locked / OS locked / etc.")
        ]),
        row([
          textarea("html", "Paste HTML here", this.html),
          small2(primary("add.html", "Insert from HTML"))
        ])
      ], add_file = [
        row([heading("Add sticker pack from file")]),
        row([
          muted("MoreStickers' .stickerpack and .stickerpacks files, such as MoreStickersConverter's Telegram packs.")
        ]),
        row([small2(primary("import", "Open sticker pack file"))])
      ], misc = [
        row([heading("Misc tools")]),
        row([small2(primary("export", "Export sticker packs"))])
      ], rows = group("Stickers", [row([settings_form([])])]);
      if (rows = extended(rows, group("Packs", [
        row([
          {
            kind: "tabs",
            id: "packs.tab",
            tabs: [
              tab("Add from URL", add_url),
              tab("Add from HTML", add_html),
              tab("Add from File", add_file),
              tab("Misc", misc)
            ]
          }
        ])
      ])), !is_empty(this.page_status))
        rows = append(rows, row([muted(this.page_status)]));
      if (rows = append(rows, row([caption("Stickers management")])), is_empty(this.packs))
        rows = append(rows, row([
          empty_state("sticker", "No sticker packs yet", "Add one from a LINE store link, its page's HTML or a file above.")
        ]));
      else {
        let tiles = collect(map(iter(this.packs).enumerate(), (arg16) => {
          let index = arg16[0], pack = arg16[1], tile = {
            kind: "tile",
            text: clip(pack.title, 24),
            width: 96,
            tooltip: `${len(pack.stickers)} stickers${(() => {
              if (is_empty(pack.author))
                return "";
              else
                return ` · ${pack.author}`;
            })()}`
          };
          if (reachable(pack.logo))
            tile.src = pack.logo;
          return grid(1, [tile, small2(ghost(`remove.${index}`, "Remove"))]);
        }));
        rows = append(rows, row([grid(6, tiles)]));
      }
      let tree2 = tree(rows);
      set_slot("settings.page", tree2);
    }
    $redraw() {
      this.$draw_tab(), this.$draw_page();
    }
    $start_add() {
      let value17 = line_pack(this.link);
      if (value17 == null)
        return this.page_status = "That isn't a LINE store link of a sticker or emoji pack.", this.$draw_page();
      let line = value17;
      this.page_status = "Reading the pack from LINE…", this.adding = Object.assign(new Adding, { line: clone(line), meta: void 0 }), this.$draw_page(), this.$ask("http.fetch", http_HttpRequest_get(meta_url(line)), "meta");
    }
    $added(pack) {
      let title = clone(pack.title), count = len(pack.stickers), index = iter(this.packs).position((known) => equal(known.id, pack.id));
      this.$add_pack(pack), this.page_status = `Added ${title}, ${count} stickers.`, this.link = clear(this.link), this.adding = void 0, this.view = { variant: "Pack", data: index ?? len(this.packs) - 1 }, this.searching = !1, this.page = 0, toast("Sticker Pack added"), this.$redraw();
    }
    $pick(index, room) {
      let stickers = this.$shown()[1], value19 = clone(get(stickers, index));
      if (value19 == null)
        return;
      let sticker = value19;
      if (this.star_mode) {
        {
          let value20 = iter(this.favourites).position((fav) => equal(fav.id, sticker.id) && equal(fav.pack, sticker.pack));
          if (value20 != null) {
            let at = value20;
            remove(this.favourites, at);
          } else if (value20 == null)
            this.favourites = append(this.favourites, sticker);
        }
        let favourites = clone(this.favourites);
        return this.host.put("favourites", favourites), this.$draw_tab();
      }
      let most = integer(clamp(this.host.integer("recent"), 0, 48));
      retain(this.recent, (known) => !(equal(known.id, sticker.id) && equal(known.pack, sticker.pack))), insert(this.recent, 0, clone(sticker)), truncate(this.recent, most);
      let recent = clone(this.recent);
      this.host.put("recent", recent);
      let url21;
      if (this.host.boolean("animated") && !is_empty(sticker.anim))
        url21 = clone(sticker.anim);
      else
        url21 = clone(sticker.image);
      let url22;
      if (equal(this.host.string("size"), "small"))
        url22 = small(url21);
      else
        url22 = url21;
      let how = this.host.string("when_picked");
      if (equal(how, "send") && !reachable(url22))
        this.status = "That sticker's picture is on a site this plugin doesn't reach, so its link was sent.", how = "link";
      {
        let value23 = as_str(how);
        if (value23 === "insert")
          post("composer.insert", { room, text: `${url22} ` });
        else if (value23 === "link")
          post("messages.send", { room, body: url22 });
        else
          this.asked_at = now_ms(), this.status = `Sending ${sticker.title}…`, this.sending = Object.assign(new Sending, {
            room,
            name: packs_file(sticker, url22),
            file: void 0,
            body: void 0
          }), this.$ask("http.fetch", http_HttpRequest_get(url22), "sticker");
      }
      this.$draw_tab();
    }
    $send_now() {
      let value24 = this.sending;
      if (value24 == null)
        return;
      let sending = value24, value25 = clone(sending.file);
      if (value25 == null)
        return;
      let file = value25, payload = { room: sending.room, body: "", attachments: [file] };
      this.$ask("messages.attach", payload, "attached");
    }
    $reply(tag, answer) {
      let value26 = tag;
      if (value26 === "meta") {
        let value27 = clone(this.adding);
        if (value27 == null)
          return;
        let adding = value27, meta28;
        {
          let value29 = body_text(answer);
          if (!failed(value29) && value29[0] === 200) {
            let text = value29[1];
            meta28 = ok(json(text));
          } else if (!failed(value29) && (value29[0] === 404 || value29[0] === 403))
            return this.page_status = "LINE has no pack at that link (or it isn't sold in any region).", this.adding = void 0, this.$draw_page();
          else if (!failed(value29)) {
            let status = value29[0];
            return this.page_status = `LINE answered ${status}.`, this.adding = void 0, this.$draw_page();
          } else if (failed(value29)) {
            let why = value29.failure;
            return this.page_status = `Couldn't reach LINE: ${why}`, this.adding = void 0, this.$draw_page();
          }
        }
        let value30 = meta28;
        if (value30 == null)
          return this.page_status = "LINE's answer wasn't a pack list.", this.adding = void 0, this.$draw_page();
        let meta31 = value30;
        {
          let value32 = adding.line;
          if (value32?.variant === "Stickers") {
            let id = value32.data;
            {
              let value33 = sticker_pack(id, meta31, this.host.string("language"));
              if (value33 != null) {
                let pack = value33;
                this.$added(pack);
              } else if (value33 == null)
                this.page_status = "LINE's pack list had no stickers.", this.adding = void 0, this.$draw_page();
            }
          } else if (value32?.variant === "Emoji") {
            this.adding = Object.assign(clone(adding), { meta: meta31 });
            let url = store_url(adding.line, this.host.string("language"));
            this.$ask("http.fetch", http_HttpRequest_get(url), "title");
          }
        }
      } else if (value26 === "title") {
        let value34 = clone(this.adding);
        if (!(value34 != null && value34.line?.variant === "Emoji" && value34.meta != null))
          return;
        let id = value34.line.data, meta = value34.meta, title35;
        {
          let value36 = body_text(answer);
          if (!failed(value36) && value36[0] === 200) {
            let html = value36[1];
            title35 = page_title(html);
          } else
            title35 = "";
        }
        {
          let value37 = emoji_pack(id, meta, title35);
          if (value37 != null) {
            let pack = value37;
            this.$added(pack);
          } else if (value37 == null)
            this.page_status = "LINE's emoji list was empty.", this.adding = void 0, this.$draw_page();
        }
      } else if (value26 === "sticker") {
        let value38 = this.sending;
        if (value38 == null)
          return;
        let sending = value38, value39;
        {
          let value40 = answer;
          if (has(value40, "ok") && (() => {
            let value = value40.ok;
            return contains(range(200, 300), as_u64(value?.status) ?? 0);
          })())
            value39 = value40.ok;
          else if (has(value40, "ok")) {
            let value = value40.ok;
            return this.status = `LINE answered ${value?.status} for that sticker.`, this.sending = void 0, this.$draw_tab();
          } else if (has(value40, "denied") || has(value40, "error")) {
            let reason = value40.error?.message ?? value40.denied?.reason;
            return this.status = `Couldn't fetch the sticker: ${reason}`, this.sending = void 0, this.$draw_tab();
          } else
            return;
        }
        let name = clone(sending.name);
        {
          let encoded = as_str(value39?.body_base64);
          if (encoded != null)
            sending.file = { name, bytes_base64: encoded };
          else {
            let body = as_u64(value39?.body_id);
            if (body != null)
              sending.file = { name, body }, sending.body = body;
            else
              return this.status = "LINE sent an empty sticker.", this.sending = void 0, this.$draw_tab();
          }
        }
        if (saturating_sub(now_ms(), this.asked_at) <= GESTURE_MS)
          this.$send_now();
        else
          this.$ask_click();
      } else if (value26 === "attached") {
        let value43 = answer;
        if (has(value43, "ok")) {
          {
            let value44, body;
            if ((value44 = and_then(take(this.sending, (v) => this.sending = void 0), (sending) => sending.body), value44 != null) && (body = value44, !0))
              post("http.release", { body });
          }
          this.status = clear(this.status), this.$draw_tab();
        } else if (has(value43, "denied") && (() => {
          let reason = value43.error?.message ?? value43.denied?.reason;
          return contains(reason, "gesture") || contains(reason, "click") || contains(reason, "background");
        })()) {
          let reason = value43.error?.message ?? value43.denied?.reason;
          this.$ask_click();
        } else if (has(value43, "denied") || has(value43, "error")) {
          let reason = value43.error?.message ?? value43.denied?.reason;
          {
            let value45, body;
            if ((value45 = and_then(take(this.sending, (v) => this.sending = void 0), (sending) => sending.body), value45 != null) && (body = value45, !0))
              post("http.release", { body });
          }
          this.status = `Couldn't send the sticker: ${reason}`, toast(this.status), this.$draw_tab();
        }
      } else if (value26 === "opened" || value26 === "read")
        this.$import_reply(tag, answer);
      else if (value26 === "saved") {
        let value46 = answer;
        if (has(value46, "ok") && (() => {
          let value = value46.ok;
          return equal(value?.saved, !0);
        })()) {
          let value = value46.ok;
          toast("Sticker Packs exported");
        } else if (has(value46, "denied") || has(value46, "error")) {
          let reason = value46.error?.message ?? value46.denied?.reason;
          toast(`Couldn't export: ${reason}`);
        }
      }
    }
    $ask_click() {
      let name = map(this.sending, (sending) => clone(sending.name)) ?? "";
      this.status = `${name} is ready: click the toast to send it.`, toast_with(`Click here to send ${name}`, void 0, "send"), this.$draw_tab();
    }
    $import_reply(tag, answer) {
      let value47;
      {
        let value48 = answer;
        if (has(value48, "ok"))
          value47 = value48.ok;
        else if (value48 === "unsupported")
          return this.page_status = "This Yapfast can't open files for plugins yet.", this.$draw_page();
        else if (has(value48, "denied") || has(value48, "error")) {
          let reason = value48.error?.message ?? value48.denied?.reason;
          return this.page_status = `Couldn't import: ${reason}`, this.reading = void 0, this.$draw_page();
        } else if (has(value48, "pending"))
          return;
      }
      if (equal(tag, "opened")) {
        if (!equal(value47?.opened, !0))
          return;
        let value49 = as_u64(value47?.body);
        if (value49 == null)
          return;
        let body = value49;
        return this.reading = [body, []], this.$read_more();
      }
      let value50 = take(this.reading, (v) => this.reading = void 0);
      if (value50 == null)
        return;
      let body = value50[0], bytes = value50[1], piece = and_then(as_str(value47?.data_base64), base64_decode) ?? "";
      if (extend_from_slice(bytes, piece), equal(value47?.eof, !0) || is_empty(piece)) {
        post("http.release", { body });
        {
          let value51 = import_(from_utf8_lossy(bytes));
          if (!failed(value51)) {
            let list = value51;
            {
              let count = len(list);
              for (let item52 of items(list)) {
                let pack = item52;
                this.$add_pack(pack);
              }
              this.page_status = `Imported ${count} pack${(() => {
                if (equal(count, 1))
                  return "";
                else
                  return "s";
              })()}.`, toast("Sticker Packs added");
            }
          } else if (failed(value51)) {
            let why = value51.failure;
            this.page_status = `Couldn't import: ${why}`;
          }
        }
        return this.$redraw();
      }
      this.reading = [body, bytes], this.$read_more();
    }
    $read_more() {
      let value53 = this.reading;
      if (value53 == null)
        return;
      let body = value53[0], bytes = value53[1], payload = { body, offset: len(bytes), length: 524288 };
      this.$ask("http.read", payload, "read");
    }
    $tab_input(id, value, subject) {
      {
        let value54 = id;
        if (value54 === "q")
          this.query = value, this.searching = !is_empty(this.query.trim()), this.page = 0;
        else if (value54 === "search")
          this.searching = !is_empty(this.query.trim()), this.page = 0;
        else if (value54 === "star")
          this.star_mode = !this.star_mode;
        else if (value54 === "view.recent")
          this.$set_view("Recent");
        else if (value54 === "view.favs")
          this.$set_view("Favourites");
        else if (value54 === "page.prev")
          this.page = saturating_sub(this.page, 1);
        else if (value54 === "page.next") {
          let stickers = this.$shown()[1];
          if ((this.page + 1) * PER_PAGE < len(stickers))
            this.page += 1;
        } else {
          let value56, index;
          if ((value56 = and_then(strip_prefix(id, "view.p"), (n) => ok(parse(n))), value56 != null) && (index = value56, !0))
            this.$set_view({ variant: "Pack", data: index });
          else {
            let value57, index;
            if ((value57 = and_then(strip_prefix(id, "s."), (n) => ok(parse(n))), value57 != null) && (index = value57, !0))
              return this.$pick(index, subject);
            else
              return;
          }
        }
      }
      this.$draw_tab();
    }
    $set_view(view) {
      this.view = view, this.searching = !1, this.query = clear(this.query), this.page = 0;
    }
    $page_input(id, value) {
      let value58 = id;
      if (value58 === "#opened")
        this.page_open = !0, this.$draw_page();
      else if (value58 === "link")
        this.link = value;
      else if (value58 === "add")
        this.$start_add();
      else if (value58 === "html")
        this.html = value;
      else if (value58 === "add.html") {
        let value59 = line_pack_in_html(this.html);
        if (value59 != null) {
          let line = value59;
          this.html = clear(this.html), this.link = (() => {
            let value60 = line;
            if (value60?.variant === "Stickers")
              return `https://store.line.me/stickershop/product/${value60.data}/en`;
            else if (value60?.variant === "Emoji")
              return `https://store.line.me/emojishop/product/${value60.data}/en`;
          })(), this.$start_add();
        } else if (value59 == null)
          this.page_status = "That HTML isn't a LINE sticker or emoji pack's page.", this.$draw_page();
      } else if (value58 === "import")
        this.$ask("files.open", {
          title: "Add sticker packs from a MoreStickers file",
          extensions: ["stickerpack", "stickerpacks", "json"]
        }, "opened");
      else if (value58 === "export") {
        let text = export_(this.packs);
        if (len(text) > MOST_SAVED)
          return this.page_status = `The packs come to ${Math.trunc(len(text) / 1024)} KB, more than one save carries (about 740 KB).`, this.$draw_page();
        this.$ask("files.save", { name: "MoreStickers.stickerpacks", text }, "saved");
      } else {
        let value63, index;
        if ((value63 = and_then(strip_prefix(id, "remove."), (n) => ok(parse(n))), value63 != null) && (index = value63, !0))
          this.$remove_pack(index), toast("Sticker Pack deleted"), this.$redraw();
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$load(), this.$draw_tab();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw_tab();
      for (let item64 of items(answers.replies)) {
        let tag = item64[0], answer = item64[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value65 = input;
      if (value65?.kind === "widget" && (() => {
        let { slot, id, value, subject } = value65;
        return equal(slot, "picker.tab");
      })()) {
        let { slot, id, value, subject } = value65;
        this.$tab_input(id, value, subject);
      } else if (value65?.kind === "widget" && (() => {
        let { slot, id, value } = value65;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value65;
        this.$page_input(id, value);
      } else if (value65?.kind === "clicked" && (() => {
        let id = value65.id;
        return equal(id, "send");
      })()) {
        let id = value65.id;
        this.asked_at = now_ms(), this.$send_now();
      }
    }
  }
  var plugin = new More;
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
    }
  });
})();
