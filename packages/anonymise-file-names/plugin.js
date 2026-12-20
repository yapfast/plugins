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

  // packages/anonymise-file-names/main.js
  var exports_main = {};
  __export(exports_main, {
    AFTER: () => AFTER,
    Anonymise: () => Anonymise,
    DIGITS: () => DIGITS,
    HEX: () => HEX,
    LETTERS: () => LETTERS,
    MIXED: () => MIXED,
    Method: () => Method,
    NAMING: () => NAMING,
    Naming: () => Naming,
    READABLE: () => READABLE,
    Rng: () => Rng,
    SPOILER: () => SPOILER,
    anonymised: () => anonymised,
    apply_case: () => apply_case,
    civil: () => civil,
    clean: () => clean,
    extension_at: () => extension_at,
    extension_wanted: () => extension_wanted,
    format_date: () => format_date,
    method_name: () => method_name,
    parse_extensions: () => parse_extensions,
    split_name: () => split_name,
    stamp: () => stamp,
    tooltip: () => tooltip
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/anonymise-file-names/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.anonymise-file-names",
    name: "Anonymise File Names",
    version: "1.0.1",
    description: "Renames the files you upload so their names say nothing about you: random characters, one name for every file, the time, the date in a format you write, or your own pattern with the original name, a prefix and a suffix. Everywhere, or only in the servers, channels and DMs you pick (or everywhere except them), with a button beside the composer, and optional SPOILER_ files. A port of Vencord's and Equicord's AnonymiseFileNames and BetterDiscord's FileNameRandomization.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/anonymise-file-names",
    source: "https://github.com/yapfast/plugins/tree/main/packages/anonymise-file-names",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected"] },
    permissions: { capabilities: ["uploads.intercept", "servers.read", "keybinds", "storage"] },
    keybinds: [
      { action: "toggle", label: "Turn anonymising file names on or off" },
      { action: "toggle_spoiler", label: "Turn sending files as spoilers on or off" }
    ],
    commands: [
      { name: "anonymise-file-names", description: "Turn anonymising uploaded file names on or off (default is toggle)", options: [{ name: "value", type: "bool", description: "Whether to anonymise file names" }] },
      { name: "spoiler", description: "Send your files as spoilers or not (default is toggle)", options: [{ name: "value", type: "bool", description: "Whether to send your files as spoilers" }] }
    ],
    menus: [
      { target: "composer", icon: "shield", label: "Turn anonymising file names on or off", action: "toggle", when: { setting: { setting: "composer_menu", is: !0 } } },
      { target: "composer", icon: "eye-off", label: "Turn sending files as spoilers on or off", action: "toggle_spoiler", when: { setting: { setting: "composer_menu", is: !0 } } }
    ],
    settings: [
      { key: "anonymise", type: "bool", label: "Anonymise file names", description: "The master switch (Anonymise by default). Off, your files go up under their own names whatever else is set here.", default: !0 },
      {
        key: "method",
        type: "select",
        label: "How a name is made",
        description: "Random characters makes a new name each time. One name for all files reuses a single name. Unix time (ms) uses the time in milliseconds. Date and time format uses a format you write. Custom pattern fills in placeholders.",
        default: "random",
        options: [
          { value: "random", label: "Random characters" },
          { value: "consistent", label: "One name for all files" },
          { value: "timestamp", label: "Unix time (ms)" },
          { value: "date", label: "Date and time format" },
          { value: "pattern", label: "Custom pattern" }
        ]
      },
      { key: "random_length", type: "integer", label: "Random characters length", description: "How many random characters a name has.", default: 7, min: 1, max: 64, step: 1, when: { show: { setting: "method", in: ["random", "pattern"] } } },
      {
        key: "random_chars",
        type: "select",
        label: "Random characters from",
        default: "readable",
        description: "Vencord's set is digits and consonants, which never spell a word. BetterDiscord's is every letter and digit.",
        options: [
          { value: "readable", label: "Digits, consonants" },
          { value: "mixed", label: "Letters and digits" },
          { value: "letters", label: "Letters only" },
          { value: "digits", label: "Digits only" },
          { value: "hex", label: "Hexadecimal" }
        ],
        when: { show: { setting: "method", in: ["random", "pattern"] } }
      },
      { key: "consistent_name", type: "string", label: "Consistent file name", description: "Every file is called this, then its own extension.", default: "image", max_length: 100, when: { show: { setting: "method", is: "consistent" } } },
      { key: "date_format", type: "string", label: "Date format", description: "YYYY, MM, DD, HH, mm, ss and SSS are replaced, in your own time zone. Anything else stays as written.", default: "YYYY-MM-DD_HH-mm-ss-SSS", max_length: 100, when: { show: { setting: "method", is: "date" } } },
      { key: "pattern", type: "string", label: "Pattern", description: "Placeholders: {prefix} {suffix} {random} {timestamp} {date} {original}. {date} uses the date format above.", default: "{prefix}{random}{suffix}", max_length: 200, when: { show: { setting: "method", is: "pattern" } } },
      { key: "date_format_pattern", type: "string", label: "Date format for {date}", description: "The same letters as above.", default: "YYYY-MM-DD_HH-mm-ss", max_length: 100, when: { show: { setting: "method", is: "pattern" } } },
      { key: "prefix", type: "string", label: "Prefix", description: "Put before the name. In a pattern it is the {prefix} placeholder, where you place it.", default: "", max_length: 100 },
      { key: "suffix", type: "string", label: "Suffix", description: "Put after the name, before the extension. In a pattern it is the {suffix} placeholder.", default: "", max_length: 100 },
      {
        key: "case",
        type: "select",
        label: "Letter case",
        description: "Applied to the whole new name.",
        default: "keep",
        options: [
          { value: "keep", label: "Leave as generated" },
          { value: "lower", label: "Lowercase" },
          { value: "upper", label: "Uppercase" }
        ]
      },
      { key: "keep_original", type: "bool", label: "Keep the original name in it", description: "Adds the file's own name (without its extension) after the new one. Anonymising then hides nothing: it is for a tidy, unique name. A pattern places the original itself with {original}.", default: !1, when: { show: { setting: "method", in: ["random", "consistent", "timestamp", "date"] } } },
      {
        key: "extension_case",
        type: "select",
        label: "File extension",
        default: "keep",
        options: [
          { value: "keep", label: "Keep as it is" },
          { value: "lower", label: "Make lowercase" }
        ]
      },
      {
        key: "extension_mode",
        type: "select",
        label: "Which kinds of files",
        description: "All except listed anonymises every file except the extensions in the list.",
        default: "all",
        options: [
          { value: "all", label: "Every file" },
          { value: "only", label: "Only the extensions listed" },
          { value: "except", label: "All except listed" }
        ]
      },
      { key: "extensions", type: "string", label: "Extensions", description: "Separated by commas or spaces, with or without the dot: png, jpg, mp4. A .tar.gz counts as gz.", default: "png, jpg, jpeg, gif, webp", max_length: 500, when: { show: { setting: "extension_mode", in: ["only", "except"] } } },
      { key: "spoiler", type: "bool", label: "Send files as spoilers", description: "Starts every new name with SPOILER_, so Discord hides the picture until it is clicked (Equicord's Spoiler messages). Also /spoiler. For one file, use the eye on that file in the composer.", default: !1 },
      { key: "show_button", type: "bool", label: "Show the button beside the composer", description: "The shield, which turns red while file names are not anonymised in this conversation. Its tooltip says why. A click turns anonymising on or off everywhere.", default: !0 },
      { key: "composer_menu", type: "bool", label: "Rows in the composer's menu", description: "Right-click the composer: turn anonymising or spoilers on or off.", default: !0 },
      { key: "toast", type: "bool", label: "Say what changed", description: "A line at the top when a click, menu row, command or keybind turns something on or off.", default: !0 }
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
  var first = (x) => x?.[0];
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var wrapping_add = (a, b) => a + b >>> 0, wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var rsplit = (x, p) => split(x, p).rev();
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  var is_control = (c) => /^\p{Cc}$/u.test(c);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_at = (x, n) => [x.slice(0, n), x.slice(n)];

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
  function muted(text3) {
    return cell("muted", text3);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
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

  // packages/anonymise-file-names/main.js
  var NAMING = [
    [
      "Anonymising",
      [
        "anonymise",
        "method",
        "random_length",
        "random_chars",
        "consistent_name",
        "date_format",
        "pattern",
        "date_format_pattern"
      ]
    ],
    ["The new name", ["prefix", "suffix", "case", "keep_original", "extension_case"]],
    ["Which files", ["extension_mode", "extensions"]]
  ], AFTER = [
    ["Spoilers", ["spoiler"]],
    ["The button and the menu", ["show_button", "composer_menu", "toast"]]
  ], READABLE = "0123456789bdfhjkmnpqrstvwxz", MIXED = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", DIGITS = "0123456789", HEX = "0123456789abcdef", SPOILER = "SPOILER_";
  function extension_at(name) {
    let lower = name.toLowerCase();
    {
      let at = rfind(lower, ".tar.");
      if (at != null) {
        let tail = lower.slice(at + 5, void 0);
        if (!is_empty(tail) && chars(tail).all((c) => is_ascii_alphanumeric(c) || equal(c, "_")))
          return at;
      }
    }
    return rfind(name, ".");
  }
  function split_name(name) {
    let value2 = extension_at(name);
    if (value2 != null)
      return split_at(name, value2);
    else if (value2 == null)
      return [name, ""];
  }
  function parse_extensions(text) {
    return collect(filter(map(split(text, (c) => equal(c, ",") || equal(c, ";") || is_whitespace(c)), (part) => trim_start_matches(part.trim(), ".").toLowerCase()), (part) => !is_empty(part)));
  }
  function extension_wanted(mode, list, ext) {
    if (!equal(mode, "only") && !equal(mode, "except"))
      return !0;
    let full = trim_start_matches(ext, ".").toLowerCase(), last = rsplit(full, ".").next() ?? "", listed = !is_empty(full) && iter(list).any((item) => equal(item, full) || equal(item, last));
    if (equal(mode, "only"))
      return listed;
    else
      return !listed;
  }
  function civil(ms, offset_minutes) {
    let local = integer(ms) + offset_minutes * 60000, value3 = [div_euclid(local, 1000), rem_euclid(local, 1000)], secs = value3[0], millis = value3[1], value4 = [div_euclid(secs, 86400), rem_euclid(secs, 86400)], days = value4[0], seconds = value4[1], z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month5;
    if (mp < 10)
      month5 = mp + 3;
    else
      month5 = mp - 9;
    return [
      yoe + era * 400 + Number(month5 <= 2),
      month5,
      day,
      Math.trunc(seconds / 3600),
      Math.trunc(seconds % 3600 / 60),
      seconds % 60,
      millis
    ];
  }
  function format_date(format2, ms, offset_minutes) {
    let value6 = civil(ms, offset_minutes), year = value6[0], month = value6[1], day = value6[2], hour = value6[3], minute = value6[4], second = value6[5], millis = value6[6], tokens = [
      ["YYYY", to_string(year)],
      ["MM", `${format(month, "02")}`],
      ["DD", `${format(day, "02")}`],
      ["HH", `${format(hour, "02")}`],
      ["mm", `${format(minute, "02")}`],
      ["ss", `${format(second, "02")}`],
      ["SSS", `${format(millis, "03")}`]
    ], out = "", rest = format2;
    while (!is_empty(rest)) {
      for (let item7 of items(tokens)) {
        let token = item7[0], value = item7[1];
        {
          let after = strip_prefix(rest, token);
          if (after != null) {
            out += value, rest = after;
            continue;
          }
        }
      }
      let chars2 = chars(rest);
      out = extended(out, chars2.next()), rest = as_str(chars2);
    }
    return out;
  }
  function clean(name) {
    return joinText(map(chars(name), (c) => {
      if (is_control(c) || contains('/\\:*?"<>|', c))
        return "_";
      else
        return c;
    })).trim();
  }
  function apply_case(text, case_) {
    let value9 = case_;
    if (value9 === "lower")
      return text.toLowerCase();
    else if (value9 === "upper")
      return text.toUpperCase();
    else
      return text;
  }
  function anonymised(naming, original, rng, now, offset_minutes) {
    let value10 = split_name(original), stem = value10[0], ext = value10[1], body11;
    {
      let value12 = naming.method;
      if (value12 === "Pattern") {
        let out = "", rest = as_str(naming.pattern);
        while (!is_empty(rest)) {
          let value13 = find(rest, "{");
          if (value13 == null) {
            out += rest;
            break;
          }
          let open = value13;
          out += rest.slice(0, open), rest = rest.slice(open, void 0);
          let value14 = find(rest, "}");
          if (value14 == null) {
            out += rest;
            break;
          }
          let close = value14;
          {
            let value15 = rest.slice(1, close);
            if (value15 === "prefix")
              out += naming.prefix;
            else if (value15 === "suffix")
              out += naming.suffix;
            else if (value15 === "random")
              out += rng.$string(naming.chars, naming.random_length);
            else if (value15 === "timestamp")
              out += stamp(now, rng);
            else if (value15 === "date")
              out += format_date(naming.pattern_date, now, offset_minutes);
            else if (value15 === "original")
              out += stem;
            else
              out += rest.slice(0, close + 1);
          }
          rest = rest.slice(close + 1, void 0);
        }
        body11 = out;
      } else {
        let method = value12;
        {
          let core16;
          {
            let value17 = method;
            if (value17 === "Consistent")
              core16 = clone(naming.consistent);
            else if (value17 === "Timestamp")
              core16 = stamp(now, rng);
            else if (value17 === "Date")
              core16 = format_date(naming.date_format, now, offset_minutes);
            else
              core16 = rng.$string(naming.chars, naming.random_length);
          }
          let out = `${naming.prefix}${core16}${naming.suffix}`;
          if (naming.keep_original && !is_empty(stem))
            out = append(out, "_"), out += stem;
          body11 = out;
        }
      }
    }
    let body18 = clean(apply_case(body11, naming.case));
    if (is_empty(body18))
      body18 = stamp(now, rng);
    let ext19;
    if (naming.lower_extension)
      ext19 = ext.toLowerCase();
    else
      ext19 = ext;
    return `${body18}${ext19}`;
  }
  function stamp(now, rng) {
    if (equal(now, 0))
      return rng.$string(DIGITS, 13);
    else
      return to_string(now);
  }
  function tooltip(why, method) {
    let value20 = why;
    if (value20 === "Off")
      return "File names stay as they are (anonymising is off)";
    else if (value20 === "NotHere")
      return "File names stay as they are (not in this place)";
    else if (value20 === "Yes")
      return `File names are anonymised (${method})`;
  }
  function method_name(method) {
    let value21 = method;
    if (value21 === "Random")
      return "random characters";
    else if (value21 === "Consistent")
      return "one name for every file";
    else if (value21 === "Timestamp")
      return "timestamp";
    else if (value21 === "Date")
      return "date";
    else if (value21 === "Pattern")
      return "your pattern";
  }

  class Naming {
    method = "Random";
    random_length = 0;
    chars = "";
    consistent = "";
    date_format = "";
    pattern = "";
    pattern_date = "";
    prefix = "";
    suffix = "";
    case = "";
    keep_original = !1;
    lower_extension = !1;
    static read(host) {
      let pool22;
      {
        let value23 = as_str(host.string("random_chars"));
        if (value23 === "mixed")
          pool22 = MIXED;
        else if (value23 === "letters")
          pool22 = LETTERS;
        else if (value23 === "digits")
          pool22 = DIGITS;
        else if (value23 === "hex")
          pool22 = HEX;
        else
          pool22 = READABLE;
      }
      return Object.assign(new Naming, {
        method: Method.parse(host.string("method")),
        random_length: integer(clamp(host.integer("random_length"), 1, 64)),
        chars: pool22,
        consistent: host.string("consistent_name"),
        date_format: host.string("date_format"),
        pattern: host.string("pattern"),
        pattern_date: host.string("date_format_pattern"),
        prefix: host.string("prefix"),
        suffix: host.string("suffix"),
        case: host.string("case"),
        keep_original: host.boolean("keep_original"),
        lower_extension: equal(host.string("extension_case"), "lower")
      });
    }
  }

  class Rng {
    constructor(value) {
      this[0] = value;
    }
    static seeded(now, upload, count) {
      return new Rng(now ^ wrapping_mul(upload, 11400714819323200000) ^ wrapping_mul(count, 15111065706836455000));
    }
    $next() {
      this[0] = wrapping_add(this[0], 11400714819323200000);
      let z = this[0];
      return z = wrapping_mul(z ^ z >> 30, 13787848793156545000), z = wrapping_mul(z ^ z >> 27, 10723151780598845000), z ^ z >> 31;
    }
    $string(pool, length) {
      let chars2 = collect(chars(pool));
      return joinText(map(range(0, length), (arg24) => chars2[integer((this.$next() >>> 0) % integer(len(chars2)))]));
    }
  }

  class Anonymise {
    host = new Host;
    picker = Picker.default_();
    room = "";
    offset = 0;
    count = 0;
    last_stamp = 0;
    last_now = 0;
    $why(room) {
      if (!this.host.boolean("anonymise"))
        return "Off";
      else if (!this.picker.scope.$covers(room))
        return "NotHere";
      else
        return "Yes";
    }
    $rename(room, name, upload) {
      let now = now_ms();
      if (equal(now, 0))
        now = this.last_now;
      else
        this.last_now = now;
      this.count = wrapping_add(this.count, 1);
      let ext = split_name(name)[1], list = parse_extensions(this.host.string("extensions")), wanted = extension_wanted(this.host.string("extension_mode"), list, ext), out26;
      if (equal(this.$why(room), "Yes") && wanted) {
        if (now > 0 && now <= this.last_stamp)
          now = this.last_stamp + 1;
        this.last_stamp = now;
        let rng = Rng.seeded(now, upload, this.count);
        out26 = anonymised(Naming.read(this.host), name, rng, now, this.offset);
      } else
        out26 = name;
      if (this.host.boolean("spoiler") && !starts_with(out26.toUpperCase(), SPOILER))
        out26 = `${SPOILER}${out26}`;
      return !equal(out26, name) ? out26 : void 0;
    }
    $draw() {
      if (!this.host.boolean("show_button") || is_empty(this.room)) {
        clear_slot("composer");
        return;
      }
      let why = this.$why(this.room), words = tooltip(why, method_name(Method.parse(this.host.string("method")))), button = icon_button("toggle", "shield", words);
      if (!equal(why, "Yes"))
        button.tone = "danger", button.selected = !0;
      set_slot("composer", tree([row([button])]));
    }
    $say(words, icon) {
      if (this.host.boolean("toast"))
        toast_icon(words, icon);
    }
    $save() {
      let scope = clone(this.picker.scope);
      this.host.put(this.picker.$name(), scope);
    }
    static labels() {
      return {
        mode: "Anonymise file names",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels, DMs and people",
        empty_except: "None yet, so file names are anonymised everywhere.",
        empty_only: "None yet, so no file name is anonymised until you add one."
      };
    }
    $example() {
      let now = Math.max(now_ms(), this.last_now);
      this.count = wrapping_add(this.count, 1);
      let rng = Rng.seeded(now, 0, this.count);
      return anonymised(Naming.read(this.host), "holiday photo.JPG", rng, now, this.offset);
    }
    $page() {
      let rows = [
        row([
          muted("Yapfast renames each file as it goes up. Only the name changes: the file, and what you write with it, go as they were.")
        ])
      ];
      rows = extended(rows, sections(NAMING)), rows = append(rows, row([caption("Where")])), rows = extended(rows, this.picker.$rows("File names are anonymised everywhere except what you list, or only in what you list.")), rows = append(rows, row([
        setting_with("Start over", "Takes every server, channel and DM off the list.", [
          secondary("reset", "Clear the list")
        ])
      ])), rows = extended(rows, sections(AFTER));
      let example = this.$example();
      rows = append(rows, row([caption("Try it")])), rows = append(rows, row([
        setting_with(`holiday photo.JPG becomes ${example}`, "As the settings above name a file now, ignoring the list and the extensions.", [secondary("roll", "Try again")])
      ])), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $flip(key) {
      let value = !this.host.boolean(key);
      this.host.set(key, value);
      {
        let value27 = [key, value];
        if (value27[0] === "spoiler" && value27[1] === !0)
          return "Your files go up as spoilers";
        else if (value27[0] === "spoiler" && value27[1] === !1)
          return "Your files no longer go up as spoilers";
        else if (value27[1] === !0)
          return "File names are anonymised";
        else if (value27[1] === !1)
          return "File names stay as they are";
      }
    }
    $act(key) {
      let words = this.$flip(key);
      this.$say(words, (() => {
        if (equal(key, "spoiler"))
          return "eye-off";
        else
          return "shield";
      })()), this.$page(), this.$draw();
    }
    $locale(answer) {
      let value28, value;
      if ((value28 = answer, has(value28, "ok")) && (value = value28.ok, !0))
        this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker = Picker.default_().$labels(Anonymise.labels()), this.picker.$load(this.host);
      {
        let answer = this.host.ask("app.locale", {}, "locale");
        if (answer != null)
          this.$locale(answer);
      }
      this.$refresh_page(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item30 of items(answers.replies)) {
        let tag = item30[0], answer = item30[1];
        if (equal(tag, "locale"))
          this.$locale(answer);
        else if (this.picker.$answered(tag, answer))
          redraw = !0;
      }
      if (answers.touched())
        this.$page(), this.$draw();
      else if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      {
        let value31;
        if (value31 = event, value31?.kind === "room_selected")
          this.room = event.room ?? "", this.$draw();
      }
      return;
    }
    $hook(_ctx, hook) {
      let value33 = filter(hook.subject.attachment, (arg32) => equal(hook.hook, "attachment_pre_upload"));
      if (value33 == null)
        return "unchanged";
      let file = value33;
      {
        let value34 = this.$rename(file.room, file.name, file.upload);
        if (value34 != null) {
          let name = value34;
          return { changed: { attachment: Object.assign(clone(file), { name }) } };
        } else if (value34 == null)
          return "unchanged";
      }
    }
    $command(_ctx, command) {
      let value35 = (() => {
        if (equal(command.name, "spoiler"))
          return ["spoiler", "Spoiler enabled!", "Spoiler disabled!"];
        else
          return ["anonymise", "Anonymising file names enabled!", "Anonymising file names disabled!"];
      })(), key = value35[0], on = value35[1], off = value35[2], value = command.options.value ?? !this.host.boolean(key);
      return this.host.set(key, value), this.$page(), this.$draw(), {
        notice: {
          text: (() => {
            if (value)
              return on;
            else
              return off;
          })()
        }
      };
    }
    $input(_ctx, input) {
      let value36 = input;
      if (value36?.kind === "widget") {
        let { slot, id, value } = value36;
        {
          let value37 = as_str(slot);
          if (value37 === "composer" && (() => equal(id, "toggle"))())
            this.$act("anonymise");
          else if (value37 === "settings.page") {
            if (equal(id, "#opened"))
              this.$refresh_page();
            else if (equal(id, "roll"))
              this.$page();
            else if (equal(id, "reset"))
              this.picker.scope.servers = clear(this.picker.scope.servers), this.picker.scope.channels = clear(this.picker.scope.channels), this.$save(), this.$page(), this.$draw();
            else if (this.picker.$input(this.host, id, value))
              this.$page(), this.$draw();
            else if (this.picker.$take_redraw())
              this.$page();
          }
        }
      } else if (value36?.kind === "menu") {
        let action = value36.action;
        {
          let value38 = as_str(action);
          if (value38 === "toggle")
            this.$act("anonymise");
          else if (value38 === "toggle_spoiler")
            this.$act("spoiler");
        }
      } else if (value36?.kind === "keybind") {
        let action = value36.action;
        {
          let value39 = as_str(action);
          if (value39 === "toggle")
            this.$act("anonymise");
          else if (value39 === "toggle_spoiler")
            this.$act("spoiler");
        }
      }
    }
  }

  class Method {
    static parse(text) {
      let value40 = text;
      if (value40 === "consistent")
        return "Consistent";
      else if (value40 === "timestamp")
        return "Timestamp";
      else if (value40 === "date")
        return "Date";
      else if (value40 === "pattern")
        return "Pattern";
      else
        return "Random";
    }
  }
  var plugin = new Anonymise;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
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
