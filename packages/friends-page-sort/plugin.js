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

  // packages/friends-page-sort/main.js
  var exports_main = {};
  __export(exports_main, {
    DAY_MS: () => DAY_MS,
    Entry: () => Entry,
    Friends: () => Friends,
    Mutual: () => Mutual,
    SETTLE_MS: () => SETTLE_MS,
    bare: () => bare,
    date: () => date,
    length: () => length,
    order: () => order,
    status_rank: () => status_rank,
    unknown_last: () => unknown_last
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/friends-page-sort/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.friends-page-sort",
    name: "Friends Page Sort",
    version: "1.0.1",
    description: "Sorts the friends page by name, status, friends since or mutual servers, shows since when you have been friends and the mutual servers on each row, and lets you favorite or hide friends. A port of BetterDiscord's BetterFriendList and Vencord's SortFriendRequests and Equicord's SortFriends. Yapfast's friends page already has the Online and All tabs, a search and Pending.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/friends-page-sort",
    source: "https://github.com/yapfast/plugins/tree/main/packages/friends-page-sort",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["startup", "menu", "event:presence", "event:relationship_add", "event:relationship_remove"] },
    permissions: { capabilities: ["people.read", "relationships.read", "servers.read", "storage", "ui.modify"] },
    menus: [
      { target: "user", icon: "star", label: "Favorite friend", action: "favorite", when: { own: !1, is_bot: !1, setting: { setting: "add_favorized_category", is: !0 } } },
      { target: "user", icon: "eye-off", label: "Hide from friends list", action: "hide", when: { own: !1, is_bot: !1, setting: { setting: "add_hidden_category", is: !0 } } }
    ],
    settings: [
      { key: "section_sort", type: "heading", label: "Sorting" },
      {
        key: "sort_by",
        type: "select",
        label: "Sort friends by",
        description: "Applies on the Online and All tabs. Yapfast's own order is kept for what the choice can't tell apart. Status: a friend counts as offline until Yapfast reports their status moving or they are in the open conversation.",
        default: "yapfast",
        options: [{ value: "yapfast", label: "Yapfast's order" }, { value: "name", label: "Name" }, { value: "status", label: "Status" }, { value: "since", label: "Friends since" }, { value: "mutual_servers", label: "Mutual servers" }]
      },
      { key: "sort_reverse", type: "bool", label: "Reverse the order", description: "Z to A, offline first, newest friends first, fewest mutual servers first.", default: !1 },
      { key: "add_favorized_category", type: "bool", label: "Favorites first", description: "Adds Favorite friend to a friend's menu. Favorites sit above everyone else, sorted the same way.", default: !0 },
      { key: "favorite_badge", type: "bool", label: "A star after a favorite's name", default: !0, when: { enable: { setting: "add_favorized_category", is: !0 } } },
      { key: "add_hidden_category", type: "bool", label: "Hiding friends", description: "Adds Hide from friends list to a friend's menu. A hidden friend is off the Online and All tabs until you show them again here.", default: !0 },
      { key: "section_rows", type: "heading", label: "On each friend" },
      { key: "add_relationship_date", type: "bool", label: "Since when you've been friends", description: "After the name, with the date and how long in the tooltip.", default: !0 },
      {
        key: "date_style",
        type: "select",
        label: "The friend badge reads",
        default: "date",
        options: [{ value: "date", label: "The date, 3 Mar 2024" }, { value: "length", label: "How long, 2 years" }],
        when: { enable: { setting: "add_relationship_date", is: !0 } }
      },
      { key: "add_mutual_guild", type: "bool", label: "Mutual servers", description: "A count after the name, the servers in the tooltip, and a sort. Yapfast asks for one friend's profile at a time and keeps it: hundreds of friends take minutes and Discord can rate-limit the requests.", default: !1 },
      { key: "lookup_seconds", type: "number", label: "Seconds between two lookups", default: 2, min: 1, max: 60, when: { enable: { setting: "add_mutual_guild", is: !0 } } }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var call_send = call;
  var log_warn = (x) => log(x, "warn");
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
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
  function muted(text3) {
    return cell("muted", text3);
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

  // kit/rail.js
  function clear2(spot, id) {
    let payload = Object.create(null);
    if (insert(payload, "place", from(enumName(spot))), !equal(spot, "Home"))
      insert(payload, "id", from(id));
    return Request.new_("ui.clear_places", payload);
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

  // packages/friends-page-sort/main.js
  var DAY_MS = 86400000, SETTLE_MS = 1500;
  function order(entries, sort, reverse, favorites_first) {
    let list = collect(iter(entries)), by_name = (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()) || (() => cmp(a.id, b.id))();
    return sort_by(list, (a, b) => {
      let favorites1;
      if (favorites_first)
        favorites1 = cmp(b.favorite, a.favorite);
      else
        favorites1 = 0;
      let key2;
      {
        let value3 = sort;
        if (value3 === "name") {
          let order4 = by_name(a, b);
          if (reverse)
            key2 = -order4;
          else
            key2 = order4;
        } else if (value3 === "status") {
          let order5 = cmp(a.status, b.status);
          key2 = (() => {
            if (reverse)
              return -order5;
            else
              return order5;
          })() || (() => by_name(a, b))();
        } else if (value3 === "since")
          key2 = unknown_last(a.since, b.since, reverse) || (() => by_name(a, b))();
        else if (value3 === "mutual_servers")
          key2 = unknown_last(a.mutual, b.mutual, reverse) || (() => by_name(a, b))();
        else
          key2 = 0;
      }
      return favorites1 || key2;
    }), collect(map(iter(list), (entry) => clone(entry.id)));
  }
  function unknown_last(a, b, reverse) {
    let value6 = [a, b];
    if (value6[0] != null && value6[1] != null) {
      let a7 = value6[0], b8 = value6[1];
      {
        let order9 = cmp(a7, b8);
        if (reverse)
          return -order9;
        else
          return order9;
      }
    } else if (value6[0] != null && value6[1] == null)
      return "Less";
    else if (value6[0] == null && value6[1] != null)
      return "Greater";
    else if (value6[0] == null && value6[1] == null)
      return 0;
  }
  function date(ms) {
    let MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], z = integer(Math.trunc(ms / 86400000)) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month10;
    if (mp < 10)
      month10 = mp + 3;
    else
      month10 = mp - 9;
    let year = yoe + era * 400 + Number(month10 <= 2);
    return `${day} ${MONTHS[integer(month10 - 1)]} ${year}`;
  }
  function length(days) {
    let days11 = integer(Math.floor(Math.max(days, 0))), plural = (n, word) => {
      if (equal(n, 1))
        return `1 ${word}`;
      else
        return `${n} ${word}s`;
    };
    if (days11 < 31)
      return plural(days11, "day");
    let months = integer(Math.floor((days11 + 1) / 30.4375));
    if (months < 12)
      return plural(months, "month");
    else
      return plural(Math.trunc(months / 12), "year");
  }
  function bare(person) {
    return person_id(person);
  }
  function status_rank(word) {
    let value12 = word;
    if (value12 === "online")
      return 0;
    else if (value12 === "idle")
      return 1;
    else if (value12 === "dnd")
      return 2;
    else
      return 3;
  }

  class Mutual {
    servers = [];
    friends = 0;
  }

  class Entry {
    id = "";
    name = "";
    since = void 0;
    status = 0;
    mutual = void 0;
    favorite = !1;
  }

  class Friends {
    host = new Host;
    started = !1;
    clock = new Clock;
    names = Object.create(null);
    since = Object.create(null);
    status = Object.create(null);
    servers = Object.create(null);
    mutual = Object.create(null);
    favorites = [];
    hidden = [];
    sent = Object.create(null);
    queue = [];
    asking = void 0;
    resting = !1;
    answers_unsaved = 0;
    settling = !1;
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.clock.$read(), this.mutual = this.host.get("mutual") ?? Object.create(null), this.favorites = this.host.get("favorites") ?? [], this.hidden = this.host.get("hidden") ?? [], this.$ask_lists(), this.$page();
    }
    $ask_lists() {
      for (let item13 of items([
        ["people.friends", "friends"],
        ["servers.list", "servers"],
        ["people.members", "members"]
      ])) {
        let method = item13[0], tag = item13[1];
        {
          let answer = this.host.ask(method, {}, tag);
          if (answer != null)
            this.$reply(tag, answer);
        }
      }
    }
    $entries() {
      return collect(map(iter(this.names), (arg15) => {
        let id = arg15[0], name = arg15[1];
        return Object.assign(new Entry, {
          id: clone(id),
          name: clone(name),
          since: get(this.since, id),
          status: get(this.status, id) ?? 3,
          mutual: map(get(this.mutual, id), (mutual) => len(mutual.servers)),
          favorite: contains(this.favorites, id) && this.host.boolean("add_favorized_category")
        });
      }));
    }
    $draw() {
      let sort = this.host.string("sort_by"), favorites_first = this.host.boolean("add_favorized_category"), entries = this.$entries(), ranked = order(entries, sort, this.host.boolean("sort_reverse"), favorites_first), positions = dictionary(map(iter(ranked).enumerate(), (arg16) => {
        let at = arg16[0], id = arg16[1];
        return [as_str(id), integer(at)];
      })), ordered_all = !equal(sort, "yapfast"), now = this.clock.$last(), seen = [];
      for (let item17 of items(entries)) {
        let entry = item17;
        insert(seen, clone(entry.id));
        let mark = PlaceMark.friend(entry.id);
        if (ordered_all || entry.favorite) {
          let at = get(positions, as_str(entry.id));
          if (at != null)
            mark = mark.$order(at);
        }
        if (this.host.boolean("add_hidden_category") && contains(this.hidden, entry.id))
          mark = mark.$hidden(!0);
        if (entry.favorite && this.host.boolean("favorite_badge"))
          mark = mark.$badge(MemberBadge.new_("", "warning").$icon("star"));
        let lines = [];
        {
          let value19, since;
          if (this.host.boolean("add_relationship_date") && (value19 = entry.since, value19 != null) && (since = value19, !0)) {
            let days = Math.trunc(saturating_sub(now, since) / DAY_MS), text20;
            if (equal(this.host.string("date_style"), "length"))
              text20 = length(days);
            else
              text20 = date(since);
            mark = mark.$badge(MemberBadge.new_(text20, "muted")), lines = append(lines, `Friends since ${date(since)} (${length(days)})`);
          }
        }
        {
          let value21, mutual;
          if (this.host.boolean("add_mutual_guild") && (value21 = get(this.mutual, entry.id), value21 != null) && (mutual = value21, !0)) {
            let count = len(mutual.servers);
            mark = mark.$badge(MemberBadge.new_((() => {
              if (equal(count, 1))
                return "1 server";
              else
                return `${count} servers`;
            })(), "muted"));
            let names = collect(iter(mutual.servers).filter_map((id) => map(get(this.servers, id), as_str)));
            if (!is_empty(names))
              lines = append(lines, `Mutual servers: ${names.join(", ")}`);
            if (mutual.friends > 0)
              lines = append(lines, `${mutual.friends} mutual friends`);
          }
        }
        if (!is_empty(lines))
          mark = mark.$tooltip(lines.join(`
`));
        let request = mark.$request().payload;
        if (equal(get(this.sent, entry.id), request))
          continue;
        if (is_empty(mark)) {
          if (remove(this.sent, entry.id) != null)
            clear2("Friend", entry.id).$done();
          continue;
        }
        mark.$send(), insert(this.sent, clone(entry.id), request);
      }
      let gone = collect(clone(filter(keys(this.sent), (id) => !contains(seen, id))));
      for (let item22 of items(gone)) {
        let id = item22;
        clear2("Friend", id).$done(), remove(this.sent, id);
      }
    }
    $wants_mutual() {
      return this.host.boolean("add_mutual_guild");
    }
    $fill_queue() {
      if (!this.$wants_mutual()) {
        this.queue = clear(this.queue);
        return;
      }
      let todo = collect(clone(filter(keys(this.names), (id) => !contains_key(this.mutual, id) && !contains(this.queue, id) && !equal(this.asking, id))));
      this.queue = extended(this.queue, todo), this.$pump();
    }
    $pump() {
      if (this.asking != null || this.resting)
        return;
      let value23 = pop_front(this.queue);
      if (value23 == null)
        return;
      let person = value23;
      this.asking = clone(person);
      let tag = `profile:${person}`;
      {
        let answer = this.host.ask("people.profile", { person }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value25 = tag;
        if (value25 === "friends") {
          let value26, friends;
          if ((value26 = answer, has(value26, "ok") && Array.isArray(value26.ok)) && (friends = value26.ok, !0)) {
            this.names = clear(this.names);
            for (let item27 of items(friends)) {
              let friend = item27, value28 = as_str(friend?.id);
              if (value28 == null)
                continue;
              let id29 = bare(value28), name = as_str(friend?.display_name) ?? as_str(friend?.name) ?? id29;
              {
                let value30, since;
                if ((value30 = as_u64(friend?.since), value30 != null) && (since = value30, !0))
                  insert(this.since, clone(id29), since);
              }
              insert(this.names, id29, name);
            }
            this.$draw(), this.$fill_queue(), this.$page();
          } else
            log_warn("the friends list didn't come");
        } else if (value25 === "members") {
          let value31, members;
          if ((value31 = answer, has(value31, "ok") && Array.isArray(value31.ok)) && (members = value31.ok, !0)) {
            for (let item32 of items(members)) {
              let member = item32;
              {
                let value33, person, word;
                if ((value33 = [as_str(member?.person), as_str(member?.presence)], value33[0] != null && value33[1] != null) && (person = value33[0], !0) && (word = value33[1], !0))
                  entry(this.status, bare(person)).$or_insert_with(() => status_rank(word));
              }
            }
            this.$draw(), this.$page();
          }
        } else if (value25 === "servers") {
          let value34, servers;
          if ((value34 = answer, has(value34, "ok") && Array.isArray(value34.ok)) && (servers = value34.ok, !0))
            this.servers = dictionary(iter(servers).filter_map((server) => {
              try {
                return [
                  bare(requireValue(as_str(server?.id))),
                  requireValue(as_str(server?.name))
                ];
              } catch (error) {
                return propagate(error);
              }
            })), this.$draw();
        } else {
          let value35 = strip_prefix(tag, "profile:");
          if (value35 == null)
            return;
          let person = value35;
          if (equal(this.asking, person))
            this.asking = void 0;
          {
            let value36 = answer;
            if (has(value36, "ok")) {
              let profile = value36.ok;
              {
                let servers = map(as_array(profile?.mutual_servers), (list) => collect(iter(list).filter_map((server) => map(as_str(server?.id), bare)))) ?? [];
                insert(this.mutual, person, Object.assign(new Mutual, {
                  servers,
                  friends: as_u64(profile?.mutual_friends) ?? 0
                }));
                {
                  let since = as_u64(profile?.friend_since_ms);
                  if (since != null)
                    entry(this.since, person).$or_insert(since);
                }
                if (this.answers_unsaved += 1, this.answers_unsaved >= 10 || is_empty(this.queue))
                  this.answers_unsaved = 0, this.host.put("mutual", this.mutual);
                this.$draw();
              }
            } else if (value36 === "unsupported") {
              this.queue = clear(this.queue), log_warn("people.profile is unsupported here; mutual servers need it");
              return;
            } else
              log_warn(`couldn't read a profile: ${format(value36, "?")}`);
          }
          if (!is_empty(this.queue)) {
            this.resting = !0;
            let gap = integer(Math.max(this.host.number("lookup_seconds"), 1) * 1000);
            timers_after(gap, "next");
          }
          this.$page();
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $toggle(action, target) {
      let person = bare(target), value38 = clone(get(this.names, person));
      if (value38 == null) {
        toast("They aren't on your friends list.");
        return;
      }
      let name = value38;
      if (equal(action, "favorite")) {
        let was = contains(this.favorites, person);
        if (retain(this.favorites, (id) => !equal(id, person)), !was)
          this.favorites = append(this.favorites, clone(person)), retain(this.hidden, (id) => !equal(id, person));
        toast((() => {
          if (was)
            return `${name} is not a favorite any more.`;
          else
            return `${name} is a favorite now.`;
        })());
      } else {
        let was = contains(this.hidden, person);
        if (retain(this.hidden, (id) => !equal(id, person)), !was)
          this.hidden = append(this.hidden, clone(person)), retain(this.favorites, (id) => !equal(id, person));
        toast((() => {
          if (was)
            return `${name} is back on your friends list.`;
          else
            return `${name} is hidden from your friends list. Show them again in the plugin's settings.`;
        })());
      }
      this.$save(), this.$draw(), this.$page();
    }
    $save() {
      this.host.put("favorites", this.favorites), this.host.put("hidden", this.hidden);
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = [
        row([
          muted("Orders the friends page and adds to each friend's row. Online, All, Pending and the search are Yapfast's own.")
        ]),
        row([caption("Sorting")]),
        form(["sort_by", "sort_reverse", "add_favorized_category", "favorite_badge", "add_hidden_category"]),
        row([caption("On each friend")]),
        form(["add_relationship_date", "date_style", "add_mutual_guild", "lookup_seconds"])
      ], friends = len(this.names), shown_hidden = collect(filter(iter(this.hidden), (id) => contains_key(this.names, id))), shown_favorites = collect(filter(iter(this.favorites), (id) => contains_key(this.names, id)));
      rows = append(rows, row([caption(`Your friends · ${friends}`)]));
      let online = filter(iter(this.status), (arg39) => {
        let id = arg39[0];
        return arg39[1] < 3 && contains_key(this.names, id);
      }).count();
      if (rows = append(rows, row([
        muted(`${online} around now, ${len(shown_favorites)} favorites, ${len(shown_hidden)} hidden.`)
      ])), this.$wants_mutual()) {
        let done = filter(keys(this.names), (id) => contains_key(this.mutual, id)).count();
        rows = append(rows, row([
          setting(`Mutual servers: ${done} of ${friends} friends looked up`, "Asked one friend at a time and kept. Look up again to read every friend's servers anew.", small(secondary("relookup", "Look up again")))
        ]));
      }
      if (!is_empty(shown_favorites)) {
        let items = map(iter(shown_favorites), (id) => row([
          list_row("", this.names[id], "", !0, [
            small(secondary(`unfavorite:${id}`, "Remove"))
          ])
        ]));
        rows = extended(rows, group("Favorites", items));
      }
      if (!is_empty(shown_hidden)) {
        let items = map(iter(shown_hidden), (id) => row([
          list_row("", this.names[id], "", !0, [small(secondary(`show:${id}`, "Show"))])
        ]));
        rows = extended(rows, group("Hidden friends", items));
      }
      set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start(), this.clock.$read();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.sent = clear(this.sent), this.$draw(), this.$fill_queue(), this.$page();
      for (let item40 of items(answers.replies)) {
        let tag = item40[0], answer = item40[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      this.$start();
      {
        let value41 = as_str(to_string(event.kind));
        if (value41 === "presence") {
          let payload = event.payload, value42 = [as_str(payload?.person), as_str(payload?.presence)];
          if (!(value42[0] != null && value42[1] != null))
            return;
          let person = value42[0], word = value42[1], person43 = bare(person), rank = status_rank(word);
          if (!equal(insert(this.status, clone(person43), rank), rank) && contains_key(this.names, person43) && equal(this.host.string("sort_by"), "status") && !this.settling)
            this.settling = !0, timers_after(SETTLE_MS, "settle");
        } else if (value41 === "relationship_add" || value41 === "relationship_remove")
          this.$ask_lists();
      }
      return;
    }
    $timer(_ctx, tag) {
      this.$start(), this.clock.$read();
      {
        let value44 = tag;
        if (value44 === "next")
          this.resting = !1, this.$pump();
        else if (value44 === "settle")
          this.settling = !1, this.$draw();
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value45 = input;
        if (value45?.kind === "menu" && (() => {
          let { action, target } = value45;
          return equal(action, "favorite") || equal(action, "hide");
        })()) {
          let { action, target } = value45;
          this.$toggle(action, target);
        } else if (value45?.kind === "widget" && (() => {
          let { slot, id } = value45;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id } = value45;
          if (equal(id, "#opened"))
            this.$page();
          else if (equal(id, "relookup"))
            this.mutual = clear(this.mutual), this.host.put("mutual", this.mutual), this.sent = clear(this.sent), this.$draw(), this.$fill_queue(), this.$page();
          else {
            let person = strip_prefix(id, "show:");
            if (person != null)
              retain(this.hidden, (hidden) => !equal(hidden, person)), this.$save(), this.$draw(), this.$page();
            else {
              let person = strip_prefix(id, "unfavorite:");
              if (person != null)
                retain(this.favorites, (favorite) => !equal(favorite, person)), this.$save(), this.$draw(), this.$page();
            }
          }
        }
      }
    }
  }
  var plugin = new Friends;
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
