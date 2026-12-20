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

  // packages/friendship-ranks/main.js
  var exports_main = {};
  __export(exports_main, {
    DAY_MS: () => DAY_MS,
    Rank: () => Rank,
    Ranks: () => Ranks,
    SPACING_MS: () => SPACING_MS,
    bare: () => bare,
    date: () => date,
    label: () => label,
    length: () => length,
    picture: () => picture,
    rank_dialog: () => rank_dialog,
    rank_of: () => rank_of,
    ranks: () => ranks
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/friendship-ranks/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.friendship-ranks",
    name: "Friendship Ranks",
    version: "1.0.1",
    description: "Adds badges showcasing how long you have been friends with a user for, from Sprout to Besties, on their profile, and optionally after their name on messages and in the member list. The ranks, their days, words and marks are yours to change. When each friendship began is asked of Discord once per friend and kept. A port of Equicord's FriendshipRanks.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/friendship-ranks",
    source: "https://github.com/yapfast/plugins/tree/main/packages/friendship-ranks",
    script: "plugin.js",
    assets: { sprout: "assets/ranks/sprout.png", blooming: "assets/ranks/blooming.png", burning: "assets/ranks/burning.png", fighter: "assets/ranks/fighter.png", star: "assets/ranks/star.png", royal: "assets/ranks/royal.png", besties: "assets/ranks/besties.png" },
    limits: { memory_pages: 96 },
    activation: { on: ["startup", "decorate", "member.decorate", "menu", "event:profile_open"] },
    permissions: { capabilities: ["people.read", "storage"] },
    menus: [{ target: "user", icon: "crown", label: "Friendship rank", action: "rank" }],
    settings: [
      {
        key: "chat",
        type: "select",
        label: "Show Friends In Chat",
        description: "Show a friend icon on messages from friends.",
        default: "off",
        options: [{ value: "off", label: "Nothing" }, { value: "friend", label: "A Friend badge" }, { value: "rank", label: "Their rank" }]
      },
      { key: "members", type: "bool", label: "Their rank in the member list", default: !1 },
      {
        key: "members_style",
        type: "select",
        label: "In the member list, a rank shows as",
        description: "Its name alone by default, so a mark like the crown isn't read as Discord's own owner crown beside it.",
        default: "name",
        options: [{ value: "mark_name", label: "Its mark and name" }, { value: "mark", label: "Its mark" }, { value: "name", label: "Its name" }]
      },
      { key: "profile", type: "bool", label: "Their rank on their profile", default: !0 },
      {
        key: "style",
        type: "select",
        label: "A rank shows as",
        default: "mark_name",
        options: [{ value: "mark_name", label: "Its mark and name" }, { value: "mark", label: "Its mark" }, { value: "name", label: "Its name" }]
      },
      {
        key: "ranks",
        type: "list",
        label: "Ranks",
        description: "Each from the day a friendship reaches; the highest reached shows.",
        max_rows: 32,
        fields: [
          { key: "mark", type: "string", label: "Mark", max_length: 8 },
          { key: "name", type: "string", label: "Name", max_length: 20 },
          { key: "days", type: "number", label: "From day", min: 0, max: 36500 },
          { key: "description", type: "string", label: "Words", max_length: 120 }
        ],
        default: [
          { mark: "🌱", name: "Sprout", days: 0, description: "Your friendship is just starting" },
          { mark: "🌸", name: "Blooming", days: 30, description: "Your friendship is getting there! (1 Month)" },
          { mark: "🔥", name: "Burning", days: 90, description: "Your friendship has reached terminal velocity (3 Months)" },
          { mark: "⚔️", name: "Fighter", days: 182.5, description: "Your friendship is strong (6 Months)" },
          { mark: "⭐", name: "Star", days: 365, description: "Your friendship has been going on for a WHILE (1 Year)" },
          { mark: "👑", name: "Royal", days: 730, description: "Your friendship has gone through thick and thin- a whole 2 years!" },
          { mark: "💞", name: "Besties", days: 1826.25, description: "How do you even manage this??? (5 Years)" }
        ]
      },
      { key: "lookup_all", type: "bool", label: "Look up every friend with no date at start", description: "The friends list gives most dates; this is one Discord profile request per friend it has none for, 1.5 seconds apart. Otherwise a friend is looked up when they first show on screen.", default: !1 }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var as_f64 = (x) => Number.isFinite(x) ? x : void 0, as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var log_warn = (x) => log(x, "warn");
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag });
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var total_cmp = cmp;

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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  class Clock {
    at = 0;
    $read() {
      return this.at = now_ms() || this.at, this.at;
    }
    $see(at) {
      this.at = Math.max(this.at, at);
    }
    $last() {
      return this.at || this.$read();
    }
  }

  // kit/text.js
  var person_id = discord_person_id;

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
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
  }
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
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

  // packages/friendship-ranks/main.js
  var DAY_MS = 86400000, SPACING_MS = 1500;
  function ranks(rows) {
    try {
      let ranks1 = collect(iter(rows).filter_map((row) => {
        try {
          let name = field(row, "name").trim();
          if (is_empty(name))
            return;
          let days = Math.max(and_then(get(row, "days"), (days) => {
            try {
              return otherwise(as_f64(days), () => {
                try {
                  return ok(parse(requireValue(as_str(days)).trim()));
                } catch (error) {
                  return propagate(error);
                }
              });
            } catch (error) {
              return propagate(error);
            }
          }) ?? 0, 0);
          return Object.assign(new Rank, {
            name,
            days,
            description: field(row, "description"),
            mark: field(row, "mark").trim()
          });
        } catch (error) {
          return propagate(error);
        }
      }));
      return sort_by(ranks1, (a, b) => total_cmp(a.days, b.days)), ranks1;
    } catch (error) {
      return propagate(error);
    }
  }
  function rank_of(ranks2, days) {
    return find(iter(ranks2).rev(), (rank) => days >= rank.days);
  }
  function length(days) {
    let days3 = integer(Math.floor(Math.max(days, 0))), plural = (n, word) => {
      if (equal(n, 1))
        return `1 ${word}`;
      else
        return `${n} ${word}s`;
    };
    if (days3 < 31)
      return plural(days3, "day");
    let months = integer(Math.floor((days3 + 1) / 30.4375));
    if (months < 12)
      return plural(months, "month");
    let value4 = [Math.trunc(months / 12), months % 12], years = value4[0], months5 = value4[1];
    if (equal(months5, 0))
      return plural(years, "year");
    else
      return `${plural(years, "year")} and ${plural(months5, "month")}`;
  }
  function date(ms) {
    let MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], z = integer(Math.trunc(ms / 86400000)) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month6;
    if (mp < 10)
      month6 = mp + 3;
    else
      month6 = mp - 9;
    let year = yoe + era * 400 + Number(month6 <= 2);
    return `${day} ${MONTHS[integer(month6 - 1)]} ${year}`;
  }
  function picture(rank) {
    let name = rank.name.trim().toLowerCase();
    return contains(["sprout", "blooming", "burning", "fighter", "star", "royal", "besties"], as_str(name)) ? (() => `asset:assets/ranks/${name}.png`)() : void 0;
  }
  function rank_dialog(rank, tip) {
    let value8 = (() => {
      let value7 = picture(rank);
      if (value7 != null) {
        let src = value7;
        return [clone(rank.name), src];
      } else if (value7 == null)
        return [label(rank, "mark_name"), void 0];
    })(), title2 = value8[0], picture9 = value8[1], words10;
    if (is_empty(rank.description))
      words10 = tip;
    else
      words10 = as_str(rank.description);
    let body = [];
    {
      let src = picture9;
      if (src != null) {
        let icon = image(src, "rank icon");
        icon.width = 22, icon.height = 22, body = append(body, icon);
      }
    }
    return body = append(body, text(words10)), [row([title(title2)]), row(body)];
  }
  function label(rank, style) {
    let value12 = style;
    if (value12 === "mark" && (() => !is_empty(rank.mark))())
      return clone(rank.mark);
    else if (value12 === "name")
      return clone(rank.name);
    else if ((() => is_empty(rank.mark))())
      return clone(rank.name);
    else
      return `${rank.mark} ${rank.name}`;
  }
  function bare(person) {
    return person_id(person);
  }

  class Rank {
    name = "";
    days = 0;
    description = "";
    mark = "";
  }

  class Ranks {
    host = new Host;
    started = !1;
    friends = Object.create(null);
    friends_at = 0;
    clock = new Clock;
    since = Object.create(null);
    queue = [];
    asking = void 0;
    resting = !1;
    shown = [];
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.clock.$read(), timers_every(60000, "clock"), this.since = this.host.get("since") ?? Object.create(null), this.$refresh_friends(), clear_slot("profile.badges"), this.$draw_page();
    }
    $ranks() {
      return ranks(this.host.rows("ranks"));
    }
    $refresh_friends() {
      this.friends_at = this.clock.$last();
      {
        let answer = this.host.ask("people.friends", {}, "friends");
        if (answer != null)
          this.$reply("friends", answer);
      }
    }
    $standing(person) {
      try {
        let since = requireValue(get(this.since, person)), days = Math.trunc(saturating_sub(this.clock.$last(), since) / DAY_MS), ranks14 = this.$ranks();
        return [days, clone(requireValue(rank_of(ranks14, days))), since];
      } catch (error) {
        return propagate(error);
      }
    }
    $words(person) {
      try {
        let value15 = requireValue(this.$standing(person)), days = value15[0], rank = value15[1], since = value15[2], tip = `${rank.name}: friends for ${length(days)} (since ${date(since)})`;
        if (!is_empty(rank.description))
          tip += `. ${rank.description}`;
        return [rank, tip];
      } catch (error) {
        return propagate(error);
      }
    }
    $want(person) {
      if (contains_key(this.since, person) || equal(this.asking, person) || iter(this.queue).any((queued) => equal(queued, person)))
        return;
      push_back(this.queue, person), this.$pump();
    }
    $pump() {
      if (this.asking != null || this.resting)
        return;
      let value16 = pop_front(this.queue);
      if (value16 == null)
        return;
      let person = value16;
      this.asking = clone(person);
      let tag = `since:${person}`;
      {
        let answer = this.host.ask("people.profile", { person }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      try {
        if (equal(tag, "friends")) {
          {
            let value18 = answer;
            if (has(value18, "ok") && Array.isArray(value18.ok)) {
              let friends = value18.ok;
              {
                this.friends = dictionary(iter(friends).filter_map((friend) => {
                  try {
                    return [bare(requireValue(as_str(friend?.id))), as_str(friend?.name) ?? ""];
                  } catch (error) {
                    return propagate(error);
                  }
                }));
                let learned = !1;
                for (let item19 of items(friends)) {
                  let friend = item19;
                  {
                    let value20, id, since;
                    if ((value20 = [as_str(friend?.id), as_u64(friend?.since)], value20[0] != null && value20[1] != null) && (id = value20[0], !0) && (since = value20[1], !0) && !equal(insert(this.since, bare(id), since), since))
                      learned = !0;
                  }
                }
                if (learned)
                  this.host.put("since", this.since);
                let before = len(this.since);
                if (retain(this.since, (person, arg21) => contains_key(this.friends, person)), !equal(len(this.since), before))
                  this.host.put("since", this.since);
                if (this.host.boolean("lookup_all")) {
                  let all = collect(clone(keys(this.friends)));
                  all.sort();
                  for (let item22 of items(all)) {
                    let person = item22;
                    this.$want(person);
                  }
                }
                redecorate();
              }
            } else
              log_warn(`the friends list didn't come: ${format(value18, "?")}`);
          }
          this.$draw_page();
          return;
        }
        let value23 = strip_prefix(tag, "since:");
        if (value23 == null)
          return;
        let person = value23;
        if (equal(this.asking, person))
          this.asking = void 0;
        {
          let value24 = answer;
          if (has(value24, "ok")) {
            let profile = value24.ok, since = as_u64(profile?.friend_since_ms);
            if (since != null) {
              if (insert(this.since, person, since), this.host.put("since", this.since), redecorate(), iter(this.shown).any((arg26) => {
                let shown = arg26[0];
                return equal(shown, person);
              }))
                this.$draw_badges();
            }
          } else if (value24 === "unsupported") {
            this.queue = clear(this.queue), log_warn("people.profile is unsupported here; ranks need it");
            return;
          } else
            log_warn(`couldn't read when a friendship began: ${format(value24, "?")}`);
        }
        if (!is_empty(this.queue))
          this.resting = !0, post("timers.after", { interval_ms: SPACING_MS, tag: "next" });
        this.$draw_page();
      } catch (error) {
        return propagate(error);
      }
    }
    $draw_badges() {
      if (!this.host.boolean("profile")) {
        clear_slot("profile.badges");
        return;
      }
      for (let item27 of items(this.shown)) {
        let person = item27[0], named = item27[1];
        if (!contains_key(this.friends, person)) {
          clear_slot_for("profile.badges", named);
          continue;
        }
        let name = otherwise(clone(filter(get(this.friends, person), (name) => !is_empty(name))), () => "them"), row28;
        {
          let value29 = this.$words(person);
          if (value29 != null) {
            let rank = value29[0];
            {
              let value30 = picture(rank);
              if (value30 != null) {
                let src = value30;
                {
                  let icon = tip(image(src, rank.name), rank.name);
                  icon.id = "rank", icon.width = 22, icon.height = 22, icon.round = !0, row28 = row([icon]);
                }
              } else if (value30 == null)
                row28 = row([tip(badge(label(rank, "mark_name"), "accent"), rank.name)]);
            }
          } else if (value29 == null)
            row28 = row([spinner(`Asking when you and ${name} became friends`)]);
        }
        set_slot_for("profile.badges", named, tree([row28]));
      }
    }
    $profile_opened(named) {
      let person = bare(named);
      if (retain(this.shown, (arg31) => {
        let shown = arg31[0];
        return !equal(shown, person);
      }), this.shown = append(this.shown, [clone(person), named]), len(this.shown) > 4)
        remove(this.shown, 0);
      if (this.$known_friend(person))
        this.$want(person);
      this.$draw_badges();
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), ranks32 = this.$ranks(), counts = Array.from({ length: len(ranks32) }, () => 0), now = this.clock.$read();
      for (let item33 of items(values(this.since))) {
        let days = Math.trunc(saturating_sub(now, item33) / DAY_MS);
        {
          let value34, index;
          if ((value34 = iter(ranks32).rposition((rank) => days >= rank.days), value34 != null) && (index = value34, !0))
            counts[index] += 1;
        }
      }
      let unknown = filter(keys(this.friends), (person) => !contains_key(this.since, person)).count(), rows = [
        row([
          muted("A badge on your friends for how long you've been friends: after their name on messages, in the member list and on their profile.")
        ]),
        row([caption("Where it shows")]),
        form(["chat", "members", "members_style", "profile", "style"]),
        form(["ranks"]),
        row([caption(`Your friends · ${len(this.friends)}`)]),
        row([
          muted(`${len(this.friends)} friends, ${len(this.friends) - unknown} of them with a date.`)
        ])
      ];
      for (let item35 of items(zip(iter(ranks32), counts))) {
        let rank = item35[0], count = item35[1], from36;
        if (rank.days <= 0)
          from36 = "From the first day";
        else
          from36 = `From ${length(rank.days)}`;
        let friends37;
        if (equal(count, 1))
          friends37 = "1 friend";
        else
          friends37 = `${count} friends`;
        rows = append(rows, row([
          list_row("", label(rank, "mark_name"), from36, !1, [badge(friends37, "muted")])
        ]));
      }
      if (unknown > 0)
        rows = append(rows, row([
          setting(`${unknown} friends with no date`, `The friends list gives most dates. A friend it has none for is looked up when they first show on screen, one every ${format(SPACING_MS / 1000, ".1")} seconds, and kept.`, small(secondary("all", "Look up now")))
        ]));
      rows = extended(rows, group("Looking up", [form(["lookup_all"])])), set_slot("settings.page", tree(rows));
    }
    $known_friend(person) {
      if (contains_key(this.friends, person))
        return !0;
      if (saturating_sub(this.clock.$last(), this.friends_at) > 600000)
        this.$refresh_friends();
      return contains_key(this.friends, person);
    }
    $decorate(request) {
      this.$start();
      let chat = this.host.string("chat");
      if (equal(chat, "off") || request.own)
        return;
      let person = bare(request.author);
      if (!this.$known_friend(person))
        return;
      if (equal(chat, "friend"))
        return Decoration.author([
          AuthorBadge.new_("Friend", "success").$tip("Friend")
        ]).$into_answer();
      {
        let value38 = this.$words(person);
        if (value38 != null) {
          let rank = value38[0], tip = value38[1];
          return Decoration.author([
            AuthorBadge.new_(label(rank, this.host.string("style")), "accent").$tip(tip)
          ]).$into_answer();
        } else if (value38 == null) {
          this.$want(person);
          return;
        }
      }
    }
    $member(request) {
      if (this.$start(), !this.host.boolean("members") || request.own)
        return;
      let person = bare(request.member);
      if (!this.$known_friend(person))
        return;
      {
        let value39 = this.$words(person);
        if (value39 != null) {
          let rank = value39[0];
          return { text: clip(label(rank, this.host.string("members_style")), 16), tone: "accent" };
        } else if (value39 == null) {
          this.$want(person);
          return;
        }
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start(), this.clock.$read();
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (redecorate(), this.$draw_badges(), this.$draw_page(), iter(answers.settings).any((key) => equal(key, "lookup_all")) && this.host.boolean("lookup_all"))
          this.$refresh_friends();
      }
      for (let item40 of items(answers.replies)) {
        let tag = item40[0], answer = item40[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      this.$start();
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile_opened(opened.person);
      }
      return;
    }
    $timer(_ctx, tag) {
      if (this.$start(), this.clock.$read(), equal(tag, "next"))
        this.resting = !1, this.$pump();
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value42 = input;
        if (value42?.kind === "menu" && (() => {
          let { action, target } = value42;
          return equal(action, "rank");
        })()) {
          let { action, target } = value42;
          {
            let person = bare(target), name = otherwise(clone(filter(get(this.friends, person), (name) => !is_empty(name))), () => "They"), rows43;
            {
              let value44 = this.$words(person);
              if (value44 != null) {
                let rank = value44[0], tip = value44[1];
                rows43 = rank_dialog(rank, tip);
              } else if (value44 == null && (() => !this.$known_friend(person))())
                rows43 = [
                  row([title("Friendship rank")]),
                  row([
                    empty_state("users", (() => {
                      if (equal(name, "They"))
                        return "They aren't on your friends list";
                      else
                        return `${name} isn't on your friends list`;
                    })(), "Ranks show for your friends only.")
                  ])
                ];
              else if (value44 == null)
                this.$want(person), rows43 = [
                  row([title("Friendship rank")]),
                  row([
                    spinner("Asking Discord when your friendship began. Try again in a moment.")
                  ])
                ];
            }
            dialog_about(target, tree(rows43));
          }
        } else if (value42?.kind === "widget" && (() => {
          let { slot, id, subject } = value42;
          return equal(slot, "profile.badges") && equal(id, "rank");
        })()) {
          let { slot, id, subject } = value42, value45, rank, tip;
          if ((value45 = this.$words(bare(subject)), value45 != null) && (rank = value45[0], !0) && (tip = value45[1], !0))
            dialog_about(subject, tree(rank_dialog(rank, tip)));
        } else if (value42?.kind === "widget" && (() => {
          let { slot, id } = value42;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id } = value42;
          {
            let value46 = as_str(id);
            if (value46 === "#opened")
              this.$draw_page();
            else if (value46 === "all") {
              let all = collect(clone(keys(this.friends)));
              all.sort();
              for (let item47 of items(all)) {
                let person = item47;
                this.$want(person);
              }
              this.$draw_page();
            }
          }
        }
      }
    }
  }
  var plugin = new Ranks;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
