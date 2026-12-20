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

  // packages/show-message-embeds/main.js
  var exports_main = {};
  __export(exports_main, {
    KEPT: () => KEPT,
    PICTURE_HOSTS: () => PICTURE_HOSTS,
    Show: () => Show,
    card: () => card2,
    host_of: () => host_of,
    is_id: () => is_id,
    key: () => key,
    links: () => links,
    normalise: () => normalise,
    picture: () => picture,
    query_value: () => query_value,
    start_seconds: () => start_seconds,
    without_embed: () => without_embed
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-message-embeds/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-message-embeds",
    name: "Show Message Embeds",
    version: "1.0.2",
    description: "Adds a message menu row that shows the embeds of the links in a message that have none (a suppressed or never-unfurled link), and one that hides a message's embeds for you. A port of Equicord's ShowMessageEmbeds.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-message-embeds",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-message-embeds",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "decorate"] },
    permissions: {
      capabilities: ["messages.read", "messages.filter", "images.web", "net.any"],
      network: ["images-ext-1.discordapp.net", "images-ext-2.discordapp.net"]
    },
    menus: [
      { target: "message", icon: "image", label: "Show embed", action: "sme-show" },
      { target: "message", icon: "eye-off", label: "Remove embed", action: "sme-remove", when: { has_embeds: !0, setting: { setting: "remove_row", is: !0 } } }
    ],
    settings: [
      { key: "max_links", type: "integer", label: "Most links per message", description: "How many of a message's links without an embed Show embed looks up at once (Discord answers up to ten).", default: 10, min: 1, max: 10, step: 1 },
      { key: "pictures", type: "bool", label: "Show pictures", description: "Draw an embed's picture or thumbnail. Off, an embed is its words only.", default: !0 },
      { key: "remove_row", type: "bool", label: "Remove embed row", description: "Keep the Remove embed row in the message menu. It hides the message's embeds, the ones shown here too, for you alone.", default: !0 },
      { key: "failure_toast", type: "bool", label: "Say when it fails", description: "A toast when Discord gives no embed for a link, or the lookup fails.", default: !0 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function trim_end_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.endsWith(p))
        x = x.slice(0, -p.length);
      return x;
    }
    let i = x.length;
    while (i && test(p, x[i - 1]))
      i--;
    return x.slice(0, i);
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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
  function embed(colour, cells) {
    let row50 = card(cells);
    {
      let code52 = own_colour(colour);
      if (code52 != null)
        row50.colour = code52;
    }
    return row50;
  }
  function embed_title(words) {
    return toned(heading(words), "link");
  }
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // kit/message.js
  function words_of(field) {
    let value1 = field;
    if (typeof value1 === "string")
      return clone(value1);
    else if (object(value1)) {
      let object = value1;
      return and_then(otherwise(get(object, "name"), () => get(object, "text")), as_str) ?? "";
    } else
      return "";
  }
  function unfurl_answer(answer2) {
    return answer(answer2);
  }
  class Embed {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.kind))
        delete result.kind;
      if (result.type = result.kind, delete result.kind, is_empty(this.url))
        delete result.url;
      if (is_empty(this.title))
        delete result.title;
      if (is_empty(this.description))
        delete result.description;
      if (!this.provider)
        delete result.provider;
      if (!this.author)
        delete result.author;
      if (!this.footer)
        delete result.footer;
      if (!this.colour)
        delete result.colour;
      if (!this.video)
        delete result.video;
      if (!this.image)
        delete result.image;
      if (!this.thumbnail)
        delete result.thumbnail;
      return result;
    }
    kind = "";
    url = "";
    title = "";
    description = "";
    provider = void 0;
    author = void 0;
    footer = void 0;
    colour = void 0;
    video = void 0;
    image = void 0;
    thumbnail = void 0;
    $provider_name() {
      return words_of(this.provider);
    }
    $author_name() {
      return words_of(this.author);
    }
    $colour_code() {
      let value5 = this.colour;
      if (typeof value5 === "string")
        return own_colour(value5);
      else if (typeof value5 === "number")
        return map(filter(as_u64(value5), (n) => n <= 16777215), (n) => `#${format(n, "06x")}`);
      else
        return;
    }
  }

  // packages/show-message-embeds/main.js
  var KEPT = 200, PICTURE_HOSTS = [
    "cdn.discordapp.com",
    "media.discordapp.net",
    "images-ext-1.discordapp.net",
    "images-ext-2.discordapp.net"
  ];
  function key(id) {
    return discord_id(id) ?? id;
  }
  function links(body) {
    let out = [];
    for (let item1 of items(split(body, is_whitespace))) {
      let word = item1, value2 = otherwise(find(word, "http://"), () => find(word, "https://"));
      if (value2 == null)
        continue;
      let start = value2, link = word.slice(start, void 0);
      {
        let end = find(link, ">");
        if (end != null)
          link = link.slice(0, end);
      }
      if (link = trim_end_matches(link, [".", ",", ";", "!", "?", '"', "'"]), ends_with(link, ")") && !contains(link, "("))
        link = link.slice(0, len(link) - 1);
      if (len(link) > len("https://x") && len(link) <= 2048 && !iter(out).any((known) => equal(known, link)))
        out = append(out, link);
    }
    return out;
  }
  function is_id(word) {
    return equal(len(word), 11) && bytes(word).all((b) => is_ascii_alphanumeric(b) || equal(b, 95) || equal(b, 45));
  }
  function start_seconds(value) {
    let total = 0, number = "";
    for (let item4 of items(chars(value))) {
      let c = item4;
      if (is_ascii_digit(c)) {
        number = append(number, c);
        continue;
      }
      let value5 = parse(number);
      if (failed(value5))
        return 0;
      let n = value5;
      number = clear(number), total += (() => {
        let value6 = c;
        if (value6 === "h")
          return n * 3600;
        else if (value6 === "m")
          return n * 60;
        else if (value6 === "s")
          return n;
        else
          return 0;
      })();
    }
    if (is_empty(number))
      return total;
    else
      return total + (parse(number) ?? 0);
  }
  function query_value(query, name) {
    try {
      return split(query, "&").find_map((pair) => {
        try {
          return strip_prefix(requireValue(strip_prefix(pair, name)), "=");
        } catch (error) {
          return propagate(error);
        }
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function normalise(url) {
    let value7 = split_once(url, "://");
    if (value7 == null)
      return url;
    let scheme = value7[0], rest = value7[1], value9 = map_or(split_once(rest, "?"), [rest, ""], (arg8) => {
      let a = arg8[0], b = arg8[1];
      return [a, b];
    }), host_path = value9[0], query = value9[1], query10 = split(query, "#").next() ?? "", value12 = map_or(split_once(host_path, "/"), [host_path, ""], (arg11) => {
      let a = arg11[0], b = arg11[1];
      return [a, b];
    }), host = value12[0], path = value12[1], path13 = split(path, "#").next() ?? "", bare = otherwise(strip_prefix(host, "www."), () => strip_prefix(host, "m.")) ?? host;
    {
      let value14 = bare;
      if (value14 === "youtu.be" || value14 === "youtube.com") {
        let parts = split(path13, "/"), id15;
        if (equal(bare, "youtu.be"))
          id15 = map(parts.next(), to_owned);
        else {
          let value16 = parts.next();
          if (value16 != null && (value16 === "embed" || value16 === "v" || value16 === "shorts"))
            id15 = map(parts.next(), to_owned);
          else if (value16 != null && value16 === "watch")
            id15 = map(query_value(query10, "v"), to_owned);
          else
            id15 = void 0;
        }
        let value19 = filter(map(id15, (id18) => joinText(chars(id18).take(11))), (id17) => is_id(id17));
        if (value19 == null)
          return url;
        let id20 = value19, start = map_or(otherwise(query_value(query10, "start"), () => query_value(query10, "t")), 0, start_seconds), tail21;
        if (start > 0)
          tail21 = `&start=${start}`;
        else
          tail21 = "";
        return `https://www.youtube.com/watch?v=${id20}${tail21}`;
      } else if (value14 === "x.com") {
        let tail22;
        if (len(host_path) > len(host))
          tail22 = host_path.slice(len(host), void 0);
        else
          tail22 = "";
        let query23;
        if (is_empty(query10))
          query23 = "";
        else
          query23 = `?${query10}`;
        return `${scheme}://${host.slice(0, len(host) - len(bare))}twitter.com${tail22}${query23}`;
      } else if (value14 === "tiktok.com" && (() => equal(host, bare) || equal(host, `www.${bare}`))()) {
        if (query_value(query10, "enable_tiktok_webview") != null)
          return url;
        let base = split(url, "?").next() ?? url;
        if (is_empty(query10))
          return `${base}?enable_tiktok_webview=true`;
        else
          return `${base}?${query10}&enable_tiktok_webview=true`;
      } else
        return url;
    }
  }
  function without_embed(body, embeds) {
    return collect(filter(iter(links(body)), (link) => {
      let wanted = normalise(link);
      return !iter(embeds).any((url) => equal(url, wanted) || equal(url, link));
    }));
  }
  function host_of(url) {
    return and_then(strip_prefix(url, "https://"), (rest) => split(rest, ["/", "?", "#"]).next()) ?? "";
  }
  function picture(embed) {
    try {
      return iter([embed.image, embed.thumbnail, embed.video]).find_map((field) => {
        try {
          return iter(["proxy_url", "url"]).find_map((name) => {
            try {
              let src = requireValue(as_str(requireValue(get(field, name))));
              return contains(PICTURE_HOSTS, host_of(src)) ? (() => src)() : void 0;
            } catch (error) {
              return propagate(error);
            }
          });
        } catch (error) {
          return propagate(error);
        }
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function card2(embed2, pictures) {
    let cells = [], site = Embed.prototype.$provider_name.call(embed2);
    if (!is_empty(site))
      cells = append(cells, row([small(muted(site))]));
    let author = Embed.prototype.$author_name.call(embed2);
    if (!is_empty(author))
      cells = append(cells, row([small(text(author))]));
    if (!is_empty(embed2.title))
      cells = append(cells, row([embed_title(clip(embed2.title, 256))]));
    if (!is_empty(embed2.description))
      cells = append(cells, row([text(clip(embed2.description, 600))]));
    {
      let value24, src;
      if (pictures && (value24 = picture(embed2), value24 != null) && (src = value24, !0))
        cells = append(cells, row([
          image(src, (() => {
            if (is_empty(embed2.title))
              return embed2.url;
            else
              return embed2.title;
          })())
        ]));
    }
    let footer = words_of(embed2.footer);
    if (!is_empty(footer))
      cells = append(cells, row([small(muted(footer))]));
    if (is_empty(cells))
      cells = append(cells, row([muted(embed2.url)]));
    return embed(Embed.prototype.$colour_code.call(embed2) ?? "", map(iter(cells), (row) => clone(row?.cells[0])));
  }

  class Show {
    host = new Host;
    shown = Object.create(null);
    order = [];
    hidden = [];
    asked = Object.create(null);
    $say(words) {
      if (this.host.boolean("failure_toast"))
        toast(words);
    }
    $keep(id, embeds) {
      if (insert(this.shown, id, embeds) == null) {
        push_back(this.order, id);
        while (len(this.order) > KEPT) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.shown, old);
        }
      }
    }
    $show(target, room) {
      let value26 = room;
      if (value26 == null)
        return;
      let room27 = value26, id = key(target);
      remove(this.hidden, id), this.$ask("messages.get", { room: room27, message: target }, `get:${id}`), redecorate();
    }
    $remove(target, room) {
      let id = key(target), had_shown = remove(this.shown, id) != null;
      retain(this.order, (known) => !equal(known, id)), insert(this.hidden, clone(id));
      {
        let value28, room29;
        if (!had_shown && (value28 = room, value28 != null) && (room29 = value28, !0))
          this.$ask("messages.get", { room: room29, message: target }, `rm:${id}`);
      }
      redecorate();
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      let id = strip_prefix(tag, "rm:");
      if (id != null) {
        let value32 = answer;
        if (!has(value32, "ok"))
          return;
        let value33 = value32.ok;
        if (failed(value33))
          return;
        if (is_empty(value33.embeds))
          remove(this.hidden, id), this.$say("This message has no embeds"), redecorate();
      } else {
        let id = strip_prefix(tag, "get:");
        if (id != null) {
          let id35 = id, value36 = answer;
          if (!has(value36, "ok")) {
            this.$say("Failed to get embed");
            return;
          }
          let value37 = value36.ok;
          if (failed(value37)) {
            this.$say("Failed to get embed");
            return;
          }
          let message = value37, embeds = collect(iter(message.embeds).filter_map((embed) => map(as_str(embed?.url), to_owned))), text38;
          if (is_empty(message.body_raw))
            text38 = message.body;
          else
            text38 = message.body_raw;
          let most = integer(clamp(this.host.integer("max_links"), 1, 10)), wanted = collect(iter(without_embed(text38, embeds)).take(most));
          if (is_empty(wanted)) {
            this.$say((() => {
              if (is_empty(links(text38)))
                return "No links in this message";
              else
                return "Every link already has an embed";
            })());
            return;
          }
          insert(this.asked, clone(id35), clone(wanted)), this.$ask("discord.unfurl", { urls: wanted }, `unfurl:${id35}`);
        } else {
          let id = strip_prefix(tag, "unfurl:");
          if (id != null) {
            let id40 = id, wanted = remove(this.asked, id40) ?? "", value41 = unfurl_answer(answer);
            if (value41 == null) {
              this.$say("Failed to get embed");
              return;
            }
            let { links: links42, other } = value41, found = [];
            for (let item43 of items(wanted)) {
              let url = item43;
              {
                let value44, link;
                if ((value44 = find(iter(links42), (link) => equal(link.url, url)), value44 != null) && (link = value44, !0))
                  found = extended(found, clone(iter(link.embeds)));
              }
            }
            if (found = extended(found, other), is_empty(found)) {
              this.$say("No embeds found");
              return;
            }
            this.$keep(id40, found), redecorate();
          }
        }
      }
    }
    $decorate(request) {
      let id = key(request.message), hidden = contains(this.hidden, id), shown = get(this.shown, id);
      if (!hidden && shown == null)
        return;
      let pictures = this.host.boolean("pictures"), answer = Object.assign(new Decoration, { hide_embeds: hidden });
      {
        let embeds = shown;
        if (embeds != null)
          answer.tree = tree(map(iter(embeds), (embed) => card2(embed, pictures)));
      }
      return answer.$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        redecorate();
      for (let item46 of items(answers.replies)) {
        let tag = item46[0], answer = item46[1];
        this.$reply(tag, answer);
      }
    }
    $input(ctx, input) {
      let value47, action, target;
      if ((value47 = input, value47?.kind === "menu") && (action = value47.action, !0) && (target = value47.target, !0)) {
        let value48 = as_str(action);
        if (value48 === "sme-show")
          this.$show(target, ctx.room);
        else if (value48 === "sme-remove")
          this.$remove(target, ctx.room);
      }
    }
  }
  var plugin = new Show;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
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
