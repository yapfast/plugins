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

  // packages/member-count/main.js
  var exports_main = {};
  __export(exports_main, {
    MemberCount: () => MemberCount,
    ONLINE: () => ONLINE,
    PER_TICK: () => PER_TICK,
    PUMP: () => PUMP,
    REFRESH: () => REFRESH,
    SECTIONS: () => SECTIONS,
    TICK_MS: () => TICK_MS,
    VOICE: () => VOICE,
    counts: () => counts,
    number: () => number
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/member-count/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.member-count",
    name: "Member Count",
    version: "1.0.1",
    description: "Shows how many members a server has, how many are online and how many are in voice: on the server's tooltip, as a count on its tile if you like, and in a dialog from the server menu (Member count). The online count is the open server's member list; Yapfast does not send a member list's header to plugins. A port of Vencord's MemberCount (Equicord's is the same).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/member-count",
    source: "https://github.com/yapfast/plugins/tree/main/packages/member-count",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu",
        "event:room_selected",
        "event:presence",
        "event:voice_join",
        "event:voice_leave"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "people.read",
        "voice.read"
      ]
    },
    menus: [
      {
        target: "server",
        icon: "users",
        label: "Member count",
        action: "count",
        when: {
          setting: {
            setting: "menu_row",
            is: !0
          }
        }
      },
      {
        target: "server_header",
        icon: "users",
        label: "Member count",
        action: "count",
        when: {
          setting: {
            setting: "menu_row",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "tooltip",
        type: "bool",
        label: "Show member count on the server tooltip",
        default: !0,
        description: "Adds the counts under the server name when the pointer rests on its tile."
      },
      {
        key: "menu_row",
        type: "bool",
        label: "Show Member count in the server menu",
        default: !0,
        description: "A row in the server tile menu and the server header menu that opens the counts as a dialog. This is where the original draws them in the member list."
      },
      {
        key: "rail_badge",
        type: "select",
        label: "Count on the server tile",
        description: "A small number on each server tile in the server list.",
        default: "off",
        options: [
          {
            value: "off",
            label: "Nothing"
          },
          {
            value: "total",
            label: "Total members"
          },
          {
            value: "online",
            label: "Members online"
          },
          {
            value: "voice",
            label: "People in voice"
          }
        ]
      },
      {
        key: "show_online",
        type: "bool",
        label: "Show members online",
        default: !0
      },
      {
        key: "show_total",
        type: "bool",
        label: "Show total members",
        default: !0
      },
      {
        key: "voice_activity",
        type: "bool",
        label: "Show voice activity with member count",
        default: !0,
        description: "People in the server's voice channels you can see, in the dialog. The original leaves it off the tooltip."
      },
      {
        key: "tooltip_voice",
        type: "bool",
        label: "Also put voice activity on the tooltip",
        default: !1
      },
      {
        key: "count_idle",
        type: "bool",
        label: "Count idle members as online",
        default: !0,
        description: "Discord counts everyone who is not offline."
      },
      {
        key: "count_dnd",
        type: "bool",
        label: "Count Do Not Disturb members as online",
        default: !0
      },
      {
        key: "number_style",
        type: "select",
        label: "Numbers look like",
        default: "full",
        options: [
          {
            value: "full",
            label: "12,345"
          },
          {
            value: "compact",
            label: "12.3K"
          }
        ]
      },
      {
        key: "refresh_seconds",
        type: "slider",
        label: "Read the counts again every",
        description: "Seconds. Voice activity and the open server's online count; the total is read once per server, and again by this.",
        default: 60,
        min: 15,
        max: 600,
        step: 15
      }
    ],
    limits: {
      memory_pages: 96
    }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var push_back = append;
  var pop_front = (x) => x.shift();
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var from = to_owned;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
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

  // kit/text.js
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
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function clear_list(spot) {
    return Request.new_("ui.clear_places", { place: enumName(spot) });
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

  // packages/member-count/main.js
  var REFRESH = "refresh", PUMP = "pump", ONLINE = "online", VOICE = "voice", PER_TICK = 5, TICK_MS = 400, SECTIONS = [
    ["Where it shows", ["tooltip", "menu_row", "rail_badge"]],
    [
      "What it counts",
      ["show_online", "show_total", "voice_activity", "tooltip_voice", "count_idle", "count_dnd"]
    ],
    ["Numbers", ["number_style", "refresh_seconds"]]
  ];
  function number(n, style) {
    if (equal(style, "compact") && n >= 1000) {
      let value1 = (() => {
        if (n >= 1e9)
          return [n / 1e9, "B"];
        else if (n >= 1e6)
          return [n / 1e6, "M"];
        else
          return [n / 1000, "K"];
      })(), value = value1[0], unit = value1[1], text2;
      if (value < 10)
        text2 = `${format(value, ".1")}`;
      else
        text2 = `${format(value, ".0")}`;
      return `${strip_suffix(text2, ".0") ?? text2}${unit}`;
    }
    let digits = to_string(n), out = "";
    for (let item3 of items(chars(digits).enumerate())) {
      let i = item3[0], c = item3[1];
      if (i > 0 && equal((len(digits) - i) % 3, 0))
        out = append(out, ",");
      out = append(out, c);
    }
    return out;
  }
  function counts(presence, idle, dnd) {
    let value4 = presence;
    if (value4 === "online")
      return !0;
    else if (value4 === "idle")
      return idle;
    else if (value4 === "dnd")
      return dnd;
    else
      return !1;
  }

  class MemberCount {
    host = new Host;
    started = !1;
    servers = [];
    asked_servers = !1;
    totals = Object.create(null);
    online = Object.create(null);
    voice = Object.create(null);
    queue = [];
    asked = [];
    pumping = !1;
    shown = void 0;
    marks = Object.create(null);
    $style() {
      return this.host.string("number_style");
    }
    $fmt(n) {
      return number(n, this.$style());
    }
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.$read_servers(), this.$read_online(), this.$read_voice(), timers_after(Number(this.$refresh()) * 1000, REFRESH);
    }
    $refresh() {
      return integer(clamp(this.host.integer("refresh_seconds"), 15, 600));
    }
    $wants_totals() {
      return this.host.boolean("tooltip") && this.host.boolean("show_total") || equal(this.host.string("rail_badge"), "total");
    }
    $read_servers() {
      if (this.asked_servers)
        return;
      this.asked_servers = !0;
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null)
          this.$reply("servers", answer);
      }
    }
    $read_details(id) {
      let tag = `about:${id}`;
      {
        let answer = this.host.ask("servers.details", { server: id }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $read_online() {
      let answer = this.host.ask("people.members", {}, ONLINE);
      if (answer != null)
        this.$reply(ONLINE, answer);
    }
    $read_voice() {
      let answer = this.host.ask("rooms.list", {}, VOICE);
      if (answer != null)
        this.$reply(VOICE, answer);
    }
    $pump_on() {
      if (!this.pumping && !is_empty(this.queue))
        this.pumping = !0, timers_after(0, PUMP);
    }
    $queue_totals() {
      if (!this.$wants_totals())
        return;
      let ids = collect(map(iter(this.servers), (arg9) => {
        let id = arg9[0];
        return clone(id);
      }));
      for (let item10 of items(ids)) {
        let id = item10;
        if (!contains_key(this.totals, id) && insert(this.asked, clone(id)))
          push_back(this.queue, id);
      }
      this.$pump_on();
    }
    $reply(tag, answer) {
      try {
        let value11 = answer;
        if (!has(value11, "ok"))
          return;
        let value = value11.ok;
        {
          let value12 = tag;
          if (value12 === "servers") {
            let value13, list;
            if ((value13 = value, Array.isArray(value13)) && (list = value13, !0))
              this.servers = collect(iter(list).filter_map((one) => {
                try {
                  return [requireValue(and_then(as_str(one?.id), discord_id)), as_str(one?.name) ?? ""];
                } catch (error) {
                  return propagate(error);
                }
              })), this.$queue_totals(), this.$draw();
          } else if (value12 === ONLINE) {
            let value14, list;
            if ((value14 = value, Array.isArray(value14)) && (list = value14, !0)) {
              let value15 = [this.host.boolean("count_idle"), this.host.boolean("count_dnd")], idle = value15[0], dnd = value15[1], server = void 0, count = 0;
              for (let item16 of items(list)) {
                let one = item16;
                {
                  let id = and_then(as_str(one?.server), discord_id);
                  if (id != null)
                    server = id;
                }
                if (counts(as_str(one?.presence) ?? "offline", idle, dnd))
                  count += 1;
              }
              {
                let server19 = server;
                if (server19 != null)
                  insert(this.online, server19, count), this.$draw();
              }
            }
          } else if (value12 === VOICE) {
            let value20, list;
            if ((value20 = value, Array.isArray(value20)) && (list = value20, !0)) {
              let now = Object.create(null);
              for (let item21 of items(list)) {
                let room = item21;
                {
                  let value22, server;
                  if ((value22 = and_then(as_str(room?.server), discord_id), value22 != null) && (server = value22, !0)) {
                    let here = integer(map_or(as_array(room?.voice), 0, len));
                    increment(now, server, here);
                  }
                }
              }
              this.voice = now, this.$draw();
            }
          } else {
            let id = strip_prefix(tag, "about:");
            if (id != null) {
              let count = as_u64(value?.member_count);
              if (count != null)
                insert(this.totals, id, count), this.$draw();
            }
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $lines(id, dialog) {
      let out = [];
      if (this.host.boolean("show_online")) {
        let online = map_or_else(get(this.online, id), () => "?", (n) => this.$fmt(n));
        out = append(out, (() => {
          if (dialog)
            return `${online} online in this channel`;
          else
            return `${online} online`;
        })());
      }
      {
        let value25, total;
        if (this.host.boolean("show_total") && (value25 = get(this.totals, id), value25 != null) && (total = value25, !0))
          out = append(out, (() => {
            if (dialog)
              return `${this.$fmt(total)} total server members`;
            else
              return `${this.$fmt(total)} members`;
          })());
      }
      let in_voice = get(this.voice, id) ?? 0, wants_voice26;
      if (dialog)
        wants_voice26 = this.host.boolean("voice_activity");
      else
        wants_voice26 = this.host.boolean("tooltip_voice");
      if (wants_voice26 && in_voice > 0)
        out = append(out, (() => {
          if (dialog)
            return `${this.$fmt(in_voice)} members in voice`;
          else
            return `${this.$fmt(in_voice)} in voice`;
        })());
      return out;
    }
    $mark_of(id) {
      let mark = PlaceMark.server(id);
      if (this.host.boolean("tooltip"))
        mark = mark.$tooltip(this.$lines(id, !1).join(`
`));
      let badge27;
      {
        let value28 = as_str(this.host.string("rail_badge"));
        if (value28 === "total")
          badge27 = map(get(this.totals, id), (n) => [n, "normal"]);
        else if (value28 === "online")
          badge27 = map(get(this.online, id), (n) => [n, "success"]);
        else if (value28 === "voice")
          badge27 = map(filter(get(this.voice, id), (n) => n > 0), (n) => [n, "accent"]);
        else
          badge27 = void 0;
      }
      {
        let value29, n, tone;
        if ((value29 = badge27, value29 != null) && (n = value29[0], !0) && (tone = value29[1], !0))
          mark = mark.$badge(MemberBadge.new_(this.$fmt(n), tone));
      }
      return mark;
    }
    $draw() {
      let ids = collect(map(iter(this.servers), (arg30) => {
        let id = arg30[0];
        return clone(id);
      }));
      for (let item31 of items(ids)) {
        let id = item31, mark = this.$mark_of(id);
        if (is_empty(mark)) {
          if (remove(this.marks, id) != null)
            clear2("Server", id).$call();
          continue;
        }
        let payload = clone(mark.$request().payload);
        if (!equal(get(this.marks, id), payload))
          mark.$send(), insert(this.marks, id, payload);
      }
      this.$draw_dialog();
    }
    $name_of(id) {
      return map_or_else(find(iter(this.servers), (arg33) => {
        let one = arg33[0];
        return equal(one, id);
      }), () => "This server", (arg32) => {
        let name = arg32[1];
        return clone(name);
      });
    }
    $draw_dialog() {
      let value34 = this.shown;
      if (value34 == null)
        return;
      let id = value34, online = map_or_else(get(this.online, id), () => "?", (n) => this.$fmt(n)), rows = [row([title("Member count")]), row([muted(this.$name_of(id))])], line = (rows35, icon, number36, tone, words) => {
        let rest = (strip_prefix(words, as_str(number36)) ?? words).trim();
        rows35 = append(rows35, row([
          glyph(icon, tone),
          toned(text(`**${number36}**`), tone),
          muted(rest)
        ]));
      };
      if (this.host.boolean("show_online"))
        line(rows, "users", clone(online), "success", `${online} online in this channel`);
      if (this.host.boolean("show_total")) {
        let value37 = get(this.totals, id);
        if (value37 != null) {
          let total = value37;
          line(rows, "users", this.$fmt(total), "muted", `${this.$fmt(total)} total server members`);
        } else if (value37 == null)
          rows = append(rows, row([spinner("Reading the member count")]));
      }
      let in_voice = get(this.voice, id) ?? 0;
      if (this.host.boolean("voice_activity") && in_voice > 0)
        line(rows, "headphones", this.$fmt(in_voice), "muted", `${this.$fmt(in_voice)} members in voice`);
      if (get(this.online, id) == null && this.host.boolean("show_online"))
        rows = append(rows, row([
          muted("Open this server to count who is online: Yapfast reads that from its member list.")
        ]));
      dialog(tree(rows));
    }
    $open(target) {
      let id = discord_id(target) ?? target;
      if (this.shown = clone(id), this.$read_servers(), this.$read_voice(), !contains_key(this.totals, id))
        this.$read_details(id);
      this.$draw_dialog();
    }
    $pump() {
      for (let item38 of items(range(0, PER_TICK))) {
        let value39 = pop_front(this.queue);
        if (value39 == null)
          break;
        let id = value39;
        this.$read_details(id);
      }
      if (is_empty(this.queue))
        this.pumping = !1;
      else
        timers_after(TICK_MS, PUMP);
    }
    $settings_changed() {
      this.$queue_totals(), this.marks = clear(this.marks), clear_list("Server").$call(), this.$read_online(), this.$draw();
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      for (let item40 of items(answers.replies)) {
        let tag = item40[0], answer = item40[1];
        this.$reply(tag, answer);
      }
      if (answers.touched())
        this.$settings_changed();
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value41 = as_str(event.kind);
        if (value41 === "room_selected")
          this.$read_online(), timers_after(2000, ONLINE);
        else if (value41 === "presence")
          timers_after(3000, ONLINE);
        else if (value41 === "voice_join" || value41 === "voice_leave")
          timers_after(1000, VOICE);
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value42 = input;
        if (value42?.kind === "menu" && (() => {
          let { action, target } = value42;
          return equal(action, "count");
        })()) {
          let { action, target } = value42;
          this.$open(target);
        } else if (value42?.kind === "dismissed" && (() => {
          let slot = value42.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value42.slot;
          this.shown = void 0;
        } else if (value42?.kind === "widget" && (() => {
          let { slot, id } = value42;
          return equal(slot, "settings.page") && equal(id, "#opened");
        })()) {
          let { slot, id } = value42;
          show("Yapfast shows these counts on a server's tile and in its menu: it has no member list header for a plugin to draw in.", SECTIONS);
        }
      }
    }
    $timer(_ctx, tag) {
      {
        let value43 = tag;
        if (value43 === REFRESH) {
          this.$read_online(), this.$read_voice();
          for (let item44 of items(clone(this.servers))) {
            let id = item44[0];
            remove(this.totals, id), remove(this.asked, id);
          }
          this.$queue_totals(), timers_after(Number(this.$refresh()) * 1000, REFRESH);
        } else if (value43 === PUMP)
          this.$pump();
        else if (value43 === ONLINE)
          this.$read_online();
        else if (value43 === VOICE)
          this.$read_voice();
      }
      return;
    }
  }
  var plugin = new MemberCount;
  register({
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
