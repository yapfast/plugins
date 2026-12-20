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

  // packages/last-message-date/main.js
  var exports_main = {};
  __export(exports_main, {
    Civil: () => Civil,
    DAYS: () => DAYS,
    KEPT: () => KEPT,
    Kept: () => Kept,
    Last: () => Last,
    LastMessageDate: () => LastMessageDate,
    Look: () => Look,
    MONTHS: () => MONTHS,
    Options: () => Options,
    Style: () => Style,
    ago: () => ago,
    bare: () => bare,
    civil: () => civil,
    date_text: () => date_text,
    exact_text: () => exact_text,
    found_rows: () => found_rows,
    key: () => key,
    line_text: () => line_text,
    newest: () => newest,
    readable: () => readable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/last-message-date/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.last-message-date",
    name: "Last Message Date",
    version: "1.0.2",
    description: "Shows when someone last wrote in this server or DM, on their profile: the date of their last message (a press opens it), the channel it was in and a snippet if you like. It asks Discord's search once when you open a full profile and keeps the answer, because Discord limits searches. A port of BetterDiscord's LastMessageDate.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/last-message-date",
    source: "https://github.com/yapfast/plugins/tree/main/packages/last-message-date",
    script: "plugin.js",
    limits: { memory_pages: 64, storage_bytes: 262144 },
    activation: { on: ["startup", "event:profile_open", "event:message_create", "event:message_delete"] },
    permissions: { capabilities: ["people.read", "messages.search", "messages.read", "servers.read", "storage"] },
    settings: [
      { key: "full", type: "bool", label: "On the full profile", description: "Look up and show their last message when the full profile (or the profile beside a DM) opens. This is the original's User Profile Modal.", default: !0 },
      {
        key: "card",
        type: "select",
        label: "On the small card",
        description: "The original's User Popouts. Like the original, it searches as soon as a card opens; Discord limits how often it can be searched, so a press-to-look-up button is a choice too.",
        default: "auto",
        options: [{ value: "off", label: "Not shown" }, { value: "button", label: "A button to look it up" }, { value: "auto", label: "Look up automatically" }]
      },
      { key: "title", type: "string", label: "Section title", default: "Last sent Message", max_length: 40 },
      {
        key: "date_format",
        type: "select",
        label: "Date format",
        default: "mdy_mon",
        options: [
          { value: "mdy_mon", label: "Mar 13, 2024" },
          { value: "dmy_mon", label: "13 Mar 2024" },
          { value: "dmy_long", label: "13 March 2024" },
          { value: "mdy_long", label: "March 13, 2024" },
          { value: "dmy_dot", label: "13.03.2024" },
          { value: "dmy_slash", label: "13/03/2024 (day first)" },
          { value: "mdy_slash", label: "03/13/2024 (month first)" },
          { value: "iso", label: "2024-03-13" }
        ]
      },
      { key: "weekday", type: "bool", label: "Weekday before the date", default: !1 },
      {
        key: "time",
        type: "select",
        label: "Time of day",
        default: "off",
        options: [{ value: "off", label: "Date only" }, { value: "h24", label: "24-hour (14:05)" }, { value: "h12", label: "12-hour (2:05 PM)" }]
      },
      {
        key: "relative",
        type: "select",
        label: "How long ago",
        default: "off",
        options: [{ value: "off", label: "Not shown" }, { value: "after", label: "After the date" }, { value: "only", label: "Instead of the date" }]
      },
      { key: "channel", type: "bool", label: "Name the channel under the date", description: "The original names it in a tooltip, which is kept either way.", default: !1 },
      { key: "snippet", type: "bool", label: "Show the start of the message", default: !1 },
      { key: "snippet_length", type: "integer", label: "Snippet length", description: "Characters of the message shown.", default: 80, min: 10, max: 300, when: { show: { setting: "snippet", is: !0 } } },
      {
        key: "keep",
        type: "select",
        label: "Keep a lookup for",
        description: "Opening their profile again within this time shows the kept date and asks Discord nothing.",
        default: "30",
        options: [{ value: "5", label: "5 minutes" }, { value: "30", label: "30 minutes" }, { value: "120", label: "2 hours" }, { value: "0", label: "Until Yapfast closes" }]
      },
      { key: "live", type: "bool", label: "Keep kept dates current", description: "A new message from someone with a kept date replaces it, and a deleted last message clears it, as the original does.", default: !0 }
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
  var failed = (x) => has(x, "failure");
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
  var is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has, first = (x) => x?.[0];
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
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
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  function trim_start_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.startsWith(p))
        x = x.slice(p.length);
      return x;
    }
    let i = 0;
    while (i < x.length && test(p, x[i]))
      i++;
    return x.slice(i);
  }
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
  var rsplit = (x, p) => split(x, p).rev(), split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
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
  var server_id = discord_server_id;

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
  function heading(text4) {
    return cell("heading", text4);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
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
  function icon_muted(icon, words) {
    return with_icon(muted(words), icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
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

  // packages/last-message-date/main.js
  var KEPT = 200;
  function bare(id) {
    return otherwise(discord_id(id), () => rsplit(id, ":").next() ?? id);
  }
  function civil(ms, offset_minutes) {
    let seconds = Math.trunc(integer(ms) / 1000) + offset_minutes * 60, days = div_euclid(seconds, 86400), rest = rem_euclid(seconds, 86400), z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = integer(doy - Math.trunc((153 * mp + 2) / 5) + 1), month = integer((() => {
      if (mp < 10)
        return mp + 3;
      else
        return mp - 9;
    })());
    return Object.assign(new Civil, {
      year: yoe + era * 400 + Number(month <= 2),
      month,
      day,
      weekday: integer(rem_euclid(days + 4, 7)),
      hour: integer(Math.trunc(rest / 3600)),
      minute: integer(Math.trunc(rest % 3600 / 60))
    });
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
  ], DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function date_text(at, style) {
    let c = civil(at, style.offset_minutes), month = MONTHS[integer(c.month - 1)], text1;
    {
      let value2 = as_str(style.date);
      if (value2 === "dmy_mon")
        text1 = `${c.day} ${month.slice(0, 3)} ${c.year}`;
      else if (value2 === "dmy_long")
        text1 = `${c.day} ${month} ${c.year}`;
      else if (value2 === "mdy_long")
        text1 = `${month} ${c.day}, ${c.year}`;
      else if (value2 === "dmy_dot")
        text1 = `${format(c.day, "02")}.${format(c.month, "02")}.${c.year}`;
      else if (value2 === "dmy_slash")
        text1 = `${format(c.day, "02")}/${format(c.month, "02")}/${c.year}`;
      else if (value2 === "mdy_slash")
        text1 = `${format(c.month, "02")}/${format(c.day, "02")}/${c.year}`;
      else if (value2 === "iso")
        text1 = `${c.year}-${format(c.month, "02")}-${format(c.day, "02")}`;
      else
        text1 = `${month.slice(0, 3)} ${c.day}, ${c.year}`;
    }
    if (style.weekday)
      text1 = `${DAYS[integer(c.weekday)].slice(0, 3)}, ${text1}`;
    {
      let value3 = as_str(style.time);
      if (value3 === "h24")
        text1 += `, ${format(c.hour, "02")}:${format(c.minute, "02")}`;
      else if (value3 === "h12") {
        let hour4;
        if (equal(c.hour % 12, 0))
          hour4 = 12;
        else
          hour4 = c.hour % 12;
        text1 += `, ${hour4}:${format(c.minute, "02")} ${(() => {
          if (c.hour < 12)
            return "AM";
          else
            return "PM";
        })()}`;
      }
    }
    return text1;
  }
  function exact_text(at, offset_minutes) {
    let c = civil(at, offset_minutes);
    return `${DAYS[integer(c.weekday)]}, ${c.day} ${MONTHS[integer(c.month - 1)]} ${c.year}, ${format(c.hour, "02")}:${format(c.minute, "02")}`;
  }
  function ago(at, now) {
    let seconds = Math.trunc(saturating_sub(now, at) / 1000), value6 = (() => {
      let value5 = seconds;
      if (value5 >= 0 && value5 <= 59)
        return "just now";
      else if (value5 >= 60 && value5 <= 3599)
        return [Math.trunc(seconds / 60), "minute"];
      else if (value5 >= 3600 && value5 <= 86399)
        return [Math.trunc(seconds / 3600), "hour"];
      else if (value5 >= 86400 && value5 <= 2591999)
        return [Math.trunc(seconds / 86400), "day"];
      else if (value5 >= 2592000 && value5 <= 31535999)
        return [Math.trunc(seconds / 2592000), "month"];
      else
        return [Math.trunc(seconds / 31536000), "year"];
    })(), count = value6[0], unit = value6[1];
    return `${count} ${unit}${(() => {
      if (equal(count, 1))
        return "";
      else
        return "s";
    })()} ago`;
  }
  function line_text(at, now, style) {
    let value7 = as_str(style.relative);
    if (value7 === "only" && (() => now > 0)())
      return ago(at, now);
    else if (value7 === "after" && (() => now > 0)())
      return `${date_text(at, style)} (${ago(at, now)})`;
    else
      return date_text(at, style);
  }
  function found_rows(found, options, now, room_name) {
    let rows = [row([heading(options.title)])];
    {
      let value8 = found;
      if (value8 === "Nothing")
        rows = append(rows, row([
          tip(icon_muted("calendar", "---"), "They have no message here that Discord's search found")
        ]));
      else if (value8?.variant === "Message") {
        let last = value8.data;
        {
          let place = room_name ?? "", tip9;
          if (is_empty(place))
            tip9 = exact_text(last.at, options.style.offset_minutes);
          else
            tip9 = `${place}, ${exact_text(last.at, options.style.offset_minutes)}`;
          if (rows = append(rows, row([
            glyph("calendar", "normal"),
            tip(link("open", line_text(last.at, now, options.style)), `${tip9}. Press to show the message`),
            at_end(small(tip(icon_button("refresh", "refresh", "Look up again"), "Ask Discord again")))
          ])), options.channel && !is_empty(place))
            rows = append(rows, row([
              icon_muted((() => {
                if (starts_with(place, "#"))
                  return "hash";
                else
                  return "message";
              })(), trim_start_matches(place, "#"))
            ]));
          if (options.snippet && !is_empty(last.body.trim())) {
            let one_line = collect(split_whitespace(last.body)).join(" ");
            rows = append(rows, row([muted(clip(one_line, Math.max(options.snippet_length, 1)))]));
          }
        }
      }
    }
    return rows;
  }
  function newest(page, person) {
    try {
      return map(find(iter(requireValue(as_array(page?.hits))), (hit) => is_none_or(as_str(hit?.author), (author) => equal(bare(author), bare(person)))), (hit) => Object.assign(new Last, {
        room: as_str(hit?.room) ?? "",
        message: as_str(hit?.message) ?? "",
        at: as_u64(hit?.at) ?? 0,
        body: as_str(hit?.body) ?? ""
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function readable(text) {
    let out = "", rest = text;
    {
      let value10, open;
      while ((value10 = find(rest, "<"), value10 != null) && (open = value10, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value11 = filter(find(after, ">"), (close) => close <= 64);
        if (value11 == null) {
          out = append(out, "<"), rest = after;
          continue;
        }
        let close = value11, inside = after.slice(0, close), digits = (s) => !is_empty(s) && bytes(s).all((b) => is_ascii_digit(b)), replaced12;
        if (is_some_and(strip_prefix(inside, "@&"), digits))
          replaced12 = "@role";
        else if (is_some_and(map(strip_prefix(inside, "@"), (id) => strip_prefix(id, "!") ?? id), digits))
          replaced12 = "@user";
        else if (is_some_and(strip_prefix(inside, "#"), digits))
          replaced12 = "#channel";
        else {
          let value13, emoji;
          if ((value13 = otherwise(strip_prefix(inside, "a:"), () => strip_prefix(inside, ":")), value13 != null) && (emoji = value13, !0))
            replaced12 = map(filter(split_once(emoji, ":"), (arg15) => {
              let name = arg15[0], id = arg15[1];
              return !is_empty(name) && digits(id);
            }), (arg14) => `:${arg14[0]}:`);
          else if (is_some_and(and_then(strip_prefix(inside, "t:"), (s) => split(s, ":").next()), digits))
            replaced12 = "a time";
          else
            replaced12 = void 0;
        }
        {
          let value16 = replaced12;
          if (value16 != null)
            out += value16;
          else if (value16 == null)
            out = append(out, "<"), out += inside, out = append(out, ">");
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }
  function key(place, person) {
    return `${place}|${bare(person)}`;
  }

  class Civil {
    year = 0;
    month = 0;
    day = 0;
    weekday = 0;
    hour = 0;
    minute = 0;
  }

  class Style {
    date = "";
    weekday = !1;
    time = "";
    relative = "";
    offset_minutes = 0;
    static default_() {
      return Object.assign(new Style, {
        date: "mdy_mon",
        weekday: !1,
        time: "off",
        relative: "off",
        offset_minutes: 0
      });
    }
  }

  class Last {
    room = "";
    message = "";
    at = 0;
    body = "";
  }

  class Look {
    place = "";
    shown = "Idle";
  }

  class Kept {
    checked = 0;
    found = "Message";
  }

  class Options {
    title = "";
    style = Style.default_();
    channel = !1;
    snippet = !1;
    snippet_length = 0;
  }

  class LastMessageDate {
    host = new Host;
    picker = Picker.default_();
    started = !1;
    offset_minutes = 0;
    kept = Object.create(null);
    order = [];
    looks = Object.create(null);
    look_order = [];
    queue = [];
    asking = void 0;
    room_names = Object.create(null);
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host);
      {
        let value17, locale;
        if ((value17 = this.host.ask("app.locale", {}, "locale"), value17 != null && has(value17, "ok")) && (locale = value17.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.picker.$refresh(this.host), this.$page();
    }
    $options() {
      let title = this.host.string("title");
      return Object.assign(new Options, {
        title: (() => {
          if (is_empty(title.trim()))
            return "Last sent Message";
          else
            return title;
        })(),
        style: Object.assign(new Style, {
          date: this.host.string("date_format"),
          weekday: this.host.boolean("weekday"),
          time: this.host.string("time"),
          relative: this.host.string("relative"),
          offset_minutes: this.offset_minutes
        }),
        channel: this.host.boolean("channel"),
        snippet: this.host.boolean("snippet"),
        snippet_length: integer(clamp(this.host.integer("snippet_length"), 10, 300))
      });
    }
    $page() {
      let rows = [
        row([
          muted("Asks Discord's message search for the newest message of the person whose profile opens, in that server or in the DM. Discord limits how often an account may search, so a lookup is made when you open a full profile, kept, and asked one at a time. Messages in age-restricted channels may not be found.")
        ])
      ];
      rows = extended(rows, sections([
        ["Where it shows", ["full", "card"]],
        ["The date", ["title", "date_format", "weekday", "time", "relative"]],
        ["Under the date", ["channel", "snippet", "snippet_length"]],
        ["Lookups", ["keep", "live"]]
      ])), rows = append(rows, row([caption("Servers and DMs")])), rows = extended(rows, this.picker.$rows("Where a profile may be looked up. A server counts for all its channels.")), set_slot("settings.page", tree(rows));
    }
    $keep_ms() {
      let value18 = parse(this.host.string("keep")) ?? 30;
      if (value18 === 0)
        return;
      else
        return value18 * 60000;
    }
    $fresh(key19) {
      try {
        let kept = requireValue(get(this.kept, key19)), now = now_ms();
        {
          let value20 = this.$keep_ms();
          if (value20 != null && (() => {
            let span = value20;
            return now > 0 && saturating_sub(now, kept.checked) > span;
          })()) {
            let span = value20;
            return;
          } else
            return kept.found;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $remember(key21, found) {
      insert(this.kept, key21, Object.assign(new Kept, { checked: now_ms(), found })), retain(this.order, (old) => !equal(old, key21)), push_back(this.order, key21);
      while (len(this.order) > KEPT) {
        let old = pop_front(this.order);
        if (old != null)
          remove(this.kept, old);
      }
    }
    $place_for(server) {
      try {
        {
          let server24 = server;
          if (server24 != null)
            return server_id(server24);
        }
        {
          let value25 = requireValue(this.host.ask("rooms.selected", {}, "selected"));
          if (has(value25, "ok") && (() => {
            let room = value25.ok;
            return as_bool(room?.dm) ?? !1;
          })()) {
            let room = value25.ok;
            return map(as_str(room?.id), to_owned);
          } else
            return;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $covered(place) {
      let room26;
      if (room_parts(place) != null)
        room26 = place;
      else
        room26 = `discord:${bare(place)}:0`;
      return this.picker.scope.$covers(room26);
    }
    $opened(opened) {
      let large = opened.large || opened.beside_dm, mode27;
      if (large)
        if (this.host.boolean("full"))
          mode27 = "auto";
        else
          mode27 = "off";
      else {
        let value28 = as_str(this.host.string("card"));
        if (value28 === "off")
          mode27 = "off";
        else if (value28 === "auto")
          mode27 = "auto";
        else
          mode27 = "button";
      }
      let person = clone(opened.person), place29;
      if (equal(mode27, "off"))
        place29 = void 0;
      else
        place29 = this.$place_for(opened.server);
      let value31 = filter(place29, (place30) => this.$covered(place30));
      if (value31 == null) {
        remove(this.looks, person), retain(this.look_order, (old) => !equal(old, person)), clear_slot_for("profile.section", person);
        return;
      }
      let place32 = value31, key33 = key(place32, person), shown34;
      {
        let value35 = this.$fresh(key33);
        if (value35 != null)
          shown34 = { variant: "Done", data: clone(value35) };
        else if (value35 == null && (() => equal(mode27, "auto"))())
          shown34 = "Loading";
        else if (value35 == null)
          shown34 = "Idle";
      }
      let wants = equal(shown34, "Loading");
      insert(this.looks, clone(person), Object.assign(new Look, { place: place32, shown: shown34 })), retain(this.look_order, (old) => !equal(old, person)), push_back(this.look_order, clone(person));
      while (len(this.look_order) > KEPT) {
        let old = pop_front(this.look_order);
        if (old != null)
          remove(this.looks, old), clear_slot_for("profile.section", old);
      }
      if (this.$draw(person), wants)
        this.$enqueue(person);
    }
    $enqueue(person) {
      {
        let look = get_mut(this.looks, person);
        if (look != null)
          look.shown = "Loading";
      }
      if (!equal(this.asking, person) && !iter(this.queue).any((queued) => equal(queued, person)))
        push_back(this.queue, person);
      this.$draw(person), this.$next();
    }
    $next() {
      while (this.asking == null) {
        let value38 = pop_front(this.queue);
        if (value38 == null)
          return;
        let person = value38, value39 = clone(get(this.looks, person));
        if (value39 == null)
          continue;
        let look = value39;
        this.asking = clone(person);
        let tag = `search:${person}`, payload = { place: look.place, query: `from:${bare(person)}`, offset: 0 };
        {
          let answer = this.host.ask("messages.search", payload, tag);
          if (answer != null)
            this.$reply(tag, answer);
        }
      }
    }
    $reply(tag, answer) {
      {
        let value41, room;
        if ((value41 = strip_prefix(tag, "room:"), value41 != null) && (room = value41, !0)) {
          {
            let value42, found, value43, name;
            if ((value42 = answer, has(value42, "ok")) && (found = value42.ok, !0) && (value43 = as_str(found?.name), value43 != null) && (name = value43, !0)) {
              let named44;
              if (as_bool(found?.dm) ?? !1)
                named44 = "Direct Messages";
              else
                named44 = `#${name}`;
              insert(this.room_names, room, named44);
              let people = collect(map(filter(iter(this.looks), (arg46) => {
                let look = arg46[1];
                return (() => {
                  let value47 = look.shown;
                  if (value47?.variant === "Done" && value47.data?.variant === "Message" && (() => {
                    let last = value47.data.data;
                    return equal(last.room, room);
                  })()) {
                    let last = value47.data.data;
                    return !0;
                  } else
                    return !1;
                })();
              }), (arg45) => {
                let person = arg45[0];
                return clone(person);
              }));
              for (let item48 of items(people)) {
                let person = item48;
                this.$draw(person);
              }
            }
          }
          return;
        }
      }
      if (equal(tag, SERVERS_TAG)) {
        if (this.picker.$servers_answered(answer))
          this.$page();
        return;
      }
      let value49 = strip_prefix(tag, "search:");
      if (value49 == null)
        return;
      let person50 = value49;
      if (equal(this.asking, as_str(person50)))
        this.asking = void 0;
      let place = map(get(this.looks, person50), (look) => clone(look.place)), shown51;
      {
        let value52 = answer;
        if (has(value52, "ok")) {
          let page = value52.ok;
          {
            let value53 = newest(page, person50);
            if (value53 != null)
              shown51 = { variant: "Done", data: { variant: "Message", data: value53 } };
            else if (value53 == null && (() => as_bool(page?.indexing) ?? !1)())
              shown51 = "Indexing";
            else if (value53 == null)
              shown51 = { variant: "Done", data: "Nothing" };
          }
        } else if (value52 === "unsupported")
          shown51 = { variant: "Failed", data: "This Yapfast can't search messages for plugins." };
        else if (has(value52, "denied"))
          shown51 = { variant: "Failed", data: value52.error?.message ?? value52.denied?.reason };
        else if (has(value52, "error"))
          shown51 = { variant: "Failed", data: value52.error?.message ?? value52.denied?.reason };
        else
          shown51 = { variant: "Failed", data: `${format(value52, "?")}` };
      }
      {
        let value54, place55, found;
        if ((value54 = [place, shown51], value54[0] != null && value54[1]?.variant === "Done") && (place55 = value54[0], !0) && (found = value54[1].data, !0)) {
          this.$remember(key(place55, person50), clone(found));
          {
            let value56, last, value57, answer58;
            if ((value56 = found, value56?.variant === "Message") && (last = value56.data, !0) && !contains_key(this.room_names, last.room) && (value57 = this.host.ask("rooms.get", { room: last.room }, `room:${last.room}`), value57 != null) && (answer58 = value57, !0))
              this.$reply(`room:${last.room}`, answer58);
          }
        }
      }
      {
        let look = get_mut(this.looks, person50);
        if (look != null)
          look.shown = shown51;
      }
      this.$draw(person50), this.$next();
    }
    $draw(person) {
      let value60 = get(this.looks, person);
      if (value60 == null)
        return;
      let look = value60, options = this.$options(), head = row([heading(options.title)]), tree61;
      {
        let value62 = look.shown;
        if (value62 === "Idle")
          tree61 = tree([
            head,
            row([
              tip(small(secondary("look", "Look up")), "Asks Discord's search for their newest message here. Discord limits how often an account may search")
            ])
          ]);
        else if (value62 === "Loading")
          tree61 = tree([head, row([spinner("Looking up their last message")])]);
        else if (value62 === "Indexing")
          tree61 = tree([
            head,
            row([
              muted("Discord is still indexing this place"),
              at_end(small(secondary("look", "Try again")))
            ])
          ]);
        else if (value62?.variant === "Failed") {
          let why = value62.data;
          tree61 = tree([
            head,
            row([
              tip(muted("Couldn't be looked up"), why),
              at_end(small(secondary("look", "Try again")))
            ])
          ]);
        } else if (value62?.variant === "Done") {
          let found = value62.data;
          {
            let name63;
            {
              let value64 = found;
              if (value64?.variant === "Message") {
                let last = value64.data;
                name63 = map(get(this.room_names, last.room), as_str);
              } else if (value64 === "Nothing")
                name63 = void 0;
            }
            tree61 = tree(found_rows(found, options, now_ms(), name63));
          }
        }
      }
      set_slot_for("profile.section", person, tree61);
    }
    $redraw_all() {
      for (let item65 of items(keys(this.looks))) {
        let person = item65;
        this.$draw(person);
      }
    }
    $follow(event) {
      if (is_empty(this.kept) || !this.host.boolean("live"))
        return;
      {
        let value66 = event;
        if (value66?.kind === "message_create") {
          let value67 = message(event);
          if (value67 == null)
            return;
          let message2 = value67;
          this.$arrived(message2);
        } else if (value66?.kind === "message_delete") {
          let id = as_str(event.payload?.id) ?? "", gone = collect(map(filter(iter(this.kept), (arg70) => {
            let kept = arg70[1];
            return (() => {
              let value71 = kept.found;
              if (value71?.variant === "Message" && (() => {
                let last = value71.data;
                return equal(last.message, id);
              })()) {
                let last = value71.data;
                return !0;
              } else
                return !1;
            })();
          }), (arg68) => {
            let key69 = arg68[0];
            return clone(key69);
          }));
          for (let item72 of items(gone)) {
            let key73 = item72;
            remove(this.kept, key73), retain(this.order, (old) => !equal(old, key73));
            let people = collect(map(filter(iter(this.looks), (arg75) => {
              let person = arg75[0], look = arg75[1];
              return equal(key(look.place, person), key73);
            }), (arg74) => {
              let person = arg74[0];
              return clone(person);
            }));
            for (let item76 of items(people)) {
              let person = item76;
              {
                let look = get_mut(this.looks, person);
                if (look != null)
                  look.shown = "Idle";
              }
              this.$draw(person);
            }
          }
        }
      }
    }
    $arrived(message) {
      let author = bare(message.author.id), server = map(room_parts(message.room), (arg78) => arg78[0]), places = collect(map(filter(keys(this.kept).filter_map((key82) => rsplit_once(key82, "|")), (arg80) => {
        let place = arg80[0], person = arg80[1];
        return equal(person, author) && (equal(place, message.room) || is_some_and(server, (server81) => !equal(server81, "@me") && equal(bare(place), server81)));
      }), (arg79) => arg79[0]));
      for (let item83 of items(places)) {
        let place = item83, last = Object.assign(new Last, {
          room: clone(message.room),
          message: clone(message.id),
          at: message.at,
          body: readable(message.body)
        });
        this.$remember(key(place, author), { variant: "Message", data: clone(last) });
        let people = collect(map(filter(iter(this.looks), (arg85) => {
          let person = arg85[0], look = arg85[1];
          return equal(look.place, place) && equal(bare(person), author);
        }), (arg84) => {
          let person = arg84[0];
          return clone(person);
        }));
        for (let item86 of items(people)) {
          let person = item86;
          {
            let look = get_mut(this.looks, person);
            if (look != null)
              look.shown = { variant: "Done", data: { variant: "Message", data: clone(last) } };
          }
          this.$draw(person);
        }
      }
    }
    $open(person) {
      let value88, last;
      if ((value88 = get(this.looks, person), value88 != null && value88.shown?.variant === "Done" && value88.shown.data?.variant === "Message") && (last = value88.shown.data.data, !0)) {
        let value89 = call_send("messages.jump_to", { room: last.room, message: last.message });
        if (!failed(value89) && (has(value89, "denied") || has(value89, "error"))) {
          let reason = value89.error?.message ?? value89.denied?.reason;
          toast(`Couldn't open the message: ${reason}`);
        }
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$page(), this.$redraw_all();
      for (let item90 of items(answers.replies)) {
        let tag = item90[0], answer = item90[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      this.$start();
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$opened(opened);
        else
          this.$follow(event);
      }
      return;
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value92 = input;
        if (value92?.kind === "widget" && (() => {
          let { slot, id, subject, value } = value92;
          return equal(slot, "profile.section");
        })()) {
          let { slot, id, subject, value } = value92;
          {
            let value93 = as_str(id);
            if (value93 === "look" || value93 === "refresh") {
              if (contains_key(this.looks, subject))
                this.$enqueue(subject);
            } else if (value93 === "open")
              this.$open(subject);
          }
        } else if (value92?.kind === "widget" && (() => {
          let { slot, id, value } = value92;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id, value } = value92;
          if (equal(id, "#opened"))
            this.picker.$refresh(this.host), this.$page();
          else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
            this.$page();
        }
      }
    }
  }
  var plugin = new LastMessageDate;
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
