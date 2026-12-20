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

  // packages/show-roles-in-chat/main.js
  var exports_main = {};
  __export(exports_main, {
    FRESH_MS: () => FRESH_MS,
    IN_FLIGHT: () => IN_FLIGHT,
    KNOWN: () => KNOWN,
    Known: () => Known,
    Look: () => Look,
    Named: () => Named,
    RolesInChat: () => RolesInChat,
    Shown: () => Shown,
    badges: () => badges,
    held: () => held
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-roles-in-chat/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-roles-in-chat",
    name: "Show Roles In Chat",
    version: "1.0.1",
    description: "Shows a person's highest role beside their name in chat and in the member list, with the role's colour. Choose the highest role, the highest with a colour or their top three, hide roles (or show only some) per server from a list of the server's roles or the role's own menu, and add the server owner and user IDs. A port of Equicord's ShowRolesInChat and BetterDiscord's TopRoleEverywhere.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-roles-in-chat",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-roles-in-chat",
    script: "plugin.js",
    limits: { memory_pages: 96, storage_bytes: 262144 },
    activation: { on: ["startup", "decorate", "member.decorate", "menu", "event:room_selected", "event:member_join", "event:member_leave"] },
    permissions: { capabilities: ["people.read", "servers.read", "storage"] },
    menus: [
      { target: "role", icon: "eye-off", label: "Hide or show role in chat", action: "toggle-role" }
    ],
    settings: [
      { key: "bots", type: "bool", label: "Show Bots", description: "Whether to show the highest role on bots.", default: !1 },
      { key: "dot", type: "bool", label: "Use Role Color", description: "Use the role's color for the icon.", default: !0 },
      { key: "chat", type: "bool", label: "Beside names in chat", default: !0 },
      { key: "member_list", type: "bool", label: "In the member list", default: !0 },
      {
        key: "which",
        type: "select",
        label: "Which roles",
        default: "top",
        options: [
          { value: "top", label: "Their highest role" },
          { value: "top_coloured", label: "Top role with a colour" },
          { value: "all", label: "Their three highest roles" }
        ]
      },
      { key: "name", type: "bool", label: "The role's name", default: !0 },
      {
        key: "tone",
        type: "select",
        label: "Badge style",
        default: "muted",
        options: [
          { value: "muted", label: "Quiet" },
          { value: "normal", label: "Plain" },
          { value: "accent", label: "Accent" }
        ]
      },
      { key: "owner", type: "bool", label: "Show the server's owner as Owner", description: "Known once the member list has shown them.", default: !1 },
      { key: "everyone", type: "bool", label: "Show @everyone for people with no role", default: !1 },
      {
        key: "user_id",
        type: "select",
        label: "Their user ID as a badge",
        default: "off",
        options: [
          { value: "off", label: "No" },
          { value: "after", label: "After the roles" },
          { value: "before", label: "Before the roles" }
        ]
      },
      { key: "lookup", type: "bool", label: "Look up people the member list hasn't sent", description: "Reads their server profile from Discord, as opening their card does, a few at a time. Off, only people the member list holds get a role.", default: !0 },
      {
        key: "mode",
        type: "select",
        label: "The roles listed on this page are",
        default: "hide",
        options: [{ value: "hide", label: "Hidden" }, { value: "only", label: "The only ones shown" }]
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
  var get_mut = get;
  var first = (x) => x?.[0];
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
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
  function role_target(target) {
    return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [void 0, target];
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
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  class MemberRequest {
    server = "";
    room = "";
    member = "";
    name = "";
    own = !1;
    bot = !1;
    roles = [];
    role_names = [];
    owner = !1;
    permissions = void 0;
    $permission_bits() {
      let value2 = this.permissions;
      if (typeof value2 === "string")
        return parse(value2) ?? 0;
      else if (typeof value2 === "number")
        return as_u64(value2) ?? 0;
      else
        return 0;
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

  // packages/show-roles-in-chat/roles.js
  function bare(id) {
    return discord_id(id) ?? id;
  }
  function roles_of(details) {
    let roles = collect(filter(iter(as_array(details?.roles)).filter_map((role) => ok(clone(role))), (role) => !is_empty(role.id)));
    return sort_by(roles, (a, b) => cmp(b.position, a.position)), roles;
  }
  function hex(colour) {
    return `#${format(colour & 16777215, "06x")}`;
  }
  class Role {
    id = "";
    name = "";
    colour = void 0;
    icon = void 0;
    position = 0;
    permissions = "";
    mentionable = !1;
    managed = !1;
    static everyone(server) {
      return Object.assign(new Role, { id: server, name: "@everyone" });
    }
    $bits() {
      return parse(this.permissions.trim()) ?? 0;
    }
  }

  // packages/show-roles-in-chat/main.js
  var FRESH_MS = 600000, IN_FLIGHT = 2, KNOWN = 4000;
  function held(known, table) {
    if (!is_empty(known.ids))
      return collect(clone(filter(iter(table), (role) => contains(known.ids, role.id))));
    return collect(map(iter(known.names), (name) => otherwise(clone(find(iter(table), (role) => equal(role.name, name))), () => Object.assign(new Role, { name: clone(name) }))));
  }
  function badges(look, server, person, held1, owner, listed) {
    let in_list = (role) => iter(listed).any((named) => equal(named.id, role.id) || is_empty(named.id) && equal(named.name, role.name)), kept = collect(filter(iter(held1), (role) => {
      if (equal(look.mode, "only"))
        return in_list(role);
      else
        return !in_list(role);
    })), chosen2;
    {
      let value3 = as_str(look.which);
      if (value3 === "all")
        chosen2 = collect(iter(kept).take(3));
      else if (value3 === "top_coloured")
        chosen2 = collect(optional(find(iter(kept), (role) => role.colour != null)));
      else
        chosen2 = collect(optional(first(kept)));
    }
    let make = (name, colour, tooltip) => {
      let colour5 = map(filter(colour, (arg4) => look.dot), hex), text6;
      if (look.name || colour5 == null)
        text6 = clip(name, 24);
      else
        text6 = "●";
      let tone7;
      if (equal(look.tone, "colour"))
        tone7 = "muted";
      else
        tone7 = clone(look.tone);
      return !is_empty(text6.trim()) ? Object.assign(new Shown, { text: text6, tone: tone7, colour: colour5, tooltip }) : void 0;
    }, out = [];
    if (look.owner && owner) {
      let colour = and_then(first(chosen2), (role) => role.colour);
      out = extended(out, make("Owner", colour, "Owns this server"));
    }
    for (let item8 of items(chosen2)) {
      let role = item8, tooltip9;
      {
        let value10 = role.colour;
        if (value10 != null) {
          let colour = value10;
          tooltip9 = `${role.name} · role, ${hex(colour)}`;
        } else if (value10 == null)
          tooltip9 = `${role.name} · role`;
      }
      out = extended(out, make(role.name, role.colour, tooltip9));
    }
    if (is_empty(chosen2) && is_empty(held1) && look.everyone && !(look.owner && owner))
      out = extended(out, make("@everyone", void 0, "No role of their own"));
    let id = Object.assign(new Shown, { text: person, tone: "muted", colour: void 0, tooltip: "User ID" }), id_fits = !is_empty(person) && chars(person).count() <= 24;
    {
      let value11 = as_str(look.user_id);
      if (value11 === "before" && (() => id_fits)())
        insert(out, 0, id);
      else if (value11 === "after" && (() => id_fits)())
        truncate(out, 2), out = append(out, id);
    }
    return truncate(out, 3), out;
  }

  class Known {
    ids = [];
    names = [];
    owner = !1;
    bot = !1;
  }

  class Named {
    id = "";
    name = "";
  }

  class Look {
    which = "";
    name = !1;
    dot = !1;
    tone = "";
    owner = !1;
    everyone = !1;
    user_id = "";
    mode = "";
    static default_() {
      return Object.assign(new Look, {
        which: "top",
        name: !0,
        dot: !0,
        tone: "muted",
        owner: !1,
        everyone: !1,
        user_id: "off",
        mode: "hide"
      });
    }
  }

  class Shown {
    text = "";
    tone = "";
    colour = void 0;
    tooltip = "";
  }

  class RolesInChat {
    host = new Host;
    roles = Object.create(null);
    asked_roles = [];
    known = Object.create(null);
    order = [];
    queue = [];
    reading = [];
    tried = [];
    servers = [];
    asked_servers = !1;
    server_icons = Object.create(null);
    page_server = "";
    page_role = "";
    page_off = "";
    toggling = void 0;
    open_server = void 0;
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $look() {
      return Object.assign(new Look, {
        which: this.host.string("which"),
        name: this.host.boolean("name"),
        dot: this.host.boolean("dot"),
        tone: this.host.string("tone"),
        owner: this.host.boolean("owner"),
        everyone: this.host.boolean("everyone"),
        user_id: this.host.string("user_id"),
        mode: this.host.string("mode")
      });
    }
    $lists() {
      return this.host.get("lists") ?? Object.create(null);
    }
    $off() {
      return this.host.get("off") ?? [];
    }
    $table(server) {
      return map(get(this.roles, server), (arg13) => arg13[1]);
    }
    $want_roles(server) {
      let now = now_ms();
      if (is_some_and(get(this.roles, server), (arg14) => {
        let at = arg14[0];
        return equal(now, 0) || saturating_sub(now, at) < FRESH_MS;
      }) || !insert(this.asked_roles, server))
        return;
      this.$ask("servers.details", { server }, `details:${server}`);
    }
    $learn(server, person, edit) {
      let key = [server, person], before = clone(get(this.known, key));
      if (before == null) {
        push_back(this.order, clone(key));
        while (len(this.order) > KNOWN) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.known, old);
        }
      }
      let entry2 = entry(this.known, key).$or_insert_with(() => new Known);
      return edit(entry2), !equal(before, entry2);
    }
    $read_members(server) {
      let value16 = this.host.ask("people.members", {}, "members");
      if (!(value16 != null && has(value16, "ok") && Array.isArray(value16.ok)))
        return !1;
      let members = value16.ok, changed = !1;
      for (let item17 of items(members)) {
        let member = item17, value18 = as_str(member?.id) ?? as_str(member?.person);
        if (value18 == null)
          continue;
        let id = value18, ids = collect(map(iter(as_array(member?.roles)).filter_map(as_str), (id19) => bare(id19))), bot = as_bool(member?.bot) ?? !1;
        changed |= this.$learn(server, bare(id), (known) => {
          known.ids = ids, known.bot = bot;
        });
      }
      return changed;
    }
    $room_opened(server) {
      let value20 = server;
      if (value20 == null)
        return;
      let server21 = value20;
      if (this.$want_roles(server21), this.$read_members(server21))
        redecorate();
    }
    $pump() {
      while (len(this.reading) < IN_FLIGHT) {
        let value22 = pop_front(this.queue);
        if (value22 == null)
          return;
        let server = value22[0], person = value22[1];
        insert(this.reading, [clone(server), clone(person)]), this.$ask("people.profile", { person, server }, `profile:${server}:${person}`);
      }
    }
    $reply(tag, answer) {
      try {
        {
          let server = strip_prefix(tag, "details:");
          if (server != null) {
            remove(this.asked_roles, server);
            let roles24;
            {
              let value25 = answer;
              if (has(value25, "ok")) {
                let details = value25.ok;
                roles24 = roles_of(details);
              } else
                roles24 = [];
            }
            if (insert(this.roles, server, [now_ms(), roles24]), redecorate(), equal(this.page_server, server))
              this.$draw_page();
            {
              let value26, waiting, role;
              if ((value26 = clone(this.toggling), value26 != null) && (waiting = value26[0], !0) && (role = value26[1], !0) && equal(waiting, server))
                this.toggling = void 0, this.$toggle(server, role);
            }
            return;
          }
        }
        {
          let rest = strip_prefix(tag, "profile:");
          if (rest != null) {
            let value28 = split_once(rest, ":");
            if (value28 == null)
              return;
            let server = value28[0], person = value28[1], key = [server, person];
            remove(this.reading, key);
            {
              let value29, profile;
              if ((value29 = answer, has(value29, "ok")) && (profile = value29.ok, !0)) {
                let names = collect(map(iter(as_array(profile?.role_names)).filter_map(as_str), to_owned));
                if (this.$learn(server, person, (known) => {
                  if (is_empty(known.ids))
                    known.names = names;
                }))
                  redecorate();
              }
            }
            this.$pump();
            return;
          }
        }
        if (equal(tag, "servers")) {
          {
            let value30, servers;
            if ((value30 = answer, has(value30, "ok") && Array.isArray(value30.ok)) && (servers = value30.ok, !0)) {
              for (let item31 of items(servers)) {
                let server = item31;
                {
                  let value32, id, icon;
                  if ((value32 = [
                    as_str(server?.id),
                    filter(as_str(server?.icon), (icon) => starts_with(icon, "https://"))
                  ], value32[0] != null && value32[1] != null) && (id = value32[0], !0) && (icon = value32[1], !0))
                    insert(this.server_icons, bare(id), icon);
                }
              }
              this.servers = collect(iter(servers).filter_map((server) => {
                try {
                  return [
                    bare(requireValue(as_str(server?.id))),
                    requireValue(as_str(server?.name))
                  ];
                } catch (error) {
                  return propagate(error);
                }
              }));
            }
          }
          this.$draw_page();
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $server_name(server) {
      return otherwise(map(find(iter(this.servers), (arg34) => {
        let id = arg34[0];
        return equal(id, server);
      }), (arg33) => {
        let name = arg33[1];
        return clone(name);
      }), () => `Server ${server}`);
    }
    $toggle(server, role) {
      let value35 = map(and_then(this.$table(server), (roles) => find(iter(roles), (r) => equal(r.id, role))), (r) => clone(r.name));
      if (value35 == null) {
        toast("Couldn't find the role: it isn't in its server any more");
        return;
      }
      let name36 = value35, lists = this.$lists(), list = entry(lists, server).$or_default(), listed37;
      {
        let value38, at;
        if ((value38 = iter(list).position((named) => equal(named.id, role)), value38 != null) && (at = value38, !0))
          remove(list, at), listed37 = !1;
        else
          list = append(list, Object.assign(new Named, { id: role, name: clone(name36) })), listed37 = !0;
      }
      retain(lists, (arg39, list40) => !is_empty(list40)), this.host.put("lists", lists);
      let only = equal(this.host.string("mode"), "only"), shown = equal(listed37, only);
      toast(`${name36} is ${(() => {
        if (shown)
          return "shown";
        else
          return "hidden";
      })()} in chat now`), redecorate(), this.$draw_page();
    }
    $selected_server() {
      return clone(this.open_server);
    }
    $draw_page() {
      if (is_empty(this.servers) && !this.asked_servers)
        this.asked_servers = !0, this.$ask("servers.list", {}, "servers");
      let only = equal(this.host.string("mode"), "only"), lists = this.$lists(), listed = [];
      for (let item41 of items(lists)) {
        let server = item41[0], list = item41[1];
        for (let item42 of items(iter(list).enumerate())) {
          let index = item42[0], named = item42[1];
          listed = append(listed, [clone(server), index, clone(named)]);
        }
      }
      sort_by(listed, (a, b) => cmp([this.$server_name(a[0]), a[2].name], [this.$server_name(b[0]), b[2].name]));
      let title43;
      if (only)
        title43 = "Roles shown";
      else
        title43 = "Roles hidden";
      let caption44;
      if (is_empty(listed))
        caption44 = title43;
      else
        caption44 = `${title43} · ${len(listed)}`;
      let roles_rows = [
        row([
          muted((() => {
            if (only)
              return "Only these roles are shown, per server; a server with none listed shows none.";
            else
              return "These roles are never shown. Right-click a role on a profile to hide or show it.";
          })())
        ])
      ];
      if (is_empty(listed))
        roles_rows = append(roles_rows, row([
          empty_state("inbox", "No roles listed yet", "Pick a server and one of its roles below.")
        ]));
      else
        for (let item45 of items(iter(listed).take(60))) {
          let server = item45[0], index = item45[1], named = item45[2], icon = clone(get(this.server_icons, server)) ?? "";
          roles_rows = append(roles_rows, row([
            list_row(icon, named.name, this.$server_name(server), !1, [
              ghost(`remove.${server}.${index}`, "Remove")
            ])
          ]));
        }
      let server_options = collect(map(iter(this.servers).take(64), (arg46) => {
        let id = arg46[0], name = arg46[1];
        return [clip(name, 60), clone(get(this.server_icons, id)) ?? ""];
      })), server_labels = collect(map(iter(server_options), (arg47) => {
        let name = arg47[0];
        return clone(name);
      }));
      if (is_empty(server_labels))
        roles_rows = append(roles_rows, row([muted("Your servers appear here once Yapfast has listed them.")]));
      else {
        {
          let value48, id;
          if (is_empty(this.page_server) && (value48 = first(this.servers), value48 != null) && (id = value48[0], !0))
            this.page_server = clone(id);
        }
        let chosen_server = clip(this.$server_name(this.page_server), 60);
        roles_rows = append(roles_rows, row([
          setting("Add a role from", "", picker_with_icons("pick-server", "", server_options, chosen_server))
        ]));
        let server = clone(this.page_server);
        {
          let value49 = clone(this.$table(server));
          if (value49 != null && (() => !is_empty(value49))()) {
            let roles = value49;
            {
              let names = collect(map(iter(roles).take(64), (role) => clip(role.name, 60)));
              if (!contains(names, this.page_role))
                this.page_role = clone(names[0]);
              let refs = collect(map(iter(names), as_str));
              roles_rows = append(roles_rows, row([
                setting_with("Role", "", [
                  dropdown("pick-role", "", refs, this.page_role),
                  small(secondary("add-role", "Add"))
                ])
              ]));
            }
          } else if (value49 != null)
            roles_rows = append(roles_rows, row([muted("This server has no roles of its own.")]));
          else if (value49 == null)
            this.$want_roles(server), roles_rows = append(roles_rows, row([spinner("Reading its roles")]));
        }
      }
      let off = this.$off(), off_caption50;
      if (is_empty(off))
        off_caption50 = "Servers it stays off in";
      else
        off_caption50 = `Servers it stays off in · ${len(off)}`;
      let off_rows = [row([muted("No roles are shown in these servers at all.")])];
      for (let item51 of items(iter(off).enumerate())) {
        let index = item51[0], named = item51[1], icon = clone(get(this.server_icons, named.id)) ?? "";
        off_rows = append(off_rows, row([
          list_row(icon, named.name, "", !1, [ghost(`remove-off.${index}`, "Remove")])
        ]));
      }
      if (!is_empty(server_labels)) {
        let chosen52;
        if (contains(server_labels, this.page_off))
          chosen52 = clone(this.page_off);
        else
          chosen52 = clone(server_labels[0]);
        off_rows = append(off_rows, row([
          setting_with("Add a server", "", [
            picker_with_icons("pick-off", "", server_options, chosen52),
            small(secondary("add-off", "Add"))
          ])
        ]));
      }
      let form = (keys) => row([settings_form(keys)]), rows = [
        row([
          muted("Puts a person's roles beside their name in chat and in the member list. Who has which role comes from the member list and, for people it hasn't sent, their server profile.")
        ])
      ];
      rows = extended(rows, group("Where", [form(["chat", "member_list"])])), rows = extended(rows, group("Which roles", [form(["bots", "which", "owner", "everyone", "lookup"])])), rows = extended(rows, group("How it looks", [form(["dot", "name", "tone", "user_id"])]));
      let modes = ["Hidden", "The only ones shown"];
      insert(roles_rows, 0, row([
        setting("The roles listed on this page are", "", segmented("seg.mode", modes, modes[Number(only)]))
      ])), rows = extended(rows, group(caption44, roles_rows)), rows = extended(rows, group(off_caption50, off_rows));
      let tree2 = tree(rows);
      set_slot("settings.page", tree2);
    }
    $page_input(id, value) {
      {
        let value53 = id;
        if (value53 === "#opened")
          ;
        else if (value53 === "pick-server") {
          let value54, server;
          if ((value54 = find(iter(this.servers), (arg55) => {
            let name = arg55[1];
            return equal(clip(name, 60), value);
          }), value54 != null) && (server = value54[0], !0))
            this.page_server = clone(server), this.page_role = clear(this.page_role);
        } else if (value53 === "pick-role")
          this.page_role = value;
        else if (value53 === "seg.mode")
          this.host.set("mode", (() => {
            if (equal(value, "Hidden"))
              return "hide";
            else
              return "only";
          })()), redecorate();
        else if (value53 === "pick-off")
          this.page_off = value;
        else if (value53 === "add-role") {
          let server = clone(this.page_server), role = and_then(this.$table(server), (roles) => clone(find(iter(roles), (role) => equal(clip(role.name, 60), this.page_role))));
          {
            let role57 = role;
            if (role57 != null) {
              let lists = this.$lists(), list = entry(lists, server).$or_default();
              if (!iter(list).any((named) => equal(named.id, role57.id)))
                list = append(list, Object.assign(new Named, { id: role57.id, name: role57.name }));
              this.host.put("lists", lists), redecorate();
            }
          }
        } else if (value53 === "add-off") {
          let label58;
          if (is_empty(this.page_off))
            label58 = map(first(this.servers), (arg59) => {
              let name = arg59[1];
              return clip(name, 60);
            }) ?? "";
          else
            label58 = clone(this.page_off);
          {
            let value60, server, name;
            if ((value60 = clone(find(iter(this.servers), (arg61) => {
              let name = arg61[1];
              return equal(clip(name, 60), label58);
            })), value60 != null) && (server = value60[0], !0) && (name = value60[1], !0)) {
              let off = this.$off();
              if (!iter(off).any((named) => equal(named.id, server)))
                off = append(off, Object.assign(new Named, { id: server, name }));
              this.host.put("off", off), redecorate();
            }
          }
        } else {
          let rest = strip_prefix(id, "remove-off.");
          if (rest != null) {
            let off = this.$off();
            {
              let value63, index;
              if ((value63 = parse(rest), !failed(value63)) && (index = value63, !0) && index < len(off))
                remove(off, index), this.host.put("off", off), redecorate();
            }
          } else {
            let rest = strip_prefix(id, "remove.");
            if (rest != null) {
              let value65 = rsplit_once(rest, ".");
              if (value65 == null)
                return;
              let server = value65[0], index = value65[1], lists = this.$lists();
              {
                let value66, list, index67;
                if ((value66 = [get_mut(lists, server), parse(index)], value66[0] != null && !failed(value66[1])) && (list = value66[0], !0) && (index67 = value66[1], !0) && index67 < len(list))
                  remove(list, index67), retain(lists, (arg68, list69) => !is_empty(list69)), this.host.put("lists", lists), redecorate();
              }
            } else
              return;
          }
        }
      }
      this.$draw_page();
    }
    $decorate(request) {
      try {
        if (!this.host.boolean("chat"))
          return;
        let server = requireValue(room_parts(request.room))[0];
        if (equal(server, "@me"))
          return;
        let server71 = bare(server);
        if (iter(this.$off()).any((named) => equal(named.id, server71)))
          return;
        let person = bare(request.author);
        this.$want_roles(server71);
        let key = [clone(server71), clone(person)], value72 = clone(get(this.known, key));
        if (value72 == null) {
          if (this.host.boolean("lookup") && insert(this.tried, clone(key)))
            push_back(this.queue, key), this.$pump();
          return;
        }
        let known = value72;
        if (known.bot && !this.host.boolean("bots"))
          return;
        let table = clone(this.$table(server71)) ?? "", held73 = held(known, table), listed = remove(this.$lists(), server71) ?? "", shown = badges(this.$look(), server71, person, held73, known.owner, listed);
        if (is_empty(shown))
          return;
        return Decoration.author(map(iter(shown), (badge) => {
          let made = AuthorBadge.new_(badge.text, badge.tone).$tip(badge.tooltip);
          {
            let value74 = badge.colour;
            if (value74 != null) {
              let colour = value74;
              return made.$text_colour(colour);
            } else if (value74 == null)
              return made;
          }
        })).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $member(request) {
      try {
        let server = bare(request.server), person = bare(request.member), ids = collect(map(iter(request.roles), (id) => bare(id)));
        if (this.$learn(server, person, (known) => {
          known.ids = ids, known.owner = request.owner, known.bot = request.bot;
        }))
          redecorate();
        if (!this.host.boolean("member_list") || request.bot && !this.host.boolean("bots") || iter(this.$off()).any((named) => equal(named.id, server)))
          return;
        this.$want_roles(server);
        let table = clone(this.$table(server)) ?? "", known = clone(get(this.known, [clone(server), clone(person)])) ?? "", held75 = held(known, table);
        if (is_empty(held75) && is_empty(table))
          held75 = collect(map(iter(request.role_names), (name) => Object.assign(new Role, { name: clone(name) })));
        let listed = remove(this.$lists(), server) ?? "", look = this.$look();
        look.user_id = "off";
        let first = requireValue(iter(badges(look, server, person, held75, request.owner, listed)).next()), tone76;
        if (equal(first.tone, "normal"))
          tone76 = "muted";
        else
          tone76 = first.tone;
        let made = MemberBadge.new_(first.text, tone76);
        return (() => {
          let value77 = first.colour;
          if (value77 != null) {
            let colour = value77;
            return made.$text_colour(colour);
          } else if (value77 == null)
            return made;
        })().$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$lists(), this.$off(), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        redecorate(), this.$draw_page();
      for (let item78 of items(answers.replies)) {
        let tag = item78[0], answer = item78[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value79 = event;
        if (value79?.kind === "room_selected") {
          let server = map(filter(and_then(event.payload, (room) => room.server), (server) => !is_empty(server)), (server) => bare(server));
          this.open_server = clone(server), this.asked_servers = !1, this.$room_opened(server);
        } else if (value79?.kind != null) {
          let value80, server;
          if ((value80 = this.$selected_server(), value80 != null) && (server = value80, !0) && this.$read_members(server))
            redecorate();
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value81 = input;
      if (value81?.kind === "menu" && (() => {
        let { action, target } = value81;
        return equal(action, "toggle-role");
      })()) {
        let { action, target } = value81;
        {
          let value82 = role_target(target), named = value82[0], role = value82[1], role83 = bare(role), value84 = otherwise(map(named, (server) => bare(server)), () => this.$selected_server());
          if (value84 == null) {
            toast("Open one of the role's server's channels first");
            return;
          }
          let server = value84;
          if (this.$table(server) != null)
            this.$toggle(server, role83);
          else
            this.toggling = [clone(server), role83], this.$want_roles(server);
        }
      } else if (value81?.kind === "widget" && (() => {
        let { slot, id, value } = value81;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value81;
        this.$page_input(id, value);
      }
    }
  }
  var plugin = new RolesInChat;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    member_decorate(request) {
      return plugin.$member(hydrate(new MemberRequest, request));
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
