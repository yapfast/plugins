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

  // packages/auto-dnd-while-playing/main.js
  var exports_main = {};
  __export(exports_main, {
    Dnd: () => Dnd,
    LISTED_MOST: () => LISTED_MOST,
    SEEN_MOST: () => SEEN_MOST,
    WINDOW_MS: () => WINDOW_MS,
    counts: () => counts,
    hex: () => hex,
    on_list: () => on_list,
    put_back: () => put_back,
    same: () => same,
    should_switch: () => should_switch,
    status_name: () => status_name,
    status_of: () => status_of,
    tidy: () => tidy,
    unhex: () => unhex
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/auto-dnd-while-playing/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.auto-dnd-while-playing",
    name: "Auto DND While Playing",
    version: "1.0.2",
    description: "Switches your status (Do Not Disturb by default) while a game runs and puts it back when the game closes. Pick the status, what comes back and after how long, and which games count, by allow or block list. A port of Vencord's and Equicord's AutoDNDWhilePlaying and BetterDiscord's AutoDNDOnGame and GameZen.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/auto-dnd-while-playing",
    source: "https://github.com/yapfast/plugins/tree/main/packages/auto-dnd-while-playing",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:game_start", "event:game_stop"] },
    permissions: { capabilities: ["activity.read", "presence.write", "storage"] },
    settings: [
      {
        key: "status",
        type: "select",
        label: "Status to set while playing",
        description: "What your status becomes while a game that counts is running.",
        default: "dnd",
        options: [{ value: "online", label: "Online" }, { value: "idle", label: "Idle" }, { value: "dnd", label: "Do Not Disturb" }, { value: "invisible", label: "Invisible" }]
      },
      { key: "start_delay", type: "integer", label: "Wait before switching, in seconds", description: "A game has to run this long first, so a launcher that opens and closes doesn't flip your status. 0 switches at once.", default: 0, min: 0, max: 300, step: 1 },
      { key: "skip_invisible", type: "bool", label: "Leave Invisible alone", description: "If you are Invisible when a game starts, your status isn't changed.", default: !0 },
      {
        key: "after",
        type: "select",
        label: "Status after the game",
        description: "Previous puts back the status you had before the game.",
        default: "previous",
        options: [{ value: "previous", label: "The one I had before" }, { value: "online", label: "Online" }, { value: "idle", label: "Idle" }, { value: "dnd", label: "Do Not Disturb" }, { value: "invisible", label: "Invisible" }]
      },
      { key: "stop_delay", type: "integer", label: "Wait before switching back, in seconds", description: "How long after the last game closes your status stays as it is, so a game that restarts doesn't flip it twice. 0 switches back at once.", default: 10, min: 0, max: 600, step: 1 },
      { key: "keep_manual", type: "bool", label: "Keep a status I changed myself", description: "If you picked another status while the game ran, it isn't put back over yours.", default: !0 },
      { key: "startup_online", type: "bool", label: "Set Online on Startup", description: "Change your status to online when Yapfast starts if you're not already online (BetterDiscord's setting, on there). It also puts a status back that a game switched before Yapfast closed.", default: !0 },
      { key: "change_limit", type: "integer", label: "Most automatic changes in ten minutes", description: "BetterDiscord stops after 5 games switch your status in ten minutes. At the limit every automatic change is skipped, the change back too, until the ten minutes are up. 0 has no limit.", default: 5, min: 0, max: 1000, step: 1 },
      {
        key: "games_mode",
        type: "select",
        label: "Which games count",
        description: "The list is on the plugin's page, under this setting.",
        default: "all",
        options: [{ value: "all", label: "Every game" }, { value: "block", label: "All except listed" }, { value: "allow", label: "Only the games on the list" }]
      },
      { key: "toast", type: "bool", label: "Say when it changes your status", description: "A line at the top when a game switches your status and when it goes back.", default: !0 }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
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
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii = (x) => /^[\x00-\x7f]*$/.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  var log_info = log, timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var timers_cancel = (tag) => call("timers.cancel", { tag });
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
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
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

  // packages/auto-dnd-while-playing/main.js
  var SEEN_MOST = 60, LISTED_MOST = 256, WINDOW_MS = 600000;
  function status_name(status) {
    let value1 = status;
    if (value1 === "online")
      return "Online";
    else if (value1 === "idle")
      return "Idle";
    else if (value1 === "dnd")
      return "Do Not Disturb";
    else if (value1 === "invisible")
      return "Invisible";
    else
      return "Online";
  }
  function same(a, b) {
    return eq_ignore_ascii_case(a.trim(), b.trim()) || equal(a.trim().toLowerCase(), b.trim().toLowerCase());
  }
  function on_list(list, name) {
    return iter(list).any((listed) => same(listed, name));
  }
  function counts(mode, list, name) {
    let value2 = mode;
    if (value2 === "allow")
      return on_list(list, name);
    else if (value2 === "block")
      return !on_list(list, name);
    else
      return !0;
  }
  function should_switch(current, target, skip_invisible) {
    return !equal(current, target) && !(skip_invisible && equal(current, "invisible"));
  }
  function put_back(current, target, saved, after, keep_manual) {
    if (keep_manual && !equal(current, target) && !equal(current, saved))
      return;
    let to3;
    if (equal(after, "previous"))
      to3 = saved;
    else
      to3 = after;
    return !equal(to3, current) ? (() => to3)() : void 0;
  }
  function hex(name) {
    return joinText(map(bytes(name), (byte) => `${format(byte, "02x")}`));
  }
  function unhex(text) {
    try {
      if (!equal(len(text) % 2, 0) || !is_ascii(text))
        return;
      let bytes = collect(map(range(0, len(text)).step_by(2), (at) => ok(from_str_radix(text.slice(at, at + 2), 16))));
      return ok(from_utf8(requireValue(bytes)));
    } catch (error) {
      return propagate(error);
    }
  }
  function tidy(name) {
    return joinText(chars(name.trim()).take(100));
  }
  function status_of(answer) {
    let value4 = answer;
    if (has(value4, "ok")) {
      let me = value4.ok;
      return map(as_str(me?.status), to_owned);
    } else
      return;
  }

  class Dnd {
    host = new Host;
    playing = [];
    switched = !1;
    saved = "";
    draft = "";
    changes = 0;
    window = 0;
    $list() {
      return this.host.get("listed") ?? [];
    }
    $seen() {
      return this.host.get("seen") ?? [];
    }
    $keep_playing() {
      let playing = clone(this.playing);
      this.host.put("playing", playing);
    }
    $keep_switched() {
      if (this.switched) {
        this.host.put("switched", !0);
        let saved = clone(this.saved);
        this.host.put("saved", saved);
      } else
        this.host.remove("switched"), this.host.remove("saved");
    }
    $may_change() {
      let now = now_ms();
      if (equal(this.window, 0) || saturating_sub(now, this.window) >= WINDOW_MS)
        this.window = now, this.changes = 0;
      let limit = integer(clamp(this.host.integer("change_limit"), 0, 1000));
      return equal(limit, 0) || this.changes < limit;
    }
    $note(words, icon) {
      if (this.host.boolean("toast"))
        toast_icon(words, icon);
    }
    $remember(name) {
      let list = this.$list(), seen = this.$seen();
      retain(seen, (known) => !same(known, name)), insert(seen, 0, name);
      let kept = 0;
      retain(seen, (known) => {
        if (on_list(list, known))
          return !0;
        return kept += 1, kept <= SEEN_MOST;
      }), this.host.put("seen", seen);
    }
    $ask_status(tag) {
      let answer = this.host.ask("account.me", {}, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $game_start(name) {
      let name6 = tidy(name);
      if (is_empty(name6))
        return;
      this.$remember(name6);
      let list = this.$list();
      if (!counts(this.host.string("games_mode"), list, name6))
        return;
      if (!on_list(this.playing, name6))
        this.playing = append(this.playing, name6), this.$keep_playing();
      if (timers_cancel("revert"), this.switched)
        return;
      let wait = integer(clamp(this.host.integer("start_delay"), 0, 300));
      if (equal(wait, 0))
        timers_cancel("begin"), this.$ask_status("me:begin");
      else
        timers_after(wait * 1000, "begin");
    }
    $game_stop(name) {
      let before = len(this.playing);
      if (retain(this.playing, (playing) => !same(playing, name)), !equal(len(this.playing), before))
        this.$keep_playing();
      if (!is_empty(this.playing))
        return;
      if (timers_cancel("begin"), !this.switched)
        return;
      let wait = integer(clamp(this.host.integer("stop_delay"), 0, 600));
      if (equal(wait, 0))
        timers_cancel("revert"), this.$ask_status("me:revert");
      else
        timers_cancel("revert"), timers_after(wait * 1000, "revert");
    }
    $reply(tag, answer) {
      let current = status_of(answer);
      {
        let value7 = tag;
        if (value7 === "me:begin") {
          if (is_empty(this.playing) || this.switched)
            return;
          let target = this.host.string("status");
          if (!this.$may_change()) {
            log_info("Auto DND While Playing: the limit of changes is reached; the status is left as it is");
            return;
          }
          let current8 = otherwise(current, () => "online");
          if (!should_switch(current8, target, this.host.boolean("skip_invisible")))
            return;
          this.switched = !0, this.changes += 1, this.saved = current8, this.$keep_switched(), post("discord.set_status", { status: target });
          let game = clone(first(this.playing)) ?? "";
          this.$note(`${game} is running: status set to ${status_name(target)}`, "gamepad");
        } else if (value7 === "me:revert") {
          if (!is_empty(this.playing) || !this.switched)
            return;
          let target = this.host.string("status"), current9 = otherwise(current, () => clone(target)), back = put_back(current9, target, this.saved, this.host.string("after"), this.host.boolean("keep_manual"));
          this.switched = !1, this.saved = clear(this.saved), this.$keep_switched();
          let allowed = this.$may_change();
          {
            let value10, back12;
            if ((value10 = filter(back, (arg11) => allowed), value10 != null) && (back12 = value10, !0))
              post("discord.set_status", { status: back12 }), this.$note(`No game is running: status back to ${status_name(back12)}`, "check");
          }
        } else if (value7 === "me:startup") {
          if (is_some_and(current, (current13) => !equal(current13, "online")) && this.$may_change())
            post("discord.set_status", { status: "online" }), this.$note("Status changed to online on startup", "check");
        }
      }
    }
    $draw_page() {
      let mode = this.host.string("games_mode"), list = this.$list(), rows = [
        row([
          muted("Your status changes while a game runs, and goes back after. Which games count is up to the list below.")
        ])
      ];
      rows = extended(rows, sections([
        ["While playing", ["status", "start_delay", "skip_invisible"]],
        ["After the game", ["after", "stop_delay", "keep_manual"]],
        ["Startup and limit", ["startup_online", "change_limit"]],
        ["Games", ["games_mode"]]
      ]));
      let about14;
      {
        let value15 = as_str(mode);
        if (value15 === "allow")
          about14 = "On the list: your status changes while it runs.";
        else if (value15 === "block")
          about14 = "On the list: your status stays as it is while it runs.";
        else
          about14 = "The list isn't used while every game counts.";
      }
      let names = this.$seen();
      for (let item16 of items(list)) {
        let listed = item16;
        if (!on_list(names, listed))
          names = append(names, clone(listed));
      }
      let games = [];
      for (let item17 of items(names)) {
        let name = item17, row2 = switch_(`game.${hex(name)}`, name, about14, on_list(list, name));
        if (equal(mode, "all"))
          row2 = enabled(row2, !1);
        games = append(games, row([row2]));
      }
      if (is_empty(games))
        games = append(games, row([
          empty_state("gamepad", "No games yet", "Games show here once Yapfast sees you play them. Or add one by its name below.")
        ]));
      games = append(games, row([
        setting_with("Add a game by its name", "As the game's name shows on your profile, such as Minecraft.", [input("add.name", "Game name", this.draft), secondary("add.go", "Add")])
      ])), rows = extended(rows, group("Game list", games)), rows = extended(rows, sections([["Messages", ["toast"]]])), set_slot("settings.page", tree(rows));
    }
    $toggle_game(name, on) {
      let list = this.$list();
      if (retain(list, (listed) => !same(listed, name)), on && len(list) < LISTED_MOST)
        list = append(list, name);
      this.host.put("listed", list);
    }
    $input_widget(id, value) {
      let value18 = id;
      if (value18 === "#opened")
        this.$draw_page();
      else if (value18 === "add.name")
        this.draft = value;
      else if (value18 === "add.go") {
        let name = tidy(this.draft);
        if (!is_empty(name)) {
          this.$toggle_game(name, !0);
          let seen = this.$seen();
          if (!on_list(seen, name))
            insert(seen, 0, name), this.host.put("seen", seen);
        }
        this.draft = clear(this.draft), this.$draw_page();
      } else {
        let name = and_then(strip_prefix(id, "game."), unhex);
        if (name != null)
          this.$toggle_game(name, equal(value, "true")), this.$draw_page();
      }
    }
    $activate(_ctx, activation) {
      if (this.host.load(yapfast_plugin_default), this.host.read_all(), this.switched = this.host.get("switched") ?? !1, this.saved = this.host.get("saved") ?? "", this.playing = this.host.get("playing") ?? [], activation.state == null) {
        if (this.playing = clear(this.playing), this.$keep_playing(), this.switched = !1, this.$keep_switched(), this.host.boolean("startup_online"))
          this.$ask_status("me:startup");
      }
      return;
    }
    $deactivate(_ctx) {
      return "kept";
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item20 of items(answers.replies)) {
        let tag = item20[0], answer = item20[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      {
        let value21 = tag;
        if (value21 === "begin") {
          if (!is_empty(this.playing) && !this.switched)
            this.$ask_status("me:begin");
        } else if (value21 === "revert") {
          if (is_empty(this.playing) && this.switched)
            this.$ask_status("me:revert");
        }
      }
      return;
    }
    $event(_ctx, event) {
      let payload = clone(event.payload), name = as_str(payload?.name) ?? "";
      {
        let value22 = as_str(to_string(event.kind));
        if (value22 === "game_start")
          this.$game_start(name);
        else if (value22 === "game_stop")
          this.$game_stop(name);
      }
      return;
    }
    $input(_ctx, input) {
      let value23, slot, id, value;
      if ((value23 = input, value23?.kind === "widget") && (slot = value23.slot, !0) && (id = value23.id, !0) && (value = value23.value, !0) && equal(slot, "settings.page"))
        this.$input_widget(id, value);
    }
  }
  var plugin = new Dnd;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    deactivate() {
      return { state: plugin.$deactivate({}) };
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
