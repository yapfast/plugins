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

  // packages/pin-dms/main.js
  var exports_main = {};
  __export(exports_main, {
    AUTO_GROUPS: () => AUTO_GROUPS,
    BAND: () => BAND,
    BATCH: () => BATCH,
    Category: () => Category,
    DEFAULT_COLOUR: () => DEFAULT_COLOUR,
    Dm: () => Dm,
    FIRST: () => FIRST,
    GAP_MS: () => GAP_MS,
    Opts: () => Opts,
    Pins: () => Pins,
    SECTIONS: () => SECTIONS,
    category_of: () => category_of,
    is_dm: () => is_dm,
    listed: () => listed,
    move_category: () => move_category,
    move_dm: () => move_dm,
    next_id: () => next_id,
    pin: () => pin,
    plain_count: () => plain_count,
    plan: () => plan,
    room_of: () => room_of,
    short: () => short,
    unpin: () => unpin
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/pin-dms/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.pin-dms",
    name: "Pin DMs",
    version: "1.1.3",
    description: "Pin direct messages and group chats into named, coloured categories at the top of your DM list. Right-click a DM and choose Pin DM to pin it, move it, or start a category; each pinned DM carries its category as a badge, with an Unpin button under the pointer, and a category can fold down to its first DM. Order a category by the last message or by hand, fold the other DMs away, and manage everything on the plugin's page. A port of PinDMs (Vencord, Equicord, BetterDiscord).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/pin-dms",
    source: "https://github.com/yapfast/plugins/tree/main/packages/pin-dms",
    script: "plugin.js",
    activation: { on: ["startup", "menu", "event:message_create"] },
    permissions: {
      capabilities: ["servers.read", "messages.read", "channels.decorate", "ui.modify", "storage"]
    },
    menus: [
      { target: "group_dm", label: "Pin DM", action: "pin", icon: "pin" }
    ],
    settings: [
      { key: "h_order", type: "heading", label: "Order" },
      {
        key: "pin_order",
        type: "select",
        label: "Order pinned DMs by",
        description: "Which order the DMs of a category are listed in. Custom: move them from the DM's menu or this page.",
        default: "last_message",
        options: [
          { value: "last_message", label: "Most recent message" },
          { value: "custom", label: "Custom" }
        ]
      },
      {
        key: "new_pin_position",
        type: "select",
        label: "A new pin goes",
        description: "Where a DM you pin lands in a category's own order, as BetterDiscord puts it first and Vencord last.",
        default: "bottom",
        options: [
          { value: "bottom", label: "To the end" },
          { value: "top", label: "To the start" }
        ],
        when: { show: { setting: "pin_order", is: "custom" } }
      },
      { key: "h_rows", type: "heading", label: "On a pinned DM" },
      { key: "headings", type: "bool", label: "A heading for each category", description: "The DM home groups a category's DMs under a heading of its name, as the original's collapsible headers; the heading folds as a category's does. Off, the DMs are only sorted together.", default: !0 },
      { key: "show_category", type: "bool", label: "Name the category on every pinned DM", description: "A badge in the category's colour after each pinned DM's name, beside the heading drawn in that colour. Off with headings, no badge; off without, only the first DM of a category carries it.", default: !1 },
      {
        key: "badge_look",
        type: "select",
        label: "The category's badge",
        default: "tint",
        options: [
          { value: "tint", label: "Tinted" },
          { value: "solid", label: "Solid" },
          { value: "plain", label: "Words only" }
        ]
      },
      { key: "channel_amount", type: "bool", label: "Show how many DMs a category holds", description: "A count badge on the first DM of each category.", default: !0 },
      { key: "unread_amount", type: "bool", label: "Show the unread mentions of a category", description: "The mentions across the category's DMs, on its first DM.", default: !0 },
      { key: "unpin_button", type: "bool", label: "An unpin button on pinned DMs", description: "Shown while the pointer is on the row.", default: !0 },
      { key: "fold_button", type: "bool", label: "A fold button on a category's first DM", description: "Folds the category down to that DM, or opens it again. The open DM always shows.", default: !0 },
      { key: "h_rest", type: "heading", label: "The other DMs" },
      { key: "can_collapse_dm_section", type: "bool", label: "Let the other DMs be folded away", description: "Adds a switch below, and a row in the Pin DM window, that hides every DM that is not pinned. The open DM always shows.", default: !1 },
      { key: "dm_section_collapsed", type: "bool", label: "Fold the other DMs away", default: !1, when: { show: { setting: "can_collapse_dm_section", is: !0 } } },
      { key: "group_category", type: "bool", label: "A category of group chats", description: "Every group chat that is not pinned goes in a category of its own, as BetterDiscord's predefined Groups.", default: !1 },
      { key: "group_category_name", type: "string", label: "Its name", default: "Groups", max_length: 16, when: { show: { setting: "group_category", is: !0 } } },
      { key: "h_load", type: "heading", label: "Loading" },
      { key: "fetch_recent", type: "bool", label: "Look up the last message of each pinned DM at start", description: "One message each, five at a time, three seconds apart, so Most recent message order is right from the start. Off, it follows messages that arrive while Yapfast runs.", default: !0 }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x), unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  function swap(x, a, b) {
    [x[a], x[b]] = [x[b], x[a]];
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
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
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
  var SLOT = "channel.rows";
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

  class RowPress {
    button = "";
    room = "";
    person = void 0;
    static of(input) {
      let value9 = input;
      if (value9?.kind === "widget" && (() => {
        let { slot, id, value, subject } = value9;
        return equal(slot, SLOT);
      })()) {
        let { slot, id, value, subject } = value9;
        return Object.assign(new RowPress, {
          button: clone(id),
          room: clone(subject),
          person: !is_empty(value) ? (() => clone(value))() : void 0
        });
      } else
        return;
    }
  }

  // packages/pin-dms/main.js
  var SECTIONS = [
    ["Order", ["pin_order", "new_pin_position"]],
    [
      "On a pinned DM",
      [
        "headings",
        "show_category",
        "badge_look",
        "channel_amount",
        "unread_amount",
        "unpin_button",
        "fold_button"
      ]
    ],
    [
      "The other DMs",
      ["can_collapse_dm_section", "dm_section_collapsed", "group_category", "group_category_name"]
    ],
    ["Loading", ["fetch_recent"]]
  ], BAND = 1000, FIRST = 25, BATCH = 5, GAP_MS = 3000, DEFAULT_COLOUR = "#99aab5", AUTO_GROUPS = "auto:groups";
  function is_dm(room) {
    return starts_with(room, "discord:@me:");
  }
  function short(room) {
    return rsplit(room, ":").next() ?? room;
  }
  function room_of(short1) {
    return `discord:@me:${short1}`;
  }
  function next_id(categories) {
    try {
      return `c${(iter(categories).filter_map((c) => {
        try {
          return ok(parse(requireValue(strip_prefix(c.id, "c"))));
        } catch (error) {
          return propagate(error);
        }
      }).max() ?? 0) + 1}`;
    } catch (error) {
      return propagate(error);
    }
  }
  function category_of(categories, room) {
    return iter(categories).position((c) => iter(c.dms).any((d) => equal(d, room)));
  }
  function pin(categories, room, category, top) {
    if (!iter(categories).any((c) => equal(c.id, category)))
      return !1;
    unpin(categories, room);
    let value2 = find(iter(categories), (c) => equal(c.id, category));
    if (value2 == null)
      return !1;
    let target = value2;
    if (top)
      insert(target.dms, 0, room);
    else
      target.dms = append(target.dms, room);
    return target.collapsed = !1, !0;
  }
  function unpin(categories, room) {
    let had = !1;
    for (let item3 of items(iter(categories))) {
      let category = item3, before = len(category.dms);
      retain(category.dms, (d) => !equal(d, room)), had |= !equal(len(category.dms), before);
    }
    return had;
  }
  function move_dm(categories, room, step) {
    let value4 = find(iter(categories), (c) => iter(c.dms).any((d) => equal(d, room)));
    if (value4 == null)
      return !1;
    let category = value4, at = iter(category.dms).position((d) => equal(d, room)) ?? 0, to = integer(at) + Number(step);
    if (to < 0 || integer(to) >= len(category.dms))
      return !1;
    return swap(category.dms, at, integer(to)), !0;
  }
  function move_category(categories, id, step) {
    let value5 = iter(categories).position((c) => equal(c.id, id));
    if (value5 == null)
      return !1;
    let at = value5, to = integer(at) + Number(step);
    if (to < 0 || integer(to) >= len(categories))
      return !1;
    return swap(categories, at, integer(to)), !0;
  }
  function listed(category, last, by_last) {
    let dms = clone(category.dms);
    if (by_last)
      sort_by_key(dms, (room) => -(get(last, room) ?? 0));
    return dms;
  }
  function plain_count(n, word) {
    if (equal(n, 1))
      return `1 ${word}`;
    else
      return `${n} ${word}s`;
  }
  function plan(categories, dms, last, auto_folded, opts) {
    let by_id = dictionary(map(iter(dms), (dm) => [as_str(dm.id), dm])), all = clone(categories), pinned = unique(iter(categories).flat_map((c) => map(iter(c.dms), as_str)));
    {
      let name = opts.groups;
      if (name != null) {
        let rooms = collect(map(filter(iter(dms), (dm) => dm.group && !contains(pinned, as_str(dm.id))), (dm) => clone(dm.id)));
        if (!is_empty(rooms))
          all = append(all, Object.assign(new Category, {
            id: AUTO_GROUPS,
            name: clone(name),
            colour: "",
            collapsed: auto_folded,
            dms: rooms
          }));
      }
    }
    let marks = [], in_a_category = [];
    for (let item7 of items(iter(all).enumerate())) {
      let index = item7[0], category = item7[1], automatic = equal(category.id, AUTO_GROUPS), shown = collect(filter(iter(listed(category, last, opts.last_message && !automatic)), (room) => contains_key(by_id, as_str(room)))), colour8;
      if (is_empty(category.colour))
        colour8 = DEFAULT_COLOUR;
      else
        colour8 = category.colour;
      let mentions = map(iter(shown).filter_map((room) => get(by_id, as_str(room))), (dm) => dm.mentions).sum();
      for (let item9 of items(iter(shown).enumerate())) {
        let place = item9[0], room = item9[1];
        insert(in_a_category, clone(room));
        let first = equal(place, 0), mark = RowMark.room(room).$order(integer(index) * BAND + integer(place)).$hidden(category.collapsed && !first);
        if (opts.headings)
          mark = mark.$section(category.name).$section_colour(colour8);
        if (opts.show_category || first && !opts.headings)
          mark = mark.$badge(MemberBadge.new_(category.name, "normal").$colour(colour8).$look(opts.look));
        if (first) {
          if (category.collapsed)
            mark = mark.$badge(MemberBadge.new_(`+${len(shown) - 1}`, "muted").$look("Plain").$icon("pin"));
          else if (opts.amount)
            mark = mark.$badge(MemberBadge.new_(to_string(len(shown)), "muted").$look("Plain").$icon("pin"));
          if (opts.unread && mentions > 0)
            mark = mark.$badge(MemberBadge.new_(to_string(mentions), "danger").$icon("at"));
          if (opts.fold_button) {
            let value10 = (() => {
              if (category.collapsed)
                return ["chevron-right", "Open the category"];
              else
                return ["chevron-left", "Fold the category"];
            })(), icon = value10[0], label = value10[1];
            mark = mark.$button("fold", icon, label);
          }
        }
        if (opts.unpin_button && !automatic)
          mark = mark.$button("unpin", "pin-off", "Unpin DM");
        let own11;
        if (automatic)
          own11 = "Not pinned";
        else
          own11 = `${place + 1} of ${len(shown)}`;
        mark = mark.$tooltip(`${category.name} · ${plain_count(len(shown), "DM")}
${own11}`), marks = append(marks, mark);
      }
    }
    if (opts.fold_rest)
      for (let item12 of items(dms)) {
        let dm = item12;
        if (!contains(in_a_category, dm.id))
          marks = append(marks, RowMark.room(dm.id).$hidden(!0));
      }
    return marks;
  }

  class Category {
    id = "";
    name = "";
    colour = "";
    collapsed = !1;
    dms = [];
  }

  class Dm {
    id = "";
    name = "";
    group = !1;
    mentions = 0;
  }

  class Opts {
    last_message = !1;
    show_category = !1;
    amount = !1;
    unread = !1;
    unpin_button = !1;
    fold_button = !1;
    look = new BadgeLook;
    fold_rest = !1;
    groups = void 0;
    headings = !1;
    static default_() {
      return Object.assign(new Opts, {
        last_message: !0,
        show_category: !0,
        amount: !0,
        unread: !0,
        unpin_button: !0,
        fold_button: !0,
        look: "Tint",
        fold_rest: !1,
        groups: void 0,
        headings: !0
      });
    }
  }

  class Pins {
    host = new Host;
    dms = [];
    last = Object.create(null);
    queue = [];
    marked = [];
    dialog = "None";
    started = !1;
    page_open = !1;
    static default_() {
      return Object.assign(new Pins, {
        host: new Host,
        dms: [],
        last: Object.create(null),
        queue: [],
        marked: [],
        dialog: "None",
        started: !1,
        page_open: !1
      });
    }
    $categories() {
      return this.host.get("categories") ?? [];
    }
    $save(categories) {
      this.host.put("categories", clone(categories));
    }
    $auto_folded() {
      return this.host.get("auto_folded") ?? !1;
    }
    $opts() {
      let name = this.host.string("group_category_name");
      return Object.assign(new Opts, {
        last_message: !equal(this.host.string("pin_order"), "custom"),
        show_category: this.host.boolean("show_category"),
        amount: this.host.boolean("channel_amount"),
        unread: this.host.boolean("unread_amount"),
        unpin_button: this.host.boolean("unpin_button"),
        fold_button: this.host.boolean("fold_button"),
        look: BadgeLook.parse(this.host.string("badge_look")) ?? "Tint",
        fold_rest: this.host.boolean("can_collapse_dm_section") && this.host.boolean("dm_section_collapsed"),
        groups: this.host.boolean("group_category") ? (() => {
          if (is_empty(name.trim()))
            return "Groups";
          else
            return name;
        })() : void 0,
        headings: this.host.boolean("headings")
      });
    }
    $name_of(room) {
      return otherwise(filter(map(find(iter(this.dms), (dm) => equal(dm.id, room)), (dm) => clone(dm.name)), (name) => !is_empty(name)), () => "This DM");
    }
    $list_dms() {
      try {
        let value13, list;
        if ((value13 = Request.new_("rooms.list", {}).$call(), has(value13, "ok") && Array.isArray(value13.ok)) && (list = value13.ok, !0))
          this.dms = collect(filter(iter(list), (room) => as_bool(room?.dm) ?? !1).filter_map((room) => {
            try {
              return Object.assign(new Dm, {
                id: requireValue(as_str(room?.id)),
                name: as_str(room?.name) ?? "",
                group: as_bool(room?.group) ?? !1,
                mentions: as_u64(room?.mentions) ?? 0
              });
            } catch (error) {
              return propagate(error);
            }
          }));
      } catch (error) {
        return propagate(error);
      }
    }
    $apply() {
      this.$list_dms();
      let marks = plan(this.$categories(), this.dms, this.last, this.$auto_folded(), this.$opts()), now = [];
      for (let item14 of items(marks)) {
        let mark = item14;
        if (mark.$send()) {
          let value15, room;
          if ((value15 = as_str(mark.$request().payload?.room), value15 != null) && (room = value15, !0))
            now = append(now, room);
        }
      }
      for (let item16 of items(take(this.marked, (next) => this.marked = next))) {
        let room = item16;
        if (!contains(now, room))
          clear2(room).$done();
      }
      this.marked = now;
    }
    $next_batch() {
      let take = Math.min(BATCH, len(this.queue));
      for (let item17 of items(collect(drain(this.queue, range(0, take))))) {
        let room = item17;
        {
          let answer = this.host.ask("messages.history", { room, limit: 1 }, `h:${room}`);
          if (answer != null)
            this.$keep(room, answer);
        }
      }
      if (!is_empty(this.queue))
        timers_after(GAP_MS, "batch");
    }
    $keep(room, answer) {
      let value19, list, value20, at;
      if ((value19 = answer, has(value19, "ok") && Array.isArray(value19.ok)) && (list = value19.ok, !0) && (value20 = and_then(last(list), (message) => as_u64(message?.at)), value20 != null) && (at = value20, !0)) {
        let known = entry(this.last, room).$or_insert(0);
        known = Math.max(known, at);
      }
    }
    $redraw() {
      if (this.page_open)
        this.$page();
      {
        let value21, room;
        if ((value21 = this.dialog, value21?.variant === "Pin") && (room = value21.data, !0))
          this.$pin_dialog(room);
      }
    }
    $close() {
      this.dialog = "None", clear_slot("dialog");
    }
    $pin_dialog(room) {
      let categories = this.$categories(), name = this.$name_of(room), rows = [row([title("Pin DM")]), row([muted(name)])], current = category_of(categories, room), custom = equal(this.host.string("pin_order"), "custom");
      {
        let value22 = current;
        if (value22 != null) {
          let at = value22;
          {
            let category = categories[at];
            if (rows = append(rows, row([icon_text("pin", `Pinned in ${category.name}`)])), custom) {
              let place = iter(category.dms).position((d) => equal(d, room)) ?? 0;
              rows = append(rows, row([
                enabled(secondary("up", "Move up"), place > 0),
                enabled(secondary("down", "Move down"), place + 1 < len(category.dms))
              ]));
            }
            let others = collect(filter(iter(categories), (c) => !equal(c.id, category.id)));
            if (!is_empty(others)) {
              rows = append(rows, row([caption("Move to")]));
              for (let item23 of items(others)) {
                let other = item23;
                rows = append(rows, row([
                  list_row("", other.name, plain_count(len(other.dms), "DM"), !1, [
                    small(secondary(`pin.${other.id}`, "Move here"))
                  ])
                ]));
              }
            }
            rows = append(rows, row([danger("unpin", "Unpin DM")]));
          }
        } else if (value22 == null) {
          rows = append(rows, row([caption("Pin to")]));
          for (let item24 of items(categories)) {
            let category = item24;
            rows = append(rows, row([
              list_row("", category.name, plain_count(len(category.dms), "DM"), !1, [
                small(secondary(`pin.${category.id}`, "Pin here"))
              ])
            ]));
          }
          rows = append(rows, row([primary("new", "Add category")]));
        }
      }
      if (this.host.boolean("can_collapse_dm_section")) {
        let folded = this.host.boolean("dm_section_collapsed");
        rows = append(rows, row([
          secondary("rest", (() => {
            if (folded)
              return "Show the other DMs";
            else
              return "Fold the other DMs away";
          })())
        ]));
      }
      rows = append(rows, end_buttons([ghost("close", "Done")])), dialog(tree(rows));
    }
    $form_dialog() {
      let value25 = this.dialog;
      if (value25?.variant !== "Form")
        return;
      let { room, edit, name, colour } = value25, title26;
      if (edit != null)
        title26 = "Edit Category";
      else
        title26 = "New Category";
      let rows = [row([title(title26)])];
      {
        let room28 = room;
        if (room28 != null)
          rows = append(rows, row([muted(`Pins ${this.$name_of(room28)}`)]));
      }
      rows = extended(rows, group("Name", [row([input("name", "Category name", name)])])), rows = extended(rows, group("Colour", [row([color("colour", colour)])]));
      let label29;
      if (edit != null)
        label29 = "Save";
      else
        label29 = "Create";
      rows = append(rows, dialog_buttons(["cancel", "Cancel"], ["save", label29], "primary")), dialog(tree(rows));
    }
    $open_form(room, edit) {
      let categories = this.$categories(), value31 = (() => {
        let value30 = and_then(edit, (id) => find(iter(categories), (c) => equal(c.id, id)));
        if (value30 != null) {
          let category = value30;
          return [
            clone(category.name),
            (() => {
              if (is_empty(category.colour))
                return DEFAULT_COLOUR;
              else
                return clone(category.colour);
            })()
          ];
        } else if (value30 == null)
          return [`Pin Category ${len(categories) + 1}`, DEFAULT_COLOUR];
      })(), name = value31[0], colour = value31[1];
      this.dialog = { variant: "Form", ...{ room, edit, name, colour } }, this.$form_dialog();
    }
    $page() {
      let categories = this.$categories(), custom = equal(this.host.string("pin_order"), "custom"), rows = [
        row([
          muted("Right-click a DM and choose Pin DM, or start a category here. Each category is a heading on the DM home, with its DMs under it.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS));
      let caption32;
      if (is_empty(categories))
        caption32 = "Categories";
      else
        caption32 = `Categories · ${len(categories)}`;
      if (rows = append(rows, row([caption(caption32)])), is_empty(categories))
        rows = append(rows, row([
          empty_state("pin", "Nothing pinned yet", "Right-click a DM and choose Pin DM, or start a category below.")
        ]));
      for (let item33 of items(iter(categories).enumerate())) {
        let at = item33[0], category = item33[1], sub = `${(() => {
          if (is_empty(category.colour))
            return DEFAULT_COLOUR;
          else
            return category.colour;
        })()} · ${plain_count(len(category.dms), "DM")}`, id = category.id;
        rows = append(rows, row([
          list_row("", category.name, sub, !1, [
            small(ghost(`edit.${id}`, "Edit")),
            small(enabled(ghost(`cup.${id}`, "Up"), at > 0)),
            small(enabled(ghost(`cdown.${id}`, "Down"), at + 1 < len(categories))),
            small(ghost(`fold.${id}`, (() => {
              if (category.collapsed)
                return "Open";
              else
                return "Fold";
            })())),
            small(danger(`delete.${id}`, "Delete"))
          ])
        ]));
        for (let item34 of items(iter(listed(category, this.last, !custom)).enumerate())) {
          let place = item34[0], room = item34[1], actions = [];
          if (custom) {
            let stored = iter(category.dms).position((d) => equal(d, room)) ?? 0;
            actions = append(actions, small(enabled(ghost(`dup.${short(room)}`, "Up"), stored > 0))), actions = append(actions, small(enabled(ghost(`ddown.${short(room)}`, "Down"), stored + 1 < len(category.dms))));
          }
          actions = append(actions, small(ghost(`unpin.${short(room)}`, "Unpin"))), rows = append(rows, row([
            list_row("", this.$name_of(room), `${place + 1} of ${len(category.dms)}`, !0, actions)
          ]));
        }
      }
      if (rows = append(rows, row([primary("newcat", "New category")])), !is_empty(categories))
        rows = append(rows, row([
          setting("Unpin all", "Every pinned DM goes back to the DM list; the categories go too.", small(danger("unpin_all", "Unpin all")))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $pinned(room, category) {
      let categories = this.$categories(), top = equal(this.host.string("new_pin_position"), "top");
      if (pin(categories, room, category, top)) {
        let name = map(find(iter(categories), (c) => equal(c.id, category)), (c) => clone(c.name)) ?? "";
        this.$save(categories), toast(`Pinned ${this.$name_of(room)} in ${name}`);
      }
      this.$apply();
    }
    $unpinned(room) {
      let categories = this.$categories(), had = unpin(categories, room);
      if (had)
        this.$save(categories), this.$apply();
      return had;
    }
    $fold(id) {
      let categories = this.$categories();
      if (equal(id, AUTO_GROUPS)) {
        let now = !this.$auto_folded();
        this.host.put("auto_folded", now);
      } else {
        let value35, category;
        if ((value35 = find(iter(categories), (c) => equal(c.id, id)), value35 != null) && (category = value35, !0))
          category.collapsed = !category.collapsed, this.$save(categories);
      }
      this.$apply();
    }
    $category_id_of(room) {
      let categories = this.$categories();
      {
        let at = category_of(categories, room);
        if (at != null)
          return clone(categories[at].id);
      }
      let opts = this.$opts(), pinned = unique(iter(categories).flat_map((c) => map(iter(c.dms), as_str)));
      return opts.groups != null && iter(this.dms).any((dm) => equal(dm.id, room) && dm.group && !contains(pinned, room)) ? (() => AUTO_GROUPS)() : void 0;
    }
    $pin_widget(room, id) {
      let value37 = id;
      if (value37 === "close")
        this.$close();
      else if (value37 === "new")
        this.$open_form(room, void 0);
      else if (value37 === "unpin") {
        if (this.$unpinned(room))
          toast(`Unpinned ${this.$name_of(room)}`);
        this.$close();
      } else if (value37 === "up" || value37 === "down") {
        let categories = this.$categories();
        if (move_dm(categories, room, (() => {
          if (equal(id, "up"))
            return -1;
          else
            return 1;
        })()))
          this.$save(categories), this.$apply();
        this.$redraw();
      } else if (value37 === "rest") {
        let now = !this.host.boolean("dm_section_collapsed");
        this.host.set("dm_section_collapsed", now), this.$apply(), this.$redraw();
      } else {
        let category = strip_prefix(value37, "pin.");
        if (category != null)
          this.$pinned(room, category), this.$redraw();
      }
    }
    $form_widget(id, value) {
      let value39 = this.dialog;
      if (value39?.variant !== "Form")
        return;
      let { room, edit, name, colour } = value39;
      {
        let value40 = id;
        if (value40 === "name")
          value39.name = value;
        else if (value40 === "colour") {
          let whole = hex_colour(value);
          if (whole != null)
            value39.colour = whole;
        } else if (value40 === "cancel")
          this.$close();
        else if (value40 === "save") {
          let value42 = [clone(room), clone(edit), name.trim(), clone(colour)], room43 = value42[0], edit44 = value42[1], name45 = value42[2], colour46 = value42[3];
          if (is_empty(name45)) {
            toast("A category needs a name");
            return;
          }
          let categories = this.$categories(), target47;
          {
            let value48 = edit44;
            if (value48 != null) {
              let id49 = value48;
              {
                let value50, category;
                if ((value50 = find(iter(categories), (c) => equal(c.id, id49)), value50 != null) && (category = value50, !0))
                  category.name = name45, category.colour = colour46;
              }
              target47 = id49;
            } else if (value48 == null) {
              let id51 = next_id(categories);
              categories = append(categories, Object.assign(new Category, {
                id: clone(id51),
                name: name45,
                colour: colour46,
                collapsed: !1,
                dms: []
              })), target47 = id51;
            }
          }
          this.$save(categories);
          let pinned_room = room43;
          this.$close();
          {
            let room53 = pinned_room;
            if (room53 != null)
              this.$pinned(room53, target47);
            else
              this.$apply();
          }
          this.$redraw();
        }
      }
    }
    $page_widget(id) {
      {
        let value54 = id;
        if (value54 === "#opened")
          this.page_open = !0, this.$list_dms();
        else if (value54 === "newcat")
          return this.$open_form(void 0, void 0);
        else if (value54 === "unpin_all") {
          this.dialog = "UnpinAll", dialog(tree([
            row([title("Unpin all")]),
            row([text("Are you sure you want to unpin all pinned DMs?")]),
            dialog_buttons(["cancel", "Cancel"], ["unpin_all_yes", "Unpin all"], "danger")
          ]));
          return;
        } else {
          let categories = this.$categories(), changed55;
          {
            let category = strip_prefix(id, "edit.");
            if (category != null)
              return this.$open_form(void 0, category);
            else {
              let category = strip_prefix(id, "cup.");
              if (category != null)
                changed55 = move_category(categories, category, -1);
              else {
                let category = strip_prefix(id, "cdown.");
                if (category != null)
                  changed55 = move_category(categories, category, 1);
                else {
                  let category = strip_prefix(id, "fold.");
                  if (category != null)
                    return this.$fold_and_page(category);
                  else {
                    let category = strip_prefix(id, "delete.");
                    if (category != null) {
                      let before = len(categories);
                      retain(categories, (c) => !equal(c.id, category)), changed55 = !equal(len(categories), before);
                    } else {
                      let room = strip_prefix(id, "dup.");
                      if (room != null)
                        changed55 = move_dm(categories, room_of(room), -1);
                      else {
                        let room = strip_prefix(id, "ddown.");
                        if (room != null)
                          changed55 = move_dm(categories, room_of(room), 1);
                        else {
                          let room = strip_prefix(id, "unpin.");
                          if (room != null)
                            changed55 = unpin(categories, room_of(room));
                          else
                            changed55 = !1;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          if (changed55)
            this.$save(categories), this.$apply();
        }
      }
      this.$page();
    }
    $fold_and_page(id) {
      this.$fold(id), this.$page();
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), this.host.read_all(), !this.started) {
        if (this.started = !0, this.$list_dms(), this.host.boolean("fetch_recent")) {
          let listed64 = collect(map(iter(this.dms), (dm) => clone(dm.id))), pinned = collect(filter(iter(this.$categories()).flat_map((c) => clone(c.dms)), (room) => contains(listed64, room)));
          this.queue = collect(iter(pinned).take(FIRST)), this.$next_batch();
        }
      }
      this.$apply(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), changed = answers.touched();
      for (let item65 of items(answers.replies)) {
        let tag = item65[0], answer = item65[1];
        {
          let room = strip_prefix(tag, "h:");
          if (room != null)
            this.$keep(room, answer), changed = !0;
        }
      }
      if (changed)
        this.$apply(), this.$page();
    }
    $event(_ctx, event) {
      let value67 = map(filter(event.room, (room) => is_dm(room)), to_owned);
      if (value67 == null)
        return;
      let room = value67;
      {
        let value68, message2;
        if ((value68 = message(event), value68 != null) && (message2 = value68, !0)) {
          let view = message2 ?? null;
          {
            let value69, at;
            if ((value69 = as_u64(view?.at), value69 != null) && (at = value69, !0)) {
              let known = entry(this.last, room).$or_insert(0);
              known = Math.max(known, at);
            }
          }
        }
      }
      this.$apply();
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "batch"))
        this.$next_batch(), this.$apply();
      return;
    }
    $input(_ctx, input) {
      {
        let press = RowPress.of(input);
        if (press != null) {
          {
            let value71 = as_str(press.button);
            if (value71 === "unpin") {
              if (this.$unpinned(press.room))
                toast(`Unpinned ${this.$name_of(press.room)}`);
            } else if (value71 === "fold") {
              let id = this.$category_id_of(press.room);
              if (id != null)
                this.$fold(id);
            }
          }
          this.$redraw();
          return;
        }
      }
      {
        let value73 = input;
        if (value73?.kind === "menu" && (() => {
          let { action, target } = value73;
          return equal(action, "pin");
        })()) {
          let { action, target } = value73;
          this.$list_dms(), this.dialog = { variant: "Pin", data: clone(target) }, this.$pin_dialog(target);
        } else if (value73?.kind === "widget" && (() => {
          let { slot, id } = value73;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id } = value73;
          this.$page_widget(id);
        } else if (value73?.kind === "widget" && (() => {
          let { slot, id, value } = value73;
          return equal(slot, "dialog");
        })()) {
          let { slot, id, value } = value73;
          {
            let value74 = this.dialog;
            if (value74?.variant === "Pin") {
              let room = value74.data;
              {
                let room75 = clone(room);
                this.$pin_widget(room75, id);
              }
            } else if (value74?.variant === "Form")
              this.$form_widget(id, value);
            else if (value74 === "UnpinAll") {
              if (equal(id, "unpin_all_yes"))
                this.$save([]), this.$apply(), toast("Unpinned every DM");
              this.$close(), this.$redraw();
            }
          }
        } else if (value73?.kind === "dismissed" && (() => {
          let slot = value73.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value73.slot;
          this.dialog = "None";
        }
      }
    }
  }
  var plugin = Pins.default_();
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
