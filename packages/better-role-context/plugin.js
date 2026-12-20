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

  // packages/better-role-context/main.js
  var exports_main = {};
  __export(exports_main, {
    ADMINISTRATOR: () => ADMINISTRATOR,
    FRESH_MS: () => FRESH_MS,
    MANAGE_ROLES: () => MANAGE_ROLES,
    NAMES_SHOWN: () => NAMES_SHOWN,
    RoleContext: () => RoleContext,
    Search: () => Search,
    colour_text: () => colour_text,
    icon_address: () => icon_address,
    may_manage_roles: () => may_manage_roles
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-role-context/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-role-context",
    name: "Better Role Context",
    version: "1.0.1",
    description: "Right-click a role on someone's profile to copy its colour, its ID or its mention, view its icon, or see its details: colour, position, permissions and who in the open member list has it, or edit it in the server's settings. A port of Vencord's BetterRoleContext.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-role-context",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-role-context",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["menu"] },
    permissions: { capabilities: ["servers.read", "people.read", "clipboard.write", "open.app"] },
    menus: [
      { target: "role", icon: "pencil", label: "Edit Role", action: "edit" },
      { target: "role", icon: "palette", label: "Copy role color", action: "copy-colour" },
      { target: "role", icon: "copy", label: "Copy Role ID", action: "copy-id" },
      { target: "role", icon: "image", label: "View role icon", action: "view-icon" },
      { target: "role", icon: "users", label: "View role members", action: "members" },
      { target: "role", icon: "at", label: "Copy role mention", action: "copy-mention" },
      { target: "role", icon: "shield", label: "Role details", action: "details" }
    ],
    settings: [
      {
        key: "icon_format",
        type: "select",
        label: "Role Icon File Format",
        description: "File format to use when viewing role icons",
        default: "png",
        options: [{ value: "png", label: "png" }, { value: "webp", label: "webp" }, { value: "jpg", label: "jpg" }]
      },
      {
        key: "colour_format",
        type: "select",
        label: "Copy a colour as",
        default: "hex",
        options: [
          { value: "hex", label: "#5865f2" },
          { value: "bare", label: "5865f2" },
          { value: "rgb", label: "rgb(88, 101, 242)" },
          { value: "number", label: "5793266 (a number)" }
        ]
      },
      {
        key: "icon_size",
        type: "select",
        label: "Size of a role icon opened in the browser",
        default: "full",
        options: [
          { value: "full", label: "As uploaded" },
          { value: "64", label: "64 px" },
          { value: "128", label: "128 px" },
          { value: "256", label: "256 px" },
          { value: "512", label: "512 px" }
        ]
      },
      { key: "toast", type: "bool", label: "Say when something is copied", default: !0 }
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
  var push_back = append, push_front = (x, v) => x.unshift(v), pop_front = (x) => x.shift();
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var call_send = call;
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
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
  var server_id = discord_server_id;
  function role_target(target) {
    return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [void 0, target];
  }
  function role_mention(role) {
    let id = server_id(role_target(role)[1]);
    if (discord_is_snowflake(id))
      return "<@&" + id + ">";
  }

  // packages/better-role-context/roles.js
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
  var PERMISSIONS = [
    [3, "Administrator"],
    [5, "Manage Server"],
    [28, "Manage Roles"],
    [4, "Manage Channels"],
    [1, "Kick Members"],
    [2, "Ban Members"],
    [40, "Timeout Members"],
    [13, "Manage Messages"],
    [27, "Manage Nicknames"],
    [29, "Manage Webhooks"],
    [30, "Manage Expressions"],
    [33, "Manage Events"],
    [34, "Manage Threads"],
    [7, "View Audit Log"],
    [19, "View Server Insights"],
    [41, "View Creator Monetization Analytics"],
    [17, "Mention @everyone, @here and All Roles"],
    [22, "Mute Members"],
    [23, "Deafen Members"],
    [24, "Move Members"],
    [8, "Priority Speaker"],
    [0, "Create Invite"],
    [26, "Change Nickname"],
    [10, "View Channels"],
    [11, "Send Messages"],
    [38, "Send Messages in Threads"],
    [35, "Create Public Threads"],
    [36, "Create Private Threads"],
    [12, "Send Text-to-Speech Messages"],
    [14, "Embed Links"],
    [15, "Attach Files"],
    [16, "Read Message History"],
    [6, "Add Reactions"],
    [18, "Use External Emoji"],
    [37, "Use External Stickers"],
    [43, "Create Expressions"],
    [44, "Create Events"],
    [31, "Use Application Commands"],
    [50, "Use External Apps"],
    [49, "Create Polls"],
    [46, "Send Voice Messages"],
    [39, "Use Activities"],
    [20, "Connect"],
    [21, "Speak"],
    [9, "Video"],
    [25, "Use Voice Activity"],
    [42, "Use Soundboard"],
    [45, "Use External Sounds"],
    [32, "Request to Speak"]
  ];
  function permission_names(bits) {
    return collect(map(filter(iter(PERMISSIONS), (arg2) => {
      let bit = arg2[0];
      return !equal(bitAnd(bits, 2 ** bit), 0);
    }), (arg1) => arg1[1]));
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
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
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function link_button(id, text31) {
    return button_kind(id, text31, "link");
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
  }
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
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
  function open_role_settings(server, role) {
    return answer("ui.open_role_settings", { server, role });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/better-role-context/main.js
  var FRESH_MS = 60000, NAMES_SHOWN = 40, ADMINISTRATOR = 8, MANAGE_ROLES = 268435456;
  function may_manage_roles(permissions) {
    try {
      let bits = requireValue(ok(parse(permissions.trim())));
      return !equal(bits & (ADMINISTRATOR | MANAGE_ROLES), 0);
    } catch (error) {
      return propagate(error);
    }
  }
  function colour_text(colour, format2) {
    let value1 = [colour >> 16 & 255, colour >> 8 & 255, colour & 255], r = value1[0], g = value1[1], b = value1[2];
    {
      let value2 = format2;
      if (value2 === "bare")
        return `${format(colour & 16777215, "06x")}`;
      else if (value2 === "rgb")
        return `rgb(${r}, ${g}, ${b})`;
      else if (value2 === "number")
        return to_string(colour & 16777215);
      else
        return hex(colour);
    }
  }
  function icon_address(icon, format, size) {
    let base = split(icon, ["?", "#"]).next() ?? icon, stem3;
    {
      let value4 = rsplit_once(base, ".");
      if (value4 != null && (() => {
        let stem = value4[0], kind = value4[1];
        return !contains(kind, "/");
      })()) {
        let stem = value4[0], kind = value4[1];
        stem3 = stem;
      } else
        stem3 = base;
    }
    let format5;
    {
      let value6 = format;
      if (value6 === "webp" || value6 === "jpg")
        format5 = format;
      else
        format5 = "png";
    }
    {
      let value7 = parse(size);
      if (!failed(value7) && (() => value7 > 0)())
        return `${stem3}.${format5}?size=${value7}`;
      else
        return `${stem3}.${format5}`;
    }
  }

  class Search {
    role = "";
    action = "";
    queue = [];
    tried = [];
    listed = !1;
    named = !1;
    waiting = void 0;
  }

  class RoleContext {
    host = new Host;
    roles = Object.create(null);
    names = Object.create(null);
    permissions = Object.create(null);
    search = void 0;
    shown = void 0;
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $selected_server() {
      try {
        let value10 = requireValue(this.host.ask("rooms.selected", {}, "selected"));
        if (has(value10, "ok")) {
          let room = value10.ok;
          return map(filter(as_str(room?.server), (server) => !is_empty(server)), (server) => bare(server));
        } else
          return;
      } catch (error) {
        return propagate(error);
      }
    }
    $fresh(server) {
      let now = now_ms();
      return map(filter(get(this.roles, server), (arg12) => {
        let at = arg12[0];
        return saturating_sub(now, at) < FRESH_MS || equal(now, 0);
      }), (arg11) => arg11[1]);
    }
    $start(action, target) {
      let value13 = role_target(target), named = value13[0], role = value13[1], role14 = bare(role);
      if (equal(action, "edit")) {
        {
          let value15 = map(named, (server) => bare(server));
          if (value15 != null) {
            let server = value15;
            this.$edit(server, role14);
          } else if (value15 == null)
            toast("Open the role from a server's profile to edit it");
        }
        return;
      }
      let search = Object.assign(new Search, { role: role14, action });
      {
        let value16 = named;
        if (value16 != null) {
          let server = value16;
          push_back(search.queue, bare(server)), search.named = !0, search.listed = !0;
        } else if (value16 == null) {
          let server = this.$selected_server();
          if (server != null)
            push_back(search.queue, server);
        }
      }
      this.search = search, this.$advance();
    }
    $edit(server, role) {
      if (equal(and_then(get(this.permissions, server), (bits) => may_manage_roles(bits)), !1)) {
        toast("Couldn't open the role: editing it needs Manage Roles in that server");
        return;
      }
      {
        let value18 = open_role_settings(server, role);
        if (has(value18, "denied")) {
          let reason = value18.error?.message ?? value18.denied?.reason;
          toast(`Couldn't open the role's settings: ${reason}`);
        } else if (has(value18, "error")) {
          let message = value18.error?.message ?? value18.denied?.reason;
          toast(`Couldn't open the role's settings: ${message}`);
        }
      }
    }
    $advance() {
      while (!0) {
        let value19 = this.search;
        if (value19 == null)
          return;
        let search = value19;
        if (search.waiting != null)
          return;
        let role_id = clone(search.role);
        {
          let server = pop_front(search.queue);
          if (server != null) {
            if (!insert(search.tried, clone(server)))
              continue;
            let found21;
            if (equal(role_id, server))
              found21 = Role.everyone(server);
            else
              found21 = map(this.$fresh(server), (roles) => clone(find(iter(roles), (role) => equal(role.id, role_id))));
            {
              let value22 = found21;
              if (value22 != null && value22 != null) {
                let role = value22;
                {
                  let action = map(take(this.search, (v) => this.search = void 0), (search23) => search23.action) ?? "";
                  this.$act(action, server, role);
                  return;
                }
              } else if (this.$fresh(server) != null)
                continue;
              else if (value22 == null) {
                {
                  let search25 = this.search;
                  if (search25 != null)
                    search25.waiting = clone(server);
                }
                this.$ask("servers.details", { server }, `details:${server}`);
                return;
              }
            }
          }
        }
        if (!search.listed) {
          search.listed = !0, search.waiting = "", this.$ask("servers.list", {}, "list");
          return;
        }
        let named = search.named;
        this.search = void 0, toast((() => {
          if (named)
            return "Couldn't find the role: it isn't in its server any more";
          else
            return "Couldn't find the role: it isn't in any server Yapfast holds";
        })());
        return;
      }
    }
    $reply(tag, answer) {
      {
        let server = strip_prefix(tag, "details:");
        if (server != null) {
          let roles27;
          {
            let value28 = answer;
            if (has(value28, "ok")) {
              let details = value28.ok;
              {
                let value29, bits;
                if ((value29 = filter(as_str(details?.permissions), (bits) => !is_empty(bits)), value29 != null) && (bits = value29, !0))
                  insert(this.permissions, server, bits);
              }
              roles27 = roles_of(details);
            } else
              roles27 = [];
          }
          insert(this.roles, server, [now_ms(), roles27]);
          {
            let value30, search;
            if ((value30 = this.search, value30 != null) && (search = value30, !0) && equal(search.waiting, server))
              search.waiting = void 0, remove(search.tried, server), push_front(search.queue, server), this.$advance();
          }
          return;
        }
      }
      if (equal(tag, "list")) {
        {
          let value31, servers;
          if ((value31 = answer, has(value31, "ok") && Array.isArray(value31.ok)) && (servers = value31.ok, !0)) {
            for (let item32 of items(servers)) {
              let server = item32;
              {
                let value33, id, name;
                if ((value33 = [as_str(server?.id), as_str(server?.name)], value33[0] != null && value33[1] != null) && (id = value33[0], !0) && (name = value33[1], !0))
                  insert(this.names, bare(id), name);
              }
            }
            {
              let value34, search;
              if ((value34 = this.search, value34 != null) && (search = value34, !0))
                for (let item35 of items(iter(servers).filter_map((server) => as_str(server?.id)))) {
                  let server = item35;
                  push_back(search.queue, bare(server));
                }
            }
          }
        }
        {
          let value36, search;
          if ((value36 = this.search, value36 != null) && (search = value36, !0))
            search.waiting = void 0;
        }
        this.$advance();
      }
    }
    $copy(text, what) {
      let value37 = this.host.ask("clipboard.write", { text }, "copy");
      if (value37 != null && has(value37, "denied"))
        return !1;
      else if (value37 != null && has(value37, "error")) {
        let message = value37.error?.message ?? value37.denied?.reason;
        return toast(`Couldn't copy: ${message}`), !0;
      } else {
        if (this.host.boolean("toast"))
          toast(`Copied ${what}: ${text}`);
        return !0;
      }
    }
    $act(action, server, role) {
      let done38;
      {
        let value39 = action;
        if (value39 === "copy-colour") {
          let value40 = role.colour;
          if (value40 != null) {
            let colour = value40;
            done38 = this.$copy(colour_text(colour, this.host.string("colour_format")), `${role.name}'s colour`);
          } else if (value40 == null)
            toast(`${role.name} has no colour`), done38 = !0;
        } else if (value39 === "copy-id")
          done38 = this.$copy(role.id, `${role.name}'s ID`);
        else if (value39 === "copy-mention") {
          let mention41;
          if (equal(role.id, server))
            mention41 = "@everyone";
          else
            mention41 = otherwise(role_mention(role.id), () => `<@&${role.id}>`);
          done38 = this.$copy(mention41, `${role.name}'s mention`);
        } else if (value39 === "edit")
          this.$edit(server, role.id), done38 = !0;
        else if (value39 === "view-icon" || value39 === "copy-icon" || value39 === "open-icon") {
          let value42 = role.icon;
          if (value42 != null) {
            let icon = value42;
            {
              let address = icon_address(icon, this.host.string("icon_format"), this.host.string("icon_size"));
              {
                let value43 = action;
                if (value43 === "copy-icon")
                  done38 = this.$copy(address, `${role.name}'s icon address`);
                else if (value43 === "open-icon")
                  done38 = !(() => {
                    let value44 = this.host.ask("open.url", { url: address }, "open");
                    if (value44 != null && has(value44, "denied"))
                      return !0;
                    else
                      return !1;
                  })();
                else {
                  let picture = image(icon_address(icon, this.host.string("icon_format"), "128"), `${role.name}'s icon`);
                  picture.width = 128, picture.height = 128, this.shown = [server, clone(role)], dialog(tree([
                    row([picture]),
                    row([link_button("open-icon", "Open in browser")])
                  ])), done38 = !0;
                }
              }
            }
          } else if (value42 == null)
            toast(`${role.name} has no icon`), done38 = !0;
        } else if (value39 === "members")
          this.$members(server, clone(role)), done38 = !0;
        else if ((() => starts_with(action, "open."))()) {
          {
            let value45, reason;
            if ((value45 = open_profile(action.slice(len("open."), void 0), server), has(value45, "denied") || has(value45, "error")) && (reason = value45.error?.message ?? value45.denied?.reason, !0))
              toast(`Couldn't open the profile: ${reason}`);
          }
          done38 = !0;
        } else
          done38 = !1;
      }
      if (!done38)
        this.$details(server, role);
    }
    $holders(server, role) {
      try {
        if (!equal(this.$selected_server(), server))
          return error("Open one of this server's channels to see who has it.");
        let members46;
        {
          let value47 = this.host.ask("people.members", {}, "members");
          if (value47 != null && has(value47, "ok") && Array.isArray(value47.ok))
            members46 = value47.ok;
          else
            return error("The member list isn't open.");
        }
        let everyone = equal(role.id, server), names = collect(filter(iter(members46), (member) => everyone || is_some_and(as_array(member?.roles), (roles) => iter(roles).any((id) => equal(map(as_str(id), bare), as_str(role.id))))).filter_map((member) => {
          try {
            let name = requireValue(as_str(member?.name)), avatar = filter(as_str(member?.avatar), (avatar) => starts_with(avatar, "https://")) ?? "";
            return [map(as_str(member?.id), bare) ?? "", name, avatar];
          } catch (error) {
            return propagate(error);
          }
        })), count = len(names);
        return [names, count];
      } catch (error) {
        return propagate(error);
      }
    }
    $details(server, role) {
      let picture_cell = void 0;
      {
        let value48, icon;
        if ((value48 = role.icon, value48 != null) && (icon = value48, !0)) {
          let picture = image(icon_address(icon, "png", "64"), `${role.name}'s icon`);
          picture.width = 32, picture.height = 32, picture_cell = picture;
        }
      }
      let rows = [row([title(role.name)])], context = [];
      {
        let name = get(this.names, server);
        if (name != null)
          context = append(context, `In ${name}`);
      }
      if (!equal(role.id, server))
        context = append(context, `Position ${role.position}`);
      if (role.mentionable)
        context = append(context, "Mentionable");
      if (role.managed)
        context = append(context, "Managed by a bot or an integration");
      if (!is_empty(context))
        rows = append(rows, row(optional(take(picture_cell, (v) => picture_cell = void 0)).chain([muted(context.join(" · "))])));
      {
        let picture = picture_cell;
        if (picture != null)
          rows = append(rows, row([picture]));
      }
      if (rows = append(rows, row([
        (() => {
          let value51 = role.colour;
          if (value51 != null) {
            let colour = value51;
            return setting_with("Colour", "", [
              swatch(hex(colour), hex(colour)),
              small(secondary("copy-colour", "Copy"))
            ]);
          } else if (value51 == null)
            return setting("Colour", "", badge("No colour", "muted"));
        })()
      ])), role.icon != null)
        rows = append(rows, row([
          setting_with("Icon", "", [
            small(secondary("view-icon", "View icon")),
            small(secondary("copy-icon", "Copy address"))
          ])
        ]));
      let granted = permission_names(Role.prototype.$bits.call(role));
      rows = extended(rows, group("Permissions", [
        row([
          (() => {
            if (equal(role.id, server) && is_empty(granted))
              return muted("Discord doesn't tell Yapfast what @everyone may do here.");
            else if (is_empty(granted))
              return muted("None of its own: it grants nothing beyond @everyone.");
            else
              return text(granted.join(", "));
          })()
        ])
      ]));
      let buttons = [
        small(secondary("copy-id", "Copy ID")),
        small(secondary("copy-mention", "Copy mention"))
      ];
      if (!equal(role.id, server) && !equal(and_then(get(this.permissions, server), (bits) => may_manage_roles(bits)), !1))
        buttons = append(buttons, tip(primary("edit", "Edit role"), "Opens it in the server's settings"));
      rows = append(rows, end_buttons(buttons)), this.shown = [server, role], dialog(tree(rows));
    }
    $members(server, role) {
      let rows = [];
      {
        let value52 = this.$holders(server, role);
        if (!failed(value52)) {
          let people = value52[0], count = value52[1];
          if (rows = append(rows, row([title(`${role.name}: ${count}`)])), is_empty(people))
            rows = append(rows, row([muted("Nobody the member list holds has it.")]));
          for (let item53 of items(iter(people).take(NAMES_SHOWN))) {
            let id = item53[0], name = item53[1], avatar = item53[2];
            rows = append(rows, row([list_choice(`open.${id}`, avatar, name, "", !0, !1)]));
          }
          if (count > NAMES_SHOWN)
            rows = append(rows, row([muted(`And ${count - NAMES_SHOWN} more`)]));
          rows = append(rows, row([
            muted("In a large server Discord sends the member list a part at a time, so people it hasn't sent (often those offline) aren't counted.")
          ]));
        } else if (failed(value52)) {
          let why = value52.failure;
          rows = append(rows, row([title(role.name)])), rows = append(rows, row([muted(why)]));
        }
      }
      this.shown = [server, role], dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item54 of items(answers.replies)) {
        let tag = item54[0], answer = item54[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value55 = input;
      if (value55?.kind === "menu") {
        let { action, target } = value55;
        this.$start(action, target);
      } else if (value55?.kind === "widget" && (() => {
        let { slot, id } = value55;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value55, value56, server, role;
        if ((value56 = clone(this.shown), value56 != null) && (server = value56[0], !0) && (role = value56[1], !0))
          this.$act(id, server, role);
      } else if (value55?.kind === "dismissed" && (() => {
        let slot = value55.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value55.slot;
        this.shown = void 0;
      }
    }
  }
  var plugin = new RoleContext;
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
    }
  });
})();
