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

  // packages/auto-jump-to-message/main.js
  var exports_main = {};
  __export(exports_main, {
    AutoJump: () => AutoJump,
    KEPT: () => KEPT,
    Muted: () => Muted,
    Now: () => Now,
    Rules: () => Rules,
    offered: () => offered,
    words: () => words
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/auto-jump-to-message/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.auto-jump-to-message",
    name: "Auto Jump To Message",
    version: "1.0.1",
    description: "While you're in Yapfast, a message in another conversation that you'd be told about (a mention or a DM, or any message) puts up a toast that takes you there in one click, opening the conversation and showing the message. Leaves out muted servers and channels, and works everywhere except the servers and channels you pick or only in those. Yapfast already sends a desktop notification for DMs and mentions while you're away, so this adds only the in-app toast and jumping to the message. Yapfast doesn't let a plugin move the window by itself, so the jump waits for that click. A port of Equicord's AutoJumpToMessage.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/auto-jump-to-message",
    source: "https://github.com/yapfast/plugins/tree/main/packages/auto-jump-to-message",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:message_create", "event:app_focus", "event:room_selected", "event:server_join", "event:server_remove"] },
    permissions: { capabilities: ["messages.read", "people.read", "servers.read", "storage"] },
    settings: [
      {
        key: "which",
        type: "select",
        label: "Which messages",
        default: "notify",
        options: [{ value: "notify", label: "Mentions of you and DMs" }, { value: "all", label: "Every message" }]
      },
      { key: "muted", type: "bool", label: "Leave out muted servers and channels", description: "As the original does. A channel muted through its category still counts.", default: !0 },
      { key: "bots", type: "bool", label: "Leave out bots and webhooks", default: !1 },
      { key: "when_away", type: "bool", label: "Also while Yapfast isn't in front", description: "Yapfast's own desktop notification already covers DMs and mentions then; on, the toast shows as well.", default: !1 },
      {
        key: "quiet",
        type: "select",
        label: "After an offer, that conversation waits",
        description: "So a busy conversation doesn't stack offers.",
        default: "15",
        options: [{ value: "0", label: "Not at all" }, { value: "15", label: "15 seconds" }, { value: "60", label: "A minute" }, { value: "300", label: "5 minutes" }]
      },
      { key: "preview", type: "bool", label: "Say what the message says", description: "Off, the offer names only who wrote and where.", default: !0 },
      { key: "jump", type: "bool", label: "Show the message itself", description: "After opening the conversation, scroll to the message.", default: !0 }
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
  var is_err = failed;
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_string = (x) => typeof x === "string";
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
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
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
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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

  // packages/auto-jump-to-message/tags.js
  function name_in(found) {
    return map(find(iter(["display_name", "name"]).filter_map((key) => as_str(found[key])), (name) => !is_empty(name)), to_owned);
  }
  function stamp(unix, style, offset_minutes) {
    let seconds = unix + offset_minutes * 60, value1 = [div_euclid(seconds, 86400), rem_euclid(seconds, 86400)], days = value1[0], day = value1[1], z = days + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), date = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    let year = yoe + era * 400 + Number(month2 <= 2), name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][integer(month2 - 1)], time = `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc(day % 3600 / 60), "02")}`, on = `${date} ${name} ${year}`;
    {
      let value3 = style;
      if (value3 === "t" || value3 === "T")
        return time;
      else if (value3 === "d" || value3 === "D")
        return on;
      else
        return `${on}, ${time}`;
    }
  }
  function readable(body, names) {
    let out = "", rest = body;
    {
      let value4, open;
      while ((value4 = find(rest, "<"), value4 != null) && (open = value4, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value5 = find(after, ">");
        if (value5 == null)
          return out += rest.slice(open, void 0), out;
        let close = value5, inner = after.slice(0, close), digits = (text) => !is_empty(text) && bytes(text).all((b) => is_ascii_digit(b)), words6;
        if (is_some_and(strip_prefix(inner, "@&"), digits))
          words6 = "@role";
        else {
          let value7, id;
          if ((value7 = filter(otherwise(strip_prefix(inner, "@!"), () => strip_prefix(inner, "@")), (id) => digits(id)), value7 != null) && (id = value7, !0))
            words6 = map_or_else(names.$user(id), () => "@user", (name) => `@${name}`);
          else {
            let value8, id;
            if ((value8 = filter(strip_prefix(inner, "#"), (id) => digits(id)), value8 != null) && (id = value8, !0))
              words6 = map_or_else(names.$channel(id), () => "#channel", (name) => `#${name}`);
            else {
              let time = strip_prefix(inner, "t:");
              if (time != null) {
                let parts = split(time, ":");
                words6 = map(and_then(parts.next(), (unix) => ok(parse(unix))), (unix) => stamp(unix, parts.next() ?? "f", names.$offset()));
              } else
                words6 = map(filter(and_then(otherwise(strip_prefix(inner, "a:"), () => strip_prefix(inner, ":")), (emoji) => split_once(emoji, ":")), (arg11) => {
                  let name = arg11[0], id = arg11[1];
                  return !is_empty(name) && digits(id);
                }), (arg10) => `:${arg10[0]}:`);
            }
          }
        }
        {
          let value12 = words6;
          if (value12 != null)
            out += value12;
          else if (value12 == null)
            out += rest.slice(open, open + close + 2);
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }

  class Lookup {
    host = void 0;
    users = void 0;
    server = void 0;
    offset = 0;
    $user(id) {
      try {
        {
          let name = get(this.users, id);
          if (name != null)
            return clone(name);
        }
        let answer = this.host.ask("people.get", { person: id }, `person:${id}`), name15;
        {
          let value16 = answer;
          if (value16 != null && has(value16, "ok")) {
            let found = value16.ok;
            name15 = requireValue(name_in(found));
          } else
            return;
        }
        if (len(this.users) < 4000)
          insert(this.users, id, clone(name15));
        return name15;
      } catch (error) {
        return propagate(error);
      }
    }
    $channel(id) {
      try {
        let room = `discord:${requireValue(this.server)}:${id}`;
        {
          let value17 = this.host.ask("rooms.get", { room }, "channel");
          if (value17 != null && has(value17, "ok")) {
            let found = value17.ok;
            return map(filter(as_str(found?.name), (name) => !is_empty(name)), to_owned);
          } else
            return;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $offset() {
      return this.offset;
    }
  }

  // packages/auto-jump-to-message/main.js
  var KEPT = 64;
  function offered(message, rules, now, muted, last) {
    if (message.author.own)
      return error("your own");
    if (rules.skip_bots && (message.author.bot || message.webhook))
      return error("a bot");
    let dm = is_dm(message.room);
    if (!equal(rules.which, "all") && !(dm || message.mentions_me))
      return error("nothing you'd be told about");
    if (!now.focused && !rules.when_away)
      return error("Yapfast's own notification covers it");
    if (equal(now.open, message.room))
      return error("already open");
    if (rules.skip_muted && muted.$holds(message.room))
      return error("muted");
    {
      let value1, last2;
      if ((value1 = last, value1 != null) && (last2 = value1, !0) && saturating_sub(now.at, last2) < rules.quiet_secs * 1000)
        return error("offered a moment ago");
    }
    return;
  }
  function words(message, place, preview, names) {
    let name = otherwise(filter(clone(message.author.display_name), (n) => !is_empty(n)), () => clone(message.author.name)), who3;
    if (is_empty(place))
      who3 = name;
    else
      who3 = `${name} in ${place}`;
    let said = collect(split_whitespace(readable(message.body, names))).join(" ");
    if (preview && !is_empty(said))
      return `${who3}: ${clip(said, 140)}`;
    else
      return `New message from ${who3}.`;
  }

  class Rules {
    which = "";
    when_away = !1;
    skip_muted = !1;
    skip_bots = !1;
    quiet_secs = 0;
  }

  class Now {
    focused = !1;
    open = "";
    at = 0;
  }

  class Muted {
    servers = [];
    channels = [];
    static of(answer) {
      let muted = new Muted;
      for (let item4 of items(iter(as_array(answer)))) {
        let server = item4, value5 = as_str(server?.id);
        if (value5 == null)
          continue;
        let id = value5;
        if (equal(server?.muted, !0))
          muted.servers = append(muted.servers, id);
        for (let item6 of items(iter(as_array(server?.muted_channels)).filter_map(as_str))) {
          let channel = item6;
          muted.channels = append(muted.channels, channel);
        }
      }
      return muted;
    }
    $holds(room) {
      let value7 = room_parts(room);
      if (value7 == null)
        return !1;
      let server = value7[0], channel = value7[1];
      return iter(this.servers).any((muted) => equal(muted, server)) || iter(this.channels).any((muted) => equal(muted, channel));
    }
  }

  class AutoJump {
    host = new Host;
    picker = Picker.default_();
    focused = !1;
    open = "";
    muted = new Muted;
    offers = [];
    last = Object.create(null);
    next = 0;
    names = Object.create(null);
    offset = 0;
    $rules() {
      return Object.assign(new Rules, {
        which: this.host.string("which"),
        when_away: this.host.boolean("when_away"),
        skip_muted: this.host.boolean("muted"),
        skip_bots: this.host.boolean("bots"),
        quiet_secs: integer(Math.max(this.host.integer("quiet"), 0))
      });
    }
    $ask_muted() {
      let answer = this.host.ask("servers.list", {}, SERVERS_TAG);
      if (answer != null)
        this.$servers(answer);
    }
    $servers(answer) {
      {
        let value9, list;
        if ((value9 = answer, has(value9, "ok")) && (list = value9.ok, !0))
          this.muted = Muted.of(list);
      }
      this.picker.$servers_answered(answer);
    }
    $locale(answer) {
      let value10, value;
      if ((value10 = answer, has(value10, "ok")) && (value = value10.ok, !0))
        this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
    }
    $place(room) {
      if (is_dm(room))
        return "";
      {
        let value11 = this.host.ask("rooms.get", { room }, "room");
        if (value11 != null && has(value11, "ok") && (() => {
          let found = value11.ok;
          return is_string(found?.name);
        })()) {
          let found = value11.ok;
          return `#${as_str(found?.name) ?? ""}`;
        } else
          return "";
      }
    }
    $offer(message) {
      let now = Object.assign(new Now, {
        focused: this.focused,
        open: clone(this.open),
        at: (() => {
          if (message.at > 0)
            return message.at;
          else
            return now_ms();
        })()
      });
      if (!this.picker.scope.$covers(message.room))
        return;
      if (is_err(offered(message, this.$rules(), now, this.muted, get(this.last, message.room))))
        return;
      insert(this.last, clone(message.room), now.at), this.next += 1;
      let id = `jump-${this.next}`, place = this.$place(message.room), author = discord_id(message.author.id) ?? message.author.id, shown_as = otherwise(filter(clone(message.author.display_name), (n) => !is_empty(n)), () => clone(message.author.name));
      if (!is_empty(author) && len(this.names) < 4000)
        insert(this.names, author, shown_as);
      let preview = this.host.boolean("preview"), lookup = Object.assign(new Lookup, {
        host: this.host,
        users: this.names,
        server: map(room_parts(message.room), (arg12) => arg12[0]),
        offset: this.offset
      }), text = words(message, place, preview, lookup);
      if (toast_full(text, "message", message.room, id), this.offers = append(this.offers, [id, clone(message.room), clone(message.id)]), len(this.offers) > KEPT)
        remove(this.offers, 0);
    }
    $clicked(id) {
      let value14 = iter(this.offers).position((arg13) => {
        let offer = arg13[0];
        return equal(offer, id);
      });
      if (value14 == null)
        return;
      let at = value14, value15 = remove(this.offers, at), room = value15[1], message = value15[2];
      if (this.open = clone(room), this.host.boolean("jump") && !is_empty(message))
        post("messages.jump_to", { room, message });
    }
    $page() {
      let rows = [
        row([
          muted("While you're in Yapfast, a new message you'd be told about in another conversation puts up a toast; one click on it opens the conversation and shows the message. Yapfast itself sends the desktop notification when you're away (Settings > Notifications). A plugin can open a conversation only right after you did something for it, so it can't jump there by itself.")
        ])
      ];
      rows = extended(rows, group("Which messages", [
        row([settings_form(["which", "muted", "bots", "quiet", "when_away"])])
      ])), rows = extended(rows, group("The offer", [row([settings_form(["preview", "jump"])])])), rows = extended(rows, this.picker.$rows("Offer messages from")), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host), this.focused = !0, this.$ask_muted();
      {
        let answer = this.host.ask("app.locale", {}, "locale");
        if (answer != null)
          this.$locale(answer);
      }
      post("timers.every", { interval_ms: 300000, tag: "mutes" }), this.$refresh_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item17 of items(answers.replies)) {
        let tag = item17[0], answer = item17[1];
        if (equal(tag, "locale"))
          this.$locale(answer);
        else {
          let id = strip_prefix(tag, "person:");
          if (id != null) {
            let value19, found;
            if ((value19 = answer, has(value19, "ok")) && (found = value19.ok, !0)) {
              let name = name_in(found);
              if (name != null)
                insert(this.names, id, name);
            }
          } else if (equal(tag, SERVERS_TAG))
            this.$servers(answer), this.$page();
        }
      }
      if (answers.touched())
        this.$page();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "mutes"))
        this.$ask_muted();
      return;
    }
    $event(_ctx, event) {
      {
        let value21 = event;
        if (value21?.kind === "message_create") {
          let value22, message2;
          if ((value22 = message(event), value22 != null) && (message2 = value22, !0))
            this.$offer(message2);
        } else if (value21?.kind === "room_selected")
          this.open = event.room ?? "";
        else {
          let value23 = as_str(to_string(event.kind));
          if (value23 === "app_focus")
            this.focused = as_bool(event.payload?.focused) ?? !0;
          else if (value23 === "server_join" || value23 === "server_remove")
            this.$ask_muted();
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value24 = input;
      if (value24?.kind === "clicked") {
        let id = value24.id;
        this.$clicked(id);
      } else if (value24?.kind === "widget" && (() => {
        let { slot, id, value } = value24;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value24;
        if (equal(id, "#opened"))
          this.$refresh_page();
        else if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw())
          this.$page();
      }
    }
  }
  var plugin = new AutoJump;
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
