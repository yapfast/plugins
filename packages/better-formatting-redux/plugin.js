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

  // packages/better-formatting-redux/main.js
  var exports_main = {};
  __export(exports_main, {
    CUSTOM: () => CUSTOM,
    Convert: () => Convert,
    FULLWIDTH_LIST: () => FULLWIDTH_LIST,
    Formatting: () => Formatting,
    LEET_LIST: () => LEET_LIST,
    REPLACE_LIST: () => REPLACE_LIST,
    SECTIONS: () => SECTIONS,
    SMALL_CAPS_LIST: () => SMALL_CAPS_LIST,
    SUPERSCRIPT_LIST: () => SUPERSCRIPT_LIST,
    THICC_LIST: () => THICC_LIST,
    UPSIDE_DOWN_LIST: () => UPSIDE_DOWN_LIST,
    apply: () => apply,
    apply_with: () => apply_with,
    convert: () => convert,
    format_part: () => format_part,
    format_part_with: () => format_part_with,
    label: () => label,
    mapped: () => mapped,
    marks: () => marks,
    protected_mask: () => protected_mask,
    transform: () => transform
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-formatting-redux/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-formatting-redux",
    name: "Better Formatting",
    version: "1.0.2",
    description: "Formatting for the message you are writing: bold, italic, underline, strikethrough, code, spoiler, quote and code block, plus BetterFormattingRedux's own superscript, smallcaps, full width, upsidedown, varied caps, leet, extra thicc, first caps, uppercase and lowercase, converted from their wrappers (^^like this^^) when you send. Three buttons beside the composer you choose, and key bindings for every format. A port of BetterDiscord's BetterFormattingRedux.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-formatting-redux",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-formatting-redux",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected"] },
    permissions: { capabilities: ["keybinds", "servers.read", "messages.intercept"] },
    keybinds: [
      { action: "bold", label: "Make the draft bold" },
      { action: "italic", label: "Make the draft italic" },
      { action: "underline", label: "Underline the draft" },
      { action: "strike", label: "Strike through the draft" },
      { action: "code", label: "Put the draft in inline code" },
      { action: "spoiler", label: "Hide the draft in a spoiler" },
      { action: "quote", label: "Quote the draft" },
      { action: "codeblock", label: "Put the draft in a code block" },
      { action: "superscript", label: "Superscript the draft" },
      { action: "smallcaps", label: "Put the draft in smallcaps" },
      { action: "fullwidth", label: "Make the draft full width" },
      { action: "upsidedown", label: "Turn the draft upside down" },
      { action: "varied", label: "Vary the draft's capitals" },
      { action: "leet", label: "Write the draft in leet" },
      { action: "thicc", label: "Make the draft extra thicc" },
      { action: "firstcaps", label: "Capitalise the draft's first letters" },
      { action: "uppercase", label: "Put the draft in uppercase" },
      { action: "lowercase", label: "Put the draft in lowercase" }
    ],
    settings: [
      { key: "first", type: "select", label: "First button", default: "bold", options: [{ value: "none", label: "Nothing" }, { value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline" }, { value: "strike", label: "Strikethrough" }, { value: "spoiler", label: "Spoiler" }, { value: "code", label: "Code" }, { value: "codeblock", label: "Codeblock" }, { value: "quote", label: "Quote" }, { value: "superscript", label: "Superscript" }, { value: "smallcaps", label: "Smallcaps" }, { value: "fullwidth", label: "Full width" }, { value: "upsidedown", label: "Upsidedown" }, { value: "varied", label: "Varied caps" }, { value: "leet", label: "Leet (1337)" }, { value: "thicc", label: "Extra thicc" }, { value: "firstcaps", label: "First caps" }, { value: "uppercase", label: "Uppercase" }, { value: "lowercase", label: "Lowercase" }] },
      { key: "second", type: "select", label: "Second button", default: "italic", options: [{ value: "none", label: "Nothing" }, { value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline" }, { value: "strike", label: "Strikethrough" }, { value: "spoiler", label: "Spoiler" }, { value: "code", label: "Code" }, { value: "codeblock", label: "Codeblock" }, { value: "quote", label: "Quote" }, { value: "superscript", label: "Superscript" }, { value: "smallcaps", label: "Smallcaps" }, { value: "fullwidth", label: "Full width" }, { value: "upsidedown", label: "Upsidedown" }, { value: "varied", label: "Varied caps" }, { value: "leet", label: "Leet (1337)" }, { value: "thicc", label: "Extra thicc" }, { value: "firstcaps", label: "First caps" }, { value: "uppercase", label: "Uppercase" }, { value: "lowercase", label: "Lowercase" }] },
      { key: "third", type: "select", label: "Third button", default: "strike", options: [{ value: "none", label: "Nothing" }, { value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline" }, { value: "strike", label: "Strikethrough" }, { value: "spoiler", label: "Spoiler" }, { value: "code", label: "Code" }, { value: "codeblock", label: "Codeblock" }, { value: "quote", label: "Quote" }, { value: "superscript", label: "Superscript" }, { value: "smallcaps", label: "Smallcaps" }, { value: "fullwidth", label: "Full width" }, { value: "upsidedown", label: "Upsidedown" }, { value: "varied", label: "Varied caps" }, { value: "leet", label: "Leet (1337)" }, { value: "thicc", label: "Extra thicc" }, { value: "firstcaps", label: "First caps" }, { value: "uppercase", label: "Uppercase" }, { value: "lowercase", label: "Lowercase" }] },
      { key: "button_style", type: "select", label: "Toolbar style", description: "Switches between icons and text as the toolbar buttons.", default: "icons", options: [{ value: "text", label: "Text" }, { value: "icons", label: "Icons" }] },
      { key: "superscript_format", type: "bool", label: "Superscript", description: "Text between two Superscript wrappers is converted when you send.", default: !0 },
      { key: "smallcaps_format", type: "bool", label: "Smallcaps", description: "Text between two Smallcaps wrappers is converted when you send.", default: !0 },
      { key: "fullwidth_format", type: "bool", label: "Full width", description: "Text between two Full width wrappers is converted when you send.", default: !0 },
      { key: "upsidedown_format", type: "bool", label: "Upsidedown", description: "Text between two Upsidedown wrappers is converted when you send.", default: !0 },
      { key: "varied_format", type: "bool", label: "Varied caps", description: "Text between two Varied caps wrappers is converted when you send.", default: !0 },
      { key: "leet_format", type: "bool", label: "Leet (1337)", description: "Text between two Leet (1337) wrappers is converted when you send.", default: !1 },
      { key: "thicc_format", type: "bool", label: "Extra thicc", description: "Text between two Extra thicc wrappers is converted when you send.", default: !1 },
      { key: "firstcaps_format", type: "bool", label: "First caps", description: "Text between two First caps wrappers is converted when you send.", default: !1 },
      { key: "uppercase_format", type: "bool", label: "Uppercase", description: "Text between two Uppercase wrappers is converted when you send.", default: !1 },
      { key: "lowercase_format", type: "bool", label: "Lowercase", description: "Text between two Lowercase wrappers is converted when you send.", default: !1 },
      { key: "superscript_wrapper", type: "string", label: "Superscript wrapper", description: "The wrapper for superscripted text.", default: "^^", max_length: 8, when: { enable: { setting: "superscript_format", is: !0 } } },
      { key: "smallcaps_wrapper", type: "string", label: "Smallcaps wrapper", description: "The wrapper to make Smallcaps.", default: "%%", max_length: 8, when: { enable: { setting: "smallcaps_format", is: !0 } } },
      { key: "fullwidth_wrapper", type: "string", label: "Full width wrapper", description: "The wrapper for E X P A N D E D  T E X T.", default: "##", max_length: 8, when: { enable: { setting: "fullwidth_format", is: !0 } } },
      { key: "upsidedown_wrapper", type: "string", label: "Upsidedown wrapper", description: "The wrapper to flip the text upsidedown.", default: "&&", max_length: 8, when: { enable: { setting: "upsidedown_format", is: !0 } } },
      { key: "varied_wrapper", type: "string", label: "Varied caps wrapper", description: "The wrapper to VaRy the capitalization.", default: "==", max_length: 8, when: { enable: { setting: "varied_format", is: !0 } } },
      { key: "leet_wrapper", type: "string", label: "Leet (1337) wrapper", description: "The wrapper to talk in 13375p34k.", default: "++", max_length: 8, when: { enable: { setting: "leet_format", is: !0 } } },
      { key: "thicc_wrapper", type: "string", label: "Extra thicc wrapper", description: "The wrapper to get 乇乂下尺卂 下卄工匚匚.", default: "$$", max_length: 8, when: { enable: { setting: "thicc_format", is: !0 } } },
      { key: "firstcaps_wrapper", type: "string", label: "First caps wrapper", description: "The wrapper to capitalize the first letter.", default: "--", max_length: 8, when: { enable: { setting: "firstcaps_format", is: !0 } } },
      { key: "uppercase_wrapper", type: "string", label: "Uppercase wrapper", description: "The wrapper to convert to uppercase.", default: ">>", max_length: 8, when: { enable: { setting: "uppercase_format", is: !0 } } },
      { key: "lowercase_wrapper", type: "string", label: "Lowercase wrapper", description: "The wrapper to convert to lowercase.", default: "<<", max_length: 8, when: { enable: { setting: "lowercase_format", is: !0 } } },
      { key: "fullwidth_style", type: "select", label: "Fullwidth style", description: "Which style of fullwidth formatting should be used.", default: "wide", options: [{ value: "spaced", label: "T H I S" }, { value: "wide", label: "ｔｈｉｓ" }] },
      { key: "reorder_upsidedown", type: "bool", label: "Reorder upsidedown text", description: "Having this enabled reorders the upside down text to make it in-order.", default: !0 },
      { key: "start_caps", type: "bool", label: "Start VaRiEd caps with capital", description: "Enabling this starts a varied text string with a capital.", default: !0 },
      { key: "chain_formats", type: "select", label: "Format chaining", description: "Swaps priority of wrappers between inner first and outer first. Outer: ^^a %%b%%^^ makes the smallcaps first, then superscripts the lot.", default: "outer", options: [{ value: "inner", label: "Inner" }, { value: "outer", label: "Outer" }] },
      { key: "target", type: "select", label: "What gets formatted", default: "draft", options: [{ value: "draft", label: "The whole draft" }, { value: "line", label: "The last line" }, { value: "word", label: "The last word" }], description: "A plugin isn't told where your selection is, so a button formats one of these instead." },
      { key: "toggle", type: "bool", label: "Take a format off again when it's already there", default: !0 }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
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
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_at = (x, n) => [x.slice(0, n), x.slice(n)];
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function page(intro, parts) {
    let rows = [];
    {
      let value3, intro5;
      if ((value3 = filter(map(intro, trim), (intro4) => !is_empty(intro4)), value3 != null) && (intro5 = value3, !0))
        rows = append(rows, row([muted(intro5)]));
    }
    return rows = extended(rows, sections(parts)), tree(rows);
  }
  function show(intro, parts) {
    set_slot("settings.page", page(intro, parts));
  }

  // packages/better-formatting-redux/main.js
  var SECTIONS = [
    ["Toolbar buttons", ["first", "second", "third", "button_style"]],
    [
      "Active formats",
      [
        "superscript_format",
        "smallcaps_format",
        "fullwidth_format",
        "upsidedown_format",
        "varied_format",
        "leet_format",
        "thicc_format",
        "firstcaps_format",
        "uppercase_format",
        "lowercase_format"
      ]
    ],
    [
      "Wrapper options",
      [
        "superscript_wrapper",
        "smallcaps_wrapper",
        "fullwidth_wrapper",
        "upsidedown_wrapper",
        "varied_wrapper",
        "leet_wrapper",
        "thicc_wrapper",
        "firstcaps_wrapper",
        "uppercase_wrapper",
        "lowercase_wrapper"
      ]
    ],
    ["Formatting options", ["fullwidth_style", "reorder_upsidedown", "start_caps"]],
    ["Functional options", ["chain_formats", "target", "toggle"]]
  ], CUSTOM = [
    "superscript",
    "smallcaps",
    "fullwidth",
    "upsidedown",
    "varied",
    "leet",
    "thicc",
    "firstcaps",
    "uppercase",
    "lowercase"
  ];
  function label(format) {
    let value1 = format;
    if (value1 === "bold")
      return ["B", "Bold"];
    else if (value1 === "italic")
      return ["I", "Italic"];
    else if (value1 === "underline")
      return ["U", "Underline"];
    else if (value1 === "strike")
      return ["S", "Strikethrough"];
    else if (value1 === "code")
      return ["</>", "Inline code"];
    else if (value1 === "spoiler")
      return ["▒", "Spoiler"];
    else if (value1 === "quote")
      return ["❝", "Quote"];
    else if (value1 === "codeblock")
      return ["{ }", "Code block"];
    else if (value1 === "superscript")
      return ["x²", "Superscript"];
    else if (value1 === "smallcaps")
      return ["Sᴄ", "Smallcaps"];
    else if (value1 === "fullwidth")
      return ["Ｆ", "Full width"];
    else if (value1 === "upsidedown")
      return ["ʇ", "Upsidedown"];
    else if (value1 === "varied")
      return ["VaR", "Varied caps"];
    else if (value1 === "leet")
      return ["1337", "Leet (1337)"];
    else if (value1 === "thicc")
      return ["乇", "Extra thicc"];
    else if (value1 === "firstcaps")
      return ["Aa", "First caps"];
    else if (value1 === "uppercase")
      return ["AB", "Uppercase"];
    else if (value1 === "lowercase")
      return ["ab", "Lowercase"];
    else
      return ["", ""];
  }
  function marks(format) {
    return (() => {
      let value2 = format;
      if (value2 === "bold")
        return ["**", "**"];
      else if (value2 === "italic")
        return ["*", "*"];
      else if (value2 === "underline")
        return ["__", "__"];
      else if (value2 === "strike")
        return ["~~", "~~"];
      else if (value2 === "code")
        return ["`", "`"];
      else if (value2 === "spoiler")
        return ["||", "||"];
      else if (value2 === "codeblock")
        return ["```\n", "\n```"];
      else
        return;
    })();
  }
  function format_part(part, format, toggle) {
    return format_part_with(part, format, toggle, void 0);
  }
  function format_part_with(part, format, toggle, wrapper) {
    if (equal(format, "quote")) {
      let all = lines(part).all((line) => starts_with(line, "> "));
      return (() => {
        if (toggle && all && !is_empty(part))
          return collect(map(lines(part), (line) => trim_start_matches(line, "> "))).join(`
`);
        else
          return collect(map(lines(part), (line) => `> ${line}`)).join(`
`);
      })();
    }
    let value3 = otherwise(marks(format), () => map(filter(wrapper, (w) => !is_empty(w)), (w) => [w, w]));
    if (value3 == null)
      return part;
    let open = value3[0], close = value3[1], wrapped = len(part) > len(open) + len(close) && starts_with(part, open) && ends_with(part, close), ambiguous = equal(format, "italic") && starts_with(part, "**") && ends_with(part, "**") && !starts_with(part, "***");
    if (toggle && wrapped && !ambiguous)
      return part.slice(len(open), len(part) - len(close));
    return `${open}${part}${close}`;
  }
  function apply(draft, format, target, toggle) {
    return apply_with(draft, format, target, toggle, void 0);
  }
  function apply_with(draft, format, target, toggle, wrapper) {
    if (is_empty(draft.trim()))
      return;
    let split = (() => {
      let value4 = target;
      if (value4 === "line")
        return map(rfind(draft, `
`), (i) => i + 1);
      else if (value4 === "word")
        return map(rfind(draft.trimEnd(), is_whitespace), (i) => i + map_or(chars(draft.slice(i, void 0)).next(), 1, len_utf8));
      else
        return;
    })() ?? 0, value5 = split_at(draft, split), head = value5[0], part = value5[1], trailing = len(part) - len(part.trimEnd()), value6 = split_at(part, len(part) - trailing), core = value6[0], space = value6[1];
    return `${head}${format_part_with(core, format, toggle, wrapper)}${space}`;
  }
  var REPLACE_LIST = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}", SMALL_CAPS_LIST = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ{|}", SUPERSCRIPT_LIST = " !\"#$%&'⁽⁾*⁺,⁻./⁰¹²³⁴⁵⁶⁷⁸⁹:;<⁼>?@ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁνᵂˣʸᶻ[\\]^_`ᵃᵇᶜᵈᵉᶠᵍʰᶦʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ{|}", UPSIDE_DOWN_LIST = ` ¡"#$%℘,)(*+'-˙/0Ɩ↊Ɛ߈ϛ9ㄥ86:;>=<¿@∀ᗺƆᗡƎℲꓨHIՐꓘꓶWNOԀꝹꓤSꓕꓵΛMX⅄Z]\\[^‾,ɐqɔpǝɟᵷɥᴉɾʞꞁɯuodbɹsʇnʌʍxʎz}|{`, FULLWIDTH_LIST = "　！＂＃＄％＆＇（）＊＋，－．／０１２３４５６７８９：；＜＝＞？＠ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ［＼］＾＿｀ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ｛｜｝", LEET_LIST = " !\"#$%&'()*+,-./0123456789:;<=>?@48CD3FG#IJK1MN0PQЯ57UVWXY2[\\]^_`48cd3fg#ijk1mn0pqЯ57uvwxy2{|}", THICC_LIST = "　!\"#$%&'()*+,-./0123456789:;<=>?@卂乃匚刀乇下厶卄工丁长乚从ん口尸㔿尺丂丅凵リ山乂丫乙[\\]^_`卂乃匚刀乇下厶卄工丁长乚从ん口尸㔿尺丂丅凵リ山乂丫乙{|}";
  function mapped(list, c) {
    try {
      let index = requireValue(chars(REPLACE_LIST).position((r) => equal(r, c)));
      return chars(list).nth(index);
    } catch (error) {
      return propagate(error);
    }
  }
  function protected_mask(chars) {
    let mask = Array.from({ length: len(chars) }, () => !1), at = 0;
    while (at < len(chars)) {
      let end7;
      {
        let value8 = chars[at];
        if (value8 === "<")
          end7 = map(filter(iter(chars.slice(at, void 0)).position((c) => equal(c, ">")), (close) => !iter(chars.slice(at, at + close)).any((c) => is_whitespace(c))), (close) => at + close + 1);
        else if (value8 === "@" && (() => equal(at, 0) || is_whitespace(chars[at - 1]))()) {
          let word = iter(chars.slice(at + 1, void 0)).take_while((c) => !is_whitespace(c)).count();
          end7 = word > 0 ? at + 1 + word : void 0;
        } else if (value8 === ":") {
          let name = iter(chars.slice(at + 1, void 0)).take_while((c) => is_alphanumeric(c) || equal(c, "_")).count();
          end7 = name >= 2 && equal(get(chars, at + 1 + name), ":") && iter(chars.slice(at + 1, at + 1 + name)).any((c) => !is_ascii_digit(c)) ? at + name + 2 : void 0;
        } else
          end7 = void 0;
      }
      {
        let value9 = end7;
        if (value9 != null) {
          let end10 = value9;
          mask.fill(!0, at, end10), at = end10;
        } else if (value9 == null)
          at += 1;
      }
    }
    return mask;
  }
  function transform(format, middle, convert11) {
    let chars2 = collect(chars(middle)), keep = protected_mask(chars2), table12;
    {
      let value13 = format;
      if (value13 === "superscript")
        table12 = SUPERSCRIPT_LIST;
      else if (value13 === "smallcaps")
        table12 = SMALL_CAPS_LIST;
      else if (value13 === "upsidedown")
        table12 = UPSIDE_DOWN_LIST;
      else if (value13 === "leet")
        table12 = LEET_LIST;
      else if (value13 === "thicc")
        table12 = THICC_LIST;
      else if (value13 === "fullwidth" && (() => convert11.fullwidth_wide)())
        table12 = FULLWIDTH_LIST;
      else
        table12 = void 0;
    }
    let out = [], letter = 0;
    for (let item14 of items(iter(chars2).enumerate())) {
      let at = item14[0], c = item14[1];
      if (keep[at]) {
        out = append(out, [c, !0]);
        continue;
      }
      letter += 1;
      let known = contains(REPLACE_LIST, c);
      {
        let table16 = table12;
        if (table16 != null) {
          out = append(out, [mapped(table16, c) ?? c, !1]);
          continue;
        }
      }
      let put = (text) => out = extended(out, map(iter(text), (c17) => [c17, !1]));
      {
        let value18 = format;
        if (value18 === "fullwidth") {
          if (put((() => {
            if (known)
              return joinText(c.toUpperCase());
            else
              return [c];
          })()), known && !equal(at + 1, len(chars2)))
            put([" "]);
        } else if (value18 === "varied") {
          if (c.toLowerCase() === c.toUpperCase())
            letter -= 1;
          if (!known)
            put([c]);
          else if (equal(letter % 2, Number(convert11.start_caps)))
            put(collect(c.toUpperCase()));
          else
            put(collect(c.toLowerCase()));
        } else if (value18 === "firstcaps" && (() => equal(at, 0) || equal(chars2[at - 1], " "))())
          put(collect(c.toUpperCase()));
        else if (value18 === "uppercase")
          put(collect(c.toUpperCase()));
        else if (value18 === "lowercase")
          put(collect(c.toLowerCase()));
        else
          put([c]);
      }
    }
    if (equal(format, "upsidedown") && convert11.reorder_upsidedown) {
      let runs = [];
      for (let item19 of items(out)) {
        let item = item19;
        {
          let value20 = last_mut(runs);
          if (value20 != null && (() => equal(value20[0][1], item[1]))()) {
            let run = value20;
            run = append(run, item);
          } else
            runs = append(runs, [item]);
        }
      }
      out = collect(iter(runs).rev().flat_map((run) => {
        if (run[0][1])
          return run;
        else
          return collect(iter(run).rev());
      }));
    }
    return joinText(map(iter(out), (arg21) => arg21[0]));
  }
  function convert(text, convert22) {
    let out = "", rest = text;
    {
      let wrappers = convert22.wrappers.filter(([, mark]) => mark && text.includes(mark));
      if (!wrappers.length)
        return text;
      nextChar:
        while (rest.length) {
          let c = String.fromCodePoint(rest.codePointAt(0));
          if (equal(c, "`")) {
            let fence24;
            if (starts_with(rest, "```"))
              fence24 = "```";
            else
              fence24 = "`";
            {
              let close = find(rest.slice(len(fence24), void 0), fence24);
              if (close != null) {
                let end = len(fence24) + close + len(fence24);
                out += rest.slice(0, end), rest = rest.slice(end, void 0);
                continue;
              }
            }
          }
          {
            let value26, close;
            if (equal(c, "<") && (value26 = find(rest, ">"), value26 != null) && (close = value26, !0) && !contains(rest.slice(0, close), is_whitespace)) {
              out += rest.slice(0, close + 1), rest = rest.slice(close + 1, void 0);
              continue;
            }
          }
          if (equal(c, "\\")) {
            let next = rest.codePointAt(1) > 65535 ? 2 : 1;
            out += rest.slice(0, 1 + next), rest = rest.slice(1 + next, void 0);
            continue;
          }
          for (let item27 of wrappers) {
            let format = item27[0], wrapper = item27[1];
            if (is_empty(wrapper) || !starts_with(rest, as_str(wrapper)))
              continue;
            let value28 = find(rest.slice(len(wrapper), void 0), as_str(wrapper));
            if (value28 == null)
              continue;
            let close = value28, middle = rest.slice(len(wrapper), len(wrapper) + close);
            if (is_empty(middle))
              continue;
            let done29;
            if (convert22.chain_outer)
              done29 = transform(format, convert(middle, convert22), convert22);
            else
              done29 = convert(transform(format, middle, convert22), convert22);
            out += done29, rest = rest.slice(len(wrapper) + close + len(wrapper), void 0);
            continue nextChar;
          }
          out = append(out, c), rest = rest.slice(len_utf8(c), void 0);
        }
    }
    return out;
  }

  class Formatting {
    host = new Host;
    room = "";
    $draw() {
      let cells = collect(map(filter(map(iter(["first", "second", "third"]), (key) => this.host.string(key)), (format) => !is_empty(label(format)[0])), (format) => {
        let value30 = label(format), glyph = value30[0], name = value30[1], icon31;
        {
          let value32 = as_str(format);
          if (value32 === "bold")
            icon31 = "bold";
          else if (value32 === "italic")
            icon31 = "italic";
          else if (value32 === "strike")
            icon31 = "strikethrough";
          else if (value32 === "code")
            icon31 = "code";
          else
            icon31 = "";
        }
        let id = `fmt-${format}`, text_style = equal(this.host.string("button_style"), "text"), button33;
        if (!text_style && !is_empty(icon31))
          button33 = icon_button(id, icon31, name);
        else
          button33 = button(id, (() => {
            if (text_style)
              return name;
            else
              return glyph;
          })());
        return tip(button33, name);
      }));
      if (is_empty(cells))
        clear_slot("composer");
      else
        set_slot("composer", tree([row(cells)]));
    }
    $run(format, room) {
      let room34;
      if (is_empty(room))
        room34 = clone(this.room);
      else
        room34 = room;
      let room35 = as_str(room34), answer = this.host.ask("composer.get_draft", { room: room35 }, `${format}:${room35}`);
      {
        let answer37 = answer;
        if (answer37 != null)
          this.$finish(format, room35, answer37);
      }
    }
    $finish(format, room, answer) {
      let value38 = answer;
      if (!(has(value38, "ok") && typeof value38.ok === "string"))
        return;
      let draft = value38.ok, wrapper = contains(CUSTOM, format) ? (() => this.host.string(`${format}_wrapper`))() : void 0;
      {
        let value39 = apply_with(draft, format, this.host.string("target"), this.host.boolean("toggle"), wrapper);
        if (value39 != null)
          post("composer.set_draft", { room, body: value39 });
        else if (value39 == null)
          toast("Write something first");
      }
    }
    $convert_settings() {
      return Object.assign(new Convert, {
        wrappers: collect(map(filter(iter(CUSTOM), (format) => this.host.boolean(`${format}_format`)), (format) => [format, this.host.string(`${format}_wrapper`)])),
        fullwidth_wide: !equal(this.host.string("fullwidth_style"), "spaced"),
        reorder_upsidedown: this.host.boolean("reorder_upsidedown"),
        start_caps: this.host.boolean("start_caps"),
        chain_outer: !equal(this.host.string("chain_formats"), "inner")
      });
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show("The composer takes three plugin buttons; each wraps your draft (or its last line or word) in its format. Every format also has a key binding in Settings > Keybinds.", SECTIONS), this.host.read_all(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw();
      for (let item40 of items(answers.replies)) {
        let tag = item40[0], answer = item40[1];
        {
          let value41, format, room;
          if ((value41 = split_once(tag, ":"), value41 != null) && (format = value41[0], !0) && (room = value41[1], !0))
            this.$finish(format, room, answer);
        }
      }
    }
    $event(_ctx, event) {
      {
        let value42;
        if (value42 = event, value42?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $hook(_ctx, hook) {
      return this.$hook_send(hook);
    }
    $input(_ctx, input) {
      let value43 = input;
      if (value43?.kind === "widget") {
        let { id, subject } = value43, format = strip_prefix(id, "fmt-");
        if (format != null) {
          let room45;
          if (is_empty(subject))
            room45 = clone(this.room);
          else
            room45 = subject;
          this.$run(format, room45);
        }
      } else if (value43?.kind === "keybind") {
        let action = value43.action;
        {
          let room = clone(this.room);
          this.$run(action, room);
        }
      }
    }
    $hook_send(hook) {
      let value48 = filter(hook.subject.draft, (arg46) => (() => {
        if (hook.hook === "message_pre_send")
          return !0;
        else
          return !1;
      })());
      if (value48 == null)
        return "unchanged";
      let draft = value48, settings = this.$convert_settings();
      if (is_empty(settings.wrappers))
        return "unchanged";
      let body = convert(draft.body, settings);
      if (equal(body, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
  }

  class Convert {
    wrappers = [];
    fullwidth_wide = !1;
    reorder_upsidedown = !1;
    start_caps = !1;
    chain_outer = !1;
  }
  var plugin = new Formatting;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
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
