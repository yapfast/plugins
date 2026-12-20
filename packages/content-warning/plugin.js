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

  // packages/content-warning/main.js
  var exports_main = {};
  __export(exports_main, {
    ContentWarning: () => ContentWarning,
    MARKDOWN: () => MARKDOWN,
    MAX_CHARS: () => MAX_CHARS,
    Matching: () => Matching,
    answer: () => answer,
    as_mark: () => as_mark,
    compile: () => compile,
    found: () => found,
    segments: () => segments,
    special: () => special
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/content-warning/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.content-warning",
    name: "Content Warning",
    version: "1.0.1",
    description: "Allows you to specify certain trigger words that will be covered by default. Clicking on the covered content will reveal it. Words can be plain words or regular expressions, whole words or inside them, with or without matching case. It can cover the whole message instead, cover its pictures too, and say under the text that something was covered. Works everywhere except the servers and channels you pick, or only in those. A port of Equicord's ContentWarning. Similar: Block Keywords (hides the message instead of covering the words).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/content-warning",
    source: "https://github.com/yapfast/plugins/tree/main/packages/content-warning",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "decorate"] },
    permissions: { capabilities: ["messages.read", "messages.filter", "storage", "servers.read"] },
    settings: [
      {
        key: "words",
        type: "list",
        label: "Flagged words",
        max_rows: 256,
        fields: [{ key: "word", type: "string", label: "Word", max_length: 200 }]
      },
      { key: "regex", type: "bool", label: "Treat each as a regular expression", description: "Advanced. Off, each is matched as it is written.", default: !1 },
      { key: "whole_word", type: "bool", label: "Whole words only", description: "Off, a word is covered inside longer words too, as the original does.", default: !1 },
      { key: "case", type: "bool", label: "Match case", default: !1 },
      {
        key: "cover",
        type: "select",
        label: "What is covered",
        description: "Covered text shows when you click it.",
        default: "words",
        options: [{ value: "words", label: "Only the trigger words" }, { value: "message", label: "The whole message's text" }]
      },
      {
        key: "notice",
        type: "select",
        label: "Line under the message",
        description: "Warning with the words names the matched words in the notice.",
        default: "warn",
        options: [{ value: "warn", label: "Content warning" }, { value: "words", label: "Warning with the words" }, { value: "off", label: "None" }]
      },
      { key: "blur_media", type: "bool", label: "Cover its pictures too", description: "A message with a trigger word has its pictures blurred until clicked.", default: !0 },
      { key: "own", type: "bool", label: "Cover your own messages too", default: !0 }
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
  var first = (x) => x?.[0], last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var escapePattern = (text) => text.replace(/[.*+?^$@{}()|[\]\\]/g, "\\$&");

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
  function field(row, key) {
    return String(row[key] ?? "");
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
  function code(text5) {
    return cell("code", text5);
  }
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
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

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64, SERVERS_TAG = "scope.servers";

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

  // packages/content-warning/main.js
  var MAX_CHARS = Mark.MAX_CHARS, MARKDOWN = ["*", "_", "~", "|", "`"];
  function compile(word, how) {
    let word1 = word.trim();
    if (is_empty(word1))
      return error("empty");
    let source2;
    if (how.regex)
      source2 = `(?:${word1})`;
    else
      source2 = escapePattern(word1);
    if (how.whole_word) {
      let wordy = (c) => is_some_and(c, (c3) => is_alphanumeric(c3) || equal(c3, "_"));
      if (how.regex || wordy(chars(word1).next()))
        source2 = `\\b${source2}`;
      if (how.regex || wordy(last(chars(word1))))
        source2 = `${source2}\\b`;
    }
    return map_err(new Pattern(source2).$case_insensitive(!how.case).$build(), (why) => to_string(why));
  }
  function as_mark(text) {
    let text4 = trim_matches(text, (c) => is_whitespace(c) || contains(MARKDOWN, c));
    return !is_empty(text4) && !contains(text4, `
`) && chars(text4).count() <= MAX_CHARS ? (() => text4)() : void 0;
  }
  function found(body, triggers) {
    let out = [];
    for (let item5 of items(lines(body))) {
      let line = item5;
      for (let item6 of items(triggers)) {
        let trigger = item6;
        for (let item7 of items(trigger.$find_iter(line))) {
          let hit = item7;
          {
            let value8, text;
            if ((value8 = as_mark(as_str(hit)), value8 != null) && (text = value8, !0) && !contains(out, text))
              out = append(out, text);
          }
        }
      }
    }
    return out;
  }
  function special(token) {
    let lower = token.toLowerCase();
    return starts_with(lower, "http://") || starts_with(lower, "https://") || starts_with(token, "<") && ends_with(token, ">");
  }
  function segments(body) {
    let out = [];
    for (let item9 of items(lines(body))) {
      let line10 = trim_start_matches(item9, [">", "#", "-", " "]);
      for (let item11 of items(split(line10, MARKDOWN))) {
        let piece = item11, words = [], flush = (words12, out13) => {
          let joined = words12.join(" ");
          words12 = clear(words12);
          let chars2 = collect(chars(joined));
          for (let item14 of items(chunks(chars2, MAX_CHARS))) {
            let chunk15 = joinText(iter(item14));
            {
              let value16, text;
              if ((value16 = as_mark(chunk15), value16 != null) && (text = value16, !0) && !contains(out13, text))
                out13 = append(out13, text);
            }
          }
        };
        for (let item17 of items(split(piece, " "))) {
          let word = item17;
          if (special(word))
            flush(words, out);
          else
            words = append(words, word);
        }
        flush(words, out);
      }
    }
    return sort_by_key(out, (text) => -chars(text).count()), out;
  }
  function answer(covered, named, notice, blur) {
    if (is_empty(covered))
      return;
    let marks = collect(map(iter(covered), (text) => Mark.new_(as_str(text), "spoiler"))), line18;
    {
      let value19 = notice;
      if (value19 === "warn")
        line18 = "Covered: click to show";
      else if (value19 === "words") {
        let words = [];
        for (let item20 of items(map(iter(named), (word) => word.toLowerCase()))) {
          let word = item20;
          if (!contains(words, word))
            words = append(words, word);
        }
        line18 = `Covered: ${words.join(", ")}`;
      } else
        line18 = void 0;
    }
    let base21;
    {
      let value22 = line18;
      if (value22 != null) {
        let line23 = value22;
        base21 = Decoration.annotation(line23, "warning");
      } else if (value22 == null)
        base21 = new Decoration;
    }
    return Object.assign(base21, { marks, blur_media: blur }).$into_answer();
  }

  class Matching {
    regex = !1;
    whole_word = !1;
    case = !1;
  }

  class ContentWarning {
    host = new Host;
    picker = Picker.default_();
    triggers = [];
    listed = [];
    probe = "";
    $matching() {
      return Object.assign(new Matching, {
        regex: this.host.boolean("regex"),
        whole_word: this.host.boolean("whole_word"),
        case: this.host.boolean("case")
      });
    }
    $rebuild() {
      let how = this.$matching();
      this.triggers = clear(this.triggers), this.listed = clear(this.listed);
      for (let item24 of items(this.host.rows("words"))) {
        let word = field(item24, "word");
        if (is_empty(word.trim()))
          continue;
        {
          let value25 = compile(word, how);
          if (!failed(value25)) {
            let regex = value25;
            this.triggers = append(this.triggers, regex), this.listed = append(this.listed, [word, void 0]);
          } else if (failed(value25)) {
            let why = value25.failure;
            this.listed = append(this.listed, [word, error(why)]);
          }
        }
      }
    }
    $page() {
      let tried = [row([input("probe", "Type a message to see what is covered", this.probe)])];
      if (is_empty(this.listed))
        tried = append(tried, row([
          empty_state("search", "No trigger words yet", "Add some above, then type here to see what is covered.")
        ]));
      for (let item26 of items(this.listed)) {
        let word = item26[0], state = item26[1], value28 = (() => {
          let value27 = state;
          if (failed(value27)) {
            let why = value27.failure;
            return [clip(why, 60), "danger"];
          } else if (!failed(value27))
            return ["Works", "success"];
        })(), said = value28[0], tone = value28[1];
        tried = append(tried, row([code(word), at_end(badge(said, tone))]));
      }
      if (!is_empty(this.probe.trim()) && !is_empty(this.listed)) {
        let covered = found(this.probe, this.triggers);
        tried = append(tried, card((() => {
          if (is_empty(covered))
            return [muted("Nothing in it would be covered.")];
          else {
            let words = collect(map(iter(covered), (word) => `\`${replace(word, "`", "'")}\``));
            return [muted("Would be covered"), text(words.join("  "))];
          }
        })()));
      }
      let rows = [row([settings_form(["words"])])];
      rows = extended(rows, group("Matching", [row([settings_form(["regex", "whole_word", "case"])])])), rows = extended(rows, group("What is covered", [
        row([settings_form(["cover", "notice", "blur_media", "own"])])
      ])), rows = extended(rows, this.picker.$rows("Where trigger words are covered.")), rows = extended(rows, group("Try it", tried)), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $decorate(request) {
      if (is_empty(request.body) || is_empty(this.triggers))
        return;
      if (request.own && !this.host.boolean("own"))
        return;
      if (!this.picker.scope.$covers(request.room))
        return;
      let named = found(request.body, this.triggers);
      if (is_empty(named))
        return;
      let covered29;
      if (equal(this.host.string("cover"), "message"))
        covered29 = segments(request.body);
      else
        covered29 = clone(named);
      return answer(covered29, named, this.host.string("notice"), this.host.boolean("blur_media"));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host), this.$rebuild(), this.$refresh_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item30 of items(answers.replies)) {
        let tag = item30[0], answer31 = item30[1];
        if (equal(tag, SERVERS_TAG) && this.picker.$servers_answered(answer31))
          redraw = !0;
      }
      if (answers.touched())
        this.$rebuild(), redecorate(), this.$page();
      if (redraw)
        this.$page();
    }
    $input(_ctx, input) {
      let value32 = input;
      if (value32?.kind !== "widget")
        return;
      let { slot, id, value } = value32;
      if (!equal(slot, "settings.page"))
        return;
      if (equal(id, "#opened"))
        this.$refresh_page();
      else if (equal(id, "probe"))
        this.probe = value, this.$page();
      else if (this.picker.$input(this.host, id, value))
        redecorate(), this.$page();
      else if (this.picker.$take_redraw())
        this.$page();
    }
  }
  var plugin = new ContentWarning;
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
