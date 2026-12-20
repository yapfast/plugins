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

  // packages/friend-notifications/main.js
  var exports_main = {};
  __export(exports_main, {
    Friends: () => Friends,
    SECTIONS: () => SECTIONS,
    clock: () => clock,
    status_words: () => status_words,
    time_of_day: () => time_of_day,
    words_for: () => words_for
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/friend-notifications/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.friend-notifications",
    name: "Friend Notifications",
    version: "1.0.1",
    description: "Tells you when the people you pick come online, go idle, go do-not-disturb or go offline, as a system notification, a toast or both, with your own words. Pick people from their menu or list their IDs in settings. A port of BetterDiscord's FriendNotifications.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/friend-notifications",
    source: "https://github.com/yapfast/plugins/tree/main/packages/friend-notifications",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:presence",
        "menu",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "notifications",
        "storage"
      ]
    },
    menus: [
      {
        target: "user",
        icon: "bell",
        label: "Notify me of their status",
        action: "watch"
      }
    ],
    commands: [
      {
        name: "friend-notifications",
        description: "Open the timelog of status changes, and who you observe"
      }
    ],
    settings: [
      {
        key: "friends_anywhere",
        type: "bool",
        label: "Friends wherever they are",
        description: "Off, only people in the conversation on screen are told about.",
        default: !0
      },
      {
        key: "everyone",
        type: "bool",
        label: "Everyone, not only the people listed",
        description: "Noisy in a big server.",
        default: !1
      },
      {
        key: "online",
        type: "bool",
        label: "Online",
        default: !0
      },
      {
        key: "idle",
        type: "bool",
        label: "Idle",
        default: !1
      },
      {
        key: "dnd",
        type: "bool",
        label: "Do Not Disturb",
        default: !1
      },
      {
        key: "offline",
        type: "bool",
        label: "Offline",
        default: !0
      },
      {
        key: "how",
        type: "select",
        label: "Tell me with",
        default: "both",
        options: [
          {
            value: "notify",
            label: "A system notification"
          },
          {
            value: "toast",
            label: "A toast in Yapfast"
          },
          {
            value: "both",
            label: "Both"
          }
        ]
      },
      {
        key: "words",
        type: "string",
        label: "Message",
        description: "$user is their name and $status their new status ({user} and {status} work too).",
        default: "$user changed status to '$status'",
        max_length: 200
      },
      {
        key: "words_online",
        type: "string",
        label: "Online message",
        description: "Empty uses Message.",
        default: "",
        max_length: 200,
        placeholder: "$user changed status to '$status'"
      },
      {
        key: "words_idle",
        type: "string",
        label: "Idle message",
        description: "Empty uses Message.",
        default: "",
        max_length: 200,
        placeholder: "$user changed status to '$status'"
      },
      {
        key: "words_dnd",
        type: "string",
        label: "Do Not Disturb message",
        description: "Empty uses Message.",
        default: "",
        max_length: 200,
        placeholder: "$user changed status to '$status'"
      },
      {
        key: "words_offline",
        type: "string",
        label: "Offline message",
        description: "Empty uses Message.",
        default: "",
        max_length: 200,
        placeholder: "$user changed status to '$status'"
      },
      {
        key: "show_timestamp",
        type: "bool",
        label: "Adds the Timestamp",
        default: !1,
        description: "The time of the change before the line."
      },
      {
        key: "quiet",
        type: "integer",
        label: "Quiet time per person",
        default: 60,
        min: 0,
        max: 3600,
        description: "Seconds before the same person is told about again."
      },
      {
        key: "toast_seconds",
        type: "integer",
        label: "Toast time",
        default: 5,
        min: 1,
        max: 60,
        description: "Seconds a toast stays on screen."
      },
      {
        key: "people",
        type: "list",
        label: "People",
        description: "Kept for older versions: moved once into People on the plugin's page.",
        max_rows: 200,
        fields: [
          {
            key: "id",
            type: "string",
            label: "User ID",
            pattern: "[0-9]{15,21}",
            pattern_message: "A Discord user ID: 15 to 21 digits."
          },
          {
            key: "name",
            type: "string",
            label: "Name to use",
            max_length: 64
          },
          {
            key: "on",
            type: "bool",
            label: "On",
            default: !0
          }
        ],
        when: {
          show: [
            {
              setting: "online",
              is: !0
            },
            {
              setting: "online",
              is: !1
            }
          ]
        }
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
  var as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0;
  var is_object = object;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var and = (x, y) => x == null ? void 0 : y;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  class Pattern {
    constructor(source) {
      this.source = source, this.flags = "";
    }
    $case_insensitive(yes) {
      if (yes)
        this.flags += "i";
      return this;
    }
    $multi_line(yes) {
      if (yes)
        this.flags += "m";
      return this;
    }
    $dot_matches_new_line(yes) {
      if (yes)
        this.flags += "s";
      return this;
    }
    $size_limit(limit) {
      return this.limit = limit, this;
    }
    $build() {
      if (this.source.length > (this.limit ?? 65536))
        return error("Pattern too long");
      try {
        return this.re = new RegExp(this.source.replace(/^\(\?i\)/, ""), this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g"), this;
      } catch (e) {
        return error(String(e));
      }
    }
    $is_match(text) {
      return this.re.lastIndex = 0, this.re.test(text);
    }
    $replace_all(text, replacement) {
      return text.replace(this.re, replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n));
    }
    $find_iter(text) {
      return iter([...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        $start: () => m.index,
        $end: () => m.index + m[0].length
      })));
    }
    $captures(text) {
      return this.re.lastIndex = 0, this.re.exec(text) ?? void 0;
    }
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
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }

  // kit/text.js
  function fill(template, values) {
    let out = "", rest = template;
    {
      let value3, open;
      while ((value3 = find(rest, "{"), value3 != null) && (open = value3, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0);
        {
          let value4 = find(after, "}");
          if (value4 != null) {
            let close = value4;
            {
              let name = after.slice(0, close);
              {
                let value5 = find(iter(values), (arg6) => {
                  let key = arg6[0];
                  return equal(key, name);
                });
                if (value5 != null) {
                  let value = value5[1];
                  out += value;
                } else if (value5 == null)
                  out = append(out, "{"), out += name, out = append(out, "}");
              }
              rest = after.slice(close + 1, void 0);
            }
          } else if (value4 == null)
            out += rest.slice(open, void 0), rest = "";
        }
      }
    }
    return out += rest, out;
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }
  class Toast {
    text = "";
    title = "";
    from = "";
    avatar = "";
    person = "";
    icon = "";
    room = "";
    message = "";
    id = "";
    key = "";
    timeout_ms = void 0;
    sticky = !1;
    static LONGEST_MS = 60000;
    static new_(text72) {
      return Object.assign(new Toast, { text: text72 });
    }
    $title(title73) {
      return this.title = title73, this;
    }
    $from(from) {
      return this.from = from, this;
    }
    $avatar(avatar) {
      return this.avatar = avatar, this;
    }
    $person(person) {
      return this.person = person, this;
    }
    $icon(icon) {
      return this.icon = icon, this;
    }
    $room(room) {
      return this.room = room, this;
    }
    $message(message) {
      return this.message = message, this;
    }
    $id(id) {
      return this.id = id, this;
    }
    $key(key) {
      return this.key = key, this;
    }
    $timeout_ms(ms) {
      return this.timeout_ms = Math.min(ms, Toast.LONGEST_MS), this;
    }
    $sticky() {
      return this.sticky = !0, this;
    }
    $payload() {
      let payload = { text: clip(this.text, 400) };
      for (let item74 of items([
        ["title", this.title, 120],
        ["from", this.from, 160],
        ["avatar", this.avatar, 2048],
        ["person", this.person, 64],
        ["room", this.room, 200],
        ["id", this.id, 200],
        ["key", this.key, 128]
      ])) {
        let name = item74[0], value = item74[1], most = item74[2];
        if (!is_empty(value.trim()))
          payload[name] = clip(value, most);
      }
      if (is_icon(this.icon))
        payload.icon = this.icon;
      if (!is_empty(this.message) && !is_empty(this.room))
        payload.message = this.message;
      {
        let ms = this.timeout_ms;
        if (ms != null)
          payload.timeout_ms = ms;
      }
      if (this.sticky)
        payload.sticky = !0;
      return payload;
    }
    $show() {
      post("ui.toast", this.$payload());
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

  // packages/friend-notifications/main.js
  var SECTIONS = [
    ["Who", ["friends_anywhere", "everyone"]],
    ["Statuses", ["online", "idle", "dnd", "offline"]],
    ["Notification", ["how", "words", "show_timestamp", "quiet", "toast_seconds"]],
    ["Message per status", ["words_online", "words_idle", "words_dnd", "words_offline"]]
  ];
  function words_for(template, user, status) {
    let words = template;
    for (let item1 of items([
      ["$user", user],
      ["$status", status]
    ])) {
      let name = item1[0], value = item1[1];
      for (let item2 of items([`'${name}'`, `'${name}`, `${name}'`]))
        words = replace(words, item2, name);
      words = replace(words, name, value);
    }
    return fill(words, [
      ["user", user],
      ["status", status]
    ]);
  }
  function clock(at, offset_minutes) {
    return `[${time_of_day(at, offset_minutes)}]`;
  }
  function time_of_day(at, offset_minutes) {
    let seconds = integer(Math.trunc(at / 1000)) + offset_minutes * 60, day = rem_euclid(seconds, 86400);
    return `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc(day % 3600 / 60), "02")}:${format(day % 60, "02")}`;
  }
  function status_words(status) {
    let value3 = status;
    if (value3 === "online")
      return "online";
    else if (value3 === "idle")
      return "idle";
    else if (value3 === "dnd")
      return "do not disturb";
    else if (value3 === "offline")
      return "offline";
    else
      return value3;
  }

  class Friends {
    host = new Host;
    people = Picker.default_();
    names = Object.create(null);
    avatars = Object.create(null);
    last = Object.create(null);
    recent = [];
    offset = 0;
    static default_() {
      return Object.assign(new Friends, {
        host: new Host,
        people: Picker.named("observed").$fixed(!0).$labels(Object.assign(Labels.default_(), {
          list: "People",
          empty_only: "Nobody yet. Add someone here or from their menu's Notify me of their status."
        })),
        names: Object.create(null),
        avatars: Object.create(null),
        last: Object.create(null),
        recent: [],
        offset: 0
      });
    }
    $remember_avatar(person, value) {
      let value4, avatar;
      if ((value4 = filter(as_str(value?.avatar), (avatar) => starts_with(avatar, "https://")), value4 != null) && (avatar = value4, !0)) {
        if (len(this.avatars) > 400)
          this.avatars = clear(this.avatars);
        insert(this.avatars, person, avatar);
      }
    }
    $listed() {
      return dictionary(map(iter(this.people.people.people), (person) => [clone(person.id), clone(person.name)]));
    }
    $migrate() {
      try {
        migrate(this.host, "people", "observed", (old) => {
          try {
            let rows = requireValue(as_array(old));
            return { allow: !0, people: collect(map(filter(iter(rows).filter_map((row) => as_object(row)), (row) => flag(row, "on", !0) && !is_empty(field(row, "id"))), (row) => ({ id: field(row, "id"), name: field(row, "name") }))) };
          } catch (error) {
            return propagate(error);
          }
        }), this.people.$load(this.host);
        {
          let value5, picked;
          if ((value5 = this.host.get("picked"), value5 != null) && (picked = value5, !0)) {
            for (let item6 of items(picked)) {
              let id = item6[0], name = item6[1];
              this.people.$add_from_menu(this.host, id, name);
            }
            this.host.remove("picked");
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $page() {
      let rows = this.people.$rows("Whose status changes you're told about.");
      rows = extended(rows, sections(SECTIONS)), set_slot("settings.page", tree(rows));
    }
    $tell(person, status, at) {
      let name = otherwise(otherwise(clone(filter(get(this.$listed(), person), (name) => !is_empty(name))), () => clone(get(this.names, person))), () => `User ${person}`), own = this.host.string(`words_${status}`), template7;
      if (is_empty(own.trim()))
        template7 = this.host.string("words");
      else
        template7 = own;
      let bare = words_for(template7, name, status_words(status)), stamped = this.host.boolean("show_timestamp"), words8;
      if (stamped)
        words8 = `${clock(at, this.offset)} ${bare}`;
      else
        words8 = clone(bare);
      let how = this.host.string("how");
      if (!equal(how, "toast"))
        post("notify.send", { text: words8 });
      if (!equal(how, "notify")) {
        let avatar = clone(get(this.avatars, person)) ?? "", seconds = integer(clamp(this.host.integer("toast_seconds"), 1, 60)), toast = Toast.new_(bare).$timeout_ms(seconds * 1000);
        if (stamped)
          toast = toast.$from(time_of_day(at, this.offset));
        if (is_empty(avatar))
          toast = toast.$person(person);
        else
          toast = toast.$avatar(avatar);
        toast.$show();
      }
      if (this.recent = append(this.recent, [at, person, bare]), len(this.recent) > 20)
        remove(this.recent, 0);
      insert(this.last, person, at);
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      if (equal(tag, "locale")) {
        {
          let value10, value;
          if ((value10 = answer, has(value10, "ok")) && (value = value10.ok, !0))
            this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
        }
        return;
      }
      let value11 = strip_prefix(tag, "name:");
      if (value11 == null)
        return;
      let rest = value11, value12 = split_once(rest, "|") ?? [rest, "online|0"], person = value12[0], status_at = value12[1], value13 = split_once(status_at, "|") ?? [status_at, "0"], status = value13[0], at = value13[1];
      {
        let value14, value;
        if ((value14 = answer, has(value14, "ok")) && (value = value14.ok, !0)) {
          this.$remember_avatar(person, value);
          {
            let value15, name;
            if ((value15 = as_str(value?.display_name) ?? as_str(value?.name), value15 != null) && (name = value15, !0))
              insert(this.names, person, name);
          }
        }
      }
      this.$tell(person, status, parse(at) ?? 0);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$migrate(), this.$page(), this.$ask("app.locale", {}, "locale");
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item16 of items(answers.replies)) {
        let tag = item16[0], answer = item16[1];
        if (this.people.$answered(tag, answer))
          redraw = !0;
        else
          this.$reply(tag, answer);
      }
      if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      if (!equal(to_string(event.kind), "presence"))
        return;
      let payload = event.payload, value17 = [as_str(payload?.person), as_str(payload?.presence)];
      if (!(value17[0] != null && value17[1] != null))
        return;
      let person = value17[0], status = value17[1];
      {
        let value18, name;
        if ((value18 = filter(as_str(payload?.name), (name) => !is_empty(name)), value18 != null) && (name = value18, !0))
          insert(this.names, person, name);
      }
      this.$remember_avatar(person, payload);
      let name = clone(get(this.names, person)) ?? "";
      if (!is_empty(name)) {
        let avatar = clone(get(this.avatars, person)) ?? "";
        this.people.$seen(person, name, avatar);
      }
      if (equal(payload?.friend, !0) && !this.host.boolean("friends_anywhere") && event.room == null)
        return;
      let listed = this.$listed();
      if (!this.host.boolean("everyone") && !contains_key(listed, person))
        return;
      if (!this.host.boolean(status))
        return;
      let quiet = integer(Math.max(this.host.integer("quiet"), 0)) * 1000;
      if (is_some_and(get(this.last, person), (last) => saturating_sub(event.at, last) < quiet))
        return;
      if (is_some_and(get(listed, person), (name19) => !is_empty(name19)) || contains_key(this.names, person))
        this.$tell(person, status, event.at);
      else {
        let tag = `name:${person}|${status}|${event.at}`;
        this.$ask("people.get", { person }, tag);
      }
      return;
    }
    $input(_ctx, input) {
      let value20 = input;
      if (value20?.kind === "menu" && (() => {
        let { action, target } = value20;
        return equal(action, "watch");
      })()) {
        let { action, target } = value20;
        if (this.people.$remove(this.host, target))
          toast("You won't be told about their status any more");
        else {
          let name = clone(get(this.names, target)) ?? "";
          this.people.$add_from_menu(this.host, target, name), toast("You'll be told when their status changes");
        }
        this.$page();
      } else if (value20?.kind === "widget" && (() => {
        let { slot, id, value } = value20;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value20;
        if (equal(id, "#opened"))
          this.people.$refresh(this.host), this.$page();
        else if (this.people.$input(this.host, id, value) || this.people.$take_redraw())
          this.$page();
      }
    }
    $command(_ctx, _command) {
      let rows = [row([title("Status timelog")])];
      if (is_empty(this.recent))
        rows = append(rows, row([
          empty_state("users", "Nothing yet", "Status changes you're told about are listed here.")
        ]));
      else
        rows = extended(rows, map(iter(this.recent).rev(), (arg21) => {
          let at = arg21[0], person = arg21[1], words = arg21[2], avatar = map(get(this.avatars, person), as_str) ?? "", row2 = list_row(avatar, words, time_of_day(at, this.offset), !0, []);
          return row2.width = 32, row([row2]);
        }));
      let listed = this.$listed();
      if (!is_empty(listed)) {
        rows = append(rows, row([divider()]));
        let people = map(iter(listed), (arg22) => {
          let id = arg22[0], name = arg22[1], name23;
          if (is_empty(name))
            name23 = clone(get(this.names, id)) ?? "";
          else
            name23 = clone(name);
          let avatar = map(get(this.avatars, id), as_str) ?? "", name24;
          if (is_empty(name23))
            name24 = `User ${id}`;
          else
            name24 = name23;
          let row2 = list_row(avatar, name24, "", !0, []);
          return row2.width = 32, row([row2]);
        });
        rows = extended(rows, group(`Observed · ${len(listed)}`, people));
      }
      return dialog(tree(rows)), "none";
    }
  }
  var plugin = Friends.default_();
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
