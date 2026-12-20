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

  // packages/shiki-codeblocks/main.js
  var exports_main = {};
  __export(exports_main, {
    C_LIKE: () => C_LIKE,
    Language: () => Language,
    MOST_SPANS: () => MOST_SPANS,
    Options: () => Options,
    Shiki: () => Shiki,
    colour: () => colour,
    language: () => language
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/shiki-codeblocks/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.shiki-codeblocks",
    name: "Shiki Codeblocks",
    version: "1.0.1",
    description: "Syntax colouring for code blocks in messages: keywords, strings, numbers, comments, types and function names for about thirty languages, coloured by your theme. A port of Vencord's ShikiCodeblocks.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/shiki-codeblocks",
    source: "https://github.com/yapfast/plugins/tree/main/packages/shiki-codeblocks",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["code"] },
    permissions: { capabilities: ["messages.read"] },
    settings: [
      { key: "guess", type: "bool", label: "Colour blocks that name no language", description: "As a C-like language: comments, strings and numbers come out right for most code.", default: !0 },
      { key: "functions", type: "bool", label: "Colour function names", default: !0 },
      { key: "types", type: "bool", label: "Colour capitalised names as types", default: !0 },
      {
        key: "types_as",
        type: "select",
        label: "Types look like",
        description: "Some themes draw types close to comments; draw them in the function or keyword colour instead.",
        default: "type",
        options: [{ value: "type", label: "Types (the theme's own colour)" }, { value: "function", label: "Function names" }, { value: "keyword", label: "Keywords" }]
      },
      { key: "operators", type: "bool", label: "Colour operators and punctuation", default: !0 },
      { key: "skip", type: "string", label: "Ignored languages", description: "Comma separated list of languages to leave to Yapfast's default code blocks", default: "ansi, txt, text, plain", placeholder: "ansi, diff", max_length: 256 }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x);
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x)), is_uppercase = (x) => /^\p{Lu}$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var last_mut = last;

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

  // packages/shiki-codeblocks/main.js
  var MOST_SPANS = 512, C_LIKE = Object.assign({}, {
    keywords: [
      "if",
      "else",
      "for",
      "while",
      "do",
      "switch",
      "case",
      "default",
      "break",
      "continue",
      "return",
      "goto",
      "struct",
      "union",
      "enum",
      "typedef",
      "const",
      "static",
      "extern",
      "sizeof",
      "true",
      "false",
      "null",
      "new",
      "delete",
      "class",
      "public",
      "private",
      "protected",
      "virtual",
      "this",
      "namespace",
      "using",
      "template",
      "typename",
      "try",
      "catch",
      "throw",
      "import",
      "package",
      "void",
      "nullptr"
    ],
    types: [
      "int",
      "char",
      "float",
      "double",
      "long",
      "short",
      "unsigned",
      "signed",
      "bool",
      "size_t",
      "auto"
    ],
    line_comments: ["//"],
    block_comment: ["/*", "*/"],
    quotes: `"'`,
    sigils: !1,
    keyed: !1,
    markup: !1
  });
  function language(name) {
    let RUST = Object.assign({}, {
      keywords: [
        "as",
        "async",
        "await",
        "break",
        "const",
        "continue",
        "crate",
        "dyn",
        "else",
        "enum",
        "extern",
        "false",
        "fn",
        "for",
        "if",
        "impl",
        "in",
        "let",
        "loop",
        "match",
        "mod",
        "move",
        "mut",
        "pub",
        "ref",
        "return",
        "self",
        "Self",
        "static",
        "struct",
        "super",
        "trait",
        "true",
        "type",
        "unsafe",
        "use",
        "where",
        "while",
        "macro_rules"
      ],
      types: [
        "i8",
        "i16",
        "i32",
        "i64",
        "i128",
        "isize",
        "u8",
        "u16",
        "u32",
        "u64",
        "u128",
        "usize",
        "f32",
        "f64",
        "bool",
        "char",
        "str",
        "String",
        "Vec",
        "Option",
        "Result",
        "Box",
        "Some",
        "None",
        "Ok",
        "Err"
      ],
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: '"',
      sigils: !1,
      keyed: !1,
      markup: !1
    }), JS = Object.assign({}, {
      keywords: [
        "var",
        "let",
        "const",
        "function",
        "return",
        "if",
        "else",
        "for",
        "while",
        "do",
        "switch",
        "case",
        "default",
        "break",
        "continue",
        "new",
        "delete",
        "typeof",
        "instanceof",
        "in",
        "of",
        "class",
        "extends",
        "super",
        "this",
        "import",
        "export",
        "from",
        "as",
        "async",
        "await",
        "yield",
        "try",
        "catch",
        "finally",
        "throw",
        "true",
        "false",
        "null",
        "undefined",
        "void",
        "interface",
        "type",
        "enum",
        "implements",
        "public",
        "private",
        "protected",
        "readonly",
        "static",
        "declare",
        "keyof"
      ],
      types: [
        "string",
        "number",
        "boolean",
        "any",
        "unknown",
        "never",
        "object",
        "Promise",
        "Array",
        "Map",
        "Set",
        "Record"
      ],
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'`",
      sigils: !1,
      keyed: !1,
      markup: !1
    }), PYTHON = Object.assign({}, {
      keywords: [
        "and",
        "as",
        "assert",
        "async",
        "await",
        "break",
        "class",
        "continue",
        "def",
        "del",
        "elif",
        "else",
        "except",
        "finally",
        "for",
        "from",
        "global",
        "if",
        "import",
        "in",
        "is",
        "lambda",
        "nonlocal",
        "not",
        "or",
        "pass",
        "raise",
        "return",
        "try",
        "while",
        "with",
        "yield",
        "True",
        "False",
        "None",
        "self",
        "match",
        "case"
      ],
      types: ["int", "str", "float", "bool", "list", "dict", "set", "tuple", "bytes", "object"],
      line_comments: ["#"],
      block_comment: void 0,
      quotes: `"'`,
      sigils: !1,
      keyed: !1,
      markup: !1
    }), GO = Object.assign({}, {
      keywords: [
        "break",
        "case",
        "chan",
        "const",
        "continue",
        "default",
        "defer",
        "else",
        "fallthrough",
        "for",
        "func",
        "go",
        "goto",
        "if",
        "import",
        "interface",
        "map",
        "package",
        "range",
        "return",
        "select",
        "struct",
        "switch",
        "type",
        "var",
        "true",
        "false",
        "nil"
      ],
      types: [
        "int",
        "int8",
        "int16",
        "int32",
        "int64",
        "uint",
        "uint8",
        "uint32",
        "uint64",
        "float32",
        "float64",
        "string",
        "bool",
        "byte",
        "rune",
        "error",
        "any"
      ],
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'`",
      sigils: !1,
      keyed: !1,
      markup: !1
    }), SHELL = Object.assign({}, {
      keywords: [
        "if",
        "then",
        "else",
        "elif",
        "fi",
        "for",
        "while",
        "until",
        "do",
        "done",
        "case",
        "esac",
        "in",
        "function",
        "return",
        "local",
        "export",
        "set",
        "unset",
        "echo",
        "exit",
        "source",
        "sudo"
      ],
      types: [],
      line_comments: ["#"],
      block_comment: void 0,
      quotes: `"'`,
      sigils: !0,
      keyed: !1,
      markup: !1
    }), LUA = Object.assign({}, {
      keywords: [
        "and",
        "break",
        "do",
        "else",
        "elseif",
        "end",
        "false",
        "for",
        "function",
        "goto",
        "if",
        "in",
        "local",
        "nil",
        "not",
        "or",
        "repeat",
        "return",
        "then",
        "true",
        "until",
        "while",
        "continue",
        "export",
        "type"
      ],
      types: ["string", "number", "boolean", "table", "Instance", "Vector3", "CFrame"],
      line_comments: ["--"],
      block_comment: ["--[[", "]]"],
      quotes: "\"'`",
      sigils: !1,
      keyed: !1,
      markup: !1
    }), SQL = Object.assign({}, {
      keywords: [
        "select",
        "from",
        "where",
        "insert",
        "into",
        "values",
        "update",
        "set",
        "delete",
        "create",
        "table",
        "drop",
        "alter",
        "join",
        "left",
        "right",
        "inner",
        "outer",
        "on",
        "and",
        "or",
        "not",
        "null",
        "as",
        "order",
        "by",
        "group",
        "having",
        "limit",
        "distinct",
        "primary",
        "key",
        "index",
        "SELECT",
        "FROM",
        "WHERE",
        "INSERT",
        "INTO",
        "VALUES",
        "UPDATE",
        "SET",
        "DELETE",
        "CREATE",
        "TABLE",
        "JOIN",
        "ON",
        "AND",
        "OR",
        "NOT",
        "NULL",
        "AS",
        "ORDER",
        "BY",
        "GROUP",
        "LIMIT"
      ],
      types: ["int", "integer", "text", "varchar", "boolean", "real", "INTEGER", "TEXT", "VARCHAR"],
      line_comments: ["--"],
      block_comment: ["/*", "*/"],
      quotes: `'"`,
      sigils: !1,
      keyed: !1,
      markup: !1
    }), DATA = Object.assign({}, {
      keywords: ["true", "false", "null", "yes", "no", "on", "off"],
      types: [],
      line_comments: ["#"],
      block_comment: void 0,
      quotes: `"'`,
      sigils: !1,
      keyed: !0,
      markup: !1
    }), JSON2 = Object.assign({}, {
      keywords: ["true", "false", "null"],
      types: [],
      line_comments: [],
      block_comment: void 0,
      quotes: '"',
      sigils: !1,
      keyed: !0,
      markup: !1
    }), MARKUP = Object.assign({}, {
      keywords: [],
      types: [],
      line_comments: [],
      block_comment: ["<!--", "-->"],
      quotes: `"'`,
      sigils: !1,
      keyed: !1,
      markup: !0
    }), CSS = Object.assign({}, {
      keywords: ["important", "inherit", "initial", "none", "auto", "flex", "grid", "block", "inline"],
      types: [],
      line_comments: [],
      block_comment: ["/*", "*/"],
      quotes: `"'`,
      sigils: !1,
      keyed: !0,
      markup: !1
    }), PHP = Object.assign({}, {
      keywords: [
        "function",
        "return",
        "if",
        "else",
        "elseif",
        "foreach",
        "for",
        "while",
        "echo",
        "class",
        "public",
        "private",
        "protected",
        "static",
        "new",
        "use",
        "namespace",
        "true",
        "false",
        "null",
        "array",
        "as",
        "fn",
        "match"
      ],
      types: ["int", "string", "bool", "float", "array", "void", "mixed"],
      line_comments: ["//", "#"],
      block_comment: ["/*", "*/"],
      quotes: `"'`,
      sigils: !0,
      keyed: !1,
      markup: !1
    }), RUBY = Object.assign({}, {
      keywords: [
        "def",
        "end",
        "if",
        "elsif",
        "else",
        "unless",
        "while",
        "until",
        "for",
        "in",
        "do",
        "return",
        "class",
        "module",
        "self",
        "nil",
        "true",
        "false",
        "and",
        "or",
        "not",
        "yield",
        "begin",
        "rescue",
        "ensure",
        "require",
        "puts",
        "attr_accessor"
      ],
      types: [],
      line_comments: ["#"],
      block_comment: void 0,
      quotes: `"'`,
      sigils: !0,
      keyed: !1,
      markup: !1
    }), KOTLIN_SWIFT = Object.assign({}, {
      keywords: [
        "fun",
        "func",
        "val",
        "var",
        "let",
        "if",
        "else",
        "when",
        "switch",
        "case",
        "for",
        "while",
        "return",
        "class",
        "struct",
        "object",
        "interface",
        "protocol",
        "extension",
        "import",
        "package",
        "private",
        "public",
        "internal",
        "override",
        "true",
        "false",
        "null",
        "nil",
        "self",
        "this",
        "guard",
        "in",
        "is",
        "as",
        "init",
        "data",
        "sealed",
        "enum",
        "async",
        "await",
        "try",
        "catch"
      ],
      types: ["Int", "String", "Boolean", "Bool", "Double", "Float", "Unit", "Any", "List", "Array"],
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: `"'`,
      sigils: !1,
      keyed: !1,
      markup: !1
    }), CSHARP_JAVA = Object.assign({}, {
      keywords: [
        "abstract",
        "as",
        "base",
        "break",
        "case",
        "catch",
        "class",
        "const",
        "continue",
        "default",
        "do",
        "else",
        "enum",
        "extends",
        "final",
        "finally",
        "for",
        "foreach",
        "if",
        "implements",
        "import",
        "in",
        "interface",
        "is",
        "namespace",
        "new",
        "null",
        "override",
        "package",
        "private",
        "protected",
        "public",
        "readonly",
        "return",
        "sealed",
        "static",
        "super",
        "switch",
        "this",
        "throw",
        "throws",
        "true",
        "false",
        "try",
        "using",
        "var",
        "virtual",
        "void",
        "while",
        "async",
        "await",
        "record"
      ],
      types: [
        "int",
        "long",
        "short",
        "byte",
        "char",
        "float",
        "double",
        "boolean",
        "bool",
        "string",
        "String",
        "object",
        "Object",
        "List",
        "Map"
      ],
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: `"'`,
      sigils: !1,
      keyed: !1,
      markup: !1
    });
    return (() => {
      let value1 = as_str(name.trim().toLowerCase());
      if (value1 === "rust" || value1 === "rs")
        return RUST;
      else if (value1 === "js" || value1 === "javascript" || value1 === "jsx" || value1 === "ts" || value1 === "typescript" || value1 === "tsx" || value1 === "mjs" || value1 === "cjs")
        return JS;
      else if (value1 === "py" || value1 === "python" || value1 === "python3")
        return PYTHON;
      else if (value1 === "go" || value1 === "golang")
        return GO;
      else if (value1 === "sh" || value1 === "bash" || value1 === "zsh" || value1 === "shell" || value1 === "console" || value1 === "fish" || value1 === "ps1" || value1 === "powershell")
        return SHELL;
      else if (value1 === "lua" || value1 === "luau")
        return LUA;
      else if (value1 === "sql" || value1 === "sqlite" || value1 === "postgres" || value1 === "mysql")
        return SQL;
      else if (value1 === "yaml" || value1 === "yml" || value1 === "toml" || value1 === "ini" || value1 === "properties")
        return DATA;
      else if (value1 === "json" || value1 === "jsonc" || value1 === "json5")
        return JSON2;
      else if (value1 === "html" || value1 === "xml" || value1 === "svg" || value1 === "vue" || value1 === "svelte")
        return MARKUP;
      else if (value1 === "css" || value1 === "scss" || value1 === "sass" || value1 === "less")
        return CSS;
      else if (value1 === "php")
        return PHP;
      else if (value1 === "rb" || value1 === "ruby")
        return RUBY;
      else if (value1 === "kotlin" || value1 === "kt" || value1 === "swift")
        return KOTLIN_SWIFT;
      else if (value1 === "java" || value1 === "cs" || value1 === "csharp" || value1 === "c#" || value1 === "dart" || value1 === "scala")
        return CSHARP_JAVA;
      else if (value1 === "c" || value1 === "h" || value1 === "cpp" || value1 === "c++" || value1 === "cc" || value1 === "hpp" || value1 === "cxx" || value1 === "objc" || value1 === "glsl" || value1 === "hlsl" || value1 === "zig")
        return C_LIKE;
      else
        return;
    })();
  }
  function colour(text, language2, options) {
    let chars2 = collect(chars(text)), out = [], push = (tone, piece, out3) => {
      if (is_empty(piece))
        return;
      {
        let value4 = last_mut(out3);
        if (value4 != null && (() => {
          let last = value4[0], text5 = value4[1];
          return equal(last, tone);
        })()) {
          let last = value4[0], text5 = value4[1];
          return value4[1] += piece;
        } else
          return out3 = append(out3, [tone, piece]);
      }
    }, starts = (at, pattern) => {
      let pattern6 = collect(chars(pattern));
      return len(chars2) >= at + len(pattern6) && equal(chars2.slice(at, at + len(pattern6)), pattern6.slice(0, void 0));
    }, at = 0, in_tag = !1;
    while (at < len(chars2)) {
      let c = chars2[at];
      {
        let value7, open, close;
        if ((value7 = language2.block_comment, value7 != null) && (open = value7[0], !0) && (close = value7[1], !0) && starts(at, open)) {
          let end = at + chars(open).count();
          while (end < len(chars2) && !starts(end, close))
            end += 1;
          end = Math.min(end + chars(close).count(), len(chars2)), push("comment", joinText(iter(chars2.slice(at, end))), out), at = end;
          continue;
        }
      }
      if (iter(language2.line_comments).any((open) => starts(at, open))) {
        let end = at;
        while (end < len(chars2) && !equal(chars2[end], `
`))
          end += 1;
        push("comment", joinText(iter(chars2.slice(at, end))), out), at = end;
        continue;
      }
      if (language2.markup) {
        if (equal(c, "<")) {
          in_tag = !0;
          let end = at + 1;
          if (end < len(chars2) && (equal(chars2[end], "/") || equal(chars2[end], "!") || equal(chars2[end], "?")))
            end += 1;
          push("punctuation", joinText(iter(chars2.slice(at, end))), out);
          let name_end = find(range(end, len(chars2)), (arg8) => {
            let i = arg8;
            return !(is_alphanumeric(chars2[i]) || equal(chars2[i], "-") || equal(chars2[i], ":"));
          }) ?? len(chars2);
          push("keyword", joinText(iter(chars2.slice(end, name_end))), out), at = name_end;
          continue;
        }
        if (equal(c, ">") && in_tag) {
          in_tag = !1, push("punctuation", ">", out), at += 1;
          continue;
        }
        if (!in_tag) {
          let end = Math.max(find(range(at, len(chars2)), (arg9) => equal(chars2[arg9], "<")) ?? len(chars2), at + 1);
          push("plain", joinText(iter(chars2.slice(at, end))), out), at = end;
          continue;
        }
      }
      if (contains(language2.quotes, c)) {
        let end = at + 1;
        while (end < len(chars2) && !equal(chars2[end], c)) {
          if (equal(chars2[end], "\\"))
            end += 1;
          if (!equal(c, "`") && end < len(chars2) && equal(chars2[end], `
`))
            break;
          end += 1;
        }
        end = Math.min(end + 1, len(chars2));
        let piece = joinText(iter(chars2.slice(at, end))), next = map(find(range(end, len(chars2)), (arg10) => !is_whitespace(chars2[arg10])), (i) => chars2[i]), tone11;
        if ((language2.keyed || language2.markup) && equal(next, ":") || language2.markup && equal(next, "="))
          tone11 = "variable";
        else
          tone11 = "string";
        push(tone11, piece, out), at = end;
        continue;
      }
      if (is_ascii_digit(c) || equal(c, ".") && at + 1 < len(chars2) && is_ascii_digit(chars2[at + 1])) {
        let end = at + 1;
        while (end < len(chars2) && (is_ascii_alphanumeric(chars2[end]) || equal(chars2[end], ".") || equal(chars2[end], "_")))
          end += 1;
        push("number", joinText(iter(chars2.slice(at, end))), out), at = end;
        continue;
      }
      if (language2.sigils && (equal(c, "$") || equal(c, "@")) && at + 1 < len(chars2) && (is_alphanumeric(chars2[at + 1]) || equal(chars2[at + 1], "_") || equal(chars2[at + 1], "{"))) {
        let end = at + 1;
        while (end < len(chars2) && (is_alphanumeric(chars2[end]) || contains("_{}", chars2[end])))
          end += 1;
        push("variable", joinText(iter(chars2.slice(at, end))), out), at = end;
        continue;
      }
      if (is_alphabetic(c) || equal(c, "_")) {
        let end = at + 1;
        while (end < len(chars2) && (is_alphanumeric(chars2[end]) || equal(chars2[end], "_")))
          end += 1;
        let word = joinText(iter(chars2.slice(at, end))), next = map(find(range(end, len(chars2)), (arg12) => !equal(chars2[arg12], " ")), (i) => chars2[i]), tone13;
        if (contains(language2.keywords, as_str(word)))
          tone13 = "keyword";
        else if (contains(language2.types, as_str(word)))
          tone13 = "type";
        else if (language2.keyed && equal(next, ":"))
          tone13 = "variable";
        else if (language2.markup && in_tag)
          tone13 = "variable";
        else if (options.functions && (equal(next, "(") || equal(next, "!")))
          tone13 = "function";
        else if (options.types && is_some_and(chars(word).next(), is_uppercase) && len(word) > 1)
          tone13 = "type";
        else
          tone13 = "plain";
        push(tone13, word, out), at = end;
        continue;
      }
      let tone14;
      if (!options.operators || is_whitespace(c))
        tone14 = "plain";
      else if (contains("+-*/%=<>!&|^~?:", c))
        tone14 = "operator";
      else if (contains("(){}[];,.", c))
        tone14 = "punctuation";
      else
        tone14 = "plain";
      push(tone14, to_string(c), out), at += 1;
    }
    if (len(out) > MOST_SPANS) {
      let tail = joinText(map(drain(out, range(MOST_SPANS - 1, void 0)), (arg15) => arg15[1]));
      out = append(out, ["plain", tail]);
    }
    return out;
  }

  class Shiki {
    host = new Host;
    $code_block(request) {
      let named = (request.language ?? "").trim().toLowerCase(), skip = this.host.string("skip").toLowerCase();
      if (!is_empty(named) && split(skip, ",").any((one) => equal(one.trim(), named)))
        return;
      let language17;
      {
        let value18 = language(named);
        if (value18 != null)
          language17 = value18;
        else if (value18 == null && (() => is_empty(named) && this.host.boolean("guess"))())
          language17 = C_LIKE;
        else if (value18 == null && (() => !is_empty(named) && this.host.boolean("guess"))())
          language17 = C_LIKE;
        else if (value18 == null)
          return;
      }
      let options = Object.assign(new Options, {
        functions: this.host.boolean("functions"),
        types: this.host.boolean("types"),
        operators: this.host.boolean("operators")
      }), spans = colour(request.text, language17, options);
      if (is_empty(spans) || iter(spans).all((arg20) => {
        let tone = arg20[0];
        return equal(tone, "plain");
      }))
        return;
      let types_as21;
      {
        let value22 = as_str(this.host.string("types_as"));
        if (value22 === "function")
          types_as21 = "function";
        else if (value22 === "keyword")
          types_as21 = "keyword";
        else
          types_as21 = "type";
      }
      return collect(map(iter(spans), (arg23) => {
        let tone = arg23[0];
        return {
          text: arg23[1],
          tone: (() => {
            if (equal(tone, "type"))
              return types_as21;
            else
              return tone;
          })()
        };
      }));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
  }

  class Language {
    keywords = [];
    types = [];
    line_comments = [];
    block_comment = void 0;
    quotes = "";
    sigils = !1;
    keyed = !1;
    markup = !1;
  }

  class Options {
    functions = !1;
    types = !1;
    operators = !1;
  }
  var plugin = new Shiki;
  register({
    code_block(request) {
      return plugin.$code_block(request);
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
