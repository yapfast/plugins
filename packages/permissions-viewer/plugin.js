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

  // packages/permissions-viewer/main.js
  var exports_main = {};
  __export(exports_main, {
    ADMINISTRATOR: () => ADMINISTRATOR,
    Details: () => Details,
    Entity: () => Entity,
    FRESH_MS: () => FRESH_MS,
    Giver: () => Giver,
    KEY: () => KEY,
    Kind: () => Kind,
    Loaded: () => Loaded,
    MOST: () => MOST,
    Member: () => Member,
    OPTIONS: () => OPTIONS2,
    PROFILES: () => PROFILES,
    PermissionsViewer: () => PermissionsViewer,
    Profile: () => Profile,
    Role: () => Role,
    SECTIONS: () => SECTIONS,
    View: () => View,
    all_or_none: () => all_or_none,
    bare: () => bare,
    bits: () => bits,
    channel_entities: () => channel_entities,
    count: () => count,
    effective: () => effective,
    every_bit: () => every_bit,
    has_overwrites: () => has_overwrites,
    held: () => held,
    hex: () => hex,
    labels: () => labels,
    name_clash: () => name_clash,
    parse_details: () => parse_details,
    parse_member: () => parse_member,
    permission_rows: () => permission_rows,
    role_entities: () => role_entities,
    role_entity: () => role_entity,
    same: () => same,
    server_entities: () => server_entities,
    strings: () => strings,
    user_entities: () => user_entities,
    why: () => why
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/permissions-viewer/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.permissions-viewer",
    name: "Permissions Viewer",
    version: "1.0.1",
    description: "See what a member, a channel or a server's roles may do, even where you can't edit them. View permissions on a member's, a channel's, a server's or a role's menu opens a window with every permission a role grants or a channel overwrite allows or denies, who gives each one, and a search; a member's profile can list their permissions too. A port of Vencord's PermissionsViewer and BetterDiscord's PermissionsViewer.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/permissions-viewer",
    source: "https://github.com/yapfast/plugins/tree/main/packages/permissions-viewer",
    script: "plugin.js",
    limits: { memory_pages: 64, storage_bytes: 65536 },
    activation: { on: ["startup", "event:room_selected", "event:profile_open", "menu"] },
    permissions: { capabilities: ["people.read", "servers.read", "clipboard.write", "storage"] },
    menus: [
      { target: "user", icon: "shield", label: "View permissions", action: "user", when: { dm: !1, setting: { setting: "context_menus", is: !0 } } },
      { target: "user_profile", icon: "shield", label: "View permissions", action: "user", when: { dm: !1, setting: { setting: "context_menus", is: !0 } } },
      { target: "channel", icon: "shield", label: "View permissions", action: "channel", when: { setting: { setting: "context_menus", is: !0 } } },
      { target: "server", icon: "shield", label: "View permissions", action: "server", when: { setting: { setting: "context_menus", is: !0 } } },
      { target: "server_header", icon: "shield", label: "View permissions", action: "server", when: { setting: { setting: "context_menus", is: !0 } } },
      { target: "role", icon: "shield", label: "View permissions", action: "role", when: { setting: { setting: "context_menus", is: !0 } } }
    ],
    settings: [
      { key: "context_menus", type: "bool", label: "Menu rows", description: "View permissions on a member's, a channel's, a server's and a role's menu.", default: !0 },
      { key: "popouts", type: "bool", label: "Permissions on profiles", description: "A Permissions section on a member's profile in a server, listing what their roles let them do. It reads the server's roles when a profile opens, and trusts them for a minute.", default: !0 },
      {
        key: "popout_where",
        type: "select",
        label: "Which profiles",
        description: "The small card, or only the full profile.",
        default: "any",
        options: [{ value: "any", label: "Card and full profile" }, { value: "full", label: "Full profile only" }],
        when: { show: { setting: "popouts", is: !0 } }
      },
      {
        key: "popout_which",
        type: "select",
        label: "Which permissions on a profile",
        description: "Every permission their roles give, or only the powerful ones Discord asks moderators to protect with two-factor authentication.",
        default: "all",
        options: [{ value: "all", label: "Every permission they hold" }, { value: "key", label: "Only the powerful ones" }],
        when: { show: { setting: "popouts", is: !0 } }
      },
      {
        key: "permissions_sort_order",
        type: "select",
        label: "Which role gets the credit",
        description: "The sort method used for defining which role grants a member a certain permission: the highest role that has it, or the lowest.",
        default: "highest",
        options: [{ value: "highest", label: "Highest role" }, { value: "lowest", label: "Lowest role" }]
      },
      { key: "show_neutral", type: "bool", label: "Show neutral permissions", description: "Also list the permissions a role or an overwrite neither allows nor denies, in the muted ink.", default: !1 },
      { key: "channel_effective", type: "bool", label: "A member's permissions in the open channel", description: "On a member's window: one more view of what they may do in the channel you have open, once its overwrites are worked in, in Discord's order. One extra read when the window opens.", default: !0 }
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
  var optional = (x) => iter(x == null ? [] : [x]);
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
  var values = (x) => iter(Object.values(x));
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  var ptr_eq = (a, b) => a === b;
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var bitAnd = (a, b) => Number(BigInt(a ?? 0) & BigInt(b ?? 0)), bitOr = (a, b) => Number(BigInt(a ?? 0) | BigInt(b ?? 0)), bitRemove = (a, b) => Number(BigInt(a ?? 0) & ~BigInt(b ?? 0));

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
  class ProfileOpen {
    person = "";
    server = void 0;
    large = !1;
    beside_dm = !1;
    static of(event) {
      try {
        if (!equal(to_string(event.kind), "profile_open"))
          return;
        let payload = event.payload;
        return Object.assign(new ProfileOpen, {
          person: requireValue(filter(as_str(payload?.person), (person) => !is_empty(person))),
          server: map(filter(as_str(payload?.server), (server) => !is_empty(server)), to_owned),
          large: as_bool(payload?.large) ?? !1,
          beside_dm: as_bool(payload?.beside_dm) ?? !1
        });
      } catch (error) {
        return propagate(error);
      }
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function divider() {
    return { kind: "divider" };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function swatch(colour, text22) {
    return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text22, 200) };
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
  function switch_(id, label, description, on) {
    return { kind: "toggle", id, text: clip(label, 200), description: clip(description, 600), checked: on };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function plain_badge(words, tone) {
    return button_face(badge(words, tone), "ghost");
  }
  function button_face(cell47, variant) {
    return cell47.variant = variant, cell47;
  }
  function fill(cell49) {
    return cell49.fill = !0, cell49;
  }
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
  }
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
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

  // packages/permissions-viewer/perms.js
  var GROUPS = [
    [
      "General Server Permissions",
      [
        [10, "View Channels", "Allows members to view channels by default (excluding private channels)."],
        [4, "Manage Channels", "Allows members to create, edit, or delete channels."],
        [
          28,
          "Manage Roles",
          "Allows members to create new roles and edit or delete roles lower than their highest role. Also allows members to change permissions of individual channels that they have access to."
        ],
        [43, "Create Expressions", "Allows members to add custom emoji, stickers, and sounds in this server."],
        [
          30,
          "Manage Expressions",
          "Allows members to edit or remove custom emoji, stickers, and sounds in this server."
        ],
        [7, "View Audit Log", "Allows members to view a record of who made which changes in this server."],
        [
          19,
          "View Server Insights",
          "Allows members to view Server Insights, which shows data on community growth, engagement, and more. This will allow them to see certain data about channel activity, even for channels they cannot access."
        ],
        [
          29,
          "Manage Webhooks",
          "Allows members to create, edit, or delete webhooks, which can post messages from other apps or sites into this server."
        ],
        [
          5,
          "Manage Server",
          "Allow members to change this server's name, switch regions, view all invites, add apps to this server and create and update AutoMod rules."
        ]
      ]
    ],
    [
      "Membership Permissions",
      [
        [0, "Create Invite", "Allows members to invite new people to this server."],
        [
          26,
          "Change Nickname",
          "Allows members to change their own nickname, a custom name for just this server."
        ],
        [27, "Manage Nicknames", "Allows members to change the nicknames of other members."],
        [
          1,
          "Kick, Approve, and Reject Members",
          "Kick will remove other members from this server. Kicked members will be able to rejoin if they have another invite. If the server enables Member Requirements, this permission enables the ability to approve or reject members who request to join."
        ],
        [
          2,
          "Ban Members",
          "Allows members to permanently ban and delete the message history of other members from this server."
        ],
        [
          40,
          "Timeout Members",
          "When you put a user in timeout they will not be able to send messages in chat, reply within threads, react to messages, or speak in voice or Stage channels."
        ]
      ]
    ],
    [
      "Text Channel Permissions",
      [
        [
          11,
          "Send Messages and Create Posts",
          "Allow members to send messages in text channels and create posts in forum channels."
        ],
        [
          38,
          "Send Messages in Threads and Posts",
          "Allow members to send messages in threads and in posts on forum channels."
        ],
        [35, "Create Public Threads", "Allow members to create threads that everyone in a channel can view."],
        [36, "Create Private Threads", "Allow members to create invite-only threads."],
        [14, "Embed Links", "Allows links that members share to show embedded content in text channels."],
        [15, "Attach Files", "Allows members to upload files or media in text channels."],
        [
          6,
          "Add Reactions",
          "Allows members to add new emoji reactions to a message. If this permission is disabled, members can still react using any existing reactions on a message."
        ],
        [
          18,
          "Use External Emoji",
          "Allows members to use emoji from other servers, if they’re a Discord Nitro member."
        ],
        [
          37,
          "Use External Stickers",
          "Allows members to use stickers from other servers, if they’re a Discord Nitro member."
        ],
        [
          17,
          "Mention @everyone, @here, and All Roles",
          "Allows members to use @everyone (everyone in the server) or @here (only online members in that channel). They can also @mention all roles, even if the role’s “Allow anyone to mention this role” permission is disabled."
        ],
        [13, "Manage Messages", "Allows members to delete or remove embeds from messages by other members."],
        [51, "Pin Messages", "Allows members to pin or unpin any message."],
        [52, "Bypass Slowmode", "Allows members to send messages without being affected by slowmode."],
        [
          34,
          "Manage Threads and Posts",
          "Allows members to rename, delete, close, and turn on slow mode for threads and posts. They can also view private threads."
        ],
        [
          16,
          "Read Message History",
          "Allows members to read previous messages sent in channels. If this permission is disabled, members only see messages sent when they are online. This does not fully apply to threads and forum posts."
        ],
        [
          12,
          "Send Text-to-Speech Messages",
          "Allows members to send text-to-speech messages by starting a message with /tts. These messages can be heard by anyone focused on the channel."
        ],
        [46, "Send Voice Messages", "Allows members to send voice messages."],
        [49, "Create Polls", "Allows members to create polls."]
      ]
    ],
    [
      "Voice Channel Permissions",
      [
        [20, "Connect", "Allows members to join voice channels and hear others."],
        [
          21,
          "Speak",
          "Allows members to talk in voice channels. If this permission is disabled, members are default muted until somebody with the “Mute Members” permission un-mutes them."
        ],
        [9, "Video", "Allows members to share their video, screen share, or stream a game in this server."],
        [42, "Use Soundboard", "Allows members to send sounds from server soundboard."],
        [
          45,
          "Use External Sounds",
          "Allows members to use sounds from other servers, if they're a Discord Nitro member."
        ],
        [
          25,
          "Use Voice Activity",
          "Allows members to speak in voice channels by simply talking. If this permission is disabled, members are required to use Push-to-talk. Good for controlling background noise or noisy members."
        ],
        [
          8,
          "Priority Speaker",
          "Allows members to be more easily heard in voice channels. When activated, the volume of others without this permission will be automatically lowered."
        ],
        [22, "Mute Members", "Allows members to mute other members in voice channels for everyone."],
        [
          23,
          "Deafen Members",
          "Allows members to deafen other members in voice channels, which means they won’t be able to speak or hear others."
        ],
        [
          24,
          "Move Members",
          "Allows members to disconnect or move other members between voice channels that the member with this permission has access to."
        ],
        [48, "Set Voice Channel Status", "Allows members to create and edit voice channel status."]
      ]
    ],
    [
      "Apps Permissions",
      [
        [
          31,
          "Use Application Commands",
          "Allows members to use commands from applications, including slash commands and context menu commands."
        ],
        [39, "Use Activities", "Allows members to use Activities."],
        [
          50,
          "Use External Apps",
          "Allows apps that members have added to their account to post messages. When disabled, the messages will be private."
        ]
      ]
    ],
    [
      "Stage Channel Permissions",
      [
        [
          32,
          "Request to Speak",
          "Allow requests to speak in Stage channels. Stage moderators manually approve or deny each request."
        ]
      ]
    ],
    [
      "Events Permissions",
      [
        [44, "Create Events", "Allows members to create events."],
        [33, "Manage Events", "Allows members to edit and cancel events."]
      ]
    ],
    [
      "Advanced Permissions",
      [
        [
          3,
          "Administrator",
          "Members with this permission will have every permission and will also bypass all channel specific permissions or restrictions (for example, these members would get access to all private channels)."
        ]
      ]
    ]
  ];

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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
  }

  // kit/server.js
  function overwrites_answer(answer_) {
    let result = answer(answer_);
    if (result?.overwrites)
      result.overwrites = result.overwrites.map((o) => hydrate(new Overwrite, o));
    return result;
  }
  class Overwrite {
    id = "";
    kind = "";
    allow = "";
    deny = "";
    $allow_bits() {
      return parse(this.allow) ?? 0;
    }
    $deny_bits() {
      return parse(this.deny) ?? 0;
    }
    $is_role() {
      return equal(this.kind, "role");
    }
  }

  // packages/permissions-viewer/main.js
  var ADMINISTRATOR = 3, KEY = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41], FRESH_MS = 60000, MOST = 250, OPTIONS2 = 64, PROFILES = 32;
  function bare(id) {
    return otherwise(discord_id(id), () => rsplit(id, ":").next() ?? id);
  }
  function same(a, b) {
    return equal(a, b) || equal(bare(a), bare(b));
  }
  function every_bit() {
    return iter(GROUPS).flat_map((arg2) => {
      let list = arg2[1];
      return iter(list);
    }).fold(0, (all, arg1) => {
      let bit = arg1[0];
      return bitOr(all, 2 ** bit);
    });
  }
  function bits(text) {
    return parse(text.trim()) ?? 0;
  }
  function hex(colour) {
    return `#${format(colour & 16777215, "06x")}`;
  }
  function parse_details(details) {
    try {
      let roles = collect(iter(as_array(details?.roles)).filter_map((role) => {
        try {
          return Object.assign(new Role, {
            id: requireValue(as_str(role?.id)),
            name: as_str(role?.name) ?? "",
            colour: filter(map(as_u64(role?.colour), (colour) => integer(colour)), (colour) => !equal(colour, 0)),
            icon: as_str(role?.icon) ?? "",
            position: as_i64(role?.position) ?? 0,
            permissions: bits(as_str(role?.permissions) ?? "0")
          });
        } catch (error) {
          return propagate(error);
        }
      }));
      return Object.assign(new Details, {
        roles,
        owner: map(filter(as_str(details?.owner), (owner) => !is_empty(owner)), to_owned),
        mine: bits(as_str(details?.permissions) ?? "0")
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function strings(value) {
    return collect(map(iter(as_array(value)).filter_map(as_str), to_owned));
  }
  function parse_member(member) {
    return map(as_str(member?.id), (id) => Object.assign(new Member, {
      id,
      name: as_str(member?.name) ?? "",
      avatar: as_str(member?.avatar) ?? "",
      role_ids: strings(member?.roles),
      role_names: []
    }));
  }
  function held(roles, server, member) {
    let found = collect(filter(filter(iter(roles), (role) => !same(role.id, server)), (role) => {
      if (is_empty(member.role_ids))
        return iter(member.role_names).any((name) => equal(name, role.name));
      else
        return iter(member.role_ids).any((id) => same(id, role.id));
    }));
    return sort_by_key(found, (role) => -role.position), found = extended(found, filter(iter(roles), (role) => same(role.id, server))), found;
  }
  function name_clash(roles, server, member) {
    return is_empty(member.role_ids) && iter(member.role_names).any((name) => filter(iter(roles), (role) => !same(role.id, server) && equal(role.name, name)).count() > 1);
  }
  function effective(base, server, ids, person, overwrites) {
    if (!equal(bitAnd(base, 2 ** ADMINISTRATOR), 0))
      return MAX;
    let bits3 = base;
    {
      let value4, everyone;
      if ((value4 = find(iter(overwrites), (o) => o.$is_role() && same(o.id, server)), value4 != null) && (everyone = value4, !0))
        bits3 = bitOr(bitRemove(bits3, everyone.$deny_bits()), everyone.$allow_bits());
    }
    let value5 = [0, 0], allow = value5[0], deny = value5[1];
    for (let item6 of items(filter(iter(overwrites), (o) => o.$is_role() && !same(o.id, server) && iter(ids).any((id) => same(id, o.id))))) {
      let overwrite = item6;
      allow = bitOr(allow, overwrite.$allow_bits()), deny = bitOr(deny, overwrite.$deny_bits());
    }
    bits3 = bitOr(bitRemove(bits3, deny), allow);
    {
      let value7, own;
      if ((value7 = find(iter(overwrites), (o) => !o.$is_role() && same(o.id, person)), value7 != null) && (own = value7, !0))
        bits3 = bitOr(bitRemove(bits3, own.$deny_bits()), own.$allow_bits());
    }
    return bits3;
  }
  function all_or_none(entity, held8) {
    entity.allow = bitAnd(held8, every_bit()), entity.deny = bitRemove(every_bit(), held8);
  }
  function role_entities(roles, server) {
    let list = collect(filter(iter(roles), (role) => !same(role.id, server)));
    return sort_by_key(list, (role) => -role.position), list = extended(list, filter(iter(roles), (role) => same(role.id, server))), collect(map(iter(list), (role) => role_entity(role, server)));
  }
  function role_entity(role, server) {
    let name9;
    if (same(role.id, server))
      name9 = "@everyone";
    else
      name9 = as_str(role.name);
    let entity = Entity.new_(role.id, name9, "Role");
    return entity.colour = role.colour, entity.picture = clone(role.icon), entity.allow = role.permissions, entity;
  }
  function server_entities(details, server) {
    let all = [], mine = Entity.new_("mine", "You", "Mine");
    return all_or_none(mine, details.mine), all = append(all, mine), all = extended(all, role_entities(details.roles, server)), all;
  }
  function user_entities(details, server, member, here, highest_first) {
    let roles = held(details.roles, server, member), base = iter(roles).fold(0, (all, role) => bitOr(all, role.permissions)), owner = is_some_and(details.owner, (owner) => same(owner, member.id)), credit = clone(roles);
    if (!highest_first)
      credit.reverse();
    let by = collect(map(iter(credit), (role) => Object.assign(new Giver, {
      name: (() => {
        if (same(role.id, server))
          return "@everyone";
        else
          return clone(role.name);
      })(),
      permissions: role.permissions,
      colour: role.colour
    }))), all_of_it = owner || !equal(bitAnd(base, 2 ** ADMINISTRATOR), 0), combined = Entity.new_("combined", "Effective permissions", "Effective");
    all_or_none(combined, (() => {
      if (all_of_it)
        return MAX;
      else
        return base;
    })()), combined.by = by, combined.owner = owner;
    let all = [combined];
    {
      let value10, name, overwrites;
      if ((value10 = here, value10 != null) && (name = value10[0], !0) && (overwrites = value10[1], !0) && !owner) {
        let ids = collect(map(iter(roles), (role) => clone(role.id))), channel = Entity.new_("here", `In #${name}`, "Here");
        all_or_none(channel, effective(base, server, ids, member.id, overwrites)), all = append(all, channel);
      }
    }
    if (owner) {
      let crown = Entity.new_("owner", "Server owner", "Owner");
      all_or_none(crown, MAX), crown.owner = !0, all = append(all, crown);
    }
    return all = extended(all, map(iter(roles), (role) => role_entity(role, server))), all;
  }
  function channel_entities(details, server, mine, overwrites, people) {
    let all = [], you = Entity.new_("mine", "You here", "Mine");
    all_or_none(you, mine), all = append(all, you);
    let roles = collect(map(filter(iter(overwrites), (o) => o.$is_role()), (o) => [o, find(iter(details.roles), (role) => same(role.id, o.id))]));
    sort_by_key(roles, (arg11) => {
      let o = arg11[0], role = arg11[1];
      return [same(o.id, server), { variant: "Reverse", data: map_or(role, 0, (role12) => role12.position) }];
    });
    for (let item13 of items(roles)) {
      let overwrite = item13[0], role = item13[1], name14;
      if (same(overwrite.id, server))
        name14 = "@everyone";
      else
        name14 = map_or_else(role, () => "Unknown role", (role15) => clone(role15.name));
      let entity = Entity.new_(overwrite.id, name14, "Role");
      entity.colour = and_then(role, (role16) => role16.colour), entity.picture = map(role, (role17) => clone(role17.icon)) ?? "", entity.allow = overwrite.$allow_bits(), entity.deny = overwrite.$deny_bits(), all = append(all, entity);
    }
    for (let item18 of items(filter(iter(overwrites), (o) => !o.$is_role()))) {
      let overwrite = item18, value19 = otherwise(clone(get(people, bare(overwrite.id))), () => ["Unknown member", ""]), name = value19[0], avatar = value19[1], entity = Entity.new_(overwrite.id, name, "Member");
      entity.picture = avatar, entity.allow = overwrite.$allow_bits(), entity.deny = overwrite.$deny_bits(), all = append(all, entity);
    }
    return all;
  }
  function has_overwrites(overwrites, server) {
    return iter(overwrites).any((o) => !(o.$is_role() && same(o.id, server)) || !equal(o.$allow_bits(), 0) || !equal(o.$deny_bits(), 0));
  }
  function labels(entities) {
    return collect(map(iter(entities), (entity) => {
      if (filter(iter(entities), (other) => equal(other.name, entity.name)).count() > 1)
        return `${entity.name} (${bare(entity.id)})`;
      else
        return clone(entity.name);
    }));
  }
  function count(tree) {
    let value20 = tree;
    if (object(value20)) {
      let map2 = value20;
      return Number(contains_key(map2, "kind") || contains_key(map2, "cells")) + map(values(map2), count).sum();
    } else if (Array.isArray(value20))
      return map(iter(value20), count).sum();
    else
      return 0;
  }
  function permission_rows(entity, find, neutral, by) {
    let find21 = find.trim().toLowerCase(), rows = [];
    for (let item22 of items(GROUPS)) {
      let group = item22[0], list = item22[1], lines = [];
      for (let item23 of items(list)) {
        let bit = item23[0], title = item23[1], text2 = item23[2];
        if (!is_empty(find21) && !contains(title.toLowerCase(), find21))
          continue;
        {
          let value24 = entity.$state(bit);
          if (value24 === "Allowed" || value24 === "Denied") {
            let allowed = equal(entity.$state(bit), "Allowed"), cells = [
              glyph((() => {
                if (allowed)
                  return "check";
                else
                  return "close";
              })(), (() => {
                if (allowed)
                  return "success";
                else
                  return "danger";
              })()),
              tip(text(title), text2)
            ];
            if (by && allowed) {
              let givers = entity.$granted_by(bit);
              {
                let value25, first2;
                if ((value25 = first(givers), value25 != null) && (first2 = value25, !0))
                  cells = append(cells, at_end(tip(muted(first2), `Granted by ${givers.join(", ")}`)));
              }
            }
            lines = append(lines, row(cells));
          } else if (value24 === "Neutral" && (() => neutral)())
            lines = append(lines, row([tip(muted(title), `${text2} Not set here.`)]));
        }
      }
      if (!is_empty(lines))
        rows = append(rows, row([caption(group)])), rows = extended(rows, lines);
    }
    return rows;
  }
  function why(answer) {
    let value26 = answer;
    if (has(value26, "error")) {
      let message = value26.error?.message ?? value26.denied?.reason;
      return clone(message);
    } else if (has(value26, "denied")) {
      let reason = value26.error?.message ?? value26.denied?.reason;
      return clone(reason);
    } else
      return "no answer";
  }
  var SECTIONS = [
    ["Where it shows", ["context_menus", "popouts", "popout_where", "popout_which"]],
    ["In the window", ["permissions_sort_order", "show_neutral"]],
    ["Members", ["channel_effective"]]
  ];

  class Role {
    id = "";
    name = "";
    colour = void 0;
    icon = "";
    position = 0;
    permissions = 0;
  }

  class Details {
    roles = [];
    owner = void 0;
    mine = 0;
  }

  class Member {
    id = "";
    name = "";
    avatar = "";
    role_ids = [];
    role_names = [];
  }

  class Giver {
    name = "";
    permissions = 0;
    colour = void 0;
  }

  class Entity {
    id = "";
    name = "";
    kind = "Mine";
    colour = void 0;
    picture = "";
    allow = 0;
    deny = 0;
    by = [];
    owner = !1;
    static new_(id, name, kind) {
      return Object.assign(new Entity, {
        id,
        name,
        kind,
        colour: void 0,
        picture: "",
        allow: 0,
        deny: 0,
        by: [],
        owner: !1
      });
    }
    $state(bit) {
      let flag = 2 ** bit;
      if (!equal(bitAnd(this.allow, flag), 0))
        return "Allowed";
      else if (!equal(bitAnd(this.deny, flag), 0))
        return "Denied";
      else
        return "Neutral";
    }
    $granted_by(bit) {
      if (this.owner)
        return ["Server owner"];
      let flag = 2 ** bit;
      return collect(map(filter(iter(this.by), (giver) => !equal(bitAnd(giver.permissions, flag), 0) || !equal(bitAnd(giver.permissions, 2 ** ADMINISTRATOR), 0)), (giver) => clone(giver.name)));
    }
  }

  class View {
    serial = 0;
    server = "";
    target = "User";
    pick = void 0;
    find = "";
    pfind = "";
    header = "";
    details = "Waiting";
    member = "Waiting";
    access = "Waiting";
    here = "Waiting";
    here_name = "";
    people = Object.create(null);
  }

  class Profile {
    person = "";
    server = "";
    member = "Waiting";
  }

  class PermissionsViewer {
    host = new Host;
    picker = Picker.default_();
    started = !1;
    room = void 0;
    serial = 0;
    view = void 0;
    cache = Object.create(null);
    servers = Object.create(null);
    profiles = [];
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host), this.picker.$refresh(this.host), this.$page();
    }
    $call(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $want_details(server) {
      let now = now_ms();
      {
        let value28, at, details;
        if ((value28 = get(this.cache, server), value28 != null) && (at = value28[0], !0) && (details = value28[1], !0) && saturating_sub(now, at) < FRESH_MS) {
          let details29 = clone(details);
          this.$have_details(server, details29);
          return;
        }
      }
      this.$call("servers.details", { server }, `d:${server}`);
    }
    $have_details(server, details) {
      {
        let value30, view;
        if ((value30 = this.view, value30 != null) && (view = value30, !0) && equal(view.server, server))
          view.details = { variant: "Done", data: clone(details) };
      }
      this.$draw(), this.$draw_profiles(server);
    }
    $open(target, server, pick) {
      this.serial += 1;
      let serial = this.serial, server31 = bare(server), header32;
      if (target === "Server")
        header32 = map(get(this.servers, server31), (arg34) => {
          let name = arg34[0];
          return clone(name);
        }) ?? "";
      else
        header32 = "";
      this.view = Object.assign(new View, {
        serial,
        server: clone(server31),
        target: clone(target),
        pick,
        find: "",
        pfind: "",
        header: header32,
        details: "Waiting",
        member: "Waiting",
        access: "Waiting",
        here: "Waiting",
        here_name: "",
        people: Object.create(null)
      }), this.$draw_open();
      {
        let value35 = target;
        if (value35 === "Server") {
          if (is_empty(this.servers))
            this.$call("servers.list", {}, "servers");
        } else if (value35?.variant === "Channel") {
          let room = value35.data;
          this.$call("rooms.get", { room }, `r:${serial}`), this.$call("rooms.overwrites", { room }, `a:${serial}`);
        } else if (value35?.variant === "User") {
          let person = value35.data;
          this.$call("people.member", { server: server31, person }, `m:${serial}`);
          {
            let value36, room, name, room_server;
            if (this.host.boolean("channel_effective") && (value36 = clone(this.room), value36 != null) && (room = value36[0], !0) && (name = value36[1], !0) && (room_server = value36[2], !0) && same(room_server, server31)) {
              {
                let value37, view;
                if ((value37 = this.view, value37 != null) && (view = value37, !0))
                  view.here_name = name;
              }
              this.$call("rooms.overwrites", { room }, `h:${serial}`);
            }
          }
        }
      }
      this.$want_details(server31);
    }
    $entities(view) {
      let details38;
      {
        let value39 = view.details;
        if (value39?.variant === "Done")
          details38 = value39.data;
        else if (value39?.variant === "Failed") {
          let why40 = value39.data;
          return error(`The server's roles couldn't be read: ${why40}`);
        } else if (value39 === "Waiting")
          return error("");
      }
      return (() => {
        let value41 = view.target;
        if (value41 === "Server")
          return server_entities(details38, view.server);
        else if (value41?.variant === "Channel") {
          let value42 = view.access;
          if (value42?.variant === "Done") {
            let access = value42.data;
            return channel_entities(details38, view.server, bits(access.permissions), access.overwrites, view.people);
          } else if (value42?.variant === "Failed") {
            let why43 = value42.data;
            return error(`The channel's overwrites couldn't be read: ${why43}`);
          } else if (value42 === "Waiting")
            return error("");
        } else if (value41?.variant === "User") {
          let value44 = view.member;
          if (value44?.variant !== "Done")
            return error(map(Loaded.prototype.$failed.call(view.member), (why45) => `Their roles couldn't be read: ${why45}`) ?? "");
          let member = value44.data, here = map(Loaded.prototype.$done.call(view.here), (access) => [
            as_str(view.here_name),
            access.overwrites
          ]);
          return user_entities(details38, view.server, member, here, !equal(this.host.string("permissions_sort_order"), "lowest"));
        }
      })();
    }
    $title(view) {
      let name46;
      if (view.target?.variant === "User")
        name46 = map(Loaded.prototype.$done.call(view.member), (member) => clone(member.name)) ?? "";
      else
        name46 = clone(view.header);
      if (is_empty(name46))
        return "Permissions";
      else
        return `${name46} permissions`;
    }
    $view_tree(view) {
      let rows = [row([title(this.$title(view))])], subtitle48;
      {
        let value49 = view.target;
        if (value49 === "Server")
          subtitle48 = "What each role of the server allows. Pick one to see its permissions.";
        else if (value49?.variant === "Channel")
          subtitle48 = "What the channel's overwrites allow or deny each role and member, over what their roles give.";
        else if (value49?.variant === "User")
          subtitle48 = "What their roles let them do, and which role gives each permission.";
      }
      rows = append(rows, row([muted(subtitle48)]));
      {
        let value50, member, details;
        if ((value50 = [
          view.target,
          Loaded.prototype.$done.call(view.member),
          Loaded.prototype.$done.call(view.details)
        ], value50[0]?.variant === "User" && value50[1] != null && value50[2] != null) && (member = value50[1], !0) && (details = value50[2], !0) && name_clash(details.roles, view.server, member))
          rows = append(rows, row([muted("Roles matched by name; two roles share a name.")]));
      }
      let entities51;
      {
        let value52 = this.$entities(view);
        if (!failed(value52))
          entities51 = value52;
        else if (failed(value52) && (() => {
          let why53 = value52.failure;
          return is_empty(why53);
        })()) {
          let why53 = value52.failure;
          return rows = append(rows, row([spinner("Reading the roles")])), tree(rows);
        } else if (failed(value52)) {
          let why54 = value52.failure;
          return rows = append(rows, row([empty_state("shield", "Couldn't read the permissions", why54)])), tree(rows);
        }
      }
      if (is_empty(entities51))
        return rows = append(rows, row([
          empty_state("shield", "No permissions to display", "Nothing here allows or denies anything.")
        ])), tree(rows);
      let find2 = view.find.trim().toLowerCase(), shown = collect(filter(iter(entities51), (entity) => is_empty(find2) || contains(entity.name.toLowerCase(), find2))), chosen = otherwise(and_then(view.pick, (pick) => find(iter(shown), (entity) => same(entity.id, pick))), () => first(shown));
      if (len(entities51) > 8 || !is_empty(find2))
        rows = append(rows, row([input("find", "Search roles and members", view.find)]));
      let value55 = chosen;
      if (value55 == null)
        return rows = append(rows, row([empty_state("search", "Nothing matches", "Try another name.")])), tree(rows);
      let chosen56 = value55, names = labels(shown), picked = iter(shown).position((entity) => ptr_eq(entity, chosen56)) ?? 0, options = collect(map(zip(iter(shown), names).take(OPTIONS2), (arg57) => {
        let entity = arg57[0], name = arg57[1];
        return [clone(name), clone(entity.picture)];
      })), value = clone(names[picked]);
      if (picked >= OPTIONS2)
        value = map(first(options), (arg58) => {
          let name = arg58[0];
          return clone(name);
        }) ?? "";
      if (rows = append(rows, row([fill(picker_with_icons("pick", "Looking at", options, value))])), len(shown) > OPTIONS2)
        rows = append(rows, row([muted(`${len(shown) - OPTIONS2} more: search to narrow the list.`)]));
      let head59;
      {
        let value60 = chosen56.kind;
        if ((value60 === "Role" || value60 === "Owner") && (() => chosen56.colour != null)())
          head59 = swatch(hex(chosen56.colour ?? 0), chosen56.name);
        else if (value60 === "Role")
          head59 = icon_text("shield", chosen56.name);
        else if (value60 === "Owner")
          head59 = icon_text("crown", chosen56.name);
        else if (value60 === "Member")
          head59 = text(chosen56.name);
        else
          head59 = icon_text("shield", chosen56.name);
      }
      let head_row = [
        head59,
        at_end(plain_badge(Kind.prototype.$word.call(chosen56.kind), "muted"))
      ];
      if ((() => {
        let value61 = chosen56.kind;
        if (value61 === "Role" || value61 === "Member")
          return !0;
        else
          return !1;
      })())
        head_row = append(head_row, at_end(small(secondary("copy", "Copy ID"))));
      rows = append(rows, row(head_row)), rows = append(rows, row([
        input("pfind", "Search permissions", view.pfind),
        switch_("neutral", "Show neutral permissions", "", this.host.boolean("show_neutral"))
      ]));
      let neutral = this.host.boolean("show_neutral"), lines = permission_rows(chosen56, view.pfind, neutral, !0), tree2 = tree(clone(iter(rows)).chain(clone(iter(lines))));
      if (count(tree2) > MOST)
        lines = permission_rows(chosen56, view.pfind, neutral, !1), tree2 = tree(clone(iter(rows)).chain(clone(iter(lines))));
      if (is_empty(lines))
        return rows = append(rows, row([
          empty_state("search", "No permissions to display", (() => {
            if (neutral)
              return "No permission matches.";
            else
              return "Nothing is allowed or denied here. Show neutral permissions lists the rest.";
          })())
        ])), tree(rows);
      if (count(tree2) > MOST)
        return truncate(lines, Math.max(saturating_sub(len(lines), count(tree2) - MOST), 1)), rows = extended(rows, lines), rows = append(rows, row([muted("More permissions match: search to narrow the list.")])), tree(rows);
      return tree2;
    }
    $draw_open() {
      let value62, view;
      if ((value62 = this.view, value62 != null) && (view = value62, !0))
        dialog_about(view.server, this.$view_tree(view));
    }
    $draw() {
      let value63, view;
      if ((value63 = this.view, value63 != null) && (view = value63, !0))
        set_slot("dialog", this.$view_tree(view));
    }
    $profile_opened(opened) {
      let value64 = map(opened.server, (server) => bare(server));
      if (value64 == null) {
        clear_slot_for("profile.section", opened.person);
        return;
      }
      let server = value64, covered = this.picker.scope.$covers(`discord:${server}:0`);
      if (!this.host.boolean("popouts") || !covered || equal(this.host.string("popout_where"), "full") && !opened.large) {
        clear_slot_for("profile.section", opened.person);
        return;
      }
      if (retain(this.profiles, (profile) => !same(profile.person, opened.person)), this.profiles = append(this.profiles, Object.assign(new Profile, {
        person: clone(opened.person),
        server: clone(server),
        member: "Waiting"
      })), len(this.profiles) > PROFILES) {
        let gone = remove(this.profiles, 0);
        clear_slot_for("profile.section", gone.person);
      }
      let tag = `pm:${opened.person}`;
      this.$call("people.member", { server, person: opened.person }, tag), this.$want_details(server);
    }
    $profile_tree(profile) {
      try {
        let details = requireValue(get(this.cache, profile.server))[1], member = requireValue(Loaded.prototype.$done.call(profile.member)), roles = held(details.roles, profile.server, member), owner = is_some_and(details.owner, (owner) => same(owner, member.id)), highest = !equal(this.host.string("permissions_sort_order"), "lowest"), credit = clone(roles);
        if (!highest)
          credit.reverse();
        let key_only = equal(this.host.string("popout_which"), "key"), chips = [];
        for (let item65 of items(GROUPS)) {
          let list = item65[1];
          for (let item66 of items(list)) {
            let bit = item66[0], title = item66[1];
            if (key_only && !contains(KEY, bit))
              continue;
            let value67 = find(iter(credit), (role) => !equal(bitAnd(role.permissions, 2 ** bit), 0));
            if (value67 == null)
              continue;
            let role = value67, name68;
            if (same(role.id, profile.server))
              name68 = "@everyone";
            else
              name68 = as_str(role.name);
            let swatch2 = tip(swatch(map(role.colour, hex) ?? "", title), `Granted by ${name68}`);
            chips = append(chips, [role.position, swatch2]);
          }
        }
        sort_by_key(chips, (arg69) => -arg69[0]);
        let cells = [];
        if (owner)
          cells = append(cells, tip(with_icon(badge("Server owner", "warning"), "crown"), "Owns the server, which gives every permission"));
        if (cells = extended(cells, map(iter(chips), (arg70) => arg70[1])), is_empty(cells))
          return;
        return truncate(cells, MOST - 10), tree([
          row([caption("Permissions")]),
          row(cells),
          row([small(secondary("details", "Details"))])
        ]);
      } catch (error) {
        return propagate(error);
      }
    }
    $draw_profile(profile) {
      let value71 = this.$profile_tree(profile);
      if (value71 != null) {
        let tree = value71;
        set_slot_for("profile.section", profile.person, tree);
      } else if (value71 == null)
        clear_slot_for("profile.section", profile.person);
    }
    $draw_profiles(server) {
      for (let item72 of items(filter(iter(this.profiles), (profile) => equal(profile.server, server)))) {
        let profile = item72;
        this.$draw_profile(profile);
      }
    }
    $redraw_profiles() {
      for (let item73 of items(this.profiles)) {
        let profile = item73;
        this.$draw_profile(profile);
      }
    }
    $reply(tag, answer) {
      if (this.picker.$answered(tag, answer)) {
        this.$page();
        return;
      }
      if (equal(tag, "servers")) {
        {
          let value74, list;
          if ((value74 = answer, has(value74, "ok")) && (list = value74.ok, !0)) {
            for (let item75 of items(iter(as_array(list)))) {
              let server = item75;
              {
                let value76, id;
                if ((value76 = as_str(server?.id), value76 != null) && (id = value76, !0))
                  insert(this.servers, bare(id), [
                    as_str(server?.name) ?? "",
                    as_str(server?.icon) ?? ""
                  ]);
              }
            }
            {
              let value77, view, value78, name;
              if ((value77 = this.view, value77 != null) && (view = value77, !0) && equal(view.target, "Server") && (value78 = get(this.servers, view.server), value78 != null) && (name = value78[0], !0))
                view.header = clone(name);
            }
            this.$draw();
          }
        }
        return;
      }
      {
        let server = strip_prefix(tag, "d:");
        if (server != null) {
          {
            let value80 = answer;
            if (has(value80, "ok")) {
              let value = value80.ok;
              {
                let details = parse_details(value);
                insert(this.cache, server, [now_ms(), clone(details)]), this.$have_details(server, details);
              }
            } else {
              {
                let value81, view;
                if ((value81 = this.view, value81 != null) && (view = value81, !0) && equal(view.server, server))
                  view.details = { variant: "Failed", data: why(answer) };
              }
              this.$draw();
            }
          }
          return;
        }
      }
      {
        let person = strip_prefix(tag, "pm:");
        if (person != null) {
          let member83;
          {
            let value84 = answer;
            if (has(value84, "ok")) {
              let value = value84.ok;
              member83 = parse_member(value);
            } else
              member83 = void 0;
          }
          {
            let value85 = member83;
            if (value85 != null) {
              let member86 = value85;
              {
                let value87, profile;
                if ((value87 = find(iter(this.profiles), (profile) => equal(profile.person, person)), value87 != null) && (profile = value87, !0))
                  profile.member = { variant: "Done", data: member86 };
              }
              this.$redraw_profiles();
            } else if (value85 == null) {
              let server = map(find(iter(this.profiles), (profile) => equal(profile.person, person)), (profile) => clone(profile.server));
              {
                let server89 = server;
                if (server89 != null)
                  this.$call("people.profile", { person, server: server89 }, `pp:${person}`);
              }
            }
          }
          return;
        }
      }
      {
        let person = strip_prefix(tag, "pp:");
        if (person != null) {
          {
            let value91, value;
            if ((value91 = answer, has(value91, "ok")) && (value = value91.ok, !0)) {
              let member = Object.assign(new Member, {
                id: person,
                name: as_str(value?.name) ?? "",
                avatar: "",
                role_ids: [],
                role_names: strings(value?.role_names)
              });
              {
                let value92, profile;
                if ((value92 = find(iter(this.profiles), (profile) => equal(profile.person, person)), value92 != null) && (profile = value92, !0))
                  profile.member = { variant: "Done", data: member };
              }
              this.$redraw_profiles();
            }
          }
          return;
        }
      }
      let value93 = split_once(tag, ":");
      if (value93 == null)
        return;
      let kind = value93[0], rest = value93[1], value95 = map_or(split_once(rest, ":"), [rest, ""], (arg94) => {
        let serial = arg94[0], id = arg94[1];
        return [serial, id];
      }), serial = value95[0], id = value95[1];
      if (!equal(ok(parse(serial)), map(this.view, (view) => view.serial)))
        return;
      let server = map(this.view, (view) => clone(view.server)) ?? "";
      {
        let value96 = kind;
        if (value96 === "m") {
          let member97;
          {
            let value98 = answer;
            if (has(value98, "ok")) {
              let value = value98.ok;
              member97 = parse_member(value);
            } else
              member97 = void 0;
          }
          {
            let value99 = member97;
            if (value99 != null) {
              let member100 = value99, value101, view;
              if ((value101 = this.view, value101 != null) && (view = value101, !0))
                view.member = { variant: "Done", data: member100 };
            } else if (value99 == null) {
              let person102;
              {
                let value103 = map(this.view, (view) => clone(view.target));
                if (value103 != null && value103?.variant === "User")
                  person102 = value103.data;
                else
                  return;
              }
              this.$call("people.profile", { person: person102, server }, `f:${serial}`);
              return;
            }
          }
        } else if (value96 === "f") {
          let value104, view;
          if ((value104 = this.view, value104 != null) && (view = value104, !0))
            view.member = (() => {
              let value105 = answer;
              if (has(value105, "ok")) {
                let value = value105.ok;
                {
                  let person106;
                  {
                    let value107 = view.target;
                    if (value107?.variant === "User") {
                      let person = value107.data;
                      person106 = clone(person);
                    } else
                      person106 = "";
                  }
                  return {
                    variant: "Done",
                    data: Object.assign(new Member, {
                      id: person106,
                      name: as_str(value?.name) ?? "",
                      avatar: "",
                      role_ids: [],
                      role_names: strings(value?.role_names)
                    })
                  };
                }
              } else
                return { variant: "Failed", data: "they are not in the member list Yapfast has" };
            })();
        } else if (value96 === "r") {
          let value108, room, value109, view;
          if ((value108 = answer, has(value108, "ok")) && (room = value108.ok, !0) && (value109 = this.view, value109 != null) && (view = value109, !0))
            view.header = `#${as_str(room?.name) ?? ""}`;
        } else if (value96 === "a") {
          let access = overwrites_answer(answer), people = collect(optional(access).flat_map((access110) => map(filter(iter(access110.overwrites), (o) => !o.$is_role()), (o) => clone(o.id))));
          {
            let value111, access112;
            if ((value111 = access, value111 != null) && (access112 = value111, !0) && !has_overwrites(access112.overwrites, server)) {
              let name = map(this.view, (view) => clone(view.header)) ?? "";
              this.view = void 0, clear_slot("dialog"), toast_icon(`${(() => {
                if (is_empty(name))
                  return "The channel";
                else
                  return name;
              })()} has no permission overrides`, "shield");
              return;
            }
          }
          {
            let value113, view;
            if ((value113 = this.view, value113 != null) && (view = value113, !0))
              view.access = (() => {
                let value114 = access;
                if (value114 != null)
                  return { variant: "Done", data: value114 };
                else if (value114 == null)
                  return { variant: "Failed", data: why(answer) };
              })();
          }
          let serial_number = serial;
          for (let item116 of items(people)) {
            let person = item116;
            this.$call("people.get", { person }, `w:${serial_number}:${bare(person)}`);
          }
        } else if (value96 === "h") {
          let value117, view;
          if ((value117 = this.view, value117 != null) && (view = value117, !0))
            view.here = (() => {
              let value118 = overwrites_answer(answer);
              if (value118 != null)
                return { variant: "Done", data: value118 };
              else if (value118 == null)
                return { variant: "Failed", data: why(answer) };
            })();
        } else if (value96 === "w") {
          let value119, person, value120, view;
          if ((value119 = answer, has(value119, "ok")) && (person = value119.ok, !0) && (value120 = this.view, value120 != null) && (view = value120, !0))
            insert(view.people, id, [as_str(person?.name) ?? "", as_str(person?.avatar) ?? ""]);
        } else
          return;
      }
      this.$draw();
    }
    $menu(action, target) {
      let value121 = action;
      if (value121 === "user") {
        let value122 = clone(this.room);
        if (value122 == null) {
          toast_icon("Open a server's channel first", "shield");
          return;
        }
        let server = value122[2];
        this.$open({ variant: "User", data: bare(target) }, server, void 0);
      } else if (value121 === "channel") {
        let value123 = room_parts(target);
        if (value123 == null)
          return;
        let server124 = value123[0];
        this.$open({ variant: "Channel", data: target }, server124, void 0);
      } else if (value121 === "server")
        this.$open("Server", bare(target), void 0);
      else if (value121 === "role") {
        let value127 = (() => {
          let value125 = rsplit_once(target, ":");
          if (value125 != null && (() => {
            let server = value125[0], role = value125[1];
            return !is_empty(server);
          })()) {
            let server = value125[0], role = value125[1];
            return [bare(server), bare(role)];
          } else {
            let value126 = this.room;
            if (value126 != null) {
              let server = value126[2];
              return [clone(server), bare(target)];
            } else if (value126 == null) {
              toast_icon("Open a server's channel first", "shield");
              return;
            }
          }
        })(), server = value127[0], role = value127[1];
        this.$open("Server", server, role);
      }
    }
    $close() {
      this.view = void 0;
    }
    $dialog_input(id, value) {
      let value128 = this.view;
      if (value128 == null)
        return;
      let view = value128;
      {
        let value129 = id;
        if (value129 === "find")
          view.find = value;
        else if (value129 === "pfind")
          view.pfind = value;
        else if (value129 === "neutral") {
          let on = equal(value, "true");
          this.host.set("show_neutral", on);
        } else if (value129 === "pick") {
          let picked = this.$picked(value);
          {
            let view131 = this.view;
            if (view131 != null)
              view131.pick = picked, view131.pfind = "";
          }
        } else if (value129 === "copy") {
          let pick = and_then(this.view, (view132) => otherwise(clone(view132.pick), () => this.$first_id(view132)));
          {
            let pick134 = pick;
            if (pick134 != null) {
              let id135 = bare(pick134);
              {
                let value136 = this.host.ask("clipboard.write", { text: id135 }, "copy");
                if (value136 != null && has(value136, "ok"))
                  toast_icon(`Copied the ID ${id135}`, "copy");
                else if (value136 != null)
                  toast(`Couldn't copy: ${why(value136)}`);
                else if (value136 == null)
                  ;
              }
            }
          }
          return;
        } else
          return;
      }
      this.$draw();
    }
    $first_id(view) {
      try {
        let entities = requireValue(ok(this.$entities(view))), find2 = view.find.trim().toLowerCase();
        return map(find(iter(entities), (entity) => is_empty(find2) || contains(entity.name.toLowerCase(), find2)), (entity) => clone(entity.id));
      } catch (error) {
        return propagate(error);
      }
    }
    $picked(option) {
      try {
        let view = requireValue(this.view), entities = requireValue(ok(this.$entities(view))), find = view.find.trim().toLowerCase(), shown = collect(filter(iter(entities), (entity) => is_empty(find) || contains(entity.name.toLowerCase(), find))), names = labels(shown);
        return map(iter(names).position((name) => equal(name, option)), (at) => clone(shown[at].id));
      } catch (error) {
        return propagate(error);
      }
    }
    $page() {
      let rows = [
        row([
          muted("See what a member, a channel or a server's roles may do. View permissions is on their menus; a member's profile can list it too. It reads what Yapfast already holds of the server, once when you open it.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS)), rows = append(rows, row([caption("Servers")])), rows = extended(rows, this.picker.$rows("Where profiles show permissions. A server counts for all its channels.")), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$page(), this.$draw(), this.$redraw_profiles();
      for (let item137 of items(answers.replies)) {
        let tag = item137[0], answer = item137[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value138;
        if (value138 = event, value138?.kind === "room_selected")
          this.room = and_then(event.payload, (view) => {
            let value139 = [view.dm, view.server];
            if (value139[0] === !1 && value139[1] != null) {
              let server = value139[1];
              return [view.id, view.name, bare(server)];
            } else
              return;
          });
      }
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile_opened(opened);
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value141 = input;
        if (value141?.kind === "menu") {
          let { action, target } = value141;
          this.$menu(action, target);
        } else if (value141?.kind === "widget") {
          let { slot, id, value, subject } = value141;
          {
            let value142 = as_str(slot);
            if (value142 === "dialog")
              this.$dialog_input(id, value);
            else if (value142 === "profile.section" && (() => equal(id, "details"))()) {
              let value143, server;
              if ((value143 = map(find(iter(this.profiles), (profile) => same(profile.person, subject)), (profile) => clone(profile.server)), value143 != null) && (server = value143, !0))
                this.$open({ variant: "User", data: bare(subject) }, server, void 0);
            } else if (value142 === "settings.page") {
              if (equal(id, "#opened"))
                this.picker.$refresh(this.host), this.$page();
              else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
                this.$page(), this.$redraw_profiles();
            }
          }
        } else if (value141?.kind === "dismissed" && (() => {
          let slot = value141.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value141.slot;
          this.$close();
        }
      }
    }
  }

  class Kind {
    $word() {
      let value144 = this;
      if (value144 === "Mine")
        return "Your account";
      else if (value144 === "Effective")
        return "Combined";
      else if (value144 === "Here")
        return "In this channel";
      else if (value144 === "Owner")
        return "Server owner";
      else if (value144 === "Role")
        return "Role";
      else if (value144 === "Member")
        return "Member";
    }
  }

  class Loaded {
    $done() {
      let value145 = this;
      if (value145?.variant === "Done")
        return value145.data;
      else
        return;
    }
    $failed() {
      let value146 = this;
      if (value146?.variant === "Failed")
        return value146.data;
      else
        return;
    }
  }
  var plugin = new PermissionsViewer;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
