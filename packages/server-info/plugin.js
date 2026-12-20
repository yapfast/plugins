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

  // packages/server-info/main.js
  var exports_main = {};
  __export(exports_main, {
    PER_TICK: () => PER_TICK,
    SECTIONS: () => SECTIONS,
    ServerInfo: () => ServerInfo,
    banner_src: () => banner_src,
    boosts_line: () => boosts_line,
    cdn: () => cdn,
    channels_line: () => channels_line,
    date: () => date,
    discord_date: () => discord_date,
    draw_page: () => draw_page,
    features: () => features,
    grouped: () => grouped,
    icon_src: () => icon_src,
    plural: () => plural
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/server-info/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.server-info",
    name: "Server Info",
    version: "1.0.2",
    description: "Adds Server Info to a server's menu and its header menu: a dialog with the server's icon and banner, owner, creation and join dates, boosts and level, members, channels, roles and features. Yapfast's own server card shows only the member and channel counts. Optionally the same facts go in a server's tooltip on the rail (Yapfast shows four lines, 200 characters in all). A port of Vencord's ServerInfo and BetterDiscord's ServerDetails.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/server-info",
    source: "https://github.com/yapfast/plugins/tree/main/packages/server-info",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "servers.read"
      ]
    },
    menus: [
      {
        target: "server",
        icon: "id",
        label: "Server Info",
        action: "info"
      },
      {
        target: "server_header",
        icon: "id",
        label: "Server Info",
        action: "info"
      }
    ],
    settings: [
      {
        key: "show_icon",
        type: "bool",
        label: "Server icon and name at the top",
        default: !0
      },
      {
        key: "show_banner",
        type: "bool",
        label: "Server banner",
        default: !0,
        description: "Shown under the name when the server has one."
      },
      {
        key: "owner",
        type: "bool",
        label: "Server owner",
        default: !0,
        description: "Opens the owner's profile."
      },
      {
        key: "creation_date",
        type: "bool",
        label: "Created",
        default: !0
      },
      {
        key: "join_date",
        type: "bool",
        label: "Joined",
        default: !0,
        description: "When your account joined."
      },
      {
        key: "boosts",
        type: "bool",
        label: "Boosts and level",
        default: !0
      },
      {
        key: "members",
        type: "bool",
        label: "Members",
        default: !0,
        description: "What Discord last said; how many are online is not sent to plugins."
      },
      {
        key: "channels",
        type: "bool",
        label: "Channels",
        default: !0,
        description: "Text, voice and categories."
      },
      {
        key: "roles",
        type: "bool",
        label: "Roles",
        default: !0
      },
      {
        key: "features",
        type: "bool",
        label: "Features",
        default: !0,
        description: "Community, verified, age-restricted, two-factor rule and invite state."
      },
      {
        key: "date_format",
        type: "select",
        label: "Dates look like",
        description: "As Discord shows them is what the original does: Today at 2:05 PM, Yesterday, Last Friday, then 03/03/2024.",
        default: "discord",
        options: [
          {
            value: "discord",
            label: "As Discord shows them"
          },
          {
            value: "dmy",
            label: "3 Mar 2024"
          },
          {
            value: "mdy",
            label: "Mar 3, 2024"
          },
          {
            value: "iso",
            label: "2024-03-03"
          }
        ]
      },
      {
        key: "show_time",
        type: "bool",
        label: "Time of day with each date",
        default: !1
      },
      {
        key: "rail_tooltip",
        type: "bool",
        label: "Facts in a server's tooltip on the rail",
        default: !1,
        description: "Reads each server once at start (answered from what Yapfast already holds, 5 servers every 0.4 s). Yapfast shows 200 characters in all, on 4 lines at most, so the first four lines you turn on win and the rest is cut."
      },
      {
        key: "tip_owner",
        type: "bool",
        label: "Owner",
        default: !1,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_creation_date",
        type: "bool",
        label: "Created",
        default: !0,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_join_date",
        type: "bool",
        label: "Joined",
        default: !1,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_boosts",
        type: "bool",
        label: "Boosts and level",
        default: !0,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_members",
        type: "bool",
        label: "Members",
        default: !0,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_channels",
        type: "bool",
        label: "Channels",
        default: !1,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_roles",
        type: "bool",
        label: "Roles",
        default: !1,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
      },
      {
        key: "tip_features",
        type: "bool",
        label: "Features",
        default: !1,
        when: {
          show: {
            setting: "rail_tooltip",
            is: !0
          }
        }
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
  var contains_key = has;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var push_back = append;
  var pop_front = (x) => x.shift();
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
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
  function open_profile(person, server) {
    let payload = { person };
    {
      let value60, server62;
      if ((value60 = filter(server, (server61) => !is_empty(server61)), value60 != null) && (server62 = value60, !0))
        payload.server = server62;
    }
    return answer("ui.open_profile", payload);
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function answer(method, payload) {
    let value70 = call_send(method, payload);
    if (!failed(value70))
      return value70;
    else if (failed(value70)) {
      let error = value70.failure;
      return { variant: "Error", ...{ message: to_string(error) } };
    }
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
  function answer2(answer1) {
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
  function clear(spot, id) {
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

  // kit/server.js
  function about_answer(answer_) {
    return answer2(answer_);
  }

  // packages/server-info/main.js
  var PER_TICK = 5, SECTIONS = [
    ["The dialog", ["show_icon", "show_banner"]],
    [
      "What it lists",
      ["owner", "creation_date", "join_date", "boosts", "members", "channels", "roles", "features"]
    ],
    ["Dates", ["date_format", "show_time"]],
    [
      "Rail tooltip",
      [
        "rail_tooltip",
        "tip_owner",
        "tip_creation_date",
        "tip_join_date",
        "tip_boosts",
        "tip_members",
        "tip_channels",
        "tip_roles",
        "tip_features"
      ]
    ]
  ];
  function discord_date(ms, now, offset_minutes, us, time) {
    let WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], local = (at) => Math.trunc(integer(at) / 1000) + offset_minutes * 60, value1 = [local(ms), local(now)], then = value1[0], today = value1[1], value2 = [div_euclid(then, 86400), div_euclid(today, 86400)], then_day = value2[0], today_day = value2[1], of_day = rem_euclid(then, 86400), value3 = [Math.trunc(of_day / 3600), Math.trunc(of_day % 3600 / 60)], h4 = value3[0], m = value3[1], clock5;
    if (us)
      clock5 = `${(() => {
        if (equal(h4 % 12, 0))
          return 12;
        else
          return h4 % 12;
      })()}:${format(m, "02")} ${(() => {
        if (h4 < 12)
          return "AM";
        else
          return "PM";
      })()}`;
    else
      clock5 = `${format(h4, "02")}:${format(m, "02")}`;
    let weekday = WEEKDAYS[integer(rem_euclid(then_day + 4, 7))];
    {
      let value6 = today_day - then_day;
      if (value6 === 0)
        return `Today at ${clock5}`;
      else if (value6 === 1)
        return `Yesterday at ${clock5}`;
      else if (value6 >= 2 && value6 <= 6)
        return `Last ${weekday} at ${clock5}`;
      else {
        let numeric = date(ms, offset_minutes, (() => {
          if (us)
            return "us";
          else
            return "eu";
        })(), !1);
        if (time)
          return `${numeric} ${clock5}`;
        else
          return numeric;
      }
    }
  }
  function date(ms, offset_minutes, format2, time) {
    let MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], seconds = Math.trunc(integer(ms) / 1000) + offset_minutes * 60, z = div_euclid(seconds, 86400) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month7;
    if (mp < 10)
      month7 = mp + 3;
    else
      month7 = mp - 9;
    let year = yoe + era * 400 + Number(month7 <= 2), name = MONTHS[integer(month7 - 1)], day_part8;
    {
      let value9 = format2;
      if (value9 === "mdy")
        day_part8 = `${name} ${day}, ${year}`;
      else if (value9 === "iso")
        day_part8 = `${year}-${format(month7, "02")}-${format(day, "02")}`;
      else if (value9 === "us")
        day_part8 = `${format(month7, "02")}/${format(day, "02")}/${year}`;
      else if (value9 === "eu")
        day_part8 = `${format(day, "02")}/${format(month7, "02")}/${year}`;
      else
        day_part8 = `${day} ${name} ${year}`;
    }
    if (time) {
      let of_day = rem_euclid(seconds, 86400);
      return `${day_part8} ${format(Math.trunc(of_day / 3600), "02")}:${format(Math.trunc(of_day % 3600 / 60), "02")}`;
    } else
      return day_part8;
  }
  function grouped(n) {
    let digits = to_string(n), out = "";
    for (let item10 of items(chars(digits).enumerate())) {
      let i = item10[0], c = item10[1];
      if (i > 0 && equal((len(digits) - i) % 3, 0))
        out = append(out, ",");
      out = append(out, c);
    }
    return out;
  }
  function plural(n, one, many) {
    return `${grouped(n)} ${(() => {
      if (equal(n, 1))
        return one;
      else
        return many;
    })()}`;
  }
  function boosts_line(about) {
    return `${plural(Number(about.boosts), "boost", "boosts")}, level ${about.boost_tier}`;
  }
  function channels_line(about) {
    return `${grouped(Number(about.text_channels)) + " text"}, ${grouped(Number(about.voice_channels)) + " voice"}, ${plural(Number(about.categories), "category", "categories")}`;
  }
  function features(about, now_ms) {
    let out = [];
    if (about.verified)
      out = append(out, ["Verified", "success"]);
    if (about.community)
      out = append(out, ["Community", "accent"]);
    if (about.age_restricted)
      out = append(out, ["Age-restricted", "warning"]);
    if (about.mfa)
      out = append(out, ["Two-factor for moderators", "muted"]);
    if (about.invites_disabled)
      out = append(out, ["Invites off", "danger"]);
    else if (is_some_and(about.invites_paused_until, (until) => until > now_ms))
      out = append(out, ["Invites paused", "warning"]);
    return out;
  }
  function icon_src(address) {
    return cdn(address, 128);
  }
  function banner_src(address) {
    return cdn(address, 1024);
  }
  function cdn(address, size) {
    let lower = address.toLowerCase();
    if (!(starts_with(lower, "https://cdn.discordapp.com/") || starts_with(lower, "https://media.discordapp.net/")) || len(address) > 2000)
      return;
    return `${split(address, ["?", "#"]).next() ?? address}?size=${size}`;
  }
  function draw_page() {
    show("Server Info opens from a server's menu. Yapfast's own server card already shows the member and channel counts.", SECTIONS);
  }

  class ServerInfo {
    host = new Host;
    started = !1;
    offset_minutes = 0;
    us = !1;
    servers = [];
    asked_servers = !1;
    about = Object.create(null);
    problems = Object.create(null);
    owners = Object.create(null);
    owner_asked = [];
    owner_failed = [];
    owner_profiled = [];
    shown = void 0;
    queue = [];
    fetched = [];
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default);
      {
        let value11, locale;
        if ((value11 = this.host.ask("app.locale", {}, "locale"), value11 != null && has(value11, "ok")) && (locale = value11.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0, this.us = is_some_and(as_str(locale?.locale), (l) => eq_ignore_ascii_case(l, "en-us"));
      }
      if (this.host.boolean("rail_tooltip"))
        this.$read_servers();
    }
    $when(ms) {
      let format = this.host.string("date_format");
      if (equal(format, "discord"))
        return discord_date(ms, now_ms(), this.offset_minutes, this.us, this.host.boolean("show_time"));
      return date(ms, this.offset_minutes, format, this.host.boolean("show_time"));
    }
    $name_of(id) {
      return otherwise(map(find(iter(this.servers), (s) => equal(s[0], id)), (s) => clone(s[1])), () => `Server ${id}`);
    }
    $icon_of(id) {
      return and_then(and_then(find(iter(this.servers), (s) => equal(s[0], id)), (s) => s[2]), icon_src) ?? "";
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
    $read_about(id) {
      let tag = `about:${id}`;
      {
        let answer = this.host.ask("servers.details", { server: id }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $open(target) {
      let id = discord_id(target) ?? target;
      this.shown = clone(id), remove(this.problems, id), this.$draw(), this.$read_servers(), this.$read_about(id), this.$owner_fallback();
    }
    $wants_owner() {
      return this.host.boolean("owner") || this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner");
    }
    $ask_owner(owner) {
      if (!this.$wants_owner())
        return;
      if (contains_key(this.owners, owner) || !insert(this.owner_asked, owner))
        return;
      let tag = `owner:${owner}`;
      {
        let answer = this.host.ask("people.get", { person: owner }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      try {
        if (equal(tag, "servers")) {
          let value15, list;
          if ((value15 = answer, has(value15, "ok") && Array.isArray(value15.ok)) && (list = value15.ok, !0)) {
            if (this.servers = collect(iter(list).filter_map((s) => {
              try {
                return [
                  discord_id(requireValue(as_str(s?.id))) ?? "",
                  requireValue(as_str(s?.name)),
                  map(as_str(s?.icon), to_owned)
                ];
              } catch (error) {
                return propagate(error);
              }
            })), this.host.boolean("rail_tooltip"))
              this.$queue_all();
            this.$draw(), this.$remark();
          }
        } else {
          let id = strip_prefix(tag, "about:");
          if (id != null) {
            {
              let value17 = answer;
              if (has(value17, "ok")) {
                let about = about_answer(answer);
                if (about != null) {
                  let owner = clone(about.owner);
                  remove(this.problems, id), insert(this.about, id, about);
                  {
                    let owner20 = owner;
                    if (owner20 != null)
                      this.$ask_owner(owner20);
                  }
                }
              } else if (has(value17, "denied") || has(value17, "error")) {
                let reason = value17.error?.message ?? value17.denied?.reason;
                insert(this.problems, id, reason);
              } else if (value17 === "unsupported")
                insert(this.problems, id, "This Yapfast can't read a server's details yet.");
            }
            if (this.$owner_fallback(), equal(this.shown, id))
              this.$draw();
            this.$mark(id);
          } else {
            let value21, owner;
            if ((value21 = strip_prefix(tag, "owner:"), value21 != null) && (owner = value21, !0)) {
              let value22, found;
              if ((value22 = answer, has(value22, "ok")) && (found = value22.ok, !0)) {
                let name = as_str(found?.display_name) ?? as_str(found?.name) ?? "Unknown user";
                this.$owner_known(owner, name);
              } else
                insert(this.owner_failed, owner), this.$owner_fallback();
            } else {
              let owner = strip_prefix(tag, "ownerp:");
              if (owner != null) {
                let name24;
                {
                  let value25 = answer;
                  if (has(value25, "ok")) {
                    let found = value25.ok;
                    name24 = as_str(found?.name) ?? as_str(found?.username) ?? "Unknown user";
                  } else
                    name24 = "Unknown user";
                }
                this.$owner_known(owner, name24);
              }
            }
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $owner_known(owner, name) {
      if (insert(this.owners, owner, name), this.$draw(), this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner")) {
        let ids = collect(map(filter(iter(this.about), (arg27) => {
          let a = arg27[1];
          return equal(a.owner, owner);
        }), (arg26) => {
          let id = arg26[0];
          return clone(id);
        }));
        for (let item28 of items(ids)) {
          let id = item28;
          this.$mark(id);
        }
      }
    }
    $owner_fallback() {
      if (!this.host.boolean("owner"))
        return;
      let value29 = and_then(and_then(this.shown, (id) => get(this.about, id)), (a) => clone(a.owner));
      if (value29 == null)
        return;
      let owner = value29;
      if (contains_key(this.owners, owner) || !contains(this.owner_failed, owner) || !insert(this.owner_profiled, clone(owner)))
        return;
      let tag = `ownerp:${owner}`, server = clone(this.shown) ?? "";
      {
        let answer = this.host.ask("people.profile", { person: owner, server }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $queue_all() {
      for (let item31 of items(this.servers)) {
        let id = item31[0];
        if (insert(this.fetched, clone(id)))
          push_back(this.queue, clone(id));
      }
      this.$pump();
    }
    $pump() {
      for (let item32 of items(range(0, PER_TICK))) {
        let value33 = pop_front(this.queue);
        if (value33 == null)
          break;
        let id = value33;
        this.$read_about(id);
      }
      if (!is_empty(this.queue))
        timers_after(400, "pump");
    }
    $mark(id) {
      if (!this.host.boolean("rail_tooltip"))
        return;
      let value34 = get(this.about, id);
      if (value34 == null)
        return;
      let about = value34, lines = this.$lines(about, "tip_", !1);
      if (is_empty(lines))
        clear("Server", id).$call();
      else {
        let text = joinText(chars(lines.join(`
`)).take(200));
        PlaceMark.server(id).$tooltip(text).$send();
      }
    }
    $remark() {
      let ids = collect(clone(keys(this.about)));
      for (let item35 of items(ids)) {
        let id = item35;
        this.$mark(id);
      }
    }
    $lines(about, prefix, _dialog) {
      let on = (key) => this.host.boolean(`${prefix}${key}`), out = [];
      {
        let value36, owner, value37, name;
        if (on("owner") && (value36 = about.owner, value36 != null) && (owner = value36, !0) && (value37 = get(this.owners, owner), value37 != null) && (name = value37, !0))
          out = append(out, `Owner: ${name}`);
      }
      if (on("creation_date"))
        out = append(out, `Created: ${this.$when(about.created_ms)}`);
      {
        let value38, joined;
        if (on("join_date") && (value38 = about.joined_ms, value38 != null) && (joined = value38, !0))
          out = append(out, `Joined: ${this.$when(joined)}`);
      }
      if (on("boosts"))
        out = append(out, `Boosts: ${boosts_line(about)}`);
      {
        let value39, members;
        if (on("members") && (value39 = about.member_count, value39 != null) && (members = value39, !0))
          out = append(out, `Members: ${grouped(members)}`);
      }
      if (on("channels"))
        out = append(out, `Channels: ${grouped(Number(about.text_channels + about.voice_channels))}`);
      if (on("roles"))
        out = append(out, `Roles: ${grouped(Number(about.role_count))}`);
      if (on("features")) {
        let words = collect(map(iter(features(about, now_ms())), (f) => f[0]));
        if (!is_empty(words))
          out = append(out, `Features: ${words.join(", ")}`);
      }
      return out;
    }
    $draw() {
      let value40 = this.shown;
      if (value40 == null)
        return;
      let id = value40, rows = [], name = this.$name_of(id);
      if (this.host.boolean("show_icon"))
        rows = append(rows, row([list_row(this.$icon_of(id), name, "", !1, [])]));
      else
        rows = append(rows, row([title(name)]));
      {
        let value41 = [get(this.about, id), get(this.problems, id)];
        if (value41[1] != null && (() => {
          let why = value41[1];
          return !contains_key(this.about, id);
        })()) {
          let why = value41[1];
          rows = append(rows, row([muted(`Couldn't read this server: ${why}`)]));
        } else if (value41[0] == null)
          rows = append(rows, row([spinner("Reading the server")]));
        else if (value41[0] != null) {
          let about = value41[0];
          this.$facts(rows, id, about);
        }
      }
      dialog(tree(rows));
    }
    $facts(rows, id, about) {
      {
        let value42, banner;
        if (this.host.boolean("show_banner") && (value42 = and_then(about.banner, banner_src), value42 != null) && (banner = value42, !0))
          rows = append(rows, row([image(banner, "Server banner")]));
      }
      let on = (key) => this.host.boolean(key), pair = (label, value) => rows = append(rows, row([muted(label), value]));
      {
        let value43, owner;
        if (on("owner") && (value43 = about.owner, value43 != null) && (owner = value43, !0)) {
          let shown44;
          {
            let value45 = get(this.owners, owner);
            if (value45 != null)
              shown44 = clone(value45);
            else if (value45 == null && (() => contains(this.owner_profiled, owner) || !contains(this.owner_failed, owner))())
              shown44 = "Loading";
            else if (value45 == null)
              shown44 = "Not loaded";
          }
          pair("Server owner", link("owner", shown44));
        }
      }
      if (on("creation_date"))
        pair("Created", text(this.$when(about.created_ms)));
      if (on("join_date"))
        pair("Joined", text(otherwise(map(about.joined_ms, (ms) => this.$when(ms)), () => "-")));
      if (on("boosts"))
        pair("Server boosts", text(boosts_line(about)));
      if (on("members"))
        pair("Members", text(otherwise(map(about.member_count, grouped), () => "-")));
      if (on("channels"))
        pair("Channels", text(channels_line(about)));
      if (on("roles"))
        pair("Roles", text(grouped(Number(about.role_count))));
      if (on("features")) {
        let marks = features(about, now_ms());
        if (is_empty(marks))
          pair("Features", muted("None"));
        else
          rows = append(rows, row(map(iter(marks), (arg46) => {
            let words = arg46[0], tone = arg46[1];
            return badge(words, tone);
          })));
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
        this.$draw();
        let known = collect(values(this.about).filter_map((a) => clone(a.owner)));
        for (let item47 of items(known)) {
          let owner = item47;
          this.$ask_owner(owner);
        }
        if (this.host.boolean("rail_tooltip")) {
          if (this.$read_servers(), is_empty(this.servers))
            ;
          else
            this.$queue_all();
          this.$remark();
        } else
          clear_list("Server").$call();
      }
      for (let item48 of items(answers.replies)) {
        let tag = item48[0], answer = item48[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "pump"))
        this.$pump();
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value49 = input;
        if (value49?.kind === "menu" && (() => {
          let { action, target } = value49;
          return equal(action, "info");
        })()) {
          let { action, target } = value49;
          this.$open(target);
        } else if (value49?.kind === "widget" && (() => {
          let { slot, id } = value49;
          return equal(slot, "dialog") && equal(id, "owner");
        })()) {
          let { slot, id } = value49, value50, server, value51, owner;
          if ((value50 = this.shown, value50 != null) && (server = value50, !0) && (value51 = and_then(get(this.about, server), (a) => clone(a.owner)), value51 != null) && (owner = value51, !0))
            open_profile(owner, server);
        } else if (value49?.kind === "widget" && (() => {
          let { slot, id } = value49;
          return equal(slot, "settings.page") && equal(id, "#opened");
        })()) {
          let { slot, id } = value49;
          draw_page();
        } else if (value49?.kind === "dismissed" && (() => {
          let slot = value49.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value49.slot;
          this.shown = void 0;
        }
      }
    }
  }
  var plugin = new ServerInfo;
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
    }
  });
})();
