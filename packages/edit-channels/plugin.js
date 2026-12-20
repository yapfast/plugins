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

  // packages/edit-channels/main.js
  var exports_main = {};
  __export(exports_main, {
    Edit: () => Edit,
    Edits: () => Edits,
    Item: () => Item,
    Opts: () => Opts,
    SECTIONS: () => SECTIONS,
    channel_number: () => channel_number,
    mention_ids: () => mention_ids,
    plain: () => plain,
    plan: () => plan,
    swaps: () => swaps,
    widget_id: () => widget_id
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/edit-channels/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.edit-channels",
    name: "Edit Channels",
    version: "1.1.1",
    description: "Rename a channel, a category or a DM for your own eyes, and give it a colour. Right-click it and choose Local channel settings, or pick one on the plugin's page. The new name shows in the sidebar and for the channel's mentions in messages; Discord and everyone else keep seeing the real one, and Reset takes it back. A port of BetterDiscord's EditChannels.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/edit-channels",
    source: "https://github.com/yapfast/plugins/tree/main/packages/edit-channels",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "decorate", "event:room_selected"] },
    permissions: {
      capabilities: ["servers.read", "messages.read", "messages.filter", "channels.decorate", "ui.modify", "storage"]
    },
    menus: [
      { target: "channel", label: "Local channel settings", action: "edit", icon: "pencil" },
      { target: "channel", label: "Reset local channel settings", action: "reset", icon: "pencil-off" },
      { target: "thread", label: "Local channel settings", action: "edit", icon: "pencil" },
      { target: "thread", label: "Reset local channel settings", action: "reset", icon: "pencil-off" },
      { target: "group_dm", label: "Local channel settings", action: "edit", icon: "pencil" },
      { target: "group_dm", label: "Reset local channel settings", action: "reset", icon: "pencil-off" },
      { target: "category", label: "Local category settings", action: "edit", icon: "pencil" },
      { target: "category", label: "Reset local category settings", action: "reset", icon: "pencil-off" }
    ],
    settings: [
      { key: "h_general", type: "heading", label: "Look" },
      { key: "change_channel_name", type: "bool", label: "Colour the name", description: "The channel's, thread's or DM's name in the list, and a category's heading, in the colour you chose.", default: !0 },
      { key: "change_channel_icon", type: "bool", label: "Colour the channel icon", description: "A # mark in the colour you chose after the channel's name (the original colours the icon itself).", default: !0 },
      { key: "add_original_tooltip", type: "bool", label: "Add original tooltip", description: "Hovering over a renamed channel also says the name Discord gives it.", default: !0 },
      { key: "h_places", type: "heading", label: "Change channels in" },
      { key: "channel_list", type: "bool", label: "Channel and DM list", description: "The sidebar's channels, categories, threads and the DM list.", default: !0 },
      { key: "mentions", type: "bool", label: "Mentions", description: "A channel mentioned in a message reads with its new name. The mention becomes plain words, so it no longer opens the channel.", default: !0 }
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
  var keys = (x) => iter(Object.keys(x));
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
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
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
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
  var bytes = (x) => iter(bytesArray(x));
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  function records(data, Type) {
    return Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, hydrate(new Type, v)]));
  }
  var call_send = call;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var into_keys = keys;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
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
  function toggle(id, text12, checked) {
    return { kind: "toggle", id, text: clip(text12, 64), checked };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function color(id, value) {
    return { kind: "color", id, value: hex_colour(value) ?? "" };
  }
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
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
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
  function clear2(room) {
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

  // packages/edit-channels/main.js
  var SECTIONS = [
    ["Look", ["change_channel_icon", "add_original_tooltip"]],
    ["Change channels in", ["channel_list", "mentions"]]
  ];
  function plan(edits, items2, opts) {
    if (!opts.list)
      return [];
    let marks = [];
    for (let item1 of items(items2)) {
      let item = item1, edit = filter(get(edits, item.id), (edit) => !is_empty(edit)), inherited = and_then(filter(and_then(item.parent, (parent) => get(edits, parent)), (category) => category.inherit), (v) => v.$colour()), colour = and_then(edit, (v) => v.$colour()) ?? inherited, name = and_then(edit, (item) => item.$name());
      if (name == null && (colour == null || item.category && !opts.name_colour))
        continue;
      let mark = RowMark.room(item.id);
      {
        let name3 = name;
        if (name3 != null) {
          if (mark = mark.$name(name3), opts.tooltip && !equal(name3, item.name) && !is_empty(item.name))
            mark = mark.$tooltip(`Originally ${item.name}`);
        }
      }
      {
        let value4, colour5;
        if ((value4 = [opts.name_colour, colour], value4[0] === !0 && value4[1] != null) && (colour5 = value4[1], !0))
          mark = mark.$colour(colour5);
      }
      {
        let value6, colour7;
        if ((value6 = [opts.colour, colour, item.category], value6[0] === !0 && value6[1] != null && value6[2] === !1) && (colour7 = value6[1], !0))
          mark = mark.$badge(MemberBadge.new_("", "normal").$icon("hash").$colour(colour7).$look("Plain"));
      }
      marks = append(marks, mark);
    }
    return marks;
  }
  function mention_ids(text) {
    let found = [], rest = text;
    {
      let value8, at;
      while ((value8 = find(rest, "<#"), value8 != null) && (at = value8, !0)) {
        rest = rest.slice(at + 2, void 0);
        {
          let end = find(rest, ">");
          if (end != null) {
            let id = rest.slice(0, end);
            if (!is_empty(id) && bytes(id).all((b) => is_ascii_digit(b)) && !contains(found, id))
              found = append(found, id);
            rest = rest.slice(end, void 0);
          }
        }
      }
    }
    return found;
  }
  function plain(name) {
    let out = "";
    for (let item10 of items(chars(name))) {
      let c = item10;
      if (contains("\\*_~`|>[]()#", c))
        out = append(out, "\\");
      out = append(out, c);
    }
    return out;
  }
  function swaps(body_raw, names) {
    try {
      return collect(iter(mention_ids(body_raw)).filter_map((id) => {
        try {
          return TextSwap.new_(`<#${id}>`, `#${plain(requireValue(get(names, id)))}`);
        } catch (error) {
          return propagate(error);
        }
      }).take(TextSwap.MAX));
    } catch (error) {
      return propagate(error);
    }
  }
  function channel_number(room) {
    return rsplit(room, ":").next() ?? room;
  }
  function widget_id(item) {
    return replace(item, "@", "_");
  }

  class Edit {
    name = "";
    colour = "";
    inherit = !1;
    $name() {
      let name = this.name.trim();
      return !is_empty(name) ? (() => clip(name, RowMark.NAME_CHARS))() : void 0;
    }
    $colour() {
      return own_colour(this.colour);
    }
    $is_empty() {
      return this.$name() == null && this.$colour() == null && !this.inherit;
    }
    $summary() {
      let parts = [];
      {
        let value11, name;
        if ((value11 = this.$name(), value11 != null) && (name = value11, !0))
          parts = append(parts, `Name ${clip(name, 32)}`);
      }
      {
        let value12, colour;
        if ((value12 = this.$colour(), value12 != null) && (colour = value12, !0))
          parts = append(parts, colour);
      }
      if (this.inherit)
        parts = append(parts, "colours its channels");
      return parts.join(" · ");
    }
  }

  class Item {
    id = "";
    name = "";
    category = !1;
    parent = void 0;
    place = "";
  }

  class Opts {
    list = !1;
    colour = !1;
    name_colour = !1;
    tooltip = !1;
  }

  class Edits {
    host = new Host;
    items = [];
    editing = void 0;
    confirming = !1;
    marked = [];
    picked = "";
    page_open = !1;
    $edits() {
      return records(this.host.get("edits"), Edit);
    }
    $save(edits) {
      this.host.put("edits", edits);
    }
    $item(id) {
      return find(iter(this.items), (item) => equal(item.id, id));
    }
    $name_of(id) {
      return otherwise(filter(map(this.$item(id), (item) => clone(item.name)), (name) => !is_empty(name)), () => "The channel");
    }
    $opts() {
      return Object.assign(new Opts, {
        list: this.host.boolean("channel_list"),
        colour: this.host.boolean("change_channel_icon"),
        name_colour: this.host.boolean("change_channel_name"),
        tooltip: this.host.boolean("add_original_tooltip")
      });
    }
    $list() {
      try {
        let value13 = Request.new_("rooms.list", {}).$call();
        if (!(has(value13, "ok") && Array.isArray(value13.ok)))
          return;
        let list = value13.ok, servers14;
        {
          let value15 = Request.new_("servers.list", {}).$call();
          if (has(value15, "ok") && Array.isArray(value15.ok)) {
            let list16 = value15.ok;
            servers14 = collect(iter(list16).filter_map((s) => {
              try {
                return [requireValue(as_str(s?.id)), requireValue(as_str(s?.name))];
              } catch (error) {
                return propagate(error);
              }
            }));
          } else
            servers14 = Object.create(null);
        }
        let items2 = [], seen = [];
        for (let item17 of items(list)) {
          let room = item17, value18 = [as_str(room?.id), as_str(room?.name)];
          if (!(value18[0] != null && value18[1] != null))
            continue;
          let id = value18[0], name = value18[1], direct = as_bool(room?.dm) ?? !1;
          items2 = append(items2, Object.assign(new Item, {
            id,
            name,
            category: !1,
            parent: map(as_str(room?.category_id), to_owned),
            place: (() => {
              if (direct)
                return "Direct messages";
              else
                return otherwise(clone(and_then(as_str(room?.server), (id19) => get(servers14, id19))), () => "A server");
            })()
          }));
          {
            let value20, category, label;
            if ((value20 = [as_str(room?.category_id), as_str(room?.category_name)], value20[0] != null && value20[1] != null) && (category = value20[0], !0) && (label = value20[1], !0) && insert(seen, category))
              items2 = append(items2, Object.assign(new Item, {
                id: category,
                name: label,
                category: !0,
                parent: void 0,
                place: "Category"
              }));
          }
        }
        this.items = items2;
      } catch (error) {
        return propagate(error);
      }
    }
    $apply() {
      let edits = this.$edits(), marks = plan(edits, this.items, this.$opts()), now = [];
      for (let item21 of items(marks)) {
        let mark = item21;
        if (mark.$send()) {
          let id = as_str(mark.$request().payload?.room);
          if (id != null)
            insert(now, id);
        }
      }
      for (let item23 of items(take(this.marked, (next) => this.marked = next))) {
        let id = item23;
        if (!contains(now, id))
          clear2(id).$done();
      }
      this.marked = now, redecorate();
    }
    $label_of(item) {
      let same = filter(iter(this.items), (other) => equal(other.name, item.name) && equal(other.category, item.category)).count() > 1, kind24;
      if (item.category)
        kind24 = "Category";
      else
        kind24 = "";
      {
        let value25 = [same, is_empty(kind24)];
        if (value25[0] === !0)
          return `${item.name} · ${item.place}`;
        else if (value25[0] === !1 && value25[1] === !0)
          return clone(item.name);
        else if (value25[0] === !1 && value25[1] === !1)
          return `${item.name} · ${kind24}`;
      }
    }
    $page() {
      let edits = this.$edits(), rows = [
        row([
          muted("Changes are on this computer only. The new name shows in the sidebar and where the channel is mentioned.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS));
      let changed = collect(filter(iter(edits), (arg26) => {
        let edit = arg26[1];
        return !is_empty(edit);
      })), caption27;
      if (is_empty(changed))
        caption27 = "Changed Channels";
      else
        caption27 = `Changed Channels · ${len(changed)}`;
      if (rows = append(rows, row([caption(caption27)])), is_empty(changed))
        rows = append(rows, row([
          empty_state("pencil", "No channel changed yet", "Pick one below, or right-click a channel and choose Local channel settings.")
        ]));
      for (let item28 of items(changed)) {
        let id = item28[0], edit = item28[1], name = otherwise(map(this.$item(id), (item) => this.$label_of(item)), () => `Channel ${channel_number(id)}`), wid = widget_id(id);
        rows = append(rows, row([
          list_row("", name, edit.$summary(), !1, [
            small(ghost(`open.${wid}`, "Edit")),
            small(ghost(`remove.${wid}`, "Remove"))
          ])
        ]));
      }
      if (!is_empty(this.items)) {
        let options = collect(map(iter(this.items), (item) => [this.$label_of(item), ""])), value = map(this.$item(this.picked), (item) => this.$label_of(item)) ?? "";
        rows = append(rows, row([caption("Edit a channel")])), rows = append(rows, row([
          picker_with_icons("pick", "Channel, category or DM", options, value),
          primary("edit_picked", "Edit")
        ]));
      }
      if (!is_empty(changed))
        rows = append(rows, row([
          setting("Reset all", "Every changed channel goes back to how Discord shows it.", small(danger("reset_all", "Reset")))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $dialog() {
      let value29 = this.editing;
      if (value29 == null)
        return;
      let id = value29[0], edit = value29[1], original = this.$name_of(id), category = is_some_and(this.$item(id), (item) => item.category) || this.$category_target(id), rows = [
        row([
          title((() => {
            if (category)
              return "Local category settings";
            else
              return "Local channel settings";
          })())
        ]),
        row([muted(original)])
      ];
      if (rows = extended(rows, group((() => {
        if (category)
          return "Category Name";
        else
          return "Channel Name";
      })(), [row([input("name", clip(original, 64), edit.name)])])), rows = extended(rows, group("Colour", [
        row([color("colour", edit.colour)]),
        row([muted("The name in this colour in the list, and a # mark after it.")])
      ])), category)
        rows = append(rows, row([toggle("inherit", "Colour its channels the same", edit.inherit)])), rows = append(rows, row([muted("A channel with no colour of its own takes this one.")]));
      rows = append(rows, end_buttons([danger("reset", "Reset"), primary("save", "Save")])), dialog(tree(rows));
    }
    $category_target(id) {
      return iter(this.items).any((item) => item.category && equal(item.id, id));
    }
    $open(id, category) {
      if (is_empty(id))
        return;
      if (this.confirming = !1, this.$item(id) == null)
        this.$list();
      if (this.$item(id) == null) {
        let value30, room;
        if ((value30 = Request.new_("rooms.get", { room: id }).$call(), has(value30, "ok")) && (room = value30.ok, !0)) {
          let name = as_str(room?.name) ?? "";
          this.items = append(this.items, Object.assign(new Item, {
            id,
            name,
            category: category || (as_bool(room?.category) ?? !1),
            parent: map(as_str(room?.category_id), to_owned),
            place: ""
          }));
        }
      }
      let edit = clone(get(this.$edits(), id)) ?? new Edit;
      this.editing = [id, edit], this.$dialog();
    }
    $remove(id) {
      let edits = this.$edits(), had = remove(edits, id) != null;
      if (had)
        this.$save(edits), this.$apply();
      return had;
    }
    $redraw() {
      if (this.page_open)
        this.$page();
    }
    $id_of_widget(wid) {
      return find(map(iter(this.items), (item) => clone(item.id)).chain(into_keys(this.$edits())), (id) => equal(widget_id(id), wid));
    }
    $decorate(request) {
      if (!this.host.boolean("mentions") || !contains(request.body_raw, "<#"))
        return;
      let names = dictionary(map(filter(iter(this.$edits()), (arg32) => arg32[1].$name() != null), (arg31) => {
        let id = arg31[0], edit = arg31[1];
        return [channel_number(id), edit.$name() ?? ""];
      })), replace = swaps(request.body_raw, names);
      return Object.assign(new Decoration, { replace }).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$list(), this.$apply(), this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$apply(), this.$page();
    }
    $event(_ctx, _event) {
      this.$list(), this.$apply();
      return;
    }
    $input(_ctx, input) {
      let value33 = input;
      if (value33?.kind === "menu") {
        let { action, target } = value33;
        {
          let category = this.$category_target(target);
          {
            let value34 = as_str(action);
            if (value34 === "edit")
              this.$open(target, category);
            else if (value34 === "reset")
              if (this.$remove(target))
                this.$redraw(), toast(`Reset ${this.$name_of(target)}`);
              else
                toast("Nothing to reset here");
          }
        }
      } else if (value33?.kind === "widget" && (() => {
        let { slot, id, value } = value33;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value33;
        if (equal(id, "#opened"))
          this.page_open = !0, this.$list(), this.$page();
        else if (equal(id, "pick"))
          this.picked = map(find(iter(this.items), (item) => equal(this.$label_of(item), value)), (item) => clone(item.id)) ?? "";
        else if (equal(id, "edit_picked")) {
          let picked = clone(this.picked), category = is_some_and(this.$item(picked), (item) => item.category);
          this.$open(picked, category);
        } else if (equal(id, "reset_all"))
          this.editing = void 0, this.confirming = !0, dialog(tree([
            row([title("Reset all")]),
            row([text("Are you sure you want to reset all Channels?")]),
            dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger")
          ]));
        else {
          let wid = strip_prefix(id, "open.");
          if (wid != null) {
            let room = this.$id_of_widget(wid);
            if (room != null) {
              let category = is_some_and(this.$item(room), (item) => item.category);
              this.$open(room, category);
            }
          } else {
            let wid = strip_prefix(id, "remove.");
            if (wid != null) {
              {
                let room = this.$id_of_widget(wid);
                if (room != null)
                  this.$remove(room);
              }
              this.$page();
            }
          }
        }
      } else if (value33?.kind === "widget" && (() => {
        let { slot, id } = value33;
        return equal(slot, "dialog") && this.confirming;
      })()) {
        let { slot, id } = value33;
        if (this.confirming = !1, clear_slot("dialog"), equal(id, "reset_all_yes"))
          this.$save(Object.create(null)), this.$apply(), this.$page(), toast("Reset every changed channel");
      } else if (value33?.kind === "widget" && (() => {
        let { slot, id, value } = value33;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value33;
        {
          let value39 = this.editing;
          if (value39 == null)
            return;
          let room = value39[0], edit = value39[1];
          {
            let value40 = as_str(id);
            if (value40 === "name")
              edit.name = value;
            else if (value40 === "colour") {
              let colour = hex_colour(value);
              if (colour != null)
                edit.colour = colour;
              else if (is_empty(value.trim()))
                edit.colour = clear(edit.colour);
            } else if (value40 === "inherit")
              edit.inherit = !edit.inherit, this.$dialog();
            else if (value40 === "save" || value40 === "reset") {
              let value42 = [clone(room), clone(edit)], room43 = value42[0], edit44 = value42[1], edits = this.$edits(), saved = equal(id, "save") && !is_empty(edit44);
              if (saved)
                insert(edits, clone(room43), edit44);
              else
                remove(edits, room43);
              this.$save(edits), this.editing = void 0, clear_slot("dialog"), this.$apply(), this.$page();
              let name = this.$name_of(room43);
              toast((() => {
                if (saved)
                  return `Saved ${name}'s Local channel settings`;
                else
                  return `Reset ${name}`;
              })());
            }
          }
        }
      } else if (value33?.kind === "dismissed" && (() => {
        let slot = value33.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value33.slot;
        this.editing = void 0, this.confirming = !1;
      }
    }
  }
  var plugin = new Edits;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
