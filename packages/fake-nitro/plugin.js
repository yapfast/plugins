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

  // packages/fake-nitro/main.js
  var exports_main = {};
  __export(exports_main, {
    DEFAULT_EMOJI_SIZE: () => DEFAULT_EMOJI_SIZE,
    DEFAULT_STICKER_SIZE: () => DEFAULT_STICKER_SIZE,
    FakeNitro: () => FakeNitro,
    Link: () => Link,
    MAX_LINKS: () => MAX_LINKS,
    Receive: () => Receive,
    Transform: () => Transform,
    decode: () => decode,
    emoji_in: () => emoji_in,
    emoji_link: () => emoji_link,
    emoji_name: () => emoji_name,
    encode: () => encode,
    hyperlink_only: () => hyperlink_only,
    links: () => links,
    param: () => param,
    sticker_in: () => sticker_in,
    sticker_link: () => sticker_link,
    swap_emoji: () => swap_emoji,
    transform: () => transform,
    word_boundary: () => word_boundary,
    written: () => written
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/fake-nitro/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.fake-nitro",
    name: "Fake Nitro",
    version: "1.0.1",
    description: "Shows fake emoji and sticker links as real emoji and stickers (the receiving side; sending them waits on the host). A port of Vencord's FakeNitro.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/fake-nitro",
    source: "https://github.com/yapfast/plugins/tree/main/packages/fake-nitro",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "decorate",
        "hook:message_pre_send",
        "hook:message_pre_edit"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "messages.filter",
        "messages.intercept"
      ]
    },
    settings: [
      {
        key: "receiving",
        type: "heading",
        label: "Fake emojis and stickers you receive"
      },
      {
        key: "transform_emojis",
        type: "bool",
        label: "Transform fake emojis",
        description: "Whether to transform fake emojis into real ones",
        default: !0
      },
      {
        key: "transform_stickers",
        type: "bool",
        label: "Transform fake stickers",
        description: "Whether to transform fake stickers into real ones",
        default: !0
      },
      {
        key: "transform_compound_sentence",
        type: "bool",
        label: "Transform compound sentences",
        description: "Whether to transform fake stickers and emojis in compound sentences (sentences with more content than just the fake emoji or sticker link)",
        default: !1
      },
      {
        key: "sending",
        type: "heading",
        label: "Sending (waits for a newer Yapfast)"
      },
      {
        key: "enable_emoji_bypass",
        type: "bool",
        label: "Enable emoji bypass",
        description: "Allows sending fake emojis (also bypasses missing permission to use custom emojis)",
        default: !0
      },
      {
        key: "emoji_size",
        type: "select",
        label: "Emoji size",
        description: "Size of the emojis when sending",
        default: "48",
        options: [
          {
            value: "16",
            label: "16px"
          },
          {
            value: "32",
            label: "32px"
          },
          {
            value: "48",
            label: "48px"
          },
          {
            value: "56",
            label: "56px"
          },
          {
            value: "64",
            label: "64px"
          },
          {
            value: "96",
            label: "96px"
          },
          {
            value: "128",
            label: "128px"
          },
          {
            value: "160",
            label: "160px"
          },
          {
            value: "256",
            label: "256px"
          },
          {
            value: "512",
            label: "512px"
          },
          {
            value: "1024",
            label: "1024px"
          }
        ]
      },
      {
        key: "enable_sticker_bypass",
        type: "bool",
        label: "Enable sticker bypass",
        description: "Allows sending fake stickers (also bypasses missing permission to use stickers)",
        default: !0
      },
      {
        key: "sticker_size",
        type: "select",
        label: "Sticker size",
        description: "Size of the stickers when sending",
        default: "160",
        options: [
          {
            value: "16",
            label: "16px"
          },
          {
            value: "32",
            label: "32px"
          },
          {
            value: "48",
            label: "48px"
          },
          {
            value: "56",
            label: "56px"
          },
          {
            value: "64",
            label: "64px"
          },
          {
            value: "96",
            label: "96px"
          },
          {
            value: "128",
            label: "128px"
          },
          {
            value: "160",
            label: "160px"
          },
          {
            value: "256",
            label: "256px"
          },
          {
            value: "512",
            label: "512px"
          },
          {
            value: "1024",
            label: "1024px"
          }
        ]
      },
      {
        key: "use_emoji_hyper_links",
        type: "bool",
        label: "Use hyperlinks for emojis",
        description: "Whether to use hyperlinks when sending fake emojis",
        default: !0
      },
      {
        key: "use_sticker_hyper_links",
        type: "bool",
        label: "Use hyperlinks for stickers",
        description: "Whether to use hyperlinks when sending fake stickers",
        default: !0
      },
      {
        key: "hyper_link_text",
        type: "string",
        label: "Hyperlink text",
        description: "What text the hyperlink should use. {{NAME}} will be replaced with the emoji/sticker name.",
        default: "{{NAME}}",
        max_length: 256
      },
      {
        key: "disable_embed_permission_check",
        type: "bool",
        label: "Disable embed permission check",
        description: "Whether to disable the embed permission check when sending fake emojis and stickers",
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure");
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
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  function dedup(x) {
    let i = 0;
    for (let v of x)
      if (!i || !equal(x[i - 1], v))
        x[i++] = v;
    x.length = i;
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
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b);
  var checked_sub = (a, b) => a < b ? void 0 : a - b;
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
  var len_utf8 = (x) => String(x).length;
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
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

  // kit/index.js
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

  // packages/fake-nitro/main.js
  var DEFAULT_EMOJI_SIZE = 48, DEFAULT_STICKER_SIZE = 160, MAX_LINKS = 16;
  function emoji_in(target) {
    try {
      let at = requireValue(find(target, "/emojis/")), rest = target.slice(at + len("/emojis/"), void 0), digits = bytes(rest).take_while(is_ascii_digit).count();
      if (equal(digits, 0))
        return;
      let after = rest.slice(digits, void 0), ext = requireValue(find(iter(["png", "webp", "gif"]), (ext) => is_some_and(strip_prefix(after, "."), (tail) => starts_with(tail, ext))));
      return [rest.slice(0, digits), equal(ext, "gif")];
    } catch (error) {
      return propagate(error);
    }
  }
  function sticker_in(target) {
    try {
      let at = requireValue(find(target, "/stickers/")), rest = target.slice(at + len("/stickers/"), void 0), digits = bytes(rest).take_while(is_ascii_digit).count();
      return digits > 0 && starts_with(rest.slice(digits, void 0), ".") ? (() => rest.slice(0, digits))() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function param(target, key) {
    try {
      let query = requireValue(split(requireValue(split_once(target, "?"))[1], "#").next());
      return split(query, "&").find_map((pair) => {
        let value1 = split_once(pair, "=") ?? [pair, ""], name = value1[0], value = value1[1];
        return equal(name, key) ? (() => decode(value))() : void 0;
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function decode(value) {
    let bytes = as_bytes(value), out = [], at = 0;
    while (at < len(bytes)) {
      {
        let value2 = bytes[at];
        if (value2 === 43)
          out = append(out, 32);
        else if (value2 === 37 && (() => at + 2 < len(bytes))()) {
          let hex = from_utf8(bytes.slice(at + 1, at + 3)) ?? "";
          {
            let value3 = from_str_radix(hex, 16);
            if (!failed(value3))
              out = append(out, value3), at += 2;
            else if (failed(value3))
              out = append(out, 37);
          }
        } else
          out = append(out, value2);
      }
      at += 1;
    }
    return from_utf8_lossy(out);
  }
  function links(content) {
    let found = [], at = 0, bytes = as_bytes(content);
    while (at < len(content)) {
      let rest = content.slice(at, void 0);
      if (equal(bytes[at], 96)) {
        {
          let value4 = find(rest.slice(1, void 0), "`");
          if (value4 != null)
            at += value4 + 2;
          else if (value4 == null)
            at += 1;
        }
        continue;
      }
      {
        let value5, close;
        if (equal(bytes[at], 91) && (value5 = find(rest, "]("), value5 != null) && (close = value5, !0) && close > 1 && !contains(rest.slice(1, close), `
`)) {
          let target_start = close + 2, tail = rest.slice(target_start, void 0);
          {
            let value6, end;
            if ((starts_with(tail, "https://") || starts_with(tail, "http://")) && (value6 = find(tail, ")"), value6 != null) && (end = value6, !0) && !contains(tail.slice(0, end), is_whitespace)) {
              let written7 = rest.slice(0, target_start + end + 1);
              found = append(found, Object.assign(new Link, { written: written7, target: tail.slice(0, end) })), at += len(written7);
              continue;
            }
          }
        }
      }
      if ((starts_with(rest, "https://") || starts_with(rest, "http://")) && (equal(at, 0) || !ends_with(content.slice(0, at), (c) => is_alphanumeric(c)))) {
        let end = find(rest, is_whitespace) ?? len(rest), address = trim_end_matches(rest.slice(0, end), [".", ",", "!", "?", ")", ">"]);
        found = append(found, Object.assign(new Link, { written: address, target: address })), at += Math.max(len(address), 1);
        continue;
      }
      at += map_or(chars(rest).next(), 1, len_utf8);
    }
    return found;
  }
  function hyperlink_only(content, links8) {
    return (() => {
      let value9 = links8;
      if (value9.length === 1 && (() => {
        let one = value9[0];
        return !equal(one.written, one.target) && equal(one.written, content);
      })()) {
        let one = value9[0];
        return !0;
      } else
        return !1;
    })();
  }
  function emoji_name(name) {
    return otherwise(filter(map(name, (name11) => joinText(filter(chars(name11), (c) => is_ascii_alphanumeric(c) || equal(c, "_")).take(32))), (name10) => len(name10) >= 2), () => "FakeNitroEmoji");
  }
  function transform(content, receive) {
    let out = new Transform;
    if (!receive.emojis && !receive.stickers)
      return out;
    let content12 = content.trim(), found = links(content12);
    if (is_empty(found))
      return out;
    let alone = (() => {
      let value13 = found.slice(0, void 0);
      if (value13.length === 1 && (() => {
        let one = value13[0];
        return equal(one.written, content12);
      })()) {
        let one = value13[0];
        return !0;
      } else
        return !1;
    })();
    if (!receive.compound && !alone && !hyperlink_only(content12, found))
      return out;
    for (let item14 of items(found)) {
      let link = item14;
      if (receive.stickers && sticker_in(link.target) != null) {
        if (out.replace = append(out.replace, [clone(link.written), ""]), !contains(out.sticker_links, link.target))
          out.sticker_links = append(out.sticker_links, link.target);
        continue;
      }
      {
        let value15, id, gif;
        if (receive.emojis && (value15 = emoji_in(link.target), value15 != null) && (id = value15[0], !0) && (gif = value15[1], !0)) {
          let animated = gif || equal(param(link.target, "animated"), "true"), name = emoji_name(param(link.target, "name")), markup = `<${(() => {
            if (animated)
              return "a";
            else
              return "";
          })()}:${name}:${id}>`;
          if (out.replace = append(out.replace, [clone(link.written), markup]), !contains(out.hide_links, link.target))
            out.hide_links = append(out.hide_links, link.target);
        }
      }
    }
    return dedup(out.replace), truncate(out.replace, 32), truncate(out.hide_links, MAX_LINKS), truncate(out.sticker_links, MAX_LINKS), out;
  }
  function word_boundary(text, at) {
    let value16 = and_then(at, (at17) => chars(text.slice(at17, void 0)).next());
    if (value16 != null && (() => !is_whitespace(value16))()) {
      let c = value16;
      return " ";
    } else
      return "";
  }
  function written(address, name, hyperlink, text) {
    if (hyperlink)
      return `[${replace(text, "{{NAME}}", name)}](${address})`;
    else
      return address;
  }
  function emoji_link(id, name, animated, size) {
    let ext18;
    if (animated)
      ext18 = "gif";
    else
      ext18 = "webp";
    return `https://cdn.discordapp.com/emojis/${id}.${ext18}?size=${size}&name=${encode(name)}&lossless=true`;
  }
  function sticker_link(id, name, gif, size) {
    let ext19;
    if (gif)
      ext19 = "gif";
    else
      ext19 = "png";
    return `https://media.discordapp.net/stickers/${id}.${ext19}?size=${size}&name=${encode(name)}&lossless=true`;
  }
  function encode(value) {
    let out = "";
    for (let item20 of items(bytes(value))) {
      let byte = item20;
      {
        let value21 = byte;
        if (value21 >= 65 && value21 <= 90 || value21 >= 97 && value21 <= 122 || value21 >= 48 && value21 <= 57 || value21 === 45 || value21 === 95 || value21 === 46 || value21 === 126)
          out = append(out, String.fromCodePoint(byte));
        else if (value21 === 32)
          out = append(out, "+");
        else
          out += `%${format(byte, "02X")}`;
      }
    }
    return out;
  }
  function swap_emoji(text, markup, link) {
    let value22 = find(text, markup);
    if (value22 == null)
      return text;
    let offset = value22, before = word_boundary(text, map(checked_sub(offset, 1), (at) => map_or(last(char_indices(text.slice(0, offset))), at, (arg23) => arg23[0]))), after = word_boundary(text, filter(offset + len(markup), (end) => end < len(text)));
    return `${text.slice(0, offset)}${before}${link}${after}${text.slice(offset + len(markup), void 0)}`;
  }

  class FakeNitro {
    host = new Host;
    $receive() {
      return Object.assign(new Receive, {
        emojis: this.host.boolean("transform_emojis"),
        stickers: this.host.boolean("transform_stickers"),
        compound: this.host.boolean("transform_compound_sentence")
      });
    }
    $decorate(request) {
      let found = transform(request.body_raw, this.$receive());
      if (is_empty(found))
        return;
      let answer = { replace: collect(map(iter(found.replace), (arg24) => {
        let from = arg24[0], to = arg24[1];
        return { from, to };
      })) };
      if (!is_empty(found.hide_links))
        answer.hide_links = found.hide_links;
      if (!is_empty(found.sticker_links))
        answer.sticker_links = found.sticker_links;
      return answer;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        redecorate();
    }
    $hook(_ctx, _hook) {
      return "unchanged";
    }
  }

  class Receive {
    emojis = !1;
    stickers = !1;
    compound = !1;
  }

  class Link {
    written = "";
    target = "";
  }

  class Transform {
    replace = [];
    hide_links = [];
    sticker_links = [];
    $is_empty() {
      return is_empty(this.replace) && is_empty(this.hide_links) && is_empty(this.sticker_links);
    }
  }
  var plugin = new FakeNitro;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
