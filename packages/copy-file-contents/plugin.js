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

  // packages/copy-file-contents/main.js
  var exports_main = {};
  __export(exports_main, {
    CopyFile: () => CopyFile,
    File: () => File,
    MOST_COPIED: () => MOST_COPIED,
    MOST_READ: () => MOST_READ,
    TEXT: () => TEXT,
    decoded: () => decoded,
    extensions: () => extensions,
    fitting: () => fitting,
    is_text: () => is_text,
    payload_size: () => payload_size,
    sized: () => sized
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/copy-file-contents/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copy-file-contents",
    name: "Copy File Contents",
    version: "1.0.1",
    description: "A Copy File Contents row on the menu of a message with a file, which copies a text file's contents to your clipboard without downloading it: source code, logs, JSON, subtitles and the rest. A message with several text files asks which. It can show the file first, turn Windows line endings into plain ones, and copy other files too, as text or as base64. A port of Vencord's CopyFileContents.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copy-file-contents",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copy-file-contents",
    script: "plugin.js",
    limits: { memory_pages: 160 },
    activation: { on: ["menu", "event:room_selected"] },
    permissions: { capabilities: ["clipboard.write", "messages.read", "media.read", "servers.read"] },
    menus: [{ target: "message", icon: "copy", label: "Copy File Contents", action: "copy", when: { has_attachment: !0 } }],
    settings: [
      { key: "preview", type: "bool", label: "Show the file before copying", description: "A window with the start of the file and a Copy button, as Discord's preview has.", default: !1 },
      { key: "unix_lines", type: "bool", label: "Turn Windows line endings into plain ones", default: !1 },
      { key: "extensions", type: "string", label: "More extensions that are text", description: "Comma separated. Common text and code files are known already.", default: "", max_length: 512, placeholder: "cfg2, mcfunction" },
      { key: "any_file", type: "bool", label: "Offer every file, not only text ones", default: !1 },
      {
        key: "binary",
        type: "select",
        label: "A file that isn't text",
        default: "refuse",
        options: [
          { value: "refuse", label: "Don't copy it, and say so" },
          { value: "lossy", label: "Copy what reads as text" },
          { value: "base64", label: "Copy it as base64" }
        ]
      },
      { key: "toast", type: "bool", label: "Say when it is copied", default: !0 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var json_to_string = JSON.stringify;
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
  var div_ceil = (a, b) => Math.ceil(a / b);
  var chars = (x) => iter(Array.from(x));
  var is_char_boundary = (x, i) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]);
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
  var from_utf8 = (a) => decodeUtf8(a, !1), from_utf8_lossy = (a) => decodeUtf8(a, !0), from_utf16 = (a) => String.fromCharCode(...a), alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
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
  var from_be_bytes = (a) => a.reduce((n, x) => n * 256 + x, 0), from_le_bytes = (a) => from_be_bytes([...a].reverse());
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
  }
  var chunks_exact = (a, n) => chunks(a.slice(0, a.length - a.length % n), n);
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
  function code(text5) {
    return cell("code", text5);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/copy-file-contents/main.js
  var MOST_READ = Math.trunc(261120) * 3, MOST_COPIED = 1031936, TEXT = [
    "txt",
    "md",
    "markdown",
    "log",
    "json",
    "json5",
    "jsonc",
    "ndjson",
    "csv",
    "tsv",
    "xml",
    "html",
    "htm",
    "xhtml",
    "css",
    "scss",
    "sass",
    "less",
    "js",
    "mjs",
    "cjs",
    "ts",
    "mts",
    "cts",
    "jsx",
    "tsx",
    "py",
    "pyw",
    "rs",
    "c",
    "h",
    "cc",
    "cpp",
    "cxx",
    "hpp",
    "hh",
    "cs",
    "java",
    "kt",
    "kts",
    "go",
    "rb",
    "php",
    "sh",
    "bash",
    "zsh",
    "fish",
    "ps1",
    "psm1",
    "bat",
    "cmd",
    "ini",
    "cfg",
    "conf",
    "toml",
    "yaml",
    "yml",
    "lua",
    "luau",
    "sql",
    "srt",
    "vtt",
    "ass",
    "diff",
    "patch",
    "gradle",
    "properties",
    "env",
    "gitignore",
    "gitattributes",
    "editorconfig",
    "svg",
    "tex",
    "bib",
    "r",
    "swift",
    "dart",
    "scala",
    "pl",
    "pm",
    "hs",
    "ex",
    "exs",
    "erl",
    "el",
    "clj",
    "vim",
    "nix",
    "zig",
    "asm",
    "s",
    "m",
    "mm",
    "vue",
    "svelte",
    "astro",
    "gd",
    "cmake",
    "mk",
    "makefile",
    "dockerfile",
    "csproj",
    "sln",
    "vcxproj",
    "plist",
    "rst",
    "adoc",
    "org",
    "nfo",
    "lst",
    "graphql",
    "gql",
    "proto",
    "tf",
    "hcl",
    "glsl",
    "hlsl",
    "wgsl",
    "frag",
    "vert",
    "shader",
    "sv",
    "v",
    "vhd",
    "jl",
    "nim",
    "cr",
    "d",
    "f90",
    "pas",
    "lisp",
    "scm",
    "rkt",
    "ml",
    "mli",
    "fs",
    "fsx",
    "vb",
    "groovy",
    "coffee",
    "elm",
    "purs",
    "sol",
    "mdx",
    "rtf",
    "tsv",
    "pem",
    "crt",
    "pub",
    "asc",
    "sub",
    "lrc",
    "cue",
    "m3u",
    "m3u8",
    "reg",
    "inf",
    "url",
    "desktop",
    "service",
    "lock"
  ];
  function is_text(name, kind, more) {
    let lower = name.toLowerCase(), extension = map_or(rsplit_once(lower, "."), as_str(lower), (arg1) => arg1[1]);
    if (contains(TEXT, extension) || iter(more).any((one) => equal(one, extension)))
      return !0;
    return is_some_and(kind, (kind2) => starts_with(kind2, "text/") || contains(kind2, "json") || contains(kind2, "xml") || contains(kind2, "javascript") || contains(kind2, "yaml"));
  }
  function extensions(list) {
    return collect(filter(map(split(list, [",", " ", ";", `
`]), (one) => trim_start_matches(one.trim(), ".").toLowerCase()), (one) => !is_empty(one)));
  }
  function decoded(bytes, binary) {
    {
      let rest = strip_prefix(bytes, [239, 187, 191]);
      if (rest != null)
        return decoded(rest, binary);
    }
    let utf16 = (rest, big) => {
      let units = collect(map(chunks_exact(rest, 2), (pair) => {
        if (big)
          return from_be_bytes([pair[0], pair[1]]);
        else
          return from_le_bytes([pair[0], pair[1]]);
      }));
      return map_err(from_utf16(units), (arg4) => "it says it's UTF-16 but isn't");
    };
    {
      let rest = strip_prefix(bytes, [255, 254]);
      if (rest != null)
        return utf16(rest, !1);
    }
    {
      let rest = strip_prefix(bytes, [254, 255]);
      if (rest != null)
        return utf16(rest, !0);
    }
    {
      let value7 = from_utf8(bytes);
      if (!failed(value7) && (() => !contains(value7, "\x00"))())
        return value7;
      else {
        let value8 = binary;
        if (value8 === "Refuse")
          return error("it isn't text");
        else if (value8 === "Lossy")
          return replace(from_utf8_lossy(bytes), "\x00", "");
        else if (value8 === "Base64")
          return base64_encode(bytes);
      }
    }
  }
  function sized(bytes) {
    let value9 = bytes;
    if (value9 >= 0 && value9 <= 1023)
      return `${bytes} B`;
    else if (value9 >= 1024 && value9 <= 1048575)
      return `${format(bytes / 1024, ".1")} KB`;
    else
      return `${format(bytes / 1048576, ".1")} MB`;
  }
  function payload_size(text) {
    return map_or(json_to_string({ text }), MAX, (out) => len(out));
  }
  function fitting(text) {
    if (payload_size(text) <= MOST_COPIED)
      return text;
    let value10 = [0, len(text)], low = value10[0], high = value10[1];
    while (low < high) {
      let mid = div_ceil(low + high, 2), cut = mid;
      while (!is_char_boundary(text, cut))
        cut -= 1;
      if (payload_size(text.slice(0, cut)) <= MOST_COPIED)
        low = mid;
      else
        high = mid - 1;
    }
    let cut = low;
    while (!is_char_boundary(text, cut))
      cut -= 1;
    let start = text.slice(0, cut);
    {
      let value11 = rfind(start, `
`);
      if (value11 != null && (() => value11 > Math.trunc(cut / 2))()) {
        let line = value11;
        return text.slice(0, line + 1);
      } else
        return start;
    }
  }

  class File {
    name = "";
    bytes = 0;
    media = "";
  }

  class CopyFile {
    host = new Host;
    room = "";
    files = [];
    ready = void 0;
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Which files", [form(["extensions", "any_file", "binary"])]);
      rows = extended(rows, group("Copying", [form(["preview", "unix_lines", "toast"])])), set_slot("settings.page", tree(rows));
    }
    $binary() {
      let value12 = as_str(this.host.string("binary"));
      if (value12 === "lossy")
        return "Lossy";
      else if (value12 === "base64")
        return "Base64";
      else
        return "Refuse";
    }
    $open_room() {
      return clone(this.room);
    }
    $start(message) {
      let room = this.$open_room();
      {
        let answer = this.host.ask("messages.get", { room, message }, "message");
        if (answer != null)
          this.$reply("message", answer);
      }
    }
    $listed(message) {
      try {
        let more = extensions(this.host.string("extensions")), every = this.host.boolean("any_file");
        this.files = collect(filter(filter(iter(as_array(message?.attachments)), (file) => every || is_text(as_str(file?.name) ?? "", as_str(file?.content_type), more)).filter_map((file) => {
          try {
            return Object.assign(new File, {
              name: requireValue(as_str(file?.name)),
              bytes: as_u64(file?.bytes) ?? 0,
              media: requireValue(as_str(file?.media))
            });
          } catch (error) {
            return propagate(error);
          }
        }), (file) => !is_empty(file.media)));
        {
          let value14 = len(this.files);
          if (value14 === 0 && (() => every)())
            toast("That message has no file");
          else if (value14 === 0)
            toast("That message has no text file; turn on Offer every file for others");
          else if (value14 === 1)
            this.$read(0);
          else {
            let rows = [row([title("Copy which file?")])];
            for (let item15 of items(iter(this.files).enumerate())) {
              let index = item15[0], file = item15[1];
              rows = append(rows, row([
                list_row("", clip(file.name, 120), sized(file.bytes), !1, [
                  ghost(`file.${index}`, "Copy")
                ])
              ]));
            }
            dialog(tree(rows));
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $read(index) {
      let value16 = clone(get(this.files, index));
      if (value16 == null)
        return;
      let file = value16;
      if (file.bytes > MOST_READ) {
        dialog(tree([
          row([title(clip(file.name, 120))]),
          row([
            text(`This file is ${sized(file.bytes)}, and Yapfast hands a plugin at most ${sized(MOST_READ)} of a file in one answer, so it can't be copied from here. Open it from the message instead.`)
          ])
        ]));
        return;
      }
      let tag = `file:${index}`;
      {
        let answer = this.host.ask("media.get", { url: file.media }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $got(index, answer) {
      let name = map(get(this.files, index), (file) => clone(file.name)) ?? "", bytes18;
      {
        let value19 = answer;
        if (has(value19, "ok")) {
          let value = value19.ok;
          bytes18 = and_then(as_str(value?.bytes_base64), base64_decode);
        } else if (has(value19, "denied") || has(value19, "error")) {
          let reason = value19.error?.message ?? value19.denied?.reason;
          toast(`Couldn't read ${name}: ${reason}`);
          return;
        } else
          bytes18 = void 0;
      }
      let value20 = bytes18;
      if (value20 == null) {
        toast(`Couldn't read ${name}`);
        return;
      }
      let bytes21 = value20, text22;
      {
        let value23 = decoded(bytes21, this.$binary());
        if (!failed(value23))
          text22 = value23;
        else if (failed(value23)) {
          let why = value23.failure;
          toast(`Couldn't copy ${name}: ${why}; the plugin's settings can copy such files too`);
          return;
        }
      }
      if (this.host.boolean("unix_lines"))
        text22 = replace(text22, `\r
`, `
`);
      if (this.host.boolean("preview")) {
        this.$show(name, text22, !1);
        return;
      }
      this.$copy(name, text22);
    }
    $copy(name, text) {
      let part = fitting(text);
      if (len(part) < len(text)) {
        this.$show(name, text, !0);
        return;
      }
      {
        let value24 = this.host.ask("clipboard.write", { text }, "copy");
        if (value24 != null && has(value24, "denied"))
          this.$show(name, text, !1);
        else if (value24 != null && has(value24, "error")) {
          let message = value24.error?.message ?? value24.denied?.reason;
          toast(`Couldn't copy ${name}: ${message}`);
        } else if (this.host.boolean("toast"))
          toast("Copied to clipboard!");
      }
    }
    $show(name, text, too_big) {
      let rows = [
        row([title(clip(name, 120))]),
        row([code(clip(text, 3000))])
      ], footer = [muted(sized(integer(len(text))))];
      if (too_big) {
        let part = len(fitting(text));
        rows = append(rows, row([
          muted(`File too large to copy whole: the first ${sized(integer(part))} of ${sized(integer(len(text)))} fit in one copy from a plugin.`)
        ])), footer = append(footer, at_end(icon_button("copy.ready", "copy", "Copy the first part")));
      } else
        footer = append(footer, at_end(icon_button("copy.ready", "copy", "Copy File Contents")));
      rows = append(rows, row(footer)), this.ready = [name, text], dialog(tree(rows));
    }
    $reply(tag, answer) {
      if (equal(tag, "message")) {
        let value25 = answer;
        if (has(value25, "ok")) {
          let message = value25.ok;
          this.$listed(message);
        } else if (has(value25, "error") || has(value25, "denied")) {
          let message = value25.error?.message ?? value25.denied?.reason;
          toast(`Couldn't read that message: ${message}`);
        }
      } else {
        let value26, index;
        if ((value26 = and_then(strip_prefix(tag, "file:"), (n) => ok(parse(n))), value26 != null) && (index = value26, !0))
          this.$got(index, answer);
        else {
          let value27, reason;
          if (equal(tag, "copy") && (value27 = answer, has(value27, "denied") || has(value27, "error")) && (reason = value27.error?.message ?? value27.denied?.reason, !0))
            toast(`Couldn't copy: ${reason}`);
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      for (let item28 of items(this.host.absorb(ctx).replies)) {
        let tag = item28[0], answer = item28[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value29;
        if (value29 = event, value29?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value30 = input;
      if (value30?.kind === "widget" && (() => {
        let { slot, id } = value30;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value30;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value30?.kind === "menu" && (() => {
        let { action, target } = value30;
        return equal(action, "copy");
      })()) {
        let { action, target } = value30;
        this.$start(target);
      } else if (value30?.kind === "widget" && (() => {
        let { slot, id } = value30;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value30;
        if (equal(id, "copy.ready")) {
          let value31, name, text;
          if ((value31 = take(this.ready, (v) => this.ready = void 0), value31 != null) && (name = value31[0], !0) && (text = value31[1], !0)) {
            let part = fitting(text);
            this.$copy(name, part);
          }
        } else {
          let value32, index;
          if ((value32 = and_then(strip_prefix(id, "file."), (n) => ok(parse(n))), value32 != null) && (index = value32, !0))
            this.$read(index);
        }
      }
    }
  }
  var plugin = new CopyFile;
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
