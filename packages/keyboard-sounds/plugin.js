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

  // packages/keyboard-sounds/main.js
  var exports_main = {};
  __export(exports_main, {
    ARROWS: () => ARROWS,
    AUDIO_LOAD: () => AUDIO_LOAD,
    BASE: () => BASE,
    IGNORED_KEYS: () => IGNORED_KEYS,
    Keys: () => Keys,
    Pack: () => Pack,
    pack: () => pack,
    random: () => random
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/keyboard-sounds/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.keyboard-sounds",
    name: "Keyboard Sounds",
    version: "1.2.1",
    description: "Adds OperaGX or osu! sound effects when typing on your keyboard. Heads up: it hears every key you press while Yapfast is in front, and when it starts it downloads its sounds from GitHub (raw.githubusercontent.com, Equicord's Equibored repository), as the original does. A port of Equicord's KeyboardSounds.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/keyboard-sounds",
    source: "https://github.com/yapfast/plugins/tree/main/packages/keyboard-sounds",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup",
        "event:key_down",
        "event:key_up"
      ]
    },
    permissions: {
      capabilities: [
        "keys.read",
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
        description: "Volume of the keyboard sounds.",
        default: 100,
        min: 0,
        max: 100
      },
      {
        key: "sound",
        type: "select",
        label: "Sound Pack",
        description: "Sound pack to use.",
        default: "operagx",
        options: [
          {
            value: "operagx",
            label: "OperaGX"
          },
          {
            value: "osu",
            label: "osu!"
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var wrapping_add = (a, b) => a + b >>> 0, wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  var http_HttpResponse_is_success = (x) => x.status >= 200 && x.status < 300;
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
  function rotate_left(x, n) {
    if (typeof x === "number")
      return (x << n | x >>> 32 - n) >>> 0;
    x.push(...x.splice(0, n));
  }
  var keys_Key_from_event = (e) => e.kind === "key_down" || e.kind === "key_up" ? { ...e.payload, down: e.kind === "key_down" } : void 0;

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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/keyboard-sounds/main.js
  var AUDIO_LOAD = "audio.load", BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/keyboardSounds", IGNORED_KEYS = [
    "CapsLock",
    "ShiftLeft",
    "ShiftRight",
    "ControlLeft",
    "ControlRight",
    "AltLeft",
    "AltRight",
    "MetaLeft",
    "MetaRight",
    "ArrowUp",
    "ArrowRight",
    "ArrowLeft",
    "ArrowDown",
    "MediaPlayPause",
    "MediaStop",
    "MediaTrackNext",
    "MediaTrackPrevious",
    "MediaSelect",
    "MediaEject",
    "MediaVolumeUp",
    "MediaVolumeDown",
    "AudioVolumeUp",
    "AudioVolumeDown"
  ], ARROWS = ["ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"];
  function pack(name) {
    let url = (dir, file) => `${BASE}/${dir}/${file}`;
    if (name === "osu")
      return Object.assign(new Pack, {
        others: collect(map(range(1, 5), (n) => url("osu", `key-press-${n}.mp3`))),
        backspaces: [url("osu", "key-delete.mp3")],
        caps: [url("osu", "key-caps.mp3")],
        enters: [url("osu", "key-confirm.mp3")],
        arrows: [url("osu", "key-movement.mp3")],
        allowed_ignored: ["CapsLock", "ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"]
      });
    else
      return Object.assign(new Pack, {
        others: collect(map(range(1, 4), (n) => url("operagx", `click${n}.wav`))),
        backspaces: [url("operagx", "backspace.wav")]
      });
  }
  function random(count, seed) {
    let x = seed ^ 11400714819323200000;
    return x ^= x >> 33, x = wrapping_mul(x, 18397679294719824000), x ^= x >> 33, integer((x >>> 0) % integer(Math.max(count, 1)));
  }

  class Pack {
    others = [];
    backspaces = [];
    caps = [];
    enters = [];
    arrows = [];
    allowed_ignored = [];
    $files() {
      let files = [];
      for (let item2 of items(iter([this.others, this.backspaces, this.caps, this.enters, this.arrows]).flatten())) {
        let url = item2;
        if (!contains(files, url))
          files = append(files, clone(url));
      }
      return files;
    }
    $sounds_for(code, key) {
      if (contains(IGNORED_KEYS, code) && !is_some_and(key, (key3) => contains(this.allowed_ignored, key3)))
        return;
      let list4;
      if (equal(code, "Backspace") && !is_empty(this.backspaces))
        list4 = this.backspaces;
      else if (equal(code, "CapsLock") && !is_empty(this.caps))
        list4 = this.caps;
      else if (equal(code, "Enter") && !is_empty(this.enters))
        list4 = this.enters;
      else if (contains(ARROWS, code) && !is_empty(this.arrows))
        list4 = this.arrows;
      else if (!is_empty(this.others))
        list4 = this.others;
      else
        return;
      return list4;
    }
  }

  class Keys {
    host = new Host;
    pressed = [];
    sounds = Object.create(null);
    loaded = Object.create(null);
    asked = [];
    rolls = 0;
    warned = !1;
    $load() {
      for (let item5 of items(pack(this.host.string("sound")).$files())) {
        let url = item5;
        if (contains_key(this.sounds, url) || contains(this.asked, url))
          continue;
        this.asked = append(this.asked, clone(url));
        {
          let answer = this.host.ask("http.fetch", http_HttpRequest_get(clone(url)), url);
          if (answer != null)
            this.$reply(url, answer);
        }
      }
    }
    $reply(url, answer) {
      retain(this.asked, (asked) => !equal(asked, url));
      let body7;
      {
        let value8 = answer;
        if (has(value8, "ok")) {
          let value = value8.ok;
          body7 = and_then(filter(ok(value), (response) => http_HttpResponse_is_success(response)), (response) => ok(http_body(response)));
        } else
          body7 = void 0;
      }
      {
        let value9 = filter(body7, (body10) => !is_empty(body10));
        if (value9 != null) {
          let body11 = value9;
          {
            let encoded = base64_encode(body11), tag = `load ${url}`;
            {
              let answer13 = this.host.ask(AUDIO_LOAD, { sound_base64: encoded }, tag);
              if (answer13 != null)
                this.$loaded_reply(url, answer13);
            }
            insert(this.sounds, url, encoded);
          }
        } else if (value9 == null && (() => !this.warned)())
          this.warned = !0, toast("Keyboard Sounds couldn't download its sounds from GitHub");
        else if (value9 == null)
          ;
      }
    }
    $loaded_reply(url, answer) {
      let value14, value, value15, sound;
      if ((value14 = answer, has(value14, "ok")) && (value = value14.ok, !0) && (value15 = as_str(value?.sound), value15 != null) && (sound = value15, !0))
        insert(this.loaded, url, sound);
    }
    $play(urls) {
      let ready = collect(filter(iter(urls), (url) => contains_key(this.sounds, url)));
      if (is_empty(ready))
        return;
      this.rolls = wrapping_add(this.rolls, 1);
      let url = ready[random(len(ready), now_ms() ^ rotate_left(this.rolls, 32))], volume = clamp(this.host.integer("volume"), 0, 100);
      {
        let value16 = get(this.loaded, url);
        if (value16 != null)
          post("audio.play", { sound: value16, volume });
        else if (value16 == null)
          post("audio.play", { sound_base64: this.sounds[url], volume });
      }
    }
    $key_down(code, key) {
      let value17 = pack(this.host.string("sound")).$sounds_for(code, key);
      if (value17 == null)
        return;
      let urls = value17;
      if (!insert(this.pressed, code))
        return;
      let urls18 = clone(urls);
      this.$play(urls18);
    }
    $key_up(code) {
      remove(this.pressed, code);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$load();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item19 of items(answers.replies)) {
        let tag = item19[0], answer = item19[1];
        {
          let value20 = strip_prefix(tag, "load ");
          if (value20 != null) {
            let url = value20;
            this.$loaded_reply(url, answer);
          } else if (value20 == null)
            this.$reply(tag, answer);
        }
      }
      if (iter(answers.settings).any((key) => equal(key, "sound")))
        this.$load();
    }
    $event(_ctx, event) {
      {
        let key = keys_Key_from_event(event);
        if (key != null)
          if (key.down)
            this.$key_down(key.code, key.key);
          else
            this.$key_up(key.code);
      }
      return;
    }
  }
  var plugin = new Keys;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
