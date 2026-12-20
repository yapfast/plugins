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

  // packages/call-timer/main.js
  var exports_main = {};
  __export(exports_main, {
    MOST_PER_TICK: () => MOST_PER_TICK,
    MOST_TRACKED: () => MOST_TRACKED,
    Seen: () => Seen,
    Timer: () => Timer,
    format: () => format2
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/call-timer/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.call-timer",
    name: "Call Timer",
    version: "1.1.1",
    description: "Shows how long each person has been in a voice channel as a badge on their own row under the channel in the sidebar, in every voice channel of your servers. Yapfast's own voice panel already shows how long you have been in the call. A port of BetterDiscord's AllCallTimeCounter and CallTimeCounter and of Vencord's and Equicord's CallTimer.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/call-timer",
    source: "https://github.com/yapfast/plugins/tree/main/packages/call-timer",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "event:voice_join",
        "event:voice_leave"
      ]
    },
    permissions: {
      capabilities: [
        "voice.read",
        "servers.read",
        "channels.decorate"
      ]
    },
    settings: [
      {
        key: "format",
        type: "select",
        label: "Format",
        description: "How a time is written.",
        default: "stopwatch",
        options: [
          {
            value: "stopwatch",
            label: "30:23:00:42"
          },
          {
            value: "human",
            label: "30d 23h 0m 42s"
          }
        ]
      },
      {
        key: "show_seconds",
        type: "bool",
        label: "Show seconds",
        description: "Off (as the original) writes the time to the minute and updates the badges every few seconds.",
        default: !1
      },
      {
        key: "show_without_hover",
        type: "bool",
        label: "Always show the time",
        description: "Off shows a clock on each name's row and the time when you point at it.",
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
  var is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has;
  var keys = (x) => iter(Object.keys(x)), values = (x) => iter(Object.values(x));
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var call_send = call;
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }), timers_cancel = (tag) => call("timers.cancel", { tag });
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function rotate_left(x, n) {
    if (typeof x === "number")
      return (x << n | x >>> 32 - n) >>> 0;
    x.push(...x.splice(0, n));
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var values_mut = values;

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

  class Clock {
    at = 0;
    $read() {
      return this.at = now_ms() || this.at, this.at;
    }
    $see(at) {
      this.at = Math.max(this.at, at);
    }
    $last() {
      return this.at || this.$read();
    }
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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

  // kit/rows.js
  class Button {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.label))
        delete result.label;
      return result;
    }
    id = "";
    icon = "";
    label = "";
  }

  class RowMark {
    toJSON() {
      let result = { ...this };
      if (this.person == null)
        delete result.person;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (is_empty(this.buttons))
        delete result.buttons;
      if (this.order == null)
        delete result.order;
      if (this.name == null)
        delete result.name;
      if (this.line == null)
        delete result.line;
      if (this.colour == null)
        delete result.colour;
      if (!this.muted)
        delete result.muted;
      if (this.section == null)
        delete result.section;
      if (this.section_colour == null)
        delete result.section_colour;
      return result;
    }
    room = "";
    person = void 0;
    badges = [];
    tooltip = void 0;
    hidden = !1;
    buttons = [];
    order = void 0;
    name = void 0;
    line = void 0;
    colour = void 0;
    muted = !1;
    section = void 0;
    section_colour = void 0;
    static BADGES = 3;
    static BUTTONS = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static LINE_CHARS = 128;
    static SECTION_CHARS = 32;
    static room(room) {
      return Object.assign(new RowMark, { room: room.trim() });
    }
    static person(room, person) {
      return Object.assign(new RowMark, { room: room.trim(), person: person.trim() });
    }
    $badge(badge) {
      {
        let value3, value;
        if (len(this.badges) < RowMark.BADGES && (value3 = badge.$into_answer(), value3 != null) && (value = value3, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(RowMark.TOOLTIP_LINES)), words4 = clip(lines2.join(`
`), RowMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words4) ? words4 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $button(id, icon, label) {
      let id5 = id.trim();
      if (!is_empty(id5) && len(this.buttons) < RowMark.BUTTONS)
        this.buttons = append(this.buttons, Object.assign(new Button, { id: id5, icon: icon.trim(), label: clip(label.trim(), 60) }));
      return this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $name(name) {
      let name6 = clip(name.trim(), RowMark.NAME_CHARS);
      return this.name = !is_empty(name6) ? name6 : void 0, this;
    }
    $line(line) {
      let line7 = clip((lines(line).next() ?? "").trim(), RowMark.LINE_CHARS);
      return this.line = !is_empty(line7) ? line7 : void 0, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $muted(muted) {
      return this.muted = muted, this;
    }
    $section(section) {
      let section8 = clip((lines(section).next() ?? "").trim(), RowMark.SECTION_CHARS);
      return this.section = !is_empty(section8) ? section8 : void 0, this;
    }
    $section_colour(colour) {
      return this.section_colour = own_colour(colour), this;
    }
    $request() {
      return Request.new_("ui.mark_row", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/call-timer/main.js
  var MOST_PER_TICK = 500, MOST_TRACKED = 3500;
  function format2(ms, style, seconds) {
    let value1 = [Math.trunc(ms / 86400000), Math.trunc(ms % 86400000 / 3600000)], d = value1[0], h2 = value1[1], value3 = [Math.trunc(ms % 3600000 / 60000), Math.trunc(ms % 60000 / 1000)], m = value3[0], s = value3[1], human = equal(style, "human"), number = (n) => {
      if (human)
        return to_string(n);
      else
        return `${format(n, "02")}`;
    }, unit = (u) => {
      if (human)
        return u;
      else
        return "";
    }, delim4;
    if (human)
      delim4 = " ";
    else
      delim4 = ":";
    let res = "";
    if (d > 0)
      res += `${d}${unit("d")}${delim4}`;
    if (h2 > 0 || !is_empty(res) || !seconds)
      res += `${number(h2)}${unit("h")}${delim4}`;
    if (m > 0 || !is_empty(res) || !human || !seconds)
      res += `${number(m)}${unit("m")}`;
    if (seconds && (m > 0 || !is_empty(res) || !human))
      res += delim4;
    if (seconds)
      res += `${number(s)}${unit("s")}`;
    return res;
  }

  class Seen {
    since = 0;
    key = "";
  }

  class Timer {
    host = new Host;
    clock = new Clock;
    seen = Object.create(null);
    ticking = !1;
    cursor = 0;
    gone = [];
    $interval() {
      if (this.host.boolean("show_seconds"))
        return 1000;
      else
        return 5000;
    }
    $arm() {
      if (!is_empty(this.seen))
        timers_cancel("tick"), timers_every(this.$interval(), "tick"), this.ticking = !0;
      else if (this.ticking)
        timers_cancel("tick"), this.ticking = !1;
    }
    $badge(since, now) {
      let time = format2(saturating_sub(now, since), this.host.string("format"), this.host.boolean("show_seconds"));
      if (this.host.boolean("show_without_hover"))
        return [MemberBadge.new_(time, "muted").$look("Plain"), time];
      else
        return [MemberBadge.new_("", "muted").$icon("clock").$tooltip(time), `clock:${time}`];
    }
    $mark(room, person, now) {
      let value5 = get(this.seen, [room, person]);
      if (value5 == null)
        return !1;
      let seen = value5, value6 = this.$badge(seen.since, now), badge = value6[0], key = value6[1];
      if (equal(seen.key, key))
        return !1;
      RowMark.person(room, person).$badge(badge).$send();
      {
        let seen8 = get_mut(this.seen, [room, person]);
        if (seen8 != null)
          seen8.key = key;
      }
      return !0;
    }
    $came(room, person, at) {
      if (is_empty(person) || is_none_or(room_parts(room), (arg9) => {
        let server = arg9[0];
        return equal(server, "@me");
      }))
        return;
      let key = [room, person];
      if (!contains_key(this.seen, key)) {
        if (len(this.seen) >= MOST_TRACKED)
          return;
        insert(this.seen, key, Object.assign(new Seen, { since: at, key: "" }));
      }
      if (!this.ticking)
        this.$arm();
    }
    $went(room, person) {
      if (remove(this.seen, [room, person]) != null) {
        if (this.gone = append(this.gone, [room, person]), is_empty(this.seen))
          this.$arm();
      }
    }
    $tick(now) {
      let sent = 0;
      while (sent < MOST_PER_TICK) {
        let value10 = this.gone.pop();
        if (value10 == null)
          break;
        let room = value10[0], person = value10[1];
        if (!contains_key(this.seen, [clone(room), clone(person)]))
          RowMark.person(room, person).$send(), sent += 1;
      }
      let keys2 = collect(clone(map(keys(this.seen), (k) => k.split(","))));
      if (keys2.sort(), is_empty(keys2))
        return;
      let start = this.cursor % len(keys2);
      rotate_left(keys2, start);
      let at = 0;
      for (let item11 of items(keys2)) {
        let room = item11[0], person = item11[1];
        if (sent >= MOST_PER_TICK)
          break;
        if (at += 1, this.$mark(room, person, now))
          sent += 1;
      }
      this.cursor = (() => {
        if (sent >= MOST_PER_TICK)
          return start + at;
        else
          return 0;
      })();
    }
    $rooms(list) {
      let now = this.clock.$read();
      for (let item12 of items(list)) {
        let room = item12, id = as_str(room?.id) ?? "";
        for (let item13 of items(iter(as_array(room?.voice)))) {
          let person = item13;
          if (as_bool(person?.own) ?? !1)
            continue;
          {
            let who = as_str(person?.id);
            if (who != null)
              this.$came(id, who, now);
          }
        }
      }
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Format", [form(["format", "show_seconds"])]);
      rows = extended(rows, group("Everyone in a voice channel", [form(["show_without_hover"])])), set_slot("settings.page", tree(rows));
    }
    $reply(tag, answer) {
      let value15, list;
      if ((value15 = [tag, answer], value15[0] === "rooms" && has(value15[1], "ok") && Array.isArray(value15[1].ok)) && (list = value15[1].ok, !0)) {
        this.$rooms(list);
        let now = this.clock.$read();
        this.$tick(now);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let answer = this.host.ask("rooms.list", {}, "rooms");
        if (answer != null)
          this.$reply("rooms", answer);
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item17 of items(answers.replies)) {
        let tag = item17[0], answer = item17[1];
        this.$reply(tag, answer);
      }
      if (touched) {
        for (let item18 of items(values_mut(this.seen))) {
          let seen = item18;
          seen.key = clear(seen.key);
        }
        this.$arm();
        let now = this.clock.$read();
        this.$tick(now);
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "tick")) {
        let now = this.clock.$read();
        this.$tick(now);
      }
      return;
    }
    $event(_ctx, event) {
      let at = event.at;
      this.clock.$see(at);
      let payload = event.payload, person = as_str(payload?.person) ?? "", room = as_str(payload?.room) ?? "";
      if (event.own)
        return;
      {
        let value19 = as_str(to_string(event.kind));
        if (value19 === "voice_join")
          this.$came(room, person, at);
        else if (value19 === "voice_leave")
          this.$went(room, person);
        else
          return;
      }
      this.$tick(at);
      return;
    }
    $input(_ctx, input) {
      let value20, slot, id;
      if ((value20 = input, value20?.kind === "widget") && (slot = value20.slot, !0) && (id = value20.id, !0) && equal(slot, "settings.page") && equal(id, "#opened"))
        this.$page();
    }
  }
  var plugin = new Timer;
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
