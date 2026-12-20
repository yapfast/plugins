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

  // packages/unit-converter/main.js
  var exports_main = {};
  __export(exports_main, {
    Converter: () => Converter,
    KINDS: () => KINDS,
    MY_UNITS: () => MY_UNITS,
    SECTIONS: () => SECTIONS,
    conversion: () => conversion,
    page: () => page
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/unit-converter/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.unit-converter",
    name: "Unit Converter",
    version: "1.0.2",
    description: "Converts the lengths, weights, temperatures, volumes and speeds a message mentions between metric and imperial: from a message's menu, with /convert, or as a line under every message that has any. A port of Equicord's UnitConverter.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/unit-converter",
    source: "https://github.com/yapfast/plugins/tree/main/packages/unit-converter",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "command", "event:room_selected", "decorate"] },
    permissions: { capabilities: ["messages.read", "servers.read", "storage"] },
    commands: [
      {
        name: "convert",
        description: "Convert the units in some text",
        options: [{ name: "text", type: "string", required: !0, description: "For example: 5 km, 20 C, 3 lb" }]
      }
    ],
    settings: [
      {
        key: "to",
        type: "select",
        label: "My units",
        description: "The units you use and want things converted to. Imperial converts metric units into imperial, Metric the other way, as the original does;",
        default: "imperial",
        options: [{ value: "imperial", label: "Imperial" }, { value: "metric", label: "Metric" }]
      },
      { key: "auto", type: "bool", label: "Convert every message that has units", description: "Shows the conversion under every message it changes, with no click on the hover bar.", default: !1 },
      { key: "button", type: "bool", label: "Show the hover bar button", description: "The original's Convert Units button on a message's hover bar.", default: !0 },
      { key: "digits", type: "integer", label: "Decimal places", default: 2, min: 0, max: 6 },
      { key: "length", type: "bool", label: "Lengths", description: "cm, m, km and ft, in (the original's own units)", default: !0 },
      { key: "weight", type: "bool", label: "Weights", description: "g, kg, oz, lb", default: !0 },
      { key: "temperature", type: "bool", label: "Temperatures", description: "°C and °F", default: !0 },
      { key: "speed", type: "bool", label: "Speeds", description: "km/h and mph", default: !0 },
      {
        key: "kinds",
        type: "string",
        label: "Kinds to convert (old)",
        default: "length, weight, temperature, speed",
        max_length: 100,
        when: { show: [{ setting: "to", is: "imperial" }, { setting: "to", not: "imperial" }] }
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
  var iter_once = (x) => new Sequence([x]), collect = (x) => [...x];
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number, NAN = NaN, parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  var as_bytes = bytesArray;
  var bytes = (x) => iter(bytesArray(x));
  var call_send = call;
  var fract = (x) => x - Math.trunc(x);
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function link_button(id, text31) {
    return button_kind(id, text31, "link");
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
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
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

  // packages/unit-converter/original.js
  function lit(text) {
    return { variant: "Seq", data: collect(map(chars(text), (c) => ({ variant: "Ch", data: c }))) };
  }
  function opt(p) {
    return { variant: "Rep", data: [p, 0, 1] };
  }
  function star(p) {
    return { variant: "Rep", data: [p, 0, void 0] };
  }
  function plus(p) {
    return { variant: "Rep", data: [p, 1, void 0] };
  }
  function cap(n, p) {
    return { variant: "Cap", data: [n, p] };
  }
  function seq(parts) {
    return { variant: "Seq", data: parts };
  }
  function alt(parts) {
    return { variant: "Alt", data: parts };
  }
  function number() {
    return seq([plus("Digit"), opt(seq([{ variant: "Ch", data: "." }, plus("Digit")]))]);
  }
  function signed() {
    return seq([opt({ variant: "Ch", data: "-" }), number()]);
  }
  function float(text) {
    let t = text.trimStart(), end = 0, bytes = as_bytes(t);
    if (end < len(bytes) && (equal(bytes[end], 45) || equal(bytes[end], 43)))
      end += 1;
    let digits = end;
    while (end < len(bytes) && is_ascii_digit(bytes[end]))
      end += 1;
    if (end < len(bytes) && equal(bytes[end], 46)) {
      let dot = end;
      end += 1;
      while (end < len(bytes) && is_ascii_digit(bytes[end]))
        end += 1;
      if (equal(end, dot + 1) && equal(dot, digits))
        return NAN;
    }
    if (equal(end, digits))
      return NAN;
    return parse(t.slice(0, end)) ?? NAN;
  }
  function int(text) {
    let t = text.trimStart(), end = 0, bytes = as_bytes(t);
    if (end < len(bytes) && (equal(bytes[end], 45) || equal(bytes[end], 43)))
      end += 1;
    let digits = end;
    while (end < len(bytes) && is_ascii_digit(bytes[end]))
      end += 1;
    if (equal(end, digits))
      return NAN;
    return parse(t.slice(0, end)) ?? NAN;
  }
  function to_fixed(x, digits) {
    return Number(x).toFixed(digits);
  }
  function fixed(x, digits, unit) {
    return `${to_fixed(x, digits)}${unit}`;
  }
  function fahrenheit() {
    return Rule.new_(seq([
      cap(1, signed()),
      opt({ variant: "Ch", data: "°" }),
      cap(2, { variant: "Ch", data: "f" }),
      { variant: "NotAhead", data: "Word" }
    ]), 2, (g, d) => fixed((float(g[1]) - 32) * 0.5555555555555556, d, "°C"));
  }
  function feet_inches_mark() {
    return Rule.new_(seq([
      cap(1, plus("Digit")),
      cap(2, { variant: "Ch", data: "'" }),
      opt({ variant: "Ch", data: " " }),
      cap(3, number()),
      cap(4, opt(alt([{ variant: "Ch", data: '"' }, lit("''")])))
    ]), 4, (g, d) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"));
  }
  function feet_word() {
    let ft = seq([{ variant: "Ch", data: "f" }, opt(cap(3, lit("ee"))), { variant: "Ch", data: "t" }]);
    return Rule.new_(seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, ft),
      { variant: "NotAhead", data: seq([star({ variant: "Ch", data: " " }), "Digit"]) }
    ]), 3, (g, d) => fixed(float(g[1]) / 3.281, d, "m"));
  }
  function inches() {
    return seq([lit("in"), opt(seq([lit("che"), opt({ variant: "Ch", data: "s" })]))]);
  }
  function inches_word() {
    let feet = seq([
      plus("Digit"),
      star({ variant: "Ch", data: " " }),
      seq([{ variant: "Ch", data: "f" }, opt(alt([lit("ee"), lit("oo")])), { variant: "Ch", data: "t" }]),
      star({ variant: "Ch", data: " " })
    ]);
    return Rule.new_(seq([cap(1, number()), star({ variant: "Ch", data: " " }), cap(2, inches())]), 2, (g, d) => fixed(float(g[1]) / 2.54, d, "cm")).$behind(feet);
  }
  function feet_inches_word() {
    let foot = seq([
      { variant: "Ch", data: "f" },
      opt(alt([lit("ee"), lit("oo")])),
      { variant: "Ch", data: "t" }
    ]);
    return Rule.new_(seq([
      cap(1, plus("Digit")),
      star({ variant: "Ch", data: " " }),
      cap(2, foot),
      star({ variant: "Ch", data: " " }),
      cap(3, number()),
      star({ variant: "Ch", data: " " }),
      cap(4, inches())
    ]), 4, (g, d) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"));
  }
  function pound() {
    return alt([
      seq([lit("lb"), opt({ variant: "Ch", data: "s" })]),
      seq([lit("pound"), opt({ variant: "Ch", data: "s" })])
    ]);
  }
  function pound_word() {
    return Rule.new_(seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, pound()),
      { variant: "NotAhead", data: seq([opt({ variant: "Ch", data: " " }), "Digit"]) }
    ]), 2, (g, d) => fixed(float(g[1]) / 2.205, d, "kg"));
  }
  function pound_ounce_word() {
    let ounce = alt([
      seq([lit("oz"), opt({ variant: "Ch", data: "s" })]),
      seq([lit("ounce"), opt({ variant: "Ch", data: "s" })])
    ]);
    return Rule.new_(seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, pound()),
      star({ variant: "Ch", data: " " }),
      cap(3, number()),
      star({ variant: "Ch", data: " " }),
      cap(4, ounce)
    ]), 4, (g, d) => fixed(int(g[1]) / 2.205 + float(g[2]) / 35.274, d, "kg"));
  }
  function ounce_word() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([seq([lit("ounce"), opt({ variant: "Ch", data: "s" })]), lit("oz")]))
    ]), 2, (g, d) => fixed(float(g[1]) * 28.35, d, "g"));
  }
  function miles_per_hour() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, seq([
        { variant: "Ch", data: "m" },
        alt([
          { variant: "Ch", data: "p" },
          { variant: "Ch", data: "/" }
        ]),
        { variant: "Ch", data: "h" }
      ]))
    ]), 2, (g, d) => fixed(float(g[1]) * 1.609, d, "km/h"));
  }
  function celsius() {
    return Rule.new_(seq([
      cap(1, signed()),
      opt("Space"),
      opt({ variant: "Ch", data: "°" }),
      { variant: "Ch", data: "c" },
      { variant: "NotAhead", data: "Word" }
    ]), 1, (g, d) => fixed(float(g[1]) * 1.8 + 32, d, "°F"));
  }
  function centimeters() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("cm"), seq([lit("centimeter"), opt({ variant: "Ch", data: "s" })])])),
      { variant: "NotAhead", data: "Word" }
    ]), 2, (g, d) => fixed(float(g[1]) / 2.54, d, "in"));
  }
  function meters() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("m"), seq([lit("meter"), opt({ variant: "Ch", data: "s" })])])),
      { variant: "NotAhead", data: "Word" }
    ]), 2, (g, d) => {
      let m = parse(to_fixed(float(g[1]) * 3.821, 2)) ?? NAN;
      if (equal(fract(m), 0))
        return `${js_number(m)}ft`;
      return `${to_fixed(m, 0)}ft${to_fixed(m % 1 * 12, d)}in`;
    });
  }
  function kilometers() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([
        lit("km"),
        seq([lit("kilometer"), opt({ variant: "Ch", data: "s" })]),
        seq([lit("km"), opt({ variant: "Ch", data: "s" })])
      ])),
      { variant: "NotAhead", data: "Word" }
    ]), 2, (g, d) => fixed(float(g[1]) / 1.609, d, "mi"));
  }
  function grams() {
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([seq([lit("gram"), opt({ variant: "Ch", data: "s" })]), { variant: "Ch", data: "g" }]))
    ]), 2, (g, d) => fixed(float(g[1]) / 28.35, d, "oz(s)"));
  }
  function kilograms() {
    let kilo = seq([lit("kilo"), opt(lit("gram")), opt({ variant: "Ch", data: "s" })]);
    return Rule.new_(seq([cap(1, number()), opt({ variant: "Ch", data: " " }), cap(2, alt([lit("kg"), kilo]))]), 2, (g, d) => fixed(float(g[1]) * 2.205, d, "lb(s)"));
  }
  function kilometers_per_hour() {
    let long = seq([
      lit("kilometer"),
      opt({ variant: "Ch", data: "s" }),
      opt({ variant: "Ch", data: "/" }),
      { variant: "Ch", data: "h" }
    ]);
    return Rule.new_(seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("km/h"), lit("kmph"), lit("kph"), long]))
    ]), 2, (g, d) => fixed(float(g[1]) / 1.609, d, "mph"));
  }
  function js_number(x) {
    if (Number.isNaN(x))
      return "NaN";
    else if (Math.abs(x) < 1000000000000000000000)
      return `${format(x, ".0")}`;
    else
      return `${x}`;
  }
  function rules(to_imperial) {
    if (to_imperial)
      return [
        ["Temperature", celsius()],
        ["Length", centimeters()],
        ["Length", meters()],
        ["Length", kilometers()],
        ["Weight", grams()],
        ["Weight", kilograms()],
        ["Speed", kilometers_per_hour()]
      ];
    else
      return [
        ["Temperature", fahrenheit()],
        ["Length", feet_inches_mark()],
        ["Length", feet_word()],
        ["Length", inches_word()],
        ["Length", feet_inches_word()],
        ["Weight", pound_word()],
        ["Weight", pound_ounce_word()],
        ["Weight", ounce_word()],
        ["Speed", miles_per_hour()]
      ];
  }
  function convert(text, to, kinds, digits) {
    let run = (set, text3) => filter(iter(set), (arg6) => {
      let kind = arg6[0];
      return contains(kinds, kind);
    }).fold(text3, (text4, arg5) => arg5[1].$replace_all(text4, digits)), imperial = () => rules(!0), metric = () => rules(!1);
    if (to === "metric")
      return run(metric(), text);
    else
      return run(imperial(), text);
  }

  class Matcher {
    text = [];
    $go(p, at, caps, then) {
      let value8 = p;
      if (value8?.variant === "Ch") {
        let c = value8.data;
        return at < len(this.text) && this.text[at].toLowerCase() === c.toLowerCase() && then(at + 1, caps);
      } else if (value8 === "Digit")
        return at < len(this.text) && is_ascii_digit(this.text[at]) && then(at + 1, caps);
      else if (value8 === "Word")
        return at < len(this.text) && (is_ascii_alphanumeric(this.text[at]) || equal(this.text[at], "_")) && then(at + 1, caps);
      else if (value8 === "Space")
        return at < len(this.text) && is_whitespace(this.text[at]) && then(at + 1, caps);
      else if (value8?.variant === "Seq") {
        let parts = value8.data;
        return this.$seq(parts, at, caps, then);
      } else if (value8?.variant === "Alt") {
        let parts = value8.data;
        return iter(parts).any((part) => this.$go(part, at, caps, then));
      } else if (value8?.variant === "Rep") {
        let inner = value8.data[0], min = value8.data[1], max = value8.data[2];
        return this.$rep(inner, min, max, 0, at, caps, then);
      } else if (value8?.variant === "Cap") {
        let n = value8.data[0], inner = value8.data[1];
        {
          let n9 = n, saved = caps[n9], found = this.$go(inner, at, caps, (end, caps10) => {
            let before = caps10[n9];
            if (caps10[n9] = [at, end], then(end, caps10))
              return !0;
            return caps10[n9] = before, !1;
          });
          if (!found)
            caps[n9] = saved;
          return found;
        }
      } else if (value8?.variant === "NotAhead") {
        let inner = value8.data;
        {
          let scratch = clone(caps);
          return !this.$go(inner, at, scratch, (arg11, arg12) => !0) && then(at, caps);
        }
      }
    }
    $seq(parts, at, caps, then) {
      let value13 = parts.length ? [parts[0], parts.slice(1)] : void 0;
      if (value13 == null)
        return then(at, caps);
      else if (value13 != null) {
        let first = value13[0], rest = value13[1];
        return this.$go(first, at, caps, (end, caps14) => this.$seq(rest, end, caps14, then));
      }
    }
    $rep(inner, min, max, done, at, caps, then) {
      if (is_none_or(max, (max15) => done < max15)) {
        if (this.$go(inner, at, caps, (end, caps16) => !equal(end, at) && this.$rep(inner, min, max, done + 1, end, caps16, then)))
          return !0;
      }
      return done >= min && then(at, caps);
    }
  }

  class Rule {
    pattern = "Ch";
    not_behind = void 0;
    caps = 0;
    convert = void 0;
    static new_(pattern, caps, convert17) {
      return Object.assign(new Rule, {
        pattern,
        not_behind: void 0,
        caps,
        convert: convert17
      });
    }
    $behind(pattern) {
      return this.not_behind = pattern, this;
    }
    $blocked(text, end) {
      let value18 = this.not_behind;
      if (value18 == null)
        return !1;
      let pattern = value18, matcher = Object.assign(new Matcher, { text });
      return range(0, end + 1).any((start) => {
        let caps = Array.from({ length: this.caps + 1 }, () => {
          return;
        });
        return matcher.$go(pattern, start, caps, (at, arg19) => equal(at, end));
      });
    }
    $replace_all(text, digits) {
      let chars2 = collect(chars(text)), matcher = Object.assign(new Matcher, { text: chars2 }), out = "", at = 0, copied = 0;
      while (at <= len(chars2)) {
        let caps = Array.from({ length: this.caps + 1 }, () => {
          return;
        }), end = void 0;
        if (!this.$blocked(chars2, at))
          matcher.$go(this.pattern, at, caps, (stop, arg20) => (end = stop, !0));
        let value21 = end;
        if (value21 == null) {
          at += 1;
          continue;
        }
        let end22 = value21, groups = collect(map(iter_once([at, end22]).chain(iter(caps).skip(1)), (range) => map(range, (arg23) => {
          let from = arg23[0], to = arg23[1];
          return joinText(iter(chars2.slice(from, to)));
        }) ?? []));
        out = extended(out, chars2.slice(copied, at)), out += this.convert(groups, digits), copied = end22, at = (() => {
          if (equal(end22, at))
            return end22 + 1;
          else
            return end22;
        })();
      }
      return out = extended(out, chars2.slice(Math.min(copied, len(chars2)), void 0)), out;
    }
  }

  class Kind {
    static ALL = ["Length", "Weight", "Temperature", "Speed"];
    $name() {
      let value24 = this;
      if (value24 === "Length")
        return "length";
      else if (value24 === "Weight")
        return "weight";
      else if (value24 === "Temperature")
        return "temperature";
      else if (value24 === "Speed")
        return "speed";
    }
  }

  // kit/settings.js
  function marker(old, new_) {
    return `kit.migrated.${old}.${new_}`;
  }
  function migrate(host, old_key, new_key, convert) {
    let mark = marker(old_key, new_key);
    {
      let value2 = read("storage.get", mark);
      if (value2?.variant === "Value" && value2.data === null)
        ;
      else if (value2?.variant === "Value")
        return "Nothing";
      else if (value2 === "Later")
        return "Later";
    }
    let old3;
    if (host.declares(old_key)) {
      let value4 = read("settings.get", old_key);
      if (value4?.variant === "Value" && (() => {
        let value = value4.data;
        return equal(value, host.default_of(old_key));
      })()) {
        let value = value4.data;
        old3 = null;
      } else if (value4?.variant === "Value")
        old3 = value4.data;
      else if (value4 === "Later")
        return "Later";
    } else {
      let value5 = read("storage.get", old_key);
      if (value5?.variant === "Value")
        old3 = value5.data;
      else if (value5 === "Later")
        return "Later";
    }
    let as_setting = host.declares(new_key) && !(() => {
      let value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget"))
        return !0;
      else
        return !1;
    })(), outcome7;
    {
      let value8 = [old3 == null, convert_value(old3, convert)];
      if (value8[0] === !0 || value8[0] === !1 && value8[1] == null)
        outcome7 = "Nothing";
      else if (value8[0] === !1 && value8[1] != null && (() => {
        let new_ = value8[1];
        return as_setting;
      })()) {
        let new_ = value8[1];
        {
          let value9 = read("settings.get", new_key);
          if (value9?.variant === "Value" && (() => {
            let now = value9.data;
            return now != null && !equal(now, host.default_of(new_key));
          })()) {
            let now = value9.data;
            outcome7 = "Kept";
          } else if (value9?.variant === "Value")
            host.set(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value9 === "Later")
            return "Later";
        }
      } else if (value8[0] === !1 && value8[1] != null) {
        let new_ = value8[1];
        {
          let value10 = read("storage.get", new_key);
          if (value10?.variant === "Value" && value10.data === null)
            host.put(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value10?.variant === "Value")
            outcome7 = "Kept";
          else if (value10 === "Later")
            return "Later";
        }
      }
    }
    return host.put(mark, !0), outcome7;
  }
  function convert_value(old, convert) {
    if (old == null)
      return;
    else
      return filter(convert(old), (new_) => new_ != null);
  }
  function read(method, key) {
    let value11 = call_send(method, { key });
    if (!failed(value11) && has(value11, "ok"))
      return { variant: "Value", data: value11.ok };
    else if (!failed(value11) && has(value11, "pending"))
      return "Later";
    else
      return { variant: "Value", data: null };
  }

  // packages/unit-converter/main.js
  var KINDS = ["length", "weight", "temperature", "speed"];
  function conversion(text, kinds, digits, to) {
    let kinds1 = collect(filter(iter(Kind.ALL), (kind) => contains(kinds, enumName(kind))));
    return convert(text, to, kinds1, digits);
  }
  var SECTIONS = [
    ["Converting", ["button", "auto", "digits"]],
    ["Kinds to convert", KINDS]
  ], MY_UNITS = [
    ["imperial", "Imperial"],
    ["metric", "Metric"]
  ];
  function page(to) {
    let words = collect(map(iter(MY_UNITS), (arg2) => arg2[1])), chosen = (find(iter(MY_UNITS), (arg3) => {
      let value = arg3[0];
      return equal(value, to);
    }) ?? MY_UNITS[0])[1], rows = [
      row([
        setting("My units", "The units you use and want things converted to. Imperial converts metric units into imperial, Metric the other way, as the original does.", segmented("seg.to", words, chosen))
      ])
    ];
    rows = extended(rows, sections(SECTIONS)), set_slot("settings.page", tree(rows));
  }

  class Converter {
    host = new Host;
    room = "";
    shown = Object.create(null);
    $open_room() {
      return clone(this.room);
    }
    $kinds() {
      return collect(map(filter(iter(KINDS), (kind) => this.host.boolean(kind)), (kind) => kind));
    }
    $run(text) {
      let kinds = this.$kinds(), kinds4 = collect(map(iter(kinds), as_str));
      return conversion(text, kinds4, integer(clamp(this.host.integer("digits"), 0, 6)), this.host.string("to"));
    }
    $draw() {
      if (this.host.boolean("button"))
        set_slot("message.actions", tree([row([icon_button("convert", "refresh", "Convert units")])]));
      else
        clear_slot("message.actions");
    }
    $show(message, text) {
      if (len(this.shown) >= 200)
        this.shown = clear(this.shown);
      let converted = this.$run(text);
      insert(this.shown, message, converted), redecorate();
    }
    $fetch(message) {
      let room = this.$open_room();
      if (is_empty(room))
        return;
      {
        let answer = this.host.ask("messages.get", { room, message }, `get:${message}`);
        if (answer != null)
          this.$got(message, answer);
      }
    }
    $got(message, answer) {
      let value6, value;
      if ((value6 = answer, has(value6, "ok")) && (value = value6.ok, !0)) {
        let text = filter(as_str(value?.body_raw), (text) => !is_empty(text)) ?? as_str(value?.body) ?? "";
        if (!is_empty(text))
          this.$show(message, text);
      }
    }
    $activate(_ctx, _activation) {
      try {
        this.host.load(yapfast_plugin_default);
        for (let item7 of items(KINDS)) {
          let kind = item7;
          migrate(this.host, "kinds", kind, (old) => {
            try {
              return split(requireValue(as_str(old)), ",").any((k) => eq_ignore_ascii_case(k.trim(), kind));
            } catch (error) {
              return propagate(error);
            }
          });
        }
        this.host.read_all(), page(this.host.string("to")), this.$draw();
        return;
      } catch (error) {
        return propagate(error);
      }
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        page(this.host.string("to")), this.$draw();
      for (let item8 of items(answers.replies)) {
        let tag = item8[0], answer = item8[1];
        {
          let message = strip_prefix(tag, "get:");
          if (message != null)
            this.$got(message, answer);
        }
      }
    }
    $event(_ctx, event) {
      {
        let value10;
        if (value10 = event, value10?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      {
        let value11, slot, id, value;
        if ((value11 = input, value11?.kind === "widget") && (slot = value11.slot, !0) && (id = value11.id, !0) && (value = value11.value, !0) && equal(slot, "settings.page")) {
          {
            let value12, to;
            if (equal(id, "seg.to") && (value12 = find(iter(MY_UNITS), (arg13) => {
              let words = arg13[1];
              return equal(words, as_str(value));
            }), value12 != null) && (to = value12[0], !0))
              this.host.set("to", to);
          }
          page(this.host.string("to"));
          return;
        }
      }
      {
        let value14, id, subject;
        if ((value14 = input, value14?.kind === "widget") && (id = value14.id, !0) && (subject = value14.subject, !0) && equal(id, "dismiss")) {
          let message = strip_prefix(subject, "e:") ?? subject;
          if (remove(this.shown, message) != null)
            redecorate();
          return;
        }
      }
      {
        let value15, id, subject;
        if ((value15 = input, value15?.kind === "widget") && (id = value15.id, !0) && (subject = value15.subject, !0) && equal(id, "convert"))
          this.$fetch(strip_prefix(subject, "e:") ?? subject);
      }
    }
    $command(_ctx, command) {
      try {
        return { notice: { text: this.$run(requireValue(command.options.text)) } };
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(request) {
      {
        let text = get(this.shown, request.message);
        if (text != null) {
          let tree2 = tree([
            row([muted(`${text} - `), small(link_button("dismiss", "Dismiss"))])
          ]);
          return Decoration.card(tree2).$into_answer();
        }
      }
      if (!this.host.boolean("auto") || is_empty(request.body))
        return;
      let text17;
      if (is_empty(request.body_raw))
        text17 = request.body;
      else
        text17 = request.body_raw;
      let converted = this.$run(text17);
      if (equal(converted, text17))
        return;
      return Decoration.annotation(converted, "muted").$into_answer();
    }
  }
  var plugin = new Converter;
  register({
    decorate(request) {
      return plugin.$decorate(request);
    },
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
