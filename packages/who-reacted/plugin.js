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

  // packages/who-reacted/main.js
  var exports_main = {};
  __export(exports_main, {
    Chip: () => Chip,
    Entry: () => Entry,
    FACE: () => FACE,
    GAP_MS: () => GAP_MS,
    KEEP: () => KEEP,
    PUMP: () => PUMP,
    WhoReacted: () => WhoReacted,
    answer_id: () => answer_id,
    bare: () => bare,
    label_of: () => label_of,
    names: () => names,
    rest: () => rest
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/who-reacted/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.who-reacted",
    name: "Who Reacted",
    version: "1.0.1",
    description: "Shows the avatars of the people who reacted on each reaction of a message, after its count: up to five avatars (hover for names) and how many more, or the same in a card under the message. Yapfast already names the first three on a reaction's hover and lists everyone in View Reactions; this adds the avatars. Choose how many avatars, how many reactions a message may have, and whether blocked people show. A port of Vencord's WhoReacted.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/who-reacted",
    source: "https://github.com/yapfast/plugins/tree/main/packages/who-reacted",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "decorate",
        "event:reaction_add",
        "event:reaction_remove"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "people.read"
      ]
    },
    settings: [
      {
        key: "place",
        type: "select",
        label: "Draw the avatars",
        description: "On the reaction itself, after its count, as the original does; or in a card under the message, one line per reaction.",
        default: "chip",
        options: [
          { value: "chip", label: "On each reaction" },
          { value: "card", label: "In a card under it" }
        ]
      },
      {
        key: "avatars",
        type: "slider",
        label: "Avatars per reaction",
        description: "How many people's avatars are drawn for each reaction; the rest are counted (+3).",
        default: 5,
        min: 1,
        max: 10,
        step: 1
      },
      {
        key: "most_reactions",
        type: "slider",
        label: "Skip messages with more reactions than",
        description: "The original draws nothing on a message with more than 10 different reactions. Each reaction costs one request to Discord, one every quarter second.",
        default: 10,
        min: 1,
        max: 25,
        step: 1
      },
      {
        key: "hide_blocked",
        type: "bool",
        label: "Leave out blocked people",
        description: "The original leaves out people No Blocked Messages ignores; this leaves out the people you blocked.",
        default: !0
      },
      {
        key: "show_own",
        type: "bool",
        label: "Show my own avatar",
        default: !0
      },
      {
        key: "show_count",
        type: "bool",
        label: "Count the rest (+3)",
        description: "Say how many more reacted than the avatars drawn.",
        default: !0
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
  var get_mut = get, contains_key = has;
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
  var push_back = append;
  var pop_front = (x) => x.shift();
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
  var rsplit = (x, p) => split(x, p).rev();
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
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
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
  }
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

  // kit/message.js
  function reaction_users(room, message, emoji) {
    return Object.assign(new ReactionUsers, {
      room,
      message,
      emoji,
      burst: !1,
      after: void 0,
      limit: void 0
    });
  }
  function reactors_answer(answer2) {
    return answer(answer2);
  }
  class MessageClick {
    message = "";
    clicks = 0;
    own = !1;
    ctrl = !1;
    shift = !1;
    alt = !1;
    meta = !1;
    static read(payload) {
      return filter(Object.assign(new MessageClick, payload), (click) => !is_empty(click.message));
    }
    $double() {
      return this.clicks >= 2;
    }
    $plain() {
      return !(this.ctrl || this.shift || this.alt || this.meta);
    }
  }

  class ReactionUsers {
    toJSON() {
      let result = { ...this };
      if (!this.burst)
        delete result.burst;
      if (this.after == null)
        delete result.after;
      if (this.limit == null)
        delete result.limit;
      return result;
    }
    room = "";
    message = "";
    emoji = "";
    burst = !1;
    after = void 0;
    limit = void 0;
    $burst(burst) {
      return this.burst = burst, this;
    }
    $after(person) {
      return this.after = !is_empty(person) ? (() => person)() : void 0, this;
    }
    $limit(most) {
      return this.limit = clamp(most, 1, 100), this;
    }
    $request() {
      return Request.new_("discord.reaction_users", this);
    }
    $ask(host, tag) {
      return this.$request().$ask(host, tag);
    }
  }
  class Reaction {
    message = "";
    key = "";
    emoji = "";
    person = "";
    static read(payload) {
      return filter(Object.assign(new MessageClick, payload), (reaction) => !is_empty(reaction.message));
    }
  }

  // packages/who-reacted/main.js
  var PUMP = "pump", GAP_MS = 250, KEEP = 400, FACE = 16;
  function bare(id) {
    return rsplit(id, ":").next() ?? id;
  }
  function label_of(key, emoji) {
    let value1 = split_once(emoji, ":");
    if (value1 != null && (() => {
      let name = value1[0], id = value1[1];
      return !is_empty(id) && bytes(id).all((b) => is_ascii_digit(b));
    })()) {
      let name = value1[0], id = value1[1];
      return `<:${name}:${id}>`;
    } else if ((() => !is_empty(key))())
      return key;
    else
      return `:${emoji}:`;
  }
  function rest(count, shown) {
    let more = saturating_sub(count, integer(shown));
    return more > 0 ? (() => `+${more}`)() : void 0;
  }
  function names(people, shown, count) {
    let drawn = collect(map(iter(people).take(shown), (one) => {
      if (is_empty(one.name))
        return as_str(one.username);
      else
        return as_str(one.name);
    })), more = saturating_sub(count, integer(len(drawn)));
    {
      let value2 = [len(drawn), more];
      if (value2[0] === 0)
        return "";
      else if (value2[1] === 0 && (() => equal(len(drawn), 1))())
        return drawn[0];
      else if (value2[1] === 0)
        return `${drawn.slice(0, len(drawn) - 1).join(", ")} and ${drawn[len(drawn) - 1]}`;
      else if (value2[1] === 1)
        return `${drawn.join(", ")} and 1 other`;
      else {
        let more3 = value2[1];
        return `${drawn.join(", ")} and ${more3} others`;
      }
    }
  }
  function answer_id(answer) {
    let value4 = answer;
    if (has(value4, "ok")) {
      let value = value4.ok;
      return as_str(value?.id) ?? "";
    } else
      return "";
  }

  class Chip {
    emoji = "";
    label = "";
    count = 0;
    users = [];
  }

  class Entry {
    room = "";
    message = "";
    chips = [];
    skipped = !1;
  }

  class WhoReacted {
    host = new Host;
    held = Object.create(null);
    order = [];
    queue = [];
    pumping = !1;
    dirty = !1;
    blocked = [];
    me = "";
    $avatars() {
      return integer(clamp(this.host.integer("avatars"), 1, 10));
    }
    $start_pump() {
      if (!this.pumping && !is_empty(this.queue))
        this.pumping = !0, timers_after(0, PUMP);
    }
    $remember(entry) {
      let key = bare(entry.message);
      if (!contains_key(this.held, key)) {
        push_back(this.order, clone(key));
        while (len(this.order) > KEEP) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.held, old);
        }
      }
      insert(this.held, key, entry);
    }
    $run(job) {
      let value6 = job;
      if (value6?.variant === "Reactors") {
        let { room, message } = value6;
        {
          let tag = `rx|${room}|${message}`;
          {
            let answer = this.host.ask("discord.reactors", { room, message }, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      } else if (value6?.variant === "Users") {
        let { room, message, emoji } = value6;
        {
          let tag = `us|${room}|${message}|${emoji}`, limit = integer(this.$avatars() + 8);
          {
            let answer = reaction_users(room, message, emoji).$limit(limit).$ask(this.host, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      }
    }
    $reply(tag, answer) {
      let parts = collect(splitn(tag, 4, "|"));
      {
        let value9 = parts;
        if (value9.length === 3 && value9[0] === "rx") {
          let room = value9[1], message = value9[2];
          {
            let value10 = answer;
            if (!(has(value10, "ok") && Array.isArray(value10.ok)))
              return;
            let list = value10.ok, most = integer(clamp(this.host.integer("most_reactions"), 1, 25)), entry = Object.assign(new Entry, { room, message });
            if (len(list) > most)
              entry.skipped = !0;
            else
              for (let item11 of items(list)) {
                let one = item11, emoji = as_str(one?.emoji) ?? "";
                if (is_empty(emoji))
                  continue;
                let label = label_of(as_str(one?.key) ?? "", emoji);
                entry.chips = append(entry.chips, Object.assign(new Chip, {
                  emoji: clone(emoji),
                  label,
                  count: as_u64(one?.count) ?? 0,
                  users: []
                })), push_back(this.queue, {
                  variant: "Users",
                  ...{ room, message, emoji }
                });
              }
            this.$remember(entry), this.dirty = !0;
          }
        } else if (value9.length === 4 && value9[0] === "us") {
          let _room = value9[1], message = value9[2], emoji = value9[3], value12, users, value13, entry, value14, chip;
          if ((value12 = reactors_answer(answer), value12 != null) && (users = value12, !0) && (value13 = get_mut(this.held, bare(message)), value13 != null) && (entry = value13, !0) && (value14 = find(iter(entry.chips), (chip) => equal(chip.emoji, emoji)), value14 != null) && (chip = value14, !0))
            chip.users = users, this.dirty = !0;
        }
      }
      this.$start_pump();
    }
    $forget(message) {
      if (remove(this.held, bare(message)) != null)
        retain(this.order, (one) => !equal(one, bare(message))), this.dirty = !0, this.$start_pump();
    }
    $decorate(request) {
      let key = bare(request.message), value15 = clone(get(this.held, key));
      if (value15 == null) {
        this.$remember(Object.assign(new Entry, { room: clone(request.room), message: clone(request.message) })), push_back(this.queue, { variant: "Reactors", ...{ room: request.room, message: request.message } }), this.$start_pump();
        return;
      }
      let entry = value15;
      if (entry.skipped || is_empty(entry.chips))
        return;
      let shown = this.$avatars(), hide_blocked = this.host.boolean("hide_blocked"), show_own = this.host.boolean("show_own"), count_rest = this.host.boolean("show_count"), on_chip = !equal(this.host.string("place"), "card"), rows = [], chips = [];
      for (let item16 of items(entry.chips)) {
        let chip = item16, people = collect(filter(filter(iter(chip.users), (one) => !(hide_blocked && iter(this.blocked).any((b) => equal(bare(b), bare(one.id))))), (one) => show_own || !equal(bare(one.id), bare(this.me))));
        if (is_empty(people))
          continue;
        if (on_chip) {
          let on = ReactionChip.new_(chip.emoji);
          for (let item17 of items(iter(people).take(shown))) {
            let one = item17;
            on = on.$avatar(one.avatar);
          }
          {
            let value18, more;
            if (count_rest && (value18 = rest(chip.count, Math.min(len(people), shown)), value18 != null) && (more = value18, !0))
              on = on.$text(more);
          }
          chips = append(chips, on.$tooltip(names(people, shown, chip.count)));
          continue;
        }
        let cells = [text(chip.label)];
        for (let item19 of items(iter(people).take(shown))) {
          let one = item19, name20;
          if (is_empty(one.name))
            name20 = clone(one.username);
          else
            name20 = clone(one.name);
          if (starts_with(one.avatar, "https://")) {
            let face = { kind: "image", src: one.avatar, text: name20, round: !0, width: FACE, height: FACE };
            face = tip(face, name20), cells = append(cells, face);
          } else
            cells = append(cells, tip(muted(joinText(chars(name20).take(1))), name20));
        }
        {
          let value21, more;
          if (count_rest && (value21 = rest(chip.count, Math.min(len(people), shown)), value21 != null) && (more = value21, !0))
            cells = append(cells, muted(more));
        }
        rows = append(rows, row(cells));
      }
      if (on_chip)
        return Object.assign(new Decoration, { reactions: chips }).$into_answer();
      if (is_empty(rows))
        return;
      return Decoration.card(tree(rows)).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let answer = this.host.ask("account.me", {}, "me");
        if (answer != null)
          this.me = answer_id(answer);
      }
      {
        let answer = this.host.ask("people.blocked", {}, "blocked");
        if (answer != null)
          this.$read_blocked(answer);
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item24 of items(answers.replies)) {
        let tag = item24[0], answer = item24[1];
        {
          let value25 = as_str(tag);
          if (value25 === "me")
            this.me = answer_id(answer);
          else if (value25 === "blocked")
            this.$read_blocked(answer);
          else
            this.$reply(tag, answer);
        }
      }
      if (answers.touched())
        this.held = clear(this.held), this.order = clear(this.order), this.queue = clear(this.queue), redecorate();
    }
    $event(_ctx, event) {
      {
        let value27, reaction;
        if ((() => {
          let value26 = as_str(event.kind);
          if (value26 === "reaction_add" || value26 === "reaction_remove")
            return !0;
          else
            return !1;
        })() && (value27 = Reaction.read(event.payload), value27 != null) && (reaction = value27, !0)) {
          if (this.$forget(reaction.message), this.dirty)
            this.dirty = !1, redecorate();
        }
      }
      return;
    }
    $timer(_ctx, tag) {
      if (!equal(tag, PUMP))
        return;
      {
        let job = pop_front(this.queue);
        if (job != null)
          this.$run(job);
      }
      if (this.dirty)
        this.dirty = !1, redecorate();
      if (is_empty(this.queue))
        this.pumping = !1;
      else
        timers_after(GAP_MS, PUMP);
      return;
    }
    $read_blocked(answer) {
      let value29, list;
      if ((value29 = answer, has(value29, "ok") && Array.isArray(value29.ok)) && (list = value29.ok, !0))
        this.blocked = collect(iter(list).filter_map((one) => map(as_str(one?.id), to_owned)));
    }
  }
  var plugin = new WhoReacted;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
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
