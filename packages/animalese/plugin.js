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

  // packages/animalese/main.js
  var exports_main = {};
  __export(exports_main, {
    Animalese: () => Animalese,
    BASE: () => BASE,
    LONGEST_SECONDS: () => LONGEST_SECONDS,
    MOST_BYTES: () => MOST_BYTES,
    SOUNDS: () => SOUNDS,
    Sample: () => Sample,
    babble: () => babble,
    folder: () => folder,
    has_link: () => has_link,
    read_wav: () => read_wav,
    sounds: () => sounds,
    url: () => url,
    wav: () => wav
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/animalese/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.animalese",
    name: "Animalese",
    version: "1.0.2",
    description: "Plays animal crossing animalese for every message that arrives in the conversation you have open (they yap a lot): each letter is said with Equicord's own Animalese voice samples, at the pitch, speed and volume you choose. Heads up: when it starts it downloads its 30 voice samples from GitHub (raw.githubusercontent.com, Equicord's Equibored repository), as the original does, and it plays a sound for every message, which gets noisy in a busy channel. A port of Equicord's Animalese.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/animalese",
    source: "https://github.com/yapfast/plugins/tree/main/packages/animalese",
    script: "plugin.js",
    limits: {
      memory_pages: 128
    },
    activation: {
      on: [
        "startup",
        "event:room_selected",
        "event:message_create"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "audio.play",
        "network"
      ],
      network: [
        "raw.githubusercontent.com"
      ]
    },
    settings: [
      {
        key: "volume",
        type: "slider",
        label: "Volume",
        description: "Volume of the animalese sound",
        default: 50,
        min: 0,
        max: 100,
        step: 5
      },
      {
        key: "speed",
        type: "slider",
        label: "Speed",
        description: "Speed of the animalese sound",
        default: 1,
        min: 0.5,
        max: 1.5,
        step: 0.25
      },
      {
        key: "pitch",
        type: "slider",
        label: "Pitch",
        description: "Pitch multiplier",
        default: 1,
        min: 0.75,
        max: 1.5,
        step: 0.05
      },
      {
        key: "max_length",
        type: "integer",
        label: "Message Length Limit",
        description: "Maximum length of message to process",
        default: 50,
        min: 0,
        max: 4000
      },
      {
        key: "own",
        type: "bool",
        label: "Process Own Messages",
        description: "Enable to yap your own messages too",
        default: !0
      },
      {
        key: "quality",
        type: "select",
        label: "Sound Quality",
        description: "Quality of sound to use",
        default: "high",
        options: [
          {
            value: "high",
            label: "High"
          },
          {
            value: "med",
            label: "Medium"
          },
          {
            value: "low",
            label: "Low"
          },
          {
            value: "lowest",
            label: "Lowest"
          }
        ]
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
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
  var checked_sub = (a, b) => a < b ? void 0 : a - b;
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_ascii_lowercase = (x) => /^[a-z]$/.test(char(x));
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
  var ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1));
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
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
  var call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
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
  var encode_utf16 = (x) => iter(x.split(""));
  function http_body(response) {
    if (response.body_base64 != null)
      return base64_decode(response.body_base64) ?? error("invalid base64");
    let out = [], body = response.body_id;
    if (body == null)
      return out;
    try {
      while (out.length <= response.bytes) {
        let r = call("http.read", { body, offset: out.length });
        if (!has(r, "ok"))
          return call_value("", r);
        let bytes = base64_decode(r.ok.data_base64);
        if (!bytes)
          return error("invalid base64");
        if (extend(out, bytes), !bytes.length || r.ok.eof)
          return out;
      }
      return error("invalid response size");
    } finally {
      post("http.release", { body });
    }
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

  // packages/animalese/main.js
  var BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/animalese", SOUNDS = 30, LONGEST_SECONDS = 10, MOST_BYTES = 524288;
  function folder(quality) {
    let value1 = quality;
    if (value1 === "med")
      return "med";
    else if (value1 === "low" || value1 === "lowest")
      return "low";
    else
      return "high";
  }
  function url(folder2, index) {
    return `${BASE}/${folder2}/sound${format(index + 1, "02")}.wav`;
  }
  function sounds(text) {
    let lower = collect(chars(text.toLowerCase())), out = [], i = 0;
    while (i < len(lower)) {
      let c = lower[i], next = get(lower, i + 1), previous = map(checked_sub(i, 1), (at) => lower[at]);
      if (equal(c, "s") && equal(next, "h"))
        out = append(out, 26), i += 1;
      else if (equal(c, "t") && equal(next, "h"))
        out = append(out, 27), i += 1;
      else if (equal(c, "h") && (() => {
        let value3 = previous;
        if (value3 != null && (value3 === "s" || value3 === "t"))
          return !0;
        else
          return !1;
      })())
        ;
      else if (equal(c, ",") || equal(c, "?"))
        out = append(out, 29);
      else if (equal(c, previous))
        ;
      else if (is_ascii_lowercase(c))
        out = append(out, integer(c) - integer("a"));
      i += 1;
    }
    return out;
  }
  function read_wav(file) {
    let bytes = file instanceof Uint8Array ? file : new Uint8Array(file), view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), magic = (at) => String.fromCharCode(...bytes.subarray(at, at + 4));
    if (magic(0) !== "RIFF" || magic(8) !== "WAVE")
      return;
    let channels = 0, rate;
    for (let at = 12;at + 8 <= bytes.length; ) {
      let id = magic(at), length = view.getUint32(at + 4, !0);
      if (at += 8, id === "fmt " && length >= 16 && at + 16 <= bytes.length) {
        if (![1, 65534].includes(view.getUint16(at, !0)) || view.getUint16(at + 14, !0) !== 16)
          return;
        channels = Math.max(1, view.getUint16(at + 2, !0)), rate = view.getUint32(at + 4, !0);
      }
      if (id === "data" && channels) {
        let data = new Int16Array(Math.floor(Math.min(length, bytes.length - at) / (2 * channels)));
        for (let i = 0;i < data.length; i++)
          data[i] = view.getInt16(at + 2 * channels * i, !0);
        return { rate, data };
      }
      at += length + (length & 1);
    }
  }
  function babble(text, samples, pitch, speed, random) {
    let indices = sounds(text);
    if (is_empty(indices))
      return;
    let rate = map(iter(samples).flatten(), (sample) => sample.rate).next() ?? 44100, sample_rate = Number(rate), count = len(indices), frames = Math.max(integer(Math.floor(sample_rate * (count * 0.1))), 1), frames9 = Math.min(frames, integer(Math.ceil(sample_rate * pitch * LONGEST_SECONDS))), out = new Int16Array(frames9), letter = integer(Math.floor(sample_rate * (0.09 / speed))), question = ends_with(text.toLowerCase(), "?"), offset = 0;
    for (let item10 of items(iter(indices).enumerate())) {
      let i = item10[0], index = item10[1];
      if (offset >= frames9)
        break;
      let value11 = get(samples, index);
      if (!(value11 != null && value11 != null))
        continue;
      let sample = value11, shift = 2.8 * pitch + random() * 0.15, i12 = i;
      if (question && i12 >= count * 0.8) {
        let progress = (i12 - count * 0.8) / (count * 0.2);
        shift += progress * 0.1 + 0.1;
      }
      let length = integer(Math.floor(len(sample.data) / shift));
      for (let item13 of items(range(0, length))) {
        let j = item13, from = integer(Math.floor(j * shift)), to = offset + j;
        if (from < len(sample.data) && to < frames9)
          out[to] = sample.data[from];
      }
      offset += letter;
    }
    return [rate, out];
  }
  function wav(rate, samples, pitch, volume) {
    let played = Math.max(Math.round(Number(rate) * pitch), 1), kept = Math.min(len(samples), integer(played * LONGEST_SECONDS)), gain = clamp(volume / 100, 0, 1), every = Math.max(div_ceil(kept * 2, MOST_BYTES - 44), 1), rate14 = integer(Math.round(played / every)), count = Math.ceil(kept / every), bytes = new Uint8Array(44 + count * 2), view = new DataView(bytes.buffer);
    bytes.set(bytesArray("RIFF")), bytes.set(bytesArray("WAVEfmt "), 8), bytes.set(bytesArray("data"), 36);
    for (let [at, n] of [
      [4, bytes.length - 8],
      [16, 16],
      [24, rate14],
      [28, rate14 * 2],
      [40, count * 2]
    ])
      view.setUint32(at, n, !0);
    for (let [at, n] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16]
    ])
      view.setUint16(at, n, !0);
    for (let i = 0;i < count; i++) {
      let start = i * every, end = Math.min(kept, start + every), sum = 0;
      for (let j = start;j < end; j++)
        sum += samples[j];
      view.setInt16(44 + i * 2, clamp(Math.round(sum / (end - start) * gain), -32768, 32767), !0);
    }
    return bytes;
  }
  function has_link(text) {
    return iter(["http://", "https://"]).any((scheme) => match_indices(text, scheme).any((arg16) => {
      let at = arg16[0];
      return is_some_and(chars(text.slice(at + len(scheme), void 0)).next(), (c) => !is_whitespace(c));
    }));
  }

  class Animalese {
    host = new Host;
    room = "";
    folder = "";
    samples = [];
    random = 0;
    $fetch(index) {
      if (index >= SOUNDS)
        return;
      let tag = `sound:${this.folder}:${index}`, request = http_HttpRequest_get(url(this.folder, index));
      {
        let answer = this.host.ask("http.fetch", request, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      if (equal(tag, "room")) {
        {
          let value18, room;
          if ((value18 = answer, has(value18, "ok")) && (room = value18.ok, !0) && is_empty(this.room))
            this.room = as_str(room?.id) ?? "";
        }
        return;
      }
      let parts = split(tag, ":"), value19 = [parts.next(), parts.next(), and_then(parts.next(), (i) => ok(parse(i)))];
      if (!(value19[0] != null && value19[0] === "sound" && value19[1] != null && value19[2] != null))
        return;
      let folder20 = value19[1], index = value19[2];
      if (!equal(folder20, this.folder))
        return;
      let sample21;
      {
        let value22 = answer;
        if (has(value22, "ok")) {
          let value = value22.ok;
          sample21 = and_then(and_then(filter(ok(value), http_HttpResponse_is_success), (response) => ok(http_body(response))), (file) => read_wav(file));
        } else
          sample21 = void 0;
      }
      {
        let sample24 = sample21;
        if (sample24 != null)
          this.samples[index] = sample24, this.$fetch(index + 1);
      }
    }
    $random() {
      let x = Math.max(this.random, 1);
      return x ^= x >> 12, x ^= x << 25, x ^= x >> 27, this.random = x, (Math.imul(x, 1332534557) >>> 0) / 4294967296;
    }
    $message(event) {
      if (!equal(event.room, as_str(this.room)))
        return;
      let value25 = message(event);
      if (value25 == null)
        return;
      let message2 = value25, text26;
      if (is_empty(message2.body_raw))
        text26 = clone(message2.body);
      else
        text26 = clone(message2.body_raw);
      if (is_empty(text26) || message2.author.bot)
        return;
      let limit27;
      {
        let value28 = this.host.integer("max_length");
        if (value28 === 0)
          limit27 = 100;
        else
          limit27 = value28;
      }
      if (has_link(text26) || integer(encode_utf16(text26).count()) > limit27 || !this.host.boolean("own") && event.own)
        return;
      let value29 = [this.host.number("pitch"), this.host.number("speed")], pitch = value29[0], speed = value29[1], samples = take(this.samples, (next) => this.samples = next), made = babble(text26, samples, pitch, speed, () => this.$random());
      this.samples = samples;
      let value30 = made;
      if (value30 == null)
        return;
      let rate = value30[0], babble31 = value30[1], sound = wav(rate, babble31, pitch, this.host.number("volume"));
      post("audio.play", { sound_base64: base64_encode(sound), volume: 100 });
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.random = now_ms() ^ 11400714819323200000;
      {
        let answer = this.host.ask("rooms.selected", {}, "room");
        if (answer != null)
          this.$reply("room", answer);
      }
      this.folder = folder(this.host.string("quality")), this.samples = Array.from({ length: SOUNDS }, () => {
        return;
      }), this.$fetch(0);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item33 of items(answers.replies)) {
        let tag = item33[0], answer = item33[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value34, slot, id;
      if ((value34 = input, value34?.kind === "widget") && (slot = value34.slot, !0) && (id = value34.id, !0) && equal(slot, "settings.page") && equal(id, "#opened")) {
        let form = row([
          settings_form(["volume", "speed", "pitch", "max_length", "own", "quality"])
        ]);
        set_slot("settings.page", tree(group("Animalese", [form])));
      }
    }
    $event(_ctx, event) {
      {
        let value35 = event;
        if (value35?.kind === "room_selected")
          this.room = event.room ?? "";
        else if (value35?.kind === "message_create")
          this.$message(event);
      }
      return;
    }
  }

  class Sample {
    rate = 0;
    data = [];
  }
  var plugin = new Animalese;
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
