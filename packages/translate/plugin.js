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

  // packages/translate/main.js
  var exports_main = {};
  __export(exports_main, {
    Asked: () => Asked,
    DETECT: () => DETECT,
    KEPT: () => KEPT,
    LANGUAGE_KEYS: () => LANGUAGE_KEYS,
    Purpose: () => Purpose,
    SECTIONS: () => SECTIONS,
    SHOWN: () => SHOWN,
    Translate: () => Translate,
    deepl: () => deepl,
    deepl_at: () => deepl_at,
    google: () => google,
    kagi: () => kagi,
    language_code: () => language_code,
    language_options: () => language_options,
    language_prefix: () => language_prefix,
    protect: () => protect,
    read_answer: () => read_answer,
    restore: () => restore,
    with_original: () => with_original
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/translate/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.translate",
    name: "Translate",
    version: "1.0.2",
    description: "Translate any message from its menu, and your own draft before you send it, with Google Translate or DeepL. The translation shows in a dialog and under the message. Pick the languages, the service and how it's shown. A port of Vencord's Translate and BetterDiscord's Translator. Similar: Message Translate (translates every message you read, without a click).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/translate",
    source: "https://github.com/yapfast/plugins/tree/main/packages/translate",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["startup", "event:room_selected", "decorate", "menu", "command"] },
    permissions: { capabilities: ["network", "messages.read", "servers.read", "storage", "keybinds"], network: ["api-free.deepl.com", "api.deepl.com", "translate.googleapis.com", "translate.kagi.com"] },
    menus: [
      { target: "message", label: "Translate", icon: "translate", action: "translate" }
    ],
    commands: [
      { name: "translate", description: "Translate some text", options: [{ name: "text", type: "string", required: !0 }, { name: "to", type: "string", description: "Language code, such as de or ja" }] }
    ],
    keybinds: [
      { action: "draft", label: "Translate your draft" }
    ],
    settings: [
      { key: "service", type: "select", label: "Service", description: "Translation provider", default: "google", options: [{ value: "google", label: "Google Translate" }, { value: "deepl", label: "DeepL Free (key)" }, { value: "deepl_pro", label: "DeepL Pro (key)" }, { value: "kagi", label: "Kagi (key)" }] },
      { key: "deepl_key", type: "string", secret: !0, label: "DeepL API key", description: "Your DeepL API key (from deepl.com/your-account)", default: "", max_length: 128, when: { show: { setting: "service", in: ["deepl", "deepl_pro"] } } },
      { key: "kagi_session", type: "string", secret: !0, label: "Kagi session token", description: "Your Kagi session token (from kagi.com/settings?p=user_details)", default: "", max_length: 256, when: { show: { setting: "service", is: "kagi" } } },
      { key: "backup", type: "select", label: "Backup translator", description: "Asked once when the service fails (a quota, a wrong key, no answer).", default: "none", options: [{ value: "none", label: "None" }, { value: "google", label: "Google Translate" }, { value: "deepl", label: "DeepL Free (key)" }, { value: "deepl_pro", label: "DeepL Pro (key)" }, { value: "kagi", label: "Kagi (key)" }] },
      { key: "from", type: "string", label: "Language incoming messages are translated from", description: "Detect language (auto) works it out for each message.", default: "auto", max_length: 12, pattern: "auto|[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW, or auto." },
      { key: "to", type: "string", label: "Language incoming messages are translated to", default: "en", max_length: 12, pattern: "[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW." },
      { key: "draft_from", type: "string", label: "Language your messages are translated from", description: "Detect language (auto) works it out for each draft.", default: "auto", max_length: 12, pattern: "auto|[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW, or auto." },
      { key: "draft_to", type: "string", label: "Language your messages are translated to", default: "en", max_length: 12, pattern: "[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW." },
      { key: "show", type: "select", label: "Show a translation", description: "Under message and dialog shows it under the message and in a dialog.", default: "line", options: [{ value: "line", label: "Under the message" }, { value: "both", label: "Under message and dialog" }, { value: "dialog", label: "In a dialog" }] },
      { key: "original", type: "bool", label: "Also show the original when translating a received message", default: !0, description: "In the dialog, under the translation." },
      { key: "hover_button", type: "bool", label: "Show the Translate button on the message hover bar", description: "Adds a quick Translate button to the message actions bar.", default: !0 },
      { key: "button", type: "bool", label: "Show the Translate button beside the composer", default: !0, description: "Translates your draft in place before you send it." },
      { key: "send_original", type: "bool", label: "Also send the original when translating your message", description: "The original goes under the translation, as an italic quote.", default: !1 },
      { key: "spoiler_original", type: "bool", label: "Use spoilers instead of quotes for the original", default: !1, when: { enable: { setting: "send_original", is: !0 } } },
      { key: "exceptions", type: "list", label: "Prefixes that disable translation", description: "Words starting with one of these are left as written (without the prefix).", max_rows: 16, default: [{ prefix: "!" }], fields: [{ key: "prefix", type: "string", label: "Prefix", max_length: 3, placeholder: "New exception prefix (e.g. !)" }] },
      { key: "prefixes", type: "list", label: "Language prefixes", description: "A draft that starts with one of these (e.g. $fr, $de, $jp) is translated into its language, without the prefix. The language is its code: fr, de, ja, zh-TW.", max_rows: 64, default: [{ prefix: "$fr", language: "fr" }, { prefix: "$de", language: "de" }, { prefix: "$es", language: "es" }, { prefix: "$jp", language: "ja" }], fields: [{ key: "prefix", type: "string", label: "Prefix", max_length: 16, placeholder: "Prefix (e.g. $fr)" }, { key: "language", type: "string", label: "Language", default: "en", max_length: 12, placeholder: "Language code (e.g. fr)", pattern: "[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW." }] }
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
  }
  var replacen = (x, p, v, n) => [...splitn(x, n + 1, p)].join(v);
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
  var http_HttpRequest_get = (url) => new HttpRequest("GET", url), http_HttpRequest_post = (url) => new HttpRequest("POST", url);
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
  function field(row, key) {
    return String(row[key] ?? "");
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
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
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/translate/languages.js
  function name(code1) {
    let lower = code1.toLowerCase(), known = (code2) => (() => {
      let value3 = code2;
      if (value3 === "af")
        return "Afrikaans";
      else if (value3 === "sq")
        return "Albanian";
      else if (value3 === "am")
        return "Amharic";
      else if (value3 === "ar")
        return "Arabic";
      else if (value3 === "hy")
        return "Armenian";
      else if (value3 === "as")
        return "Assamese";
      else if (value3 === "ay")
        return "Aymara";
      else if (value3 === "az")
        return "Azerbaijani";
      else if (value3 === "bm")
        return "Bambara";
      else if (value3 === "eu")
        return "Basque";
      else if (value3 === "be")
        return "Belarusian";
      else if (value3 === "bn")
        return "Bengali";
      else if (value3 === "bho")
        return "Bhojpuri";
      else if (value3 === "bs")
        return "Bosnian";
      else if (value3 === "bg")
        return "Bulgarian";
      else if (value3 === "ca")
        return "Catalan";
      else if (value3 === "ceb")
        return "Cebuano";
      else if (value3 === "ny")
        return "Chichewa";
      else if (value3 === "zh-cn")
        return "Chinese (Simplified)";
      else if (value3 === "zh-tw")
        return "Chinese (Traditional)";
      else if (value3 === "co")
        return "Corsican";
      else if (value3 === "hr")
        return "Croatian";
      else if (value3 === "cs")
        return "Czech";
      else if (value3 === "da")
        return "Danish";
      else if (value3 === "dv")
        return "Dhivehi";
      else if (value3 === "doi")
        return "Dogri";
      else if (value3 === "nl")
        return "Dutch";
      else if (value3 === "en")
        return "English";
      else if (value3 === "eo")
        return "Esperanto";
      else if (value3 === "et")
        return "Estonian";
      else if (value3 === "ee")
        return "Ewe";
      else if (value3 === "tl")
        return "Filipino";
      else if (value3 === "fi")
        return "Finnish";
      else if (value3 === "fr")
        return "French";
      else if (value3 === "fy")
        return "Frisian";
      else if (value3 === "gl")
        return "Galician";
      else if (value3 === "ka")
        return "Georgian";
      else if (value3 === "de")
        return "German";
      else if (value3 === "el")
        return "Greek";
      else if (value3 === "gn")
        return "Guarani";
      else if (value3 === "gu")
        return "Gujarati";
      else if (value3 === "ht")
        return "Haitian Creole";
      else if (value3 === "ha")
        return "Hausa";
      else if (value3 === "haw")
        return "Hawaiian";
      else if (value3 === "iw")
        return "Hebrew";
      else if (value3 === "hi")
        return "Hindi";
      else if (value3 === "hmn")
        return "Hmong";
      else if (value3 === "hu")
        return "Hungarian";
      else if (value3 === "is")
        return "Icelandic";
      else if (value3 === "ig")
        return "Igbo";
      else if (value3 === "ilo")
        return "Ilocano";
      else if (value3 === "id")
        return "Indonesian";
      else if (value3 === "ga")
        return "Irish";
      else if (value3 === "it")
        return "Italian";
      else if (value3 === "ja")
        return "Japanese";
      else if (value3 === "jw")
        return "Javanese";
      else if (value3 === "kn")
        return "Kannada";
      else if (value3 === "kk")
        return "Kazakh";
      else if (value3 === "km")
        return "Khmer";
      else if (value3 === "rw")
        return "Kinyarwanda";
      else if (value3 === "gom")
        return "Konkani";
      else if (value3 === "ko")
        return "Korean";
      else if (value3 === "kri")
        return "Krio";
      else if (value3 === "ku")
        return "Kurdish (Kurmanji)";
      else if (value3 === "ckb")
        return "Kurdish (Sorani)";
      else if (value3 === "ky")
        return "Kyrgyz";
      else if (value3 === "lo")
        return "Lao";
      else if (value3 === "la")
        return "Latin";
      else if (value3 === "lv")
        return "Latvian";
      else if (value3 === "ln")
        return "Lingala";
      else if (value3 === "lt")
        return "Lithuanian";
      else if (value3 === "lg")
        return "Luganda";
      else if (value3 === "lb")
        return "Luxembourgish";
      else if (value3 === "mk")
        return "Macedonian";
      else if (value3 === "mai")
        return "Maithili";
      else if (value3 === "mg")
        return "Malagasy";
      else if (value3 === "ms")
        return "Malay";
      else if (value3 === "ml")
        return "Malayalam";
      else if (value3 === "mt")
        return "Maltese";
      else if (value3 === "mi")
        return "Maori";
      else if (value3 === "mr")
        return "Marathi";
      else if (value3 === "mni-mtei")
        return "Meiteilon (Manipuri)";
      else if (value3 === "lus")
        return "Mizo";
      else if (value3 === "mn")
        return "Mongolian";
      else if (value3 === "my")
        return "Myanmar (Burmese)";
      else if (value3 === "ne")
        return "Nepali";
      else if (value3 === "no")
        return "Norwegian";
      else if (value3 === "or")
        return "Odia (Oriya)";
      else if (value3 === "om")
        return "Oromo";
      else if (value3 === "ps")
        return "Pashto";
      else if (value3 === "fa")
        return "Persian";
      else if (value3 === "pl")
        return "Polish";
      else if (value3 === "pt")
        return "Portuguese";
      else if (value3 === "pa")
        return "Punjabi";
      else if (value3 === "qu")
        return "Quechua";
      else if (value3 === "ro")
        return "Romanian";
      else if (value3 === "ru")
        return "Russian";
      else if (value3 === "sm")
        return "Samoan";
      else if (value3 === "sa")
        return "Sanskrit";
      else if (value3 === "gd")
        return "Scots Gaelic";
      else if (value3 === "nso")
        return "Sepedi";
      else if (value3 === "sr")
        return "Serbian";
      else if (value3 === "st")
        return "Sesotho";
      else if (value3 === "sn")
        return "Shona";
      else if (value3 === "sd")
        return "Sindhi";
      else if (value3 === "si")
        return "Sinhala";
      else if (value3 === "sk")
        return "Slovak";
      else if (value3 === "sl")
        return "Slovenian";
      else if (value3 === "so")
        return "Somali";
      else if (value3 === "es")
        return "Spanish";
      else if (value3 === "su")
        return "Sundanese";
      else if (value3 === "sw")
        return "Swahili";
      else if (value3 === "sv")
        return "Swedish";
      else if (value3 === "tg")
        return "Tajik";
      else if (value3 === "ta")
        return "Tamil";
      else if (value3 === "tt")
        return "Tatar";
      else if (value3 === "te")
        return "Telugu";
      else if (value3 === "th")
        return "Thai";
      else if (value3 === "ti")
        return "Tigrinya";
      else if (value3 === "ts")
        return "Tsonga";
      else if (value3 === "tr")
        return "Turkish";
      else if (value3 === "tk")
        return "Turkmen";
      else if (value3 === "ak")
        return "Twi";
      else if (value3 === "uk")
        return "Ukrainian";
      else if (value3 === "ur")
        return "Urdu";
      else if (value3 === "ug")
        return "Uyghur";
      else if (value3 === "uz")
        return "Uzbek";
      else if (value3 === "vi")
        return "Vietnamese";
      else if (value3 === "cy")
        return "Welsh";
      else if (value3 === "xh")
        return "Xhosa";
      else if (value3 === "yi")
        return "Yiddish";
      else if (value3 === "yo")
        return "Yoruba";
      else if (value3 === "zu")
        return "Zulu";
      else
        return;
    })();
    return map_or_else(otherwise(known(lower), () => and_then(split(lower, "-").next(), known)), () => code1, to_owned);
  }
  function code(code4) {
    let trimmed = code4.trim();
    {
      let value5 = as_str(trimmed.toLowerCase());
      if (value5 === "zh-cn")
        return "zh-CN";
      else if (value5 === "zh-tw")
        return "zh-TW";
      else if (value5 === "")
        return "";
      else
        return trimmed;
    }
  }
  var LANGUAGES = [
    ["af", "Afrikaans"],
    ["sq", "Albanian"],
    ["am", "Amharic"],
    ["ar", "Arabic"],
    ["hy", "Armenian"],
    ["as", "Assamese"],
    ["ay", "Aymara"],
    ["az", "Azerbaijani"],
    ["bm", "Bambara"],
    ["eu", "Basque"],
    ["be", "Belarusian"],
    ["bn", "Bengali"],
    ["bho", "Bhojpuri"],
    ["bs", "Bosnian"],
    ["bg", "Bulgarian"],
    ["ca", "Catalan"],
    ["ceb", "Cebuano"],
    ["ny", "Chichewa"],
    ["zh-CN", "Chinese (Simplified)"],
    ["zh-TW", "Chinese (Traditional)"],
    ["co", "Corsican"],
    ["hr", "Croatian"],
    ["cs", "Czech"],
    ["da", "Danish"],
    ["dv", "Dhivehi"],
    ["doi", "Dogri"],
    ["nl", "Dutch"],
    ["en", "English"],
    ["eo", "Esperanto"],
    ["et", "Estonian"],
    ["ee", "Ewe"],
    ["tl", "Filipino"],
    ["fi", "Finnish"],
    ["fr", "French"],
    ["fy", "Frisian"],
    ["gl", "Galician"],
    ["ka", "Georgian"],
    ["de", "German"],
    ["el", "Greek"],
    ["gn", "Guarani"],
    ["gu", "Gujarati"],
    ["ht", "Haitian Creole"],
    ["ha", "Hausa"],
    ["haw", "Hawaiian"],
    ["iw", "Hebrew"],
    ["hi", "Hindi"],
    ["hmn", "Hmong"],
    ["hu", "Hungarian"],
    ["is", "Icelandic"],
    ["ig", "Igbo"],
    ["ilo", "Ilocano"],
    ["id", "Indonesian"],
    ["ga", "Irish"],
    ["it", "Italian"],
    ["ja", "Japanese"],
    ["jw", "Javanese"],
    ["kn", "Kannada"],
    ["kk", "Kazakh"],
    ["km", "Khmer"],
    ["rw", "Kinyarwanda"],
    ["gom", "Konkani"],
    ["ko", "Korean"],
    ["kri", "Krio"],
    ["ku", "Kurdish (Kurmanji)"],
    ["ckb", "Kurdish (Sorani)"],
    ["ky", "Kyrgyz"],
    ["lo", "Lao"],
    ["la", "Latin"],
    ["lv", "Latvian"],
    ["ln", "Lingala"],
    ["lt", "Lithuanian"],
    ["lg", "Luganda"],
    ["lb", "Luxembourgish"],
    ["mk", "Macedonian"],
    ["mai", "Maithili"],
    ["mg", "Malagasy"],
    ["ms", "Malay"],
    ["ml", "Malayalam"],
    ["mt", "Maltese"],
    ["mi", "Maori"],
    ["mr", "Marathi"],
    ["mni-Mtei", "Meiteilon (Manipuri)"],
    ["lus", "Mizo"],
    ["mn", "Mongolian"],
    ["my", "Myanmar (Burmese)"],
    ["ne", "Nepali"],
    ["no", "Norwegian"],
    ["or", "Odia (Oriya)"],
    ["om", "Oromo"],
    ["ps", "Pashto"],
    ["fa", "Persian"],
    ["pl", "Polish"],
    ["pt", "Portuguese"],
    ["pa", "Punjabi"],
    ["qu", "Quechua"],
    ["ro", "Romanian"],
    ["ru", "Russian"],
    ["sm", "Samoan"],
    ["sa", "Sanskrit"],
    ["gd", "Scots Gaelic"],
    ["nso", "Sepedi"],
    ["sr", "Serbian"],
    ["st", "Sesotho"],
    ["sn", "Shona"],
    ["sd", "Sindhi"],
    ["si", "Sinhala"],
    ["sk", "Slovak"],
    ["sl", "Slovenian"],
    ["so", "Somali"],
    ["es", "Spanish"],
    ["su", "Sundanese"],
    ["sw", "Swahili"],
    ["sv", "Swedish"],
    ["tg", "Tajik"],
    ["ta", "Tamil"],
    ["tt", "Tatar"],
    ["te", "Telugu"],
    ["th", "Thai"],
    ["ti", "Tigrinya"],
    ["ts", "Tsonga"],
    ["tr", "Turkish"],
    ["tk", "Turkmen"],
    ["ak", "Twi"],
    ["uk", "Ukrainian"],
    ["ur", "Urdu"],
    ["ug", "Uyghur"],
    ["uz", "Uzbek"],
    ["vi", "Vietnamese"],
    ["cy", "Welsh"],
    ["xh", "Xhosa"],
    ["yi", "Yiddish"],
    ["yo", "Yoruba"],
    ["zu", "Zulu"]
  ];

  // packages/translate/main.js
  var SECTIONS = [
    ["Service", ["service", "deepl_key", "kagi_session", "backup"]],
    ["Received messages", ["show", "original", "hover_button"]],
    ["Your messages", ["button", "send_original", "spoiler_original", "exceptions", "prefixes"]]
  ], LANGUAGE_KEYS = [
    ["from", "Language incoming messages are translated from", "", !0],
    ["to", "Language incoming messages are translated to", "", !1],
    ["draft_from", "Language your messages are translated from", "", !0],
    ["draft_to", "Language your messages are translated to", "", !1]
  ], SHOWN = 64, DETECT = "Detect language";
  function language_options(auto, find, current) {
    let find1 = find.trim().toLowerCase(), all = iter(auto ? ["auto", DETECT] : void 0).chain(iter(LANGUAGES)), shown = collect(map(filter(all, (arg3) => {
      let code = arg3[0], name = arg3[1];
      return is_empty(find1) || contains(name.toLowerCase(), find1) || equal(code.toLowerCase(), find1);
    }), (arg2) => {
      let code = arg2[0], name = arg2[1];
      return [code, name];
    }));
    if (!is_empty(current) && !iter(shown).any((arg4) => {
      let code = arg4[0];
      return eq_ignore_ascii_case(code, current);
    })) {
      let name5;
      if (equal(current, "auto"))
        name5 = DETECT;
      else
        name5 = name(current);
      insert(shown, 0, [current, name5]);
    }
    return truncate(shown, SHOWN), shown;
  }
  function language_code(auto, name) {
    if (auto && equal(name, DETECT))
      return "auto";
    return map(find(iter(LANGUAGES), (arg7) => {
      let known = arg7[1];
      return equal(known, name);
    }), (arg6) => arg6[0]);
  }
  var KEPT = 500;
  function google(text, from, to) {
    return http_HttpRequest_get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${url_encode(from)}&tl=${url_encode(to)}&dt=t&dj=1&source=input&q=${url_encode(text)}`);
  }
  function deepl(text, from, to, key) {
    return deepl_at(text, from, to, key, (() => {
      if (ends_with(key.trim(), ":fx"))
        return "api-free.deepl.com";
      else
        return "api.deepl.com";
    })());
  }
  function deepl_at(text, from, to, key, host) {
    let body = `text=${url_encode(text)}&target_lang=${url_encode(to.toUpperCase())}`;
    if (!equal(from, "auto") && !is_empty(from))
      body += `&source_lang=${url_encode(from.toUpperCase())}`;
    return http_HttpRequest_post(`https://${host}/v2/translate`).$with_header("Authorization", `DeepL-Auth-Key ${key.trim()}`).$with_header("Content-Type", "application/x-www-form-urlencoded").$with_body(body);
  }
  function kagi(text, from, to, session) {
    let from8;
    if (is_empty(from))
      from8 = "auto";
    else
      from8 = from;
    return http_HttpRequest_post("https://translate.kagi.com/api/translate").$with_header("Content-Type", "application/json").$with_header("Cookie", `kagi_session=${session.trim()}`).$with_body(to_string({ text, from: from8, to, model: "standard" }));
  }
  function protect(text, prefixes) {
    let excepts = [];
    if (is_empty(prefixes))
      return [text, excepts];
    return [collect(map(split(text, " "), (word) => {
      if (iter(prefixes).any((prefix) => !is_empty(word) && starts_with(word, as_str(prefix))))
        return excepts = append(excepts, word), `{{${excepts.length - 1}}}`;
      else
        return word;
    })).join(" "), excepts];
  }
  function restore(text, excepts, prefixes) {
    let out = text;
    for (let item9 of items(iter(excepts).enumerate())) {
      let n = item9[0], word = item9[1], bare = iter(prefixes).find_map((prefix) => strip_prefix(word, as_str(prefix))) ?? word, mark = `{{${n}}}`, found = find(iter([clone(mark), `{{ ${n} }}`, `｛｛${n}｝｝`]), (m) => contains(out, as_str(m)));
      {
        let value10 = found;
        if (value10 != null)
          out = replacen(out, value10, bare, 1);
        else if (value10 == null)
          out = append(out, " "), out += bare;
      }
    }
    return out;
  }
  function with_original(translation, original, spoiler) {
    if (spoiler)
      return `${translation}

||${original}||`;
    else {
      let quoted = `

> *${collect(split(original, `
`)).join(`*
> *`)}*`;
      return `${translation}${quoted.replace(/(> )\*\*(?=\n)/g, "$1")}`;
    }
  }
  function language_prefix(draft, prefixes) {
    let trimmed = draft.trim();
    return map(find(filter(iter(prefixes), (arg13) => {
      let prefix = arg13[0], language = arg13[1];
      return !is_empty(prefix) && !is_empty(language);
    }), (arg12) => {
      let prefix = arg12[0];
      return starts_with(trimmed, as_str(prefix));
    }), (arg11) => {
      let prefix = arg11[0], language = arg11[1];
      return [trimmed.slice(len(prefix), void 0).trim(), clone(language)];
    });
  }
  function read_answer(body) {
    try {
      let value = requireValue(ok(json(body)));
      {
        let text = as_str(value?.translation);
        if (text != null) {
          let from = as_str(value?.detected_language?.iso) ?? as_str(value?.detected_language?.label) ?? "?";
          return [text, from];
        }
      }
      {
        let value15, sentences;
        if ((value15 = as_array(value?.sentences), value15 != null) && (sentences = value15, !0))
          return [joinText(iter(sentences).filter_map((s) => as_str(s?.trans))), as_str(value?.src) ?? "?"];
      }
      let first = value?.translations[0];
      return [
        requireValue(as_str(first?.text)),
        (as_str(first?.detected_source_language) ?? "?").toLowerCase()
      ];
    } catch (error) {
      return propagate(error);
    }
  }

  class Translate {
    host = new Host;
    room = "";
    find = "";
    sources = Object.create(null);
    $open_room() {
      return clone(this.room);
    }
    $exceptions() {
      return collect(filter(map(iter(this.host.rows("exceptions")), (row) => field(row, "prefix")), (prefix) => !is_empty(prefix)));
    }
    $request(text, to, purpose) {
      let from16;
      if (purpose?.variant === "Draft")
        from16 = this.host.string("draft_from");
      else
        from16 = this.host.string("from");
      let value18 = protect(text, this.$exceptions()), sent = value18[0], excepts = value18[1], asked = Object.assign(new Asked, {
        original: text,
        sent,
        excepts,
        from: from16,
        to: code(to),
        service: this.host.string("service")
      });
      this.$send(asked, purpose);
    }
    $send(asked, purpose) {
      if (is_empty(asked.original.trim()))
        return !1;
      let from = code(asked.from), request19;
      {
        let value20 = as_str(asked.service);
        if (value20 === "deepl" || value20 === "deepl_pro") {
          let key = this.host.string("deepl_key");
          if (is_empty(key.trim()))
            return toast("Add your DeepL API key in the plugin's settings to translate"), !1;
          if (equal(asked.service, "deepl_pro"))
            request19 = deepl_at(asked.sent, from, asked.to, key, "api.deepl.com");
          else
            request19 = deepl(asked.sent, from, asked.to, key);
        } else if (value20 === "kagi") {
          let session = this.host.string("kagi_session");
          if (is_empty(session.trim()))
            return toast("Add your Kagi session token in the plugin's settings to translate"), !1;
          request19 = kagi(asked.sent, from, asked.to, session);
        } else
          request19 = google(asked.sent, from, asked.to);
      }
      let tag = Purpose.prototype.$tag.call(purpose);
      return insert(this.sources, clone(tag), asked), this.$ask("http.fetch", request19, tag), !0;
    }
    $try_backup(tag, purpose) {
      let backup = this.host.string("backup"), value21 = clone(get(this.sources, tag));
      if (value21 == null)
        return !1;
      let again = value21;
      if (is_empty(backup) || equal(backup, "none") || equal(backup, again.service))
        return !1;
      return again.service = backup, this.$send(again, clone(purpose));
    }
    $translated(purpose, text, from) {
      let asked = clone(get(this.sources, Purpose.prototype.$tag.call(purpose))) ?? "", text22 = restore(text, asked.excepts, this.$exceptions());
      {
        let value23 = purpose;
        if (value23?.variant === "Draft") {
          let room = value23.data;
          {
            let body24;
            if (this.host.boolean("send_original"))
              body24 = with_original(text22, asked.original, this.host.boolean("spoiler_original"));
            else
              body24 = text22;
            post("composer.set_draft", { room, body: body24 });
          }
        } else if (value23?.variant === "Message") {
          let id = value23.data;
          {
            let kept = this.host.get("kept") ?? Object.create(null);
            insert(kept, clone(id), [clone(text22), clone(from)]);
            while (len(kept) > KEPT) {
              let first = clone(keys(kept).next());
              {
                let first26 = first;
                if (first26 != null)
                  remove(kept, first26);
              }
            }
            if (this.host.put("kept", kept), redecorate(), !equal(this.host.string("show"), "line"))
              this.$dialog(text22, from, asked.to, asked.original);
          }
        } else if (value23 === "Text")
          this.$dialog(text22, from, asked.to, asked.original);
      }
    }
    $dialog(text2, from, to, original) {
      let rows = [
        row([title("Translation")]),
        row([muted(`Translated from ${name(from)} into ${name(to)}`)]),
        card([text(text2)])
      ];
      if (this.host.boolean("original") && !is_empty(original))
        rows = extended(rows, group("Original", [row([muted(original)])]));
      dialog(tree(rows));
    }
    $page() {
      let rows = sections(SECTIONS.slice(0, 1)), languages = [row([input("lang.find", "Search languages", this.find)])];
      for (let item27 of items(LANGUAGE_KEYS)) {
        let key = item27[0], label = item27[1], description = item27[2], auto = item27[3], current = this.host.string(key), options = language_options(auto, this.find, current), names = collect(map(iter(options), (arg28) => {
          let name = arg28[1];
          return as_str(name);
        })), chosen = map(find(iter(options), (arg30) => {
          let code = arg30[0];
          return eq_ignore_ascii_case(code, current);
        }), (arg29) => {
          let name = arg29[1];
          return as_str(name);
        }) ?? "";
        languages = append(languages, row([setting(label, description, dropdown(`lang.${key}`, "", names, chosen))]));
      }
      rows = extended(rows, group("Languages", languages)), rows = extended(rows, sections(SECTIONS.slice(1, void 0))), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      if (equal(id, "lang.find"))
        this.find = value;
      else {
        let value31, key, value32, key34, auto;
        if ((value31 = strip_prefix(id, "lang."), value31 != null) && (key = value31, !0) && (value32 = find(iter(LANGUAGE_KEYS), (arg33) => {
          let known = arg33[0];
          return equal(known, key);
        }), value32 != null) && (key34 = value32[0], !0) && (auto = value32[3], !0)) {
          let value35 = language_code(auto, value);
          if (value35 == null)
            return;
          let code = value35;
          this.host.set(key34, code), this.$draw();
        } else if (!equal(id, "#opened"))
          return;
      }
      this.$page();
    }
    $draw() {
      if (this.host.boolean("button")) {
        let to = name(this.host.string("draft_to"));
        set_slot("composer", tree([row([icon_button("draft", "translate", `Translate my draft into ${to}`)])]));
      } else
        clear_slot("composer");
      if (this.host.boolean("hover_button"))
        set_slot("message.actions", tree([row([icon_button("translate", "translate", "Translate")])]));
      else
        clear_slot("message.actions");
    }
    $decorate(request) {
      try {
        if (equal(this.host.string("show"), "dialog"))
          return;
        let kept = this.host.get("kept") ?? Object.create(null), value36 = requireValue(get(kept, request.message)), text = value36[0], from = value36[1];
        return Decoration.annotation(`${text} (translated from ${name(from)})`, "muted").$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      {
        let id = strip_prefix(tag, "get:");
        if (id != null) {
          {
            let value39, message;
            if ((value39 = answer, has(value39, "ok")) && (message = value39.ok, !0) && is_some_and(as_str(message?.body), (body) => !is_empty(body.trim()))) {
              let body = as_str(message?.body) ?? "", to = this.host.string("to");
              this.$request(body, to, { variant: "Message", data: id });
            } else
              toast("Couldn't translate: the message isn't on screen any more");
          }
          return;
        }
      }
      {
        let room = strip_prefix(tag, "draftget:");
        if (room != null) {
          {
            let value41, draft;
            if ((value41 = answer, has(value41, "ok") && typeof value41.ok === "string") && (draft = value41.ok, !0)) {
              let prefixes = collect(map(iter(this.host.rows("prefixes")), (row) => [
                field(row, "prefix"),
                field(row, "language")
              ])), value42 = otherwise(language_prefix(draft, prefixes), () => [
                draft,
                this.host.string("draft_to")
              ]), draft43 = value42[0], to = value42[1];
              this.$request(draft43, to, { variant: "Draft", data: room });
            }
          }
          return;
        }
      }
      let value44 = Purpose.read(tag);
      if (value44 == null)
        return;
      let purpose = value44, failed45;
      {
        let value46 = body_text(answer);
        if (!failed(value46) && value46[0] === 200) {
          let body = value46[1];
          {
            let value47 = read_answer(body);
            if (value47 != null) {
              let text = value47[0], from = value47[1];
              this.$translated(purpose, text, from);
              return;
            } else if (value47 == null)
              failed45 = "the service's answer couldn't be read";
          }
        } else if (!failed(value46) && value46[0] === 401 && (() => is_some_and(get(this.sources, tag), (asked) => equal(asked.service, "kagi")))())
          failed45 = "invalid or expired Kagi session token";
        else if (!failed(value46) && value46[0] === 403 && (() => is_some_and(get(this.sources, tag), (asked) => starts_with(asked.service, "deepl")))())
          failed45 = "invalid DeepL API key or version";
        else if (!failed(value46))
          failed45 = `the service answered ${value46[0]}`;
        else if (failed(value46)) {
          let why = value46.failure;
          failed45 = to_string(why);
        }
      }
      let backup = this.host.string("backup");
      if (is_some_and(get(this.sources, tag), (asked) => !equal(asked.service, backup)) && this.$try_backup(tag, purpose))
        return;
      toast(`Couldn't translate: ${failed45}`);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw(), this.$page();
      for (let item48 of items(answers.replies)) {
        let tag = item48[0], answer = item48[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value49;
        if (value49 = event, value49?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $command(_ctx, command) {
      try {
        let text = requireValue(command.options.text), to = otherwise(map(command.options.to, to_owned), () => this.host.string("to"));
        return this.$request(text, to, "Text"), "none";
      } catch (error) {
        return propagate(error);
      }
    }
    $input(_ctx, input) {
      let value50 = input;
      if (value50?.kind === "menu" && (() => {
        let { action, target } = value50;
        return equal(action, "translate");
      })()) {
        let { action, target } = value50;
        {
          let id = strip_prefix(target, "e:") ?? target, room = this.$open_room();
          this.$ask("messages.get", { room, message: id }, `get:${id}`);
        }
      } else if (value50?.kind === "widget" && (() => {
        let { slot, id, subject } = value50;
        return equal(slot, "message.actions") && equal(id, "translate");
      })()) {
        let { slot, id, subject } = value50;
        {
          let id51 = strip_prefix(subject, "e:") ?? subject, room = this.$open_room();
          this.$ask("messages.get", { room, message: id51 }, `get:${id51}`);
        }
      } else if (value50?.kind === "widget" && (() => {
        let { slot, id, subject } = value50;
        return equal(slot, "composer") && equal(id, "draft");
      })()) {
        let { slot, id, subject } = value50;
        this.$ask("composer.get_draft", { room: subject }, `draftget:${subject}`);
      } else if (value50?.kind === "widget" && (() => {
        let { slot, id, value } = value50;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value50;
        this.$page_input(id, value);
      } else if (value50?.kind === "keybind" && (() => {
        let action = value50.action;
        return equal(action, "draft");
      })()) {
        let action = value50.action;
        {
          let room = this.$open_room();
          this.$ask("composer.get_draft", { room }, `draftget:${room}`);
        }
      }
    }
  }

  class Asked {
    original = "";
    sent = "";
    excepts = [];
    from = "";
    to = "";
    service = "";
  }

  class Purpose {
    $tag() {
      let value52 = this;
      if (value52?.variant === "Message")
        return `message:${value52.data}`;
      else if (value52?.variant === "Draft")
        return `draft:${value52.data}`;
      else if (value52 === "Text")
        return "text";
    }
    static read(tag) {
      {
        let id = strip_prefix(tag, "message:");
        if (id != null)
          return { variant: "Message", data: id };
      }
      {
        let room = strip_prefix(tag, "draft:");
        if (room != null)
          return { variant: "Draft", data: room };
      }
      return equal(tag, "text") ? "Text" : void 0;
    }
  }
  var plugin = new Translate;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    command(command) {
      return plugin.$command({}, command);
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
