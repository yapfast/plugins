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

  // packages/markdown-tables/main.js
  var exports_main = {};
  __export(exports_main, {
    Row: () => Row,
    Table: () => Table,
    Tables: () => Tables,
    aligned: () => aligned,
    alignment: () => alignment,
    bare: () => bare,
    can_continue: () => can_continue,
    cells: () => cells,
    cut: () => cut,
    escaped_at: () => escaped_at,
    fence_mask: () => fence_mask,
    fence_open: () => fence_open,
    fit: () => fit,
    has_pipe: () => has_pipe,
    has_unescaped_pipe: () => has_unescaped_pipe,
    indented_code: () => indented_code,
    loose_at: () => loose_at,
    next_content: () => next_content,
    outer_pipes: () => outer_pipes,
    pad: () => pad,
    pieces: () => pieces,
    plain: () => plain,
    separator: () => separator,
    strip_outer: () => strip_outer,
    table_at: () => table_at,
    table_line: () => table_line,
    tables: () => tables
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/markdown-tables/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.markdown-tables",
    name: "Markdown Tables",
    version: "1.1.1",
    description: "Renders GitHub-style markdown tables found in messages: as a real table under the message (the pipes text taken away), or as aligned columns in place. A port of Equicord's MarkdownTables.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/markdown-tables",
    source: "https://github.com/yapfast/plugins/tree/main/packages/markdown-tables",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "decorate"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "messages.filter"
      ]
    },
    settings: [
      {
        key: "style",
        type: "select",
        label: "Draw tables as",
        description: "A table under the message, or aligned columns where the table was.",
        default: "table",
        options: [
          {
            value: "table",
            label: "A table under the message"
          },
          {
            value: "text",
            label: "Aligned text in place"
          }
        ]
      },
      {
        key: "hide_toggle",
        type: "bool",
        label: "Hide toggle",
        description: "Hide the Table/Raw toggle and always show rendered tables.",
        default: !0
      },
      {
        key: "hide_source",
        type: "bool",
        label: "Take the table's own text away",
        description: "The pipes and dashes are not shown above the table; Raw shows them again.",
        default: !0,
        when: {
          show: {
            setting: "style",
            is: "table"
          }
        }
      },
      {
        key: "mine",
        type: "bool",
        label: "Draw tables in your own messages too",
        default: !0
      },
      {
        key: "most",
        type: "integer",
        label: "Most tables in one message",
        default: 8,
        min: 1,
        max: 30
      },
      {
        key: "rows",
        type: "integer",
        label: "Most rows drawn in a table",
        default: 20,
        min: 1,
        max: 200
      },
      {
        key: "markdown",
        type: "bool",
        label: "Show bold, italic and code in cells",
        default: !0,
        when: {
          show: {
            setting: "style",
            is: "table"
          }
        }
      },
      {
        key: "max_cell",
        type: "integer",
        label: "Longest cell in aligned text",
        description: "Longer cells are cut short with an ellipsis.",
        default: 40,
        min: 8,
        max: 200,
        when: {
          show: {
            setting: "style",
            is: "text"
          }
        }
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
  var iter_once = (x) => new Sequence([x]), collect = (x) => [...x];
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0, strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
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
  var repeat = (x, n) => x.repeat(n);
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
  function resize(a, n, v) {
    while (a.length < n)
      a.push(clone(v));
    truncate(a, n);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var first_mut = first;
  var last_mut = last;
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
  function table(header, rows) {
    return { kind: "table", header, table: rows };
  }
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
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

  // packages/markdown-tables/main.js
  function bare(id) {
    return strip_prefix(id, "e:") ?? id;
  }
  function escaped_at(chars, index) {
    return equal(iter(chars.slice(0, index)).rev().take_while((c) => equal(c, "\\")).count() % 2, 1);
  }
  function has_unescaped_pipe(line) {
    let chars2 = collect(chars(line));
    return range(0, len(chars2)).any((i) => equal(chars2[i], "|") && !escaped_at(chars2, i));
  }
  function has_pipe(line) {
    let chars2 = collect(chars(line));
    return has_unescaped_pipe(line) || filter(range(0, len(chars2)), (i) => equal(chars2[i], "|") && escaped_at(chars2, i)).count() >= 2;
  }
  function fence_open(line) {
    try {
      let rest = trim_start_matches(line, " ");
      if (len(line) - len(rest) > 3)
        return;
      let c = requireValue(filter(chars(rest).next(), (c) => equal(c, "`") || equal(c, "~"))), n = chars(rest).take_while((x) => equal(x, c)).count();
      return n >= 3 ? [c, n] : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function indented_code(line) {
    return starts_with(line, "    ") || starts_with(line, "\t");
  }
  function table_line(line) {
    return !is_empty(line.trim()) && !indented_code(line) && fence_open(line) == null && has_pipe(line);
  }
  function strip_outer(line) {
    let chars2 = collect(chars(line.trim())), start = Number(equal(first(chars2), "|")), end = len(chars2);
    if (end > start && equal(chars2[end - 1], "|") && !escaped_at(chars2, end - 1))
      end -= 1;
    return clone(chars2.slice(start, end));
  }
  function outer_pipes(line) {
    let t = line.trim();
    return (starts_with(t, "|") || starts_with(t, "\\|")) && (ends_with(t, "|") || ends_with(t, "\\|"));
  }
  function cells(line) {
    let source1;
    if (has_unescaped_pipe(line))
      source1 = line;
    else
      source1 = replace(line, "\\|", "|");
    let row = strip_outer(source1), out = [], current = "", i = 0;
    while (i < len(row)) {
      let c = row[i];
      if (equal(c, "\\") && equal(get(row, i + 1), "|") && !escaped_at(row, i)) {
        current = append(current, "|"), i += 2;
        continue;
      }
      if (equal(c, "|") && !escaped_at(row, i))
        out = append(out, take(current, (next) => current = next).trim());
      else
        current = append(current, c);
      i += 1;
    }
    return out = append(out, current.trim()), out;
  }
  function alignment(cell) {
    let c = cell.trim(), inner = strip_prefix(c, ":") ?? c, inner2 = strip_suffix(inner, ":") ?? inner;
    if (len(inner2) < 3 || !chars(inner2).all((x) => equal(x, "-")))
      return;
    return (() => {
      let value3 = [starts_with(c, ":"), ends_with(c, ":")];
      if (value3[0] === !0 && value3[1] === !0)
        return "Center";
      else if (value3[0] === !0 && value3[1] === !1)
        return "Left";
      else if (value3[0] === !1 && value3[1] === !0)
        return "Right";
      else
        return "None";
    })();
  }
  function separator(line) {
    if (!table_line(line))
      return;
    let found = cells(line);
    if (len(found) < 2)
      return;
    return collect(map(iter(found), (c) => alignment(c)));
  }
  function fit(cells4, width) {
    return resize(cells4, width, ""), cells4;
  }
  function next_content(lines, from, fenced) {
    for (let item5 of items(iter(lines).enumerate().skip(from))) {
      let i = item5[0], line = item5[1];
      if (fenced[i])
        return;
      if (!is_empty(line.trim()))
        return i;
    }
    return;
  }
  function can_continue(lines, at, fenced) {
    let value6 = at;
    if (value6 == null)
      return !1;
    let i = value6;
    if (fenced[i] || !table_line(lines[i]) || separator(lines[i]) != null)
      return !1;
    return i + 1 >= len(lines) || fenced[i + 1] || separator(lines[i + 1]) == null;
  }
  function fence_mask(lines) {
    let mask = Array.from({ length: len(lines) }, () => !1), open = void 0;
    for (let item7 of items(iter(lines).enumerate())) {
      let i = item7[0], line = item7[1];
      {
        let value8 = open;
        if (value8 == null) {
          let fence = fence_open(line);
          if (fence != null)
            open = fence, mask[i] = !0;
        } else if (value8 != null) {
          let c = value8[0], n = value8[1];
          {
            mask[i] = !0;
            let t = line.trimStart(), run = chars(t).take_while((x) => equal(x, c)).count();
            if (run >= n && is_empty(t.slice(run * len_utf8(c), void 0).trim()))
              open = void 0;
          }
        }
      }
    }
    return mask;
  }
  function table_at(lines, at, fenced) {
    try {
      if (at + 1 >= len(lines) || fenced[at] || fenced[at + 1] || !table_line(lines[at]) || !table_line(lines[at + 1]))
        return;
      let header = cells(lines[at]);
      if (len(header) < 2)
        return;
      let aligns = requireValue(separator(lines[at + 1])), width = len(aligns), rows = [], cursor = at + 2;
      while (cursor < len(lines) && !fenced[cursor]) {
        let line = lines[cursor];
        if (table_line(line)) {
          rows = append(rows, fit(cells(line), width)), cursor += 1;
          continue;
        }
        if (!is_empty(rows)) {
          let next = next_content(lines, cursor + 1, fenced);
          if (is_empty(line.trim())) {
            if (can_continue(lines, next, fenced)) {
              cursor = next ?? cursor;
              continue;
            }
          } else if (can_continue(lines, next, fenced)) {
            let cell = last_mut(rows)[width - 1];
            cell = `${cell}
${line.trim()}`.trim(), cursor += 1;
            continue;
          }
        }
        break;
      }
      while (cursor > at + 2 && is_empty(lines[cursor - 1].trim()))
        cursor -= 1;
      if (is_empty(rows))
        return;
      return [
        Object.assign(new Table, {
          header: fit(header, width),
          aligns,
          rows,
          first: at,
          last: cursor - 1
        }),
        cursor
      ];
    } catch (error) {
      return propagate(error);
    }
  }
  function loose_at(lines, at, fenced) {
    if (fenced[at] || !table_line(lines[at]) || !outer_pipes(lines[at]))
      return;
    let width = len(cells(lines[at]));
    if (width < 3)
      return;
    let rows = [], cursor = at;
    while (cursor < len(lines) && !fenced[cursor] && table_line(lines[cursor]) && outer_pipes(lines[cursor])) {
      let row = cells(lines[cursor]);
      if (len(row) < 3)
        break;
      rows = append(rows, fit(row, width)), cursor += 1;
    }
    return len(rows) >= 2 ? (() => [
      Object.assign(new Table, {
        header: [],
        aligns: Array.from({ length: width }, () => "None"),
        rows,
        first: at,
        last: cursor - 1
      }),
      cursor
    ])() : void 0;
  }
  function tables(body) {
    let lines = collect(split(body, `
`)), fenced = fence_mask(lines), out = [], i = 0;
    while (i + 1 < len(lines)) {
      let value10, table, next;
      if ((value10 = otherwise(table_at(lines, i, fenced), () => loose_at(lines, i, fenced)), value10 != null) && (table = value10[0], !0) && (next = value10[1], !0))
        out = append(out, table), i = next;
      else
        i += 1;
    }
    return out;
  }
  function pieces(lines, table, whole) {
    try {
      let out = [];
      for (let item11 of items(lines.slice(table.first, table.last + 1))) {
        let line = item11, n = chars(line).count();
        if (n > TextSwap.FROM_CHARS)
          return;
        {
          let value12 = last_mut(out);
          if (value12 != null && (() => chars(value12).count() + 1 + n <= TextSwap.FROM_CHARS)()) {
            let piece = value12;
            piece = append(piece, `
`), out[out.length - 1] = piece + line;
          } else
            out = append(out, line);
        }
      }
      if (whole) {
        if (table.last + 1 < len(lines)) {
          let last = requireValue(last_mut(out));
          if (chars(last).count() < TextSwap.FROM_CHARS)
            out[out.length - 1] = last + `
`;
        } else if (table.first > 0) {
          let first = requireValue(first_mut(out));
          if (chars(first).count() < TextSwap.FROM_CHARS)
            out[0] = `
` + first;
        }
      }
      return out;
    } catch (error) {
      return propagate(error);
    }
  }
  function plain(cell) {
    return replace(replace(cell, ["*", "_", "`", "~"], ""), `
`, " ");
  }
  function cut(cell, most) {
    if (chars(cell).count() > most)
      return `${joinText(chars(cell).take(saturating_sub(most, 1)))}…`;
    else
      return cell;
  }
  function pad(cell, width, align) {
    let gap = saturating_sub(width, chars(cell).count());
    {
      let value13 = align;
      if (value13 === "Right")
        return `${repeat(" ", gap)}${cell}`;
      else if (value13 === "Center")
        return `${repeat(" ", Math.trunc(gap / 2))}${cell}${repeat(" ", gap - Math.trunc(gap / 2))}`;
      else
        return `${cell}${repeat(" ", gap)}`;
    }
  }
  function aligned(table, rows, most) {
    let all14;
    if (is_empty(table.header))
      all14 = collect(iter(table.rows));
    else
      all14 = collect(iter_once(table.header).chain(iter(table.rows)));
    let width = len(table.aligns), shown_rows = Math.min(rows + Number(!is_empty(table.header)), len(all14)), text = (row) => collect(map(iter(row), (c) => cut(plain(c), most))), grid = collect(map(iter(all14).take(shown_rows), (r) => text(r))), widths = collect(map(range(0, width), (c) => Math.max(map(iter(grid), (r) => chars(r[c]).count()).max() ?? 0, 3))), line = (row) => `| ${collect(map(iter(row).enumerate(), (arg15) => {
      let c = arg15[0], v = arg15[1];
      return pad(v, widths[c], (() => {
        if (is_empty(table.header))
          return "None";
        else
          return table.aligns[c];
      })());
    })).join(" | ")} |`, out = [];
    for (let item17 of items(iter(grid).enumerate())) {
      let n = item17[0], row = item17[1];
      if (out = append(out, line(row)), equal(n, 0) && !is_empty(table.header)) {
        let rule = collect(map(iter(widths), (w) => repeat("-", w)));
        out = append(out, `|-${rule.join("-|-")}-|`);
      }
    }
    if (shown_rows < len(all14))
      out = append(out, `… ${len(all14) - shown_rows} more rows`);
    let block = `\`\`\`
${out.join(`
`)}
\`\`\``;
    while (chars(block).count() > TextSwap.TO_CHARS && len(out) > 3)
      remove(out, saturating_sub(len(out), 2)), block = `\`\`\`
${out.join(`
`)}
\`\`\``;
    return block;
  }

  class Tables {
    host = new Host;
    raw = [];
    $answer(row2) {
      let raw_text18;
      if (is_empty(row2.body_raw))
        raw_text18 = as_str(row2.body);
      else
        raw_text18 = as_str(row2.body_raw);
      if (is_empty(raw_text18) || !contains(raw_text18, "|") || row2.own && !this.host.boolean("mine"))
        return;
      let found = tables(raw_text18);
      if (is_empty(found))
        return;
      let lines = collect(split(raw_text18, `
`)), most = integer(Math.max(this.host.integer("most"), 1)), allowed_rows = integer(Math.max(this.host.integer("rows"), 1)), in_place = equal(this.host.string("style"), "text"), hide_source = !in_place && this.host.boolean("hide_source"), plain_cells = !this.host.boolean("markdown"), max_cell = integer(Math.max(this.host.integer("max_cell"), 8)), toggle = !this.host.boolean("hide_toggle"), raw = toggle && contains(this.raw, bare(row2.message)), tree_rows = [], swaps = [], budget = 60;
      if (toggle)
        tree_rows = append(tree_rows, row([
          segmented("view", ["Table", "Raw"], (() => {
            if (raw)
              return "Raw";
            else
              return "Table";
          })())
        ])), budget -= 2;
      for (let item19 of items(iter(found).take(most))) {
        let table2 = item19, parts = filter(pieces(lines, table2, hide_source && !raw), (parts) => len(swaps) + len(parts) <= TextSwap.MAX) ?? "", source = lines.slice(table2.first, table2.last + 1).join(`
`), replacement20;
        if (raw)
          replacement20 = chars(source).count() + 12 <= TextSwap.TO_CHARS ? (() => `\`\`\`markdown
${source}
\`\`\``)() : void 0;
        else if (in_place)
          replacement20 = aligned(table2, allowed_rows, max_cell);
        else if (hide_source)
          replacement20 = "";
        else
          replacement20 = void 0;
        {
          let value21, first;
          if ((value21 = filter(replacement20, (arg22) => !is_empty(parts)), value21 != null) && (first = value21, !0))
            for (let item23 of items(iter(parts).enumerate())) {
              let n = item23[0], piece = item23[1];
              swaps = append(swaps, TextSwap.new_(clone(piece), (() => {
                if (equal(n, 0))
                  return clone(first);
                else
                  return "";
              })()));
            }
        }
        if (raw || in_place)
          continue;
        let width = Math.min(len(table2.aligns), 8), fits = Math.max(saturating_sub(budget / width, 1), 1), shown = Math.min(Math.min(len(table2.rows), allowed_rows), fits), strip = (cell) => {
          if (plain_cells)
            return plain(cell);
          else
            return replace(cell, `
`, " ");
        }, header = collect(map(iter(table2.header).take(width), strip)), body = collect(map(iter(table2.rows).take(shown), (r) => collect(map(iter(r).take(width), strip))));
        if (!plain_cells && !is_empty(header)) {
          let bold = collect(map(drain(header, range(0, void 0)), (name) => {
            if (is_empty(name.trim()) || contains(name, "*"))
              return name;
            else
              return `**${name.trim()}**`;
          }));
          insert(body, 0, bold);
        }
        let refs = collect(map(iter(header), as_str));
        if (budget = saturating_sub(budget, width * (shown + 1)), tree_rows = append(tree_rows, row([table(refs, body)])), shown < len(table2.rows))
          tree_rows = append(tree_rows, row([muted(`${len(table2.rows) - shown} more rows not drawn`)]));
        if (budget < 4)
          break;
      }
      let tree2 = len(tree_rows) > Number(toggle) || toggle && (raw || in_place) ? (() => tree(tree_rows))() : void 0;
      return Object.assign(new Decoration, { tree: tree2, replace: swaps }).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        redecorate();
    }
    $input(_ctx, input) {
      let value24 = input;
      if (value24?.kind !== "widget")
        return;
      let { slot, id, value, subject } = value24;
      if (!equal(slot, "message") || !equal(id, "view"))
        return;
      let message = bare(subject);
      if (equal(value, "Raw"))
        insert(this.raw, message);
      else
        remove(this.raw, message);
      redecorate();
    }
  }

  class Row {
    message = "";
    body = "";
    body_raw = "";
    own = !1;
  }

  class Table {
    header = [];
    aligns = [];
    rows = [];
    first = 0;
    last = 0;
  }
  var plugin = new Tables;
  register({
    decorate(request) {
      return plugin.$answer(request);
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
