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

  // packages/mod-view-lite/main.js
  var exports_main = {};
  __export(exports_main, {
    ADMINISTRATOR: () => ADMINISTRATOR,
    BAN: () => BAN,
    BAN_HISTORY: () => BAN_HISTORY,
    Can: () => Can,
    DAY_MS: () => DAY_MS,
    Dialog: () => Dialog,
    ELEVATED: () => ELEVATED,
    GREY: () => GREY,
    Granted: () => Granted,
    KICK: () => KICK,
    MANAGE_NICKNAMES: () => MANAGE_NICKNAMES,
    MANAGE_ROLES: () => MANAGE_ROLES,
    MANAGE_SERVER: () => MANAGE_SERVER,
    MOD_PERMISSIONS: () => MOD_PERMISSIONS,
    MONTHS: () => MONTHS,
    MemberInfo: () => MemberInfo,
    ModViewLite: () => ModViewLite,
    OPENS: () => OPENS,
    Pending: () => Pending,
    ProfileInfo: () => ProfileInfo,
    QUICK: () => QUICK,
    Role: () => Role,
    Room: () => Room,
    SEARCHES: () => SEARCHES,
    SECTIONS: () => SECTIONS,
    Server: () => Server,
    TIMEOUT: () => TIMEOUT,
    TIMES: () => TIMES,
    View: () => View,
    abilities: () => abilities,
    ago: () => ago,
    bare: () => bare,
    base_bits: () => base_bits,
    bits: () => bits,
    channel_changes: () => channel_changes,
    count_cell: () => count_cell,
    created: () => created,
    date: () => date,
    effective: () => effective,
    granted: () => granted,
    held: () => held,
    history: () => history,
    history_index: () => history_index,
    info: () => info,
    left: () => left,
    line: () => line,
    may_grant: () => may_grant,
    may_open: () => may_open,
    media: () => media,
    outranks: () => outranks,
    parse_roles: () => parse_roles,
    parse_server: () => parse_server,
    plain: () => plain,
    prompt: () => prompt,
    return_cell: () => return_cell,
    same: () => same,
    span: () => span,
    time_index: () => time_index,
    top: () => top
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/mod-view-lite/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.mod-view-lite",
    name: "Mod View",
    version: "2.0.1",
    description: "Mod View: Discord's moderator panel on a member, beside the channel (Open in Mod View on a member's menu in a server you moderate). Message (their profile), Kick, Ban, Time out, one-click timeouts, Remove timeout, roles you may give or take, timeout time left, new-account flag, message, link and media counts, moderation permissions (with Server Owner), every permission with the roles that give it and what this channel's overwrites change. WARNING: Kick, Ban, Time out, quick timeouts and role changes ACT on the server as you, at once or after the same confirmation Yapfast's own member menu asks; a one-click timeout asks nothing. Discord's own permissions decide what works. A port of Yapfast's Mod View.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/mod-view-lite",
    source: "https://github.com/yapfast/plugins/tree/main/packages/mod-view-lite",
    script: "plugin.js",
    limits: { memory_pages: 64, storage_bytes: 65536 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: { capabilities: ["people.read", "servers.read", "servers.manage", "messages.search", "clipboard.write", "storage"] },
    settings: [
      { key: "menu_row", type: "bool", label: "Open in Mod View on a member's menu", description: "A row in a member's right-click menu in a server channel, under Yapfast's own rows.", default: !0 },
      { key: "only_mods", type: "bool", label: "Only where you can moderate", description: "Show the row only where your account has Administrator, Manage Server, Kick, Ban, Time Out Members, Manage Roles or Manage Nicknames, as Discord does. Off: every server shows it, and the panel holds only what Discord lets you read.", default: !0 },
      { key: "actions", type: "bool", label: "Moderation buttons", description: "Kick, Ban, Timeout, Remove timeout and a role's x or Add act on the member as you, in the server's audit log. Kick, Ban and Timeout ask first. Off: the panel only reads. Discord's own permissions decide what works.", default: !0 },
      {
        key: "quick_timeouts",
        type: "bool",
        label: "One-click timeouts",
        description: "60s, 5m, 10m, 1h, 1d and 1w under Timeout: ONE CLICK times them out, with no question. A Yapfast addition to Discord's Mod View.",
        default: !0,
        when: { show: { setting: "actions", is: !0 } }
      },
      {
        key: "role_edits",
        type: "bool",
        label: "Add and remove roles",
        description: "An x on the roles you may take away and Add rows for the roles you may give, each acting at once.",
        default: !0,
        when: { show: { setting: "actions", is: !0 } }
      },
      { key: "signals", type: "bool", label: "Signals", description: "Flags worth a look at the top of the panel.", default: !0 },
      {
        key: "new_account_days",
        type: "integer",
        label: "Flag an account made less than this many days ago",
        description: "A Yapfast addition to Discord's Mod View. 0 turns the flag off.",
        default: 7,
        min: 0,
        max: 90,
        when: { show: { setting: "signals", is: !0 } }
      },
      { key: "timeout", type: "bool", label: "Timeout", description: "Whether they are timed out, and how long is left.", default: !0 },
      {
        key: "live_timeout",
        type: "bool",
        label: "Count the timeout down each second",
        description: "Draws the open panel again every second while the member is timed out, as Discord counts it. Off: the time is read when the panel opens or is refreshed.",
        default: !0,
        when: { show: { setting: "timeout", is: !0 } }
      },
      { key: "activity", type: "bool", label: "Server activity", description: "Counts of their messages, links, pictures and videos from Discord's search: one search on open or Refresh, three more when you press Count (Links, Media). Discord limits searches; channels you can't read aren't counted.", default: !0 },
      { key: "mod_permissions", type: "bool", label: "Mod permissions", description: "The moderation permissions they hold, the ones Discord asks moderators to protect with two-factor authentication in red.", default: !0 },
      {
        key: "all_permissions",
        type: "bool",
        label: "All granted permissions",
        description: "A second page listing every permission they hold, with its group, what it allows and the roles that give it.",
        default: !0,
        when: { show: { setting: "mod_permissions", is: !0 } }
      },
      {
        key: "channel_access",
        type: "bool",
        label: "This channel's overwrites",
        description: "On All Granted Permissions: what the open channel's permission overwrites allow or deny them there. One local read when the page opens.",
        default: !0,
        when: { show: { setting: "all_permissions", is: !0 } }
      },
      { key: "roles", type: "bool", label: "Roles", description: "Their roles, highest first, each with its colour.", default: !0 },
      { key: "account", type: "bool", label: "Account", description: "When they made their Discord account and when they joined this server.", default: !0 },
      {
        key: "date_format",
        type: "select",
        label: "Dates written as",
        default: "dmy_long",
        options: [{ value: "dmy_long", label: "30 July 2025" }, { value: "mdy_long", label: "July 30, 2025" }, { value: "dmy_short", label: "30 Jul 2025" }, { value: "iso", label: "2025-07-30" }]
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
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0, as_object_mut = as_object;
  var is_object = object;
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
  var div_euclid = (a, b) => Math.floor(a / b);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }), timers_cancel = (tag) => call("timers.cancel", { tag });
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"), discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1], discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function discord_snowflake_ms(id) {
    let key = discord_message_id(id) ?? discord_person_id(id);
    if (discord_is_snowflake(key))
      return Number(BigInt(key) >> 22n) + 1420070400000;
  }
  var std_collections_HashMap_from = Object.fromEntries;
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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
  }
  function refusal(answer3) {
    let value4 = answer3;
    if (has(value4, "ok"))
      return;
    else if (has(value4, "error")) {
      let message = value4.error?.message ?? value4.denied?.reason;
      return clone(message);
    } else if (has(value4, "denied")) {
      let reason = value4.error?.message ?? value4.denied?.reason;
      return clone(reason);
    } else
      return `${format(value4, "?")}`;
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

  // kit/beside.js
  var ASIDE = "aside";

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
  var room_parts = discord_room_parts, person_id = discord_person_id;
  function user_mention(who) {
    let id = person_id(who);
    if (discord_is_snowflake(id))
      return "<@" + id + ">";
    if (/^@.+:/.test(id))
      return id;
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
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
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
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
  function icon_muted(icon, words) {
    return with_icon(muted(words), icon);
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
  function menu_button(id, label, icon) {
    return with_icon(button(id, label), icon);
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
  function open_profile(person, server) {
    let payload = { person };
    {
      let value60, server62;
      if ((value60 = filter(server, (server61) => !is_empty(server61)), value60 != null) && (server62 = value60, !0))
        payload.server = server62;
    }
    return answer2("ui.open_profile", payload);
  }
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
  }
  function answer2(method, payload) {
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

  // kit/moderate.js
  function timeout(server, person, minutes) {
    let m = Moderate.new_(server, person, "timeout");
    return m.minutes = clamp(minutes, 1, Moderate.MAX_MINUTES), m;
  }
  function end_timeout(server, person) {
    return Moderate.new_(server, person, "end_timeout");
  }
  function kick(server, person) {
    return Moderate.new_(server, person, "kick");
  }
  function ban(server, person) {
    return Moderate.new_(server, person, "ban");
  }
  function role(server, person, role2, add) {
    let m = Moderate.new_(server, person, (() => {
      if (add)
        return "add_role";
      else
        return "remove_role";
    })());
    return m.role = role2.trim(), m;
  }
  class Moderate {
    server = "";
    person = "";
    action = "";
    minutes = void 0;
    delete_seconds = void 0;
    role = void 0;
    channel = void 0;
    reason = void 0;
    static MAX_MINUTES = 40320;
    static MAX_DELETE_SECONDS = 604800;
    static new_(server, person, action) {
      return Object.assign(new Moderate, {
        server: discord_server_id(server),
        person: discord_person_id(person),
        action,
        minutes: void 0,
        delete_seconds: void 0,
        role: void 0,
        channel: void 0,
        reason: void 0
      });
    }
    $reason(reason) {
      let reason3 = clip(reason.trim(), 512);
      return this.reason = !is_empty(reason3) ? reason3 : void 0, this;
    }
    $delete_seconds(seconds) {
      if (equal(this.action, "ban"))
        this.delete_seconds = Math.min(seconds, Moderate.MAX_DELETE_SECONDS);
      return this;
    }
    $action() {
      return this.action;
    }
    $request() {
      let payload = { server: this.server, person: this.person, action: this.action }, map = as_object_mut(payload), put = (key, value) => {
        insert(map, key, value);
      };
      {
        let m = this.minutes;
        if (m != null)
          put("minutes", m);
      }
      {
        let s = this.delete_seconds;
        if (s != null)
          put("delete_seconds", s);
      }
      {
        let r = this.role;
        if (r != null)
          put("role", as_str(r));
      }
      {
        let c = this.channel;
        if (c != null)
          put("channel", as_str(c));
      }
      {
        let r = this.reason;
        if (r != null)
          put("reason", as_str(r));
      }
      return Request.new_("discord.moderate", payload);
    }
  }

  // packages/mod-view-lite/perms.js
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
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64, SERVERS_TAG = "scope.servers";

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
  function overwrites(room) {
    return Request.new_("rooms.overwrites", { room });
  }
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

  // packages/mod-view-lite/main.js
  var KICK = 1, BAN = 2, ADMINISTRATOR = 3, MANAGE_SERVER = 5, MANAGE_NICKNAMES = 27, MANAGE_ROLES = 28, TIMEOUT = 40, OPENS = [ADMINISTRATOR, MANAGE_SERVER, KICK, BAN, TIMEOUT, MANAGE_ROLES, MANAGE_NICKNAMES], MOD_PERMISSIONS = [3, 1, 2, 5, 4, 28, 13, 30, 43, 33, 44, 40, 17, 53, 29, 34, 41], ELEVATED = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41], GREY = 10070709, DAY_MS = 86400000;
  function bare(id) {
    return otherwise(discord_id(id), () => rsplit(id, ":").next() ?? id);
  }
  function same(a, b) {
    return equal(a, b) || equal(bare(a), bare(b));
  }
  function plain(words) {
    let out = "";
    for (let item1 of items(chars(words))) {
      let c = item1;
      if (contains("\\`*_{}[]()#+-.!~<>|:@", c))
        out = append(out, "\\");
      out = append(out, c);
    }
    return out;
  }
  var MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  function date(ms, offset_minutes, format2) {
    let z = div_euclid(Math.trunc(integer(ms) / 1000) + offset_minutes * 60, 86400) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    let year = yoe + era * 400 + Number(month2 <= 2), name = MONTHS[integer(month2 - 1)];
    {
      let value3 = format2;
      if (value3 === "mdy_long")
        return `${name} ${day}, ${year}`;
      else if (value3 === "dmy_short")
        return `${day} ${name.slice(0, 3)} ${year}`;
      else if (value3 === "iso")
        return `${year}-${format(month2, "02")}-${format(day, "02")}`;
      else
        return `${day} ${name} ${year}`;
    }
  }
  function created(id) {
    return discord_snowflake_ms(bare(id)) ?? 0;
  }
  function left(seconds) {
    let parts = [
      [Math.trunc(seconds / 86400), "d"],
      [Math.trunc(seconds / 3600) % 24, "h"],
      [Math.trunc(seconds / 60) % 60, "m"],
      [seconds % 60, "s"]
    ], first = iter(parts).position((arg4) => arg4[0] > 0) ?? 3;
    return collect(map(iter(parts.slice(first, void 0)), (arg5) => {
      let count = arg5[0], unit = arg5[1];
      return `${count}${unit}`;
    })).join(" ");
  }
  function ago(ms) {
    let seconds = Math.trunc(ms / 1000), value7 = (() => {
      let value6 = seconds;
      if (value6 >= 0 && value6 <= 59)
        return "just now";
      else if (value6 >= 60 && value6 <= 3599)
        return [Math.trunc(seconds / 60), "minute"];
      else if (value6 >= 3600 && value6 <= 86399)
        return [Math.trunc(seconds / 3600), "hour"];
      else
        return [Math.trunc(seconds / 86400), "day"];
    })(), count = value7[0], unit = value7[1];
    return `${count} ${unit}${(() => {
      if (equal(count, 1))
        return "";
      else
        return "s";
    })()} ago`;
  }
  function parse_roles(details) {
    try {
      return collect(iter(as_array(details?.roles)).filter_map((role) => {
        try {
          return Object.assign(new Role, {
            id: requireValue(as_str(role?.id)),
            name: as_str(role?.name) ?? "",
            colour: filter(map(as_u64(role?.colour), (colour) => integer(colour)), (colour) => !equal(colour, 0)),
            position: as_i64(role?.position) ?? 0,
            permissions: and_then(as_str(role?.permissions), (bits8) => ok(parse(bits8))) ?? 0,
            managed: as_bool(role?.managed) ?? !1
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function parse_server(details) {
    return Object.assign(new Server, {
      roles: parse_roles(details),
      owner: map(filter(as_str(details?.owner), (owner) => !is_empty(owner)), to_owned),
      my_bits: bits(as_str(details?.permissions) ?? "0")
    });
  }
  function bits(text) {
    return parse(text.trim()) ?? 0;
  }
  function may_open(permissions) {
    return iter(OPENS).any((bit) => !equal(bitAnd(permissions, 2 ** bit), 0));
  }
  function held(roles, server, ids, names) {
    let found = collect(filter(filter(iter(roles), (role) => !same(role.id, server)), (role) => {
      if (is_empty(ids))
        return iter(names).any((name) => equal(name, role.name));
      else
        return iter(ids).any((id) => same(id, role.id));
    }));
    return sort_by_key(found, (role) => -role.position), found;
  }
  function base_bits(roles, server, held9) {
    let everyone = map_or(find(iter(roles), (role) => same(role.id, server)), 0, (role) => role.permissions);
    return iter(held9).fold(everyone, (base, role) => bitOr(base, role.permissions));
  }
  function granted(roles, server, held10, owner) {
    let everyone = find(iter(roles), (role) => same(role.id, server)), chain = collect(map(iter(held10), (role) => [as_str(role.name), role.permissions]));
    chain = append(chain, ["@everyone", map_or(everyone, 0, (role) => role.permissions)]);
    let base = iter(chain).fold(0, (base, arg11) => {
      let bits12 = arg11[1];
      return bitOr(base, bits12);
    }), all = owner || !equal(bitAnd(base, 2 ** ADMINISTRATOR), 0);
    return collect(map(filter(iter(GROUPS).flat_map((arg18) => {
      let list = arg18[1];
      return iter(list);
    }), (arg17) => {
      let bit = arg17[0];
      return all || !equal(bitAnd(base, 2 ** bit), 0);
    }), (arg13) => {
      let bit = arg13[0];
      return Object.assign(new Granted, {
        bit,
        roles: collect(map(filter(iter(chain), (arg15) => {
          let bits16 = arg15[1];
          return !equal(bitAnd(bits16, 2 ** ADMINISTRATOR), 0) || !equal(bitAnd(bits16, 2 ** bit), 0);
        }), (arg14) => arg14[0])),
        owner
      });
    }));
  }
  function info(bit) {
    return iter(GROUPS).find_map((arg19) => {
      let group = arg19[0], list = arg19[1];
      return map(find(iter(list), (arg21) => {
        let b = arg21[0];
        return equal(b, bit);
      }), (arg20) => {
        let title = arg20[1], text = arg20[2];
        return [group, title, text];
      });
    });
  }
  function top(roles, server, ids, names) {
    return map_or(first(held(roles, server, ids, names)), 0, (role) => role.position);
  }
  function outranks(server, me, my_top, their_top, person) {
    try {
      let owner = server.owner;
      if (is_some_and(owner, (owner22) => same(owner22, person)))
        return !1;
      if (is_some_and(zip(owner, me), (arg23) => {
        let owner24 = arg23[0], me25 = arg23[1];
        return same(owner24, me25);
      }))
        return !0;
      return requireValue(my_top) > their_top;
    } catch (error) {
      return propagate(error);
    }
  }
  function abilities(my_bits, is_me, ranks, target_admin) {
    let has = (bit) => !equal(bitAnd(my_bits, 2 ** bit), 0) || !equal(bitAnd(my_bits, 2 ** ADMINISTRATOR), 0), may = (bit) => !is_me && has(bit) && !equal(ranks, !1);
    return Object.assign(new Can, {
      timeout: may(TIMEOUT) && !target_admin,
      kick: may(KICK),
      ban: may(BAN),
      roles: !is_me && has(MANAGE_ROLES) && !equal(ranks, !1)
    });
  }
  function may_grant(role, server, me, my_top) {
    if (!(!equal(bitAnd(server.my_bits, 2 ** MANAGE_ROLES), 0) || !equal(bitAnd(server.my_bits, 2 ** ADMINISTRATOR), 0)) || role.managed)
      return !1;
    if (is_some_and(zip(server.owner, me), (arg26) => {
      let owner = arg26[0], me27 = arg26[1];
      return same(owner, me27);
    }))
      return !0;
    return is_some_and(my_top, (top28) => role.position < top28);
  }
  function effective(base, server, ids, person, overwrites) {
    if (!equal(bitAnd(base, 2 ** ADMINISTRATOR), 0))
      return MAX;
    let bits29 = base;
    {
      let value30, everyone;
      if ((value30 = find(iter(overwrites), (o) => o.$is_role() && same(o.id, server)), value30 != null) && (everyone = value30, !0))
        bits29 = bitOr(bitRemove(bits29, everyone.$deny_bits()), everyone.$allow_bits());
    }
    let value31 = [0, 0], allow = value31[0], deny = value31[1];
    for (let item32 of items(filter(iter(overwrites), (o) => o.$is_role() && !same(o.id, server) && iter(ids).any((id) => same(id, o.id))))) {
      let overwrite = item32;
      allow = bitOr(allow, overwrite.$allow_bits()), deny = bitOr(deny, overwrite.$deny_bits());
    }
    bits29 = bitOr(bitRemove(bits29, deny), allow);
    {
      let value33, own;
      if ((value33 = find(iter(overwrites), (o) => !o.$is_role() && same(o.id, person)), value33 != null) && (own = value33, !0))
        bits29 = bitOr(bitRemove(bits29, own.$deny_bits()), own.$allow_bits());
    }
    return bits29;
  }
  function channel_changes(base, effective34) {
    return collect(iter(GROUPS).flat_map((arg37) => {
      let list = arg37[1];
      return iter(list);
    }).filter_map((arg35) => {
      let bit = arg35[0], value36 = [!equal(bitAnd(base, 2 ** bit), 0), !equal(bitAnd(effective34, 2 ** bit), 0)], had = value36[0], has = value36[1];
      return !equal(had, has) ? [bit, has] : void 0;
    }));
  }
  var TIMES = [60, 300, 600, 3600, 86400, 604800], QUICK = ["60s", "5m", "10m", "1h", "1d", "1w"], BAN_HISTORY = [0, 3600, 21600, 43200, 86400, 259200, 604800];
  function span(seconds) {
    let value39 = (() => {
      let value38 = seconds;
      if ((() => equal(value38 % 604800, 0))())
        return [Math.trunc(value38 / 604800), "week"];
      else if ((() => equal(value38 % 86400, 0))())
        return [Math.trunc(value38 / 86400), "day"];
      else if ((() => equal(value38 % 3600, 0))())
        return [Math.trunc(value38 / 3600), "hour"];
      else if ((() => {
        let s = value38;
        return equal(s % 60, 0) && s > 60;
      })())
        return [Math.trunc(value38 / 60), "minute"];
      else
        return [value38, "second"];
    })(), count = value39[0], unit = value39[1];
    return `${count} ${unit}${(() => {
      if (equal(count, 1))
        return "";
      else
        return "s";
    })()}`;
  }
  function history(seconds) {
    let value40 = Math.trunc(seconds / 3600);
    if (value40 === 0)
      return "Don't delete any";
    else if (value40 === 1)
      return "The last hour";
    else if ((() => value40 <= 24)())
      return `The last ${value40} hours`;
    else
      return `The last ${Math.trunc(value40 / 24)} days`;
  }
  function prompt(ask, name) {
    let who = plain(name);
    {
      let value41 = ask;
      if (value41 === "Timeout")
        return [
          `Time out ${name}`,
          `Until it ends, ${who} can read the server but can't send messages, react, or join voice. The reason goes in the server's audit log.`,
          "DURATION",
          "Time out"
        ];
      else if (value41 === "Kick")
        return [
          `Kick ${name}?`,
          `${who} can join again with a new invite. The reason goes in the server's audit log.`,
          "",
          "Kick"
        ];
      else if (value41 === "Ban")
        return [
          `Ban ${name}?`,
          `${who} can't join again until unbanned. The reason goes in the server's audit log.`,
          "DELETE THEIR MESSAGES FROM",
          "Ban"
        ];
    }
  }
  function media(images, videos) {
    let value42 = [images, videos];
    if (value42[0]?.variant === "Total" && value42[1]?.variant === "Total") {
      let a = value42[0].data, b = value42[1].data;
      return { variant: "Total", data: a + b };
    } else if (value42[0]?.variant === "Failed" || value42[1]?.variant === "Failed") {
      let why = value42[1].data;
      return { variant: "Failed", data: clone(why) };
    } else if (value42[0] === "Indexing" || value42[1] === "Indexing")
      return "Indexing";
    else
      return "Waiting";
  }
  var SEARCHES = ["", " has:link", " has:image", " has:video"], SECTIONS = [
    ["Where it shows", ["menu_row", "only_mods"]],
    ["Moderating", ["actions", "quick_timeouts", "role_edits"]],
    [
      "What the panel shows",
      [
        "signals",
        "new_account_days",
        "timeout",
        "live_timeout",
        "activity",
        "mod_permissions",
        "all_permissions",
        "channel_access",
        "roles",
        "account"
      ]
    ],
    ["Dates", ["date_format"]]
  ];
  function time_index(words) {
    return iter(TIMES).position((seconds) => equal(span(seconds), words)) ?? 0;
  }
  function history_index(words) {
    return iter(BAN_HISTORY).position((seconds) => equal(history(seconds), words)) ?? 0;
  }
  function line(icon, words, value, tone) {
    let label = icon_text(icon, words);
    return row([
      (() => {
        let tone44 = tone;
        if (tone44 != null)
          return toned(label, tone44);
        else
          return label;
      })(),
      at_end(value)
    ]);
  }
  function return_cell(words, why) {
    return tip(muted(words), why);
  }
  function count_cell(count) {
    let value45 = count;
    if (value45 === "Waiting")
      return muted("…");
    else if (value45?.variant === "Total") {
      let total = value45.data;
      return muted(to_string(total));
    } else if (value45 === "Indexing")
      return tip(muted("Indexing"), "Discord is still indexing this server's messages. Refresh in a while.");
    else if (value45?.variant === "Failed") {
      let why = value45.data;
      return tip(muted("?"), why);
    }
  }

  class Role {
    id = "";
    name = "";
    colour = void 0;
    position = 0;
    permissions = 0;
    managed = !1;
  }

  class Server {
    roles = [];
    owner = void 0;
    my_bits = 0;
  }

  class Granted {
    bit = 0;
    roles = [];
    owner = !1;
  }

  class Can {
    timeout = !1;
    kick = !1;
    ban = !1;
    roles = !1;
  }

  class MemberInfo {
    name = "";
    avatar = void 0;
    role_ids = [];
    timed_out_until = void 0;
  }

  class ProfileInfo {
    name = "";
    username = "";
    created_ms = 0;
    joined_ms = void 0;
    role_names = [];
  }

  class Room {
    id = "";
    server = "";
    name = "";
  }

  class View {
    serial = 0;
    server = "";
    person = "";
    member = "Waiting";
    profile = "Waiting";
    details = "Waiting";
    counts = [];
    counted = !1;
    queue = [];
    asking = void 0;
    panel = "Info";
    my_role_ids = [];
    my_role_names = [];
    my_roles_known = !1;
    timeout = void 0;
    given = [];
    taken = [];
    access = void 0;
    access_room = void 0;
  }

  class Dialog {
    ask = "Timeout";
    reason = "";
    choice = "";
  }

  class Pending {
    done = "";
    person = "";
    close = !1;
    until = void 0;
    role = void 0;
  }

  class ModViewLite {
    host = new Host;
    picker = Picker.default_();
    started = !1;
    offset_minutes = 0;
    me = void 0;
    room = void 0;
    account = Object.create(null);
    row_shown = !1;
    view = void 0;
    dialog = void 0;
    pending = Object.create(null);
    serial = 0;
    ticking = !1;
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host);
      {
        let value46, locale;
        if ((value46 = this.host.ask("app.locale", {}, "locale"), value46 != null && has(value46, "ok")) && (locale = value46.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.picker.$refresh(this.host), this.$page(), this.$check_row();
    }
    $call(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $check_row() {
      if (!this.host.boolean("menu_row")) {
        this.$set_row(!1);
        return;
      }
      if (this.room != null)
        this.$call("servers.list", {}, "perms");
      else
        this.$set_row(!1);
    }
    $set_row(shown) {
      if (shown)
        set_slot("menu.user", tree([row([menu_button("open", "Open in Mod View", "shield")])]));
      else if (this.row_shown)
        clear_slot("menu.user");
      this.row_shown = shown;
    }
    $decide() {
      let value48 = clone(this.room);
      if (value48 == null) {
        this.$set_row(!1);
        return;
      }
      let room = value48, permissions = get(this.account, bare(room.server)), allowed = this.picker.scope.$covers(room.id), may = !this.host.boolean("only_mods") || is_some_and(permissions, may_open);
      this.$set_row(allowed && may);
    }
    $open(person) {
      this.serial += 1, this.view = void 0, this.dialog = void 0, clear_slot("dialog"), this.$begin(this.serial, person);
    }
    $begin(serial, person) {
      let value49 = clone(this.room);
      if (value49 == null) {
        toast_icon("Open a channel of a server first", "shield");
        return;
      }
      let server = clone(value49.server);
      if (this.host.boolean("only_mods") && is_some_and(get(this.account, bare(server)), (bits50) => !may_open(bits50))) {
        toast_icon("Mod View needs a moderation permission in this server", "shield");
        return;
      }
      if (this.view = Object.assign(new View, {
        serial,
        server: clone(server),
        person,
        member: "Waiting",
        profile: "Waiting",
        details: "Waiting",
        counts: ["Waiting", "Waiting", "Waiting", "Waiting"],
        counted: !1,
        queue: [],
        asking: void 0,
        panel: "Info",
        my_role_ids: [],
        my_role_names: [],
        my_roles_known: !1,
        timeout: void 0,
        given: [],
        taken: [],
        access: void 0,
        access_room: void 0
      }), this.$draw(), this.$call("people.member", { server, person }, `member:${serial}`), this.$call("people.profile", { person, server }, `profile:${serial}`), this.$call("servers.details", { server }, `details:${serial}`), this.me == null)
        this.$call("account.me", {}, "me");
      {
        let value51, me;
        if ((value51 = clone(this.me), value51 != null) && (me = value51, !0))
          this.$call("people.member", { server, person: me }, `mine:${serial}`);
      }
      if (this.host.boolean("activity")) {
        {
          let value52, view;
          if ((value52 = this.view, value52 != null) && (view = value52, !0))
            view.queue = [0];
        }
        this.$next_search();
      }
    }
    $next_search() {
      while (!0) {
        let value53 = this.view;
        if (value53 == null)
          return;
        let view = value53;
        if (view.asking != null)
          return;
        let value54 = view.queue.pop();
        if (value54 == null)
          return;
        let index = value54;
        view.asking = index;
        let value55 = [view.serial, bare(view.server), bare(view.person)], serial = value55[0], place = value55[1], who = value55[2], tag = `search:${serial}:${index}`, payload = { place, query: `from:${who}${SEARCHES[index]}`, offset: 0 };
        {
          let value56 = this.host.ask("messages.search", payload, tag);
          if (value56 != null) {
            let answer = value56;
            this.$reply(tag, answer);
          } else if (value56 == null)
            return;
        }
      }
    }
    $refresh() {
      let value57 = this.view;
      if (value57 == null)
        return;
      let person = clone(value57.person);
      this.$open(person);
    }
    $reply(tag, answer) {
      let words = (answer58) => {
        let value59 = answer58;
        if (value59 === "unsupported")
          return "This Yapfast can't do that yet.";
        else if (has(value59, "error")) {
          let message = value59.error?.message ?? value59.denied?.reason;
          return clone(message);
        } else if (has(value59, "denied")) {
          let reason = value59.error?.message ?? value59.denied?.reason;
          return clone(reason);
        } else
          return `${format(value59, "?")}`;
      };
      if (equal(tag, "locale")) {
        {
          let value60, locale;
          if ((value60 = answer, has(value60, "ok")) && (locale = value60.ok, !0))
            this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
        }
        return;
      }
      if (equal(tag, "me")) {
        {
          let value61, me;
          if ((value61 = answer, has(value61, "ok")) && (me = value61.ok, !0)) {
            this.me = map(filter(as_str(me?.id), (id) => !is_empty(id)), to_owned);
            {
              let value62, me63, view;
              if ((value62 = [clone(this.me), this.view], value62[0] != null && value62[1] != null) && (me63 = value62[0], !0) && (view = value62[1], !0)) {
                let value64 = [clone(view.server), view.serial], server = value64[0], serial = value64[1];
                this.$call("people.member", { server, person: me63 }, `mine:${serial}`);
              }
            }
          }
        }
        return;
      }
      if (equal(tag, "perms")) {
        {
          let value65, servers;
          if ((value65 = answer, has(value65, "ok") && Array.isArray(value65.ok)) && (servers = value65.ok, !0))
            for (let item66 of items(servers)) {
              let server = item66;
              {
                let value67, id;
                if ((value67 = as_str(server?.id), value67 != null) && (id = value67, !0))
                  insert(this.account, bare(id), bits(as_str(server?.permissions) ?? "0"));
              }
            }
        }
        this.$decide();
        return;
      }
      if (equal(tag, SERVERS_TAG)) {
        if (this.picker.$servers_answered(answer))
          this.$page();
        return;
      }
      {
        let rest = strip_prefix(tag, "mod:");
        if (rest != null) {
          {
            let value69, number;
            if ((value69 = parse(rest), !failed(value69)) && (number = value69, !0))
              this.$moderated(number, answer);
          }
          return;
        }
      }
      let value70 = split_once(tag, ":");
      if (value70 == null)
        return;
      let kind = value70[0], rest = value70[1], value72 = (() => {
        let value71 = split_once(rest, ":");
        if (value71 != null) {
          let serial = value71[0], extra = value71[1];
          return [serial, extra];
        } else if (value71 == null)
          return [rest, void 0];
      })(), serial = value72[0], extra = value72[1], value73 = parse(serial);
      if (failed(value73))
        return;
      let serial74 = value73, value75 = filter(this.view, (view) => equal(view.serial, serial74));
      if (value75 == null)
        return;
      let view = value75;
      {
        let value76 = kind;
        if (value76 === "member")
          view.member = (() => {
            let value77 = answer;
            if (has(value77, "ok") && (() => {
              let member = value77.ok;
              return is_object(member);
            })()) {
              let member = value77.ok;
              return {
                variant: "Done",
                data: Object.assign(new MemberInfo, {
                  name: as_str(member?.display_name) ?? as_str(member?.name) ?? "",
                  avatar: map(filter(as_str(member?.avatar), (avatar) => !is_empty(avatar)), to_owned),
                  role_ids: collect(iter(as_array(member?.roles)).filter_map((role) => map(as_str(role), to_owned))),
                  timed_out_until: as_u64(member?.timed_out_until)
                })
              };
            } else if (has(value77, "ok"))
              return { variant: "Failed", data: "They are not in the member list Yapfast holds." };
            else
              return { variant: "Failed", data: words(value77) };
          })();
        else if (value76 === "mine") {
          let value78 = answer;
          if (has(value78, "ok") && (() => {
            let member = value78.ok;
            return is_object(member);
          })()) {
            let member = value78.ok;
            view.my_role_ids = collect(iter(as_array(member?.roles)).filter_map((role) => map(as_str(role), to_owned))), view.my_roles_known = !0;
          } else {
            {
              let value79, me;
              if ((value79 = clone(this.me), value79 != null) && (me = value79, !0)) {
                let server = clone(view.server);
                this.$call("people.profile", { person: me, server }, `myprofile:${serial74}`);
              }
            }
            return;
          }
        } else if (value76 === "myprofile") {
          let value80, profile;
          if ((value80 = answer, has(value80, "ok")) && (profile = value80.ok, !0))
            view.my_role_names = collect(iter(as_array(profile?.role_names)).filter_map((role) => map(as_str(role), to_owned))), view.my_roles_known = !0;
        } else if (value76 === "profile")
          view.profile = (() => {
            let value81 = answer;
            if (has(value81, "ok")) {
              let profile = value81.ok;
              return {
                variant: "Done",
                data: Object.assign(new ProfileInfo, {
                  name: as_str(profile?.name) ?? "",
                  username: as_str(profile?.username) ?? "",
                  created_ms: as_u64(profile?.created_ms) ?? 0,
                  joined_ms: filter(as_u64(profile?.joined_ms), (joined) => !equal(joined, 0)),
                  role_names: collect(iter(as_array(profile?.role_names)).filter_map((role) => map(as_str(role), to_owned)))
                })
              };
            } else
              return { variant: "Failed", data: words(value81) };
          })();
        else if (value76 === "details")
          view.details = (() => {
            let value82 = answer;
            if (has(value82, "ok")) {
              let details = value82.ok;
              return { variant: "Done", data: parse_server(details) };
            } else
              return { variant: "Failed", data: words(value82) };
          })();
        else if (value76 === "access")
          view.access = (() => {
            let value83 = overwrites_answer(answer);
            if (value83 != null)
              return { variant: "Done", data: value83.overwrites };
            else if (value83 == null)
              return { variant: "Failed", data: words(answer) };
          })();
        else if (value76 === "search") {
          let value84 = filter(and_then(extra, (index) => ok(parse(index))), (index) => index < len(SEARCHES));
          if (value84 == null)
            return;
          let index = value84;
          if (equal(view.asking, index))
            view.asking = void 0;
          view.counts[index] = (() => {
            let value85 = answer;
            if (has(value85, "ok") && (() => {
              let page = value85.ok;
              return (as_bool(page?.indexing) ?? !1) && equal(as_u64(page?.total) ?? 0, 0);
            })()) {
              let page = value85.ok;
              return "Indexing";
            } else if (has(value85, "ok")) {
              let page = value85.ok;
              return { variant: "Total", data: as_u64(page?.total) ?? 0 };
            } else
              return { variant: "Failed", data: words(value85) };
          })();
        } else
          return;
      }
      if (this.$sync_timer(), this.$draw(), equal(kind, "search"))
        this.$next_search();
    }
    $moderate(request, pending) {
      this.serial += 1;
      let number = this.serial;
      insert(this.pending, number, pending);
      {
        let answer = request.$ask(this.host, `mod:${number}`);
        if (answer != null)
          this.$moderated(number, answer);
      }
    }
    $moderated(number, answer) {
      let value87 = remove(this.pending, number);
      if (value87 == null)
        return;
      let pending = value87;
      {
        let why = refusal(answer);
        if (why != null) {
          let why89;
          if (is_empty(why.trim()))
            why89 = "Discord refused.";
          else
            why89 = why;
          toast_icon(why89, "shield");
          return;
        }
      }
      if (toast_icon(pending.done, "check"), pending.close) {
        if (is_some_and(this.view, (view) => same(view.person, pending.person)))
          this.$close(), clear_slot("aside");
        return;
      }
      {
        let value90, view;
        if ((value90 = this.view, value90 != null) && (view = value90, !0)) {
          {
            let value91, until;
            if ((value91 = pending.until, value91 != null) && (until = value91, !0))
              view.timeout = until;
          }
          {
            let value92, role, add;
            if ((value92 = pending.role, value92 != null) && (role = value92[0], !0) && (add = value92[1], !0))
              if (retain(view.given, (id) => !equal(id, role)), retain(view.taken, (id) => !equal(id, role)), add)
                view.given = append(view.given, role);
              else
                view.taken = append(view.taken, role);
          }
        }
      }
      this.$sync_timer(), this.$draw();
    }
    $confirm() {
      let value93 = take(this.dialog, (v) => this.dialog = void 0);
      if (value93 == null)
        return;
      let dialog = value93;
      clear_slot("dialog");
      let value94 = this.view;
      if (value94 == null)
        return;
      let view = value94, value95 = [clone(view.server), clone(view.person)], server = value95[0], person = value95[1], name = this.$who_name();
      {
        let value96 = dialog.ask;
        if (value96 === "Kick") {
          let request = kick(server, person).$reason(dialog.reason).$request();
          this.$moderate(request, Object.assign(new Pending, {
            person: clone(person),
            done: `Kicked ${name}`,
            close: !0,
            until: void 0,
            role: void 0
          }));
        } else if (value96 === "Ban") {
          let at = history_index(dialog.choice), request = ban(server, person).$delete_seconds(BAN_HISTORY[at]).$reason(dialog.reason).$request();
          this.$moderate(request, Object.assign(new Pending, {
            person: clone(person),
            done: `Banned ${name}`,
            close: !0,
            until: void 0,
            role: void 0
          }));
        } else if (value96 === "Timeout") {
          let seconds = TIMES[time_index(dialog.choice)];
          this.$timeout(seconds, dialog.reason);
        }
      }
    }
    $timeout(seconds, reason) {
      let value97 = this.view;
      if (value97 == null)
        return;
      let view = value97, value98 = [clone(view.server), clone(view.person)], server = value98[0], person = value98[1], name = this.$who_name(), request = timeout(server, person, div_ceil(seconds, 60)).$reason(reason).$request(), until = now_ms() + Number(seconds) * 1000;
      this.$moderate(request, Object.assign(new Pending, {
        person: clone(person),
        done: `Timed out ${name} for ${span(seconds)}`,
        close: !1,
        until,
        role: void 0
      }));
    }
    $end_timeout() {
      let value99 = this.view;
      if (value99 == null)
        return;
      let view = value99, value100 = [clone(view.server), clone(view.person)], server = value100[0], person = value100[1], name = this.$who_name(), request = end_timeout(server, person).$request();
      this.$moderate(request, Object.assign(new Pending, {
        person: clone(person),
        done: `Removed ${name}'s timeout`,
        close: !1,
        until: 0,
        role: void 0
      }));
    }
    $role(role2, add) {
      let value101 = this.view;
      if (value101 == null)
        return;
      let view = value101, value102 = [clone(view.server), clone(view.person)], server = value102[0], person = value102[1], name = this.$who_name(), words103;
      {
        let value104 = view.details;
        if (value104?.variant === "Done") {
          let details = value104.data;
          words103 = otherwise(map(find(iter(details.roles), (r) => same(r.id, role2)), (r) => clone(r.name)), () => "the role");
        } else
          words103 = "the role";
      }
      let request = role(server, person, role2, add).$request(), done105;
      if (add)
        done105 = `Gave ${name} ${words103}`;
      else
        done105 = `Took ${words103} from ${name}`;
      this.$moderate(request, Object.assign(new Pending, {
        person: clone(person),
        done: done105,
        close: !1,
        until: void 0,
        role: [role2, add]
      }));
    }
    $who_name() {
      let value106 = this.view;
      if (value106 != null) {
        let view = value106;
        return this.$who(view)[0];
      } else if (value106 == null)
        return "";
    }
    $timed_out(now) {
      try {
        let view = requireValue(this.view);
        {
          let until = view.timeout;
          if (until != null)
            return filter(until, (until108) => until108 > now);
        }
        {
          let value109 = view.member;
          if (value109?.variant === "Done") {
            let member = value109.data;
            return filter(member.timed_out_until, (until) => until > now);
          } else
            return;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $sync_timer() {
      let wants = this.host.boolean("timeout") && this.host.boolean("live_timeout") && this.$timed_out(now_ms()) != null;
      if (wants && !this.ticking)
        timers_every(1000, "tick"), this.ticking = !0;
      else if (!wants && this.ticking)
        timers_cancel("tick"), this.ticking = !1;
    }
    $close() {
      this.view = void 0, this.dialog = void 0, clear_slot("dialog"), this.$sync_timer();
    }
    $draw() {
      let value110 = this.view;
      if (value110 == null)
        return;
      let view = value110, tree111;
      {
        let value112 = view.panel;
        if (value112 === "Info")
          tree111 = this.$info(view);
        else if (value112 === "Permissions")
          tree111 = this.$permissions(view);
      }
      set_slot(ASIDE, tree111);
    }
    $who(view) {
      let value113 = ["", void 0], name = value113[0], avatar = value113[1];
      {
        let value114, member;
        if ((value114 = view.member, value114?.variant === "Done") && (member = value114.data, !0))
          name = clone(member.name), avatar = clone(member.avatar);
      }
      let value115 = ["", ""], username = value115[0], profile_name = value115[1];
      {
        let value116, profile;
        if ((value116 = view.profile, value116?.variant === "Done") && (profile = value116.data, !0))
          username = clone(profile.username), profile_name = clone(profile.name);
      }
      if (is_empty(name))
        name = (() => {
          if (is_empty(profile_name))
            return bare(view.person);
          else
            return profile_name;
        })();
      return [name, username, avatar];
    }
    $their_roles(view) {
      let ids117;
      {
        let value118 = view.member;
        if (value118?.variant === "Done") {
          let member = value118.data;
          ids117 = clone(member.role_ids);
        } else
          ids117 = [];
      }
      let names119;
      {
        let value120 = view.profile;
        if (value120?.variant === "Done") {
          let profile = value120.data;
          names119 = clone(profile.role_names);
        } else
          names119 = [];
      }
      if (!is_empty(view.given) || !is_empty(view.taken)) {
        if (is_empty(ids117)) {
          let value121, details;
          if ((value121 = view.details, value121?.variant === "Done") && (details = value121.data, !0))
            ids117 = collect(map(iter(held(details.roles, view.server, [], names119)), (role) => clone(role.id)));
        }
        retain(ids117, (id) => !iter(view.taken).any((taken) => same(taken, id)));
        for (let item122 of items(view.given)) {
          let role = item122;
          if (!iter(ids117).any((id) => same(id, role)))
            ids117 = append(ids117, clone(role));
        }
      }
      return [ids117, names119];
    }
    $held_roles(view, roles) {
      let value123 = this.$their_roles(view), ids = value123[0], names = value123[1];
      return held(roles, view.server, ids, names);
    }
    $can(view) {
      let value124 = view.details;
      if (value124?.variant !== "Done")
        return [new Can, void 0];
      let server = value124.data, held125 = this.$held_roles(view, server.roles), is_me = is_some_and(this.me, (me) => same(me, view.person)), their_top = map_or(first(held125), 0, (role) => role.position), my_top = this.$my_top(view, server), ranks = outranks(server, this.me, my_top, their_top, view.person), admin = iter(held125).any((role) => !equal(bitAnd(role.permissions, 2 ** ADMINISTRATOR), 0));
      return [abilities(server.my_bits, is_me, ranks, admin), my_top];
    }
    $my_top(view, server) {
      if (!view.my_roles_known)
        return;
      return top(server.roles, view.server, view.my_role_ids, view.my_role_names);
    }
    $info(view) {
      try {
        let now = now_ms(), format2 = this.host.string("date_format"), value126 = this.$who(view), name = value126[0], username = value126[1], avatar = value126[2], created_ms127;
        {
          let value128 = view.profile;
          if (value128?.variant === "Done" && (() => {
            let profile = value128.data;
            return !equal(profile.created_ms, 0);
          })())
            created_ms127 = value128.data.created_ms;
          else
            created_ms127 = created(view.person);
        }
        let value129 = this.$can(view), can = value129[0], my_top = value129[1], acting = this.host.boolean("actions"), rows = [row([title("Mod View")])], face = image(avatar ?? "", name);
        face.round = !0, face.width = 80, face.height = 80;
        let centre = (cells) => {
          let row2 = row(cells);
          return row2.center = !0, row2;
        };
        if (rows = append(rows, centre([face])), rows = append(rows, centre([title(name)])), !is_empty(username))
          rows = append(rows, centre([muted(plain(username))]));
        let buttons = [secondary("profile", "Profile")];
        if (acting && can.kick)
          buttons = append(buttons, danger("kick", "Kick"));
        if (acting && can.ban)
          buttons = append(buttons, danger("ban", "Ban"));
        rows = append(rows, centre(buttons)), rows = append(rows, centre([
          icon_button("copy_id", "id", "Copy ID"),
          icon_button("copy_mention", "copy", "Copy mention"),
          icon_button("refresh", "refresh", "Refresh")
        ]));
        let timed = this.$timed_out(now);
        {
          let value130, until;
          if (this.host.boolean("timeout") && (value130 = timed, value130 != null) && (until = value130, !0)) {
            let seconds = Math.trunc(saturating_sub(until, now) / 1000), words131;
            if (equal(seconds, 0))
              words131 = "Timed Out · ending";
            else
              words131 = `Timed Out · ${left(seconds)} left`;
            let cells = [toned(icon_text("clock", words131), "danger")];
            if (acting && can.timeout)
              cells = append(cells, at_end(secondary("end_timeout", "Remove")));
            rows = append(rows, row(cells));
          } else {
            let value132, why;
            if (this.host.boolean("timeout") && (value132 = view.member, value132?.variant === "Failed") && (why = value132.data, !0))
              rows = append(rows, row([tip(icon_muted("clock", "Their timeout couldn't be read"), why)]));
          }
        }
        if (acting && can.timeout && timed == null) {
          if (rows = append(rows, row([secondary("timeout", "Timeout")])), this.host.boolean("quick_timeouts")) {
            rows = append(rows, row([muted("Time out for")]));
            let cells = collect(map(iter(QUICK).enumerate(), (arg133) => {
              let at = arg133[0], words = arg133[1];
              return tip(small(secondary(`quick:${at}`, words)), `Time out for ${span(TIMES[at])} at once`);
            }));
            rows = append(rows, row([grid(3, cells)]));
          }
        }
        let days = integer(clamp(this.host.integer("new_account_days"), 0, 90)), signals = [];
        if (this.host.boolean("signals") && days > 0 && !equal(created_ms127, 0) && saturating_sub(now, created_ms127) < days * DAY_MS)
          signals = append(signals, line("calendar", "New account", muted(ago(saturating_sub(now, created_ms127))), "warning"));
        if (!is_empty(signals))
          rows = append(rows, row([caption("Signals")])), rows = extended(rows, signals);
        if (this.host.boolean("activity"))
          if (rows = append(rows, row([caption("Server activity")])), rows = append(rows, line("message", "Messages", count_cell(view.counts[0]), void 0)), view.counted)
            rows = append(rows, line("chain", "Links", count_cell(view.counts[1]), void 0)), rows = append(rows, line("image", "Media", tip(count_cell(media(view.counts[2], view.counts[3])), "Pictures and videos (a message with both counts twice)"), void 0));
          else
            rows = append(rows, line("chain", "Links", small(secondary("count", "Count")), void 0)), rows = append(rows, line("image", "Media", small(secondary("count", "Count")), void 0));
        let server134;
        {
          let value135 = view.details;
          if (value135?.variant === "Done")
            server134 = value135.data;
          else
            server134 = void 0;
        }
        let held137 = map(server134, (server136) => this.$held_roles(view, server136.roles)) ?? [], owner = is_some_and(server134, (server138) => is_some_and(server138.owner, (owner) => same(owner, view.person)));
        if (this.host.boolean("mod_permissions")) {
          rows = append(rows, row([caption("Mod permissions")]));
          {
            let value139 = server134;
            if (value139 == null) {
              let words140;
              {
                let value141 = view.details;
                if (value141?.variant === "Failed") {
                  let why = value141.data;
                  words140 = return_cell("Their permissions couldn't be read", why);
                } else
                  words140 = spinner("Reading the server's roles");
              }
              rows = append(rows, row([words140]));
            } else if (value139 != null) {
              let server142 = value139;
              {
                let all = granted(server142.roles, view.server, held137, owner), mods = collect(filter(iter(all), (granted143) => contains(MOD_PERMISSIONS, granted143.bit) && info(granted143.bit) != null));
                if (owner)
                  rows = append(rows, row([
                    tip(icon_text("crown", "Server Owner"), "They own the server, which gives every permission.")
                  ]));
                if (is_empty(mods))
                  rows = append(rows, row([muted("No Mod Permissions")]));
                else {
                  let chips = collect(iter(mods).filter_map((granted144) => {
                    try {
                      let value145 = requireValue(info(granted144.bit)), title = value145[1], text = value145[2], chip = tip(icon_text("shield", title), text);
                      return (() => {
                        if (contains(ELEVATED, granted144.bit))
                          return toned(chip, "danger");
                        else
                          return chip;
                      })();
                    } catch (error) {
                      return propagate(error);
                    }
                  }));
                  rows = append(rows, row(chips));
                }
                if (this.host.boolean("all_permissions"))
                  rows = append(rows, row([
                    icon_text("shield", "All Granted Permissions"),
                    at_end(icon_button("perms", "chevron-right", "Every permission they hold")),
                    at_end(muted(to_string(len(all))))
                  ]));
              }
            }
          }
        }
        if (this.host.boolean("roles")) {
          rows = append(rows, row([caption("Roles")]));
          let editing = acting && this.host.boolean("role_edits") && can.roles;
          {
            let value146 = server134;
            if (value146 != null) {
              let server147 = value146;
              for (let item148 of items(held137)) {
                let role = item148, chip = swatch(`#${format(role.colour ?? GREY, "06x")}`, role.name);
                if (editing && may_grant(role, server147, this.me, my_top))
                  rows = append(rows, row([
                    chip,
                    at_end(tip(icon_button(`rm:${role.id}`, "close", `Remove ${role.name}`), `Take ${role.name} from them`))
                  ]));
                else
                  rows = append(rows, row([chip]));
              }
              if (is_empty(held137)) {
                let waiting = (() => {
                  if (view.profile === "Waiting")
                    return !0;
                  else
                    return !1;
                })();
                rows = append(rows, row([
                  (() => {
                    if (waiting)
                      return spinner("Reading their roles");
                    else
                      return muted("No Roles");
                  })()
                ]));
              }
              if (editing)
                for (let item151 of items(filter(iter(server147.roles), (role) => !same(role.id, view.server) && !iter(held137).any((h150) => equal(h150.id, role.id)) && may_grant(role, server147, this.me, my_top)).take(60))) {
                  let role = item151;
                  rows = append(rows, row([with_icon(ghost(`add:${role.id}`, `Add ${role.name}`), "plus")]));
                }
            } else if (value146 == null) {
              let chips152;
              {
                let value153 = view.profile;
                if (value153?.variant === "Done") {
                  let profile = value153.data;
                  chips152 = collect(map(iter(profile.role_names), (name154) => swatch(`#${format(GREY, "06x")}`, name154)));
                } else
                  chips152 = [];
              }
              if (is_empty(chips152)) {
                let waiting = (() => {
                  if (view.details === "Waiting")
                    return !0;
                  else
                    return !1;
                })() && (() => {
                  if (view.profile === "Waiting")
                    return !0;
                  else
                    return !1;
                })();
                rows = append(rows, row([
                  (() => {
                    if (waiting)
                      return spinner("Reading their roles");
                    else
                      return muted("No Roles");
                  })()
                ]));
              } else
                rows = extended(rows, map(iter(chips152), (chip) => row([chip])));
            }
          }
        }
        if (this.host.boolean("account")) {
          if (rows = append(rows, row([caption("Account")])), !equal(created_ms127, 0))
            rows = append(rows, line("user", "Discord Join Date", muted(date(created_ms127, this.offset_minutes, format2)), void 0));
          let joined157;
          {
            let value158 = view.profile;
            if (value158?.variant === "Done") {
              let profile = value158.data;
              {
                let value159 = profile.joined_ms;
                if (value159 != null)
                  joined157 = muted(date(value159, this.offset_minutes, format2));
                else if (value159 == null)
                  joined157 = muted("Unknown");
              }
            } else if (value158?.variant === "Failed") {
              let why = value158.data;
              joined157 = tip(muted("Unknown"), why);
            } else if (value158 === "Waiting")
              joined157 = spinner("");
          }
          rows = append(rows, line("users", "Server Join Date", joined157, void 0));
        }
        return tree(rows);
      } catch (error) {
        return propagate(error);
      }
    }
    $permissions(view) {
      let name = this.$who(view)[0], rows = [row([title("All Granted Permissions")])];
      rows = append(rows, row([
        icon_button("back", "chevron-left", "Back"),
        muted(`Mod View · ${plain(name)}`)
      ]));
      let value161 = view.details;
      if (value161?.variant !== "Done")
        return rows = append(rows, row([muted("The server's roles haven't been read.")])), tree(rows);
      let server = value161.data, held162 = this.$held_roles(view, server.roles), owner = is_some_and(server.owner, (owner) => same(owner, view.person)), all = granted(server.roles, view.server, held162, owner);
      if (is_empty(all))
        rows = append(rows, row([empty_state("shield", "No permissions", "They hold none in this server.")]));
      {
        let value163, room, access;
        if ((value163 = [view.access_room, view.access], value163[0] != null && value163[1] != null) && (room = value163[0], !0) && (access = value163[1], !0)) {
          let heading164;
          if (is_empty(room.name))
            heading164 = "In this channel";
          else
            heading164 = `In #${room.name}`;
          rows = append(rows, row([caption(heading164)]));
          {
            let value165 = access;
            if (value165?.variant === "Done" && (() => owner)())
              rows = append(rows, row([muted("They own the server: no overwrite applies to them.")]));
            else if (value165?.variant === "Done") {
              let overwrites = value165.data;
              {
                let ids = this.$their_roles(view)[0], ids167;
                if (is_empty(ids))
                  ids167 = collect(map(iter(held162), (role) => clone(role.id)));
                else
                  ids167 = ids;
                let base = base_bits(server.roles, view.server, held162), now = effective(base, view.server, ids167, view.person, overwrites), changes168;
                if (equal(now, MAX))
                  changes168 = [];
                else
                  changes168 = channel_changes(base, now);
                if (is_empty(changes168))
                  rows = append(rows, row([muted("Its overwrites change nothing for them.")]));
                for (let item169 of items(changes168)) {
                  let bit = item169[0], allowed = item169[1], value170 = info(bit);
                  if (value170 == null)
                    continue;
                  let title = value170[1], text = value170[2], end171;
                  if (allowed)
                    end171 = toned(muted("Allowed here"), "success");
                  else
                    end171 = toned(muted("Denied here"), "danger");
                  rows = append(rows, row([
                    tip(icon_text((() => {
                      if (allowed)
                        return "check";
                      else
                        return "ban";
                    })(), title), text),
                    at_end(end171)
                  ]));
                }
              }
            } else if (value165?.variant === "Failed") {
              let why = value165.data;
              rows = append(rows, row([return_cell("This channel's overwrites couldn't be read", why)]));
            } else if (value165 === "Waiting")
              rows = append(rows, row([spinner("Reading this channel's overwrites")]));
          }
          rows = append(rows, row([caption("In the server")]));
        }
      }
      for (let item172 of items(all)) {
        let granted173 = item172, value174 = info(granted173.bit);
        if (value174 == null)
          continue;
        let group = value174[0], title = value174[1], text = value174[2], marks = group;
        if (contains(ELEVATED, granted173.bit))
          marks += " · Elevated";
        if (contains(MOD_PERMISSIONS, granted173.bit))
          marks += " · Moderator";
        let who = clone(granted173.roles);
        if (granted173.owner)
          insert(who, 0, "Server Owner");
        let sub = `${marks}
${text}
${who.join(", ")}`, count = `${len(who)} Role${(() => {
          if (equal(len(who), 1))
            return "";
          else
            return "s";
        })()}`;
        rows = append(rows, row([list_row("", title, sub, !1, [muted(count)])]));
      }
      return tree(rows);
    }
    $open_dialog(ask) {
      let name = this.$who_name(), value175 = prompt(ask, name), title2 = value175[0], text = value175[1], heading = value175[2], confirm = value175[3], choices176;
      {
        let value177 = ask;
        if (value177 === "Timeout")
          choices176 = collect(map(iter(TIMES), (seconds) => span(seconds)));
        else if (value177 === "Ban")
          choices176 = collect(map(iter(BAN_HISTORY), (seconds) => history(seconds)));
        else if (value177 === "Kick")
          choices176 = [];
      }
      let choice = clone(first(choices176)) ?? "", rows = [row([title(title2)]), row([muted(text)])];
      if (!is_empty(choices176)) {
        rows = append(rows, row([caption(heading)]));
        let options = collect(map(iter(choices176), as_str));
        rows = append(rows, row([dropdown("choice", heading, options, choice)]));
      }
      rows = append(rows, row([input("reason", "Reason (optional)", "")])), rows = append(rows, dialog_buttons(["cancel", "Cancel"], ["confirm", confirm], "danger"));
      let person = map(this.view, (view) => clone(view.person)) ?? "";
      this.dialog = Object.assign(new Dialog, { ask, reason: "", choice }), dialog_about(person, tree(rows));
    }
    $page() {
      let rows = [
        row([
          muted("Moderation, in one panel beside the channel: it acts on a member as their menu does. Kick, Ban and Time out ask first, as Yapfast's own menu does, and the one-click times and role changes act at once, so each is the account's own action, in the server's audit log. It reads what Yapfast already knows, their profile from Discord and, with Server activity on, one search of messages when it opens (three more when you press Count).")
        ])
      ];
      rows = extended(rows, sections(SECTIONS)), rows = append(rows, row([caption("Servers")])), rows = extended(rows, this.picker.$rows("Where the Open in Mod View row shows. A server counts for all its channels.")), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$check_row(), this.$sync_timer(), this.$draw();
      for (let item178 of items(answers.replies)) {
        let tag = item178[0], answer = item178[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value179;
        if (value179 = event, value179?.kind === "room_selected") {
          let room = event.room ?? "";
          this.room = and_then(event.payload, (view) => {
            let value180 = [view.dm, view.server];
            if (value180[0] === !1 && value180[1] != null) {
              let server = value180[1];
              return Object.assign(new Room, { id: view.id, server, name: view.name });
            } else
              return;
          });
          {
            let value181, view;
            if ((value181 = this.view, value181 != null) && (view = value181, !0) && !is_some_and(room_parts(room), (arg182) => {
              let server = arg182[0];
              return same(server, view.server);
            }))
              this.$close(), clear_slot(ASIDE);
          }
          this.$check_row();
        }
      }
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "tick")) {
        if (this.$sync_timer(), this.view != null)
          this.$draw();
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value183 = input;
        if (value183?.kind === "widget" && (() => {
          let { slot, id, subject } = value183;
          return equal(slot, "menu.user") && equal(id, "open");
        })()) {
          let { slot, id, subject } = value183;
          this.$open(subject);
        } else if (value183?.kind === "widget" && (() => {
          let { slot, id, value } = value183;
          return equal(slot, "dialog");
        })()) {
          let { slot, id, value } = value183;
          {
            let value184 = as_str(id);
            if (value184 === "reason") {
              let value185, dialog;
              if ((value185 = this.dialog, value185 != null) && (dialog = value185, !0))
                dialog.reason = value;
            } else if (value184 === "choice") {
              let value186, dialog;
              if ((value186 = this.dialog, value186 != null) && (dialog = value186, !0))
                dialog.choice = value;
            } else if (value184 === "confirm")
              this.$confirm();
            else if (value184 === "cancel")
              this.dialog = void 0, clear_slot("dialog");
          }
        } else if (value183?.kind === "widget" && (() => {
          let { slot, id } = value183;
          return equal(slot, ASIDE);
        })()) {
          let { slot, id } = value183;
          {
            let value187 = this.view;
            if (value187 == null)
              return;
            let view = value187, value188 = [clone(view.person), clone(view.server)], person = value188[0], server = value188[1];
            {
              let value189 = as_str(id);
              if (value189 === "profile")
                open_profile(person, server);
              else if (value189 === "copy_id")
                post("clipboard.write", { text: bare(person) }), toast_icon("Copied their ID", "check");
              else if (value189 === "copy_mention")
                post("clipboard.write", {
                  text: otherwise(user_mention(person), () => `<@${bare(person)}>`)
                }), toast_icon("Copied their mention", "check");
              else if (value189 === "refresh")
                this.$refresh();
              else if (value189 === "kick")
                this.$open_dialog("Kick");
              else if (value189 === "ban")
                this.$open_dialog("Ban");
              else if (value189 === "timeout")
                this.$open_dialog("Timeout");
              else if (value189 === "end_timeout")
                this.$end_timeout();
              else if (value189 === "count") {
                {
                  let value190, view191;
                  if ((value190 = this.view, value190 != null) && (view191 = value190, !0) && !view191.counted)
                    view191.counted = !0, view191.queue = collect(range(1, len(SEARCHES)).rev());
                }
                this.$draw(), this.$next_search();
              } else if (value189 === "perms") {
                let room = clone(this.room), channel = this.host.boolean("channel_access"), ask = void 0;
                {
                  let view193 = this.view;
                  if (view193 != null) {
                    view193.panel = "Permissions";
                    {
                      let value194, room195;
                      if (channel && (value194 = room, value194 != null) && (room195 = value194, !0))
                        ask = [clone(room195.id), view193.serial], view193.access = "Waiting", view193.access_room = room195;
                      else
                        view193.access = void 0, view193.access_room = void 0;
                    }
                  }
                }
                this.$draw();
                {
                  let value196, room197, serial;
                  if ((value196 = ask, value196 != null) && (room197 = value196[0], !0) && (serial = value196[1], !0)) {
                    let tag = `access:${serial}`;
                    {
                      let answer = overwrites(room197).$ask(this.host, tag);
                      if (answer != null)
                        this.$reply(tag, answer);
                    }
                  }
                }
              } else if (value189 === "back") {
                {
                  let view200 = this.view;
                  if (view200 != null)
                    view200.panel = "Info";
                }
                this.$draw();
              } else {
                let other = value189, value201, index;
                if ((value201 = filter(and_then(strip_prefix(other, "quick:"), (index) => ok(parse(index))), (index) => index < len(TIMES)), value201 != null) && (index = value201, !0))
                  this.$timeout(TIMES[index], "");
                else {
                  let role = strip_prefix(other, "rm:");
                  if (role != null)
                    this.$role(role, !1);
                  else {
                    let role = strip_prefix(other, "add:");
                    if (role != null)
                      this.$role(role, !0);
                  }
                }
              }
            }
          }
        } else if (value183?.kind === "widget" && (() => {
          let { slot, id, value } = value183;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id, value } = value183;
          if (equal(id, "#opened"))
            this.picker.$refresh(this.host), this.$page();
          else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
            this.$page(), this.$check_row();
        } else if (value183?.kind === "dismissed" && (() => {
          let slot = value183.slot;
          return equal(slot, ASIDE);
        })()) {
          let slot = value183.slot;
          this.$close();
        } else if (value183?.kind === "dismissed" && (() => {
          let slot = value183.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value183.slot;
          this.dialog = void 0;
        }
      }
    }
  }
  var plugin = new ModViewLite;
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
