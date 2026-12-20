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

  // packages/expression-manager/main.js
  var exports_main = {};
  __export(exports_main, {
    ADMINISTRATOR: () => ADMINISTRATOR,
    CREATE_EXPRESSIONS: () => CREATE_EXPRESSIONS,
    EMOJI_BYTES: () => EMOJI_BYTES,
    GESTURE_MS: () => GESTURE_MS,
    Job: () => Job,
    MANAGE_EXPRESSIONS: () => MANAGE_EXPRESSIONS,
    MOST_SERVERS: () => MOST_SERVERS,
    Manager: () => Manager,
    STICKER_BYTES: () => STICKER_BYTES,
    acronym: () => acronym,
    custom_emoji: () => custom_emoji,
    emoji_file: () => emoji_file,
    emoji_link: () => emoji_link,
    emoji_name: () => emoji_name,
    icon_address: () => icon_address,
    may_add_expressions: () => may_add_expressions,
    sniff: () => sniff,
    stem: () => stem,
    sticker_file: () => sticker_file,
    sticker_link: () => sticker_link,
    sticker_name: () => sticker_name
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/expression-manager/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.expression-manager",
    name: "Expression Manager",
    version: "1.0.2",
    description: "Clone a custom emoji from its right-click menu in a message or on a reaction, or a sticker from its menu, to a server of yours, under a name you choose; upload a picture in a message as an emoji or a sticker; save emoji and stickers to files; copy and open a sticker's or an emoji's link. Discord refuses servers where you can't add expressions. A port of Vencord's ExpressionManager (EmoteCloner).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/expression-manager",
    source: "https://github.com/yapfast/plugins/tree/main/packages/expression-manager",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["menu", "event:room_selected", "event:message_create"] },
    permissions: {
      capabilities: ["servers.manage", "servers.read", "media.read", "messages.read", "files.save", "clipboard.write", "open.app", "storage"]
    },
    menus: [
      { target: "emoji", icon: "plus", label: "Clone emoji", action: "emoji" },
      { target: "emoji", icon: "link", label: "Copy emoji link", action: "emoji-copy" },
      { target: "sticker", icon: "link", label: "Copy sticker link", action: "sticker-copy" },
      { target: "sticker", icon: "globe", label: "Open sticker link", action: "sticker-open" },
      { target: "sticker", icon: "sticker", label: "Clone sticker", action: "sticker" },
      { target: "image", icon: "smile", label: "Upload as emoji", action: "image-emoji" },
      { target: "image", icon: "sticker", label: "Upload as sticker", action: "image-sticker" }
    ],
    settings: [
      { key: "links", type: "bool", label: "Copy and open buttons in the clone dialog", default: !0 },
      { key: "last_first", type: "bool", label: "Put the server you cloned to last first", default: !0 },
      { key: "sticker_tags", type: "string", label: "A cloned sticker's related emoji", description: "Discord wants one for every sticker; used when the sticker's own isn't known.", default: "👻", max_length: 64 },
      { key: "toasts", type: "bool", label: "A toast when a clone is done or fails", default: !0 }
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x, as_slice = to_owned;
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_whitespace = (x) => /^[\t\n\r\f ]$/.test(char(x)), is_ascii_digit = (x) => /^\d$/.test(char(x));
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png"), discord_Emoji_custom = (name, id, animated) => ({
    name,
    id,
    animated,
    key: name + ":" + id,
    url: discord_emoji_url(id, animated)
  });
  function discord_Emoji_parse(text) {
    let s = text.trim(), match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
    if (match)
      return discord_Emoji_custom(match[2], match[3], !!match[1]);
    if (s && !/^:[^:]+:$/.test(s))
      return { key: s, name: s, animated: !1 };
  }
  function emojiMarkup(e) {
    return e.id ? "<" + (e.animated ? "a" : "") + ":" + e.name + ":" + e.id + ">" : e.key;
  }
  var bitAnd = (a, b) => Number(BigInt(a ?? 0) & BigInt(b ?? 0));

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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/expression-manager/main.js
  var EMOJI_BYTES = 262144, STICKER_BYTES = 524288, GESTURE_MS = 4500, MOST_SERVERS = 120;
  function custom_emoji(key) {
    try {
      let emoji = requireValue(discord_Emoji_parse(key));
      return [requireValue(emoji.id), split(emoji.name, "~").next() ?? emoji.name, emoji.animated];
    } catch (error) {
      return propagate(error);
    }
  }
  function emoji_file(id, animated) {
    return discord_emoji_url(id, animated);
  }
  function emoji_link(id, animated) {
    return `${emoji_file(id, animated)}?size=128&quality=lossless`;
  }
  function sticker_file(id, ext) {
    return `https://media.discordapp.net/stickers/${id}.${ext}`;
  }
  function sticker_link(id) {
    return `${sticker_file(id, "png")}?size=512&lossless=true`;
  }
  function sniff(bytes) {
    if (starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10]))
      return "png";
    else if (starts_with(bytes, bytesArray("GIF8")))
      return "gif";
    else if (starts_with(bytes, [255, 216, 255]))
      return "jpg";
    else if (len(bytes) > 12 && equal(bytes.slice(0, 4), bytesArray("RIFF")) && equal(bytes.slice(8, 12), bytesArray("WEBP")))
      return "webp";
    else if (equal(find(iter(bytes), (b) => !is_ascii_whitespace(b)), 123))
      return "json";
    else
      return;
  }
  function emoji_name(name) {
    let out = joinText(map(chars(name), (c) => {
      if (is_ascii_alphanumeric(c) || equal(c, "_"))
        return c;
      else
        return "_";
    }).take(32));
    while (chars(out).count() < 2)
      out = append(out, "_");
    return out;
  }
  function sticker_name(name) {
    let out = joinText(chars(name.trim()).take(30));
    while (chars(out).count() < 2)
      out = append(out, "_");
    return out;
  }
  function stem(file) {
    let file1 = split(file, ["?", "#"]).next() ?? file, file2 = rsplit(file1, "/").next() ?? file1;
    return map(rsplit_once(file2, "."), (arg3) => arg3[0]) ?? file2;
  }
  function acronym(name) {
    return joinText(split_whitespace(name).filter_map((word) => chars(word).next()).take(6));
  }
  var ADMINISTRATOR = 8, MANAGE_EXPRESSIONS = 1073741824, CREATE_EXPRESSIONS = 8796093022208;
  function may_add_expressions(permissions) {
    try {
      let bits = requireValue(ok(parse(permissions.trim())));
      return !equal(bitAnd(bits, ADMINISTRATOR + MANAGE_EXPRESSIONS + CREATE_EXPRESSIONS), 0);
    } catch (error) {
      return propagate(error);
    }
  }
  function icon_address(icon) {
    let lower = icon.toLowerCase();
    if (!(starts_with(lower, "https://cdn.discordapp.com/") || starts_with(lower, "https://media.discordapp.net/")) || len(icon) > 2000)
      return;
    return `${split(icon, ["?", "#"]).next() ?? icon}?size=64`;
  }

  class Job {
    kind = void 0;
    title = "";
    tries = [];
    link = "";
    name = "";
    tags = "";
    description = "";
    bytes = void 0;
    ext = "";
    status = "";
    busy = !1;
    save_wanted = !1;
    target = "";
  }

  class Manager {
    host = new Host;
    job = new Job;
    room = "";
    servers = [];
    icons = Object.create(null);
    may_add = Object.create(null);
    names = Object.create(null);
    asked_at = 0;
    saving = !1;
    shown = !1;
    $toast(text) {
      if (this.host.boolean("toasts"))
        toast(text);
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $learn_servers(list) {
      let servers = [];
      for (let item6 of items(list)) {
        let server = item6, value7 = as_str(server?.id);
        if (value7 == null)
          continue;
        let id = value7;
        {
          let value8, icon;
          if ((value8 = and_then(as_str(server?.icon), icon_address), value8 != null) && (icon = value8, !0))
            insert(this.icons, id, icon);
        }
        {
          let may = and_then(as_str(server?.permissions), may_add_expressions);
          if (may != null)
            insert(this.may_add, id, may);
        }
        servers = append(servers, [id, as_str(server?.name) ?? "Server"]);
      }
      return sort_by_key(servers, (arg10) => arg10[1].toLowerCase()), servers;
    }
    $ordered_servers() {
      let servers = clone(this.servers);
      {
        let value11, last, value12, at;
        if (this.host.boolean("last_first") && (value11 = this.host.get("last"), value11 != null) && (last = value11, !0) && (value12 = iter(servers).position((arg13) => {
          let id = arg13[0];
          return equal(id, last);
        }), value12 != null) && (at = value12, !0)) {
          let server = remove(servers, at);
          insert(servers, 0, server);
        }
      }
      return servers;
    }
    $start(job) {
      if (this.asked_at = now_ms(), this.job = job, this.shown = !0, this.job.busy = !0, this.job.status = "Reading the picture…", is_empty(this.servers))
        this.$ask("servers.list", {}, "servers");
      this.$draw(), this.$fetch_next();
    }
    $fetch_next() {
      if (is_empty(this.job.tries)) {
        if (this.job.busy = !1, this.job.bytes == null && !starts_with(this.job.status, "Couldn't") && !contains(this.job.status, "Lottie"))
          this.job.status = "Couldn't read the picture.";
        this.$draw();
        return;
      }
      let url = remove(this.job.tries, 0);
      this.$ask("media.get", { url }, "media");
    }
    $got_media(answer) {
      let bytes14;
      {
        let value15 = answer;
        if (has(value15, "ok")) {
          let value = value15.ok;
          bytes14 = and_then(as_str(value?.bytes_base64), base64_decode);
        } else if (has(value15, "denied") || has(value15, "error")) {
          let reason = value15.error?.message ?? value15.denied?.reason;
          this.job.status = `Couldn't read the picture: ${reason}`, bytes14 = void 0;
        } else
          bytes14 = void 0;
      }
      let value16 = bytes14;
      if (value16 == null)
        return this.$fetch_next();
      let bytes17 = value16, cap18;
      if (equal(this.job.kind, "Sticker"))
        cap18 = STICKER_BYTES;
      else
        cap18 = EMOJI_BYTES;
      {
        let value19 = sniff(bytes17);
        if (value19 != null && value19 === "json")
          return this.job.tries = clear(this.job.tries), this.job.status = "This is a Lottie sticker (an animation Discord draws itself); Discord's upload takes PNG, APNG and GIF only.", this.$fetch_next();
        else if (value19 != null && value19 === "webp" || value19 == null)
          return this.job.status = "That file isn't a PNG, JPEG or GIF, which is what Discord takes.", this.$fetch_next();
        else if (value19 != null && (() => {
          let ext = value19;
          return len(bytes17) > cap18;
        })()) {
          let ext = value19;
          return this.job.status = `The ${ext.toUpperCase()} is ${div_ceil(len(bytes17), 1024)} KB; Discord takes ${(() => {
            if (equal(cap18, EMOJI_BYTES))
              return "emoji";
            else
              return "stickers";
          })()} up to ${Math.trunc(cap18 / 1024)} KB.`, this.$fetch_next();
        } else if (value19 != null) {
          let ext = value19;
          this.job.ext = ext, this.job.status = `${ext.toUpperCase()}, ${div_ceil(len(bytes17), 1024)} KB. Pick a server to add it to.`, this.job.bytes = bytes17, this.job.tries = clear(this.job.tries), this.job.busy = !1;
        }
      }
      if (this.job.save_wanted)
        if (this.job.save_wanted = !1, saturating_sub(now_ms(), this.asked_at) <= GESTURE_MS)
          this.$save();
        else
          this.job.status += " Press Save file again.";
      this.$draw();
    }
    $reply(tag, answer) {
      let value20 = tag;
      if (value20 === "media")
        this.$got_media(answer);
      else if (value20 === "servers") {
        let value21 = answer;
        if (has(value21, "ok")) {
          let value = value21.ok;
          this.servers = this.$learn_servers(map_or(as_array(value), [], as_slice)), this.$draw();
        } else if (value21 === "unsupported")
          this.$ask("rooms.list", { limit: 400 }, "rooms");
      } else if (value20 === "rooms") {
        let value22, rooms;
        if ((value22 = answer, has(value22, "ok") && Array.isArray(value22.ok)) && (rooms = value22.ok, !0)) {
          let servers = [];
          for (let item23 of items(rooms)) {
            let value24 = filter(as_str(item23?.server), (s) => !equal(s, "@me"));
            if (value24 == null)
              continue;
            let server = value24;
            if (iter(servers).any((arg25) => {
              let id = arg25[0];
              return equal(id, server);
            }))
              continue;
            let channels = collect(map(filter(iter(rooms), (r) => equal(r?.server, server)).filter_map((r) => as_str(r?.name)).take(2), (n) => `#${n}`));
            servers = append(servers, [server, `Server · ${channels.join(", ")}`]);
          }
          this.servers = servers, this.$draw();
        }
      } else if (value20 === "message") {
        let value26 = answer;
        if (!has(value26, "ok"))
          return this.job.busy = !1, this.job.status = "Couldn't read that message.", this.$draw();
        let message = value26.ok, index = parse(this.job.link) ?? 0, file = message?.attachments[index], address = as_str(file?.media) ?? as_str(file?.url) ?? "";
        if (is_empty(address))
          return this.job.busy = !1, this.job.status = "That picture has no address Yapfast can read.", this.$draw();
        let name = otherwise(map(as_str(file?.name), stem), () => "picture");
        this.job.name = (() => {
          if (equal(this.job.kind, "Emoji"))
            return emoji_name(name);
          else
            return sticker_name(name);
        })(), this.job.link = clone(address), this.job.tries = [address], this.$fetch_next();
      } else if (value20 === "added") {
        let value28 = (() => {
          let value27 = answer;
          if (has(value27, "ok"))
            return [!0, `Successfully cloned ${this.job.name} to ${this.job.target}!`];
          else if (has(value27, "denied") || has(value27, "error"))
            return [!1, `Failed to clone: ${value27.error?.message ?? value27.denied?.reason}`];
          else
            return [!1, "Failed to clone: this Yapfast can't add emoji or stickers"];
        })(), ok = value28[0], words = value28[1];
        if (this.job.busy = !1, this.job.status = (() => {
          if (ok && this.host.boolean("toasts"))
            return "";
          else
            return clone(words);
        })(), ok)
          this.$toast(words);
        else
          toast(words);
        this.$draw();
      } else if (value20 === "saved") {
        this.saving = !1;
        {
          let value29 = answer;
          if (has(value29, "ok") && (() => {
            let value = value29.ok;
            return equal(value?.saved, !0);
          })()) {
            let value = value29.ok;
            this.$toast(`Saved ${as_str(value?.name) ?? "the file"}`);
          } else if (has(value29, "ok"))
            ;
          else if (has(value29, "denied") || has(value29, "error")) {
            let reason = value29.error?.message ?? value29.denied?.reason;
            toast(`Couldn't save: ${reason}`);
          }
        }
      }
    }
    $draw() {
      let job = this.job, value30 = job.kind;
      if (value30 == null)
        return;
      let kind = value30;
      if (!this.shown)
        return;
      let rows = [row([title(job.title)])];
      if (starts_with(job.link, "https://") && !contains(job.link, ".json")) {
        let picture = image(job.link, "");
        picture.width = 32, picture.height = 32, rows = append(rows, row([picture]));
      }
      if (job.busy)
        rows = append(rows, row([spinner(job.status)]));
      else if (!is_empty(job.status))
        rows = append(rows, row([muted(job.status)]));
      if (rows = append(rows, row([caption("Custom Name")])), rows = append(rows, row([
        input("name", (() => {
          if (equal(kind, "Emoji"))
            return "2 to 32 letters, digits or _";
          else
            return "2 to 30 characters";
        })(), job.name)
      ])), equal(kind, "Sticker"))
        rows = append(rows, row([
          input("tags", "Related emoji", job.tags),
          input("description", "Description (optional)", job.description)
        ]));
      let ready = job.bytes != null, servers = this.$ordered_servers();
      if (is_empty(servers))
        rows = append(rows, row([spinner("Your servers are loading")]));
      else {
        let cells = collect(map(filter(iter(servers).take(MOST_SERVERS).enumerate(), (arg34) => {
          let id = arg34[1][0];
          return get(this.may_add, id) ?? !0;
        }), (arg31) => {
          let index = arg31[0], id = arg31[1][0], name = arg31[1][1], cell32;
          {
            let value33 = get(this.icons, id);
            if (value33 != null) {
              let icon = value33;
              cell32 = {
                kind: "tile",
                id: `srv.${index}`,
                text: clip(name, 64),
                src: icon,
                round: !0,
                width: 80
              };
            } else if (value33 == null)
              cell32 = button(`srv.${index}`, acronym(name));
          }
          return cell32.enabled = ready && !job.busy, tip(cell32, name);
        }));
        if (is_empty(cells))
          rows = append(rows, row([muted("None of your servers lets you add emoji or stickers.")]));
        else
          rows = append(rows, row([grid(4, cells)]));
      }
      let buttons = [];
      if (this.host.boolean("links") && !is_empty(job.link) && starts_with(job.link, "https://"))
        buttons = append(buttons, small(secondary("copy", "Copy link"))), buttons = append(buttons, small(secondary("open", "Open link")));
      buttons = append(buttons, small(secondary("save", "Save file"))), rows = append(rows, end_buttons(buttons)), dialog(tree(rows));
    }
    $save() {
      let value35 = this.job.bytes;
      if (value35 == null) {
        this.job.save_wanted = !0;
        return;
      }
      let bytes = value35;
      if (this.saving)
        return;
      let payload = { name: `${this.job.name}.${this.job.ext}`, bytes_base64: base64_encode(bytes) };
      this.saving = !0, this.$ask("files.save", payload, "saved");
    }
    $clone_to(index) {
      let servers = this.$ordered_servers(), value36 = iter(servers).take(MOST_SERVERS).nth(index);
      if (value36 == null)
        return;
      let server = value36[0], server_name = value36[1], value37 = clone(this.job.bytes);
      if (value37 == null)
        return;
      let bytes = value37, kind = this.job.kind;
      this.job.name = (() => {
        if (equal(kind, "Emoji"))
          return emoji_name(this.job.name);
        else
          return sticker_name(this.job.name);
      })(), this.job.busy = !0, this.job.status = `Cloning to ${server_name}`, this.job.target = server_name, this.host.put("last", server), this.$draw();
      let target = server_id(server), image = base64_encode(bytes);
      if (equal(kind, "Emoji"))
        this.$ask("discord.add_emoji", { server: target, name: this.job.name, image_base64: image }, "added");
      else {
        let tags38;
        if (is_empty(this.job.tags.trim()))
          tags38 = this.host.string("sticker_tags");
        else
          tags38 = clone(this.job.tags);
        let tags39;
        if (is_empty(tags38.trim()))
          tags39 = "\uD83D\uDC7B";
        else
          tags39 = tags38;
        this.$ask("discord.add_sticker", {
          server: target,
          name: this.job.name,
          tags: tags39,
          description: this.job.description,
          image_base64: image
        }, "added");
      }
    }
    $copy(link) {
      if (is_empty(link))
        return;
      post("clipboard.write", { text: link }), this.$toast("Link copied!");
    }
    $open_room() {
      return clone(this.room);
    }
    $menu(action, target) {
      let value40 = action;
      if (value40 === "emoji" || value40 === "emoji-copy") {
        let value41 = custom_emoji(target);
        if (value41 == null) {
          toast("That's a Unicode emoji: only a server's custom emoji can be cloned or saved");
          return;
        }
        let id = value41[0], name = value41[1], animated = value41[2];
        if (equal(action, "emoji-copy"))
          return this.$copy(emoji_link(id, animated));
        this.$start(Object.assign(new Job, {
          kind: "Emoji",
          title: `Clone :${name}:`,
          tries: [emoji_file(id, animated)],
          link: emoji_link(id, animated),
          name: emoji_name(name)
        }));
      } else if (value40 === "sticker" || value40 === "sticker-copy" || value40 === "sticker-open") {
        let id = discord_id(target) ?? target;
        if (equal(action, "sticker-copy"))
          return this.$copy(sticker_link(id));
        if (equal(action, "sticker-open")) {
          post("open.url", { url: sticker_link(id) });
          return;
        }
        let known = clone(get(this.names, id)), name = otherwise(clone(known), () => "sticker");
        this.$start(Object.assign(new Job, {
          kind: "Sticker",
          title: map_or_else(known, () => "Clone the sticker", (name42) => `Clone the sticker ${name42}`),
          tries: [sticker_file(id, "png"), sticker_file(id, "gif"), `${sticker_file(id, "png")}?size=320`],
          link: sticker_link(id),
          name: sticker_name(name)
        }));
      } else if (value40 === "image-emoji" || value40 === "image-sticker") {
        let value43 = rsplit_once(target, ":");
        if (value43 == null)
          return;
        let message = value43[0], index = value43[1], kind44;
        if (equal(action, "image-emoji"))
          kind44 = "Emoji";
        else
          kind44 = "Sticker";
        this.$start(Object.assign(new Job, {
          kind: kind44,
          title: (() => {
            if (equal(kind44, "Emoji"))
              return "Upload this picture as an emoji";
            else
              return "Upload this picture as a sticker";
          })(),
          link: index
        }));
        let room = this.$open_room();
        this.$ask("messages.get", { room, message }, "message");
      }
    }
    $dialog_input(id, value) {
      let value45 = id;
      if (value45 === "name")
        this.job.name = value;
      else if (value45 === "tags")
        this.job.tags = value;
      else if (value45 === "description")
        this.job.description = value;
      else if (value45 === "save")
        if (this.asked_at = now_ms(), this.job.bytes == null)
          this.job.save_wanted = !0, this.job.status = "Saving once the picture is read", this.$draw();
        else
          this.$save();
      else if (value45 === "copy") {
        let link = clone(this.job.link);
        this.$copy(link);
      } else if (value45 === "open")
        post("open.url", { url: this.job.link });
      else {
        let value46, index;
        if ((value46 = and_then(strip_prefix(id, "srv."), (n) => ok(parse(n))), value46 != null) && (index = value46, !0))
          this.$clone_to(index);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$ask("servers.list", {}, "servers");
      return;
    }
    $answered(ctx) {
      for (let item47 of items(this.host.absorb(ctx).replies)) {
        let tag = item47[0], answer = item47[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value48 = event;
        if (value48?.kind === "room_selected")
          this.room = event.room ?? "";
        else if (value48?.kind === "message_create") {
          let envelope = value48;
          for (let item49 of items(iter(as_array(envelope.payload?.stickers)))) {
            let sticker = item49;
            {
              let value50, id, name;
              if ((value50 = [as_str(sticker?.id), as_str(sticker?.name)], value50[0] != null && value50[1] != null) && (id = value50[0], !0) && (name = value50[1], !0)) {
                if (len(this.names) > 2000)
                  this.names = clear(this.names);
                insert(this.names, id, name);
              }
            }
          }
          {
            let value51, room;
            if (is_empty(this.room) && (value51 = event.room, value51 != null) && (room = value51, !0) && room_parts(room) != null)
              this.room = room;
          }
        }
      }
      return;
    }
    $input(ctx, input) {
      let value52 = input;
      if (value52?.kind === "menu") {
        let { action, target } = value52;
        {
          let target53;
          {
            let value54 = ctx.emoji;
            if (value54 != null && (() => {
              let emoji = value54;
              return starts_with(action, "emoji");
            })())
              target53 = emojiMarkup(value54);
            else
              target53 = target;
          }
          this.$menu(action, target53);
        }
      } else if (value52?.kind === "widget" && (() => {
        let { slot, id, value } = value52;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value52;
        this.$dialog_input(id, value);
      } else if (value52?.kind === "dismissed" && (() => {
        let slot = value52.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value52.slot;
        this.shown = !1;
      }
    }
  }
  var plugin = new Manager;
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
