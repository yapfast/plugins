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

  // packages/rich-magnet-links/main.js
  var exports_main = {};
  __export(exports_main, {
    BUDGET: () => BUDGET,
    HELD: () => HELD,
    Magnet: () => Magnet,
    Magnets: () => Magnets,
    clean: () => clean,
    decode: () => decode,
    escape: () => escape,
    human_size: () => human_size,
    in_code: () => in_code,
    magnets: () => magnets,
    parse: () => parse2,
    plural: () => plural
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/rich-magnet-links/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.rich-magnet-links",
    name: "Rich Magnet Links",
    version: "1.1.1",
    description: "Shows each magnet link in a message as the file's name in place of the long link (on your screen only; copying or replying takes the real text), with its size, hash and trackers in a card under the message with Copy and Open in your torrent app. Opening one hands it to the app your system opens magnet links with, after Yapfast asks. A port of Equicord's RichMagnetLinks.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/rich-magnet-links",
    source: "https://github.com/yapfast/plugins/tree/main/packages/rich-magnet-links",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "decorate"] },
    permissions: {
      capabilities: ["messages.read", "messages.filter", "open.app", "clipboard.write"],
      schemes: ["magnet"]
    },
    settings: [
      {
        key: "show",
        type: "select",
        label: "Show each magnet link",
        description: "In a card under the message with buttons, as one line under the text, or only by highlighting its text.",
        default: "card",
        options: [{ value: "card", label: "A card with buttons" }, { value: "line", label: "One line under it" }, { value: "mark", label: "Only highlight its text" }]
      },
      { key: "replace", type: "bool", label: "Show the file's name in place of the link", description: "As the original's pill does. Only on your screen: copying or replying takes the real link. A link over 500 characters keeps its words.", default: !0 },
      { key: "highlight", type: "bool", label: "Highlight a link's text, with the file's name on hover", description: "For a link that stays as text, such as one over 500 characters.", default: !1 },
      {
        key: "hash",
        type: "bool",
        label: "Show the info hash",
        default: !1,
        when: { show: { setting: "show", is: "card" } }
      },
      {
        key: "trackers",
        type: "bool",
        label: "List the trackers",
        description: "Off, the card says how many there are.",
        default: !1,
        when: { show: { setting: "show", is: "card" } }
      },
      {
        key: "open",
        type: "bool",
        label: "An Open button",
        description: "Hands the link to the app your system opens magnet links with, after Yapfast asks.",
        default: !0,
        when: { show: { setting: "show", is: "card" } }
      },
      {
        key: "copy",
        type: "bool",
        label: "A Copy button",
        default: !1,
        when: { show: { setting: "show", is: "card" } }
      },
      { key: "most", type: "integer", label: "Most magnet links shown under one message", default: 4, min: 1, max: 8 },
      { key: "own", type: "bool", label: "In your own messages too", default: !0 }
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
  var push_back = append;
  var pop_front = (x) => x.shift();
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
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  var split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  function match_indices(x, p) {
    let a = [];
    for (let i = 0;i < x.length; ) {
      let j = find(x.slice(i), p);
      if (j == null)
        break;
      let s = typeof p === "string" ? p : x[i + j];
      a.push([i + j, s]), i += j + Math.max(s.length, 1);
    }
    return iter(a);
  }
  var matches = (x, p) => map(match_indices(x, p), (pair) => pair[1]);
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
  var is_control = (c) => /^\p{Cc}$/u.test(c);
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function heading(text4) {
    return cell("heading", text4);
  }
  function code(text5) {
    return cell("code", text5);
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function list(items, ordered) {
    return { kind: "list", items: collect(iter(items)), ordered };
  }
  function divider() {
    return { kind: "divider" };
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
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/rich-magnet-links/main.js
  var HELD = 400, BUDGET = 60;
  function plural(count, word) {
    if (equal(count, 1))
      return `1 ${word}`;
    else
      return `${count} ${word}s`;
  }
  function human_size(bytes) {
    let UNITS = ["KB", "MB", "GB", "TB", "PB"];
    if (bytes < 1024)
      return `${bytes} bytes`;
    let value = bytes / 1024, unit = 0;
    while (value >= 1024 && unit < len(UNITS) - 1)
      value /= 1024, unit += 1;
    if (value >= 100)
      return `${format(value, ".0")} ${UNITS[unit]}`;
    else
      return `${format(value, ".1")} ${UNITS[unit]}`;
  }
  function decode(text, plus) {
    let bytes = as_bytes(text), out = [], at = 0;
    while (at < len(bytes)) {
      let byte = bytes[at];
      {
        let value1, value;
        if (equal(byte, 37) && at + 2 < len(bytes) && (value1 = and_then(ok(from_utf8(bytes.slice(at + 1, at + 3))), (hex) => ok(from_str_radix(hex, 16))), value1 != null) && (value = value1, !0)) {
          out = append(out, value), at += 3;
          continue;
        }
      }
      out = append(out, (() => {
        if (plus && equal(byte, 43))
          return 32;
        else
          return byte;
      })()), at += 1;
    }
    return from_utf8_lossy(out);
  }
  function clean(text) {
    let kept = joinText(filter(map(chars(text), (c) => {
      if (is_control(c))
        return " ";
      else
        return c;
    }), (c) => !(() => {
      let value2 = c;
      if (value2 >= "​" && value2 <= "‏" || value2 >= "‪" && value2 <= "‮" || value2 >= "⁦" && value2 <= "⁩" || value2 === "\uFEFF")
        return !0;
      else
        return !1;
    })()));
    return collect(split_whitespace(kept)).join(" ");
  }
  function parse2(link) {
    let magnet = Object.assign(new Magnet, { link }), query = map_or(split_once(link, "?"), "", (arg3) => arg3[1]);
    for (let item4 of items(split(query, "&"))) {
      let pair = item4, value5 = split_once(pair, "=") ?? [pair, ""], key = value5[0], value = value5[1], value6 = decode(value, !0), key7 = (split(key, ".").next() ?? key).toLowerCase();
      {
        let value8 = as_str(key7);
        if (value8 === "dn" && (() => magnet.name == null)()) {
          let name = clean(value6);
          if (!is_empty(name))
            magnet.name = name;
        } else if (value8 === "xl")
          magnet.size = ok(parse(value6.trim())) ?? magnet.size;
        else if (value8 === "xt" && (() => magnet.hash == null)()) {
          let lower = value6.toLowerCase(), hash = map_or(find(iter(["urn:btih:", "urn:btmh:", "urn:sha1:", "urn:md5:"]), (prefix) => starts_with(lower, prefix)), as_str(value6), (prefix) => value6.slice(len(prefix), void 0)), hash9 = clean(hash);
          if (!is_empty(hash9))
            magnet.hash = hash9;
        } else if (value8 === "tr") {
          let tracker = clean(value6);
          if (!is_empty(tracker) && !contains(magnet.trackers, tracker))
            magnet.trackers = append(magnet.trackers, tracker);
        } else if (value8 === "ws") {
          let seed = clean(value6);
          if (!is_empty(seed) && !contains(magnet.seeds, seed))
            magnet.seeds = append(magnet.seeds, seed);
        }
      }
    }
    return magnet;
  }
  function magnets(body) {
    let lower = body.toLowerCase(), found = [];
    for (let item10 of items(match_indices(lower, "magnet:?"))) {
      let start = item10[0];
      if (is_some_and(chars(body.slice(0, start)).next_back(), is_alphanumeric))
        continue;
      let rest = body.slice(start, void 0), length = find(rest, (c) => is_whitespace(c) || is_control(c) || (() => {
        let value11 = c;
        if (value11 === "<" || value11 === ">" || value11 === '"' || value11 === "`")
          return !0;
        else
          return !1;
      })()) ?? len(rest), link = rest.slice(0, length);
      {
        let value12, last;
        while ((value12 = chars(link).next_back(), value12 != null) && (last = value12, !0)) {
          let unbalanced = (open, close) => equal(last, close) && matches(link, open).count() < matches(link, close).count();
          if ((() => {
            let value13 = last;
            if (value13 === "." || value13 === "," || value13 === ";" || value13 === "!" || value13 === "?" || value13 === "'" || value13 === "*" || value13 === "~" || value13 === "|")
              return !0;
            else
              return !1;
          })() || unbalanced("(", ")") || unbalanced("[", "]"))
            link = link.slice(0, len(link) - len_utf8(last));
          else
            break;
        }
      }
      if (len(link) > len("magnet:?") && !iter(found).any((known) => equal(known, link)))
        found = append(found, link);
    }
    return found;
  }
  function in_code(body, link) {
    return match_indices(body, link).any((arg14) => {
      let at = arg14[0];
      return equal(matches(body.slice(0, at), "`").count() % 2, 1);
    });
  }
  function escape(text) {
    let out = "";
    for (let item15 of items(chars(text))) {
      let c = item15;
      if ((() => {
        let value16 = c;
        if (value16 === "\\" || value16 === "*" || value16 === "_" || value16 === "~" || value16 === "`" || value16 === "|" || value16 === "[" || value16 === "]" || value16 === "<" || value16 === ">" || value16 === "#")
          return !0;
        else
          return !1;
      })())
        out = append(out, "\\");
      out = append(out, c);
    }
    return out;
  }

  class Magnet {
    link = "";
    name = void 0;
    size = void 0;
    hash = void 0;
    trackers = [];
    seeds = [];
    $title() {
      return otherwise(clone(this.name), () => "Unnamed torrent");
    }
    $summary() {
      let parts = [this.$title()];
      {
        let value17, size;
        if ((value17 = this.size, value17 != null) && (size = value17, !0))
          parts = append(parts, human_size(size));
      }
      if (!is_empty(this.trackers))
        parts = append(parts, plural(len(this.trackers), "tracker"));
      return parts.join(" · ");
    }
    $mark_words() {
      let chars2 = collect(chars(this.link));
      return collect(map(chunks(chars2, 200), (piece) => joinText(iter(piece))));
    }
  }

  class Magnets {
    host = new Host;
    links = Object.create(null);
    order = [];
    $remember(message, links) {
      if (insert(this.links, message, links) == null) {
        push_back(this.order, message);
        while (len(this.order) > HELD) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.links, old);
        }
      }
    }
    $card(found, replaced) {
      let hash = this.host.boolean("hash"), trackers = this.host.boolean("trackers"), open = this.host.boolean("open"), copy = this.host.boolean("copy"), rows = [], used = 0;
      for (let item19 of items(iter(found).enumerate())) {
        let index = item19[0], magnet = item19[1], part = [], cost = 0;
        if (index > 0)
          part = append(part, row([divider()])), cost += 2;
        if (!replaced[index])
          part = append(part, row([tip(heading(escape(magnet.$title())), magnet.$title())])), cost += 2;
        let facts = [];
        {
          let value20, size;
          if ((value20 = magnet.size, value20 != null) && (size = value20, !0))
            facts = append(facts, human_size(size));
        }
        if (!trackers || is_empty(magnet.trackers))
          facts = append(facts, plural(len(magnet.trackers), "tracker"));
        if (!is_empty(magnet.seeds))
          facts = append(facts, plural(len(magnet.seeds), "web seed"));
        if (!is_empty(facts))
          cost += 2, part = append(part, row([muted(facts.join(" · "))]));
        {
          let value21, value;
          if (hash && (value21 = magnet.hash, value21 != null) && (value = value21, !0))
            part = append(part, row([code(value)])), cost += 2;
        }
        let buttons = [];
        if (open)
          buttons = append(buttons, small(secondary(`open.${index}`, "Open in torrent app")));
        if (copy)
          buttons = append(buttons, small(secondary(`copy.${index}`, "Copy magnet link")));
        let button_cost22;
        if (is_empty(buttons))
          button_cost22 = 0;
        else
          button_cost22 = 1 + len(buttons);
        if (trackers && !is_empty(magnet.trackers)) {
          let room = saturating_sub(BUDGET, used + cost + button_cost22 + 2);
          if (room > 0) {
            let items = collect(map(iter(magnet.trackers).take(room), (t) => `\`${replace(t, "`", "'")}\``));
            if (len(magnet.trackers) > len(items))
              items.pop(), items = append(items, `and ${len(magnet.trackers) - len(items)} more`);
            cost += 2 + len(items), part = append(part, row([list(items, !1)]));
          }
        }
        if (!is_empty(buttons))
          part = append(part, end_buttons(buttons)), cost += button_cost22;
        if (used + cost > BUDGET)
          break;
        if (len(part) <= Number(index > 0))
          continue;
        used += cost, rows = extended(rows, part);
      }
      return !is_empty(rows) ? (() => tree(rows))() : void 0;
    }
    $decorate(request) {
      if (request.own && !this.host.boolean("own"))
        return;
      if (!contains(request.body.toLowerCase(), "magnet:?"))
        return;
      let most = integer(clamp(this.host.integer("most"), 1, 8)), found = collect(map(iter(magnets(request.body)).take(most), (link) => parse2(link)));
      if (is_empty(found))
        return;
      let swap = this.host.boolean("replace"), swaps = [], replaced = Array.from({ length: len(found) }, () => !1);
      for (let item23 of items(iter(found).enumerate())) {
        let index = item23[0], magnet = item23[1];
        if (!swap || chars(magnet.link).count() > TextSwap.FROM_CHARS || in_code(request.body, magnet.link))
          continue;
        let to = `**${escape(magnet.$title())}**`, bracketed = `<${magnet.link}>`;
        if (len(swaps) + 2 > TextSwap.MAX)
          break;
        if (contains(request.body, bracketed))
          swaps = append(swaps, TextSwap.new_(bracketed, as_str(to)));
        swaps = append(swaps, TextSwap.new_(as_str(magnet.link), to)), replaced[index] = !0;
      }
      let answer = Object.assign(new Decoration, {
        tooltips: collect(map(filter(zip(iter(found), replaced), (arg25) => !arg25[1]), (arg24) => {
          let m = arg24[0];
          return Tooltip.link(as_str(m.link), m.$summary());
        })),
        replace: swaps
      }), show = this.host.string("show");
      if (this.host.boolean("highlight"))
        answer.marks = collect(map(filter(zip(iter(found), replaced), (arg27) => !arg27[1]), (arg26) => arg26[0]).flat_map((m) => map(iter(m.$mark_words()), (words) => Mark.new_(words, "highlight").$tip(m.$summary()))));
      if (this.host.boolean("highlight") || equal(show, "mark"))
        for (let item29 of items(filter(zip(iter(found), replaced), (arg28) => arg28[1]))) {
          let magnet = item29[0], name = joinText(chars(magnet.$title()).take(200));
          answer.marks = append(answer.marks, Mark.new_(name, "highlight").$tip(magnet.$summary()));
        }
      {
        let value30 = as_str(show);
        if (value30 === "line") {
          let line = collect(map(iter(found), (m) => m.$summary())).join("  |  ");
          answer.annotation = Decoration.annotation(line, "accent").annotation;
        } else if (value30 === "mark")
          ;
        else
          answer.tree = this.$card(found, replaced), this.$remember(request.message, collect(map(iter(found), (m) => clone(m.link))));
      }
      return answer.$into_answer();
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("How links show", [form(["show", "replace", "highlight", "most", "own"])]);
      if (equal(this.host.string("show"), "card"))
        rows = extended(rows, group("The card", [form(["hash", "trackers", "open", "copy"])]));
      set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        redecorate(), this.$page();
    }
    $input(_ctx, input) {
      let value31 = input;
      if (value31?.kind !== "widget")
        return;
      let { slot, id, subject } = value31;
      if (!equal(slot, "message"))
        return;
      let value32 = split_once(id, ".");
      if (value32 == null)
        return;
      let what = value32[0], index = value32[1], value33 = parse(index);
      if (failed(value33))
        return;
      let index34 = value33, message = strip_prefix(subject, "e:") ?? subject, value35 = clone(and_then(otherwise(get(this.links, message), () => get(this.links, subject)), (links) => get(links, index34)));
      if (value35 == null)
        return;
      let link = value35;
      {
        let value36 = what;
        if (value36 === "open")
          post("open.url", { url: link });
        else if (value36 === "copy")
          post("clipboard.write", { text: link }), toast("Copied the magnet link");
      }
    }
  }
  var plugin = new Magnets;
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
    }
  });
})();
