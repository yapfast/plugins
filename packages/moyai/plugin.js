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

  // packages/moyai/main.js
  var exports_main = {};
  __export(exports_main, {
    GAP_MS: () => GAP_MS,
    MOST_BOOMS: () => MOST_BOOMS,
    Moyai: () => Moyai,
    URL: () => URL,
    URL_HD: () => URL_HD,
    count_moyai: () => count_moyai,
    is_moyai_name: () => is_moyai_name
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/moyai/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.moyai",
    name: "Moyai",
    version: "1.2.1",
    description: "Plays a 🗿 sound effect whenever a moyai emoji is sent or reacted in your current channel, with its volume, its quality (Normal or HD), a pause between booms if you want one, and whether it plays while Yapfast is in the background. Heads up: it downloads the sound from GitHub (raw.githubusercontent.com, Equicord's Equibored repository) when it plays, as the original does. A port of Equicord's Moyai.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/moyai",
    source: "https://github.com/yapfast/plugins/tree/main/packages/moyai",
    script: "plugin.js",
    limits: {
      memory_pages: 256
    },
    activation: {
      on: [
        "event:message_create",
        "event:reaction_add",
        "event:room_selected",
        "event:app_focus",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "audio.play",
        "people.read",
        "network"
      ],
      network: [
        "raw.githubusercontent.com"
      ]
    },
    commands: [
      {
        name: "moyai",
        description: "Play the moyai sound"
      }
    ],
    settings: [
      {
        key: "volume",
        type: "slider",
        label: "Volume",
        description: "Volume of the boom",
        default: 50,
        min: 0,
        max: 100,
        step: 10
      },
      {
        key: "quality",
        type: "select",
        label: "Quality",
        description: "Quality of the 🗿🗿🗿",
        default: "Normal",
        options: [
          {
            value: "Normal",
            label: "Normal"
          },
          {
            value: "HD",
            label: "HD"
          }
        ]
      },
      {
        key: "unfocused",
        type: "bool",
        label: "Trigger when unfocused",
        description: "Boom even when the window is unfocused",
        default: !0
      },
      {
        key: "ignore_bots",
        type: "bool",
        label: "Ignore bots",
        description: "Messages and reactions from bots make no boom",
        default: !0
      },
      {
        key: "ignore_blocked",
        type: "bool",
        label: "Ignore blocked",
        description: "Ignore blocked users",
        default: !0
      },
      {
        key: "messages",
        type: "bool",
        label: "Messages",
        description: "Boom when a message has a moyai",
        default: !0
      },
      {
        key: "reactions",
        type: "bool",
        label: "Reactions",
        description: "Boom when someone reacts with a moyai",
        default: !0
      },
      {
        key: "own",
        type: "bool",
        label: "Own messages",
        description: "Boom for your own messages and reactions too",
        default: !0
      },
      {
        key: "open_only",
        type: "bool",
        label: "Current channel only",
        description: "Only in the conversation on screen",
        default: !0
      },
      {
        key: "cooldown",
        type: "integer",
        label: "Cooldown",
        description: "Seconds between sounds. 0 plays every one, as the original does.",
        default: 0,
        min: 0,
        max: 3600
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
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
  function trim_end_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.endsWith(p))
        x = x.slice(0, -p.length);
      return x;
    }
    let i = x.length;
    while (i && test(p, x[i - 1]))
      i--;
    return x.slice(0, i);
  }
  var trim_matches = (x, p) => trim_start_matches(trim_end_matches(x, p), p);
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
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  class HttpRequest {
    constructor(method, url) {
      this.method = method, this.url = url, this.headers = [];
    }
    $with_header(name, value) {
      return this.headers.push([name, value]), this;
    }
    $with_body(value) {
      return this.body_base64 = base64_encode(value), this;
    }
    $with_upload(upload, form) {
      return this.body_upload = { upload, replacement: !1, form }, this;
    }
    $with_tag(tag) {
      return this.tag = tag, this;
    }
  }
  var http_HttpRequest_get = (url) => new HttpRequest("GET", url);
  var http_HttpResponse_is_success = (x) => x.status >= 200 && x.status < 300, message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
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

  // packages/moyai/main.js
  var URL = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.mp3", URL_HD = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.wav", GAP_MS = 300, MOST_BOOMS = 10;
  function count_moyai(text) {
    let count = matches(text, "\uD83D\uDDFF").count(), rest = text;
    {
      let value1, start;
      while ((value1 = find(rest, ":"), value1 != null) && (start = value1, !0)) {
        let after = rest.slice(start + 1, void 0), value2 = find(after, ":");
        if (value2 == null)
          break;
        let end = value2, name = after.slice(0, end);
        if (!is_empty(name) && chars(name).all((c) => is_alphanumeric(c) || equal(c, "_")) && is_moyai_name(name))
          count += 1, rest = after.slice(end + 1, void 0);
        else
          rest = after;
      }
    }
    return Math.min(count, MOST_BOOMS);
  }
  function is_moyai_name(name) {
    let name3 = name.toLowerCase();
    return equal(name3, "\uD83D\uDDFF") || contains(name3, "moyai") || contains(name3, "moai");
  }

  class Moyai {
    host = new Host;
    open = "";
    last = 0;
    away = !1;
    blocked = [];
    sounds = Object.create(null);
    asked = [];
    queued = [];
    waiting = !1;
    $boom() {
      if (this.away && !this.host.boolean("unfocused"))
        return;
      let now = now_ms(), gap = integer(Math.max(this.host.integer("cooldown"), 0)) * 1000;
      if (!equal(this.last, 0) && saturating_sub(now, this.last) < gap)
        return;
      this.last = now, this.$play();
    }
    $booms(count) {
      if (equal(count, 0))
        return;
      if (this.$boom(), count > 1) {
        if (this.queued = append(this.queued, count - 1), !this.waiting)
          this.waiting = !0, timers_after(GAP_MS, "boom");
      }
    }
    $url() {
      if (equal(this.host.string("quality"), "HD"))
        return URL_HD;
      else
        return URL;
    }
    $play() {
      let url = this.$url(), value4 = clone(get(this.sounds, url));
      if (value4 == null) {
        this.$fetch(url);
        return;
      }
      let sound = value4, volume = clamp(this.host.integer("volume"), 0, 100);
      {
        let value5 = sound;
        if (value5?.variant === "Bytes") {
          let sound6 = value5.data;
          post("audio.play", { sound_base64: sound6, volume });
        } else if (value5?.variant === "Body") {
          let body = value5.data, answer = this.host.ask("audio.play", { body, volume }, "played");
          if (answer != null)
            this.$reply("played", answer);
        }
      }
    }
    $fetch(url) {
      if (iter(this.asked).any((asked) => equal(asked, url)))
        return;
      this.asked = append(this.asked, url);
      {
        let answer = this.host.ask("http.fetch", http_HttpRequest_get(url), url);
        if (answer != null)
          this.$reply(url, answer);
      }
    }
    $ignored(person) {
      return this.host.boolean("ignore_blocked") && is_some_and(person, (person9) => contains(this.blocked, person9));
    }
    $read_blocked() {
      if (!this.host.boolean("ignore_blocked"))
        return;
      {
        let answer = this.host.ask("people.blocked", {}, "blocked");
        if (answer != null)
          this.$reply("blocked", answer);
      }
    }
    $reply(tag, answer) {
      if (equal(tag, "played")) {
        if ((() => {
          if (has(answer, "error"))
            return !0;
          else
            return !1;
        })() && remove(this.sounds, URL_HD) != null)
          this.$fetch(URL_HD);
        return;
      }
      if (equal(tag, "blocked")) {
        {
          let value12, people;
          if ((value12 = answer, has(value12, "ok") && Array.isArray(value12.ok)) && (people = value12.ok, !0))
            this.blocked = unique(iter(people).filter_map((person) => map(as_str(person?.id), to_owned)));
        }
        return;
      }
      retain(this.asked, (asked) => !equal(asked, tag));
      let kept13;
      {
        let value14 = answer;
        if (has(value14, "ok")) {
          let value = value14.ok;
          kept13 = and_then(filter(ok(value), (response) => http_HttpResponse_is_success(response) && response.bytes > 0), (response) => {
            let value15 = [response.body_base64, response.body_id];
            if (value15[0] != null)
              return { variant: "Bytes", data: value15[0] };
            else if (value15[0] == null && value15[1] != null)
              return { variant: "Body", data: value15[1] };
            else
              return;
          });
        } else
          kept13 = void 0;
      }
      {
        let value16 = kept13;
        if (value16 != null) {
          let kept17 = value16;
          insert(this.sounds, tag, kept17), this.$play();
        } else if (value16 == null)
          toast("Moyai couldn't download its sound from GitHub");
      }
    }
    static draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Moyai", [form(["volume", "unfocused", "ignore_bots", "ignore_blocked"])]);
      rows = extended(rows, group("Added in this port", [form(["messages", "reactions", "own", "open_only", "cooldown"])])), set_slot("settings.page", tree(rows));
    }
    $here(room) {
      if (!this.host.boolean("open_only"))
        return !0;
      return is_some_and(room, (room18) => equal(room18, this.open));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$read_blocked();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item19 of items(answers.replies)) {
        let tag = item19[0], answer = item19[1];
        this.$reply(tag, answer);
      }
      if (iter(answers.settings).any((key) => equal(key, "ignore_blocked")))
        this.$read_blocked();
    }
    $input(_ctx, input) {
      let value20, slot, id;
      if ((value20 = input, value20?.kind === "widget") && (slot = value20.slot, !0) && (id = value20.id, !0) && equal(slot, "settings.page") && equal(id, "#opened"))
        Moyai.draw_page();
    }
    $event(_ctx, event) {
      if (equal(event.kind, "app_focus")) {
        this.away = equal(as_bool(event.payload?.focused), !1);
        return;
      }
      {
        let value21 = event;
        if (value21?.kind === "room_selected")
          this.open = event.room ?? "";
        else if (value21?.kind === "message_create") {
          let value22 = message(event);
          if (value22 == null)
            return;
          let message2 = value22;
          if (!this.host.boolean("messages") || !this.$here(event.room) || message2.author.own && !this.host.boolean("own") || message2.author.bot && this.host.boolean("ignore_bots") || this.$ignored(as_str(message2.author.id)))
            return;
          let count = count_moyai((() => {
            if (is_empty(message2.body_raw))
              return message2.body;
            else
              return message2.body_raw;
          })());
          this.$booms(count);
        } else if (value21?.kind === "reaction_add") {
          if (!this.host.boolean("reactions") || !this.$here(event.room) || event.own && !this.host.boolean("own") || this.$ignored(event.author))
            return;
          let payload = event.payload, said = (key) => is_some_and(as_str(payload[key]), (name) => is_moyai_name(trim_matches(name, ":")));
          if (said("emoji") || said("key"))
            this.$boom();
        }
      }
      return;
    }
    $timer(_ctx, tag) {
      if (!equal(tag, "boom"))
        return;
      this.queued = this.queued.map((left) => left - 1);
      let booming = len(this.queued);
      retain(this.queued, (left) => left > 0);
      for (let item24 of items(range(0, booming)))
        this.$boom();
      if (is_empty(this.queued))
        this.waiting = !1;
      else
        timers_after(GAP_MS, "boom");
      return;
    }
    $command(_ctx, _command) {
      return this.$play(), "none";
    }
  }
  var plugin = new Moyai;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
