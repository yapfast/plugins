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

  // packages/sticker-blocker/main.js
  var exports_main = {};
  __export(exports_main, {
    Blocker: () => Blocker,
    Lists: () => Lists,
    NAMES: () => NAMES,
    Named: () => Named,
    OPTIONS: () => OPTIONS,
    has: () => has2,
    labels: () => labels,
    narrowed: () => narrowed,
    servers_of_rooms: () => servers_of_rooms
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/sticker-blocker/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.sticker-blocker",
    name: "Sticker Blocker",
    version: "1.0.2",
    description: "Allows you to block stickers from being displayed. It hides the stickers you block, from a sticker's menu or from your servers' stickers on its page, or every sticker but the ones you allow, or every sticker from some people or in some servers. A hidden sticker leaves a picture, a line naming it and Unblock and Show buttons, as you choose. Hiding a sticker hides that message's pictures and files with it. A port of Equicord's StickerBlocker.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/sticker-blocker",
    source: "https://github.com/yapfast/plugins/tree/main/packages/sticker-blocker",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "decorate", "menu", "event:message_create"] },
    permissions: {
      capabilities: ["messages.filter", "messages.read", "storage", "servers.read", "people.read"]
    },
    assets: { blocked: "assets/blocked.png" },
    menus: [
      { target: "sticker", label: "Hide or show this sticker", icon: "sticker", action: "sticker" },
      { target: "user", label: "Hide or show their stickers", icon: "sticker", action: "person" },
      { target: "server", label: "Hide or show stickers here", icon: "sticker", action: "server" }
    ],
    settings: [
      { key: "picture", type: "bool", label: "Show Gif", description: "Whether to show a snazzy picture where the sticker was", default: !0 },
      { key: "line", type: "bool", label: "Show Message", description: "Whether to show a message detailing which id was blocked", default: !1 },
      { key: "button", type: "bool", label: "Show Button", description: "Whether to show a button to unblock the sticker, and one to show it once", default: !0 },
      { key: "block_all", type: "bool", label: "Hide every sticker", description: "Except the ones you always show. Off, only blocked stickers and the people and servers you list are hidden.", default: !1 },
      { key: "spare_own", type: "bool", label: "Never hide stickers you send", default: !0 }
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
  var is_some_and = (x, fn) => x != null && fn(x);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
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
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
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

  // packages/sticker-blocker/main.js
  var NAMES = 2000;
  function has2(list, id) {
    return iter(list).any((entry) => equal(entry.id, id));
  }
  function labels(entries) {
    return collect(map(iter(entries), (entry) => {
      if (filter(iter(entries), (other) => equal(other.name, entry.name)).count() > 1) {
        let tail = joinText(iter(collect(chars(entry.id).rev().take(4))).rev());
        return `${entry.name} · ${tail}`;
      } else
        return clone(entry.name);
    }));
  }
  function servers_of_rooms(rooms) {
    let servers = [];
    for (let item1 of items(rooms)) {
      let value2 = as_str(item1?.server);
      if (value2 == null)
        continue;
      let server = value2;
      if (equal(server, "@me") || iter(servers).any((entry) => equal(entry.id, server)))
        continue;
      let names = collect(filter(iter(rooms), (other) => equal(other?.server, server)).filter_map((other) => as_str(other?.name))), name3;
      {
        let value4 = len(names);
        if (value4 === 0)
          name3 = `Server ${server}`;
        else if (value4 === 1 || value4 === 2)
          name3 = `Server · ${collect(map(iter(names), (name) => `#${name}`)).join(", ")}`;
        else {
          let more = value4;
          name3 = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
        }
      }
      servers = append(servers, Object.assign(new Named, { id: server, name: name3 }));
    }
    return servers;
  }
  var OPTIONS = 64;
  function narrowed(from, find) {
    let find5 = find.trim().toLowerCase(), matching = collect(clone(filter(iter(from), (entry) => is_empty(find5) || contains(entry.name.toLowerCase(), find5)))), more = saturating_sub(len(matching), OPTIONS);
    return [collect(iter(matching).take(OPTIONS)), more];
  }

  class Named {
    id = "";
    name = "";
  }

  class Lists {
    blocked = [];
    allowed = [];
    people = [];
    servers = [];
    $list(name) {
      let value6 = name;
      if (value6 === "allowed")
        return this.allowed;
      else if (value6 === "people")
        return this.people;
      else if (value6 === "servers")
        return this.servers;
      else
        return this.blocked;
    }
    $list_mut(name) {
      let value7 = name;
      if (value7 === "allowed")
        return this.allowed;
      else if (value7 === "people")
        return this.people;
      else if (value7 === "servers")
        return this.servers;
      else
        return this.blocked;
    }
    $hides(block_all, sticker, author, server) {
      if (has2(this.allowed, sticker))
        return;
      if (has2(this.blocked, sticker))
        return "Blocked";
      if (!is_empty(author) && has2(this.people, author))
        return "Person";
      {
        let value8, server9;
        if ((value8 = server, value8 != null) && (server9 = value8, !0) && has2(this.servers, server9))
          return "Server";
      }
      return block_all ? "All" : void 0;
    }
    $toggle(list, entry) {
      let items = this.$list_mut(list);
      {
        let value10, at;
        if ((value10 = iter(items).position((item) => equal(item.id, entry.id)), value10 != null) && (at = value10, !0))
          return remove(items, at), !1;
        else
          return items = append(items, entry), !0;
      }
    }
    $flip_sticker(block_all, sticker, author, server) {
      if (this.$hides(block_all, sticker.id, author, server) != null) {
        if (retain(this.blocked, (entry) => !equal(entry.id, sticker.id)), this.$hides(block_all, sticker.id, author, server) != null)
          this.allowed = append(this.allowed, sticker);
        return !1;
      } else {
        if (retain(this.allowed, (entry) => !equal(entry.id, sticker.id)), !has2(this.blocked, sticker.id))
          this.blocked = append(this.blocked, sticker);
        return !0;
      }
    }
  }

  class Blocker {
    host = new Host;
    lists = new Lists;
    names = Object.create(null);
    people_names = Object.create(null);
    shown_once = [];
    servers = [];
    stickers = Object.create(null);
    people = [];
    chosen = Object.create(null);
    finding = Object.create(null);
    pictures = Object.create(null);
    page_open = !1;
    $save() {
      let lists = clone(this.lists);
      if (this.host.put("lists", lists), redecorate(), this.page_open)
        this.$draw_page();
    }
    $sticker_name(id) {
      {
        let name = get(this.names, id);
        if (name != null)
          return clone(name);
      }
      return otherwise(map(find(values(this.stickers).flatten(), (entry) => equal(entry.id, id)), (entry) => clone(entry.name)), () => `Sticker ${id}`);
    }
    $learn(id, name) {
      if (is_empty(id) || is_empty(name))
        return;
      if (len(this.names) >= NAMES && !contains_key(this.names, id)) {
        let first = clone(keys(this.names).next());
        if (first != null)
          remove(this.names, first);
      }
      insert(this.names, id, name);
      let renamed = !1;
      for (let item13 of items([this.lists.blocked, this.lists.allowed])) {
        let list = item13;
        for (let item14 of items(filter(iter(list), (entry) => equal(entry.id, id) && starts_with(entry.name, "Sticker ")))) {
          let entry = item14;
          entry.name = name, renamed = !0;
        }
      }
      if (renamed) {
        let lists = clone(this.lists);
        this.host.put("lists", lists);
      }
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      try {
        if (equal(tag, "servers") && (() => {
          if (answer === "unsupported")
            return !0;
          else
            return !1;
        })()) {
          this.$ask("rooms.list", { limit: 400 }, "rooms");
          return;
        }
        let value17 = answer;
        if (!has(value17, "ok"))
          return;
        let value = value17.ok;
        {
          let value18 = tag;
          if (value18 === "rooms") {
            let rooms = clone(as_array(value)) ?? [];
            this.servers = servers_of_rooms(rooms);
          } else if (value18 === "servers") {
            this.servers = collect(iter(as_array(value)).filter_map((server) => {
              try {
                return Object.assign(new Named, {
                  id: requireValue(as_str(server?.id)),
                  name: as_str(server?.name) ?? "Server"
                });
              } catch (error) {
                return propagate(error);
              }
            }));
            for (let item19 of items(iter(as_array(value)))) {
              let server = item19;
              this.$keep_picture(as_str(server?.id), as_str(server?.icon));
            }
            sort_by_key(this.servers, (server) => server.name.toLowerCase());
          } else if (value18 === "friends" || value18 === "blocked") {
            for (let item20 of items(iter(as_array(value)))) {
              let person = item20, value21 = and_then(as_str(person?.id), discord_id);
              if (value21 == null)
                continue;
              let id = value21, name = as_str(person?.name) ?? as_str(person?.username) ?? id;
              insert(this.people_names, id, name), this.$keep_picture(id, as_str(person?.avatar));
            }
            this.$refresh_people();
          } else {
            let server = strip_prefix(tag, "details:");
            if (server != null) {
              let list = collect(iter(as_array(value?.stickers)).filter_map((sticker) => {
                try {
                  return Object.assign(new Named, {
                    id: requireValue(as_str(sticker?.id)),
                    name: as_str(sticker?.name) ?? "sticker"
                  });
                } catch (error) {
                  return propagate(error);
                }
              }));
              for (let item23 of items(list)) {
                let sticker = item23;
                entry(this.names, clone(sticker.id)).$or_insert_with(() => clone(sticker.name));
              }
              for (let item24 of items(iter(as_array(value?.stickers)))) {
                let sticker = item24;
                this.$keep_picture(as_str(sticker?.id), as_str(sticker?.url));
              }
              insert(this.stickers, server, list);
            }
          }
        }
        if (this.page_open)
          this.$draw_page();
      } catch (error) {
        return propagate(error);
      }
    }
    $refresh_people() {
      this.people = collect(map(iter(this.people_names), (arg25) => {
        let id = arg25[0], name = arg25[1];
        return Object.assign(new Named, { id: clone(id), name: clone(name) });
      })), sort_by_key(this.people, (person) => person.name.toLowerCase());
    }
    $open_page() {
      this.page_open = !0, this.$refresh_people(), this.$ask("servers.list", {}, "servers"), this.$ask("people.friends", {}, "friends"), this.$ask("people.blocked", {}, "blocked"), this.$draw_page();
    }
    $offered(key) {
      let from26;
      if (equal(key, "people"))
        from26 = this.people;
      else
        from26 = this.servers;
      return narrowed(from26, map(get(this.finding, key), as_str) ?? "");
    }
    $keep_picture(id, picture) {
      let value27 = [id, picture];
      if (!(value27[0] != null && value27[1] != null))
        return;
      let id28 = value27[0], picture29 = value27[1];
      if (starts_with(picture29, "https://") && (len(this.pictures) < NAMES || contains_key(this.pictures, id28)))
        insert(this.pictures, id28, picture29);
    }
    $picture(id) {
      return clone(get(this.pictures, id)) ?? "";
    }
    $options(entries) {
      return collect(map(zip(iter(labels(entries)), entries), (arg30) => {
        let label = arg30[0], entry = arg30[1];
        return [label, this.$picture(entry.id)];
      }));
    }
    $search_rows(key, more, what) {
      let finding = clone(get(this.finding, key)) ?? "", rows = [];
      if (more > 0 || !is_empty(finding))
        rows = append(rows, row([input(`find.${key}`, `Search for ${what}`, finding)]));
      if (more > 0)
        rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      return rows;
    }
    $picker_server(list) {
      try {
        let label = clone(get(this.chosen, `${list}.server`)), servers = this.$offered(`${list}.server`)[0], names = labels(servers), at = and_then(label, (label32) => iter(names).position((name) => equal(name, label32))) ?? 0, server = requireValue(clone(get(servers, at)));
        if (!contains_key(this.stickers, server.id))
          insert(this.stickers, clone(server.id), []), this.$ask("servers.details", { server: server.id }, `details:${server.id}`);
        return server;
      } catch (error) {
        return propagate(error);
      }
    }
    $list_rows(list, title, empty) {
      let entries = this.lists.$list(list), caption33;
      if (is_empty(entries))
        caption33 = title;
      else
        caption33 = `${title} · ${len(entries)}`;
      let rows = [row([caption(caption33)])];
      if (is_empty(entries))
        rows = append(rows, row([empty]));
      for (let item34 of items(iter(entries).enumerate())) {
        let index = item34[0], entry = item34[1];
        rows = append(rows, row([
          list_row(this.$picture(entry.id), entry.name, "", equal(list, "people"), [
            ghost(`remove.${list}.${index}`, "Remove")
          ])
        ]));
      }
      return rows;
    }
    $sticker_picker(list) {
      let key = `${list}.server`, value35 = this.$offered(key), offered = value35[0], more = value35[1], rows = this.$search_rows(key, more, "a server"), value36 = this.$picker_server(list);
      if (value36 == null)
        return rows = append(rows, row([
          muted((() => {
            if (is_empty(this.servers))
              return "Your servers load here. You can also right-click a sticker in a message.";
            else
              return "No server matches the search.";
          })())
        ])), rows;
      let server = value36, servers = this.$options(offered), server_label = clone(servers[iter(offered).position((s) => equal(s.id, server.id)) ?? 0][0]);
      rows = append(rows, row([
        setting("Add a sticker from", "", picker_with_icons(`pick.${list}.server`, "", servers, server_label))
      ]));
      let stickers = clone(get(this.stickers, server.id)) ?? [];
      if (is_empty(stickers))
        rows = append(rows, row([muted("No stickers in this server, or they are still loading.")]));
      else {
        let options = this.$options(stickers), chosen = otherwise(clone(filter(get(this.chosen, `${list}.sticker`), (label) => iter(options).any((arg37) => {
          let name = arg37[0];
          return equal(name, label);
        }))), () => clone(options[0][0]));
        rows = append(rows, row([
          setting_with("Sticker", "", [
            picker_with_icons(`pick.${list}.sticker`, "", options, chosen),
            small(secondary(`add.${list}`, "Add"))
          ])
        ]));
      }
      return rows;
    }
    $simple_picker(list, label, what, none) {
      let value38 = this.$offered(list), from = value38[0], more = value38[1], rows = this.$search_rows(list, more, what);
      if (is_empty(from)) {
        let searched = is_some_and(get(this.finding, list), (find) => !is_empty(find.trim()));
        return rows = append(rows, row([
          muted((() => {
            if (searched)
              return "Nothing matches the search.";
            else
              return none;
          })())
        ])), rows;
      }
      let options = this.$options(from), chosen = otherwise(clone(filter(get(this.chosen, list), (value) => iter(options).any((arg39) => {
        let name = arg39[0];
        return equal(name, value);
      }))), () => clone(options[0][0]));
      return rows = append(rows, row([
        setting_with(label, "", [
          picker_with_icons(`pick.${list}`, "", options, chosen),
          small(secondary(`add.${list}`, "Add"))
        ])
      ])), rows;
    }
    $draw_page() {
      let rows = [row([settings_form(["picture", "line", "button"])])];
      rows = extended(rows, this.$list_rows("blocked", "Blocked Stickers", muted("None yet. Right-click a sticker in a message and pick Hide or show this sticker, or add one here."))), rows = extended(rows, this.$sticker_picker("blocked")), rows = append(rows, row([
        muted("Hiding a sticker hides its message's pictures and files too: Yapfast hides a message's media together.")
      ])), rows = append(rows, row([settings_form(["block_all", "spare_own"])])), rows = extended(rows, this.$list_rows("allowed", "Always shown", muted("None yet. These show even where stickers are hidden, and while every sticker is."))), rows = extended(rows, this.$sticker_picker("allowed")), rows = extended(rows, this.$list_rows("people", "People whose stickers are hidden", muted("Nobody yet. You can also use a person's menu."))), rows = extended(rows, this.$simple_picker("people", "Add a person", "a person", "Your friends, the people you blocked and those whose messages you saw while this plugin ran show up here.")), rows = extended(rows, this.$list_rows("servers", "Servers where stickers are hidden", muted("None yet. You can also use a server's menu."))), rows = extended(rows, this.$simple_picker("servers", "Add a server", "a server", "Your servers load here.")), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      if (equal(id, "#opened")) {
        this.$open_page();
        return;
      }
      {
        let key = strip_prefix(id, "find.");
        if (key != null) {
          insert(this.finding, key, value), this.$draw_page();
          return;
        }
      }
      {
        let what = strip_prefix(id, "pick.");
        if (what != null) {
          if (insert(this.chosen, what, value), ends_with(what, ".server"))
            this.$draw_page();
          return;
        }
      }
      {
        let list = strip_prefix(id, "add.");
        if (list != null) {
          let entry43;
          {
            let value44 = list;
            if (value44 === "blocked" || value44 === "allowed") {
              let value45 = this.$picker_server(list);
              if (value45 == null)
                return;
              let server = value45, stickers = clone(get(this.stickers, server.id)) ?? [], names = labels(stickers), label = clone(get(this.chosen, `${list}.sticker`)), at = and_then(label, (label46) => iter(names).position((name) => equal(name, label46))) ?? 0;
              entry43 = clone(get(stickers, at));
            } else if (value44 === "people" || value44 === "servers") {
              let from = this.$offered(list)[0], names = labels(from), label = clone(get(this.chosen, list)), at = and_then(label, (label48) => iter(names).position((name) => equal(name, label48))) ?? 0;
              entry43 = clone(get(from, at));
            } else
              entry43 = void 0;
          }
          let value49 = entry43;
          if (value49 == null)
            return;
          let entry50 = value49, items = this.lists.$list_mut(list);
          if (!has2(items, entry50.id))
            items = append(items, entry50);
          this.$save();
          return;
        }
      }
      {
        let rest = strip_prefix(id, "remove.");
        if (rest != null) {
          let value52 = split_once(rest, ".");
          if (value52 == null)
            return;
          let list = value52[0], index = value52[1], value53 = parse(index);
          if (failed(value53))
            return;
          let index54 = value53, items = this.lists.$list_mut(list);
          if (index54 < len(items))
            remove(items, index54);
          this.$save();
          return;
        }
      }
    }
    $menu(action, target) {
      let block_all = this.host.boolean("block_all");
      {
        let value55 = action;
        if (value55 === "sticker") {
          let id = discord_id(target) ?? target, name = this.$sticker_name(id), hidden = this.lists.$flip_sticker(block_all, Object.assign(new Named, { id, name: clone(name) }), "", void 0);
          toast((() => {
            if (hidden)
              return `${name} is hidden now`;
            else
              return `${name} shows again`;
          })()), this.$save();
        } else if (value55 === "person") {
          let id = discord_id(target) ?? target, name = this.$person_name(id), on = this.lists.$toggle("people", Object.assign(new Named, { id, name: clone(name) }));
          toast((() => {
            if (on)
              return `${name}'s stickers are hidden now`;
            else
              return `${name}'s stickers show again`;
          })()), this.$save();
        } else if (value55 === "server") {
          let id = discord_id(target) ?? target, name = otherwise(map(find(iter(this.servers), (server) => equal(server.id, id)), (server) => clone(server.name)), () => `Server ${id}`), on = this.lists.$toggle("servers", Object.assign(new Named, { id, name: clone(name) }));
          toast((() => {
            if (on)
              return `Stickers in ${name} are hidden now`;
            else
              return `Stickers in ${name} show again`;
          })()), this.$save();
        }
      }
    }
    $person_name(id) {
      {
        let name = get(this.people_names, id);
        if (name != null)
          return clone(name);
      }
      {
        let value57 = this.host.ask("people.get", { person: id }, "person");
        if (value57 != null && has(value57, "ok") && (() => value57.ok != null)()) {
          let person = value57.ok;
          return as_str(person?.display_name) ?? as_str(person?.name) ?? id;
        } else
          return `User ${id}`;
      }
    }
    $decoration_input(id, subject) {
      if (equal(id, "show")) {
        insert(this.shown_once, subject), redecorate();
        return;
      }
      {
        let sticker = strip_prefix(id, "unblock-");
        if (sticker != null)
          retain(this.lists.blocked, (entry) => !equal(entry.id, sticker)), this.$save();
        else {
          let sticker = strip_prefix(id, "always-");
          if (sticker != null) {
            let name = this.$sticker_name(sticker);
            if (!has2(this.lists.allowed, sticker))
              this.lists.allowed = append(this.lists.allowed, Object.assign(new Named, { id: sticker, name }));
            this.$save();
          }
        }
      }
    }
    $decorate(row2) {
      if (is_empty(row2.stickers) || contains(this.shown_once, row2.message))
        return;
      if (row2.own && this.host.boolean("spare_own"))
        return;
      let block_all = this.host.boolean("block_all"), author = person_id(row2.author), server = filter(map(room_parts(row2.room), (arg60) => arg60[0]), (server) => !equal(server, "@me")), hidden = collect(iter(row2.stickers).filter_map((sticker) => {
        let id = discord_id(sticker) ?? sticker;
        return map(this.lists.$hides(block_all, id, author, server), (why) => [id, why]);
      }));
      if (is_empty(hidden))
        return;
      let rows = [];
      if (this.host.boolean("picture")) {
        let picture = image("asset:assets/blocked.png", "sticker blocked");
        picture.width = 160, picture.height = 188, rows = append(rows, row([picture]));
      }
      for (let item61 of items(hidden)) {
        let id = item61[0], why = item61[1], name = this.$sticker_name(id);
        if (this.host.boolean("line")) {
          let reason62;
          {
            let value63 = why;
            if (value63 === "Blocked")
              reason62 = "Blocked Sticker";
            else if (value63 === "All")
              reason62 = "Hidden Sticker (every sticker is)";
            else if (value63 === "Person")
              reason62 = "Hidden Sticker (from someone whose stickers you hide)";
            else if (value63 === "Server")
              reason62 = "Hidden Sticker (in a server whose stickers you hide)";
          }
          rows = append(rows, row([text(`${reason62}. ID: ${id}, NAME: ${name}`)]));
        }
        if (this.host.boolean("button")) {
          let called64;
          if (equal(name, `Sticker ${id}`))
            called64 = "this sticker";
          else
            called64 = clone(name);
          let value65 = (() => {
            if (equal(why, "Blocked"))
              return [`unblock-${id}`, `Unblock ${called64}`];
            else
              return [`always-${id}`, `Always show ${called64}`];
          })(), button = value65[0], words = value65[1], unblock66;
          if (equal(why, "Blocked"))
            unblock66 = danger(button, words);
          else
            unblock66 = secondary(button, words);
          rows = append(rows, row([unblock66, secondary("show", "Show once")]));
        }
      }
      return Object.assign(new Decoration, {
        hide_media: !0,
        tree: !is_empty(rows) ? (() => tree(rows))() : void 0
      }).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.lists = this.host.get("lists") ?? new Lists, this.$ask("servers.list", {}, "servers");
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (redecorate(), this.page_open)
          this.$draw_page();
      }
      for (let item67 of items(answers.replies)) {
        let tag = item67[0], answer = item67[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value68, envelope;
        if ((value68 = event, value68?.kind === "message_create") && (envelope = value68, !0)) {
          let payload = envelope.payload;
          for (let item69 of items(iter(as_array(payload?.stickers)))) {
            let sticker = item69, id = as_str(sticker?.id) ?? "", name = as_str(sticker?.name) ?? "";
            this.$learn(id, name);
          }
          let author = payload?.author;
          {
            let value70, id;
            if ((value70 = and_then(as_str(author?.id), discord_id), value70 != null) && (id = value70, !0) && !equal(author?.own, !0)) {
              let name = as_str(author?.display_name) ?? as_str(author?.name) ?? id;
              if (len(this.people_names) < NAMES || contains_key(this.people_names, id))
                insert(this.people_names, id, name);
            }
          }
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value71 = input;
      if (value71?.kind === "menu") {
        let { action, target } = value71;
        this.$menu(action, target);
      } else if (value71?.kind === "widget" && (() => {
        let { slot, id, value } = value71;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value71;
        this.$page_input(id, value);
      } else if (value71?.kind === "widget" && (() => {
        let { slot, id, subject } = value71;
        return equal(slot, "message");
      })()) {
        let { slot, id, subject } = value71;
        this.$decoration_input(id, subject);
      }
    }
  }
  var plugin = new Blocker;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
