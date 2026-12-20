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

  // packages/show-hidden-things/main.js
  var exports_main = {};
  __export(exports_main, {
    ADMINISTRATOR: () => ADMINISTRATOR,
    DAY_MS: () => DAY_MS,
    HiddenThings: () => HiddenThings,
    MINUTE: () => MINUTE,
    MODERATE_MEMBERS: () => MODERATE_MEMBERS,
    MONTHS: () => MONTHS,
    OPEN_AGAIN: () => OPEN_AGAIN,
    PER_TICK: () => PER_TICK,
    SECTIONS: () => SECTIONS,
    TILE_SETTINGS: () => TILE_SETTINGS,
    Tile: () => Tile,
    TileLook: () => TileLook,
    bare: () => bare,
    civil: () => civil,
    ends: () => ends,
    left: () => left,
    may_time_out: () => may_time_out,
    tile: () => tile,
    timeouts: () => timeouts
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-hidden-things/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-hidden-things",
    name: "Show Hidden Things",
    version: "1.0.1",
    description: "Shows things Discord only shows to moderators, whatever your permissions: the clock on timed-out members (on their messages) and a server's paused or switched-off invites on its tile in the server list, with the server's age restriction and 2FA requirement if you want them. Yapfast already shows the timeout clock when you may time the member out; this adds it for everyone else. A port of Vencord's and Equicord's ShowHiddenThings.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-hidden-things",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-hidden-things",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "decorate", "event:room_selected", "event:member_join", "event:member_leave"] },
    permissions: { capabilities: ["people.read", "servers.read", "storage"] },
    settings: [
      { key: "show_timeouts", type: "bool", label: "Show Timeouts", description: "Show a clock beside the name of a member who is timed out, on their messages.", default: !0 },
      {
        key: "timeout_words",
        type: "select",
        label: "Clock written as",
        default: "icon",
        options: [{ value: "icon", label: "Clock only" }, { value: "words", label: "Clock and Timed out" }],
        when: { show: { setting: "show_timeouts", is: !0 } }
      },
      { key: "timeouts_for_moderators", type: "bool", label: "Also where Yapfast shows it", description: "Yapfast already draws its own clock on messages when you may time the member out. Turn this on to add this clock there too.", default: !1 },
      { key: "show_invites_paused", type: "bool", label: "Show Invites Paused", description: "Say on a server's tile in the server list when its invites are paused or switched off.", default: !0 },
      {
        key: "paused_format",
        type: "select",
        label: "Pause written as",
        default: "date",
        options: [{ value: "date", label: "Until 3 Dec 14:05" }, { value: "left", label: "2h 13m left" }],
        when: { show: { setting: "show_invites_paused", is: !0 } }
      },
      {
        key: "rail_badge",
        type: "bool",
        label: "Badge on the tile",
        description: "A small pill at the tile's corner (Paused or Off) as well as the words on hover. It takes the corner the server's own count uses.",
        default: !1,
        when: { show: { setting: "show_invites_paused", is: !0 } }
      },
      { key: "show_age_restricted", type: "bool", label: "Age-restricted servers", description: "Add Age-restricted to a server's tile on hover.", default: !1 },
      { key: "show_mfa", type: "bool", label: "Servers that need 2FA", description: "Add Two-factor authentication needed for moderators to a server's tile on hover.", default: !1 },
      {
        key: "refresh_minutes",
        type: "select",
        label: "Read servers again",
        description: "Each server is read once at start, and the open server each time you open it. A paused invite that ends is dropped from the tile within five minutes.",
        default: "60",
        options: [{ value: "30", label: "Every 30 minutes" }, { value: "60", label: "Every hour" }, { value: "360", label: "Every 6 hours" }]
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b, div_ceil = (a, b) => Math.ceil(a / b);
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
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag }), timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag });
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries, from = to_owned;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var bitAnd = (a, b) => Number(BigInt(a ?? 0) & BigInt(b ?? 0));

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
  function muted(text3) {
    return cell("muted", text3);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function divider() {
    return { kind: "divider" };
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
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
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

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
  class Named {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    id = "";
    name = "";
    icon = "";
  }

  class Scope {
    allow = !1;
    servers = [];
    channels = [];
    $covers(room) {
      let server = filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me")), listed = iter(this.channels).any((channel) => equal(channel.id, room)) || is_some_and(server, (server2) => iter(this.servers).any((listed) => equal(listed.id, server2)));
      if (this.allow)
        return listed;
      else
        return !listed;
    }
    $list_mut(list) {
      let value3 = list;
      if (value3 === "servers")
        return this.servers;
      else if (value3 === "channels")
        return this.channels;
      else
        return;
    }
    $list(list) {
      if (list === "servers")
        return this.servers;
      else
        return this.channels;
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Where it works",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker {
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = Object.create(null);
    rooms = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    scope = new Scope;
    loaded = !1;
    redraw = !1;
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    static default_() {
      return Picker.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker, {
        server_names: Object.create(null),
        server_icons: Object.create(null),
        candidates: Object.create(null),
        rooms: [],
        choosing: Object.create(null),
        finding: Object.create(null),
        scope: new Scope,
        loaded: !1,
        redraw: !1,
        name,
        labels: Labels.default_(),
        fixed: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.scope.allow = allow, this;
    }
    $name() {
      return this.name;
    }
    $servers_tag() {
      return `${this.name}.servers`;
    }
    $answered(tag, answer) {
      return equal(tag, this.$servers_tag()) && this.$servers_answered(answer);
    }
    $load(host) {
      if (!this.loaded) {
        this.loaded = !0, this.scope = Object.assign(new Scope, host.get(this.name));
        {
          let allow = this.fixed;
          if (allow != null)
            this.scope.allow = allow;
        }
      }
    }
    $refresh(host) {
      this.rooms = (() => {
        let value6 = host.ask("rooms.list", { limit: 400 }, `${this.name}.rooms`);
        if (value6 != null && has(value6, "ok") && Array.isArray(value6.ok))
          return value6.ok;
        else
          return [];
      })();
      {
        let answer = host.ask("servers.list", {}, this.$servers_tag());
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $build() {
      let rooms = this.rooms, servers = [], channels = [], dms = [];
      for (let item8 of items(rooms)) {
        let room = item8, id = as_str(room?.id) ?? "", name = as_str(room?.name) ?? "";
        if (is_empty(id))
          continue;
        if (equal(room?.dm, !0))
          dms = append(dms, Object.assign(new Named, { id, name, icon: "" }));
        else {
          let value9, server;
          if ((value9 = as_str(room?.server), value9 != null) && (server = value9, !0)) {
            if (!iter(servers).any((known) => equal(known.id, server)))
              servers = append(servers, Object.assign(new Named, { id: server }));
            let server_name = clone(get(this.server_names, server)) ?? "", label10;
            if (is_empty(server_name))
              label10 = `#${name}`;
            else
              label10 = `#${name} · ${server_name}`;
            let icon = clone(get(this.server_icons, server)) ?? "";
            channels = append(channels, Object.assign(new Named, { id, name: label10, icon }));
          }
        }
      }
      let named = collect(map(iter(this.server_names), (arg11) => {
        let id = arg11[0], name = arg11[1];
        return Object.assign(new Named, {
          id: clone(id),
          name: clone(name),
          icon: clone(get(this.server_icons, id)) ?? ""
        });
      }));
      sort_by(named, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (let item12 of items(servers)) {
        let server = item12;
        if (!iter(named).any((known) => equal(known.id, server.id))) {
          let first = and_then(find(iter(rooms), (room) => equal(room?.server, as_str(server.id))), (room) => as_str(room?.name)) ?? "";
          named = append(named, Object.assign(server, { name: `Server with #${first}` }));
        }
      }
      channels = extended(channels, dms), this.candidates = std_collections_HashMap_from([
        ["servers", named],
        ["channels", channels]
      ]);
    }
    $servers_answered(answer) {
      let value13 = answer;
      if (!(has(value13, "ok") && Array.isArray(value13.ok)))
        return !1;
      let servers = value13.ok;
      for (let item14 of items(servers)) {
        let server = item14;
        {
          let value15, id, name;
          if ((value15 = [as_str(server?.id), as_str(server?.name)], value15[0] != null && value15[1] != null) && (id = value15[0], !0) && (name = value15[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value16, icon;
              if ((value16 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value16 != null) && (icon = value16, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $candidate(list, id) {
      try {
        return clone(find(iter(requireValue(get(this.candidates, list))), (candidate) => equal(candidate.id, id)));
      } catch (error) {
        return propagate(error);
      }
    }
    $offered(list) {
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let scope = this.scope, labels = this.labels, name = this.name, mode17;
      if (scope.allow)
        mode17 = labels.only;
      else
        mode17 = labels.except;
      let rows = [];
      if (this.fixed == null)
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode17))
        ]));
      for (let item18 of items([
        ["servers", as_str(labels.servers), "a server"],
        ["channels", as_str(labels.channels), "a channel or DM"]
      ])) {
        let list = item18[0], title = item18[1], singular = item18[2], entries = scope.$list(list);
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let count19;
        if (is_empty(entries))
          count19 = title;
        else
          count19 = `${title} · ${len(entries)}`;
        if (rows = append(rows, row([caption(count19)])), is_empty(entries))
          rows = append(rows, row([
            muted((() => {
              if (scope.allow)
                return labels.empty_only;
              else
                return labels.empty_except;
            })())
          ]));
        else
          for (let item20 of items(iter(entries).enumerate())) {
            let index = item20[0], entry = item20[1];
            rows = append(rows, row([
              list_row(entry.icon, entry.name, "", equal(list, "servers"), [
                ghost(`${name}.remove.${list}.${index}`, "Remove")
              ])
            ]));
          }
        let value21 = this.$offered(list), free = value21[0], more = value21[1], finding = clone(get(this.finding, list)) ?? "";
        if (is_some_and(get(this.candidates, list), (all) => len(all) > 12))
          rows = append(rows, row([input(`${name}.find.${list}`, `Search for ${singular}`, finding)]));
        if (is_empty(free))
          rows = append(rows, row([
            muted((() => {
              if (is_empty(finding))
                return "Nothing more to add.";
              else
                return "Nothing matches the search.";
            })())
          ]));
        else {
          let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name)), label = `Add ${singular}`;
          if (rows = append(rows, row([
            setting_with(label, "", [
              picker_with_icons(`${name}.pick.${list}`, "", options, chosen),
              small(secondary(`${name}.add.${list}`, "Add"))
            ])
          ])), more > 0)
            rows = append(rows, row([muted(`${more} more: search to find them.`)]));
        }
      }
      return rows;
    }
    $input(host, id, value) {
      let value22 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value22 == null)
        return !1;
      let rest = value22;
      {
        let value23 = rest;
        if ((value23 === "mode" || value23 === "mode.block" || value23 === "mode.allow") && (() => this.fixed != null)())
          return !1;
        else if (value23 === "mode")
          this.scope.allow = equal(value, this.labels.only);
        else if (value23 === "mode.block")
          this.scope.allow = !1;
        else if (value23 === "mode.allow")
          this.scope.allow = !0;
        else {
          {
            let list = strip_prefix(rest, "pick.");
            if (list != null)
              return insert(this.choosing, list, value), !1;
          }
          {
            let list = strip_prefix(rest, "find.");
            if (list != null)
              return insert(this.finding, list, value), this.redraw = !0, !1;
          }
          {
            let list = strip_prefix(rest, "add.");
            if (list != null) {
              let chosen = clone(get(this.choosing, list)), free = this.$offered(list)[0], value28 = map(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free), (c) => clone(c));
              if (value28 == null)
                return !1;
              let pick29 = value28;
              {
                let items = this.scope.$list_mut(list);
                if (items != null)
                  items = append(items, pick29);
              }
            } else {
              let rest32 = strip_prefix(rest, "remove.");
              if (rest32 != null) {
                let value33 = split_once(rest32, ".");
                if (value33 == null)
                  return !1;
                let list = value33[0], index = value33[1], value34 = parse(index);
                if (failed(value34))
                  return !1;
                let index35 = value34;
                {
                  let value36 = this.scope.$list_mut(list);
                  if (value36 != null && (() => index35 < len(value36))())
                    remove(value36, index35);
                  else
                    return !1;
                }
              } else
                return !1;
            }
          }
        }
      }
      return host.put(this.name, this.scope), !0;
    }
  }

  // kit/server.js
  function about_answer(answer_) {
    return answer(answer_);
  }

  // packages/show-hidden-things/main.js
  var MINUTE = 60000, OPEN_AGAIN = 30000, PER_TICK = 5, ADMINISTRATOR = 8, MODERATE_MEMBERS = 1099511627776, SECTIONS = [
    ["Timeouts", ["show_timeouts", "timeout_words", "timeouts_for_moderators"]],
    [
      "Server tiles",
      [
        "show_invites_paused",
        "paused_format",
        "rail_badge",
        "show_age_restricted",
        "show_mfa",
        "refresh_minutes"
      ]
    ]
  ], TILE_SETTINGS = [
    "show_invites_paused",
    "paused_format",
    "rail_badge",
    "show_age_restricted",
    "show_mfa"
  ];
  function left(ms) {
    let minutes = Math.max(div_ceil(ms, MINUTE), 1), value1 = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60], days = value1[0], hours = value1[1], minutes2 = value1[2], parts3;
    if (days > 0)
      parts3 = [
        [days, "d"],
        [hours, "h"]
      ];
    else if (hours > 0)
      parts3 = [
        [hours, "h"],
        [minutes2, "m"]
      ];
    else
      parts3 = [[minutes2, "m"]];
    return collect(map(filter(iter(parts3), (arg5) => arg5[0] > 0), (arg4) => {
      let n = arg4[0], unit = arg4[1];
      return `${n}${unit}`;
    })).join(" ");
  }
  function civil(days) {
    let z = days + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = integer(doy - Math.trunc((153 * mp + 2) / 5) + 1), month = integer((() => {
      if (mp < 10)
        return mp + 3;
      else
        return mp - 9;
    })());
    return [yoe + era * 400 + Number(month <= 2), month, day];
  }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DAY_MS = 86400000;
  function ends(until, now, offset_minutes) {
    let local = (ms) => integer(ms) + offset_minutes * 60000, value6 = [local(until), local(now)], end = value6[0], today = value6[1], minutes = div_euclid(end, 60000), clock = `${format(rem_euclid(div_euclid(minutes, 60), 24), "02")}:${format(rem_euclid(minutes, 60), "02")}`, day = div_euclid(end, DAY_MS);
    if (equal(day, div_euclid(today, DAY_MS)))
      return clock;
    let value7 = civil(day), month = value7[1];
    return `${value7[2]} ${MONTHS[integer(month - 1)]} ${clock}`;
  }
  function bare(id) {
    return find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)) ?? id;
  }
  function timeouts(members) {
    let out = Object.create(null);
    for (let item8 of items(iter(as_array(members)))) {
      let member = item8, value9 = [
        as_str(member?.id) ?? as_str(member?.person),
        as_u64(member?.timed_out_until)
      ];
      if (!(value9[0] != null && value9[1] != null))
        continue;
      let id = value9[0], until = value9[1];
      insert(out, bare(id), until);
    }
    return out;
  }
  function may_time_out(permissions) {
    let bits = parse(permissions) ?? 0;
    return !equal(bitAnd(bits, ADMINISTRATOR + MODERATE_MEMBERS), 0);
  }
  function tile(about, now, look) {
    let out = new Tile;
    if (look.invites)
      if (about.invites_disabled)
        out.lines = append(out.lines, "Invites are off"), out.pill = ["Off", "danger"];
      else {
        let value10, until;
        if ((value10 = filter(about.invites_paused_until, (until) => until > now), value10 != null) && (until = value10, !0))
          out.lines = append(out.lines, (() => {
            if (equal(look.format, "left"))
              return `Invites paused, ${left(until - now)} left`;
            else
              return `Invites paused until ${ends(until, now, look.offset_minutes)}`;
          })()), out.pill = ["Paused", "warning"];
      }
    if (look.age && about.age_restricted)
      out.lines = append(out.lines, "Age-restricted");
    if (look.mfa && about.mfa)
      out.lines = append(out.lines, "Two-factor authentication needed for moderators");
    if (!look.badge)
      out.pill = void 0;
    return out;
  }

  class Tile {
    lines = [];
    pill = void 0;
  }

  class TileLook {
    invites = !1;
    format = "";
    badge = !1;
    age = !1;
    mfa = !1;
    offset_minutes = 0;
  }

  class HiddenThings {
    host = new Host;
    started = !1;
    picker = Picker.default_();
    offset_minutes = 0;
    until = Object.create(null);
    now = 0;
    server = "";
    moderator = Object.create(null);
    about = Object.create(null);
    servers = [];
    queue = [];
    asked = [];
    read_at = 0;
    tile_seen = "";
    read_for = Object.create(null);
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host);
      {
        let value11, locale;
        if ((value11 = this.host.ask("app.locale", {}, "locale"), value11 != null && has(value11, "ok")) && (locale = value11.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.$read_members(), timers_every(MINUTE, "tick"), timers_every(5 * MINUTE, "tiles"), this.$read_servers(), this.$page();
    }
    $read_servers() {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null)
        this.$reply("servers", answer);
    }
    $read_about(id) {
      insert(this.read_for, id, now_ms());
      let tag = `about:${id}`;
      {
        let answer = this.host.ask("servers.details", { server: id }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $queue_all() {
      this.read_at = now_ms(), this.tile_seen = this.$tile_state(), this.asked = clear(this.asked);
      for (let item14 of items(clone(this.servers))) {
        let id = item14;
        if (this.$wants_tiles() && insert(this.asked, clone(id)))
          push_back(this.queue, id);
      }
      this.$pump();
    }
    $pump() {
      for (let item15 of items(range(0, PER_TICK))) {
        let value16 = pop_front(this.queue);
        if (value16 == null)
          break;
        let id = value16;
        this.$read_about(id);
      }
      if (!is_empty(this.queue))
        timers_after(400, "pump");
    }
    $tile_state() {
      return joinText(map(iter(TILE_SETTINGS), (key) => `${key}=${this.host.boolean(key)}${this.host.string(key)};`));
    }
    $wants_tiles() {
      return this.host.boolean("show_invites_paused") || this.host.boolean("show_age_restricted") || this.host.boolean("show_mfa");
    }
    $reply(tag, answer) {
      if (this.picker.$answered(tag, answer))
        this.$page();
      if (equal(tag, "servers")) {
        let value17, list;
        if ((value17 = answer, has(value17, "ok") && Array.isArray(value17.ok)) && (list = value17.ok, !0)) {
          this.servers = collect(map(iter(list).filter_map((s) => as_str(s?.id)), (id) => discord_id(id) ?? id));
          for (let item18 of items(list)) {
            let server = item18;
            {
              let value19, id, permissions;
              if ((value19 = [as_str(server?.id), as_str(server?.permissions)], value19[0] != null && value19[1] != null) && (id = value19[0], !0) && (permissions = value19[1], !0))
                insert(this.moderator, discord_id(id) ?? id, may_time_out(permissions));
            }
          }
          if (this.$wants_tiles())
            this.$queue_all();
        }
      } else {
        let id = strip_prefix(tag, "about:");
        if (id != null) {
          let about = about_answer(answer);
          if (about != null)
            insert(this.moderator, id, may_time_out(about.permissions)), insert(this.about, id, about), this.$mark(id);
        } else {
          let value22, members;
          if (equal(tag, "members") && (value22 = answer, has(value22, "ok")) && (members = value22.ok, !0))
            this.$absorb_members(members);
        }
      }
    }
    $look() {
      return Object.assign(new TileLook, {
        invites: this.host.boolean("show_invites_paused"),
        format: "",
        badge: this.host.boolean("rail_badge"),
        age: this.host.boolean("show_age_restricted"),
        mfa: this.host.boolean("show_mfa"),
        offset_minutes: this.offset_minutes
      });
    }
    $mark(id) {
      let value23 = get(this.about, id);
      if (value23 == null)
        return;
      let about = value23, format = this.host.string("paused_format"), look = Object.assign(this.$look(), { format }), made24;
      if (this.picker.scope.$covers(`discord:${id}:0`))
        made24 = tile(about, now_ms(), look);
      else
        made24 = new Tile;
      if (is_empty(made24.lines)) {
        clear2("Server", id).$call();
        return;
      }
      let mark = PlaceMark.server(id).$tooltip(made24.lines.join(`
`));
      {
        let value25, words, tone;
        if ((value25 = made24.pill, value25 != null) && (words = value25[0], !0) && (tone = value25[1], !0))
          mark = mark.$badge(MemberBadge.new_(words, tone));
      }
      mark.$send();
    }
    $remark() {
      if (!this.$wants_tiles()) {
        clear_list("Server").$call();
        return;
      }
      for (let item26 of items(keys(this.about))) {
        let id = item26;
        this.$mark(id);
      }
    }
    $read_members() {
      this.now = now_ms();
      let found27;
      {
        let value28 = this.host.ask("people.members", {}, "members");
        if (value28 != null && has(value28, "ok")) {
          let members = value28.ok;
          found27 = timeouts(members);
        } else
          found27 = Object.create(null);
      }
      return this.$set_timeouts(found27);
    }
    $absorb_members(members) {
      this.now = now_ms();
      let found = timeouts(members);
      if (this.$set_timeouts(found))
        this.$redraw();
    }
    $set_timeouts(found) {
      let now = this.now, found30 = dictionary(filter(iter(found), (arg29) => arg29[1] > now)), changed = !equal(found30, this.until);
      return this.until = found30, changed;
    }
    $redraw() {
      if (this.host.boolean("show_timeouts"))
        redecorate();
    }
    $wanted_in(server) {
      return this.host.boolean("timeouts_for_moderators") || !(get(this.moderator, server) ?? !1);
    }
    $page() {
      let rows = [
        row([
          muted("Shows what Discord keeps for moderators: the timeout clock and a server's paused invites. It reads the open member list and each server's details; nothing is sent.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS)), rows = append(rows, row([caption("Servers")])), rows = extended(rows, this.picker.$rows("Where the clock and the tiles show. A server counts for all its channels.")), set_slot("settings.page", tree(rows));
    }
    $decorate(request) {
      try {
        if (is_empty(this.until) || !this.host.boolean("show_timeouts") || !this.picker.scope.$covers(request.room))
          return;
        let server = map(room_parts(request.room), (arg31) => arg31[0]) ?? "";
        if (!this.$wanted_in(server))
          return;
        let until = requireValue(get(this.until, bare(request.author)));
        if (until <= this.now)
          return;
        let tip = `Timed out until ${ends(until, this.now, this.offset_minutes)}`, badge32;
        if (equal(this.host.string("timeout_words"), "words"))
          badge32 = AuthorBadge.new_("Timed out", "warning").$icon("clock").$tip(tip);
        else
          badge32 = requireValue(AuthorBadge.icon_only("clock", tip, "warning"));
        return Decoration.author([badge32]).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (this.$redraw(), iter(TILE_SETTINGS).any((key) => iter(answers.settings).any((changed) => equal(changed, key))) && !equal(this.$tile_state(), this.tile_seen) && this.$wants_tiles())
          this.$queue_all();
        this.$remark();
      }
      for (let item33 of items(answers.replies)) {
        let tag = item33[0], answer = item33[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      this.$start();
      {
        let value34 = tag;
        if (value34 === "pump")
          this.$pump();
        else if (value34 === "tick") {
          if (this.$read_members())
            this.$redraw();
        } else if (value34 === "tiles") {
          let every = Math.max(parse(this.host.string("refresh_minutes")) ?? 60, 5) * MINUTE;
          if (this.$wants_tiles() && saturating_sub(now_ms(), this.read_at) >= every)
            this.$queue_all();
          this.$remark();
        }
      }
      return;
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value35 = as_str(to_string(event.kind));
        if (value35 === "room_selected") {
          this.server = map(as_str(event.payload?.server), (s) => bare(s)) ?? "", this.until = clear(this.until), this.$read_members();
          let fresh = is_some_and(get(this.read_for, this.server), (at) => saturating_sub(now_ms(), at) < OPEN_AGAIN);
          if (!is_empty(this.server) && !fresh && (this.$wants_tiles() || !contains_key(this.moderator, this.server))) {
            let server = clone(this.server);
            this.$read_about(server);
          }
          this.$redraw();
        } else if (value35 === "member_join" || value35 === "member_leave") {
          if (this.$read_members())
            this.$redraw();
        }
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value36, slot, id, value;
        if ((value36 = input, value36?.kind === "widget") && (slot = value36.slot, !0) && (id = value36.id, !0) && (value = value36.value, !0) && equal(slot, "settings.page")) {
          if (equal(id, "#opened"))
            this.picker.$refresh(this.host), this.$page();
          else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
            this.$page(), this.$remark(), this.$redraw();
        }
      }
    }
  }
  var plugin = new HiddenThings;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
