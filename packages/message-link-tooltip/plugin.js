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

  // packages/message-link-tooltip/main.js
  var exports_main = {};
  __export(exports_main, {
    FETCHES: () => FETCHES,
    HELD: () => HELD,
    Link: () => Link,
    Shape: () => Shape,
    Tooltips: () => Tooltips,
    addresses: () => addresses,
    bare: () => bare,
    clip: () => clip2,
    describe: () => describe,
    invisible: () => invisible,
    links: () => links,
    one_line: () => one_line,
    page: () => page,
    readable: () => readable,
    when: () => when
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-link-tooltip/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-link-tooltip",
    name: "Message Link Tooltip",
    version: "1.0.1",
    description: "Rest the pointer on a link to a Discord message and a line shows what that message says: who wrote it, where, when and its files, if you like. A linked message from a conversation that isn't open is read from Discord, as Discord's own client reads it. A port of Equicord's MessageLinkTooltip. Similar: Message Link Embeds.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-link-tooltip",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-link-tooltip",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["startup", "decorate", "event:room_selected", "event:message_create", "event:message_update"] },
    permissions: { capabilities: ["messages.read", "servers.read"] },
    settings: [
      { key: "on_link", type: "bool", label: "On link", description: "Show tooltip when hovering over message links", default: !0 },
      { key: "length", type: "integer", label: "Characters of the message shown", description: "A tooltip is one line of at most 280 characters, the author and the place included.", default: 200, min: 20, max: 280 },
      { key: "author", type: "bool", label: "Who wrote it", default: !0 },
      { key: "channel", type: "bool", label: "The channel it's in", default: !0 },
      { key: "server", type: "bool", label: "The server it's in, for a link to another server", default: !0 },
      { key: "time", type: "bool", label: "When it was sent", default: !1 },
      { key: "attachments", type: "bool", label: "Its files", default: !0 },
      { key: "loading", type: "bool", label: "Say Loading… until it arrives", default: !0 },
      { key: "own", type: "bool", label: "On links in your own messages too", default: !0 }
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
  var contains_key = has;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii = (x) => /^[\x00-\x7f]*$/.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
  var len_utf8 = (x) => String(x).length;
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
  var rsplit = (x, p) => split(x, p).rev(), split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function match_indices(x, p) {
    let a = [];
    for (let i = 0;i < x.length; ) {
      let j = find(x.slice(i), p);
      if (j == null)
        break;
      let s = typeof p === "string" ? p : x[i + j];
      a.push([i + j, s]), i += j + Math.max(s.length, 1);
    }
    return iter(a);
  }
  var matches = (x, p) => map(match_indices(x, p), (pair) => pair[1]);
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var is_control = (c) => /^\p{Cc}$/u.test(c);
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // packages/message-link-tooltip/main.js
  var HELD = 2000, FETCHES = 8;
  function addresses(text) {
    let lower = text.toLowerCase(), found = [], from = 0;
    {
      let value1, offset;
      while ((value1 = find(lower.slice(from, void 0), "http"), value1 != null) && (offset = value1, !0)) {
        let start = from + offset, scheme = find(iter(["https://", "http://"]), (scheme) => starts_with(lower.slice(start, void 0), scheme)), in_word = is_some_and(chars(text.slice(0, start)).next_back(), is_alphanumeric), value3 = filter(scheme, (arg2) => !in_word);
        if (value3 == null) {
          from = start + 4;
          continue;
        }
        let scheme4 = value3, length = find(text.slice(start, void 0), (c) => is_whitespace(c) || is_control(c) || (() => {
          let value5 = c;
          if (value5 === "<" || value5 === ">" || value5 === '"')
            return !0;
          else
            return !1;
        })()) ?? len(text) - start, end = start + length, count = (slice, wanted) => matches(slice, wanted).count();
        {
          let value6, last;
          while ((value6 = chars(text.slice(start, end)).next_back(), value6 != null) && (last = value6, !0)) {
            let slice = text.slice(start, end);
            if ((() => {
              let value7 = last;
              if (value7 === "." || value7 === "," || value7 === ":" || value7 === ";" || value7 === "!" || value7 === "?" || value7 === "'" || value7 === "*" || value7 === "~" || value7 === "|")
                return !0;
              else
                return !1;
            })() || equal(last, ")") && count(slice, "(") < count(slice, ")") || equal(last, "]") && count(slice, "[") < count(slice, "]"))
              end -= len_utf8(last);
            else
              break;
          }
        }
        if (end > start + len(scheme4))
          found = append(found, text.slice(start, end));
        from = Math.max(end, start + len(scheme4));
      }
    }
    return found;
  }
  function links(body) {
    let out = [];
    for (let item8 of items(addresses(body))) {
      let url = item8, lower = url.toLowerCase(), value9 = map(find(iter([
        "https://discord.com/channels/",
        "https://canary.discord.com/channels/",
        "https://ptb.discord.com/channels/",
        "https://discordapp.com/channels/",
        "https://www.discord.com/channels/"
      ]), (prefix) => starts_with(lower, prefix)), (prefix) => url.slice(len(prefix), void 0));
      if (value9 == null)
        continue;
      let parts = collect(split(value9, ["/", "?", "#"]));
      if (len(parts) < 3 || !(equal(parts[0], "@me") || is_snowflake(parts[0])) || !is_snowflake(parts[1]) || !is_snowflake(parts[2]))
        continue;
      if (iter(out).any((link) => equal(link.url, url)))
        continue;
      out = append(out, Object.assign(new Link, {
        url,
        room: `discord:${parts[0]}:${parts[1]}`,
        server: parts[0],
        message: parts[2]
      }));
    }
    return out;
  }
  function bare(id) {
    return discord_id(id) ?? id;
  }
  function one_line(text) {
    let chars2 = collect(chars(text)), out = "";
    for (let item11 of items(iter(chars2).enumerate())) {
      let at = item11[0], c = item11[1];
      if (is_control(c) || (() => {
        let value12 = c;
        if (value12 === "\u2028" || value12 === "\u2029")
          return !0;
        else
          return !1;
      })()) {
        out = append(out, " ");
        continue;
      }
      let joins = equal(c, "‍") && at > 0 && at + 1 < len(chars2) && !is_ascii(chars2[at - 1]) && !is_ascii(chars2[at + 1]);
      if (invisible(c) && !joins)
        continue;
      out = append(out, c);
    }
    return collect(split_whitespace(out)).join(" ");
  }
  function invisible(c) {
    return (() => {
      let value13 = c;
      if (value13 === "­" || value13 === "͏" || value13 === "؜" || value13 === "ᅟ" || value13 === "ᅠ" || value13 === "឴" || value13 === "឵" || value13 === "᠎" || value13 >= "​" && value13 <= "‏" || value13 >= "‪" && value13 <= "‮" || value13 >= "⁠" && value13 <= "⁤" || value13 >= "⁦" && value13 <= "⁯" || value13 === "ㅤ" || value13 === "\uFEFF" || value13 === "ﾠ" || value13 >= "￹" && value13 <= "￻" || value13 >= "\uDB40\uDC00" && value13 <= "\uDB40\uDC7F")
        return !0;
      else
        return !1;
    })();
  }
  function clip2(text, most) {
    return clip(text, Math.max(most, 1));
  }
  function when(at_ms, offset) {
    let seconds = integer(Math.trunc(at_ms / 1000)) + offset * 60, days = div_euclid(seconds, 86400), of_day = rem_euclid(seconds, 86400), z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month14;
    if (mp < 10)
      month14 = mp + 3;
    else
      month14 = mp - 9;
    let year = yoe + era * 400 + Number(month14 <= 2);
    return `${day} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][integer(month14 - 1)]} ${year}, ${format(Math.trunc(of_day / 3600), "02")}:${format(Math.trunc(of_day % 3600 / 60), "02")}`;
  }
  function readable(text, names, time) {
    let out = "", rest = text;
    {
      let value15, open;
      while ((value15 = find(rest, "<"), value15 != null) && (open = value15, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value16 = filter(find(after, ">"), (close) => close <= 64);
        if (value16 == null) {
          out = append(out, "<"), rest = after;
          continue;
        }
        let close = value16, inside = after.slice(0, close), digits = (s) => !is_empty(s) && bytes(s).all((b) => is_ascii_digit(b)), replaced17;
        {
          let value18, id;
          if ((value18 = filter(strip_prefix(inside, "@&"), (id) => digits(id)), value18 != null) && (id = value18, !0))
            replaced17 = "@role";
          else {
            let value19, id;
            if ((value19 = filter(map(strip_prefix(inside, "@"), (id) => strip_prefix(id, "!") ?? id), (id) => digits(id)), value19 != null) && (id = value19, !0))
              replaced17 = map_or_else(get(names, id), () => "@user", (name) => `@${name}`);
            else if (is_some_and(strip_prefix(inside, "#"), digits))
              replaced17 = "#channel";
            else {
              let value20, emoji;
              if ((value20 = otherwise(strip_prefix(inside, "a:"), () => strip_prefix(inside, ":")), value20 != null) && (emoji = value20, !0))
                replaced17 = map(filter(split_once(emoji, ":"), (arg22) => {
                  let name = arg22[0], id = arg22[1];
                  return !is_empty(name) && digits(id);
                }), (arg21) => `:${arg21[0]}:`);
              else {
                let stamp = strip_prefix(inside, "t:");
                if (stamp != null)
                  replaced17 = map(and_then(split(stamp, ":").next(), (unix) => ok(parse(unix))), time);
                else
                  replaced17 = void 0;
              }
            }
          }
        }
        {
          let value24 = replaced17;
          if (value24 != null)
            out += value24;
          else if (value24 == null)
            out = append(out, "<"), out += inside, out = append(out, ">");
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }
  function describe(message, shape) {
    let head = [];
    {
      let value25, place;
      if ((value25 = shape.place, value25 != null) && (place = value25, !0))
        head = append(head, one_line(place));
    }
    {
      let value26, time;
      if ((value26 = shape.time, value26 != null) && (time = value26, !0))
        head = append(head, clone(time));
    }
    let line = "";
    if (!is_empty(head))
      line += `[${head.join(" · ")}] `;
    if (shape.author) {
      let name = filter(clone(message.author.display_name), (name) => !is_empty(name.trim())) ?? clone(message.author.name), name27 = one_line(name);
      if (!is_empty(name27))
        line += `${clip2(name27, 40)}: `;
    }
    let body = one_line(message.body), files = "";
    if (shape.attachments && !is_empty(message.attachments)) {
      let names = collect(map(iter(message.attachments), (file) => one_line(file.name)));
      files = `\uD83D\uDCCE ${clip2(names.join(", "), 80)}`;
    }
    if (is_empty(body) && is_empty(files))
      line += "(no text)";
    else if (line += clip2(body, shape.length), !is_empty(files)) {
      if (!is_empty(body))
        line = append(line, " ");
      line += files;
    }
    return clip2(line.trim(), 280);
  }
  function page() {
    let form = (keys) => row([settings_form(keys)]), rows = group("Tooltips", [form(["on_link", "own", "loading"])]);
    rows = extended(rows, group("What a tooltip shows", [
      form(["length", "author", "channel", "server", "time", "attachments"])
    ])), set_slot("settings.page", tree(rows));
  }

  class Link {
    url = "";
    room = "";
    server = "";
    message = "";
  }

  class Shape {
    length = 0;
    author = !1;
    place = void 0;
    time = void 0;
    attachments = !1;
  }

  class Tooltips {
    host = new Host;
    held = Object.create(null);
    order = [];
    asked = [];
    wanted = [];
    fetching = !1;
    failed = [];
    rooms = Object.create(null);
    servers = Object.create(null);
    names = Object.create(null);
    open = "";
    offset = 0;
    $hold(message) {
      let id = bare(message.id);
      {
        let value28, author;
        if ((value28 = discord_id(message.author.id), value28 != null) && (author = value28, !0)) {
          let name = filter(clone(message.author.display_name), (name) => !is_empty(name.trim())) ?? clone(message.author.name);
          if (!is_empty(name) && len(this.names) < 4000)
            insert(this.names, author, name);
        }
      }
      if (remove(this.asked, id), remove(this.failed, id), insert(this.held, clone(id), message) == null) {
        push_back(this.order, id);
        while (len(this.order) > HELD) {
          let old = pop_front(this.order);
          if (old != null)
            remove(this.held, old);
        }
      }
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      {
        let id = strip_prefix(tag, "get:");
        if (id != null)
          return (() => {
            let value32 = answer;
            if (has(value32, "ok")) {
              let value = value32.ok;
              {
                let value33 = value;
                if (!failed(value33)) {
                  let message = value33;
                  return this.$hold(message), !0;
                } else if (failed(value33))
                  return remove(this.asked, id), insert(this.failed, id), !0;
              }
            } else
              return remove(this.asked, id), insert(this.failed, id), !0;
          })();
      }
      let value34 = answer;
      if (!has(value34, "ok"))
        return !1;
      let value = value34.ok;
      {
        let value35 = tag;
        if (value35 === "history") {
          for (let item36 of items(clone(as_array(value)) ?? [])) {
            let message = item36;
            {
              let value37, message38;
              if ((value37 = message, !failed(value37)) && (message38 = value37, !0))
                this.$hold(message38);
            }
          }
          return !1;
        } else if (value35 === "rooms") {
          for (let item39 of items(iter(as_array(value)))) {
            let room = item39;
            {
              let value40, id, name;
              if ((value40 = [as_str(room?.id), as_str(room?.name)], value40[0] != null && value40[1] != null) && (id = value40[0], !0) && (name = value40[1], !0))
                insert(this.rooms, id, name);
            }
          }
          return !1;
        } else if (value35 === "servers") {
          for (let item41 of items(iter(as_array(value)))) {
            let server = item41;
            {
              let value42, id, name;
              if ((value42 = [as_str(server?.id), as_str(server?.name)], value42[0] != null && value42[1] != null) && (id = value42[0], !0) && (name = value42[1], !0))
                insert(this.servers, id, name);
            }
          }
          return !0;
        } else if (value35 === "locale")
          return this.offset = as_i64(value?.utc_offset_minutes) ?? 0, !1;
        else
          return !1;
      }
    }
    $place(link) {
      let channel = this.host.boolean("channel"), server = this.host.boolean("server"), parts = [];
      if (channel) {
        let value43 = get(this.rooms, link.room);
        if (value43 != null && (() => {
          let name = value43;
          return equal(link.server, "@me");
        })())
          parts = append(parts, clone(value43));
        else if (value43 != null)
          parts = append(parts, `#${value43}`);
        else if (value43 == null && (() => equal(link.server, "@me"))())
          parts = append(parts, "a DM");
        else if (value43 == null)
          ;
      }
      let open_server = map(room_parts(this.open), (arg44) => arg44[0]) ?? "";
      if (server && !equal(link.server, "@me") && !equal(link.server, open_server)) {
        let name = get(this.servers, link.server);
        if (name != null)
          parts = append(parts, clone(name));
        else
          parts = append(parts, "another server");
      }
      return !is_empty(parts) ? (() => parts.join(" in "))() : void 0;
    }
    $decorate(request) {
      if (!this.host.boolean("on_link") || request.own && !this.host.boolean("own"))
        return;
      let found = links(request.body);
      if (is_empty(found))
        return;
      let shape = Object.assign(new Shape, {
        length: integer(clamp(this.host.integer("length"), 20, 280)),
        author: this.host.boolean("author"),
        attachments: this.host.boolean("attachments")
      }), time = this.host.boolean("time"), loading = this.host.boolean("loading"), tips = [];
      for (let item47 of items(iter(found).take(16))) {
        let link = item47;
        if (!contains_key(this.held, link.message) && !contains(this.failed, link.message) && insert(this.asked, clone(link.message))) {
          if (push_back(this.wanted, [clone(link.room), clone(link.message)]), !this.fetching)
            this.fetching = !0, post("timers.after", { interval_ms: 50, tag: "fetch" });
        }
        let text48;
        {
          let value49 = get(this.held, link.message);
          if (value49 != null) {
            let message = value49;
            {
              let shape50 = Object.assign(clone(shape), {
                place: this.$place(link),
                time: time ? (() => when(message.at, this.offset))() : void 0
              }), offset = this.offset, shown = clone(message);
              shown.body = readable(message.body, this.names, (unix) => when(integer(Math.max(unix, 0)) * 1000, offset)), text48 = describe(shown, shape50);
            }
          } else if (value49 == null && (() => contains(this.failed, link.message))())
            text48 = "Yapfast can't read this message: it may be deleted, or somewhere this account can't see";
          else if (value49 == null && (() => loading)())
            text48 = "Loading the linked message…";
          else if (value49 == null)
            continue;
        }
        tips = append(tips, Tooltip.link(link.url, text48));
      }
      return Object.assign(new Decoration, { tooltips: tips }).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), page(), this.$ask("app.locale", {}, "locale"), this.$ask("rooms.list", { limit: 1000 }, "rooms"), this.$ask("servers.list", {}, "servers");
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), changed = answers.touched();
      for (let item51 of items(answers.replies)) {
        let tag = item51[0], answer = item51[1];
        changed |= this.$reply(tag, answer);
      }
      if (changed)
        redecorate();
    }
    $timer(_ctx, tag) {
      if (!equal(tag, "fetch"))
        return;
      this.fetching = !1;
      let changed = !1;
      for (let item52 of items(range(0, FETCHES))) {
        let value53 = pop_front(this.wanted);
        if (value53 == null)
          break;
        let room = value53[0], message = value53[1], tag54 = `get:${message}`;
        {
          let answer = this.host.ask("messages.get", { room, message }, tag54);
          if (answer != null)
            changed |= this.$reply(tag54, answer);
        }
      }
      if (!is_empty(this.wanted))
        this.fetching = !0, post("timers.after", { interval_ms: 50, tag: "fetch" });
      if (changed)
        redecorate();
      return;
    }
    $event(_ctx, event) {
      {
        let value56 = event;
        if (value56?.kind === "room_selected") {
          this.open = event.room ?? "", this.$ask("rooms.list", { limit: 1000 }, "rooms");
          let room = clone(this.open);
          this.$ask("messages.history", { room, limit: 100 }, "history");
        } else if (value56?.kind === "message_create" || value56?.kind === "message_update") {
          let value57, message2;
          if ((value57 = message(event), value57 != null) && (message2 = value57, !0)) {
            let linked = contains_key(this.held, bare(message2.id));
            if (this.$hold(message2), linked && (() => {
              if (event?.kind === "message_update")
                return !0;
              else
                return !1;
            })())
              redecorate();
          }
        }
      }
      return;
    }
  }
  var plugin = new Tooltips;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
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
