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

  // packages/platform-indicators/main.js
  var exports_main = {};
  __export(exports_main, {
    FRESH_MS: () => FRESH_MS,
    Indicators: () => Indicators,
    KEPT: () => KEPT,
    Platform: () => Platform,
    RETRY_MS: () => RETRY_MS,
    Rules: () => Rules,
    Status: () => Status,
    read: () => read
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/platform-indicators/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.platform-indicators",
    name: "Platform Indicators",
    version: "1.0.2",
    description: "Shows where someone is signed in, with a small badge for each of Desktop, Mobile, Web and Console, in the member list, beside the name on their messages and on the friends page. Coloured by their status there. A port of Vencord's and Equicord's PlatformIndicators and BetterDiscord's PlatformIndicators.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/platform-indicators",
    source: "https://github.com/yapfast/plugins/tree/main/packages/platform-indicators",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "member.decorate",
        "decorate",
        "event:presence"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "ui.modify"
      ]
    },
    settings: [
      {
        key: "h_where",
        type: "heading",
        label: "Where to show it"
      },
      {
        key: "list",
        type: "bool",
        label: "In the member list",
        description: "One badge after the name, with every platform they are on.",
        default: !0
      },
      {
        key: "messages",
        type: "bool",
        label: "Beside the name in messages",
        description: "One badge per platform on the author line.",
        default: !0
      },
      {
        key: "friends",
        type: "bool",
        label: "On the friends page",
        description: "Badges after each friend's name, in every tab.",
        default: !0
      },
      {
        key: "show_bots",
        type: "bool",
        label: "Show on bots",
        description: "Bots are usually on the web, so it adds little.",
        default: !1
      },
      {
        key: "h_platforms",
        type: "heading",
        label: "Which platforms"
      },
      {
        key: "show_desktop",
        type: "bool",
        label: "Desktop",
        default: !0
      },
      {
        key: "show_mobile",
        type: "bool",
        label: "Mobile",
        default: !0
      },
      {
        key: "show_web",
        type: "bool",
        label: "Web",
        default: !0
      },
      {
        key: "show_console",
        type: "bool",
        label: "Console or game",
        description: "Someone playing on a console or in a game, which Discord calls embedded.",
        default: !0
      },
      {
        key: "h_look",
        type: "heading",
        label: "How it looks"
      },
      {
        key: "style",
        type: "select",
        label: "Badge",
        description: "Yapfast has no desktop or phone icon, so Icon uses its globe for Web and its gamepad for Console, and words for the rest.",
        default: "both",
        options: [
          {
            value: "both",
            label: "Icon and words"
          },
          {
            value: "words",
            label: "Words"
          },
          {
            value: "icons",
            label: "Icon where there is one"
          }
        ]
      },
      {
        key: "look",
        type: "select",
        label: "Badge face",
        default: "tint",
        options: [
          {
            value: "tint",
            label: "Tinted"
          },
          {
            value: "solid",
            label: "Solid"
          },
          {
            value: "plain",
            label: "Plain"
          }
        ]
      },
      {
        key: "by_status",
        type: "bool",
        label: "Colour by status",
        description: "Green for online, yellow for idle, red for do not disturb, as the original's icons are. Off makes them all the same tone.",
        default: !0
      },
      {
        key: "dnd_colour",
        type: "string",
        label: "Do not disturb colour",
        description: "A hex colour such as #f23f43: Discord's red, which the original's do not disturb icons have. Empty takes the theme's accent.",
        default: "#f23f43",
        placeholder: "#f23f43",
        max_length: 7
      },
      {
        key: "dnd_follow_theme",
        type: "bool",
        label: "Follow the theme for do not disturb",
        description: "Do not disturb's badges take the theme's accent and ignore the colour above.",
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
  var unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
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
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var from = to_owned;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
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

  // kit/text.js
  function colour(text) {
    try {
      let hex = requireValue(strip_prefix(text.trim(), "#")), full7;
      {
        let value8 = len(hex);
        if (value8 === 3)
          full7 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value8 === 6)
          full7 = hex;
        else
          return;
      }
      return ok(from_str_radix(full7, 16));
    } catch (error) {
      return propagate(error);
    }
  }
  var person_id = discord_person_id;

  // kit/ui.js
  function hex_colour(text17) {
    if (typeof text17 !== "string")
      return;
    try {
      let digits = requireValue(strip_prefix(text17.trim(), "#"));
      if (!bytes(digits).all((byte) => is_ascii_hexdigit(byte)))
        return;
      return map(colour(text17), (rgb) => `#${format(rgb, "06x")}`);
    } catch (error) {
      return propagate(error);
    }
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
  class MemberBadge {
    toJSON() {
      let result = { ...this };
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
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    text = "";
    tone = "";
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    tooltip = "";
    static MAX_CHARS = 16;
    static new_(text, tone) {
      let tone4;
      if (contains(TONES, tone) || equal(tone, "danger"))
        tone4 = tone;
      else
        tone4 = "normal";
      return Object.assign(new MemberBadge, {
        text: clip(text.trim(), MemberBadge.MAX_CHARS),
        tone: tone4
      });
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
    $tooltip(words) {
      return this.tooltip = clip((lines(words).next() ?? "").trim(), 120), this;
    }
    static pictures(images) {
      return Object.assign(new MemberBadge, {
        tone: "normal",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    $into_answer() {
      if (is_empty(this.text) && is_empty(this.icon) && is_empty(this.images))
        return;
      else
        return ok(this);
    }
  }
  class BadgeLook {
    $name() {
      let value7 = this;
      if (value7 === "Solid")
        return "solid";
      else if (value7 === "Tint")
        return "tint";
      else if (value7 === "Plain")
        return "plain";
    }
    static parse(word) {
      let value8 = as_str(word.trim().toLowerCase());
      if (value8 === "solid")
        return "Solid";
      else if (value8 === "tint")
        return "Tint";
      else if (value8 === "plain")
        return "Plain";
      else
        return;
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
  function redecorate_members() {
    post("ui.redecorate_members", {});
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
  class MemberRequest {
    server = "";
    room = "";
    member = "";
    name = "";
    own = !1;
    bot = !1;
    roles = [];
    role_names = [];
    owner = !1;
    permissions = void 0;
    $permission_bits() {
      let value2 = this.permissions;
      if (typeof value2 === "string")
        return parse(value2) ?? 0;
      else if (typeof value2 === "number")
        return as_u64(value2) ?? 0;
      else
        return 0;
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

  // kit/request.js
  class Request {
    method = "";
    payload = void 0;
    static new_(method, payload) {
      return Object.assign(new Request, { method, payload: payload ?? null });
    }
    $ask(host, tag) {
      return host.ask(this.method, this.payload, tag);
    }
    $call() {
      return otherwise(call_send(this.method, this.payload), (error) => ({
        error: { message: to_string(error) }
      }));
    }
    $done() {
      return (() => {
        let value5 = this.$call();
        if (has(value5, "ok") && (() => {
          let value = value5.ok;
          return !equal(value, !1);
        })()) {
          let value = value5.ok;
          return !0;
        } else
          return !1;
      })();
    }
    $post() {
      post(this.method, this.payload);
    }
  }

  // kit/rail.js
  function clear2(spot, id) {
    let payload = Object.create(null);
    if (insert(payload, "place", from(enumName(spot))), !equal(spot, "Home"))
      insert(payload, "id", from(id));
    return Request.new_("ui.clear_places", payload);
  }
  class PlaceMark {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.id))
        delete result.id;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (this.name == null)
        delete result.name;
      if (this.icon == null)
        delete result.icon;
      if (this.unread == null)
        delete result.unread;
      if (this.colour == null)
        delete result.colour;
      if (this.order == null)
        delete result.order;
      return result;
    }
    place = "";
    id = "";
    badges = [];
    tooltip = void 0;
    hidden = !1;
    name = void 0;
    icon = void 0;
    unread = void 0;
    colour = void 0;
    order = void 0;
    static BADGES = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static on(spot, id) {
      return Object.assign(new PlaceMark, {
        place: enumName(spot),
        id: (() => {
          if (equal(spot, "Home"))
            return "";
          else
            return id.trim();
        })()
      });
    }
    static server(id) {
      return PlaceMark.on("Server", id);
    }
    static folder(id) {
      return PlaceMark.on("Folder", id);
    }
    static home() {
      return PlaceMark.on("Home", "");
    }
    static rail_item(action) {
      return PlaceMark.on("RailItem", action);
    }
    static friend(person) {
      return PlaceMark.on("Friend", person);
    }
    $badge(badge) {
      {
        let value1, value;
        if (len(this.badges) < PlaceMark.BADGES && (value1 = badge.$into_answer(), value1 != null) && (value = value1, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(PlaceMark.TOOLTIP_LINES)), words2 = clip(lines2.join(`
`), PlaceMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words2) ? words2 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $name(name) {
      let name3 = clip(name.trim(), PlaceMark.NAME_CHARS);
      return this.name = !is_empty(name3) ? name3 : void 0, this;
    }
    $icon(icon) {
      let icon4 = icon.trim();
      if (starts_with(icon4, "https://") && len(icon4) <= 512 || is_icon(icon4))
        this.icon = icon4;
      return this;
    }
    $unread(unread) {
      return this.unread = unread, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $changes_the_list() {
      return this.hidden || this.name != null || this.icon != null || this.unread != null || this.colour != null || this.order != null;
    }
    $is_empty() {
      return is_empty(this.badges) && this.tooltip == null && !this.$changes_the_list();
    }
    $request() {
      return Request.new_("ui.mark_place", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/platform-indicators/main.js
  var FRESH_MS = 120000, RETRY_MS = 5000, KEPT = 2000;
  function read(entry) {
    try {
      let id = person_id(requireValue(as_str(entry?.id))), seen = Object.create(null);
      for (let item1 of items(Platform.ALL)) {
        let platform = item1;
        {
          let status = as_str(entry?.platforms?.[Platform.prototype.$key.call(platform)]);
          if (status != null)
            insert(seen, platform, Status.parse(status));
        }
      }
      return [id, seen];
    } catch (error) {
      return propagate(error);
    }
  }

  class Rules {
    desktop = !1;
    mobile = !1;
    web = !1;
    console = !1;
    by_status = !1;
    dnd_colour = void 0;
    style = "Both";
    look = new BadgeLook;
    $wants(platform) {
      let value3 = platform;
      if (value3 === "Desktop")
        return this.desktop;
      else if (value3 === "Mobile")
        return this.mobile;
      else if (value3 === "Web")
        return this.web;
      else if (value3 === "Console")
        return this.console;
    }
    $tone(status) {
      if (this.by_status)
        return Status.prototype.$tone.call(status);
      else
        return "accent";
    }
    $colour(status) {
      return filter(this.dnd_colour, (arg4) => this.by_status && equal(status, "Dnd"));
    }
    $shown(seen) {
      return collect(map(filter(iter(seen), (arg6) => {
        let platform = arg6[0];
        return this.$wants(platform);
      }), (arg5) => {
        let p = arg5[0], s = arg5[1];
        return [p, s];
      }));
    }
    $author_badges(seen) {
      return collect(map(iter(this.$shown(seen)).take(AuthorBadge.MAX), (arg7) => {
        let platform = arg7[0], status = arg7[1], tip = `${Platform.prototype.$long.call(platform)} (${Status.prototype.$word.call(status)})`, tone = this.$tone(status), icon = filter(Platform.prototype.$icon.call(platform), (arg8) => !equal(this.style, "Words")), words9;
        if (icon != null && equal(this.style, "Icons"))
          words9 = "";
        else
          words9 = Platform.prototype.$word.call(platform);
        let badge = AuthorBadge.new_(words9, tone).$tip(tip).$look(this.look);
        {
          let value10, colour;
          if ((value10 = this.$colour(status), value10 != null) && (colour = value10, !0))
            badge = badge.$colour(colour);
        }
        {
          let value11 = icon;
          if (value11 != null) {
            let icon12 = value11;
            return badge.$icon(icon12);
          } else if (value11 == null)
            return badge;
        }
      }));
    }
    $member_mark(seen) {
      try {
        let shown = this.$shown(seen), best = requireValue(map(iter(shown), (arg13) => arg13[1]).max()), tone = this.$tone(best), value18 = (() => {
          let value14, platform;
          if ((value14 = shown, value14.length === 1) && (platform = value14[0][0], !0)) {
            let icon = filter(Platform.prototype.$icon.call(platform), (arg15) => !equal(this.style, "Words")), words16;
            if (icon != null && equal(this.style, "Icons"))
              words16 = "";
            else
              words16 = Platform.prototype.$word.call(platform);
            return [words16, icon];
          } else
            return [
              collect(map(iter(shown), (arg17) => {
                let platform = arg17[0];
                return Platform.prototype.$short.call(platform);
              })).join(" "),
              void 0
            ];
        })(), text = value18[0], icon = value18[1], badge = MemberBadge.new_(text, tone).$look(this.look);
        {
          let value19, colour;
          if ((value19 = this.$colour(best), value19 != null) && (colour = value19, !0))
            badge = badge.$colour(colour);
        }
        return (() => {
          let value20 = icon;
          if (value20 != null) {
            let icon21 = value20;
            return badge.$icon(icon21);
          } else if (value20 == null)
            return badge;
        })();
      } catch (error) {
        return propagate(error);
      }
    }
    $member_badge(seen) {
      try {
        return requireValue(this.$member_mark(seen)).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $tooltip(seen) {
      return collect(map(iter(this.$shown(seen)), (arg22) => {
        let platform = arg22[0], status = arg22[1];
        return `${Platform.prototype.$long.call(platform)} (${Status.prototype.$word.call(status)})`;
      })).join(`
`);
    }
  }

  class Indicators {
    host = new Host;
    seen = Object.create(null);
    asked = Object.create(null);
    friends = [];
    started = !1;
    $rules() {
      return Object.assign(new Rules, {
        desktop: this.host.boolean("show_desktop"),
        mobile: this.host.boolean("show_mobile"),
        web: this.host.boolean("show_web"),
        console: this.host.boolean("show_console"),
        by_status: this.host.boolean("by_status"),
        dnd_colour: !this.host.boolean("dnd_follow_theme") ? (() => hex_colour(this.host.string("dnd_colour")))() : void 0,
        style: (() => {
          let value23 = as_str(this.host.string("style"));
          if (value23 === "words")
            return "Words";
          else if (value23 === "icons")
            return "Icons";
          else
            return "Both";
        })(),
        look: BadgeLook.parse(this.host.string("look")) ?? "Tint"
      });
    }
    $ask(people, tag) {
      let now = now_ms(), wanted = collect(map(filter(iter(people), (id) => is_none_or(get(this.asked, id), (at) => saturating_sub(now, at) >= RETRY_MS)), as_str).take(200));
      if (is_empty(wanted))
        return;
      for (let item24 of items(wanted)) {
        let id = item24;
        insert(this.asked, id, now);
      }
      if (len(this.asked) > KEPT * 2)
        this.asked = clear(this.asked);
      {
        let answer = this.host.ask("people.platforms", { people: wanted }, tag);
        if (answer != null)
          this.$arrived(answer);
      }
    }
    $arrived(answer) {
      let value26 = answer;
      if (!(has(value26, "ok") && Array.isArray(value26.ok)))
        return !1;
      let list = value26.ok, now = now_ms(), changed = !1;
      for (let item27 of items(list)) {
        let value28 = read(item27);
        if (value28 == null)
          continue;
        let id = value28[0], seen = value28[1];
        if (len(this.seen) >= KEPT)
          this.seen = clear(this.seen);
        changed |= is_none_or(insert(this.seen, id, [now, clone(seen)]), (arg29) => {
          let before = arg29[1];
          return !equal(before, seen);
        });
      }
      return changed;
    }
    $lookup(id) {
      let now = now_ms();
      if (is_none_or(get(this.seen, id), (arg30) => {
        let at = arg30[0];
        return saturating_sub(now, at) >= FRESH_MS;
      }))
        this.$ask([id], "platforms");
      return map(get(this.seen, id), (arg31) => {
        let seen = arg31[1];
        return clone(seen);
      });
    }
    $mark_friends() {
      let rules = this.$rules(), on = this.host.boolean("friends");
      for (let item32 of items(clone(this.friends))) {
        let id = item32, seen = map(get(this.seen, id), (arg33) => {
          let seen = arg33[1];
          return clone(seen);
        }) ?? "";
        {
          let value34 = filter(rules.$member_mark(seen), (arg35) => on);
          if (value34 != null) {
            let badge = value34;
            PlaceMark.friend(id).$badge(badge).$tooltip(rules.$tooltip(seen)).$send();
          } else if (value34 == null)
            clear2("Friend", id).$done();
        }
      }
    }
    $load_friends() {
      if (this.host.boolean("friends"))
        this.host.ask("people.friends", {}, "friends");
      else
        this.$mark_friends();
    }
    $redraw() {
      redecorate(), redecorate_members();
    }
    $member(request) {
      try {
        if (!this.host.boolean("list") || request.bot && !this.host.boolean("show_bots"))
          return;
        let id = person_id(request.member), seen = requireValue(this.$lookup(id));
        return this.$rules().$member_badge(seen);
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(request) {
      try {
        if (!this.host.boolean("messages"))
          return;
        let id = person_id(request.author), seen = requireValue(this.$lookup(id));
        return Decoration.author(this.$rules().$author_badges(seen)).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), this.host.read_all(), !this.started)
        this.started = !0, this.$load_friends();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), changed = answers.touched();
      for (let item36 of items(answers.replies)) {
        let tag = item36[0], answer = item36[1];
        if (as_str(tag) === "friends") {
          let value38, list;
          if ((value38 = answer, has(value38, "ok") && Array.isArray(value38.ok)) && (list = value38.ok, !0)) {
            let ids = collect(map(iter(list).filter_map((friend) => as_str(friend?.id)), (id) => person_id(id)).take(200));
            this.friends = unique(clone(iter(ids))), this.$ask(ids, "platforms"), changed = !0;
          }
        } else
          changed |= this.$arrived(answer);
      }
      if (iter(answers.settings).any((key) => equal(key, "friends")))
        this.$load_friends();
      if (changed)
        this.$mark_friends(), this.$redraw();
    }
    $event(_ctx, event) {
      {
        let value39, person;
        if (equal(to_string(event.kind), "presence") && (value39 = as_str(event.payload?.person), value39 != null) && (person = value39, !0)) {
          let person40 = person_id(person);
          if (contains_key(this.seen, person40) || contains(this.friends, person40))
            remove(this.asked, person40), this.$ask([person40], "platforms");
        }
      }
      return;
    }
  }

  class Platform {
    static ALL = ["Desktop", "Mobile", "Web", "Console"];
    $key() {
      let value41 = this;
      if (value41 === "Desktop")
        return "desktop";
      else if (value41 === "Mobile")
        return "mobile";
      else if (value41 === "Web")
        return "web";
      else if (value41 === "Console")
        return "embedded";
    }
    $word() {
      let value42 = this;
      if (value42 === "Desktop")
        return "Desktop";
      else if (value42 === "Mobile")
        return "Mobile";
      else if (value42 === "Web")
        return "Web";
      else if (value42 === "Console")
        return "Console";
    }
    $short() {
      let value43 = this;
      if (value43 === "Desktop")
        return "PC";
      else if (value43 === "Mobile")
        return "Mob";
      else if (value43 === "Web")
        return "Web";
      else if (value43 === "Console")
        return "Con";
    }
    $long() {
      let value44 = this;
      if (value44 === "Console")
        return "Embedded (Console or Game)";
      else {
        let other = value44;
        return Platform.prototype.$word.call(other);
      }
    }
    $icon() {
      let value45 = this;
      if (value45 === "Web")
        return "globe";
      else if (value45 === "Console")
        return "gamepad";
      else
        return;
    }
    $setting() {
      let value46 = this;
      if (value46 === "Desktop")
        return "show_desktop";
      else if (value46 === "Mobile")
        return "show_mobile";
      else if (value46 === "Web")
        return "show_web";
      else if (value46 === "Console")
        return "show_console";
    }
  }

  class Status {
    static parse(word) {
      let value47 = word;
      if (value47 === "idle")
        return "Idle";
      else if (value47 === "dnd")
        return "Dnd";
      else
        return "Online";
    }
    $word() {
      let value48 = this;
      if (value48 === "Online")
        return "online";
      else if (value48 === "Idle")
        return "idle";
      else if (value48 === "Dnd")
        return "do not disturb";
    }
    $tone() {
      let value49 = this;
      if (value49 === "Online")
        return "success";
      else if (value49 === "Idle")
        return "warning";
      else if (value49 === "Dnd")
        return "accent";
    }
  }
  var plugin = new Indicators;
  register({
    member_decorate(request) {
      return plugin.$member(hydrate(new MemberRequest, request));
    },
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
