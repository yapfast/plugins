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

  // packages/keyword-notify/main.js
  var exports_main = {};
  __export(exports_main, {
    KEEP_MS: () => KEEP_MS,
    Keyword: () => Keyword,
    Keywords: () => Keywords,
    readable: () => readable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/keyword-notify/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.keyword-notify",
    name: "Keyword Notify",
    version: "1.0.1",
    description: "Sends a notification if a given message matches certain keywords or regexes. Matches show as a toast you click to open the message, and /keyword-log lists them. A port of Equicord's KeywordNotify. Similar: Hop On, Message Notifier.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/keyword-notify",
    source: "https://github.com/yapfast/plugins/tree/main/packages/keyword-notify",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:message_create",
        "event:room_selected",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "notifications",
        "storage",
        "people.read"
      ]
    },
    commands: [
      {
        name: "keyword-log",
        description: "List the last messages that matched your keywords"
      }
    ],
    settings: [
      {
        key: "log_size",
        type: "integer",
        label: "Amount To Keep",
        default: 50,
        min: 0,
        max: 1e5,
        description: "Amount of messages to keep in the log"
      },
      {
        key: "skip_open",
        type: "bool",
        label: "Not for the conversation on screen",
        default: !1
      },
      {
        key: "also_system",
        type: "bool",
        label: "Also send a system notification",
        default: !1
      },
      {
        key: "keywords",
        type: "list",
        label: "Keywords",
        description: "Kept for older versions: moved once into the Keywords editor on the plugin's page.",
        max_rows: 100,
        fields: [
          {
            key: "find",
            type: "string",
            label: "Keyword",
            placeholder: "example|regex",
            max_length: 300
          },
          {
            key: "ignore_case",
            type: "bool",
            label: "Ignore Case",
            default: !1
          },
          {
            key: "bots",
            type: "bool",
            label: "Ignore Bots",
            default: !0
          },
          {
            key: "only_in",
            type: "string",
            label: "Whitelist",
            placeholder: "Channel, user or server IDs, separated by commas",
            max_length: 400
          },
          {
            key: "never_in",
            type: "string",
            label: "Blacklist",
            placeholder: "Channel, user or server IDs, separated by commas",
            max_length: 400
          },
          {
            key: "priority",
            type: "select",
            label: "List priority (Advanced)",
            default: "blacklist",
            options: [
              {
                value: "whitelist",
                label: "Whitelist"
              },
              {
                value: "blacklist",
                label: "Blacklist"
              }
            ]
          }
        ],
        when: {
          show: [
            {
              setting: "skip_open",
              is: !0
            },
            {
              setting: "skip_open",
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function ids_in(text) {
    return collect(map(filter(map(split(text, (c) => equal(c, ",") || equal(c, ";") || is_whitespace(c)), trim), (id) => !is_empty(id)), to_owned));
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
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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

  // packages/keyword-notify/editor.js
  var MOST = 100, OPTIONS = 64;
  function plain(id) {
    return discord_id(id) ?? id;
  }
  function from_rows(rows) {
    try {
      let named = (text) => collect(map(iter(ids_in(text)), (id) => Object.assign(new Named, { name: clone(id), id })));
      return collect(map(iter(requireValue(as_array(rows))), (row) => Object.assign(new Entry, {
        find: as_str(row?.find) ?? "",
        ignore_case: equal(row?.ignore_case, !0),
        ignore_bots: !equal(row?.bots, !1),
        whitelist: named(as_str(row?.only_in) ?? ""),
        blacklist: named(as_str(row?.never_in) ?? ""),
        whitelist_first: equal(row?.priority, "whitelist")
      })));
    } catch (error) {
      return propagate(error);
    }
  }
  var TAGS = ["kn.me", "kn.friends", "kn.members", "kn.rooms", "kn.servers"];

  class Named {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.kind))
        delete result.kind;
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    id = "";
    name = "";
    kind = "";
    icon = "";
  }

  class Entry {
    find = "";
    ignore_case = !1;
    ignore_bots = !1;
    whitelist = [];
    blacklist = [];
    whitelist_first = !1;
    static default_() {
      return Object.assign(new Entry, {
        find: "",
        ignore_case: !1,
        ignore_bots: !0,
        whitelist: [],
        blacklist: [],
        whitelist_first: !1
      });
    }
  }

  class Editor {
    entries = [];
    open = void 0;
    people = [];
    rooms = [];
    servers = [];
    candidates = [];
    finding = Object.create(null);
    choosing = Object.create(null);
    $load(host) {
      this.entries = host.get("entries") ?? [];
    }
    $save(host) {
      host.put("entries", this.entries);
    }
    $refresh(host) {
      let calls = [
        ["account.me", {}, TAGS[0]],
        ["people.friends", {}, TAGS[1]],
        ["people.members", {}, TAGS[2]],
        ["rooms.list", { limit: 400 }, TAGS[3]],
        ["servers.list", {}, TAGS[4]]
      ];
      for (let item1 of items(calls)) {
        let call = item1[0], payload = item1[1], tag = item1[2];
        {
          let answer = host.ask(call, payload, tag);
          if (answer != null)
            this.$take(tag, answer);
        }
      }
      this.$build();
    }
    $answered(tag, answer) {
      if (!contains(TAGS, tag))
        return !1;
      return this.$take(tag, answer), this.$build(), !0;
    }
    $take(tag, answer) {
      try {
        let value3 = answer;
        if (!has(value3, "ok"))
          return;
        let value = value3.ok, person = (item) => {
          try {
            let id = plain(requireValue(as_str(item?.id))), name = as_str(item?.display_name) ?? as_str(item?.name) ?? id, icon = filter(as_str(item?.avatar), (a) => starts_with(a, "https://")) ?? "";
            return Object.assign(new Named, { id, name, kind: "person", icon });
          } catch (error) {
            return propagate(error);
          }
        };
        {
          let value4 = tag;
          if (value4 === "kn.me") {
            let me = person(value);
            if (me != null)
              this.$seen_person(me);
          } else if (value4 === "kn.friends" || value4 === "kn.members") {
            let items2 = otherwise(clone(as_array(value)), () => clone(as_array(value?.members))) ?? [];
            for (let item6 of items(items2)) {
              let item = item6;
              {
                let value7, found;
                if ((value7 = otherwise(person(item), () => person(item?.person)), value7 != null) && (found = value7, !0))
                  this.$seen_person(found);
              }
            }
          } else if (value4 === "kn.rooms")
            this.rooms = clone(as_array(value)) ?? [];
          else if (value4 === "kn.servers")
            this.servers = collect(iter(as_array(value)).filter_map((server) => {
              try {
                return Object.assign(new Named, {
                  id: requireValue(as_str(server?.id)),
                  name: requireValue(as_str(server?.name)),
                  kind: "server",
                  icon: filter(as_str(server?.icon), (i) => starts_with(i, "https://")) ?? ""
                });
              } catch (error) {
                return propagate(error);
              }
            }));
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $seen(id, name, avatar) {
      let avatar8;
      if (starts_with(avatar, "https://"))
        avatar8 = avatar;
      else
        avatar8 = "";
      if (this.$seen_person(Object.assign(new Named, { id: plain(id), name, kind: "person", icon: avatar8 })))
        this.$build();
    }
    $seen_person(person) {
      if (is_empty(person.id) || iter(this.people).any((known) => equal(known.id, person.id)))
        return !1;
      if (len(this.people) >= 500)
        remove(this.people, 0);
      return this.people = append(this.people, person), !0;
    }
    $build() {
      let server_name = (id) => map(find(iter(this.servers), (server) => equal(server.id, id)), (server) => clone(server.name)), candidates = clone(this.people);
      sort_by(candidates, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (let item9 of items(this.rooms)) {
        let room = item9;
        if (equal(room?.dm, !0))
          continue;
        let value10 = [as_str(room?.id), as_str(room?.server)];
        if (!(value10[0] != null && value10[1] != null))
          continue;
        let id = value10[0], server = value10[1], channel = map(room_parts(id), (arg11) => arg11[1]) ?? id, name = as_str(room?.name) ?? channel, label12;
        {
          let value13 = server_name(server);
          if (value13 != null)
            label12 = `#${name} · ${value13}`;
          else if (value13 == null)
            label12 = `#${name}`;
        }
        let icon = map(find(iter(this.servers), (s) => equal(s.id, server)), (s) => clone(s.icon)) ?? "";
        candidates = append(candidates, Object.assign(new Named, { id: channel, name: label12, kind: "channel", icon }));
      }
      let servers = clone(this.servers);
      sort_by(servers, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase())), candidates = extended(candidates, servers), this.candidates = candidates;
    }
    $shown(named) {
      let value15 = find(iter(this.candidates), (c) => equal(c.id, named.id) && (is_empty(named.kind) || equal(c.kind, named.kind)));
      if (value15 != null)
        return clone(value15);
      else if (value15 == null && (() => is_empty(named.kind))())
        return Object.assign(clone(named), { name: `ID ${named.id}` });
      else if (value15 == null)
        return clone(named);
    }
    $offered(key, taken) {
      let find = map(get(this.finding, key), (f) => f.trim().toLowerCase()) ?? "", matching = collect(filter(filter(iter(this.candidates), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    static option(named) {
      if (equal(named.kind, "server"))
        return `${named.name} (server)`;
      else
        return clone(named.name);
    }
    $list_rows(index, list, title, taken) {
      let key = `${index}.${list}`, caption16;
      if (is_empty(taken))
        caption16 = title;
      else
        caption16 = `${title} · ${len(taken)}`;
      let rows = [row([caption(caption16)])];
      for (let item17 of items(iter(taken).enumerate())) {
        let at = item17[0], named = item17[1], shown = this.$shown(named), sub18;
        {
          let value19 = as_str(shown.kind);
          if (value19 === "person")
            sub18 = "Person";
          else if (value19 === "channel")
            sub18 = "Channel";
          else if (value19 === "server")
            sub18 = "Server";
          else
            sub18 = "Typed in an older version";
        }
        rows = append(rows, row([
          list_row(shown.icon, shown.name, sub18, equal(shown.kind, "person"), [
            ghost(`kw.${key}.remove.${at}`, "Remove")
          ])
        ]));
      }
      let value20 = this.$offered(key, taken), free = value20[0], more = value20[1], finding = clone(get(this.finding, key)) ?? "";
      if (len(this.candidates) > 12)
        rows = append(rows, row([input(`kw.${key}.find`, "Search for a person, channel or server", finding)]));
      if (is_empty(free))
        rows = append(rows, row([
          muted((() => {
            if (!is_empty(finding))
              return "Nothing matches the search.";
            else if (is_empty(this.candidates))
              return "Your friends, channels and servers load here.";
            else
              return "Nothing more to add.";
          })())
        ]));
      else {
        let options = collect(map(iter(free), (c) => [Editor.option(c), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, key), (chosen) => iter(options).any((arg21) => {
          let name = arg21[0];
          return equal(name, chosen);
        }))), () => clone(options[0][0]));
        if (rows = append(rows, row([
          setting_with("Add", "", [
            picker_with_icons(`kw.${key}.pick`, "", options, chosen),
            small(secondary(`kw.${key}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $rows() {
      let rows = [
        row([
          caption((() => {
            if (is_empty(this.entries))
              return "Keywords";
            else
              return `Keywords · ${len(this.entries)}`;
          })())
        ])
      ];
      if (rows = append(rows, row([muted("Manage keywords")])), is_empty(this.entries))
        rows = append(rows, row([
          empty_state("search", "No keywords yet", "Add a keyword entry, then a word or a regular expression to be told about.")
        ]));
      for (let item22 of items(iter(this.entries).enumerate())) {
        let index = item22[0], entry = item22[1], title = `Keyword Entry ${index + 1}`;
        if (!equal(this.open, index)) {
          let find23;
          if (is_empty(entry.find))
            find23 = "No keyword yet";
          else
            find23 = clone(entry.find);
          let sub = `${title} · Whitelist ${len(entry.whitelist)} · Blacklist ${len(entry.blacklist)}`;
          rows = append(rows, row([list_row("", find23, sub, !1, [ghost(`kw.${index}.open`, "Edit")])]));
          continue;
        }
        let part = [
          row([
            setting_with(title, "", [
              small(ghost(`kw.${index}.close`, "Close")),
              small(ghost(`kw.${index}.delete`, "Delete"))
            ])
          ]),
          row([input(`kw.${index}.find`, "example|regex", entry.find)]),
          row([switch_(`kw.${index}.ignore_case`, "Ignore Case", "", entry.ignore_case)]),
          row([
            switch_(`kw.${index}.ignore_bots`, "Ignore Bots", "Ignore messages from bots", entry.ignore_bots)
          ])
        ];
        part = extended(part, this.$list_rows(index, "white", "Whitelist", entry.whitelist)), part = extended(part, this.$list_rows(index, "black", "Blacklist", entry.blacklist)), part = append(part, row([
          setting("List priority (Advanced)", "Which list to prioritize in case a message triggers both lists. If you are not sure, in most common scenarios it is usually set to Blacklist", segmented(`kw.${index}.priority`, ["Whitelist", "Blacklist"], (() => {
            if (entry.whitelist_first)
              return "Whitelist";
            else
              return "Blacklist";
          })()))
        ])), rows = append(rows, card(iter(part).flat_map((row) => clone(as_array(row?.cells)) ?? [])));
      }
      if (len(this.entries) < MOST)
        rows = append(rows, row([secondary("kw.new", "Add keyword entry")]));
      return rows;
    }
    $input(id, value) {
      let value24 = strip_prefix(id, "kw.");
      if (value24 == null)
        return "None";
      let rest = value24;
      if (equal(rest, "new")) {
        if (len(this.entries) >= MOST)
          return "None";
        return this.entries = append(this.entries, Entry.default_()), this.open = len(this.entries) - 1, "Changed";
      }
      let value25 = split_once(rest, ".");
      if (value25 == null)
        return "None";
      let index = value25[0], what = value25[1], value26 = parse(index);
      if (failed(value26))
        return "None";
      let index27 = value26;
      if (index27 >= len(this.entries))
        return "None";
      let on = equal(value, "true");
      {
        let value28 = what;
        if (value28 === "open")
          return this.open = index27, "Redraw";
        else if (value28 === "close")
          return this.open = void 0, "Redraw";
        else if (value28 === "delete")
          return remove(this.entries, index27), this.open = void 0, "Changed";
        else if (value28 === "find")
          return this.entries[index27].find = joinText(chars(value).take(300)), "Typed";
        else if (value28 === "ignore_case")
          this.entries[index27].ignore_case = on;
        else if (value28 === "ignore_bots")
          this.entries[index27].ignore_bots = on;
        else if (value28 === "priority")
          this.entries[index27].whitelist_first = equal(value, "Whitelist");
        else {
          let value29 = split_once(what, ".");
          if (value29 == null)
            return "None";
          let list = value29[0], action = value29[1];
          if (!equal(list, "white") && !equal(list, "black"))
            return "None";
          let key = `${index27}.${list}`, taken30;
          if (equal(list, "white"))
            taken30 = clone(this.entries[index27].whitelist);
          else
            taken30 = clone(this.entries[index27].blacklist);
          let changed = clone(taken30);
          {
            let value31 = action;
            if (value31 === "find")
              return insert(this.finding, key, value), "Redraw";
            else if (value31 === "pick")
              return insert(this.choosing, key, value), "None";
            else if (value31 === "add") {
              let chosen = clone(get(this.choosing, key)), free = this.$offered(key, taken30)[0], value33 = map(find(iter(free), (c) => equal(Editor.option(c), chosen)) ?? first(free), (c) => clone(c));
              if (value33 == null)
                return "None";
              changed = append(changed, value33);
            } else {
              let value34 = filter(and_then(strip_prefix(action, "remove."), (n) => ok(parse(n))), (at) => at < len(changed));
              if (value34 == null)
                return "None";
              remove(changed, value34);
            }
          }
          if (equal(list, "white"))
            this.entries[index27].whitelist = changed;
          else
            this.entries[index27].blacklist = changed;
        }
      }
      return "Changed";
    }
  }

  // packages/keyword-notify/stack.js
  var AVATAR = 40;
  function picture(address) {
    return filter(address, (address1) => starts_with(address1, "https://")) ?? "";
  }

  class Entry2 {
    n = 0;
    at = 0;
    shown = new Shown;
    room = "";
    message = "";
  }

  class Shown {
    header = void 0;
    picture = "";
    name = "";
    line = "";
    static new_(avatar, name, line) {
      return Object.assign(new Shown, {
        header: void 0,
        picture: picture(avatar),
        name,
        line
      });
    }
    static card(avatar, title, line) {
      return Shown.new_(avatar, title, line);
    }
  }

  class Stack {
    entries = [];
    next = 0;
    names = Object.create(null);
    servers = Object.create(null);
    servers_asked = !1;
    servers_answered = !1;
    $room_name(room) {
      return get(this.names, room);
    }
    $remember_servers(answer) {
      for (let item2 of items(iter(as_array(answer)))) {
        let server = item2;
        {
          let value3, id, name;
          if ((value3 = [as_str(server?.id), as_str(server?.name)], value3[0] != null && value3[1] != null) && (id = value3[0], !0) && (name = value3[1], !0)) {
            let id4 = server_id(id);
            insert(this.servers, id4, [name, picture(as_str(server?.icon))]);
          }
        }
      }
    }
    $server_of(room) {
      try {
        let server = requireValue(room_parts(room))[0];
        return get(this.servers, server);
      } catch (error) {
        return propagate(error);
      }
    }
    $remember_room(room, name) {
      if (len(this.names) > 400)
        this.names = clear(this.names);
      insert(this.names, room, name);
    }
    $push(at, shown, room, message, most) {
      this.next += 1, this.entries = append(this.entries, Object.assign(new Entry2, { n: this.next, at, shown, room, message }));
      let over = saturating_sub(len(this.entries), Math.max(most, 1));
      drain(this.entries, range(0, over));
    }
    $clear() {
      this.entries = clear(this.entries);
    }
    $draw(now, keep_ms) {
      if (retain(this.entries, (entry) => saturating_sub(now, entry.at) < keep_ms), is_empty(this.entries)) {
        clear_slot("toast");
        return;
      }
      let rows = [];
      for (let item6 of items(this.entries)) {
        let entry = item6, shown = entry.shown;
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let sub7;
        {
          let value8 = shown.header;
          if (value8 != null && (() => {
            let words = value8[1];
            return !is_empty(shown.line);
          })())
            sub7 = `${value8[1]}
${shown.line}`;
          else if (value8 != null) {
            let words = value8[1];
            sub7 = clone(words);
          } else if (value8 == null)
            sub7 = clone(shown.line);
        }
        let message = list_choice(`open.${entry.n}`, shown.picture, shown.name, sub7, !0, !1);
        message.width = AVATAR, rows = append(rows, row([message]));
      }
      set_slot("toast", tree(rows));
    }
    $open(id) {
      let value9 = and_then(strip_prefix(id, "open."), (n) => ok(parse(n)));
      if (value9 == null)
        return !1;
      let n = value9;
      {
        let value10, entry;
        if ((value10 = find(iter(this.entries), (entry) => equal(entry.n, n) && !is_empty(entry.room)), value10 != null) && (entry = value10, !0))
          post("messages.jump_to", { room: entry.room, message: entry.message });
      }
      return !0;
    }
  }

  // packages/keyword-notify/main.js
  var KEEP_MS = 5500;
  function readable(text, names) {
    let out = "", rest = text;
    {
      let value1, open;
      while ((value1 = find(rest, "<"), value1 != null) && (open = value1, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value2 = filter(find(after, ">"), (close) => close <= 64);
        if (value2 == null) {
          out = append(out, "<"), rest = after;
          continue;
        }
        let close = value2, inside = after.slice(0, close), digits = (s) => !is_empty(s) && bytes(s).all((b) => is_ascii_digit(b)), replaced3;
        if (is_some_and(strip_prefix(inside, "@&"), digits))
          replaced3 = "@role";
        else {
          let value4, id;
          if ((value4 = filter(map(strip_prefix(inside, "@"), (id) => strip_prefix(id, "!") ?? id), (id) => digits(id)), value4 != null) && (id = value4, !0))
            replaced3 = map_or_else(get(names, id), () => "@user", (name) => `@${name}`);
          else if (is_some_and(strip_prefix(inside, "#"), digits))
            replaced3 = "#channel";
          else {
            let value5, emoji;
            if ((value5 = otherwise(strip_prefix(inside, "a:"), () => strip_prefix(inside, ":")), value5 != null) && (emoji = value5, !0))
              replaced3 = map(filter(split_once(emoji, ":"), (arg7) => {
                let name = arg7[0], id = arg7[1];
                return !is_empty(name) && digits(id);
              }), (arg6) => `:${arg6[0]}:`);
            else {
              let stamp = strip_prefix(inside, "t:");
              if (stamp != null)
                replaced3 = map(filter(split(stamp, ":").next(), (unix) => digits(unix)), (arg9) => "a time");
              else
                replaced3 = void 0;
            }
          }
        }
        {
          let value10 = replaced3;
          if (value10 != null)
            out += value10;
          else if (value10 == null)
            out = append(out, "<"), out += inside, out = append(out, ">");
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }

  class Keywords {
    host = new Host;
    stack = new Stack;
    open = "";
    waiting = [];
    compiled = void 0;
    editor = new Editor;
    names = Object.create(null);
    $open_room() {
      return clone(this.open);
    }
    $keywords() {
      let ids = (list) => collect(map(iter(list), (named) => plain(named.id)));
      return collect(map(iter(this.editor.entries), (entry) => Object.assign(new Keyword, {
        find: clone(entry.find),
        ignore_case: entry.ignore_case,
        ignore_bots: entry.ignore_bots,
        whitelist: ids(entry.whitelist),
        blacklist: ids(entry.blacklist),
        whitelist_first: entry.whitelist_first
      })));
    }
    $page() {
      let rows = [row([settings_form(["log_size"])])];
      rows = extended(rows, this.editor.$rows()), rows = append(rows, row([settings_form(["skip_open", "also_system"])])), set_slot("settings.page", tree(rows));
    }
    $arrived(message) {
      let name = otherwise(clone(message.author.display_name), () => clone(message.author.name));
      this.editor.$seen(message.author.id, name, message.author.avatar ?? "");
      {
        let value11, id;
        if ((value11 = discord_id(message.author.id), value11 != null) && (id = value11, !0)) {
          if (len(this.names) < 2000)
            insert(this.names, id, clone(name));
        }
      }
      if (message.author.own)
        return;
      if (this.host.boolean("skip_open") && equal(message.room, this.$open_room()))
        return;
      if (this.compiled == null) {
        let compiled = collect(iter(this.$keywords()).filter_map((k) => map(k.$pattern(), (p) => [k, p])));
        if (is_empty(compiled))
          return;
        this.compiled = compiled;
      }
      let value14 = map(find(filter(iter(this.compiled), (v) => v != null), (arg13) => {
        let keyword = arg13[0], pattern = arg13[1];
        return keyword.$matches_with(pattern, message.body, message.room, message.author.id, message.author.bot);
      }), (arg12) => {
        let keyword = arg12[0];
        return clone(keyword);
      });
      if (value14 == null)
        return;
      let hit = value14;
      if (is_dm(message.room) || this.stack.$room_name(message.room) != null) {
        this.$show(message, hit.find);
        return;
      }
      let room = clone(message.room);
      this.waiting = append(this.waiting, [message, hit.find]);
      {
        let answer = this.host.ask("rooms.get", { room }, `room:${room}`);
        if (answer != null)
          this.$reply(`room:${room}`, answer);
      }
    }
    $show(message, keyword) {
      let who = message.author.display_name ?? message.author.name, room_name = clone(this.stack.$room_name(message.room)), place16;
      if (is_dm(message.room))
        place16 = "a DM";
      else
        place16 = map_or(room_name, "a channel", (name) => `#${name}`);
      let said = readable(message.body, this.names), body = clip(replace(said, `
`, " "), 140), text = `**${who}** in ${place16} said \`${keyword}\`: ${body}`, title17;
      {
        let value18 = filter(room_name, (arg19) => !is_dm(message.room));
        if (value18 != null)
          title17 = `${who} (#${value18})`;
        else if (value18 == null)
          title17 = who;
      }
      let shown = Shown.new_(message.author.avatar, title17, body);
      if (this.host.boolean("also_system"))
        post("notify.send", { text: clip(replace(text, ["*", "`"], ""), 300) });
      let size = integer(Math.max(this.host.integer("log_size"), 0));
      if (size > 0) {
        let log = this.host.get("log") ?? [];
        log = append(log, clone(text));
        let over = saturating_sub(len(log), size);
        drain(log, range(0, over)), this.host.put("log", log);
      }
      let now = now_ms();
      this.stack.$push(now, shown, message.room, message.id, 3), this.stack.$draw(now, KEEP_MS);
    }
    $reply(tag, answer) {
      let value20 = strip_prefix(tag, "room:");
      if (value20 == null)
        return;
      let room = value20;
      {
        let value21, value;
        if ((value21 = answer, has(value21, "ok")) && (value = value21.ok, !0)) {
          let value22, name;
          if ((value22 = as_str(value?.name), value22 != null) && (name = value22, !0))
            this.stack.$remember_room(room, name);
        }
      }
      let value24 = iter(take(this.waiting, (next) => this.waiting = next)).partition((arg23) => {
        let m = arg23[0];
        return equal(m.room, room);
      }), ready = value24[0], rest = value24[1];
      this.waiting = rest;
      for (let item25 of items(ready)) {
        let message = item25[0], keyword = item25[1];
        this.$show(message, keyword);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), migrate(this.host, "keywords", "entries", (old) => and_then(from_rows(old), (entries) => ok(entries))), this.editor.$load(this.host), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item26 of items(answers.replies)) {
        let tag = item26[0], answer = item26[1];
        if (this.editor.$answered(tag, answer))
          redraw = !0;
        else
          this.$reply(tag, answer);
      }
      if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      {
        let value27 = event;
        if (value27?.kind === "room_selected")
          this.open = event.room ?? "";
        else if (value27?.kind === "message_create") {
          let value28, message2;
          if ((value28 = message(event), value28 != null) && (message2 = value28, !0))
            this.$arrived(message2);
        }
      }
      return;
    }
    $command(_ctx, _command) {
      let log = this.host.get("log") ?? [];
      if (is_empty(log))
        return { notice: { text: "Nothing has matched your keywords yet." } };
      let text = "";
      for (let item29 of items(iter(log).rev())) {
        let line30 = `- ${item29}
`;
        if (len(text) + len(line30) > 1900)
          break;
        text += line30;
      }
      return { notice: { text: text.trimEnd() } };
    }
    $input(_ctx, input) {
      let value31 = input;
      if (value31?.kind === "widget" && (() => {
        let { slot, id, value } = value31;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value31;
        if (equal(id, "#opened"))
          return this.editor.$refresh(this.host), this.$page();
        {
          let value32 = this.editor.$input(id, value);
          if (value32 === "None")
            ;
          else if (value32 === "Redraw")
            this.$page();
          else if (value32 === "Typed")
            this.editor.$save(this.host), this.compiled = void 0;
          else if (value32 === "Changed")
            this.editor.$save(this.host), this.compiled = void 0, this.$page();
        }
      } else if (value31?.kind === "widget") {
        let id = value31.id;
        this.stack.$open(id);
      } else if (value31?.kind === "dismissed")
        this.stack.$clear();
    }
  }

  class Keyword {
    find = "";
    ignore_case = !1;
    ignore_bots = !1;
    whitelist = [];
    blacklist = [];
    whitelist_first = !1;
    $matches(body, room, author, bot) {
      return is_some_and(this.$pattern(), (pattern) => this.$matches_with(pattern, body, room, author, bot));
    }
    $pattern() {
      return ok(new Pattern(this.find).$case_insensitive(this.ignore_case).$build());
    }
    $matches_with(pattern, body, room, author, bot) {
      if (is_empty(this.find))
        return !1;
      let parts = split(room, ":").skip(1), value33 = [parts.next() ?? "", parts.next() ?? ""], server = value33[0], channel = value33[1], author34 = plain(author), on = (ids) => iter(ids).any((id) => equal(id, channel) || equal(id, author34) || equal(id, server) && !equal(server, "@me")), value35 = [on(this.whitelist), on(this.blacklist)], white = value35[0], black = value35[1];
      if (white && black) {
        if (!this.whitelist_first)
          return !1;
      } else if (!is_empty(this.whitelist) && !white || black)
        return !1;
      if (bot && this.ignore_bots && (is_empty(this.whitelist) || !iter(this.whitelist).any((id) => equal(id, author34))))
        return !1;
      return pattern.$is_match(body);
    }
  }
  var plugin = new Keywords;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
