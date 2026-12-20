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

  // packages/message-logger/main.js
  var exports_main = {};
  __export(exports_main, {
    EDITED: () => EDITED,
    Entry: () => Entry,
    GONE: () => GONE,
    Gone: () => Gone,
    LISTS: () => LISTS,
    LogView: () => LogView,
    Logger: () => Logger,
    SEEN: () => SEEN,
    Said: () => Said,
    TABS: () => TABS,
    line: () => line,
    log_tree: () => log_tree,
    matches: () => matches,
    nodes: () => nodes,
    on_tab: () => on_tab,
    plain_words: () => plain_words,
    readable: () => readable,
    server_label: () => server_label,
    trim: () => trim,
    when_text: () => when_text
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-logger/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-logger",
    name: "Message Logger",
    version: "1.1.1",
    description: "Keeps deleted messages on screen in the look you choose, remembers edits, and keeps deleted pictures. Log everything except a blocklist, or only an allowlist, of servers, channels, DMs and people, picked by name or from their menu. /logger opens a searchable, exportable log. A port of Vencord's MessageLogger, Equicord's MessageLoggerEnhanced and BetterDiscord's MessageLoggerV2. Similar: Message Logger Enhanced (running both logs every message twice, so use one).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-logger",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-logger",
    script: "plugin.js",
    limits: {
      memory_pages: 256,
      storage_bytes: 16777216
    },
    activation: {
      on: [
        "startup",
        "event:message_create",
        "event:message_update",
        "event:message_delete",
        "decorate",
        "command",
        "menu",
        "event:server_join"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "messages.retain",
        "messages.filter",
        "storage",
        "files.save",
        "files.open",
        "media.read",
        "servers.read",
        "people.read",
        "notifications"
      ]
    },
    header_buttons: [{ label: "Open logs", action: "open-logs", icon: "history" }],
    menus: [
      {
        target: "message",
        label: "Message edit history",
        icon: "history",
        action: "history"
      },
      {
        target: "message",
        label: "Clear message history",
        icon: "history",
        action: "clear-history"
      },
      {
        target: "channel",
        label: "Clear message log",
        icon: "history",
        action: "clear-log"
      },
      {
        target: "thread",
        label: "Clear message log",
        icon: "history",
        action: "clear-log"
      },
      {
        target: "group_dm",
        label: "Clear message log",
        icon: "history",
        action: "clear-log"
      },
      {
        target: "server",
        label: "Log or stop logging this",
        icon: "eye-off",
        action: "toggle-server"
      },
      {
        target: "channel",
        label: "Log or stop logging this",
        icon: "eye-off",
        action: "toggle-channel"
      },
      {
        target: "thread",
        label: "Log or stop logging this",
        icon: "eye-off",
        action: "toggle-channel"
      },
      {
        target: "group_dm",
        label: "Log or stop logging this",
        icon: "eye-off",
        action: "toggle-dm"
      },
      {
        target: "user",
        label: "Log or stop logging this",
        icon: "eye-off",
        action: "toggle-person"
      }
    ],
    commands: [
      {
        name: "logger",
        description: "Open the log of deleted and edited messages",
        options: [
          {
            name: "search",
            type: "string",
            description: "Only entries that say this, or are by this name"
          }
        ]
      },
      {
        name: "logger-clear",
        description: "Forget everything the log holds"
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
  var iter_once = (x) => new Sequence([x]), collect = (x) => [...x];
  var unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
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
  var extend_from_slice = extend, push_back = append;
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2), json_from_slice = (x) => json(from_utf8(x));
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0, decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var saturating_mul = (x, y) => Math.min(MAX, x * y);
  var div_euclid = (a, b) => Math.floor(a / b);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  function decodeUtf8(a, lossy) {
    if (!a)
      return;
    let s = "";
    for (let i = 0;i < a.length; ) {
      let first = a[i++];
      if (first <= 127) {
        s += String.fromCharCode(first);
        continue;
      }
      let count = first < 194 || first > 244 ? 0 : first < 224 ? 1 : first < 240 ? 2 : 3, code = first & 127 >> count + 1, j = 0;
      while (j < count && i < a.length) {
        let b = a[i];
        if (b < 128 || b > 191)
          break;
        if (!j && (first === 224 && b < 160 || first === 237 && b > 159 || first === 240 && b < 144 || first === 244 && b > 143))
          break;
        i++, j++, code = code * 64 + (b & 63);
      }
      if (!count || j !== count) {
        if (!lossy)
          return error("invalid UTF-8");
        code = 65533;
      }
      s += String.fromCodePoint(code);
    }
    return s;
  }
  var from_utf8 = (a) => decodeUtf8(a, !1);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  function base64_decode(s) {
    if (typeof s !== "string" || s.length % 4 === 1)
      return;
    let last = s.length;
    while (last && s[last - 1] === "=")
      last--;
    if (s.length - last > 2 || last % 4 === 1)
      return;
    let bits = 0, n = 0, i = 0, out = new Uint8Array(Math.floor(last * 3 / 4));
    for (let j = 0;j < last; j++) {
      let v = alphabet.indexOf(s[j]);
      if (v < 0)
        return;
      if (n = n << 6 | v, bits += 6, bits >= 8)
        bits -= 8, out[i++] = n >> bits & 255;
    }
    return out;
  }
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  function restore(target, stored) {
    if (object(stored))
      for (let key of Object.keys(stored)) {
        if (!has(target, key))
          continue;
        target[key] = object(target[key]) && object(stored[key]) ? restore(target[key], stored[key]) : stored[key];
      }
    return target;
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

  // packages/message-logger/config.js
  var MOST_KEPT = 1e4;
  class Scope {
    allow = !1;
    servers = [];
    channels = [];
    dms = [];
    people = [];
    always_dms = !1;
    static default_() {
      return Object.assign(new Scope, {
        allow: !1,
        servers: [],
        channels: [],
        dms: [],
        people: [],
        always_dms: !0
      });
    }
    $wanted(room, author) {
      let server = (room_parts(room) ?? ["", room])[0], dm = equal(server, "@me"), has = (list, id) => iter(list).any((entry) => equal(entry.id, id)), listed = !dm && has(this.servers, server) || !dm && has(this.channels, room) || dm && has(this.dms, room) || has(this.people, author);
      if (this.allow)
        return listed || dm && this.always_dms && !has(this.people, author) && is_empty(this.dms);
      else
        return !listed;
    }
    $list_mut(which) {
      return (() => {
        let value2 = which;
        if (value2 === "servers")
          return this.servers;
        else if (value2 === "channels")
          return this.channels;
        else if (value2 === "dms")
          return this.dms;
        else if (value2 === "people")
          return this.people;
        else
          return;
      })();
    }
    $list(which) {
      let value3 = which;
      if (value3 === "servers")
        return this.servers;
      else if (value3 === "channels")
        return this.channels;
      else if (value3 === "dms")
        return this.dms;
      else
        return this.people;
    }
  }

  class DeletedLook {
    red_text = !1;
    red_ground = !1;
    strike = !1;
    faded = !1;
    tag = !1;
    static default_() {
      return Object.assign(new DeletedLook, {
        red_text: !0,
        red_ground: !1,
        strike: !1,
        faded: !1,
        tag: !1
      });
    }
  }

  class Config {
    toJSON() {
      let result = { ...this };
      if (!this.days)
        delete result.days;
      return result;
    }
    deletes = !1;
    edits = !1;
    bots = !1;
    own = !1;
    own_edits = !1;
    save = !1;
    webhooks = !1;
    muted_servers = !1;
    muted_channels = !1;
    blocked = !1;
    current = !1;
    extensions = "";
    clear_on_start = !1;
    toast_edits = !1;
    where_from = !1;
    page_size = 0;
    minutes = 0;
    preserve_current = !1;
    nsfw = !1;
    ghost_pings = !1;
    toast_deletes = !1;
    collapse = !1;
    show_edits = "";
    max_edits = 0;
    look = DeletedLook.default_();
    attachments = !1;
    file_kb = 0;
    files_total_kb = 0;
    keep = 0;
    days = 0;
    export = "";
    newest_first = !1;
    scope = Scope.default_();
    static default_() {
      return Object.assign(new Config, {
        deletes: !0,
        edits: !0,
        bots: !0,
        own: !1,
        own_edits: !1,
        save: !0,
        webhooks: !1,
        muted_servers: !1,
        muted_channels: !1,
        blocked: !0,
        current: !0,
        extensions: "png,jpg,jpeg,gif,webp,mp4,webm,mp3,ogg,wav",
        clear_on_start: !1,
        toast_edits: !1,
        where_from: !1,
        page_size: 100,
        minutes: 0,
        preserve_current: !0,
        nsfw: !1,
        ghost_pings: !0,
        toast_deletes: !1,
        collapse: !1,
        show_edits: "inline",
        max_edits: 5,
        look: DeletedLook.default_(),
        attachments: !0,
        file_kb: 512,
        files_total_kb: 8192,
        keep: 200,
        days: 0,
        export: "text",
        newest_first: !0,
        scope: Scope.default_()
      });
    }
    $migrate() {
      if (this.days > 0) {
        if (equal(this.minutes, 0))
          this.minutes = saturating_mul(this.days, 1440);
        return this.days = 0, !0;
      }
      return !1;
    }
    $most() {
      return integer((() => {
        if (equal(this.keep, 0))
          return MOST_KEPT;
        else
          return Math.min(this.keep, MOST_KEPT);
      })());
    }
    $keeps_file(name) {
      let wanted = collect(filter(map(split(this.extensions, ","), (ext) => trim_start_matches(ext.trim(), ".").toLowerCase()), (ext) => !is_empty(ext)));
      if (is_empty(wanted))
        return !0;
      let ext = map(rsplit_once(name, "."), (arg4) => arg4[1].toLowerCase()) ?? "";
      return contains(wanted, ext);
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
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function fill(cell49) {
    return cell49.fill = !0, cell49;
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

  // packages/message-logger/main.js
  var SEEN = 3000, EDITED = 1000, LISTS = [
    ["servers", "Guilds"],
    ["channels", "Channels"],
    ["dms", "DMs"],
    ["people", "Users"]
  ], GONE = 2000;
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
            else if (is_some_and(and_then(strip_prefix(inside, "t:"), (s) => split(s, ":").next()), digits))
              replaced3 = "a time";
            else
              replaced3 = void 0;
          }
        }
        {
          let value8 = replaced3;
          if (value8 != null)
            out += value8;
          else if (value8 == null)
            out = append(out, "<"), out += inside, out = append(out, ">");
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }
  function plain_words(text) {
    return readable(text, Object.create(null));
  }
  function server_label(rooms, server) {
    let names = collect(filter(iter(rooms), (room) => equal(room?.server, server)).filter_map((room) => as_str(room?.name)));
    {
      let value9 = len(names);
      if (value9 === 0)
        return `Server ${server}`;
      else if (value9 === 1 || value9 === 2)
        return `Server · ${collect(map(iter(names), (name) => `#${name}`)).join(", ")}`;
      else {
        let more = value9;
        return `Server · #${names[0]}, #${names[1]} +${more - 2}`;
      }
    }
  }
  function line(entry) {
    let files10;
    if (is_empty(entry.said.files))
      files10 = "";
    else
      files10 = ` with files ${format(entry.said.files, "?")}`;
    if (as_str(entry.kind) === "edited")
      return `[${entry.when}] ${entry.said.name} in ${entry.said.room} edited: ${format(entry.said.body, "?")} -> ${format(entry.now, "?")}`;
    else
      return `[${entry.when}] ${entry.said.name} in ${entry.said.room} deleted: ${format(entry.said.body, "?")}${files10}`;
  }
  function trim(log, keep, minutes, now, spare) {
    if (minutes > 0 && now > 0) {
      let oldest = saturating_sub(now, integer(minutes) * 60000);
      retain(log, (entry) => entry.when >= oldest || equal(spare, as_str(entry.said.room)));
    }
    let over = saturating_sub(len(log), Math.max(keep, 1));
    drain(log, range(0, over));
  }
  function when_text(ms) {
    let secs = Math.trunc(ms / 1000), value12 = [Math.trunc(secs / 86400), secs % 86400], days = value12[0], rest = value12[1], z = integer(days) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month13;
    if (mp < 10)
      month13 = mp + 3;
    else
      month13 = mp - 9;
    let year = yoe + era * 400 + Number(month13 <= 2);
    return `${format(year, "04")}-${format(month13, "02")}-${format(day, "02")} ${format(Math.trunc(rest / 3600), "02")}:${format(Math.trunc(rest % 3600 / 60), "02")}`;
  }
  var TABS = ["Deleted", "Edited", "Ghost Pinged"];
  function on_tab(entry, tab) {
    let value14 = tab;
    if (value14 === "Deleted")
      return equal(entry.kind, "deleted");
    else if (value14 === "Edited")
      return equal(entry.kind, "edited");
    else
      return equal(entry.kind, "deleted") && entry.ghost;
  }
  function matches(entry, filter) {
    let filter15 = filter.trim().toLowerCase();
    return is_empty(filter15) || contains(entry.said.body.toLowerCase(), filter15) || contains(entry.said.name.toLowerCase(), filter15) || contains(entry.now.toLowerCase(), filter15);
  }
  function nodes(value) {
    let value16 = value;
    if (object(value16)) {
      let map2 = value16;
      return Number(contains_key(map2, "kind") || contains_key(map2, "cells")) + map(values(map2), nodes).sum();
    } else if (Array.isArray(value16))
      return map(iter(value16), nodes).sum();
    else
      return 0;
  }
  function log_tree(log, view) {
    let rows = [], budget = 232, panes = [];
    for (let item17 of items(TABS)) {
      let tab = item17, order = collect(filter(iter(log).enumerate(), (arg18) => {
        let entry = arg18[1];
        return on_tab(entry, tab) && matches(entry, view.filter);
      }));
      if (view.newest)
        order.reverse();
      let sort = small(secondary("sort", (() => {
        if (view.newest)
          return "Sort Oldest First";
        else
          return "Sort Newest First";
      })())), pane = [row([fill(input("filter", "Filter Messages", view.filter)), sort])];
      if (budget = saturating_sub(budget, 2), is_empty(log))
        pane = append(pane, row([empty_state("", "Empty eh", "")]));
      else if (is_empty(order)) {
        let others = collect(filter(iter(TABS), (other) => !equal(other, tab)));
        pane = append(pane, row([
          empty_state("", `No results in ${tab}.`, `Maybe try ${others[0]} or ${others[1]}`)
        ]));
      }
      let drawn = 0;
      for (let item19 of items(iter(order).take(view.shown))) {
        let index = item19[0], entry = item19[1], part = [], avatar = map(get(view.avatars, entry.said.author), as_str) ?? "", place = view.place(entry.said.room);
        if (part = append(part, row([list_row(avatar, entry.said.name, when_text(entry.when), !0, [])])), part = append(part, row([text(plain_words(entry.said.body))])), !is_empty(place)) {
          let value21 = (() => {
            let value20 = [as_str(entry.kind), entry.ghost];
            if (value20[1] === !0)
              return ["Ghost pinged in", "danger"];
            else if (value20[0] === "edited")
              return ["Edited in", void 0];
            else
              return ["Deleted in", "danger"];
          })(), verb = value21[0], tone = value21[1], words = `${verb} ${place}`;
          part = append(part, row([
            (() => {
              let value22 = tone;
              if (value22 != null) {
                let tone23 = value22;
                return toned(text(words), tone23);
              } else if (value22 == null)
                return muted(words);
            })()
          ]));
        }
        if (equal(entry.kind, "edited"))
          part = append(part, row([muted(`Now: ${plain_words(entry.now)}`)]));
        for (let item24 of items(zip(iter(entry.said.files), iter(entry.said.files.map((_, i) => entry.kept?.[i]))).enumerate())) {
          let number = item24[0], name = item24[1][0], key = item24[1][1];
          part = append(part, row([
            (() => {
              let value25 = key;
              if (value25 != null)
                return list_row("", name, "", !1, [ghost(`save.${index}.${number}`, "Save")]);
              else if (value25 == null)
                return list_row("", name, "Not kept", !1, []);
            })()
          ]));
        }
        let cost = map(iter(part), nodes).sum();
        if (cost > budget)
          break;
        budget -= cost, pane = extended(pane, part), drawn += 1;
      }
      if (drawn < len(order) && budget >= 2)
        budget -= 2, pane = append(pane, row([small(secondary("more", "Load more"))]));
      panes = append(panes, { label: tab, rows: pane });
    }
    rows = append(rows, row([{ kind: "tabs", id: "tab", tabs: panes }]));
    let visible = filter(iter(log), (entry) => matches(entry, view.filter)).count();
    return rows = append(rows, end_buttons([
      enabled(danger("clear.visible", "Clear visible logs"), visible > 0),
      danger("clear.all", "Clear all logs")
    ])), tree(rows);
  }

  class Said {
    toJSON() {
      let result = { ...this };
      if (!this.webhook)
        delete result.webhook;
      return result;
    }
    room = "";
    author = "";
    name = "";
    body = "";
    at = 0;
    bot = !1;
    webhook = !1;
    files = [];
    media = [];
    mentions_me = !1;
    own = !1;
    avatar = "";
    static of(message) {
      return Object.assign(new Said, {
        room: clone(message.room),
        author: clone(message.author.id),
        name: clone(message.author.display_name) ?? clone(message.author.name),
        body: clone(message.body),
        at: message.at,
        bot: message.author.bot,
        webhook: message.webhook,
        files: collect(map(iter(message.attachments), (file) => clone(file.name))),
        media: collect(map(iter(message.attachments), (file) => clone(file.media))),
        mentions_me: message.mentions_me,
        own: message.author.own,
        avatar: clone(message.author.avatar) ?? ""
      });
    }
  }

  class Gone {
    id = "";
    room = "";
    cleared = !1;
  }

  class Entry {
    toJSON() {
      let result = { ...this };
      if (!this.ghost)
        delete result.ghost;
      return result;
    }
    kind = "";
    message = "";
    said = new Said;
    now = "";
    when = 0;
    kept = [];
    ghost = !1;
  }

  class LogView {
    filter = "";
    newest = !1;
    shown = 0;
    avatars = Object.create(null);
    place = void 0;
  }

  class Logger {
    host = new Host;
    config = void 0;
    gone = void 0;
    seen = Object.create(null);
    order = [];
    names = Object.create(null);
    avatars = Object.create(null);
    server_names = Object.create(null);
    server_icons = Object.create(null);
    servers_asked = !1;
    nsfw = Object.create(null);
    opened = [];
    choosing = Object.create(null);
    candidates = Object.create(null);
    filter = "";
    shown = 0;
    confirming = void 0;
    muted_servers = [];
    muted_channels = [];
    blocked = [];
    reading = void 0;
    $config() {
      if (this.config == null) {
        let config = restore(Config.default_(), this.host.get("config"));
        if (config.$migrate())
          this.host.put("config", config);
        this.config = config;
      }
      return this.config;
    }
    $change(edit) {
      let config = clone(this.$config());
      edit(config), this.host.put("config", config), this.config = config;
    }
    $ignored(said, own) {
      let config = clone(this.$config()), value26 = room_parts(said.room) ?? ["", as_str(said.room)], server = value26[0], channel = value26[1], wanted = config.scope.$wanted(said.room, said.author) || config.scope.allow && config.current && equal(this.$selected(), as_str(said.room));
      return own && config.own || said.bot && config.bots || said.webhook && config.webhooks || config.blocked && contains(this.blocked, said.author) || config.muted_servers && contains(this.muted_servers, server) || config.muted_channels && contains(this.muted_channels, channel) || !wanted || config.nsfw && this.$is_nsfw(said.room);
    }
    $ask_blocked() {
      let value27, answer;
      if (this.$config().blocked && (value27 = this.host.ask("people.blocked", {}, "blocked"), value27 != null) && (answer = value27, !0))
        this.$blocked_answered(answer);
    }
    $selected() {
      try {
        let value28 = requireValue(this.host.ask("rooms.selected", {}, "selected"));
        if (has(value28, "ok")) {
          let room = value28.ok;
          return map(as_str(room?.id), to_owned);
        } else
          return;
      } catch (error) {
        return propagate(error);
      }
    }
    $is_nsfw(room) {
      {
        let known = get(this.nsfw, room);
        if (known != null)
          return known;
      }
      let nsfw = (() => {
        let value30 = this.host.ask("rooms.get", { room }, "room");
        if (value30 != null && has(value30, "ok") && (() => {
          let found = value30.ok;
          return equal(found?.nsfw, !0);
        })()) {
          let found = value30.ok;
          return !0;
        } else
          return !1;
      })();
      return insert(this.nsfw, room, nsfw), nsfw;
    }
    $remember(id, said) {
      if (!is_empty(said.author) && !is_empty(said.name))
        insert(this.names, clone(said.author), clone(said.name));
      if (!is_empty(said.author) && starts_with(said.avatar, "https://"))
        insert(this.avatars, clone(said.author), clone(said.avatar));
      if (insert(this.seen, clone(id), said) == null) {
        push_back(this.order, id);
        while (len(this.order) > SEEN) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.seen, old);
        }
      }
    }
    $log(entry) {
      if (!clone(this.$config()).save)
        return;
      let log = this.host.get("log") ?? [];
      log = append(log, entry), this.$trim_and_put(log);
    }
    $trim_and_put(log) {
      let config = clone(this.$config()), spare32;
      if (config.preserve_current && config.minutes > 0)
        spare32 = this.$selected();
      else
        spare32 = void 0;
      trim(log, config.$most(), config.minutes, now_ms(), spare32), this.host.put("log", log);
    }
    $keep_files(message, said) {
      let config = clone(this.$config());
      if (!config.attachments || !config.save)
        return Array.from({ length: len(said.files) }, () => {
          return;
        });
      let index = this.host.get("files") ?? [], kept = [];
      for (let item33 of items(zip(iter(said.files), said.media).enumerate())) {
        let number = item33[0], name = item33[1][0], media = item33[1][1];
        if (!config.$keeps_file(name)) {
          kept = append(kept, void 0);
          continue;
        }
        let value34 = this.host.ask("media.get", { url: media }, "media");
        if (!(value34 != null && has(value34, "ok"))) {
          kept = append(kept, void 0);
          continue;
        }
        let file = value34.ok, bytes = as_u64(file?.bytes) ?? MAX;
        if (bytes > integer(config.file_kb) * 1024 || as_str(file?.bytes_base64) == null) {
          kept = append(kept, void 0);
          continue;
        }
        let key = `file:${message}:${number}`;
        this.host.put(key, { name, bytes_base64: file?.bytes_base64 }), index = append(index, [clone(key), bytes]), kept = append(kept, key);
      }
      let total = integer(config.files_total_kb) * 1024;
      while (map(iter(index), (arg35) => arg35[1]).sum() > total && !is_empty(index)) {
        let old = remove(index, 0)[0];
        this.host.remove(old);
      }
      return this.host.put("files", index), kept;
    }
    $versions(message) {
      let edits = this.host.get("edits") ?? Object.create(null);
      return clone(get(edits, message)) ?? [];
    }
    $apply_look() {
      let look = clone(this.$config().look);
      post("messages.retain_style", {
        red_text: look.red_text,
        red_ground: look.red_ground,
        strike: look.strike,
        faded: look.faded,
        tag: look.tag
      });
    }
    $place_of(room) {
      let value37 = room_parts(room);
      if (value37 == null)
        return "";
      let server = value37[0];
      if (equal(server, "@me"))
        return "DM";
      let channel = map(and_then(get(this.candidates, "channels"), (all) => find(iter(all), (arg39) => {
        let entry = arg39[1];
        return equal(entry.id, room);
      })), (arg38) => {
        let label = arg38[0];
        return clone(label);
      }), server_name = clone(get(this.server_names, server));
      {
        let value40 = [channel, server_name];
        if (value40[0] != null && value40[1] != null) {
          let channel41 = value40[0], server42 = value40[1];
          return `${channel41} (${server42})`;
        } else if (value40[0] != null && value40[1] == null)
          return value40[0];
        else if (value40[0] == null && value40[1] != null)
          return value40[1];
        else if (value40[0] == null && value40[1] == null)
          return "";
      }
    }
    $open_log(search) {
      this.filter = search, this.shown = this.$page_size(), this.$draw_log();
    }
    $page_size() {
      return clamp(integer(this.$config().page_size), 1, 1000);
    }
    $draw_log() {
      let log = this.host.get("log") ?? [], newest = is_none_or(this.config, (config) => config.newest_first), where_from = is_some_and(this.config, (config) => config.where_from), place = (room) => {
        if (where_from)
          return this.$place_of(room);
        else
          return "";
      }, view = Object.assign(new LogView, {
        filter: this.filter,
        newest,
        shown: this.shown,
        avatars: this.avatars,
        place
      });
      dialog(log_tree(log, view));
    }
    $confirm_clear(what) {
      let log = this.host.get("log") ?? [], body45;
      {
        let value46 = what;
        if (value46 === "visible")
          body45 = `Are you sure you want to clear ${filter(iter(log), (entry) => matches(entry, this.filter)).count()} logs`;
        else if (value46 === "all")
          body45 = "Are you sure you want to clear all the logs";
        else
          body45 = "Are you sure you want to clear all logs?";
      }
      this.confirming = what, dialog(tree([
        row([title("Clear logs")]),
        row([text(plain_words(body45))]),
        dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger")
      ]));
    }
    $clear_confirmed() {
      let value47 = take(this.confirming, (v) => this.confirming = void 0);
      if (value47 == null)
        return;
      let what = value47;
      {
        let value48 = as_str(what);
        if (value48 === "visible") {
          let filter = clone(this.filter);
          this.$forget((entry) => matches(entry, filter), (arg49) => !1), this.$draw_log();
        } else if (value48 === "all")
          this.$clear_all(), this.$draw_log();
        else
          this.$clear_all(), clear_slot("dialog"), toast("Cleared Logs");
      }
    }
    $gone() {
      if (this.gone == null)
        this.gone = this.host.get("gone") ?? [];
      return this.gone;
    }
    $note_gone(id, room) {
      let gone = this.$gone();
      if (iter(gone).any((g) => equal(g.id, id)))
        return;
      gone = append(gone, Object.assign(new Gone, { id, room, cleared: !1 }));
      let over = saturating_sub(len(gone), GONE);
      drain(gone, range(0, over));
      let all = clone(gone);
      this.host.put("gone", all);
    }
    $forget(drop, hide) {
      let log = this.host.get("log") ?? [], value50 = iter(log).partition((entry) => drop(entry)), removed = value50[0], kept = value50[1], touched = unique(map(iter(removed), (entry) => clone(entry.message)));
      if (!is_empty(removed)) {
        this.host.put("log", kept);
        let edits = this.host.get("edits") ?? Object.create(null), files = this.host.get("files") ?? [];
        for (let item51 of items(removed)) {
          let entry = item51;
          remove(edits, entry.message);
          for (let item52 of items(iter(entry.kept).flatten())) {
            let key = item52;
            this.host.remove(key), retain(files, (arg53) => {
              let name = arg53[0];
              return !equal(name, key);
            });
          }
        }
        this.host.put("edits", edits), this.host.put("files", files);
      }
      let changed = !1;
      for (let item54 of items(filter(iter(removed), (entry) => equal(entry.kind, "deleted")))) {
        let entry = item54;
        if (!iter(this.$gone()).any((g) => equal(g.id, entry.message))) {
          let room = clone(entry.said.room);
          append(this.$gone(), Object.assign(new Gone, { id: clone(entry.message), room, cleared: !1 }));
        }
        let id = clone(entry.message);
        {
          let value55, g;
          if ((value55 = find(iter(this.$gone()), (g) => equal(g.id, id) && !g.cleared), value55 != null) && (g = value55, !0))
            g.cleared = !0, changed = !0;
        }
      }
      for (let item56 of items(filter(iter(this.$gone()), (g) => !g.cleared))) {
        let g = item56;
        if (hide(g))
          g.cleared = !0, insert(touched, clone(g.id)), changed = !0;
      }
      if (changed) {
        let all = clone(this.$gone());
        this.host.put("gone", all), redecorate();
      }
      return len(touched);
    }
    $clear_message(message) {
      let had_edits = !is_empty(this.$versions(message)), touched = this.$forget((entry) => equal(entry.message, message), (g) => equal(g.id, message));
      if (equal(touched, 0) && had_edits) {
        let edits = this.host.get("edits") ?? Object.create(null);
        remove(edits, message), this.host.put("edits", edits);
      }
      redecorate(), toast((() => {
        if (touched > 0 || had_edits)
          return "Cleared this message's history";
        else
          return "Nothing was logged for this message";
      })());
    }
    $clear_room(room) {
      let touched = this.$forget((entry) => equal(entry.said.room, room), (g) => equal(g.room, room));
      toast(`Cleared the message log: ${touched} message${(() => {
        if (equal(touched, 1))
          return "";
        else
          return "s";
      })()}`);
    }
    $clear_all() {
      this.$forget((arg57) => !0, (arg58) => !0), this.host.remove("log"), this.host.remove("edits");
    }
    $export() {
      let log = this.host.get("log") ?? [], json_wanted = is_some_and(this.config, (config) => equal(config.export, "json")), value59 = (() => {
        if (json_wanted)
          return ["message-log.json", json_to_string_pretty(log) ?? ""];
        else
          return ["message-log.txt", collect(map(iter(log), line)).join(`
`)];
      })(), name = value59[0], text = value59[1];
      post("files.save", { name, text });
    }
    $scope_edit(list, entry, add) {
      this.$change((config) => {
        let items = config.scope.$list_mut(list);
        if (items != null) {
          if (retain(items, (item) => !equal(item.id, entry.id)), add)
            items = append(items, entry);
        }
      });
    }
    $menu_scope(action, target) {
      let toggled61;
      {
        let value62 = action;
        if (value62 === "toggle-server")
          toggled61 = ["servers", "server"];
        else if (value62 === "toggle-channel")
          toggled61 = ["channels", "channel"];
        else if (value62 === "toggle-dm")
          toggled61 = ["dms", "dm"];
        else if (value62 === "toggle-person")
          toggled61 = ["people", "person"];
        else
          toggled61 = void 0;
      }
      let target63;
      if (ends_with(action, "server"))
        target63 = server_id(target);
      else
        target63 = target;
      {
        let value64, list, kind;
        if ((value64 = toggled61, value64 != null) && (list = value64[0], !0) && (kind = value64[1], !0)) {
          let scope = this.$config().scope, listed = iter(scope.$list(list)).any((entry) => equal(entry.id, target63)), logged_now = equal(listed, scope.allow), action65 = `${(() => {
            if (logged_now)
              return "skip";
            else
              return "log";
          })()}-${kind}`;
          return this.$menu_scope(action65, target63);
        }
      }
      let value67 = (() => {
        let value66 = action;
        if (value66 === "skip-server")
          return [!1, "servers"];
        else if (value66 === "log-server")
          return [!0, "servers"];
        else if (value66 === "skip-channel")
          return [!1, "channels"];
        else if (value66 === "log-channel")
          return [!0, "channels"];
        else if (value66 === "skip-dm")
          return [!1, "dms"];
        else if (value66 === "log-dm")
          return [!0, "dms"];
        else if (value66 === "skip-person")
          return [!1, "people"];
        else if (value66 === "log-person")
          return [!0, "people"];
        else
          return;
      })(), log_it = value67[0], list = value67[1], allow = this.$config().scope.allow, add = equal(log_it, allow), name = this.$name_of(list, target63), icon68;
      {
        let value69 = list;
        if (value69 === "people")
          icon68 = clone(get(this.avatars, target63)) ?? "";
        else if (value69 === "servers")
          icon68 = clone(get(this.server_icons, target63)) ?? "";
        else
          icon68 = "";
      }
      this.$scope_edit(list, { id: target63, name, ...icon68 ? { icon: icon68 } : {} }, add), toast((() => {
        if (log_it)
          return `Logging ${name} from now on`;
        else
          return `Left ${name} out of the log`;
      })()), this.$draw_page();
    }
    $name_of(list, id) {
      let value70 = list;
      if (value70 === "people") {
        {
          let name = get(this.names, id);
          if (name != null)
            return clone(name);
        }
        {
          let value72 = this.host.ask("people.get", { person: id }, "person");
          if (value72 != null && has(value72, "ok") && (() => value72.ok != null)()) {
            let person = value72.ok;
            return as_str(person?.display_name) ?? as_str(person?.name) ?? id;
          } else
            return `User ${id}`;
        }
      } else if (value70 === "servers") {
        let rooms = this.$rooms();
        return otherwise(clone(get(this.server_names, id)), () => server_label(rooms, id));
      } else {
        let value73 = this.host.ask("rooms.get", { room: id }, "room");
        if (value73 != null && has(value73, "ok") && (() => value73.ok != null)()) {
          let room = value73.ok;
          {
            let name = as_str(room?.name) ?? id;
            if (equal(list, "channels"))
              return `#${name}`;
            else
              return name;
          }
        } else
          return id;
      }
    }
    $rooms() {
      let value74 = this.host.ask("rooms.list", { limit: 400 }, "rooms");
      if (value74 != null && has(value74, "ok") && Array.isArray(value74.ok))
        return value74.ok;
      else
        return [];
    }
    $refresh_candidates() {
      if (!this.servers_asked) {
        this.servers_asked = !0;
        {
          let answer = this.host.ask("servers.list", {}, "servers");
          if (answer != null)
            this.$servers_answered(answer);
        }
      }
      let rooms = this.$rooms(), servers = [], channels = [], dms = [];
      for (let item76 of items(rooms)) {
        let room = item76, id = as_str(room?.id) ?? "", name = as_str(room?.name) ?? "";
        if (equal(room?.dm, !0))
          dms = append(dms, [clone(name), { id, name, icon: "" }]);
        else {
          let value77, server;
          if ((value77 = as_str(room?.server), value77 != null) && (server = value77, !0)) {
            let icon = clone(get(this.server_icons, server)) ?? "";
            if (!iter(servers).any((arg78) => {
              let entry = arg78[1];
              return equal(entry.id, server);
            })) {
              let label = otherwise(clone(get(this.server_names, server)), () => server_label(rooms, server));
              servers = append(servers, [clone(label), { id: server, name: label, icon: clone(icon) }]);
            }
            let label = `#${name}`;
            channels = append(channels, [clone(label), { id, name: label, icon }]);
          }
        }
      }
      let people = collect(map(iter(this.names), (arg79) => {
        let id = arg79[0], name = arg79[1];
        return [
          clone(name),
          { id: clone(id), name: clone(name), icon: clone(get(this.avatars, id)) ?? "" }
        ];
      }));
      sort_by(people, (a, b) => cmp(a[0].toLowerCase(), b[0].toLowerCase()));
      for (let item80 of items([servers, channels, dms, people]))
        truncate(item80, 64);
      this.candidates = std_collections_HashMap_from([
        ["servers", servers],
        ["channels", channels],
        ["dms", dms],
        ["people", people]
      ]);
    }
    $servers_answered(answer) {
      let value81 = answer;
      if (!(has(value81, "ok") && Array.isArray(value81.ok)))
        return !1;
      let servers = value81.ok;
      this.muted_servers = clear(this.muted_servers), this.muted_channels = clear(this.muted_channels);
      for (let item82 of items(servers)) {
        let server = item82;
        {
          let value83, id, name;
          if ((value83 = [as_str(server?.id), as_str(server?.name)], value83[0] != null && value83[1] != null) && (id = value83[0], !0) && (name = value83[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value84, icon;
              if ((value84 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value84 != null) && (icon = value84, !0))
                insert(this.server_icons, id, icon);
            }
            if (equal(server?.muted, !0))
              insert(this.muted_servers, id);
            for (let item85 of items(iter(as_array(server?.muted_channels)).filter_map(as_str))) {
              let channel = item85;
              insert(this.muted_channels, channel);
            }
          }
        }
      }
      return !0;
    }
    $blocked_answered(answer) {
      let value86 = answer;
      if (!(has(value86, "ok") && Array.isArray(value86.ok)))
        return;
      let people = value86.ok;
      this.blocked = unique(map(iter(people).filter_map((person) => as_str(person?.id)), (id) => discord_id(id) ?? id));
    }
    $import_reply(tag, answer) {
      let value87;
      {
        let value88 = answer;
        if (has(value88, "ok")) {
          let value = value88.ok;
          value87 = clone(value);
        } else if (has(value88, "pending"))
          return;
        else if (has(value88, "denied") || has(value88, "error")) {
          let reason = value88.error?.message ?? value88.denied?.reason;
          return this.reading = void 0, toast(`Couldn't import the logs: ${reason}`);
        } else
          return this.reading = void 0, toast("Couldn't import the logs: this Yapfast can't open files for plugins");
      }
      if (equal(tag, "import.opened")) {
        let value90 = filter(as_u64(value87?.body), (arg89) => equal(value87?.opened, !0));
        if (value90 == null)
          return;
        let body = value90;
        return this.reading = [body, []], this.$read_more();
      }
      let value91 = take(this.reading, (v) => this.reading = void 0);
      if (value91 == null)
        return;
      let body = value91[0], bytes = value91[1], piece = and_then(as_str(value87?.data_base64), base64_decode) ?? "";
      if (extend_from_slice(bytes, piece), !equal(value87?.eof, !0) && !is_empty(piece))
        return this.reading = [body, bytes], this.$read_more();
      post("http.release", { body });
      let value92 = json_from_slice(bytes);
      if (failed(value92))
        return toast("Couldn't import the logs: the file isn't a JSON log Export logs wrote");
      let found = value92, log = this.host.get("log") ?? [], before = len(log);
      for (let item93 of items(found)) {
        let entry = item93;
        if (!iter(log).any((known) => equal(known.kind, entry.kind) && equal(known.message, entry.message) && equal(known.when, entry.when)))
          log = append(log, Object.assign(entry, { kept: [] }));
      }
      let added = len(log) - before;
      sort_by_key(log, (entry) => entry.when), this.$trim_and_put(log), toast(`Imported ${added} logs`);
    }
    $read_more() {
      let value94 = this.reading;
      if (value94 == null)
        return;
      let body = value94[0], bytes = value94[1], payload = { body, offset: len(bytes), length: 524288 };
      {
        let answer = this.host.ask("http.read", payload, "import.read");
        if (answer != null)
          this.$import_reply("import.read", answer);
      }
    }
    $icon_of(list, entry) {
      if (!is_empty(entry.icon))
        return clone(entry.icon);
      {
        let value96 = list;
        if (value96 === "servers")
          return clone(get(this.server_icons, entry.id)) ?? "";
        else if (value96 === "people")
          return clone(get(this.avatars, entry.id)) ?? "";
        else if (value96 === "channels")
          return and_then(room_parts(entry.id), (arg97) => {
            let server = arg97[0];
            return clone(get(this.server_icons, server));
          }) ?? "";
        else
          return "";
      }
    }
    $draw_page() {
      this.$refresh_candidates();
      let config = clone(this.$config()), number = (id, value, min, max, step) => ({
        kind: "number",
        id,
        text: "",
        value: to_string(value),
        min,
        max,
        step
      }), switch_2 = (id, label, on, description) => row([switch_(id, label, description, on)]), style98;
      if (config.look.red_ground && !config.look.red_text)
        style98 = "Red overlay";
      else
        style98 = "Red text";
      let edits = ["Inline", "A line under it", "A card", "Only in the menu"], edits_shown99;
      {
        let value100 = as_str(config.show_edits);
        if (value100 === "inline")
          edits_shown99 = edits[0];
        else if (value100 === "card")
          edits_shown99 = edits[2];
        else if (value100 === "menu")
          edits_shown99 = edits[3];
        else
          edits_shown99 = edits[1];
      }
      let rows = [
        row([caption("Deleted and edited")]),
        row([
          setting("Delete Style", "The style of deleted messages", dropdown("delete_style", "", ["Red text", "Red overlay"], style98))
        ]),
        switch_2("deletes", "Log Deletes", config.deletes, "Whether to log deleted messages"),
        switch_2("collapse", "Collapse Deleted", config.collapse, "Whether to collapse deleted messages, similar to blocked messages"),
        switch_2("edits", "Log Edits", config.edits, "Whether to log edited messages"),
        switch_2("attachments", "Log Deleted Attachments", config.attachments, "Whether to log deleted attachments"),
        row([
          setting("Inline Edits", "Whether to display edit history as part of message content, and how", dropdown("show_edits", "", edits, edits_shown99))
        ]),
        switch_2("bots", "Ignore Bots", config.bots, "Whether to ignore messages by bots"),
        switch_2("own", "Ignore Self", config.own, "Whether to ignore messages by yourself"),
        row([
          enabled(switch_("own_edits", "Ignore Self Edits", "Whether to ignore edits by yourself", config.own_edits || config.own), !config.own)
        ])
      ];
      rows = append(rows, row([caption("What is logged")])), rows = extended(rows, [
        switch_2("webhooks", "Ignore Webhooks", config.webhooks, "Whether to ignore messages by webhooks"),
        switch_2("blocked", "Ignore Blocked Users", config.blocked, "Whether to ignore messages by people you blocked"),
        switch_2("muted_servers", "Ignore Muted Guilds", config.muted_servers, "Messages in muted guilds will not be logged. Whitelisted users/channels in muted guilds will still be logged."),
        switch_2("muted_channels", "Ignore Muted Channels", config.muted_channels, "Messages in muted channels will not be logged. Whitelisted users/channels in muted guilds will still be logged."),
        switch_2("nsfw", "Ignore NSFW Channels", config.nsfw, "Whether to ignore messages in age-restricted channels")
      ]);
      let modes = ["Everything except what's listed", "Only what's listed"];
      if (rows = append(rows, row([
        setting("Log", "", segmented("mode", modes, modes[Number(config.scope.allow)]))
      ])), rows = append(rows, row([
        muted("Right-click a server, channel, conversation or person for Don't log this or Log this.")
      ])), config.scope.allow)
        rows = append(rows, switch_2("always_dms", "Always Log Direct Messages", config.scope.always_dms, "Always log DMs")), rows = append(rows, switch_2("current", "Always Log Current Channel", config.current, "Always log current selected channel."));
      let unpicked = !1;
      for (let item101 of items(LISTS)) {
        let list = item101[0], title = item101[1], entries = config.scope.$list(list), offered = is_some_and(get(this.candidates, list), (all) => !is_empty(all));
        if (is_empty(entries) && !offered) {
          unpicked = !0;
          continue;
        }
        let title102;
        if (config.scope.allow)
          title102 = `Whitelisted ${title}`;
        else
          title102 = `Ignore ${title}`;
        let caption103;
        if (is_empty(entries))
          caption103 = title102;
        else
          caption103 = `${title102} · ${len(entries)}`;
        rows = append(rows, row([caption(caption103)]));
        for (let item104 of items(iter(entries).enumerate())) {
          let index = item104[0], entry = item104[1], icon = this.$icon_of(list, entry);
          rows = append(rows, row([
            list_row(icon, entry.name, "", !equal(list, "servers") && !equal(list, "channels"), [
              ghost(`remove.${list}.${index}`, "Remove")
            ])
          ]));
        }
        let options = map(get(this.candidates, list), (all) => collect(map(iter(all), (arg105) => {
          let label = arg105[0], entry = arg105[1];
          return [clone(label), clone(entry.icon)];
        }))) ?? [];
        if (is_empty(options))
          rows = append(rows, row([muted("Nothing more to add.")]));
        else {
          let chosen = otherwise(clone(get(this.choosing, list)), () => clone(options[0][0]));
          rows = append(rows, row([
            setting_with("", "", [
              picker_with_icons(`pick.${list}`, "", options, chosen),
              small(secondary(`add.${list}`, "Add"))
            ])
          ]));
        }
      }
      if (unpicked)
        rows = append(rows, row([
          empty_state("inbox", "Nothing to pick yet", "Servers and channels show up here once they load, and people once they write while Message Logger runs. Or right-click one.")
        ]));
      rows = extended(rows, group("Saved logs", [
        switch_2("save", "Save Messages", config.save, "Whether to save the deleted and edited messages."),
        row([
          setting("Message Limit", "Maximum number of messages to save. Older messages are deleted when the limit is reached. 0 means there is no limit", number("keep", config.keep, 0, MOST_KEPT, 10))
        ]),
        row([
          setting("Time Based Cleanup Minutes", "Automatically remove logged messages older than this many minutes. Set to 0 to disable time-based cleanup.", number("minutes", config.minutes, 0, 5256000, 60))
        ]),
        row([
          enabled(switch_("preserve_current", "Preserve Current Channel", "When enabled, messages in your currently selected channel are not affected by time-based cleanup.", config.preserve_current), config.minutes > 0)
        ]),
        switch_2("clear_on_start", "Clear Logs On Restart", config.clear_on_start, "Clear logs when Yapfast restarts."),
        row([
          setting("Attachment Size Limit In Kilobytes", "Maximum size of an attachment in kilobytes to save. Attachments larger than this size will not be saved.", number("file_kb", config.file_kb, 16, 700, 16))
        ]),
        row([
          setting("Attachment Storage Limit In Kilobytes", "All saved attachments together. The oldest go first past this.", number("files_total_kb", config.files_total_kb, 256, 15360, 256))
        ]),
        row([
          setting("Attachment File Extensions", "Comma separated list of file extensions to save. Attachments with file extensions not in this list will not be saved. Empty saves every kind.", input("extensions", "png,jpg,gif", config.extensions))
        ]),
        switch_2("newest_first", "Sort Newest", config.newest_first, "Sort logs by newest."),
        switch_2("where_from", "Show Where Message Is From", config.where_from, "Show message channel/author name and server name"),
        row([
          setting("Messages To Display At Once In Logs", "Number of messages to display at once in logs & number of messages to load when loading more messages in logs.", number("page_size", config.page_size, 1, 1000, 5))
        ]),
        row([
          setting("Export Format", "The file Export logs writes. Import logs reads a JSON one.", segmented("export_as", ["Text", "JSON"], (() => {
            if (equal(config.export, "json"))
              return "JSON";
            else
              return "Text";
          })()))
        ])
      ])), rows = extended(rows, group("Deleted look", [
        switch_2("strike", "Strikethrough Deleted", config.look.strike, "Draw deleted messages struck through"),
        switch_2("faded", "Fade Deleted", config.look.faded, "Draw deleted messages faded"),
        switch_2("tag", "Deleted Tag", config.look.tag, "Mark deleted messages with a deleted tag"),
        row([
          setting("Edits Shown", "How many earlier versions an edited message shows", number("max_edits", config.max_edits, 1, 50, 1))
        ])
      ])), rows = extended(rows, group("Notifications", [
        switch_2("ghost_pings", "Ghost Ping Notifications", config.ghost_pings, "Notify you when a message that mentioned you is deleted"),
        switch_2("toast_deletes", "Toast On Delete", config.toast_deletes, "Show a toast for each deleted message"),
        switch_2("toast_edits", "Toast On Edit", config.toast_edits, "Show a toast for each edited message")
      ])), rows = append(rows, end_buttons([
        secondary("export", "Export logs"),
        secondary("import", "Import logs"),
        secondary("clear", "Clear logs"),
        primary("open", "Open logs")
      ])), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      let radios = [
        ["show_edits", ["Inline", "A line under it", "A card", "Only in the menu"]],
        ["export_as", ["Text", "JSON"]]
      ];
      {
        let value106, name, index, value107, options, value109, option;
        if ((value106 = rsplit_once(id, "."), value106 != null) && (name = value106[0], !0) && (index = value106[1], !0) && (value107 = find(iter(radios), (arg108) => {
          let n = arg108[0];
          return equal(n, name);
        }), value107 != null) && (options = value107[1], !0) && (value109 = and_then(ok(parse(index)), (i) => get(options, i)), value109 != null) && (option = value109, !0)) {
          let option110 = option;
          return this.$page_input(name, option110);
        }
      }
      let on = equal(value, "true"), number = map(ok(decimal(value.trim())), (n) => integer(Math.max(Math.round(n), 0)));
      {
        let value111 = id;
        if (value111 === "deletes")
          this.$change((c) => c.deletes = on);
        else if (value111 === "edits")
          this.$change((c) => c.edits = on);
        else if (value111 === "bots")
          this.$change((c) => c.bots = on);
        else if (value111 === "own")
          this.$change((c) => c.own = on);
        else if (value111 === "#opened")
          this.servers_asked = !1, this.$ask_blocked();
        else if (value111 === "own_edits")
          this.$change((c) => c.own_edits = on);
        else if (value111 === "save")
          this.$change((c) => c.save = on);
        else if (value111 === "webhooks")
          this.$change((c) => c.webhooks = on);
        else if (value111 === "blocked")
          this.$change((c) => c.blocked = on), this.$ask_blocked();
        else if (value111 === "muted_servers")
          this.$change((c) => c.muted_servers = on);
        else if (value111 === "muted_channels")
          this.$change((c) => c.muted_channels = on);
        else if (value111 === "current")
          this.$change((c) => c.current = on);
        else if (value111 === "preserve_current")
          this.$change((c) => c.preserve_current = on);
        else if (value111 === "clear_on_start")
          this.$change((c) => c.clear_on_start = on);
        else if (value111 === "toast_edits")
          this.$change((c) => c.toast_edits = on);
        else if (value111 === "where_from")
          this.$change((c) => c.where_from = on);
        else if (value111 === "extensions") {
          let typed = joinText(chars(value).take(400));
          this.$change((c) => c.extensions = typed);
          return;
        } else if (value111 === "nsfw")
          this.$change((c) => c.nsfw = on);
        else if (value111 === "ghost_pings")
          this.$change((c) => c.ghost_pings = on);
        else if (value111 === "toast_deletes")
          this.$change((c) => c.toast_deletes = on);
        else if (value111 === "collapse")
          this.$change((c) => c.collapse = on), redecorate();
        else if (value111 === "always_dms")
          this.$change((c) => c.scope.always_dms = on);
        else if (value111 === "attachments")
          this.$change((c) => c.attachments = on);
        else if (value111 === "newest_first")
          this.$change((c) => c.newest_first = on);
        else if (value111 === "red_text" || value111 === "red_ground" || value111 === "strike" || value111 === "faded" || value111 === "tag")
          this.$change((c) => {
            let value112 = id;
            if (value112 === "red_text")
              return c.look.red_text = on;
            else if (value112 === "red_ground")
              return c.look.red_ground = on;
            else if (value112 === "strike")
              return c.look.strike = on;
            else if (value112 === "faded")
              return c.look.faded = on;
            else
              return c.look.tag = on;
          }), this.$apply_look();
        else if (value111 === "mode")
          this.$change((c) => c.scope.allow = starts_with(value, "Only"));
        else if (value111 === "delete_style") {
          let overlay = equal(value, "Red overlay");
          this.$change((c) => {
            c.look.red_text = !overlay, c.look.red_ground = overlay;
          }), this.$apply_look();
        } else if (value111 === "mode.block")
          this.$change((c) => c.scope.allow = !1);
        else if (value111 === "mode.allow")
          this.$change((c) => c.scope.allow = !0);
        else if (value111 === "show_edits") {
          let mode113;
          {
            let value114 = value;
            if (value114 === "Inline")
              mode113 = "inline";
            else if (value114 === "A card")
              mode113 = "card";
            else if (value114 === "Only in the menu")
              mode113 = "menu";
            else
              mode113 = "line";
          }
          this.$change((c) => c.show_edits = mode113), redecorate();
        } else if (value111 === "export_as")
          this.$change((c) => c.export = (() => {
            if (equal(value, "JSON"))
              return "json";
            else
              return "text";
          })());
        else if (value111 === "max_edits" || value111 === "file_kb" || value111 === "files_total_kb" || value111 === "keep" || value111 === "minutes" || value111 === "page_size") {
          let value115 = number;
          if (value115 == null)
            return;
          let number116 = value115;
          this.$change((c) => {
            let value117 = id;
            if (value117 === "max_edits")
              return c.max_edits = clamp(number116, 1, 50);
            else if (value117 === "file_kb")
              return c.file_kb = clamp(number116, 16, 700);
            else if (value117 === "files_total_kb")
              return c.files_total_kb = clamp(number116, 256, 15360);
            else if (value117 === "keep")
              return c.keep = Math.min(number116, MOST_KEPT);
            else if (value117 === "page_size")
              return c.page_size = clamp(number116, 1, 1000);
            else
              return c.minutes = Math.min(number116, 5256000);
          });
        } else if (value111 === "import") {
          {
            let value118 = this.host.ask("files.open", { title: "Import logs", extensions: ["json"] }, "import.opened");
            if (value118 != null) {
              let answer = value118;
              this.$import_reply("import.opened", answer);
            } else if (value118 == null)
              ;
          }
          return;
        } else if (value111 === "open") {
          this.$open_log("");
          return;
        } else if (value111 === "export") {
          this.$export();
          return;
        } else if (value111 === "clear") {
          this.$confirm_clear("page");
          return;
        } else {
          {
            let list = strip_prefix(id, "pick.");
            if (list != null) {
              insert(this.choosing, list, value);
              return;
            }
          }
          {
            let list = strip_prefix(id, "add.");
            if (list != null) {
              let value121 = clone(get(this.candidates, list));
              if (value121 == null)
                return;
              let candidates = value121, label = otherwise(clone(get(this.choosing, list)), () => map(first(candidates), (arg122) => {
                let label = arg122[0];
                return clone(label);
              }));
              {
                let value123, entry;
                if ((value123 = find(iter(candidates), (arg124) => {
                  let l = arg124[0];
                  return equal(l, label);
                }), value123 != null) && (entry = value123[1], !0))
                  this.$scope_edit(list, entry, !0);
              }
            } else {
              let rest = strip_prefix(id, "remove.");
              if (rest != null) {
                let value126 = split_once(rest, ".");
                if (value126 == null)
                  return;
                let list = value126[0], index = value126[1], value127 = parse(index);
                if (failed(value127))
                  return;
                let index128 = value127, list129 = list;
                this.$change((c) => {
                  let value130, items;
                  if ((value130 = c.scope.$list_mut(list129), value130 != null) && (items = value130, !0) && index128 < len(items))
                    remove(items, index128);
                });
              } else
                return;
            }
          }
        }
      }
      this.$draw_page();
    }
    $decorate(request) {
      try {
        if (iter(this.$gone()).any((g) => g.cleared && equal(g.id, request.message)))
          return { hide: !0 };
        let config = clone(this.$config());
        if (config.collapse && !contains(this.opened, request.message)) {
          let log = this.host.get("log") ?? [];
          {
            let value131, entry;
            if ((value131 = find(iter(log).rev(), (entry) => equal(entry.kind, "deleted") && equal(entry.message, request.message)), value131 != null) && (entry = value131, !0))
              return { hide: !0, tree: tree([
                row([
                  muted(`A deleted message from ${entry.said.name}`),
                  link("show-deleted", "Show")
                ])
              ]) };
          }
        }
        if (equal(config.show_edits, "menu"))
          return;
        let versions = this.$versions(request.message), shown = collect(iter(versions).rev().take(integer(Math.max(config.max_edits, 1)))), last = requireValue(first(shown));
        {
          let value132 = as_str(config.show_edits);
          if (value132 === "card") {
            let rows = iter_once(row([caption("Earlier versions")])).chain(map(iter(shown), (body) => row([text(plain_words(body))])));
            return Decoration.card(tree(rows)).$into_answer();
          } else if (value132 === "inline") {
            let chain = collect(map(iter(shown).rev(), (body) => `${plain_words(body)} (edited)`));
            return Decoration.annotation(chain.join(`
`), "muted").$into_answer();
          } else
            return Decoration.annotation(`Before the edit: ${plain_words(last)}`, "muted").$into_answer();
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), this.$config().clear_on_start)
        this.$clear_all();
      this.$apply_look(), this.$ask_blocked(), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item133 of items(answers.replies)) {
        let tag = item133[0], answer = item133[1];
        {
          let value134 = as_str(tag);
          if (value134 === "servers")
            redraw |= this.$servers_answered(answer);
          else if (value134 === "blocked")
            this.$blocked_answered(answer);
          else if (value134 === "import.opened" || value134 === "import.read")
            this.$import_reply(tag, answer);
        }
      }
      if (redraw)
        this.$draw_page();
    }
    $event(_ctx, event) {
      let own = event.own;
      {
        let value135, server, name;
        if (equal(to_string(event.kind), "server_join") && (value135 = [as_str(event.payload?.server), as_str(event.payload?.name)], value135[0] != null && value135[1] != null) && (server = value135[0], !0) && (name = value135[1], !0))
          insert(this.server_names, server, name);
      }
      {
        let value136 = event;
        if (value136?.kind === "message_create") {
          let value137, message2;
          if ((value137 = message(event), value137 != null) && (message2 = value137, !0)) {
            let said = Said.of(message2);
            this.$remember(message2.id, said);
          }
        } else if (value136?.kind === "message_update") {
          let value138 = message(event);
          if (value138 == null)
            return;
          let message2 = value138, value139 = clone(get(this.seen, message2.id));
          if (value139 == null) {
            this.$remember(clone(message2.id), Said.of(message2));
            return;
          }
          let before = value139;
          if (!message2.edited || equal(before.body, message2.body) || !this.$config().edits || own && this.$config().own_edits || this.$ignored(before, own))
            return;
          if (this.$config().toast_edits)
            toast(`${before.name} edited: ${clip(readable(message2.body, this.names), 120)}`);
          let edits = this.host.get("edits") ?? Object.create(null);
          append(entry(edits, clone(message2.id)).$or_default(), clone(before.body));
          while (len(edits) > EDITED) {
            let first = clone(keys(edits).next());
            {
              let first141 = first;
              if (first141 != null)
                remove(edits, first141);
            }
          }
          this.host.put("edits", edits), this.$log(Object.assign(new Entry, {
            kind: "edited",
            message: clone(message2.id),
            said: clone(before),
            now: clone(message2.body),
            when: event.at,
            kept: [],
            ghost: !1
          })), insert(this.seen, clone(message2.id), Object.assign(before, { body: message2.body }));
        } else if (value136?.kind === "message_delete") {
          let id = as_str(event.payload?.id) ?? "", room = event.room ?? "";
          this.$note_gone(id, room);
          let given = map(ok(clone(event.payload?.message)), (message) => Said.of(message)), value142 = otherwise(given, () => clone(get(this.seen, id)));
          if (value142 == null)
            return;
          let said = value142, own143 = own || said.own, config = clone(this.$config());
          if (config.ghost_pings && said.mentions_me && !own143)
            post("notify.send", {
              text: `Ghost ping: ${said.name} deleted a message that mentioned you: ${clip(readable(said.body, this.names), 200)}`
            });
          if (!config.deletes || this.$ignored(said, own143))
            return;
          if (config.toast_deletes)
            toast(`${said.name} deleted: ${clip(readable(said.body, this.names), 120)}`);
          let kept = this.$keep_files(id, said), ghost = said.mentions_me && !own143;
          this.$log(Object.assign(new Entry, {
            kind: "deleted",
            message: id,
            said,
            now: "",
            when: event.at,
            kept,
            ghost
          }));
        }
      }
      return;
    }
    $command(_ctx, command) {
      if (equal(command.name, "logger-clear"))
        return this.$clear_all(), { notice: { text: "Cleared the message log" } };
      return this.$config(), this.$open_log(command.options.search ?? ""), "none";
    }
    $input(_ctx, input) {
      let value144 = input;
      if (value144?.kind === "dismissed" && (() => {
        let slot = value144.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value144.slot;
        this.confirming = void 0;
      } else if (value144?.kind === "menu" && (() => {
        let { action, target } = value144;
        return equal(action, "history");
      })()) {
        let { action, target } = value144;
        {
          let versions = this.$versions(target);
          {
            let now = get(this.seen, target);
            if (now != null)
              versions = append(versions, clone(now.body));
          }
          let last = len(versions), first = saturating_sub(last, 8), panes = collect(map(iter(versions).enumerate().skip(first), (arg146) => {
            let index = arg146[0], body = arg146[1], label147;
            if (equal(index + 1, last) && contains_key(this.seen, target))
              label147 = "Current";
            else
              label147 = `Version ${index + 1}`;
            return { label: label147, rows: [row([text(plain_words(body))])] };
          })), rows = [row([title("Message edit history")])];
          if (len(panes) < 2)
            rows = append(rows, row([muted("No earlier versions of this message were logged.")])), rows = extended(rows, map(iter(versions), (body) => row([text(plain_words(body))])));
          else
            rows = append(rows, row([{ kind: "tabs", id: "versions", tabs: panes }]));
          dialog(tree(rows));
        }
      } else if (value144?.kind === "menu" && (() => {
        let { action, target } = value144;
        return equal(action, "clear-history");
      })()) {
        let { action, target } = value144;
        this.$clear_message(target);
      } else if (value144?.kind === "menu" && (() => {
        let { action, target } = value144;
        return equal(action, "clear-log");
      })()) {
        let { action, target } = value144;
        this.$clear_room(target);
      } else if (value144?.kind === "menu" && (() => {
        let action = value144.action;
        return equal(action, "open-logs");
      })()) {
        let action = value144.action;
        this.$config(), this.$open_log("");
      } else if (value144?.kind === "menu") {
        let { action, target } = value144;
        this.$menu_scope(action, target);
      } else if (value144?.kind === "widget" && (() => {
        let { slot, id, value } = value144;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value144;
        this.$page_input(id, value);
      } else if (value144?.kind === "widget" && (() => {
        let { slot, id, subject } = value144;
        return equal(slot, "message") && equal(id, "show-deleted");
      })()) {
        let { slot, id, subject } = value144;
        insert(this.opened, subject), redecorate();
      } else if (value144?.kind === "widget" && (() => {
        let { slot, id, value } = value144;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value144;
        {
          let value148 = as_str(id);
          if (value148 === "export")
            return this.$export();
          else if (value148 === "filter")
            return this.filter = value, this.$draw_log();
          else if (value148 === "more")
            return this.shown += this.$page_size(), this.$draw_log();
          else if (value148 === "sort")
            return this.$change((c) => c.newest_first = !c.newest_first), this.$draw_log();
          else if (value148 === "clear.visible")
            return this.$confirm_clear("visible");
          else if (value148 === "clear.all")
            return this.$confirm_clear("all");
          else if (value148 === "clear.confirm")
            return this.$clear_confirmed();
          else if (value148 === "clear.cancel") {
            if (equal(take(this.confirming, (v) => this.confirming = void 0), "page"))
              clear_slot("dialog");
            else
              this.$draw_log();
            return;
          }
        }
        {
          let rest = strip_prefix(id, "save.");
          if (rest != null) {
            let log = this.host.get("log") ?? [], parts = split(rest, "."), value150 = [
              and_then(parts.next(), (n) => ok(parse(n))),
              and_then(parts.next(), (n) => ok(parse(n)))
            ];
            if (!(value150[0] != null && value150[1] != null))
              return;
            let index = value150[0], number = value150[1], value151 = clone(and_then(get(log, index), (entry) => get(entry.kept, number)));
            if (!(value151 != null && value151 != null))
              return;
            let key = value151;
            {
              let file = this.host.get(key);
              if (file != null)
                post("files.save", { name: file?.name, bytes_base64: file?.bytes_base64 });
            }
          }
        }
      }
    }
  }
  var plugin = new Logger;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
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
