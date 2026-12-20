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

  // packages/better-sessions/main.js
  var exports_main = {};
  __export(exports_main, {
    MONTHS: () => MONTHS,
    MOST_SEPARATE: () => MOST_SEPARATE,
    REFRESH_GAP: () => REFRESH_GAP,
    SECTIONS: () => SECTIONS,
    Saved: () => Saved,
    Session: () => Session,
    Sessions: () => Sessions,
    ago: () => ago,
    civil_from_days: () => civil_from_days,
    days_from_civil: () => days_from_civil,
    exact: () => exact,
    fill_words: () => fill_words,
    hex: () => hex,
    os_tone: () => os_tone,
    parse_iso: () => parse_iso,
    platform_icon: () => platform_icon,
    read_sessions: () => read_sessions,
    tidy: () => tidy
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-sessions/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-sessions",
    name: "Better Sessions",
    version: "1.0.2",
    description: "Your signed-in devices with their exact last-used time, your own name for each, a NEW mark on ones you haven't seen, and a notification when a new device signs in to your account, checked at start and, if you want, every few minutes. A port of Vencord's and Equicord's BetterSessions. It only reads the list; it never signs a device out.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-sessions",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-sessions",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "command"] },
    permissions: { capabilities: ["account.sessions", "storage", "notifications"] },
    commands: [
      { name: "sessions", description: "Open the list of devices signed in to your account" }
    ],
    settings: [
      { key: "check_on_start", type: "bool", label: "Check when Yapfast starts", description: "Look at your devices once at start, as the original does, and tell you about new ones.", default: !0 },
      { key: "background_check", type: "bool", label: "Check in the background", description: "Look for new devices every few minutes while Yapfast runs. Each look is one request to Discord.", default: !1 },
      {
        key: "check_interval",
        type: "integer",
        label: "Check every (minutes)",
        description: "How often the background check looks. Discord rate-limits requests, so the shorter this is, the likelier it is to be refused; 20 is gentle.",
        default: 20,
        min: 1,
        max: 1440,
        step: 1,
        when: { enable: { setting: "background_check", is: !0 } }
      },
      { key: "notify_new", type: "bool", label: "Tell me about new devices", description: "A notification for each device that wasn't there at the last look.", default: !0 },
      {
        key: "how",
        type: "select",
        label: "Tell me with",
        description: "A desktop notification, a toast in Yapfast, or both. Clicking either opens the device list.",
        default: "system",
        options: [{ value: "system", label: "Desktop notification" }, { value: "toast", label: "Toast in Yapfast" }, { value: "both", label: "Both" }],
        when: { enable: { setting: "notify_new", is: !0 } }
      },
      {
        key: "new_text",
        type: "string",
        label: "Notification words",
        description: "$os, $platform, $location and $name stand for the new device's.",
        default: "New session: $os · $platform · $location",
        max_length: 200,
        when: { enable: { setting: "notify_new", is: !0 } }
      },
      {
        key: "tell_existing",
        type: "bool",
        label: "Tell me about every device the first time",
        description: "The original tells you about all your current devices the first time it runs. Off, the first look only learns them.",
        default: !0,
        when: { enable: { setting: "notify_new", is: !0 } }
      },
      { key: "show_new", type: "bool", label: "NEW mark", description: "Mark devices you haven't seen in the list yet.", default: !0 },
      {
        key: "time_style",
        type: "select",
        label: "Last used",
        description: "How a device's last-used time is written; the other form shows when you point at it.",
        default: "both",
        options: [{ value: "both", label: "Ago, exact on hover" }, { value: "exact", label: "Exact date and time" }, { value: "relative", label: "How long ago only" }]
      },
      {
        key: "clock",
        type: "select",
        label: "Clock",
        description: "The exact time as a 24-hour or a 12-hour clock.",
        default: "24h",
        options: [{ value: "24h", label: "24-hour" }, { value: "12h", label: "12-hour" }]
      },
      { key: "show_location", type: "bool", label: "Location", description: "Show where Discord says the device is.", default: !0 },
      { key: "show_icons", type: "bool", label: "Icons", description: "An icon for the kind of app or browser, in a tone for its system.", default: !0 },
      { key: "default_name", type: "string", label: "Name of an unnamed device", description: "$os, $platform and $location stand for the device's.", default: "$os · $platform", max_length: 100 },
      { key: "named_mark", type: "string", label: "Mark after a name you gave", description: "Added after your own names so you can tell them from Discord's; empty for none.", default: "*", max_length: 8 },
      { key: "forget_gone", type: "bool", label: "Forget devices that signed out", description: "Drop the names of devices that are no longer on your account.", default: !0 },
      { key: "min_gap", type: "integer", label: "Least seconds between looks", description: "Opening the list again within this time shows what was seen, not a new request.", default: 60, min: 5, max: 3600, step: 5 }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
  var values = (x) => iter(Object.values(x));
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
  function dedup(x) {
    let i = 0;
    for (let v of x)
      if (!i || !equal(x[i - 1], v))
        x[i++] = v;
    x.length = i;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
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
  var wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var values_mut = values;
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function title(text35) {
    return cell("title", text35);
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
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
  function glyph(icon, tone) {
    return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function solid_badge(words, tone) {
    return button_face(badge(words, tone), "primary");
  }
  function button_face(cell47, variant) {
    return cell47.variant = variant, cell47;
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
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

  // packages/better-sessions/main.js
  var SECTIONS = [
    [
      "New devices",
      [
        "check_on_start",
        "background_check",
        "check_interval",
        "notify_new",
        "how",
        "new_text",
        "tell_existing"
      ]
    ],
    ["Device list", ["show_new", "time_style", "clock", "show_location", "show_icons"]],
    ["Names", ["default_name", "named_mark", "forget_gone"]],
    ["Requests", ["min_gap"]]
  ], MOST_SEPARATE = 3, REFRESH_GAP = 10;
  function days_from_civil(y, m, d) {
    let y1;
    if (m <= 2)
      y1 = y - 1;
    else
      y1 = y;
    let era = div_euclid(y1, 400), yoe = y1 - era * 400, doy = Math.trunc((153 * (() => {
      if (m > 2)
        return m - 3;
      else
        return m + 9;
    })() + 2) / 5) + d - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function civil_from_days(z) {
    let z2 = z + 719468, era = div_euclid(z2, 146097), doe = z2 - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), d = doy - Math.trunc((153 * mp + 2) / 5) + 1, m3;
    if (mp < 10)
      m3 = mp + 3;
    else
      m3 = mp - 9;
    return [yoe + era * 400 + Number(m3 <= 2), m3, d];
  }
  function parse_iso(text) {
    try {
      let text4 = text.trim(), value5 = requireValue(split_once(text4, ["T", " "])), date = value5[0], rest = value5[1], d = split(date, "-"), value6 = [
        requireValue(ok(parse(requireValue(d.next())))),
        requireValue(ok(parse(requireValue(d.next())))),
        requireValue(ok(parse(requireValue(d.next()))))
      ], y = value6[0], m = value6[1], day = value6[2], value8 = (() => {
        let value7 = otherwise(find(rest, ["Z", "z", "+"]), () => rfind(rest, "-"));
        if (value7 != null) {
          let at = value7;
          return [rest.slice(0, at), rest.slice(at, void 0)];
        } else if (value7 == null)
          return [rest, "Z"];
      })(), clock = value8[0], zone = value8[1], t = split(clock, ":"), h9 = requireValue(ok(parse(requireValue(t.next())))), min = requireValue(ok(parse(t.next() ?? "0"))), sec_text = t.next() ?? "0", value10 = split_once(sec_text, ".") ?? [sec_text, ""], whole = value10[0], frac = value10[1], sec = requireValue(ok(parse(whole))), millis = requireValue(ok(parse(`${format(frac, "0<3")}`.slice(0, 3)))), zone_minutes11;
      {
        let value12 = first(as_bytes(zone));
        if (value12 != null && value12 === 43 || value12 != null && value12 === 45) {
          let sign13;
          if (starts_with(zone, "-"))
            sign13 = -1;
          else
            sign13 = 1;
          let body = replace(zone.slice(1, void 0), ":", "");
          if (len(body) < 4)
            return;
          let value14 = [
            requireValue(ok(parse(body.slice(0, 2)))),
            requireValue(ok(parse(body.slice(2, 4))))
          ], zh = value14[0], zm = value14[1];
          zone_minutes11 = sign13 * (zh * 60 + zm);
        } else
          zone_minutes11 = 0;
      }
      let seconds = days_from_civil(y, m, day) * 86400 + h9 * 3600 + (min - zone_minutes11) * 60 + sec;
      return ok(Number(seconds * 1000 + millis));
    } catch (error) {
      return propagate(error);
    }
  }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function exact(at, offset_minutes, twelve) {
    let seconds = integer(Math.trunc(at / 1000)) + offset_minutes * 60, value15 = civil_from_days(div_euclid(seconds, 86400)), y = value15[0], m = value15[1], d = value15[2], day = rem_euclid(seconds, 86400), value16 = [Math.trunc(day / 3600), Math.trunc(day % 3600 / 60), day % 60], h17 = value16[0], min = value16[1], s = value16[2], date = `${MONTHS[integer(m - 1)]} ${d}, ${y}`;
    if (twelve) {
      let value19 = (() => {
        let value18 = h17;
        if (value18 === 0)
          return [12, "AM"];
        else if (value18 >= 1 && value18 <= 11)
          return [h17, "AM"];
        else if (value18 === 12)
          return [12, "PM"];
        else
          return [h17 - 12, "PM"];
      })(), h12 = value19[0], ampm = value19[1];
      return `${date}, ${h12}:${format(min, "02")}:${format(s, "02")} ${ampm}`;
    } else
      return `${date}, ${format(h17, "02")}:${format(min, "02")}:${format(s, "02")}`;
  }
  function ago(at, now) {
    let secs = Math.trunc(saturating_sub(now, at) / 1000), plural = (n, unit) => {
      if (equal(n, 1))
        return `1 ${unit} ago`;
      else
        return `${n} ${unit}s ago`;
    };
    {
      let value20 = secs;
      if (value20 >= 0 && value20 <= 119)
        return "Active recently";
      else if (value20 >= 120 && value20 <= 3599)
        return plural(Math.trunc(secs / 60), "minute");
      else if (value20 >= 3600 && value20 <= 86399)
        return plural(Math.trunc(secs / 3600), "hour");
      else if (value20 >= 86400 && value20 <= 2591999)
        return plural(Math.trunc(secs / 86400), "day");
      else if (value20 >= 2592000 && value20 <= 31535999)
        return plural(Math.trunc(secs / 2592000), "month");
      else
        return plural(Math.trunc(secs / 31536000), "year");
    }
  }
  function fill_words(template, session, name) {
    return replace(replace(replace(replace(template, "$os", session.os), "$platform", session.platform), "$location", session.location), "$name", name);
  }
  function tidy(text) {
    let parts = collect(filter(map(split(text, " · "), trim), (part) => !is_empty(part)));
    return dedup(parts), parts.join(" · ");
  }
  function platform_icon(platform) {
    let value21 = platform;
    if (value21 === "Discord Android" || value21 === "Discord iOS" || value21 === "Discord Client")
      return "message";
    else if (value21 === "Discord VR")
      return "headphones";
    else if (value21 === "Android Chrome" || value21 === "Chrome iOS" || value21 === "Chrome" || value21 === "Edge" || value21 === "Firefox" || value21 === "Internet Explorer" || value21 === "Opera Mini" || value21 === "Opera" || value21 === "Mobile Safari" || value21 === "Safari")
      return "globe";
    else if (value21 === "BlackBerry" || value21 === "Facebook Mobile" || value21 === "Android Mobile")
      return "inbox";
    else
      return "id";
  }
  function os_tone(os) {
    let value22 = os;
    if (value22 === "Windows" || value22 === "Windows Mobile")
      return "accent";
    else if (value22 === "Linux")
      return "warning";
    else if (value22 === "Android")
      return "success";
    else if (value22 === "Mac OS X" || value22 === "iOS")
      return "normal";
    else if (value22 === "Horizon OS")
      return "link";
    else
      return "muted";
  }
  function hex(text) {
    if (len(text) <= 24)
      return joinText(map(bytes(text), (b) => `${format(b, "02x")}`));
    let hash = 14695981039346655000;
    for (let item23 of items(bytes(text)))
      hash ^= Number(item23), hash = wrapping_mul(hash, 1099511628211);
    return `${format(hash, "016x")}`;
  }
  function read_sessions(value) {
    try {
      return collect(iter(as_array(value)).filter_map((row) => {
        try {
          let text = (key) => (as_str(row[key]) ?? "").trim();
          return Object.assign(new Session, {
            id: requireValue(as_str(row?.id_hash)),
            last_used: and_then(as_str(row?.last_used), parse_iso),
            os: text("os"),
            platform: text("platform"),
            location: text("location")
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }

  class Session {
    id = "";
    last_used = void 0;
    os = "";
    platform = "";
    location = "";
  }

  class Saved {
    name = "";
    new = !1;
  }

  class Sessions {
    host = new Host;
    list = [];
    saved = Object.create(null);
    loaded = !1;
    known = !1;
    fresh = [];
    offset = 0;
    fetched_at = 0;
    waiting = !1;
    failed = void 0;
    renaming = void 0;
    draft = "";
    armed = void 0;
    dialog_open = !1;
    $load() {
      if (this.loaded)
        return;
      this.loaded = !0;
      {
        let map2 = this.host.get("sessions");
        if (map2 != null)
          this.known = !0, this.saved = dictionary(map(iter(map2), (arg25) => {
            let id = arg25[0], v = arg25[1];
            return [
              id,
              Object.assign(new Saved, {
                name: as_str(v?.name) ?? "",
                new: as_bool(v?.new) ?? !1
              })
            ];
          }));
      }
    }
    $save() {
      let map2 = dictionary(map(iter(this.saved), (arg26) => {
        let id = arg26[0], s = arg26[1];
        return [id, { name: s.name, new: s.new }];
      }));
      this.host.put("sessions", map2), this.known = !0;
    }
    $name_of(session) {
      let own = map(get(this.saved, session.id), (s) => s.name.trim()) ?? "";
      if (is_empty(own)) {
        let name = tidy(fill_words(this.host.string("default_name"), session, ""));
        if (is_empty(name))
          return "Unknown device";
        else
          return name;
      } else
        return `${own}${this.host.string("named_mark")}`;
    }
    $look(force) {
      if (this.waiting)
        return;
      let now = now_ms(), gap = (() => {
        if (force)
          return REFRESH_GAP;
        else
          return integer(Math.max(this.host.integer("min_gap"), 5));
      })() * 1000;
      if (!equal(this.fetched_at, 0) && saturating_sub(now, this.fetched_at) < gap)
        return;
      this.waiting = !0;
      {
        let answer = this.host.ask("account.sessions", {}, "sessions");
        if (answer != null)
          this.$reply("sessions", answer);
      }
    }
    $reply(tag, answer) {
      let value28 = tag;
      if (value28 === "locale") {
        let value29, value;
        if ((value29 = answer, has(value29, "ok")) && (value = value29.ok, !0))
          this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
      } else if (value28 === "sessions") {
        this.waiting = !1;
        {
          let value30 = answer;
          if (has(value30, "ok")) {
            let value = value30.ok;
            this.failed = void 0, this.fetched_at = now_ms(), this.$seen(read_sessions(value));
          } else if (has(value30, "denied"))
            this.failed = "Yapfast hasn't been allowed to read your devices.";
          else
            this.failed = "Discord didn't answer; try again in a moment.";
        }
        this.$draw();
      }
    }
    $seen(list) {
      this.$load();
      let first = !this.known, fresh = [];
      for (let item31 of items(list)) {
        let session = item31;
        if (!contains_key(this.saved, session.id))
          insert(this.saved, clone(session.id), Object.assign(new Saved, { name: "", new: !0 })), fresh = append(fresh, clone(session));
      }
      if (this.host.boolean("forget_gone") && !is_empty(list))
        retain(this.saved, (id, arg32) => iter(list).any((s) => equal(s.id, id)));
      if (this.list = list, this.$save(), this.host.boolean("notify_new") && (!first || this.host.boolean("tell_existing")))
        this.$tell(fresh);
    }
    $tell(fresh) {
      if (is_empty(fresh))
        return;
      let words33;
      if (len(fresh) > MOST_SEPARATE)
        words33 = [`${len(fresh)} new sessions signed in to your account`];
      else {
        let template = this.host.string("new_text"), template34;
        if (is_empty(template.trim()))
          template34 = "New session: $os · $platform · $location";
        else
          template34 = template;
        words33 = collect(map(iter(fresh), (s) => tidy(fill_words(template34, s, this.$name_of(s)))));
      }
      let how = this.host.string("how");
      for (let item35 of items(words33)) {
        let text = item35;
        if (!equal(how, "toast"))
          post("notify.send", { text, id: "new-session" });
        if (!equal(how, "system"))
          toast_full(text, "shield", void 0, "new-session");
      }
    }
    $device_rows(rename) {
      let rows = [];
      {
        let message = this.failed;
        if (message != null)
          rows = append(rows, row([empty_state("shield", "Couldn't read your devices", message)]));
        else if (is_empty(this.list)) {
          let value37 = (() => {
            if (this.waiting || equal(this.fetched_at, 0))
              return ["Looking at your devices", "This takes a moment."];
            else
              return ["No devices", "Discord listed none."];
          })(), title = value37[0], text = value37[1];
          rows = append(rows, row([empty_state("shield", title, text)]));
        }
      }
      let now = now_ms(), twelve = equal(this.host.string("clock"), "12h"), style = this.host.string("time_style"), show_new = this.host.boolean("show_new");
      for (let item38 of items(this.list)) {
        let session = item38, saved = get(this.saved, session.id), is_new = show_new && (is_some_and(saved, (s) => s.new) || contains(this.fresh, session.id)), head = [];
        if (this.host.boolean("show_icons"))
          head = append(head, glyph(platform_icon(session.platform), os_tone(session.os)));
        if (head = append(head, heading(this.$name_of(session))), is_new)
          head = append(head, solid_badge("NEW", "danger"));
        if (rename) {
          let button = small(secondary(`rename.${hex(session.id)}`, "Rename"));
          button.icon = "pencil", head = append(head, at_end(button));
        }
        rows = append(rows, row(head));
        let line = [], place = "";
        if (this.host.boolean("show_location") && !is_empty(session.location))
          place = clone(session.location);
        if (is_some_and(get(this.saved, session.id), (saved39) => !is_empty(saved39.name.trim())))
          place = tidy(`${place} · ${session.os} · ${session.platform}`);
        if (!is_empty(place))
          line = append(line, muted(place));
        {
          let at = session.last_used;
          if (at != null) {
            let relative = ago(at, now), full = exact(at, this.offset, twelve), value42 = (() => {
              let value41 = as_str(style);
              if (value41 === "exact")
                return [full, void 0];
              else if (value41 === "relative")
                return [relative, void 0];
              else
                return [relative, full];
            })(), shown = value42[0], tip2 = value42[1], cell = muted(`· ${shown}`);
            line = append(line, (() => {
              let value43 = tip2;
              if (value43 != null)
                return tip(cell, value43);
              else if (value43 == null)
                return cell;
            })());
          }
        }
        let row2 = row(line);
        row2.indent = 1, rows = append(rows, row2);
      }
      return rows;
    }
    static refresh_button() {
      let button = small(secondary("refresh", "Refresh"));
      return button.icon = "refresh", button;
    }
    $page() {
      let rows = [
        row([
          muted("The devices signed in to your account, read from Discord. Names you give are kept here only, and nothing on this page can sign a device out.")
        ])
      ];
      return rows = append(rows, row([caption(`Devices · ${len(this.list)}`), at_end(Sessions.refresh_button())])), rows = extended(rows, this.$device_rows(!0)), rows = extended(rows, sections(SECTIONS)), tree(rows);
    }
    $draw() {
      if (set_slot("settings.page", this.$page()), this.dialog_open)
        this.$list_dialog();
    }
    $list_dialog() {
      let rows = [row([title("Devices")])];
      rows = append(rows, row([caption(`Devices · ${len(this.list)}`), at_end(Sessions.refresh_button())])), rows = extended(rows, this.$device_rows(!0)), dialog(tree(rows));
    }
    $rename_dialog(session) {
      let default_ = tidy(fill_words(this.host.string("default_name"), session, "")), rows = [
        row([title("Rename")]),
        row([muted("New device name")]),
        row([input("name", default_, this.draft)]),
        row([ghost("reset", "Reset name")]),
        dialog_buttons(["cancel", "Cancel"], ["save", "Save"], "primary")
      ];
      dialog(tree(rows));
    }
    $viewed() {
      this.$load(), this.fresh = collect(map(filter(iter(this.saved), (arg46) => arg46[1].new), (arg45) => {
        let id = arg45[0];
        return clone(id);
      }));
      let changed = !1;
      for (let item47 of items(values_mut(this.saved))) {
        let saved = item47;
        changed |= take(saved.new, (next) => saved.new = next);
      }
      if (changed)
        this.$save();
    }
    $arm() {
      let wanted = this.host.boolean("background_check") ? (() => integer(clamp(this.host.integer("check_interval"), 1, 1440)) * 60000)() : void 0;
      if (equal(wanted, this.armed))
        return;
      if (this.armed != null)
        post("timers.cancel", { tag: "check" });
      {
        let interval = wanted;
        if (interval != null)
          post("timers.every", { interval_ms: interval, tag: "check" });
      }
      this.armed = wanted;
    }
    $rename_from(hexed) {
      let value49 = clone(find(iter(this.list), (s) => equal(hex(s.id), hexed)));
      if (value49 == null)
        return;
      let session = value49;
      this.$load(), this.draft = map(get(this.saved, session.id), (s) => clone(s.name)) ?? "", this.renaming = clone(session.id), this.$rename_dialog(session);
    }
    $finish_rename(save, reset) {
      {
        let id = take(this.renaming, (v) => this.renaming = void 0);
        if (id != null) {
          if (save || reset) {
            let name51;
            if (reset)
              name51 = "";
            else
              name51 = this.draft.trim();
            entry(this.saved, id).$or_insert_with(() => new Saved).name = name51, this.$save();
          }
        }
      }
      if (this.draft = clear(this.draft), this.dialog_open)
        this.$list_dialog();
      else
        clear_slot("dialog");
      this.$draw_page_only();
    }
    $draw_page_only() {
      set_slot("settings.page", this.$page());
    }
    $activate(_ctx, activation) {
      this.host.load(yapfast_plugin_default), this.$load(), this.$draw_page_only();
      {
        let answer = this.host.ask("app.locale", {}, "locale");
        if (answer != null)
          this.$reply("locale", answer);
      }
      if (this.$arm(), this.host.boolean("check_on_start"))
        this.$look(!0);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item53 of items(answers.replies)) {
        let tag = item53[0], answer = item53[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$arm(), this.$draw();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "check"))
        this.$look(!1);
      return;
    }
    $input(_ctx, input) {
      let value54 = input;
      if (value54?.kind === "clicked")
        this.dialog_open = !0, this.$viewed(), this.$look(!1), this.$list_dialog();
      else if (value54?.kind === "dismissed" && (() => {
        let slot = value54.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value54.slot;
        if (take(this.renaming, (v) => this.renaming = void 0) != null && this.dialog_open)
          this.$list_dialog();
        else
          this.dialog_open = !1;
      } else if (value54?.kind === "widget" && (() => {
        let { slot, id, value } = value54;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id, value } = value54;
        this.$viewed(), this.$look(!1), this.$draw_page_only();
      } else if (value54?.kind === "widget") {
        let { id, value } = value54;
        {
          let value55 = as_str(id);
          if (value55 === "refresh")
            this.$look(!0), this.$draw();
          else if (value55 === "name")
            this.draft = value;
          else if (value55 === "save")
            this.$finish_rename(!0, !1);
          else if (value55 === "reset")
            this.$finish_rename(!1, !0);
          else if (value55 === "cancel")
            this.$finish_rename(!1, !1);
          else {
            let hexed = strip_prefix(value55, "rename.");
            if (hexed != null)
              this.$rename_from(hexed);
          }
        }
      }
    }
    $command(_ctx, _command) {
      return this.dialog_open = !0, this.$viewed(), this.$look(!1), this.$list_dialog(), "none";
    }
  }
  var plugin = new Sessions;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
