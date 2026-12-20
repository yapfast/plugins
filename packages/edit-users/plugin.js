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

  // packages/edit-users/main.js
  var exports_main = {};
  __export(exports_main, {
    Edit: () => Edit,
    EditUsers: () => EditUsers,
    PLACES: () => PLACES,
    chosen_places: () => chosen_places,
    summary: () => summary,
    tabs: () => tabs
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/edit-users/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.edit-users",
    name: "Edit Users",
    version: "1.0.1",
    description: "Change how anyone looks to you alone: their name, name colour, avatar, banner and pronouns. Edit someone from their menu, or pick them on the plugin's page. Nobody else sees it. Yapfast's own friend nickname (person menu) covers friends in the DM and friends lists only; this changes anyone, wherever they are drawn. A port of BetterDiscord's EditUsers and Equicord's CustomUserColors.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/edit-users",
    source: "https://github.com/yapfast/plugins/tree/main/packages/edit-users",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["identity", "menu"] },
    permissions: { capabilities: ["people.read", "storage"] },
    menus: [{ target: "user", icon: "pencil", label: "Local user settings", action: "edit" }],
    settings: [
      { key: "servers", type: "bool", label: "Color in servers", description: "If names, colors and pictures should be changed within servers. Off, only in DMs and on their profile.", default: !0 },
      { key: "dms", type: "bool", label: "Color in direct messages", description: "If names, colors and pictures should be changed in DMs and group DMs. Off, only in servers.", default: !0 },
      { key: "in_messages", type: "bool", label: "Messages", description: "Change users in the author line of messages.", default: !0 },
      { key: "in_mentions", type: "bool", label: "Mentions", description: "Change users when they are mentioned in a message.", default: !0 },
      { key: "in_members", type: "bool", label: "Member list", description: "Change users in the member list.", default: !0 },
      { key: "in_voice", type: "bool", label: "Voice list", description: "Change users among the people in a call.", default: !0 },
      { key: "in_typing", type: "bool", label: "Typing strip", description: "Change users in who is typing.", default: !0 },
      { key: "in_profile", type: "bool", label: "Profile", description: "Change users on the profile card and the full profile.", default: !0 },
      {
        key: "people",
        type: "list",
        label: "People (old)",
        description: "Moved to Changed Users on the plugin's page.",
        max_rows: 256,
        when: { show: [{ setting: "servers", is: !0 }, { setting: "servers", is: !1 }] },
        fields: [
          { key: "id", type: "string", label: "User ID", pattern: "[0-9]{15,21}", pattern_message: "A Discord user ID: 15 to 21 digits." },
          { key: "name", type: "string", label: "Name", max_length: 64 },
          { key: "colour", type: "string", label: "Name colour", placeholder: "#ff8800", pattern: "#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})", pattern_message: "A colour such as #ff8800." },
          { key: "avatar", type: "string", label: "Avatar picture address", max_length: 2048, pattern: "https://.+", pattern_message: "An https:// address." },
          { key: "banner", type: "string", label: "Banner picture address", max_length: 2048, pattern: "https://.+", pattern_message: "An https:// address." },
          { key: "pronouns", type: "string", label: "Pronouns", max_length: 64 }
        ]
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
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
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var is_object = object;
  var json_Map_new = () => Object.create(null);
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var and = (x, y) => x == null ? void 0 : y;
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
  function field(row, key) {
    return String(row[key] ?? "");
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

  // kit/index.js
  function refresh_identity(person) {
    post("identity.refresh", { person });
  }

  // kit/people.js
  var EXCEPT = "Everyone except these", ONLY = "Only these", OPTIONS = 64, SEEN = 500;

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      if (is_empty(this.username))
        delete result.username;
      return result;
    }
    id = "";
    name = "";
    avatar = "";
    username = "";
  }

  class People {
    allow = !1;
    people = [];
    $listed(person) {
      return iter(this.people).any((listed) => equal(listed.id, person));
    }
    $covers(person) {
      return equal(this.$listed(person), this.allow);
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    list = "";
    add = "";
    search = "";
    empty_except = "";
    empty_only = "";
    nobody = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Who it counts",
        except: EXCEPT,
        only: ONLY,
        list: "People",
        add: "Add a person",
        search: "Search for a person",
        empty_except: "Nobody yet, so it counts everyone.",
        empty_only: "Nobody yet. It counts nobody until you add someone.",
        nobody: "Your friends, the people in the open conversation and the people who write while it runs show up here."
      });
    }
  }

  class Candidate {
    person = new Person;
    source = "Me";
    label = "";
  }

  class Picker {
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    default_allow = !1;
    people = new People;
    known = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    static default_() {
      return Picker.named("people");
    }
    static named(name) {
      return Object.assign(new Picker, {
        name,
        labels: Labels.default_(),
        fixed: void 0,
        default_allow: !1,
        people: new People,
        known: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.people.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.people.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(person) {
      return this.people.$covers(person);
    }
    $listed(person) {
      return this.people.$listed(person);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.people = Object.assign(new People, { allow: this.default_allow, people: [] }, host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.people.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      for (let item2 of items([
        ["account.me", "me"],
        ["people.friends", "friends"],
        ["people.members", "members"]
      ])) {
        let call = item2[0], what = item2[1];
        {
          let answer = host.ask(call, {}, this.$tag(what));
          if (answer != null)
            this.$take(what, answer);
        }
      }
    }
    $answered(tag, answer) {
      let value4 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value4 == null)
        return !1;
      let what = value4;
      return (() => {
        let value5 = what;
        if (value5 === "me" || value5 === "friends" || value5 === "members")
          return !0;
        else
          return !1;
      })() && this.$take(what, answer);
    }
    $seen(id, name, avatar) {
      let id6 = discord_person_id(id), fresh = !iter(this.known).any((known) => equal(known.person.id, id6));
      if (fresh && filter(iter(this.known), (known) => equal(known.source, "Seen")).count() >= SEEN) {
        let value7, at;
        if ((value7 = iter(this.known).position((known) => equal(known.source, "Seen")), value7 != null) && (at = value7, !0))
          remove(this.known, at);
      }
      return this.$offer(Object.assign(new Person, { id: id6, name, avatar, username: "" }), "Seen"), fresh;
    }
    $take(what, answer) {
      let value8 = answer;
      if (!has(value8, "ok"))
        return !1;
      let value = value8.ok, value10 = (() => {
        let value9 = [what, value];
        if (value9[0] === "me" && object(value9[1]))
          return ["Me", [clone(value)]];
        else if (value9[0] === "friends" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Friend", clone(all)];
        } else if (value9[0] === "members" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Member", clone(all)];
        } else
          return !1;
      })(), source = value10[0], list = value10[1];
      for (let item11 of items(list)) {
        let person = item11, value12 = filter(as_str(person?.id), (id) => !is_empty(id));
        if (value12 == null)
          continue;
        let id = value12, name = as_str(person?.display_name) ?? as_str(person?.name) ?? id;
        this.$offer(Object.assign(new Person, {
          id,
          name,
          avatar: as_str(person?.avatar) ?? "",
          username: as_str(person?.username) ?? and(as_str(person?.display_name), as_str(person?.name)) ?? ""
        }), source);
      }
      return !0;
    }
    $offer(person, source) {
      if (is_empty(person.id))
        return;
      if (person.id = discord_person_id(person.id), !starts_with(person.avatar, "https://"))
        person.avatar = clear(person.avatar);
      if (is_empty(person.name.trim()))
        person.name = `User ${person.id}`;
      if (equal(person.username, person.name))
        person.username = clear(person.username);
      {
        let value13 = find(iter(this.known), (known) => equal(known.person.id, person.id));
        if (value13 != null) {
          let known = value13;
          if (source < known.source)
            known.source = source, known.person.name = person.name;
          if (!is_empty(person.avatar))
            known.person.avatar = person.avatar;
          if (!is_empty(person.username))
            known.person.username = person.username;
        } else if (value13 == null)
          this.known = append(this.known, Object.assign(new Candidate, { label: clone(person.name), person, source }));
      }
      this.$sort();
    }
    $sort() {
      sort_by(this.known, (a, b) => cmp(a.source, b.source) || (() => cmp(a.person.name.toLowerCase(), b.person.name.toLowerCase()))());
      let count = Object.create(null);
      for (let item14 of items(this.known))
        increment(count, clone(item14.person.name), 1);
      let used = Object.create(null);
      for (let item15 of items(this.known)) {
        let known = item15, name = known.person.name;
        known.label = (() => {
          if (count[name] < 2)
            return clone(name);
          else if (!is_empty(known.person.username))
            return `${name} (@${known.person.username})`;
          else {
            let n = entry(used, clone(name)).$or_default();
            return n += 1, `${name} (${n})`;
          }
        })();
      }
    }
    $offered() {
      let find = this.finding.trim().toLowerCase(), matching = collect(filter(filter(iter(this.known), (known) => !this.people.$listed(known.person.id)), (known) => is_empty(find) || contains(known.person.name.toLowerCase(), find) || contains(known.person.username.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode16;
        if (this.people.allow)
          mode16 = labels.only;
        else
          mode16 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode16))
        ]));
      }
      let listed = this.people.people, caption17;
      if (is_empty(listed))
        caption17 = clone(labels.list);
      else
        caption17 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption17)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.people.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item18 of items(iter(listed).enumerate())) {
        let index = item18[0], person = item18[1], known = map(find(iter(this.known), (known) => equal(known.person.id, person.id)), (known) => known.person), avatar = filter(map(known, (known19) => as_str(known19.avatar)), (avatar) => !is_empty(avatar)) ?? person.avatar, username20;
        if (is_empty(person.username))
          username20 = map(known, (known21) => as_str(known21.username)) ?? "";
        else
          username20 = person.username;
        let sub22;
        if (is_empty(username20))
          sub22 = "";
        else
          sub22 = `@${username20}`;
        let shown = filter(as_str(person.name), (name25) => !is_empty(name25.trim())) ?? filter(map(known, (known24) => as_str(known24.name)), (name23) => !is_empty(name23.trim())), shown26 = map_or_else(shown, () => `User ${person.id}`, to_owned);
        rows = append(rows, row([
          list_row(avatar, shown26, sub22, !0, [ghost(`${name}.remove.${index}`, "Remove")])
        ]));
      }
      let value27 = this.$offered(), free = value27[0], more = value27[1];
      if (len(this.known) > 12)
        rows = append(rows, row([input(`${name}.find`, labels.search, this.finding)]));
      if (is_empty(free)) {
        let line28;
        if (!is_empty(this.finding.trim()))
          line28 = "Nobody matches the search.";
        else if (is_empty(this.known))
          line28 = labels.nobody;
        else
          line28 = "Nobody more to add.";
        rows = append(rows, row([muted(line28)]));
      } else {
        let options = collect(map(iter(free), (c) => [clone(c.label), clone(c.person.avatar)])), chosen = clone((find(iter(free), (c) => equal(c.label, this.choosing)) ?? free[0]).label);
        if (rows = append(rows, row([
          setting_with(labels.add, "", [
            picker_with_icons(`${name}.pick`, "", options, chosen),
            small(secondary(`${name}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(host, id, value) {
      let value29 = this.$edit(id, value);
      if (value29 === "Changed")
        return host.put(this.name, this.people), !0;
      else if (value29 === "Redraw")
        return this.redraw = !0, !1;
      else if (value29 === "None")
        return !1;
    }
    $edit(id, value) {
      let value30 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value30 == null)
        return "None";
      let rest = value30;
      {
        let value31 = rest;
        if (value31 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.people.allow))
            return "None";
          this.people.allow = allow;
        } else if (value31 === "pick")
          return this.choosing = value, "None";
        else if (value31 === "find")
          return this.finding = value, "Redraw";
        else if (value31 === "add") {
          let free = this.$offered()[0], value33 = map(find(iter(free), (c) => equal(c.label, this.choosing)) ?? first(free), (c) => clone(c.person));
          if (value33 == null)
            return "None";
          let pick = value33;
          this.people.people = append(this.people.people, pick), this.choosing = clear(this.choosing);
        } else {
          let value34 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value34 == null)
            return "None";
          let index = value34;
          if (index >= len(this.people.people))
            return "None";
          remove(this.people.people, index);
        }
      }
      return "Changed";
    }
    $add_from_menu(host, id, name) {
      if (is_empty(id) || this.people.$listed(id))
        return !1;
      let person = this.$person_for(id, name);
      {
        let value35, found;
        if (is_empty(person.name) && (value35 = host.ask("people.get", { person: id }, this.$tag("person")), value35 != null && has(value35, "ok")) && (found = value35.ok, !0) && is_object(found)) {
          if (person.name = as_str(found?.display_name) ?? as_str(found?.name) ?? "", is_empty(person.avatar))
            person.avatar = filter(as_str(found?.avatar), (a) => starts_with(a, "https://")) ?? "";
        }
      }
      return this.$list(person), host.put(this.name, this.people), !0;
    }
    $remove(host, id) {
      let before = len(this.people.people);
      if (retain(this.people.people, (person) => !equal(person.id, id)), equal(len(this.people.people), before))
        return !1;
      return host.put(this.name, this.people), !0;
    }
    $person_for(id, name) {
      let known = map(find(iter(this.known), (known) => equal(known.person.id, id)), (known) => clone(known.person)), person = otherwise(known, () => Object.assign(new Person, { id }));
      if (!is_empty(name.trim()))
        person.name = name.trim();
      return person;
    }
    $list(person) {
      if (is_empty(person.name))
        person.name = `User ${person.id}`;
      this.people.people = append(this.people.people, person);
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

  // packages/edit-users/main.js
  var PLACES = [
    ["Message", "in_messages"],
    ["Mention", "in_mentions"],
    ["MemberList", "in_members"],
    ["Voice", "in_voice"],
    ["Typing", "in_typing"],
    ["Profile", "in_profile"]
  ];
  function chosen_places(on) {
    let chosen = collect(map(filter(iter(PLACES), (arg2) => {
      let key = arg2[1];
      return on(key);
    }), (arg1) => arg1[0]));
    return !equal(len(chosen), len(PLACES)) ? chosen : void 0;
  }
  function tabs(id, pages) {
    let pages4 = collect(map(iter(pages), (arg3) => {
      let label = arg3[0], rows = arg3[1];
      return { label, rows };
    }));
    return { kind: "tabs", id, tabs: pages4 };
  }
  function summary(edit) {
    let parts = [];
    if (!is_empty(edit.name.trim()))
      parts = append(parts, `Name ${clip(edit.name.trim(), 32)}`);
    {
      let value5, colour;
      if ((value5 = hex_colour(edit.colour), value5 != null) && (colour = value5, !0))
        parts = append(parts, colour);
    }
    for (let item6 of items([
      ["avatar", edit.avatar],
      ["banner", edit.banner]
    ])) {
      let what = item6[0], value = item6[1];
      if (!is_empty(value))
        parts = append(parts, what);
    }
    if (!is_empty(edit.pronouns.trim()))
      parts = append(parts, clip(edit.pronouns.trim(), 24));
    return parts.join(" · ");
  }

  class Edit {
    name = "";
    colour = "";
    avatar = "";
    banner = "";
    pronouns = "";
    $answer() {
      let out = json_Map_new();
      if (!is_empty(this.name.trim()))
        insert(out, "display_name", clip(this.name.trim(), 64));
      {
        let value7, colour2;
        if ((value7 = colour(this.colour), value7 != null) && (colour2 = value7, !0))
          insert(out, "name_colour", colour2);
      }
      for (let item8 of items([
        ["avatar", this.avatar],
        ["banner", this.banner]
      ])) {
        let key = item8[0], value = item8[1];
        if (starts_with(value, "https://") && len(value) <= 2048)
          insert(out, key, value);
      }
      if (!is_empty(this.pronouns.trim()))
        insert(out, "pronouns", clip(this.pronouns.trim(), 64));
      return !is_empty(out) ? out : void 0;
    }
  }

  class EditUsers {
    host = new Host;
    editing = void 0;
    who = void 0;
    changed = Picker.default_();
    confirming = !1;
    static default_() {
      return Object.assign(new EditUsers, {
        host: new Host,
        editing: void 0,
        who: void 0,
        changed: Picker.named("changed").$labels(Object.assign(Labels.default_(), {
          list: "Changed Users",
          add: "Edit a person",
          empty_except: "Nobody changed yet. Pick someone below, or choose Local user settings in a person's menu."
        })).$fixed(!1),
        confirming: !1
      });
    }
    $edits() {
      let all = records(this.host.get("edits"), Edit), moved = this.host.get(marker("people", "people_rows")) ?? !1;
      for (let item9 of items((() => {
        if (moved)
          return [];
        else
          return this.host.rows("people");
      })())) {
        let row = item9, id = field(row, "id");
        if (is_empty(id))
          continue;
        insert(all, id, Object.assign(new Edit, {
          name: field(row, "name"),
          colour: field(row, "colour"),
          avatar: field(row, "avatar"),
          banner: field(row, "banner"),
          pronouns: field(row, "pronouns")
        }));
      }
      return all;
    }
    $draw_dialog() {
      let value10 = this.editing;
      if (value10 == null)
        return;
      let person = value10[0], edit = value10[1], placeholder = `User ${person}`, known = otherwise(map(this.who, (arg11) => {
        let name = arg11[0];
        return clone(name);
      }), () => filter(map(find(iter(this.changed.people.people), (listed) => equal(listed.id, person)), (listed) => clone(listed.name)), (name) => !is_empty(name) && !equal(name, placeholder))), name = otherwise(clone(known), () => "Their name"), avatar = filter(map(this.who, (arg12) => {
        let avatar = arg12[1];
        return as_str(avatar);
      }), (avatar) => !is_empty(avatar)) ?? "https://…", user = group("Local Username", [
        row([input("name", clip(name, 64), edit.name)])
      ]);
      user = extended(user, group("Avatar", [row([input("avatar", clip(avatar, 64), edit.avatar)])])), user = extended(user, group("Banner", [row([input("banner", "https://…", edit.banner)])])), user = extended(user, group("Pronouns", [row([input("pronouns", "", edit.pronouns)])]));
      let colour = group("Name Color", [row([color("colour", edit.colour)])]), rows = [row([title("Local user settings")])];
      {
        let known14 = known;
        if (known14 != null)
          rows = append(rows, row([muted(known14)]));
      }
      rows = append(rows, row([
        tabs("tab", [
          ["User", user],
          ["Name Color", colour]
        ])
      ])), rows = append(rows, end_buttons([danger("reset", "Reset user"), primary("save", "Save")])), dialog(tree(rows));
    }
    $person_answered(answer) {
      let value15 = answer;
      if (!has(value15, "ok"))
        return;
      let person = value15.ok;
      if (person == null)
        return;
      let name = filter(as_str(person?.display_name), (name) => !is_empty(name)) ?? as_str(person?.name) ?? "";
      if (is_empty(name))
        return;
      let avatar = filter(as_str(person?.avatar), (avatar) => starts_with(avatar, "https://")) ?? "";
      this.who = [name, avatar];
    }
    $draw_page() {
      let edits = this.$edits(), rows = [
        row([settings_form(["servers", "dms"])]),
        row([caption("Change users in")]),
        row([
          settings_form([
            "in_messages",
            "in_mentions",
            "in_members",
            "in_voice",
            "in_typing",
            "in_profile"
          ])
        ])
      ], listed = this.changed.people.people, caption16;
      if (is_empty(listed))
        caption16 = "Changed Users";
      else
        caption16 = `Changed Users · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption16)])), is_empty(listed))
        rows = append(rows, row([muted(this.changed.labels.empty_except)]));
      for (let item17 of items(iter(listed).enumerate())) {
        let index = item17[0], person = item17[1], sub = map(get(edits, person.id), summary) ?? "";
        rows = append(rows, row([
          list_row(person.avatar, person.name, sub, !0, [
            ghost(`open.${index}`, "Edit"),
            ghost(`changed.remove.${index}`, "Remove")
          ])
        ]));
      }
      let skip = 1 + Math.max(len(listed), 1);
      if (rows = extended(rows, iter(this.changed.$rows("")).skip(skip)), !is_empty(listed))
        rows = append(rows, row([
          setting("Reset all", "Every changed user goes back to how Discord shows them.", small(secondary("reset_all", "Reset")))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $settle() {
      migrate(this.host, "people", "people_rows", to_owned);
      let all = records(this.host.get("edits"), Edit);
      {
        let value18, rows;
        if ((value18 = this.host.get("people_rows"), value18 != null && Array.isArray(value18)) && (rows = value18, !0)) {
          for (let item19 of items(rows)) {
            let row = item19, id = (as_str(row?.id) ?? "").trim();
            if (is_empty(id))
              continue;
            let text = (key) => as_str(row[key]) ?? "", edit = Object.assign(new Edit, {
              name: text("name"),
              colour: text("colour"),
              avatar: text("avatar"),
              banner: text("banner"),
              pronouns: text("pronouns")
            });
            if (edit.$answer() != null)
              insert(all, id, edit);
          }
          this.host.put("edits", all), this.host.put("people_rows", null);
        }
      }
      let all20 = this.$edits(), before = clone(this.changed.people);
      retain(this.changed.people.people, (person) => contains_key(all20, person.id));
      for (let item21 of items(keys(all20))) {
        let id = item21;
        if (!this.changed.$listed(id))
          this.changed.people.people = append(this.changed.people.people, Object.assign(new Person, { id: clone(id), name: `User ${id}` }));
      }
      if (!equal(this.changed.people, before)) {
        let list = clone(this.changed.people);
        this.host.put("changed", list);
      }
    }
    $open(person) {
      let edit = clone(get(this.$edits(), person)) ?? new Edit;
      this.who = void 0, this.confirming = !1;
      {
        let answer = this.host.ask("people.get", { person }, "person");
        if (answer != null)
          this.$person_answered(answer);
      }
      this.editing = [person, edit], this.$draw_dialog();
    }
    $relist(person, saved) {
      if (!saved) {
        this.changed.$remove(this.host, person);
        return;
      }
      let value23 = clone(this.who) ?? "", name = value23[0], avatar = value23[1];
      {
        let value24 = find(iter(this.changed.people.people), (listed) => equal(listed.id, person));
        if (value24 != null) {
          let listed = value24;
          if (!is_empty(name))
            listed.name = name;
          if (!is_empty(avatar))
            listed.avatar = avatar;
        } else if (value24 == null)
          this.changed.people.people = append(this.changed.people.people, Object.assign(new Person, {
            id: person,
            name: (() => {
              if (is_empty(name))
                return `User ${person}`;
              else
                return name;
            })(),
            avatar
          }));
      }
      let list = clone(this.changed.people);
      this.host.put("changed", list);
    }
    $reset_all() {
      this.host.put("edits", Object.create(null)), this.changed.people.people = clear(this.changed.people.people);
      let list = clone(this.changed.people);
      this.host.put("changed", list), refresh_identity(void 0), toast("Reset every changed user");
    }
    $identity(request) {
      try {
        if (request.server != null && !this.host.boolean("servers"))
          return;
        if (request.server == null && !this.host.boolean("dms"))
          return;
        let places = chosen_places((key) => this.host.boolean(key));
        if (is_some_and(places, is_empty))
          return;
        let answer = requireValue(and_then(get(this.$edits(), request.person), (v) => v.$answer()));
        {
          let places26 = places;
          if (places26 != null)
            answer.places = collect(map(iter(places26), (place) => enumName(place)));
        }
        return answer;
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.changed.$load(this.host), this.$settle(), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw_page();
      for (let item27 of items(answers.replies)) {
        let tag = item27[0], answer = item27[1];
        if (this.changed.$answered(tag, answer))
          this.$draw_page();
        else if (equal(tag, "person") && this.editing != null)
          this.$person_answered(answer), this.$draw_dialog();
      }
    }
    $input(_ctx, input) {
      let value28 = input;
      if (value28?.kind === "menu" && (() => {
        let { action, target } = value28;
        return equal(action, "edit");
      })()) {
        let { action, target } = value28;
        this.$open(target);
      } else if (value28?.kind === "widget" && (() => {
        let { slot, id, value } = value28;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value28;
        if (equal(id, "#opened"))
          this.changed.$refresh(this.host), this.$draw_page();
        else if (equal(id, "reset_all"))
          this.editing = void 0, this.confirming = !0, dialog(tree([
            row([title("Reset all")]),
            row([text("Are you sure you want to reset all Users?")]),
            dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger")
          ]));
        else {
          let value29, index;
          if ((value29 = and_then(strip_prefix(id, "open."), (index) => ok(parse(index))), value29 != null) && (index = value29, !0)) {
            let value30, person;
            if ((value30 = map(get(this.changed.people.people, index), (person) => clone(person.id)), value30 != null) && (person = value30, !0))
              this.$open(person);
          } else {
            let before = collect(map(iter(this.changed.people.people), (person) => clone(person.id)));
            if (this.changed.$input(this.host, id, value)) {
              let now = collect(map(iter(this.changed.people.people), (person) => clone(person.id)));
              {
                let value31, added;
                if ((value31 = clone(find(iter(now), (id32) => !contains(before, id32))), value31 != null) && (added = value31, !0))
                  this.changed.$remove(this.host, added), this.$open(added);
                else {
                  let all = records(this.host.get("edits"), Edit);
                  retain(all, (person, arg33) => contains(now, person)), this.host.put("edits", all), refresh_identity(void 0);
                }
              }
              this.$draw_page();
            } else if (this.changed.$take_redraw())
              this.$draw_page();
          }
        }
      } else if (value28?.kind === "widget" && (() => {
        let { slot, id } = value28;
        return equal(slot, "dialog") && this.confirming;
      })()) {
        let { slot, id } = value28;
        if (this.confirming = !1, clear_slot("dialog"), equal(id, "reset_all_yes"))
          this.$reset_all(), this.$draw_page();
      } else if (value28?.kind === "widget" && (() => {
        let { slot, id, value } = value28;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value28;
        {
          let value34 = this.editing;
          if (value34 == null)
            return;
          let person = value34[0], edit = value34[1];
          {
            let value35 = as_str(id);
            if (value35 === "name")
              edit.name = value;
            else if (value35 === "colour") {
              let colour = hex_colour(value);
              if (colour != null)
                edit.colour = colour;
              else if (is_empty(value.trim()))
                edit.colour = clear(edit.colour);
            } else if (value35 === "avatar")
              edit.avatar = value;
            else if (value35 === "banner")
              edit.banner = value;
            else if (value35 === "pronouns")
              edit.pronouns = value;
            else if (value35 === "save" || value35 === "reset") {
              let person37 = clone(person), all = records(this.host.get("edits"), Edit), saved = equal(id, "save") && edit.$answer() != null;
              if (saved)
                insert(all, clone(person37), clone(edit));
              else
                remove(all, person37);
              this.host.put("edits", all), this.editing = void 0, clear_slot("dialog"), this.$relist(person37, saved), this.$draw_page();
              let name = otherwise(map(take(this.who, (v) => this.who = void 0), (arg38) => arg38[0]), () => "them");
              toast((() => {
                if (saved)
                  return `Saved ${name}'s Local user settings: they show the next time their profile opens`;
                else
                  return `Reset ${name}`;
              })());
            }
          }
        }
      } else if (value28?.kind === "dismissed" && (() => {
        let slot = value28.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value28.slot;
        this.editing = void 0, this.confirming = !1;
      }
    }
  }
  var plugin = EditUsers.default_();
  register({
    identity(request) {
      return plugin.$identity(request);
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
    }
  });
})();
