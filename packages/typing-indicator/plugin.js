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

  // packages/typing-indicator/main.js
  var exports_main = {};
  __export(exports_main, {
    MUTED_FOR_MS: () => MUTED_FOR_MS,
    SWEEP: () => SWEEP,
    TypingIndicator: () => TypingIndicator,
    Typist: () => Typist,
    bare: () => bare,
    sentence: () => sentence,
    server_of: () => server_of
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/typing-indicator/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.typing-indicator",
    name: "Typing Indicator",
    version: "1.0.1",
    description: "Adds an indicator on a channel's row in the channel list while someone is typing there: an icon badge with how many, and a tooltip naming them. Choose what shows, which channels and people count, and how long a typist is kept. A port of Vencord's TypingIndicator.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/typing-indicator",
    source: "https://github.com/yapfast/plugins/tree/main/packages/typing-indicator",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:typing",
        "event:message_create",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "people.read",
        "channels.decorate"
      ]
    },
    settings: [
      {
        key: "include_current_channel",
        type: "bool",
        label: "Include the open channel",
        description: "Show the indicator on the channel that is open now.",
        default: !0
      },
      {
        key: "include_muted_channels",
        type: "bool",
        label: "Include muted channels",
        description: "Show the indicator on channels you have muted.",
        default: !1
      },
      {
        key: "include_blocked_users",
        type: "bool",
        label: "Include blocked people",
        description: "Count people you blocked as typing.",
        default: !1
      },
      {
        key: "indicator_mode",
        type: "select",
        label: "What the indicator shows",
        description: "The original shows the typists' avatars and animated dots; a channel row here takes an icon badge and words.",
        default: "both",
        options: [
          {
            value: "both",
            label: "Icon and count"
          },
          {
            value: "dots",
            label: "Icon only"
          },
          {
            value: "avatars",
            label: "Count only"
          }
        ]
      },
      {
        key: "icon",
        type: "select",
        label: "Icon",
        description: "The badge's icon while someone types.",
        default: "message",
        options: [
          {
            value: "message",
            label: "Speech bubble"
          },
          {
            value: "pencil",
            label: "Pencil"
          },
          {
            value: "smile",
            label: "Smile"
          },
          {
            value: "sparkles",
            label: "Sparkles"
          },
          {
            value: "at",
            label: "At sign"
          },
          {
            value: "bell",
            label: "Bell"
          }
        ]
      },
      {
        key: "tone",
        type: "select",
        label: "Colour",
        description: "The badge's colour, from the theme.",
        default: "accent",
        options: [
          {
            value: "accent",
            label: "Accent"
          },
          {
            value: "success",
            label: "Success"
          },
          {
            value: "warning",
            label: "Warning"
          },
          {
            value: "link",
            label: "Link"
          },
          {
            value: "muted",
            label: "Muted"
          }
        ]
      },
      {
        key: "tooltip",
        type: "bool",
        label: "Say who is typing",
        description: `The row's tooltip names the typists, as Discord's own line does (up to three, then "Several people are typing...").`,
        default: !0
      },
      {
        key: "server_tiles",
        type: "bool",
        label: "Mark the server's tile too",
        description: "A badge on the server in the rail while anyone is typing in it. Not in the original.",
        default: !1
      },
      {
        key: "hold_seconds",
        type: "slider",
        label: "Keep a typist for (seconds)",
        description: "Discord never says someone stopped, so a person counts this long after their last keystroke, or until their message arrives. Discord's own is about 10.",
        default: 10,
        min: 3,
        max: 30,
        step: 1
      },
      {
        key: "ignored_people",
        type: "person",
        multiple: !0,
        label: "Ignore these people",
        description: "Their typing never marks a channel. Not in the original."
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
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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

  // kit/ui.js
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

  // kit/rows.js
  function clear3(room) {
    let value1 = room;
    if (value1 != null) {
      let room2 = value1;
      return Request.new_("ui.clear_rows", { room: room2 });
    } else if (value1 == null)
      return Request.new_("ui.clear_rows", {});
  }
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

  // packages/typing-indicator/main.js
  var SWEEP = "sweep", MUTED_FOR_MS = 30000;
  function bare(id) {
    return rsplit(id, ":").next() ?? id;
  }
  function server_of(room) {
    try {
      let parts = split(room, ":"), value1 = [requireValue(parts.next()), requireValue(parts.next()), requireValue(parts.next())], net = value1[0], server = value1[1], channel = value1[2];
      return equal(net, "discord") && !equal(server, "@me") && !is_empty(channel) ? (() => `${net}:${server}`)() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function sentence(names) {
    let value2 = names;
    if (value2.length === 0)
      return "";
    else if (value2.length === 1)
      return `${value2[0]} is typing...`;
    else if (value2.length === 2) {
      let a = value2[0], b = value2[1];
      return `${a} and ${b} are typing...`;
    } else if (value2.length === 3) {
      let a = value2[0], b = value2[1], c = value2[2];
      return `${a}, ${b}, and ${c} are typing...`;
    } else
      return "Several people are typing...";
  }

  class Typist {
    room = "";
    person = "";
    name = "";
    left = 0;
  }

  class TypingIndicator {
    host = new Host;
    typing = [];
    open = "";
    blocked = [];
    muted = [];
    shown_rows = [];
    shown_tiles = [];
    $hold() {
      return integer(clamp(this.host.integer("hold_seconds"), 3, 30));
    }
    $ignored(person) {
      let one = (id) => equal(bare(id), bare(person));
      {
        let value3 = this.host.setting("ignored_people");
        if (value3 != null && Array.isArray(value3))
          return iter(value3).filter_map(as_str).any(one);
        else if (value3 != null && typeof value3 === "string")
          return one(value3);
        else
          return !1;
      }
    }
    $is_muted(room) {
      let now = now_ms();
      {
        let value4, muted, at;
        if ((value4 = find(iter(this.muted), (arg5) => {
          let r = arg5[0];
          return equal(r, room);
        }), value4 != null) && (muted = value4[1], !0) && (at = value4[2], !0) && saturating_sub(now, at) < MUTED_FOR_MS)
          return muted;
      }
      let muted6;
      {
        let value7 = Request.new_("rooms.get", { room }).$call();
        if (has(value7, "ok")) {
          let value = value7.ok;
          muted6 = as_bool(value?.muted) ?? !1;
        } else
          muted6 = !1;
      }
      return retain(this.muted, (arg8) => {
        let r = arg8[0];
        return !equal(r, room);
      }), this.muted = append(this.muted, [room, muted6, now]), muted6;
    }
    $shown_people(room) {
      if (!this.host.boolean("include_current_channel") && equal(room, this.open))
        return [];
      let blocked_ok = this.host.boolean("include_blocked_users"), people = [];
      for (let item9 of items(filter(iter(this.typing), (one) => equal(one.room, room)))) {
        let one = item9;
        if (!iter(people).any((seen) => equal(seen.person, one.person)) && (blocked_ok || !iter(this.blocked).any((b) => equal(bare(b), bare(one.person)))))
          people = append(people, clone(one));
      }
      if (!is_empty(people) && !this.host.boolean("include_muted_channels") && this.$is_muted(room))
        return [];
      return people;
    }
    $badge(count) {
      let tone = this.host.string("tone"), words10;
      if (equal(this.host.string("indicator_mode"), "dots"))
        words10 = "";
      else
        words10 = to_string(count);
      let badge = MemberBadge.new_(words10, tone);
      if (equal(this.host.string("indicator_mode"), "avatars"))
        return badge;
      else
        return badge.$icon(this.host.string("icon"));
    }
    $tooltip(people) {
      let names = collect(map(iter(people), (one) => as_str(one.name)));
      return sentence(names);
    }
    $draw() {
      let rooms = [];
      for (let item11 of items(this.typing)) {
        let one = item11;
        if (!contains(rooms, one.room))
          rooms = append(rooms, clone(one.room));
      }
      let rows_now = [], tiles = [];
      for (let item12 of items(rooms)) {
        let room = item12, people = this.$shown_people(room);
        if (is_empty(people))
          continue;
        let mark = RowMark.room(room).$badge(this.$badge(len(people)));
        if (this.host.boolean("tooltip"))
          mark = mark.$tooltip(this.$tooltip(people));
        rows_now = append(rows_now, [clone(room), mark.$request().payload]);
        {
          let value13, server;
          if (this.host.boolean("server_tiles") && (value13 = server_of(room), value13 != null) && (server = value13, !0)) {
            let value14 = find(iter(tiles), (arg15) => {
              let s = arg15[0];
              return equal(s, server);
            });
            if (value14 != null) {
              let entry = value14;
              entry[1] += len(people);
            } else if (value14 == null)
              tiles = append(tiles, [server, len(people), this.$tooltip(people)]);
          }
        }
      }
      for (let item16 of items(rows_now)) {
        let room = item16[0], payload = item16[1];
        if (!iter(this.shown_rows).any((arg17) => {
          let r = arg17[0], p = arg17[1];
          return equal(r, room) && equal(p, payload);
        }))
          Request.new_("ui.mark_row", clone(payload)).$done();
      }
      for (let item18 of items(this.shown_rows)) {
        let room = item18[0];
        if (!iter(rows_now).any((arg19) => {
          let r = arg19[0];
          return equal(r, room);
        }))
          clear3(room).$done();
      }
      this.shown_rows = rows_now;
      let tiles_now = [];
      for (let item20 of items(tiles)) {
        let server = item20[0], count = item20[1], tooltip = item20[2], mark = PlaceMark.server(server).$badge(this.$badge(count));
        if (this.host.boolean("tooltip"))
          mark = mark.$tooltip(tooltip);
        let payload = mark.$request().payload;
        if (!iter(this.shown_tiles).any((arg21) => {
          let s = arg21[0], p = arg21[1];
          return equal(s, server) && equal(p, payload);
        }))
          mark.$send();
        tiles_now = append(tiles_now, [server, payload]);
      }
      for (let item22 of items(this.shown_tiles)) {
        let server = item22[0];
        if (!iter(tiles_now).any((arg23) => {
          let s = arg23[0];
          return equal(s, server);
        }))
          clear2("Server", server).$done();
      }
      this.shown_tiles = tiles_now;
    }
    $typed(room, person, name) {
      if (server_of(room) == null || is_empty(person) || this.$ignored(person))
        return;
      let left = this.$hold();
      {
        let value24 = find(iter(this.typing), (one) => equal(one.room, room) && equal(one.person, person));
        if (value24 != null) {
          let one = value24;
          if (one.left = left, !is_empty(name))
            one.name = name;
        } else if (value24 == null)
          this.typing = append(this.typing, Object.assign(new Typist, {
            room,
            person,
            name: (() => {
              if (is_empty(name))
                return "Someone";
              else
                return name;
            })(),
            left
          }));
      }
      timers_after(1000, SWEEP), this.$draw();
    }
    $sent(room, person) {
      let before = len(this.typing);
      if (retain(this.typing, (one) => !(equal(one.room, room) && equal(one.person, person))), !equal(len(this.typing), before))
        this.$draw();
    }
    $ask_blocked() {
      let answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null)
        this.$read_blocked(answer);
    }
    $read_blocked(answer) {
      let value26, list;
      if ((value26 = answer, has(value26, "ok") && Array.isArray(value26.ok)) && (list = value26.ok, !0))
        this.blocked = collect(iter(list).filter_map((one) => map(as_str(one?.id), to_owned)));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$ask_blocked();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item27 of items(answers.replies)) {
        let tag = item27[0], answer = item27[1];
        if (equal(tag, "blocked"))
          this.$read_blocked(answer);
      }
      if (answers.touched() || !is_empty(answers.replies))
        this.muted = clear(this.muted), this.shown_rows = clear(this.shown_rows), this.shown_tiles = clear(this.shown_tiles), clear3(void 0).$done(), clear_list("Server").$done(), this.$draw();
    }
    $event(_ctx, event) {
      let room = event.room ?? "";
      {
        let value28 = as_str(event.kind);
        if (value28 === "room_selected")
          this.open = room, this.$draw();
        else if (value28 === "typing" && (() => !event.own)()) {
          let author = event.author ?? "", payload = event.payload, person = map(as_str(payload?.person), to_owned) ?? author, name = as_str(payload?.name) ?? "";
          this.$typed(room, person, name);
        } else if (value28 === "message_create" && (() => !event.own)()) {
          let author = event.author ?? "";
          this.$sent(room, author);
        }
      }
      return;
    }
    $timer(_ctx, tag) {
      if (!equal(tag, SWEEP))
        return;
      for (let item29 of items(this.typing)) {
        let one = item29;
        one.left = saturating_sub(one.left, 1);
      }
      if (retain(this.typing, (one) => one.left > 0), this.$draw(), !is_empty(this.typing))
        timers_after(1000, SWEEP);
      return;
    }
  }
  var plugin = new TypingIndicator;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
