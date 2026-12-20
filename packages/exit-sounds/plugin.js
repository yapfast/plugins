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

  // packages/exit-sounds/main.js
  var exports_main = {};
  __export(exports_main, {
    BOARD: () => BOARD,
    Call: () => Call,
    Exit: () => Exit,
    MOST_BYTES: () => MOST_BYTES,
    PIECE: () => PIECE,
    Rule: () => Rule,
    SOUNDBOARD_PLAY: () => SOUNDBOARD_PLAY,
    Sound: () => Sound,
    choice: () => choice,
    pick: () => pick,
    playable: () => playable,
    rules_empty: () => rules_empty,
    server_of: () => server_of,
    shown: () => shown,
    sound_file: () => sound_file
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/exit-sounds/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.exit-sounds",
    name: "Exit Sounds",
    version: "1.2.1",
    description: "Plays a soundboard sound into the call as you disconnect from voice, so everyone there hears it, named by its server and sound ID as in the original, and stays quiet while you are deafened. Files of your own, several sounds, and per server and channel rules are added on top; those play on this computer. A port of Equicord's ExitSounds.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/exit-sounds",
    source: "https://github.com/yapfast/plugins/tree/main/packages/exit-sounds",
    script: "plugin.js",
    limits: {
      memory_pages: 96,
      storage_bytes: 16777216
    },
    activation: {
      on: [
        "event:voice_state"
      ]
    },
    permissions: {
      capabilities: [
        "voice.read",
        "audio.play",
        "files.open",
        "servers.read",
        "storage",
        "voice.control",
        "voice.soundboard"
      ]
    },
    settings: [
      {
        key: "sound_guild",
        type: "server",
        label: "Server",
        description: "Select the server containing the sound."
      },
      {
        key: "sound_id",
        type: "string",
        label: "Sound ID",
        description: "Enter the ID of the sound you want to play.",
        default: "",
        max_length: 40
      },
      {
        key: "volume",
        type: "slider",
        label: "Volume",
        default: 70,
        min: 0,
        max: 100
      },
      {
        key: "order",
        type: "select",
        label: "When several sounds are on",
        default: "random",
        options: [
          {
            value: "random",
            label: "Pick one at random"
          },
          {
            value: "turns",
            label: "Take turns, in order"
          }
        ]
      },
      {
        key: "deafened",
        type: "bool",
        label: "Play it even when you leave deafened",
        description: "The original stays quiet while you're deafened.",
        default: !1
      },
      {
        key: "move",
        type: "bool",
        label: "Also when you switch to another channel",
        default: !1
      },
      {
        key: "dm_calls",
        type: "bool",
        label: "Also when you leave a DM or group call",
        default: !0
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
  var get_mut = get;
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
  var extend_from_slice = extend;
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
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
  }
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var replacen = (x, p, v, n) => [...splitn(x, n + 1, p)].join(v);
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
  var call_send = call;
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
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

  // kit/request.js
  function refusal(answer3) {
    let value4 = answer3;
    if (has(value4, "ok"))
      return;
    else if (has(value4, "error")) {
      let message = value4.error?.message ?? value4.denied?.reason;
      return clone(message);
    } else if (has(value4, "denied")) {
      let reason = value4.error?.message ?? value4.denied?.reason;
      return clone(reason);
    } else
      return `${format(value4, "?")}`;
  }

  class Request {
    method = "";
    payload = void 0;
    static new_(method, payload) {
      return Object.assign(new Request, { method, payload: payload ?? null });
    }
    $ask(host, tag) {
      return host.ask(this.method, this.payload, tag);
    }
    $call() {
      return otherwise(call_send(this.method, this.payload), (error) => ({
        error: { message: to_string(error) }
      }));
    }
    $done() {
      return (() => {
        let value5 = this.$call();
        if (has(value5, "ok") && (() => {
          let value = value5.ok;
          return !equal(value, !1);
        })()) {
          let value = value5.ok;
          return !0;
        } else
          return !1;
      })();
    }
    $post() {
      post(this.method, this.payload);
    }
  }

  // kit/text.js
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function toggle(id, text12, checked) {
    return { kind: "toggle", id, text: clip(text12, 64), checked };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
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

  // packages/exit-sounds/main.js
  var BOARD = "s:board", SOUNDBOARD_PLAY = "voice.soundboard_play", MOST_BYTES = 761856, PIECE = 524288;
  function sound_file(id) {
    return `https://cdn.discordapp.com/soundboard-sounds/${id}`;
  }
  function server_of(room) {
    try {
      let server = requireValue(split_once(requireValue(strip_prefix(room, "discord:")), ":"))[0];
      return !equal(server, "@me") ? (() => server)() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function choice(call, rules) {
    return map_or(otherwise(find(iter(rules), (rule) => !rule.server && equal(rule.place, call.room)), () => find(iter(rules), (rule) => rule.server && equal(rule.place, call.server))), "pool", (rule) => as_str(rule.sound));
  }
  function pick(pool, turns, turn, seed) {
    if (is_empty(pool))
      return;
    let at2;
    if (turns)
      at2 = integer(turn) % len(pool);
    else {
      let x = seed ^ 11400714819323200000;
      x ^= x >> 33, x = wrapping_mul(x, 18397679294719824000), x ^= x >> 33, at2 = integer((x >>> 0) % integer(len(pool)));
    }
    return get(pool, at2);
  }
  function playable(name, kind, bytes) {
    let lower = name.toLowerCase();
    if (!(starts_with(kind, "audio/") || iter([".wav", ".ogg", ".mp3"]).any((ext) => ends_with(lower, ext))))
      return error(`${name} isn't a WAV, Ogg or MP3 sound`);
    if (bytes > MOST_BYTES)
      return error(`${name} is ${div_ceil(bytes, 1024)} KB: Yapfast plays a plugin's sound up to ${Math.trunc(MOST_BYTES / 1024)} KB (and 10 seconds), so pick a shorter one`);
    return;
  }
  function shown(name) {
    return strip_prefix(name, "\uD83D\uDD0A ") ?? name;
  }
  function rules_empty(rows) {
    rows = append(rows, row([
      muted("None yet, so every call plays the sounds that are on. Add a server or a channel to give it its own sound or silence.")
    ]));
  }

  class Sound {
    key = "";
    name = "";
  }

  class Rule {
    place = "";
    name = "";
    server = !1;
    sound = "";
    static read(value) {
      try {
        return Object.assign(new Rule, {
          place: requireValue(as_str(value?.place)),
          name: as_str(value?.name) ?? "",
          server: equal(value?.server, !0),
          sound: as_str(value?.sound) ?? "pool"
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $write() {
      return { place: this.place, name: this.name, server: this.server, sound: this.sound };
    }
  }

  class Call {
    room = "";
    name = "";
    server = void 0;
    deafened = !1;
    static read(value) {
      try {
        let room = requireValue(as_str(value?.room));
        return Object.assign(new Call, {
          server: otherwise(map(as_str(value?.server), to_owned), () => server_of(room)),
          name: as_str(value?.name) ?? "",
          deafened: equal(value?.deafened, !0),
          room
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $dm() {
      return this.server == null;
    }
  }

  class Exit {
    host = new Host;
    call = void 0;
    servers = [];
    icons = Object.create(null);
    choosing = Object.create(null);
    reading = void 0;
    sounded = void 0;
    $sounds() {
      let id = this.host.string("sound_id"), name3;
      if (is_empty(id.trim()))
        name3 = "Soundboard sound (set its ID)";
      else
        name3 = `Soundboard sound ${id.trim()}`;
      let out = [Object.assign(new Sound, { key: BOARD, name: name3 })];
      for (let item4 of items(and_then(this.host.get("files"), (v) => clone(as_array(v))) ?? [])) {
        let file = item4;
        {
          let value5, id6, name7;
          if ((value5 = [as_u64(file?.id), as_str(file?.name)], value5[0] != null && value5[1] != null) && (id6 = value5[0], !0) && (name7 = value5[1], !0))
            out = append(out, Object.assign(new Sound, { key: `f:${id6}`, name: name7 }));
        }
      }
      return out;
    }
    $pool() {
      let known = collect(map(iter(this.$sounds()), (sound) => sound.key)), pool8;
      {
        let value9 = this.host.get("pool");
        if (value9 != null && Array.isArray(value9))
          pool8 = collect(iter(value9).filter_map((key) => map(as_str(key), to_owned)));
        else
          pool8 = [BOARD];
      }
      return collect(filter(iter(pool8), (key) => contains(known, key)));
    }
    $rules() {
      let value10 = this.host.get("rules");
      if (value10 != null && Array.isArray(value10))
        return collect(iter(value10).filter_map(Rule.read));
      else
        return [];
    }
    $put_rules(rules) {
      let value = collect(map(iter(rules), (v) => v.$write()));
      this.host.put("rules", value);
    }
    $play(key, into_call) {
      let volume = clamp(this.host.integer("volume"), 0, 100);
      if (equal(key, BOARD)) {
        if (into_call)
          this.$play_board();
      } else {
        let id = strip_prefix(key, "f:");
        if (id != null) {
          let value12 = this.host.get(`file.${id}`);
          if (value12 != null)
            post("audio.play", { sound_base64: value12, volume });
          else if (value12 == null)
            toast("Couldn't play that sound: its file is gone, so add it again");
        }
      }
    }
    $play_board() {
      let id = this.host.string("sound_id").trim();
      if (is_empty(id))
        return;
      let guild = this.host.string("sound_guild"), guild13 = server_id(guild.trim()), payload = { sound: id };
      if (!is_empty(guild13))
        payload.server = guild13;
      let answer = Request.new_(SOUNDBOARD_PLAY, payload).$call();
      if (refusal(answer) != null)
        toast("Oops! Something went wrong.");
    }
    $leaving(room) {
      let call14;
      {
        let value15 = this.call;
        if (value15 != null && (() => equal(value15.room, room))())
          call14 = clone(value15);
        else
          call14 = Object.assign(new Call, { room, server: server_of(room) });
      }
      this.sounded = clone(call14.room), this.$left_as(call14, !0);
    }
    $left(left) {
      if (is_some_and(take(this.sounded, (v) => this.sounded = void 0), (room) => equal(room, left.room)))
        return;
      this.$left_as(left, !1);
    }
    $left_as(left, into_call) {
      if (left.deafened && !this.host.boolean("deafened"))
        return;
      if (left.$dm() && !this.host.boolean("dm_calls"))
        return;
      let rules = this.$rules(), known = collect(map(iter(this.$sounds()), (sound) => sound.key)), key16;
      {
        let value17 = choice(left, rules);
        if (value17 === "silent")
          return;
        else if (value17 === "pool") {
          let pool = this.$pool(), turns = equal(this.host.string("order"), "turns"), turn = this.host.get("turn") ?? 0, value18 = clone(pick(pool, turns, turn, now_ms()));
          if (value18 == null)
            return;
          let key = value18;
          if (turns)
            this.host.put("turn", turn + 1);
          key16 = key;
        } else if ((() => {
          let key = value17;
          return iter(known).any((sound) => equal(sound, key));
        })())
          key16 = value17;
        else {
          let pool = this.$pool(), value19 = clone(first(pool));
          if (value19 == null)
            return;
          key16 = value19;
        }
      }
      this.$play(key16, into_call);
    }
    $voice(payload) {
      let now = Call.read(payload);
      {
        let value20, call;
        if ((value20 = now, value20 != null) && (call = value20, !0) && !call.$dm())
          this.$remember(call);
      }
      let before = take(this.call, () => this.call = clone(now));
      {
        let call = now;
        if (call != null) {
          if (!equal(map(before, (was) => [was.room, was.deafened]), [call.room, call.deafened])) {
            let kept = { room: call.room, name: call.name, server: call.server, deafened: call.deafened };
            this.host.put("call", kept);
          }
        } else if (before != null)
          this.host.remove("call");
      }
      {
        let value22 = [before, now];
        if (value22[0] != null && value22[1] == null) {
          let was = value22[0];
          this.$left(was);
        } else if (value22[0] != null && value22[1] != null && (() => {
          let was = value22[0], now23 = value22[1];
          return !equal(was.room, now23.room) && this.host.boolean("move");
        })()) {
          let was = value22[0], now23 = value22[1];
          this.$left(was);
        }
      }
    }
    $remember(call) {
      let calls = and_then(this.host.get("calls"), (v) => clone(as_array(v))) ?? [];
      if (iter(calls).any((known) => equal(known?.id, as_str(call.room))))
        return;
      if (calls = append(calls, { id: call.room, name: call.name, server: call.server }), len(calls) > 100)
        remove(calls, 0);
      this.host.put("calls", calls);
    }
    $icon(server) {
      return clone(get(this.icons, server)) ?? "";
    }
    $server_name(id) {
      return map(find(iter(this.servers), (arg25) => {
        let known = arg25[0];
        return equal(known, id);
      }), (arg24) => {
        let name = arg24[1];
        return clone(name);
      });
    }
    $candidates(kind) {
      try {
        let taken = collect(map(iter(this.$rules()), (rule) => rule.place)), pool26;
        if (equal(kind, "server"))
          pool26 = clone(this.servers);
        else
          pool26 = collect(iter(and_then(this.host.get("calls"), (v) => clone(as_array(v))) ?? []).filter_map((call) => {
            try {
              let id = requireValue(as_str(call?.id)), name = as_str(call?.name) ?? "", label27;
              {
                let value28 = and_then(as_str(call?.server), (server) => this.$server_name(server));
                if (value28 != null)
                  label27 = `${name} · ${value28}`;
                else if (value28 == null)
                  label27 = name;
              }
              return [id, label27];
            } catch (error) {
              return propagate(error);
            }
          }));
        let out = [];
        for (let item30 of items(filter(iter(pool26), (arg29) => {
          let id = arg29[0];
          return !contains(taken, id);
        }))) {
          let id = item30[0], label = item30[1], label31;
          if (iter(out).any((arg32) => {
            let l = arg32[1];
            return equal(l, label);
          }))
            label31 = `${label} (${id})`;
          else
            label31 = label;
          out = append(out, [id, label31]);
        }
        return truncate(out, 100), out;
      } catch (error) {
        return propagate(error);
      }
    }
    $draw_page() {
      let sounds = this.$sounds(), pool = this.$pool(), rows = [
        row([
          muted("Plays a soundboard sound into the call when you disconnect from voice, so everyone there hears it. Files you add play on this computer only.")
        ]),
        row([settings_form(["sound_guild", "sound_id"])]),
        row([caption("Sounds")]),
        row([muted("The ones switched on play when you leave anywhere without a rule below.")])
      ];
      for (let item33 of items(sounds)) {
        let sound = item33, id = replace(sound.key, ":", "_"), cells = [icon_button(`play.${id}`, "play", `Play ${sound.name}`)];
        if (starts_with(sound.key, "f:"))
          cells = append(cells, small(ghost(`drop.${id}`, "Remove")));
        cells = append(cells, toggle(`pool.${id}`, "", contains(pool, sound.key)));
        let description34;
        if (starts_with(sound.key, "f:"))
          description34 = "Your file";
        else
          description34 = "";
        rows = append(rows, row([setting_with(sound.name, description34, cells)]));
      }
      if (is_empty(pool))
        rows = append(rows, row([muted("None is on, so leaving is silent except where a rule below picks a sound.")]));
      rows = append(rows, row([
        setting("Add a sound file", "WAV, Ogg or MP3, up to 744 KB and 10 seconds. Kept in the plugin's storage.", small(secondary("import", "Choose a file…")))
      ]));
      let rules = this.$rules(), caption35;
      if (is_empty(rules))
        caption35 = "Servers and channels";
      else
        caption35 = `Servers and channels · ${len(rules)}`;
      rows = append(rows, row([caption(caption35)]));
      let options = ["The sounds that are on", "Silence"];
      options = extended(options, map(iter(sounds), (sound) => clone(sound.name)));
      let labels = collect(map(iter(options), as_str));
      if (is_empty(rules))
        rules_empty(rows);
      for (let item36 of items(iter(rules).enumerate().take(30))) {
        let index = item36[0], rule = item36[1], chosen37;
        {
          let value38 = as_str(rule.sound);
          if (value38 === "pool")
            chosen37 = clone(options[0]);
          else if (value38 === "silent")
            chosen37 = clone(options[1]);
          else {
            let key = value38;
            chosen37 = map_or_else(find(iter(sounds), (sound) => equal(sound.key, key)), () => clone(options[0]), (sound) => clone(sound.name));
          }
        }
        let server39;
        if (rule.server)
          server39 = clone(rule.place);
        else
          server39 = server_of(rule.place);
        rows = append(rows, row([
          list_row(map(server39, (server40) => this.$icon(server40)) ?? "", shown(rule.name), (() => {
            if (rule.server)
              return "Server";
            else
              return "Voice channel";
          })(), !1, [dropdown(`rule.${index}`, "", labels, chosen37), ghost(`unrule.${index}`, "Remove")])
        ]));
      }
      for (let item41 of items([
        ["server", "a server", "Reading your servers…"],
        [
          "channel",
          "a voice channel",
          "Voice channels show up here once you've been in them while the plugin runs."
        ]
      ])) {
        let kind = item41[0], singular = item41[1], empty = item41[2], candidates = this.$candidates(kind);
        if (is_empty(candidates)) {
          rows = append(rows, row([muted(empty)]));
          continue;
        }
        let options45 = collect(map(iter(candidates), (arg42) => {
          let id = arg42[0], label = arg42[1], server43;
          if (equal(kind, "server"))
            server43 = clone(id);
          else
            server43 = server_of(id);
          return [clone(label), map(server43, (server44) => this.$icon(server44)) ?? ""];
        })), labels47 = collect(map(iter(candidates), (arg46) => {
          let label = arg46[1];
          return as_str(label);
        })), chosen = otherwise(clone(filter(get(this.choosing, kind), (c) => contains(labels47, as_str(c)))), () => labels47[0]), description48;
        if (equal(kind, "channel"))
          description48 = "A channel's rule comes before its server's.";
        else
          description48 = "";
        rows = append(rows, row([
          setting_with(`Add ${singular}`, description48, [
            picker_with_icons(`pick.${kind}`, "", options45, chosen),
            small(secondary(`add.${kind}`, "Add"))
          ])
        ]));
      }
      rows = append(rows, row([caption("When and how loud")])), rows = append(rows, row([settings_form(["volume", "order", "deafened", "move", "dm_calls"])])), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      let key_of = (rest) => replacen(rest, "_", ":", 1);
      if (equal(id, "#opened")) {
        {
          let answer = this.host.ask("servers.list", {}, "servers");
          if (answer != null)
            this.$reply("servers", answer);
        }
        this.$draw_page();
        return;
      }
      if (equal(id, "import")) {
        {
          let answer = this.host.ask("files.open", { title: "a sound to play when you leave voice", extensions: ["wav", "ogg", "mp3"] }, "open");
          if (answer != null)
            this.$reply("open", answer);
        }
        return;
      }
      {
        let rest = strip_prefix(id, "play.");
        if (rest != null) {
          let key = key_of(rest);
          if (equal(key, BOARD))
            this.$preview_board();
          else
            this.$play(key, !1);
          return;
        }
      }
      {
        let rest = strip_prefix(id, "pool.");
        if (rest != null) {
          let key = key_of(rest), pool = this.$pool();
          if (retain(pool, (known) => !equal(known, key)), equal(value, "true"))
            pool = append(pool, key);
          this.host.put("pool", pool);
        } else {
          let rest = strip_prefix(id, "drop.");
          if (rest != null) {
            let key = key_of(rest);
            {
              let n = strip_prefix(key, "f:");
              if (n != null) {
                let files = and_then(this.host.get("files"), (v) => clone(as_array(v))) ?? [];
                retain(files, (file) => !equal(map(as_u64(file?.id), (id55) => to_string(id55)), n)), this.host.put("files", files), this.host.remove(`file.${n}`);
                let rules = this.$rules();
                for (let item56 of items(filter(iter(rules), (rule) => equal(rule.sound, key)))) {
                  let rule = item56;
                  rule.sound = "pool";
                }
                this.$put_rules(rules);
              }
            }
          } else {
            let kind = strip_prefix(id, "pick.");
            if (kind != null) {
              insert(this.choosing, kind, value);
              return;
            } else {
              let kind = strip_prefix(id, "add.");
              if (kind != null) {
                let candidates = this.$candidates(kind), chosen = remove(this.choosing, kind);
                {
                  let value59, place, label;
                  if ((value59 = find(iter(candidates), (arg60) => {
                    let label = arg60[1];
                    return equal(label, chosen);
                  }) ?? first(candidates), value59 != null) && (place = value59[0], !0) && (label = value59[1], !0)) {
                    let rules = this.$rules();
                    rules = append(rules, Object.assign(new Rule, {
                      place: clone(place),
                      name: clone(label),
                      server: equal(kind, "server"),
                      sound: "silent"
                    })), this.$put_rules(rules);
                  }
                }
              } else {
                let value61, index;
                if ((value61 = and_then(strip_prefix(id, "unrule."), (n) => ok(parse(n))), value61 != null) && (index = value61, !0)) {
                  let rules = this.$rules();
                  if (index < len(rules))
                    remove(rules, index), this.$put_rules(rules);
                } else {
                  let value62, index;
                  if ((value62 = and_then(strip_prefix(id, "rule."), (n) => ok(parse(n))), value62 != null) && (index = value62, !0)) {
                    let sounds = this.$sounds(), sound63;
                    {
                      let value64 = value;
                      if (value64 === "The sounds that are on")
                        sound63 = "pool";
                      else if (value64 === "Silence")
                        sound63 = "silent";
                      else {
                        let name = value64;
                        {
                          let value65 = find(iter(sounds), (sound) => equal(sound.name, name));
                          if (value65 != null)
                            sound63 = clone(value65.key);
                          else if (value65 == null)
                            return;
                        }
                      }
                    }
                    let rules = this.$rules();
                    {
                      let rule = get_mut(rules, index);
                      if (rule != null)
                        rule.sound = sound63, this.$put_rules(rules);
                    }
                  } else
                    return;
                }
              }
            }
          }
        }
      }
      this.$draw_page();
    }
    $preview_board() {
      let id = this.host.string("sound_id").trim();
      if (is_empty(id))
        return;
      {
        let answer = this.host.ask("http.fetch", http_HttpRequest_get(sound_file(id)), "preview");
        if (answer != null)
          this.$reply("preview", answer);
      }
    }
    $read_on() {
      let value68 = this.reading;
      if (value68 == null)
        return;
      let body = value68[0], bytes = value68[2], payload = { body, offset: len(bytes), length: PIECE };
      {
        let answer = this.host.ask("http.read", payload, "read");
        if (answer != null)
          this.$reply("read", answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value70 = [tag, answer];
        if (value70[0] === "preview" && has(value70[1], "ok")) {
          let response = value70[1].ok;
          {
            let played71;
            {
              let value72 = [as_str(response?.body_base64), as_u64(response?.body_id)];
              if ((() => !contains(range(200, 300), as_u64(response?.status) ?? 0))())
                played71 = void 0;
              else if (value72[0] != null)
                played71 = { sound_base64: value72[0], volume: 50 };
              else if (value72[0] == null && value72[1] != null)
                played71 = { body: value72[1], volume: 50 };
              else
                played71 = void 0;
            }
            {
              let value73 = played71;
              if (value73 != null)
                post("audio.play", value73);
              else if (value73 == null)
                toast("Couldn't download that soundboard sound: check its ID");
            }
          }
        } else if (value70[0] === "preview" && (has(value70[1], "denied") || has(value70[1], "error"))) {
          let reason = value70[1].error?.message ?? value70[1].denied?.reason;
          toast(`Couldn't download that soundboard sound: ${reason}`);
        } else if (value70[0] === "servers" && has(value70[1], "ok") && Array.isArray(value70[1].ok)) {
          let servers = value70[1].ok;
          for (let item74 of items(servers)) {
            let server = item74;
            {
              let value75, id, icon;
              if ((value75 = [
                as_str(server?.id),
                filter(as_str(server?.icon), (icon) => starts_with(icon, "https://"))
              ], value75[0] != null && value75[1] != null) && (id = value75[0], !0) && (icon = value75[1], !0))
                insert(this.icons, server_id(id), icon);
            }
          }
          this.servers = collect(iter(servers).filter_map((server) => {
            try {
              let id = requireValue(as_str(server?.id));
              return [server_id(id), as_str(server?.name) ?? id];
            } catch (error) {
              return propagate(error);
            }
          })), sort_by_key(this.servers, (arg76) => arg76[1].toLowerCase()), this.$draw_page();
        } else if (value70[0] === "open" && has(value70[1], "ok")) {
          let opened = value70[1].ok;
          {
            if (!equal(opened?.opened, !0))
              return;
            let value77 = [as_u64(opened?.body), as_str(opened?.name) ?? "sound"];
            if (value77[0] == null)
              return;
            let body = value77[0], name = value77[1], bytes = as_u64(opened?.bytes) ?? 0;
            {
              let value78, why;
              if ((value78 = playable(name, as_str(opened?.type) ?? "", bytes), failed(value78)) && (why = value78.failure, !0)) {
                post("http.release", { body }), toast(`Couldn't add the sound: ${why}`);
                return;
              }
            }
            this.reading = [body, name, []], this.$read_on();
          }
        } else if (value70[0] === "read" && has(value70[1], "ok")) {
          let piece = value70[1].ok;
          {
            let value79 = take(this.reading, (v) => this.reading = void 0);
            if (value79 == null)
              return;
            let body = value79[0], name = value79[1], got = value79[2];
            {
              let data = and_then(as_str(piece?.data_base64), base64_decode);
              if (data != null)
                extend_from_slice(got, data);
            }
            if (equal(piece?.eof, !1) && integer(len(got)) <= MOST_BYTES) {
              this.reading = [body, name, got], this.$read_on();
              return;
            }
            if (post("http.release", { body }), is_empty(got)) {
              toast("Couldn't add the sound: the file came back empty");
              return;
            }
            if (integer(len(got)) > MOST_BYTES) {
              toast(`Couldn't add the sound: the file is larger than ${Math.trunc(MOST_BYTES / 1024)} KB`);
              return;
            }
            let data = base64_encode(got), files = and_then(this.host.get("files"), (v) => clone(as_array(v))) ?? [], id = map_or(iter(files).filter_map((file) => as_u64(file?.id)).max(), 1, (n) => n + 1);
            this.host.put(`file.${id}`, data);
            let shown82 = map_or(rsplit_once(name, "."), as_str(name), (arg81) => arg81[0]);
            files = append(files, { id, name: clip(shown82, 40) }), this.host.put("files", files);
            let pool = this.$pool();
            pool = append(pool, `f:${id}`), this.host.put("pool", pool), toast(`Added ${shown82} and switched it on`), this.$draw_page();
          }
        } else if ((value70[0] === "open" || value70[0] === "read") && (has(value70[1], "denied") || has(value70[1], "error"))) {
          let reason = value70[1].error?.message ?? value70[1].denied?.reason;
          {
            let value83, body;
            if ((value83 = take(this.reading, (v) => this.reading = void 0), value83 != null) && (body = value83[0], !0))
              post("http.release", { body });
          }
          toast(`Couldn't open the sound file: ${reason}`);
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      {
        let value84, call;
        if ((value84 = this.host.ask("voice.state", {}, "call"), value84 != null && has(value84, "ok")) && (call = value84.ok, !0))
          this.call = Call.read(call);
      }
      if (this.call == null)
        this.call = and_then(this.host.get("call"), Call.read);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item85 of items(answers.replies)) {
        let tag = item85[0], answer = item85[1];
        if (equal(tag, "call")) {
          {
            let value86, call;
            if ((value86 = answer, has(value86, "ok")) && (call = value86.ok, !0) && this.call == null)
              this.call = Call.read(call);
          }
          continue;
        }
        this.$reply(tag, answer);
      }
    }
    $hook(_ctx, hook) {
      {
        let leaving = hook.subject.voice_leave;
        if (leaving != null) {
          let room = clone(leaving.room);
          this.$leaving(room);
        }
      }
      return "unchanged";
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "voice_state")) {
        let payload = clone(event.payload);
        this.$voice(payload);
      }
      return;
    }
    $input(_ctx, input) {
      let value88, slot, id, value;
      if ((value88 = input, value88?.kind === "widget") && (slot = value88.slot, !0) && (id = value88.id, !0) && (value = value88.value, !0) && equal(slot, "settings.page"))
        this.$page_input(id, value);
    }
  }
  var plugin = new Exit;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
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
