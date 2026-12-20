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

  // packages/in-role/main.js
  var exports_main = {};
  __export(exports_main, {
    FRESH_MS: () => FRESH_MS,
    HELD: () => HELD,
    InRole: () => InRole,
    MOST_OPTIONS: () => MOST_OPTIONS,
    Member: () => Member,
    PAGE: () => PAGE,
    View: () => View,
    Want: () => Want,
    find_role: () => find_role,
    labels: () => labels,
    mentioned_roles: () => mentioned_roles
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/in-role/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.in-role",
    name: "In Role",
    version: "1.0.1",
    description: "See who has a role: right-click a role on a profile, a server's icon or a message that mentions roles, or type /inrole. Pick any of the server's roles from a list, search the people, and copy their names, mentions or IDs or mention them in your message. It lists who the open member list holds, which in a large server is the part Discord has sent. A port of Equicord's InRole and ClickableRoles and BetterDiscord's RoleMembers.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/in-role",
    source: "https://github.com/yapfast/plugins/tree/main/packages/in-role",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["menu", "command"] },
    permissions: { capabilities: ["servers.read", "people.read", "messages.read", "clipboard.write"] },
    menus: [
      { target: "role", icon: "users", label: "View members in role", action: "members" },
      { target: "server", icon: "users", label: "Role members", action: "server" },
      { target: "message", icon: "users", label: "View members in role", action: "message" }
    ],
    commands: [
      {
        name: "inrole",
        description: "Know who is in a role",
        options: [{ name: "role", type: "string", description: "The role: its name, @mention or ID, or leave it out to pick from a list" }]
      }
    ],
    settings: [
      { key: "counts", type: "bool", label: "Show Member Counts", description: "Shows how many members have each role in the role list. Counted from the open member list.", default: !1 },
      {
        key: "sort",
        type: "select",
        label: "List members",
        default: "list",
        options: [{ value: "list", label: "As the member list orders them" }, { value: "name", label: "By name" }]
      },
      { key: "bots", type: "bool", label: "Include bots", default: !0 },
      { key: "offline", type: "bool", label: "Include people who are offline", default: !0 }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0, strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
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
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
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
  var room_parts = discord_room_parts, person_id = discord_person_id;
  function user_mention(who) {
    let id = person_id(who);
    if (discord_is_snowflake(id))
      return "<@" + id + ">";
    if (/^@.+:/.test(id))
      return id;
  }
  function role_target(target) {
    return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [void 0, target];
  }

  // packages/in-role/roles.js
  function bare(id) {
    return discord_id(id) ?? id;
  }
  function roles_of(details) {
    let roles = collect(filter(iter(as_array(details?.roles)).filter_map((role) => ok(clone(role))), (role) => !is_empty(role.id)));
    return sort_by(roles, (a, b) => cmp(b.position, a.position)), roles;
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
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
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
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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

  // packages/in-role/main.js
  var FRESH_MS = 60000, PAGE = 20, HELD = "Only people in the member list Yapfast holds are listed. In a large server Discord sends it a part at a time, so people it hasn't sent, often those offline, are missing; friends always show.", MOST_OPTIONS = 64;
  function mentioned_roles(body) {
    let found = [], rest = body;
    {
      let value1, at;
      while ((value1 = find(rest, "<@&"), value1 != null) && (at = value1, !0)) {
        rest = rest.slice(at + 3, void 0);
        let value2 = find(rest, ">");
        if (value2 == null)
          break;
        let end = value2, id = rest.slice(0, end);
        if (!is_empty(id) && bytes(id).all((b) => is_ascii_digit(b)) && !iter(found).any((f) => equal(f, id)))
          found = append(found, id);
        rest = rest.slice(end, void 0);
      }
    }
    return found;
  }
  function find_role(roles, typed) {
    let typed3 = typed.trim(), typed4 = and_then(strip_prefix(typed3, "<@&"), (t) => strip_suffix(t, ">")) ?? typed3, typed5 = (strip_prefix(typed4, "@") ?? typed4).trim();
    if (is_empty(typed5))
      return;
    let lower = typed5.toLowerCase();
    return otherwise(otherwise(otherwise(find(iter(roles), (role) => equal(role.id, typed5)), () => find(iter(roles), (role) => equal(role.name.toLowerCase(), lower))), () => find(iter(roles), (role) => starts_with(role.name.toLowerCase(), lower))), () => find(iter(roles), (role) => contains(role.name.toLowerCase(), lower)));
  }
  function labels(roles) {
    let seen = Object.create(null);
    return collect(map(iter(roles), (arg6) => {
      let role = arg6[0], count = arg6[1], base = clip(role.name, 48), times = entry(seen, clone(base)).$or_insert(0);
      times += 1;
      let label7;
      if (times > 1)
        label7 = `${base} (${times})`;
      else
        label7 = base;
      {
        let count9 = count;
        if (count9 != null)
          label7 += ` · ${count9}`;
      }
      return label7;
    }));
  }

  class Member {
    id = "";
    name = "";
    bot = !1;
    offline = !1;
    roles = [];
    avatar = "";
    static of(value) {
      try {
        let id = requireValue(as_str(value?.id) ?? as_str(value?.person));
        return Object.assign(new Member, {
          id: bare(id),
          name: as_str(value?.name) ?? id,
          bot: as_bool(value?.bot) ?? !1,
          offline: is_some_and(as_str(value?.presence), (presence) => equal(presence, "offline")),
          roles: collect(map(iter(as_array(value?.roles)).filter_map(as_str), (id10) => bare(id10))),
          avatar: filter(as_str(value?.avatar), (avatar) => starts_with(avatar, "https://")) ?? ""
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $has(role, server) {
      return equal(role, server) || iter(this.roles).any((id) => equal(id, role));
    }
  }

  class Want {
    server = "";
    role = void 0;
    typed = void 0;
    mentioned = [];
  }

  class View {
    server = "";
    role = "";
    search = "";
    find_role = "";
    page = 0;
    mentioned = [];
    note = "";
    labels = [];
  }

  class InRole {
    host = new Host;
    roles = Object.create(null);
    want = void 0;
    view = void 0;
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $selected() {
      let value12 = this.host.ask("rooms.selected", {}, "selected");
      if (value12 != null && has(value12, "ok")) {
        let room = value12.ok;
        return [
          map(as_str(room?.id), to_owned),
          map(filter(as_str(room?.server), (server) => !is_empty(server)), (server) => bare(server))
        ];
      } else
        return [void 0, void 0];
    }
    $fresh(server) {
      let now = now_ms();
      return map(filter(get(this.roles, server), (arg14) => {
        let at = arg14[0];
        return equal(now, 0) || saturating_sub(now, at) < FRESH_MS;
      }), (arg13) => {
        let roles = arg13[1];
        return clone(roles);
      });
    }
    $request(want) {
      let server = clone(want.server);
      if (this.$fresh(server) != null) {
        this.$open(want);
        return;
      }
      this.want = want, this.$ask("servers.details", { server }, `details:${server}`);
    }
    $reply(tag, answer) {
      let value15 = strip_prefix(tag, "details:");
      if (value15 == null)
        return;
      let server = value15, roles16;
      {
        let value17 = answer;
        if (has(value17, "ok")) {
          let details = value17.ok;
          roles16 = roles_of(details);
        } else
          roles16 = [];
      }
      if (insert(this.roles, server, [now_ms(), roles16]), is_some_and(this.want, (want) => equal(want.server, server))) {
        let want = take(this.want, (v) => this.want = void 0) ?? "";
        this.$open(want);
      }
    }
    $open(want) {
      let roles = this.$fresh(want.server) ?? "", note = "", role18;
      {
        let value19 = [want.role, want.typed];
        if (value19[0] != null && (() => {
          let id = value19[0];
          return equal(id, want.server) || iter(roles).any((role) => equal(role.id, id));
        })()) {
          let id = value19[0];
          role18 = clone(id);
        } else if (value19[0] != null)
          note = "That role isn't in the open server; pick one of its roles below.", role18 = otherwise(map(first(roles), (role) => clone(role.id)), () => clone(want.server));
        else if (value19[0] == null && value19[1] != null) {
          let typed = value19[1];
          {
            let value20 = find_role(roles, typed);
            if (value20 != null)
              role18 = clone(value20.id);
            else if (value20 == null && (() => contains(["everyone", "@everyone"], typed.trim()))())
              role18 = clone(want.server);
            else if (value20 == null)
              note = `No role is called “${clip(typed.trim(), 40)}” here; pick one below.`, role18 = otherwise(map(first(roles), (role) => clone(role.id)), () => clone(want.server));
          }
        } else if (value19[0] == null && value19[1] == null)
          role18 = otherwise(map(first(roles), (role) => clone(role.id)), () => clone(want.server));
      }
      this.view = Object.assign(new View, {
        server: want.server,
        role: role18,
        mentioned: want.mentioned,
        note
      }), this.$draw();
    }
    $members(server) {
      let open = this.$selected()[1];
      if (!equal(open, server))
        return error("Open one of this server's channels: the member list Yapfast holds is the open conversation's.");
      {
        let value22 = this.host.ask("people.members", {}, "members");
        if (value22 != null && has(value22, "ok") && Array.isArray(value22.ok)) {
          let members = value22.ok;
          return collect(iter(members).filter_map(Member.of));
        } else
          return error("The member list isn't open: open the server's member list and try again.");
      }
    }
    $listed(view, members) {
      let bots = this.host.boolean("bots"), offline = this.host.boolean("offline"), search = view.search.trim().toLowerCase(), listed = collect(clone(filter(filter(filter(filter(iter(members), (member) => member.$has(view.role, view.server)), (member) => bots || !member.bot), (member) => offline || !member.offline), (member) => is_empty(search) || contains(member.name.toLowerCase(), search) || equal(member.id, search))));
      if (equal(this.host.string("sort"), "name"))
        sort_by_key(listed, (member) => member.name.toLowerCase());
      return listed;
    }
    $draw() {
      let value23 = clone(this.view);
      if (value23 == null)
        return;
      let view = value23, roles = this.$fresh(view.server) ?? "", role24;
      if (equal(view.role, view.server))
        role24 = Role.everyone(view.server);
      else
        role24 = otherwise(clone(find(iter(roles), (role) => equal(role.id, view.role))), () => Object.assign(new Role, { id: clone(view.role), name: "Unknown role" }));
      let members = this.$members(view.server), counts = this.host.boolean("counts"), server = clone(view.server), count_of = (role25) => map(ok(members), (members26) => filter(iter(members26), (member) => member.$has(role25.id, server)).count()), choices = [];
      for (let item27 of items(view.mentioned)) {
        let id = item27;
        {
          let value28, role30;
          if ((value28 = find(iter(roles), (role29) => equal(role29.id, id)), value28 != null) && (role30 = value28, !0))
            choices = append(choices, clone(role30));
        }
      }
      for (let item31 of items(roles)) {
        let role32 = item31;
        if (!iter(choices).any((chosen) => equal(chosen.id, role32.id)))
          choices = append(choices, clone(role32));
      }
      choices = append(choices, Role.everyone(view.server));
      let finding = view.find_role.trim().toLowerCase();
      if (!is_empty(finding))
        retain(choices, (choice) => contains(choice.name.toLowerCase(), finding) || equal(choice.id, role24.id));
      if (len(choices) > MOST_OPTIONS) {
        let kept = collect(clone(iter(choices).take(MOST_OPTIONS - 1)));
        if (!iter(kept).any((choice) => equal(choice.id, role24.id)))
          kept = append(kept, clone(role24));
        else
          kept = extended(kept, clone(get(choices, MOST_OPTIONS - 1)));
        choices = kept;
      }
      let with_counts = collect(map(iter(choices), (choice) => [
        clone(choice),
        (() => {
          if (counts)
            return count_of(choice);
          else
            return;
        })()
      ])), shown = labels(with_counts);
      view.labels = collect(zip(clone(iter(shown)), map(iter(choices), (choice) => clone(choice.id))));
      let chosen = map(find(iter(view.labels), (arg34) => {
        let id = arg34[1];
        return equal(id, role24.id);
      }), (arg33) => {
        let label = arg33[0];
        return clone(label);
      }) ?? "", rows = [], listed_count = ok(map(members, (members35) => len(this.$listed(view, members35)))), title2 = `Members of role @${role24.name}`;
      {
        let count = listed_count;
        if (count != null)
          title2 += ` (${count})`;
      }
      if (rows = append(rows, row([tip(title(title2), HELD)])), !is_empty(view.note))
        rows = append(rows, row([muted(view.note)]));
      let labels_ref = collect(map(iter(shown), as_str));
      if (rows = append(rows, row([setting("Role", "", dropdown("pick", "", labels_ref, chosen))])), len(roles) + 1 > MOST_OPTIONS || !is_empty(view.find_role))
        rows = append(rows, row([input("find-role", "Find a role", view.find_role)]));
      {
        let value37 = members;
        if (failed(value37)) {
          let why = value37.failure;
          rows = append(rows, row([muted(why)]));
        } else if (!failed(value37)) {
          let members38 = value37;
          {
            let listed = this.$listed(view, members38), pages = Math.max(div_ceil(len(listed), PAGE), 1);
            if (view.page = Math.min(view.page, pages - 1), rows = append(rows, row([input("search", "Find a member", view.search)])), is_empty(listed))
              rows = append(rows, row([
                empty_state("users", "Looks like no online cached members with that role were found", `Try scrolling down on your member list to cache more users! ${HELD}`)
              ]));
            else {
              for (let item39 of items(iter(listed).skip(view.page * PAGE).take(PAGE))) {
                let member = item39, person = list_choice(`open.${member.id}`, member.avatar, member.name, "", !0, !1);
                person.tooltip = "Open their profile", person.width = 24, rows = append(rows, row([person]));
              }
              if (pages > 1)
                rows = append(rows, row([
                  muted(`Page ${view.page + 1} of ${pages}`),
                  at_end(enabled(small(secondary("prev", "Previous")), view.page > 0)),
                  at_end(enabled(small(secondary("next", "Next")), view.page + 1 < pages))
                ]));
            }
            if (!is_empty(listed))
              rows = append(rows, end_buttons([
                small(ghost("copy-names", "Copy names")),
                small(ghost("copy-mentions", "Copy mentions")),
                small(ghost("copy-ids", "Copy IDs"))
              ])), rows = append(rows, end_buttons([primary("insert", "Mention them")]));
          }
        }
      }
      this.view = view, dialog(tree(rows));
    }
    $action(id, value) {
      let value40 = clone(this.view);
      if (value40 == null)
        return;
      let view = value40;
      {
        let value41 = id;
        if (value41 === "pick") {
          let value42, role;
          if ((value42 = find(iter(view.labels), (arg43) => {
            let label = arg43[0];
            return equal(label, value);
          }), value42 != null) && (role = value42[1], !0))
            view.role = clone(role), view.page = 0, view.note = clear(view.note);
        } else if (value41 === "find-role")
          view.find_role = value;
        else if ((() => starts_with(id, "open."))()) {
          let person = id.slice(len("open."), void 0);
          {
            let value44, reason;
            if ((value44 = open_profile(person, view.server), has(value44, "denied")) && (reason = value44.error?.message ?? value44.denied?.reason, !0))
              toast(`Couldn't open the profile: ${reason}`);
          }
          return;
        } else if (value41 === "search")
          view.search = value, view.page = 0;
        else if (value41 === "prev")
          view.page = saturating_sub(view.page, 1);
        else if (value41 === "next")
          view.page += 1;
        else if (value41 === "copy-names" || value41 === "copy-mentions" || value41 === "copy-ids" || value41 === "insert") {
          let value45 = this.$members(view.server);
          if (failed(value45))
            return;
          let members = value45, listed = this.$listed(view, members), text46;
          {
            let value47 = id;
            if (value47 === "copy-names")
              text46 = collect(map(iter(listed), (member) => as_str(member.name))).join(", ");
            else if (value47 === "copy-ids")
              text46 = collect(map(iter(listed), (member) => as_str(member.id))).join(`
`);
            else
              text46 = collect(map(iter(listed), (member) => otherwise(user_mention(member.id), () => `<@${member.id}>`))).join(" ");
          }
          if (is_empty(text46))
            return;
          if (equal(id, "insert")) {
            let room = this.$selected()[0];
            {
              let room50 = room;
              if (room50 != null)
                post("composer.insert", { room: room50, text: `${text46} ` });
            }
          } else
            post("clipboard.write", { text: text46 }), toast(`Copied ${len(listed)} ${(() => {
              if (equal(len(listed), 1))
                return "person";
              else
                return "people";
            })()}`);
          return;
        } else
          return;
      }
      this.view = view, this.$draw();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item51 of items(answers.replies)) {
        let tag = item51[0], answer = item51[1];
        this.$reply(tag, answer);
      }
      if (touched && this.view != null)
        this.$draw();
    }
    $command(_ctx, command) {
      let room = clone(command.room) ?? "", server52;
      {
        let value53 = room_parts(room);
        if (value53 != null && (() => {
          let server = value53[0];
          return !equal(server, "@me");
        })())
          server52 = value53[0];
        else {
          let value54 = this.$selected();
          if (value54[1] != null && (() => {
            let server = value54[1];
            return command.room == null;
          })())
            server52 = value54[1];
          else
            return { notice: { text: "Make sure that you are in a server." } };
        }
      }
      let typed = filter(map(command.options.role, to_owned), (typed) => !is_empty(typed.trim()));
      return this.$request(Object.assign(new Want, { server: server52, typed })), "none";
    }
    $input(_ctx, input) {
      let value55 = input;
      if (value55?.kind === "menu") {
        let { action, target } = value55;
        {
          let value56 = as_str(action);
          if (value56 === "members") {
            let value57 = role_target(target), named = value57[0], role = value57[1], server58;
            {
              let value59 = named;
              if (value59 != null)
                server58 = bare(value59);
              else if (value59 == null)
                server58 = this.$selected()[1];
            }
            {
              let value60 = server58;
              if (value60 != null) {
                let server61 = value60;
                this.$request(Object.assign(new Want, { server: server61, role: bare(role) }));
              } else if (value60 == null)
                toast("Open one of the role's server's channels first");
            }
          } else if (value56 === "server")
            this.$request(Object.assign(new Want, { server: bare(target) }));
          else if (value56 === "message") {
            let value62 = this.$selected(), room = value62[0], server = value62[1], value63 = [room, server];
            if (!(value63[0] != null && value63[1] != null)) {
              toast("That message isn't in a server");
              return;
            }
            let room64 = value63[0], server65 = value63[1], body66;
            {
              let value67 = this.host.ask("messages.get", { room: room64, message: target }, "message");
              if (value67 != null && has(value67, "ok")) {
                let message = value67.ok;
                body66 = filter(as_str(message?.body_raw), (raw) => !is_empty(raw)) ?? as_str(message?.body) ?? "";
              } else
                body66 = "";
            }
            let mentioned = mentioned_roles(body66);
            if (is_empty(mentioned)) {
              toast("That message mentions no role");
              return;
            }
            this.$request(Object.assign(new Want, {
              server: server65,
              role: clone(first(mentioned)),
              mentioned
            }));
          }
        }
      } else if (value55?.kind === "widget" && (() => {
        let { slot, id, value } = value55;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value55;
        this.$action(id, value);
      } else if (value55?.kind === "dismissed" && (() => {
        let slot = value55.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value55.slot;
        this.view = void 0;
      }
    }
  }
  var plugin = new InRole;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    command(command) {
      return plugin.$command({}, command);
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
