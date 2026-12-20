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

  // packages/message-translate/main.js
  var exports_main = {};
  __export(exports_main, {
    ADD_LANGUAGE: () => ADD_LANGUAGE,
    AUTO: () => AUTO,
    Answer: () => Answer,
    DEEPL_WEB_GAP_MS: () => DEEPL_WEB_GAP_MS,
    Job: () => Job,
    KEPT: () => KEPT,
    Kept: () => Kept,
    LIMITS: () => LIMITS,
    MARK: () => MARK,
    MessageTranslate: () => MessageTranslate,
    OWN: () => OWN,
    PAUSE_MS: () => PAUSE_MS,
    SHOW: () => SHOW,
    SHOWN: () => SHOWN,
    SLANG: () => SLANG,
    code_of: () => code_of,
    deepl_api: () => deepl_api,
    deepl_web: () => deepl_web,
    google: () => google,
    is_cjk: () => is_cjk,
    is_noise_word: () => is_noise_word,
    junk: () => junk,
    listed: () => listed,
    mask: () => mask,
    noise_spans: () => noise_spans,
    options: () => options,
    read_answer: () => read_answer,
    remember: () => remember,
    same_words: () => same_words,
    stripped: () => stripped,
    unmask: () => unmask
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-translate/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-translate",
    name: "Message Translate",
    version: "1.0.3",
    description: "Choose Translate this message from a message’s menu to see the translation below it. The selected service (Google Translate or DeepL) receives the message text. Automatic translation is off by default. Direct messages and group chats require a separate opt-in for automatic translation.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-translate",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-translate",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["startup", "event:room_selected", "event:message_create", "decorate", "menu"] },
    permissions: { capabilities: ["network", "messages.read", "servers.read", "people.read", "storage"], network: ["translate.googleapis.com", "oneshot-free.www.deepl.com", "api-free.deepl.com", "api.deepl.com"] },
    menus: [
      { target: "message", label: "Translate this message", icon: "translate", action: "translate" },
      { target: "message", label: "Remove this translation", icon: "close", action: "forget" },
      { target: "user", label: "Add or remove from Message Translate's people", icon: "translate", action: "person" },
      { target: "channel", label: "Turn translating here on or off", icon: "translate", action: "place" },
      { target: "thread", label: "Turn translating here on or off", icon: "translate", action: "place" },
      { target: "group_dm", label: "Turn translating here on or off", icon: "translate", action: "place" }
    ],
    settings: [
      { key: "automatic", type: "bool", label: "Automatically translate messages as they appear", description: "Send eligible messages to the selected service as they appear, including earlier messages you scroll back to.", default: !1 },
      { key: "skip_own", type: "bool", label: "Do not translate your own messages", default: !0 },
      { key: "skip_bots", type: "bool", label: "Do not translate bot messages", default: !1 },
      { key: "include_private", type: "bool", label: "Include direct messages and group chats", description: "Allow automatic translation to send private messages to the selected service. This requires automatic translation to be on.", default: !1, when: { enable: { setting: "automatic", is: !0 } } },
      { key: "skip_junk", type: "bool", label: "Skip messages that are not worth translating", description: "Links alone, emoji, single letters, slang like lol and tbh, repeated letters and the like.", default: !0 },
      { key: "longest", type: "integer", label: "Longest message translated", description: "Characters. Longer messages are left as they are. DeepL's keyless service takes 1500.", default: 1500, min: 20, max: 4000, step: 1 },
      { key: "per_minute", type: "integer", label: "Most requests a minute", description: "Messages wait their turn once this many were sent in the last minute.", default: 20, min: 1, max: 120, step: 1 },
      { key: "engine", type: "select", label: "Service", description: "DeepL (no key) works like the DeepL app and needs no key. DeepL API (key) needs a key.", default: "google", options: [{ value: "google", label: "Google Translate" }, { value: "deepl_web", label: "DeepL (no key)" }, { value: "deepl_api", label: "DeepL API (key)" }] },
      { key: "deepl_key", type: "string", label: "DeepL API key", description: "From deepl.com/your-account. A key ending in :fx is the free API's.", default: "", max_length: 128, secret: !0, when: { show: { setting: "engine", is: "deepl_api" } } },
      { key: "confidence", type: "slider", label: "Minimum confidence to show a translation (percent)", description: "Google Translate says how sure it is of the language it detected; a translation it is less sure of is left out.", default: 80, min: 0, max: 100, step: 10, when: { show: { setting: "engine", is: "google" } } },
      { key: "target_language", type: "string", label: "Language to translate into", default: "en", max_length: 12, pattern: "[A-Za-z]{2,3}(-[A-Za-z]{2,4})?", pattern_message: "A language code, such as fr or zh-TW." },
      { key: "language_filter", type: "select", label: "Languages listed below", description: "Skip: messages in these languages are left alone. Only: just messages in these languages are translated.", default: "skip", options: [{ value: "skip", label: "Are not translated" }, { value: "only", label: "Are the only ones translated" }] },
      { key: "show_indicator", type: "bool", label: "Say which language it was translated from", description: "A small line under the translation.", default: !0 },
      { key: "show_original", type: "select", label: "Under the message", description: "Translation, original shows the translation first, then the original.", default: "translation", options: [{ value: "translation", label: "The translation" }, { value: "both", label: "Translation, original" }] }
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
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
  var push_back = append, push_front = (x, v) => x.unshift(v), pop_front = (x) => x.shift();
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
  var sort_by = (x, fn) => x.sort(fn);
  function dedup(x) {
    let i = 0;
    for (let v of x)
      if (!i || !equal(x[i - 1], v))
        x[i++] = v;
    x.length = i;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_f64 = (x) => Number.isFinite(x) ? x : void 0;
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
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase(), len_utf8 = (x) => String(x).length;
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
  var rsplit = (x, p) => split(x, p).rev(), split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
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
  var http_HttpRequest_post = (url) => new HttpRequest("POST", url);
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var std_collections_HashMap_from = Object.fromEntries;
  var windows = (a, n) => map(range(0, a.length - n + 1), (i) => a.slice(i, i + n));
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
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
  var room_parts = discord_room_parts, person_id = discord_person_id;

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
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
  }
  function icon_muted(icon, words) {
    return with_icon(muted(words), icon);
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

  // packages/message-translate/languages.js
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

  // kit/scope.js
  var EXCEPT2 = "Everywhere except these", ONLY2 = "Only in these", OPTIONS2 = 64;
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

  class Labels2 {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels2, {
        mode: "Where it works",
        except: EXCEPT2,
        only: ONLY2,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker2 {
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
    labels = Labels2.default_();
    fixed = void 0;
    static default_() {
      return Picker2.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker2, {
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
        labels: Labels2.default_(),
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
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS2);
      return [collect(iter(matching).take(OPTIONS2)), more];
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

  // packages/message-translate/main.js
  var KEPT = 1000, PAUSE_MS = 60000, DEEPL_WEB_GAP_MS = 1500, SHOWN = 64, ADD_LANGUAGE = "Add a language", AUTO = [
    ["Automatic translation", ["automatic", "include_private", "skip_own", "skip_bots", "skip_junk"]]
  ], LIMITS = [
    ["Limits", ["longest", "per_minute"]],
    ["Service", ["engine", "deepl_key", "confidence"]]
  ], SHOW = [["Under the message", ["show_indicator", "show_original"]]], OWN = ["target_language", "language_filter"], SLANG = [
    "wdym",
    "wym",
    "wyd",
    "wyll",
    "wyp",
    "omw",
    "otw",
    "omfg",
    "uwu",
    "owo",
    "idgaf",
    "dgaf",
    "idek",
    "ime",
    "istg",
    "iykyk",
    "hmu",
    "ama",
    "til",
    "kys",
    "sus",
    "soz",
    "urw",
    "ynk",
    "zoomer",
    "gigachad",
    "nepo",
    "eta",
    "vid",
    "hru",
    "ezpz",
    "lmaoo",
    "lmaooo",
    "sussy",
    "sumthn",
    "ggez",
    "lul",
    "lulw",
    "imk",
    "iono",
    "icymi",
    "og",
    "smol",
    "ngmi",
    "copium",
    "hopium",
    "mald",
    "wojak",
    "omegalul",
    "monkaw",
    "kekw",
    "rekt",
    "fanum",
    "wonk",
    "bussin",
    "sadge",
    "baes",
    "imba",
    "defo",
    "presh",
    "yote",
    "yike",
    "finna",
    "wat",
    "probly",
    "okies",
    "okayy",
    "ahaha",
    "yaas",
    "mwah",
    "kbai",
    "kbye",
    "wildin",
    "simpin",
    "grindin",
    "daammn",
    "ymd",
    "brainrot",
    "lol",
    "lmao",
    "rofl",
    "smh",
    "ngl",
    "tbh",
    "btw",
    "fyi",
    "pog",
    "bruh"
  ], MARK = "ZZZATMK";
  function is_cjk(c) {
    return (() => {
      let value1 = integer(c);
      if (value1 >= 12352 && value1 <= 12543 || value1 >= 13312 && value1 <= 19903 || value1 >= 19968 && value1 <= 40959 || value1 >= 44032 && value1 <= 55215 || value1 >= 3584 && value1 <= 3711 || value1 >= 63744 && value1 <= 64255)
        return !0;
      else
        return !1;
    })();
  }
  function is_noise_word(word) {
    let bare = trim_matches(word, (c) => (() => {
      let value2 = c;
      if (value2 === "(" || value2 === ")" || value2 === "," || value2 === "." || value2 === "!" || value2 === "?" || value2 === ";")
        return !0;
      else
        return !1;
    })());
    if (is_empty(bare))
      return !1;
    let lower = bare.toLowerCase();
    if (starts_with(lower, "http://") || starts_with(lower, "https://") || starts_with(lower, "www."))
      return !0;
    if (starts_with(bare, "@"))
      return !0;
    if (starts_with(bare, "<") && ends_with(bare, ">"))
      return !0;
    if (len(bare) > 2 && starts_with(bare, ":") && ends_with(bare, ":") && chars(bare.slice(1, len(bare) - 1)).all((c) => is_alphanumeric(c) || equal(c, "_")))
      return !0;
    {
      let value3, user, domain;
      if ((value3 = split_once(bare, "@"), value3 != null) && (user = value3[0], !0) && (domain = value3[1], !0) && !is_empty(user) && contains(domain, ".") && !starts_with(domain, ".") && !ends_with(domain, "."))
        return !0;
    }
    let parts = collect(split(bare, "."));
    if (equal(len(parts), 4) && iter(parts).all((part) => !is_empty(part) && len(part) <= 3 && chars(part).all((c) => is_ascii_digit(c))))
      return !0;
    {
      let value4, host, path;
      if ((value4 = split_once(bare, "/"), value4 != null) && (host = value4[0], !0) && (path = value4[1], !0) && !is_empty(path) && contains(host, ".") && chars(host).all((c) => is_ascii_alphanumeric(c) || equal(c, ".") || equal(c, "-")))
        return !0;
    }
    return !1;
  }
  function noise_spans(text) {
    let spans = [], at = 0;
    while (at < len(text)) {
      let rest = text.slice(at, void 0), fenced = (open) => map(and_then(strip_prefix(rest, open), (after) => find(after, open)), (end) => len(open) * 2 + end);
      {
        let value5, len;
        if ((value5 = otherwise(otherwise(fenced("```"), () => fenced("||")), () => fenced("`")), value5 != null) && (len = value5, !0)) {
          spans = append(spans, [at, at + len]), at += len;
          continue;
        }
      }
      let c = chars(rest).next() ?? " ";
      if ((equal(at, 0) || is_some_and(chars(text.slice(0, at)).next_back(), is_whitespace)) && !is_whitespace(c)) {
        let end = find(rest, is_whitespace) ?? len(rest);
        if (is_noise_word(rest.slice(0, end)))
          spans = append(spans, [at, at + end]);
        at += Math.max(end, len_utf8(c));
        continue;
      }
      at += len_utf8(c);
    }
    return spans;
  }
  function stripped(text) {
    let out = "", last = 0;
    for (let item6 of items(noise_spans(text))) {
      let start = item6[0], end = item6[1];
      out += text.slice(last, start), out = append(out, " "), last = end;
    }
    return out += text.slice(last, void 0), out.trim();
  }
  function mask(text) {
    let out = "", tokens = [], last = 0;
    for (let item7 of items(noise_spans(text))) {
      let start = item7[0], end = item7[1];
      out += text.slice(last, start), out += `[${MARK}${len(tokens)}]`, tokens = append(tokens, text.slice(start, end)), last = end;
    }
    return out += text.slice(last, void 0), [out, tokens];
  }
  function unmask(text, tokens) {
    let lower = text.toLowerCase(), marker = MARK.toLowerCase(), out = "", at = 0;
    {
      let value8, found;
      while ((value8 = find(lower.slice(at, void 0), marker), value8 != null) && (found = value8, !0)) {
        let start = at + found, digits_from = start + len(marker), digits = joinText(chars(lower.slice(digits_from, void 0)).take_while(is_ascii_digit));
        if (is_empty(digits)) {
          out += text.slice(at, digits_from), at = digits_from;
          continue;
        }
        let end = digits_from + len(digits), after = text.slice(end, void 0), spaces = len(after) - len(after.trimStart());
        {
          let value9, close;
          if ((value9 = filter(chars(after.slice(spaces, void 0)).next(), (c) => (() => {
            let value10 = c;
            if (value10 === "]" || value10 === "】" || value10 === "］")
              return !0;
            else
              return !1;
          })()), value9 != null) && (close = value9, !0))
            end += spaces + len_utf8(close);
        }
        let before = text.slice(at, start), kept = before.trimEnd(), kept14 = (() => {
          let value11 = filter(chars(kept).next_back(), (c) => (() => {
            let value12 = c;
            if (value12 === "[" || value12 === "【" || value12 === "［")
              return !0;
            else
              return !1;
          })());
          if (value11 != null) {
            let open = value11;
            return [kept.slice(0, len(kept) - len_utf8(open)), !0];
          } else if (value11 == null)
            return [before, !1];
        })()[0];
        out += kept14, out += map(and_then(ok(parse(digits)), (n) => get(tokens, n)), as_str) ?? "", at = end;
      }
    }
    return out += text.slice(at, void 0), out;
  }
  function junk(text) {
    let lower = text.trim().toLowerCase(), word = trim_end_matches(lower, ["!", "?", ".", ","]);
    if (contains(SLANG, word))
      return !0;
    if (((w) => contains(range(2, 7), chars(w).count()) && chars(w).all((c) => contains("bcdfghjklmnpqrstvwxz", c)))(word))
      return !0;
    let words = collect(split_whitespace(lower)), letters = filter(chars(text), (c) => is_alphabetic(c)).count();
    if (len(words) < 2) {
      let chars2 = collect(chars(text));
      if (windows(chars2, 4).any((w) => iter(w).all((c) => equal(c, w[0]))))
        return !0;
      let squeezed = clone(chars2);
      if (dedup(squeezed), chars(text).all((c) => c >= " " && c <= "~") && len(squeezed) < 3)
        return !0;
    }
    if (letters < 2 && !chars(text).any(is_cjk))
      return !0;
    if (len(text) >= 12 && chars(text).all((c) => is_ascii_hexdigit(c)))
      return !0;
    if (chars(text).all((c) => is_whitespace(c) || contains("-=*_~`>|[]()", c)))
      return !0;
    let total = chars(text).count();
    if (total >= 8 && letters / total < 0.4)
      return !0;
    {
      let value15, count, rest;
      if ((value15 = split_once(lower, "d"), value15 != null) && (count = value15[0], !0) && (rest = value15[1], !0) && !is_empty(count) && chars(count).all((c) => is_ascii_digit(c)) && is_some_and(chars(rest).next(), (c) => is_ascii_digit(c)))
        return !0;
    }
    return len(words) >= 3 && iter(words).all((w) => equal(w, words[0]));
  }
  function same_words(raw, translated) {
    let words = (text) => collect(map(filter(split(text.toLowerCase(), (c) => !is_alphabetic(c)), (w) => !is_empty(w)), to_owned)), value16 = [words(raw), words(translated)], raw_words = value16[0], trans_words = value16[1];
    if (is_empty(raw_words))
      return !1;
    let value17 = [raw.toLowerCase(), translated.toLowerCase()], raw_lower = value17[0], trans_lower = value17[1], in_trans = (w) => {
      if (chars(w).count() >= 3)
        return contains(trans_lower, as_str(w));
      else
        return contains(trans_words, w);
    }, in_raw = (w) => {
      if (chars(w).count() >= 3)
        return contains(raw_lower, as_str(w));
      else
        return contains(raw_words, w);
    };
    if (iter(raw_words).all(in_trans) || iter(trans_words).all(in_raw))
      return !0;
    let removed = collect(filter(iter(raw_words), (w) => !contains(trans_words, w)));
    return !is_empty(removed) && iter(removed).all((w) => contains(SLANG, as_str(w)) || contains(range(2, 7), chars(w).count()) && chars(w).all((c) => contains("bcdfghjklmnpqrstvwxz", c)));
  }
  function google(text, to) {
    return http_HttpRequest_post(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${url_encode(to)}&dt=t&dj=1`).$with_header("Content-Type", "application/x-www-form-urlencoded").$with_body(`q=${url_encode(text)}`);
  }
  function deepl_web(text, to) {
    return http_HttpRequest_post("https://oneshot-free.www.deepl.com/v1/translate").$with_header("Content-Type", "application/json").$with_header("Authorization", "None").$with_header("User-Agent", "DeepL/26.42 CFNetwork/3826.600.41 Darwin/25.0.0").$with_body(to_string({
      text: [text],
      target_lang: to.toUpperCase(),
      usage_type: "translate",
      app_information: {
        os: "iOS",
        os_version: "26.0",
        app_version: "26.42",
        app_build: "5443737",
        instance_id: "00000000-0000-4000-8000-000000000000"
      }
    }));
  }
  function deepl_api(text, to, key) {
    let host18;
    if (ends_with(key.trim(), ":fx"))
      host18 = "api-free.deepl.com";
    else
      host18 = "api.deepl.com";
    return http_HttpRequest_post(`https://${host18}/v2/translate`).$with_header("Authorization", `DeepL-Auth-Key ${key.trim()}`).$with_header("Content-Type", "application/x-www-form-urlencoded").$with_body(`text=${url_encode(text)}&target_lang=${url_encode(to.toUpperCase())}`);
  }
  function read_answer(body) {
    try {
      let value = requireValue(ok(json(body)));
      {
        let value19, sentences;
        if ((value19 = as_array(value?.sentences), value19 != null) && (sentences = value19, !0)) {
          let text = joinText(iter(sentences).filter_map((s) => as_str(s?.trans)));
          return Object.assign(new Answer, {
            text,
            from: (as_str(value?.src) ?? "?").trim().toLowerCase(),
            confidence: as_f64(value?.confidence)
          });
        }
      }
      let first = value?.translations[0];
      return Object.assign(new Answer, {
        text: requireValue(as_str(first?.text)),
        from: (as_str(first?.detected_source_language) ?? "?").toLowerCase(),
        confidence: void 0
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function listed(list, from) {
    let from20 = from.toLowerCase();
    return iter(list).any((code) => {
      let code21 = code.toLowerCase();
      return equal(code21, from20) || !contains(code21, "-") && equal(split(from20, "-").next(), as_str(code21));
    });
  }
  function remember(map, order, id, value) {
    if (insert(map, clone(id), value) == null) {
      push_back(order, id);
      while (len(order) > KEPT) {
        let old = pop_front(order);
        if (old != null)
          remove(map, old);
      }
    }
  }
  function options(find, current) {
    let find23 = find.trim().toLowerCase(), shown = collect(map(filter(iter(LANGUAGES), (arg25) => {
      let code = arg25[0], name = arg25[1];
      return is_empty(find23) || contains(name.toLowerCase(), find23) || equal(code.toLowerCase(), find23);
    }), (arg24) => {
      let code = arg24[0], name = arg24[1];
      return [code, name];
    }));
    if (!is_empty(current) && !iter(shown).any((arg26) => {
      let code = arg26[0];
      return eq_ignore_ascii_case(code, current);
    }))
      insert(shown, 0, [current, name(current)]);
    return truncate(shown, SHOWN), shown;
  }
  function code_of(name) {
    return map(find(iter(LANGUAGES), (arg28) => {
      let known = arg28[1];
      return equal(known, name);
    }), (arg27) => arg27[0]);
  }

  class Answer {
    text = "";
    from = "";
    confidence = void 0;
  }

  class Kept {
    original = "";
    translated = "";
    from = "";
  }

  class Job {
    id = "";
    text = "";
    forced = !1;
  }

  class MessageTranslate {
    host = new Host;
    places = Picker2.default_();
    people = Picker.default_();
    room = "";
    kept = Object.create(null);
    order = [];
    left = Object.create(null);
    left_order = [];
    queue = [];
    pending = [];
    out = void 0;
    discard_reply = !1;
    sent = [];
    last_sent = 0;
    paused_until = 0;
    timer_armed = !1;
    bots = Object.create(null);
    probing = [];
    find = "";
    problem = "";
    excluded = void 0;
    $target() {
      return code(this.host.string("target_language").trim()).toLowerCase();
    }
    $excluded() {
      if (this.excluded == null)
        this.excluded = otherwise(this.host.get("excluded"), () => ["en"]);
      return clone(this.excluded) ?? [];
    }
    $set_excluded(list) {
      this.host.put("excluded", list), this.excluded = list;
    }
    $forget_all() {
      this.kept = clear(this.kept), this.order = clear(this.order), this.left = clear(this.left), this.left_order = clear(this.left_order);
    }
    $reset_automatic() {
      if (retain(this.queue, (job) => {
        if (!job.forced)
          remove(this.pending, job.id);
        return job.forced;
      }), is_some_and(this.out, (arg29) => !arg29[0].forced))
        this.discard_reply = !0;
      this.left = clear(this.left), this.left_order = clear(this.left_order), redecorate();
    }
    $note_bot(message) {
      let bot = message.author.bot || message.webhook, id = clone(message.author.id);
      if (!is_empty(id))
        remove(this.probing, id), insert(this.bots, id, bot);
    }
    $eligible(request) {
      let text = request.body.trim();
      if (!this.host.boolean("automatic") || is_empty(text))
        return !1;
      if (is_some_and(get(this.left, request.message), (words) => equal(words, request.body)) || contains(this.pending, request.message))
        return !1;
      if (request.own && this.host.boolean("skip_own"))
        return !1;
      let author = person_id(request.author);
      if (!this.people.$covers(author) || !this.places.scope.$covers(request.room))
        return !1;
      let value30 = room_parts(request.room);
      if (value30 == null)
        return !1;
      let server = value30[0];
      if (equal(server, "@me") && !this.host.boolean("include_private"))
        return !1;
      if (chars(text).count() > integer(clamp(this.host.integer("longest"), 20, 4000)))
        return !1;
      if (this.host.boolean("skip_junk") && junk(stripped(text)))
        return !1;
      if (this.host.boolean("skip_bots")) {
        let value31 = get(this.bots, author);
        if (value31 != null && value31 === !0)
          return !1;
        else if (value31 != null && value31 === !1)
          ;
        else if (value31 == null) {
          if (insert(this.probing, author)) {
            let id = strip_prefix(request.message, "e:") ?? request.message;
            this.$ask("messages.get", { room: request.room, message: id }, `get:${request.message}`);
          }
          return !1;
        }
      }
      return !0;
    }
    $enqueue(job) {
      if (insert(this.pending, clone(job.id)))
        if (job.forced)
          push_front(this.queue, job);
        else
          push_back(this.queue, job);
      this.$arm(50);
    }
    $arm(after_ms) {
      if (!this.timer_armed)
        this.timer_armed = !0, post("timers.after", { interval_ms: Math.max(after_ms, 10), tag: "drain" });
    }
    $pump() {
      if (this.out != null || is_empty(this.queue))
        return;
      let now = now_ms(), forced = is_some_and(front(this.queue), (job) => job.forced);
      if (now < this.paused_until && !forced)
        return this.$arm(this.paused_until - now + 50);
      let engine = this.host.string("engine"), gap32;
      if (equal(engine, "deepl_web"))
        gap32 = DEEPL_WEB_GAP_MS;
      else
        gap32 = 0;
      if (!forced && !equal(this.last_sent, 0) && now < this.last_sent + gap32)
        return this.$arm(this.last_sent + gap32 - now);
      while (is_some_and(front(this.sent), (at) => saturating_sub(now, at) >= 60000))
        pop_front(this.sent);
      let most = integer(clamp(this.host.integer("per_minute"), 1, 120));
      if (!forced && len(this.sent) >= most) {
        let wake = map(front(this.sent), (at) => at + 60000 - now) ?? 1000;
        return this.$arm(wake + 50);
      }
      let value33 = pop_front(this.queue);
      if (value33 == null)
        return;
      let job = value33, value34 = mask(job.text), masked = value34[0], tokens = value34[1], to = this.$target(), request35;
      {
        let value36 = as_str(engine);
        if (value36 === "deepl_web")
          request35 = deepl_web(masked, to);
        else if (value36 === "deepl_api") {
          let key = this.host.string("deepl_key");
          if (is_empty(key.trim()))
            return this.$fail(job, "no DeepL API key is set"), this.$pump();
          request35 = deepl_api(masked, to, key);
        } else
          request35 = google(masked, to);
      }
      push_back(this.sent, now), this.last_sent = now;
      let tag = `t:${job.id}`;
      this.out = [job, tokens], this.$ask("http.fetch", request35, tag);
    }
    $fail(job, why) {
      if (remove(this.pending, job.id), this.problem = why, remember(this.left, this.left_order, clone(job.id), clone(job.text)), job.forced)
        toast(`Couldn't translate: ${why}`);
    }
    $finished(tag, answer) {
      let id = strip_prefix(tag, "t:") ?? tag, value38 = filter(take(this.out, (v) => this.out = void 0), (arg37) => {
        let job = arg37[0];
        return equal(job.id, id);
      });
      if (value38 == null)
        return;
      let job = value38[0], tokens = value38[1];
      if (take(this.discard_reply, (next) => this.discard_reply = next))
        return remove(this.pending, job.id), this.$pump();
      let confidence = Number(clamp(this.host.number("confidence"), 0, 100)) / 100;
      {
        let value39 = body_text(answer);
        if (!failed(value39) && value39[0] === 200) {
          let body = value39[1];
          {
            let value40 = read_answer(body);
            if (value40 != null && (() => !is_empty(value40.text.trim()))()) {
              let found = value40;
              this.problem = clear(this.problem), this.$took(job, tokens, found, confidence);
            } else
              this.$fail(job, "the service's answer couldn't be read");
          }
        } else if (!failed(value39) && (value39[0] === 429 || value39[0] === 503)) {
          this.paused_until = now_ms() + PAUSE_MS, this.problem = "the service asked for a pause; waiting a minute", push_front(this.queue, job), this.$arm(PAUSE_MS + 50);
          return;
        } else if (!failed(value39) && (value39[0] === 403 || value39[0] === 401) && (() => equal(this.host.string("engine"), "deepl_api"))())
          this.$fail(job, "DeepL refused the API key");
        else if (!failed(value39)) {
          let status = value39[0];
          this.$fail(job, `the service answered ${status}`);
        } else if (failed(value39)) {
          let why = value39.failure;
          this.$fail(job, why);
        }
      }
      this.$pump();
    }
    $took(job, tokens, found, confidence) {
      remove(this.pending, job.id);
      let translated = unmask(found.text, tokens), target = this.$target();
      if (!job.forced) {
        let too_unsure = equal(this.host.string("engine"), "google") && is_some_and(found.confidence, (sure) => sure < confidence), list = this.$excluded(), language_out41;
        if (equal(this.host.string("language_filter"), "only"))
          language_out41 = !is_empty(list) && !listed(list, found.from);
        else
          language_out41 = listed(list, found.from);
        let same = equal(found.from, target) || equal(translated.trim(), job.text.trim()) || same_words(job.text, translated);
        if (too_unsure || language_out41 || same) {
          remember(this.left, this.left_order, job.id, job.text);
          return;
        }
      }
      remember(this.kept, this.order, job.id, Object.assign(new Kept, { original: job.text, translated, from: found.from })), redecorate();
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      if (starts_with(tag, "t:"))
        return this.$finished(tag, answer);
      let value43 = answer;
      if (!has(value43, "ok")) {
        {
          let id = strip_prefix(tag, "menu:");
          if (id != null)
            toast("Couldn't translate: the message isn't on screen any more");
        }
        return;
      }
      let value = value43.ok;
      if (starts_with(tag, "get:")) {
        let value45, message;
        if ((value45 = value, !failed(value45)) && (message = value45, !0))
          this.$note_bot(message), redecorate();
      } else {
        let value46, id, value47, body;
        if ((value46 = strip_prefix(tag, "menu:"), value46 != null) && (id = value46, !0) && (value47 = filter(as_str(value?.body), (body) => !is_empty(body.trim())), value47 != null) && (body = value47, !0))
          remove(this.left, id), this.$enqueue(Object.assign(new Job, { id, text: body, forced: !0 }));
      }
    }
    $page() {
      let service48;
      {
        let value49 = as_str(this.host.string("engine"));
        if (value49 === "deepl_web" || value49 === "deepl_api")
          service48 = "DeepL";
        else
          service48 = "Google Translate";
      }
      let notice = `Message text is sent to ${service48}. Choose “Translate this message” for one message. To translate as you read, turn on automatic translation. Private chats have a separate switch.`, rows = [row([toned(icon_text("lock", notice), "warning")])];
      rows = extended(rows, sections(AUTO)), rows = extended(rows, sections(LIMITS)), rows = extended(rows, this.$language_rows()), rows = extended(rows, sections(SHOW)), rows = extended(rows, this.places.$rows("Where to translate.")), rows = extended(rows, this.people.$rows("Whose messages to translate."));
      let minute50;
      {
        let now = now_ms();
        minute50 = filter(iter(this.sent), (at) => saturating_sub(now, at) < 60000).count();
      }
      let status = [
        row([
          muted(`${len(this.kept)} translations kept, ${len(this.queue)} waiting, ${minute50} requests in the last minute`)
        ])
      ];
      if (!is_empty(this.problem))
        status = append(status, row([toned(icon_text("close", `Last problem: ${this.problem}`), "warning")]));
      status = append(status, row([
        setting("Forget translations", "They are kept in memory only, and are asked for again when a message is drawn.", small(secondary("clear", "Forget")))
      ])), rows = extended(rows, group("Status", status)), set_slot("settings.page", tree(rows));
    }
    $language_rows() {
      let current = this.$target(), options51 = options(this.find, current), names = collect(map(iter(options51), (arg52) => {
        let name = arg52[1];
        return as_str(name);
      })), chosen = map(find(iter(options51), (arg54) => {
        let code = arg54[0];
        return eq_ignore_ascii_case(code, current);
      }), (arg53) => {
        let name = arg53[1];
        return as_str(name);
      }) ?? "", rows = group("Languages", [
        row([input("lang.find", "Search languages", this.find)]),
        row([
          setting("Language to translate into", "", dropdown("lang.target", "", names, chosen))
        ])
      ]);
      rows = append(rows, row([settings_form(["language_filter"])]));
      let listed_rows = [];
      for (let item55 of items(this.$excluded())) {
        let code = item55, name2 = name(code);
        listed_rows = append(listed_rows, row([grid(2, [text(name2), small(secondary(`rm.${code}`, "Remove"))])]));
      }
      if (is_empty(listed_rows))
        listed_rows = append(listed_rows, row([
          muted((() => {
            if (equal(this.host.string("language_filter"), "only"))
              return "None yet, so every language is translated.";
            else
              return "None yet, so no language is left out.";
          })())
        ]));
      let add = [ADD_LANGUAGE];
      return add = extended(add, map(iter(options51).take(SHOWN - 1), (arg56) => {
        let name = arg56[1];
        return as_str(name);
      })), listed_rows = append(listed_rows, row([
        setting("Add a language", "Search above to narrow the list.", dropdown("lang.add", "", add, ADD_LANGUAGE))
      ])), rows = extended(rows, group("Languages listed", listed_rows)), rows;
    }
    $page_input(id, value) {
      if (equal(id, "#opened"))
        this.places.$refresh(this.host), this.people.$refresh(this.host);
      else if (equal(id, "lang.find"))
        this.find = value;
      else if (equal(id, "lang.target")) {
        let value57 = code_of(value);
        if (value57 == null)
          return;
        let code = value57;
        this.host.set("target_language", code), this.$forget_all(), redecorate();
      } else if (equal(id, "lang.add")) {
        let value58 = code_of(value);
        if (value58 == null)
          return;
        let code = value58, list = this.$excluded();
        if (!iter(list).any((known) => eq_ignore_ascii_case(known, code)))
          list = append(list, code), this.$set_excluded(list), this.left = clear(this.left), this.left_order = clear(this.left_order), redecorate();
      } else {
        let code = strip_prefix(id, "rm.");
        if (code != null) {
          let list = this.$excluded();
          retain(list, (known) => !equal(known, code)), this.$set_excluded(list), this.left = clear(this.left), this.left_order = clear(this.left_order), redecorate();
        } else if (equal(id, "clear"))
          this.$forget_all(), this.queue = clear(this.queue), this.pending = clear(this.pending), this.discard_reply = this.out != null, redecorate(), toast("Forgot the translations");
        else {
          let changed = this.places.$input(this.host, id, value) || this.people.$input(this.host, id, value);
          if (changed)
            this.$reset_automatic();
          if (!(changed | this.places.$take_redraw() | this.people.$take_redraw()))
            return;
        }
      }
      this.$page();
    }
    $decorate(request) {
      {
        let value60, kept;
        if ((value60 = get(this.kept, request.message), value60 != null) && (kept = value60, !0)) {
          if (equal(kept.original, request.body)) {
            let rows = [row([icon_muted("translate", kept.translated)])];
            if (equal(this.host.string("show_original"), "both"))
              rows = append(rows, row([small(muted(request.body))]));
            if (this.host.boolean("show_indicator"))
              rows = append(rows, row([small(muted(`translated from ${name(kept.from)}`))]));
            return Decoration.card(tree(rows)).$into_answer();
          }
          remove(this.kept, request.message), retain(this.order, (id) => !equal(id, request.message));
        }
      }
      if (this.$eligible(request))
        this.$enqueue(Object.assign(new Job, { id: request.message, text: request.body, forced: !1 }));
      return;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.places = Picker2.default_().$labels(Object.assign(Labels2.default_(), { mode: "Where it translates" })), this.people = Picker.default_().$labels(Object.assign(Labels.default_(), { mode: "Whose messages", list: "People" })), this.places.$load(this.host), this.people.$load(this.host), this.$excluded(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = answers.touched();
      for (let item61 of items(answers.replies)) {
        let tag = item61[0], answer = item61[1];
        redraw |= this.places.$answered(tag, answer) | this.people.$answered(tag, answer);
      }
      if (answers.touched())
        if (iter(answers.settings).any((key) => (() => {
          let value62 = as_str(key);
          if (value62 === "automatic" || value62 === "include_private" || value62 === "skip_own" || value62 === "skip_bots" || value62 === "skip_junk" || value62 === "longest" || value62 === "engine")
            return !0;
          else
            return !1;
        })()))
          this.$reset_automatic();
        else
          this.left = clear(this.left), this.left_order = clear(this.left_order), redecorate();
      for (let item63 of items(answers.replies)) {
        let tag = item63[0], answer = item63[1];
        this.$reply(tag, answer);
      }
      if (redraw)
        this.$page();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "drain"))
        this.timer_armed = !1, this.$pump();
      return;
    }
    $event(_ctx, event) {
      {
        let value64 = event;
        if (value64?.kind === "room_selected")
          this.room = event.room ?? "";
        else if (value64?.kind === "message_create") {
          let value65, message2;
          if ((value65 = message(event), value65 != null) && (message2 = value65, !0)) {
            this.$note_bot(message2);
            let name = otherwise(clone(message2.author.display_name), () => clone(message2.author.name));
            this.people.$seen(message2.author.id, name, message2.author.avatar ?? "");
          }
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value66 = input;
      if (value66?.kind === "menu") {
        let { action, target } = value66;
        {
          let value67 = as_str(action);
          if (value67 === "translate") {
            let id = strip_prefix(target, "e:") ?? target, room = clone(this.room);
            this.$ask("messages.get", { room, message: id }, `menu:${target}`);
          } else if (value67 === "forget")
            remove(this.kept, target), retain(this.order, (id) => !equal(id, target)), remember(this.left, this.left_order, target, "\x00"), redecorate();
          else if (value67 === "person") {
            let id = discord_id(target) ?? target, name = filter(map(find(iter(this.people.people.people), (person) => equal(person.id, id)), (person) => clone(person.name)), (name) => !is_empty(name)), added = this.people.$add_from_menu(this.host, id, "");
            if (!added)
              this.people.$remove(this.host, id);
            let name69 = otherwise(otherwise(name, () => filter(map(find(iter(this.people.people.people), (person) => equal(person.id, id)), (person) => clone(person.name)), (name68) => !is_empty(name68))), () => "this person"), only = this.people.people.allow;
            if (equal(added, only))
              toast(`Included ${name69} in the automatic translation filter`);
            else
              toast(`Messages from ${name69} are left as written`);
            this.$reset_automatic(), this.$page();
          } else if (value67 === "place") {
            let before = this.places.scope.$covers(target), name = otherwise(map(this.places.$candidate("channels", target), (named) => named.name), () => "this conversation"), channels = this.places.scope.channels;
            if (iter(channels).any((channel) => equal(channel.id, target)))
              retain(channels, (channel) => !equal(channel.id, target));
            else
              channels = append(channels, Object.assign(new Named, { id: clone(target), name, icon: "" }));
            if (this.host.put(this.places.$name(), this.places.scope), equal(this.places.scope.$covers(target), before))
              toast("Its server is on the list, which decides this one: change it in the plugin's settings");
            else if (before)
              toast("Messages here are left as written now");
            else
              toast("Included this conversation in the automatic translation filter");
            this.$reset_automatic(), this.$page();
          }
        }
      } else if (value66?.kind === "widget" && (() => {
        let { slot, id, value } = value66;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value66;
        this.$page_input(id, value);
      }
    }
  }
  var plugin = new MessageTranslate;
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
