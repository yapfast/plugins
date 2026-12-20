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

  // packages/guild-picker-dumper/main.js
  var exports_main = {};
  __export(exports_main, {
    AHEAD: () => AHEAD,
    Dumper: () => Dumper,
    Item: () => Item,
    Out: () => Out,
    PER_CALL: () => PER_CALL,
    SECTIONS: () => SECTIONS,
    clean: () => clean,
    draw_page: () => draw_page,
    extension: () => extension,
    file_name: () => file_name,
    items: () => items2,
    sniff: () => sniff,
    unique: () => unique
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/guild-picker-dumper/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.guild-picker-dumper",
    name: "Guild Picker Dumper",
    version: "1.0.1",
    description: "A server's menu downloads its emoji, its stickers or both: as zip files or one file each, named as you choose, with a list of names and links if you like. Yapfast saves at most 768 KB a file and opens each save dialog on a click of yours, so a big server comes in several zip parts, a click each. A port of Equicord's GuildPickerDumper.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/guild-picker-dumper",
    source: "https://github.com/yapfast/plugins/tree/main/packages/guild-picker-dumper",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["menu"] },
    permissions: {
      capabilities: ["servers.read", "media.read", "files.save"]
    },
    menus: [
      { target: "server", icon: "download", label: "Download emojis", action: "emojis" },
      { target: "server", icon: "download", label: "Download stickers", action: "stickers" },
      { target: "server", icon: "download", label: "Download emojis and stickers", action: "both" },
      { target: "server_header", icon: "download", label: "Download emojis", action: "emojis" },
      { target: "server_header", icon: "download", label: "Download stickers", action: "stickers" },
      { target: "server_header", icon: "download", label: "Download emojis and stickers", action: "both" }
    ],
    settings: [
      {
        key: "packing",
        type: "select",
        label: "Save them as",
        default: "zip",
        options: [{ value: "zip", label: "Zip files (as few as fit)" }, { value: "files", label: "One file each" }]
      },
      {
        key: "naming",
        type: "select",
        label: "File names",
        default: "name_id",
        options: [{ value: "name_id", label: "name_id.png" }, { value: "name", label: "name.png" }, { value: "id", label: "id.png" }]
      },
      { key: "folders", type: "bool", label: "Emoji and stickers in folders of their own in a zip", default: !0, when: { show: { setting: "packing", is: "zip" } } },
      {
        key: "emoji_size",
        type: "select",
        label: "Emoji size",
        default: "512",
        options: [{ value: "original", label: "As uploaded" }, { value: "512", label: "512 px" }, { value: "256", label: "256 px" }, { value: "128", label: "128 px" }, { value: "64", label: "64 px" }, { value: "48", label: "48 px" }]
      },
      {
        key: "apng_ext",
        type: "select",
        label: "Animated PNG stickers end in",
        default: "apng",
        options: [{ value: "apng", label: ".apng" }, { value: "png", label: ".png" }]
      },
      { key: "lottie", type: "bool", label: "Include Lottie stickers (.json animations)", default: !0 },
      { key: "unavailable", type: "bool", label: "Include emoji the server can't use now", description: "Emoji past the server's boost slots.", default: !0 },
      { key: "list", type: "bool", label: "Add a list of names, IDs and links (JSON)", default: !1 },
      { key: "part_kb", type: "integer", label: "Largest zip part in KB", description: "One save carries at most about 740 KB once Yapfast encodes it for the trip.", default: 740, min: 64, max: 740, when: { show: { setting: "packing", is: "zip" } } }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure");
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
  var front = first;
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
  var extend_from_slice = extend, push_back = append;
  var pop_front = (x) => x.shift();
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b, div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_whitespace = (x) => /^[\t\n\r\f ]$/.test(char(x)), is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var rsplit = (x, p) => split(x, p).rev();
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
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
  var as_bytes = bytesArray, into_bytes = bytesArray, bytes = (x) => iter(bytesArray(x));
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
  var to_le_bytes = (x, n = 4) => Array.from({ length: n }, (_, i) => x >>> i * 8 & 255);
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png");
  var fract = (x) => x - Math.trunc(x);
  var is_control = (c) => /^\p{Cc}$/u.test(c);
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function progress(text13, value, min, max, tone) {
    return {
      kind: "progress",
      text: clip(text13, 200),
      value: number_text(value),
      min,
      max,
      tone
    };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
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
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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
  function page(intro, parts) {
    let rows = [];
    {
      let value3, intro5;
      if ((value3 = filter(map(intro, trim), (intro4) => !is_empty(intro4)), value3 != null) && (intro5 = value3, !0))
        rows = append(rows, row([muted(intro5)]));
    }
    return rows = extended(rows, sections(parts)), tree(rows);
  }
  function show(intro, parts) {
    set_slot("settings.page", page(intro, parts));
  }

  // packages/guild-picker-dumper/zip.js
  function crc_table() {
    let table = Array.from({ length: 256 }, () => 0);
    for (let item1 of items(iter(table).enumerate())) {
      let n = item1[0], entry = item1[1], c = integer(n);
      for (let item2 of items(range(0, 8)))
        c = (() => {
          if (!equal(c & 1, 0))
            return 3988292384 ^ c >> 1;
          else
            return c >> 1;
        })();
      entry = c;
    }
    return table;
  }
  function crc32(bytes) {
    let table = crc_table(), crc = 4294967295;
    for (let item3 of items(bytes))
      crc = table[integer((crc ^ Number(item3)) & 255)] ^ crc >> 8;
    return !crc;
  }
  function dos_time(ms) {
    let secs = Math.trunc(ms / 1000), days = integer(Math.trunc(secs / 86400)), rest = secs % 86400, z = days + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month4;
    if (mp < 10)
      month4 = mp + 3;
    else
      month4 = mp - 9;
    let year = yoe + era * 400 + Number(month4 <= 2);
    if (year < 1980)
      return [33, 0];
    let date = integer(year - 1980) << 9 | integer(month4) << 5 | integer(day), time = integer(Math.trunc(rest / 3600)) << 11 | integer(Math.trunc(rest % 3600 / 60)) << 5 | integer(Math.trunc(rest % 60 / 2));
    return [date, time];
  }

  class Zip {
    bytes = [];
    central = [];
    count = 0;
    date = 0;
    time = 0;
    static new_(ms) {
      let value5 = dos_time(ms), date = value5[0], time = value5[1];
      return Object.assign(new Zip, { date, time });
    }
    $is_empty() {
      return equal(this.count, 0);
    }
    $len() {
      return integer(this.count);
    }
    $size_with(name, data) {
      return len(this.bytes) + len(this.central) + 30 + 46 + 2 * len(name) + data + 22;
    }
    $add(name, data) {
      let crc = crc32(data), offset = integer(len(this.bytes)), size = integer(len(data)), name_bytes = as_bytes(name), flags = 2048, local = [];
      extend_from_slice(local, to_le_bytes(67324752)), extend_from_slice(local, to_le_bytes(20)), extend_from_slice(local, to_le_bytes(flags)), extend_from_slice(local, to_le_bytes(0)), extend_from_slice(local, to_le_bytes(this.time)), extend_from_slice(local, to_le_bytes(this.date)), extend_from_slice(local, to_le_bytes(crc)), extend_from_slice(local, to_le_bytes(size)), extend_from_slice(local, to_le_bytes(size)), extend_from_slice(local, to_le_bytes(integer(len(name_bytes)))), extend_from_slice(local, to_le_bytes(0)), extend_from_slice(local, name_bytes), extend_from_slice(this.bytes, local), extend_from_slice(this.bytes, data);
      let c = this.central;
      extend_from_slice(c, to_le_bytes(33639248)), extend_from_slice(c, to_le_bytes(20)), extend_from_slice(c, to_le_bytes(20)), extend_from_slice(c, to_le_bytes(flags)), extend_from_slice(c, to_le_bytes(0)), extend_from_slice(c, to_le_bytes(this.time)), extend_from_slice(c, to_le_bytes(this.date)), extend_from_slice(c, to_le_bytes(crc)), extend_from_slice(c, to_le_bytes(size)), extend_from_slice(c, to_le_bytes(size)), extend_from_slice(c, to_le_bytes(integer(len(name_bytes)))), extend_from_slice(c, Array.from({ length: 8 }, () => 0)), extend_from_slice(c, to_le_bytes(0)), extend_from_slice(c, to_le_bytes(offset)), extend_from_slice(c, name_bytes), this.count += 1;
    }
    $finish() {
      let out = this.bytes, at = integer(len(out));
      return extend_from_slice(out, this.central), extend_from_slice(out, to_le_bytes(101010256)), extend_from_slice(out, Array.from({ length: 4 }, () => 0)), extend_from_slice(out, to_le_bytes(this.count)), extend_from_slice(out, to_le_bytes(this.count)), extend_from_slice(out, to_le_bytes(integer(len(this.central)))), extend_from_slice(out, to_le_bytes(at)), extend_from_slice(out, to_le_bytes(0)), out;
    }
  }

  // packages/guild-picker-dumper/main.js
  var PER_CALL = 6, AHEAD = 2;
  function clean(name) {
    let cleaned = joinText(map(chars(name), (c) => {
      if ((() => {
        let value1 = c;
        if (value1 === "<" || value1 === ">" || value1 === ":" || value1 === '"' || value1 === "/" || value1 === "\\" || value1 === "|" || value1 === "?" || value1 === "*")
          return !0;
        else
          return !1;
      })() || is_control(c))
        return "_";
      else
        return c;
    })), cleaned2 = trim_start_matches(cleaned.trim(), ".");
    if (is_empty(cleaned2))
      return "unnamed";
    else
      return cleaned2;
  }
  function items2(details, emojis, stickers, size, lottie, unavailable) {
    let out = [];
    if (emojis)
      for (let item3 of items(iter(as_array(details?.emojis)))) {
        let emoji = item3, value4 = as_str(emoji?.id);
        if (value4 == null)
          continue;
        let id = value4;
        if (!unavailable && equal(emoji?.available, !1))
          continue;
        let animated = as_bool(emoji?.animated) ?? !1, base = discord_emoji_url(id, animated), url5;
        if (equal(size, "original"))
          url5 = base;
        else
          url5 = `${base}?size=${size}&quality=lossless`;
        out = append(out, Object.assign(new Item, {
          kind: "Emoji",
          id,
          name: as_str(emoji?.name) ?? "emoji",
          tries: [url5],
          animated,
          format: 0
        }));
      }
    if (stickers)
      for (let item6 of items(iter(as_array(details?.stickers)))) {
        let sticker = item6, value7 = as_str(sticker?.id);
        if (value7 == null)
          continue;
        let id = value7, format = as_u64(sticker?.format) ?? 1, file = (ext) => `https://media.discordapp.net/stickers/${id}.${ext}`, tries8;
        {
          let value9 = format;
          if (value9 === 3 && (() => !lottie)())
            continue;
          else if (value9 === 3)
            tries8 = [file("json")];
          else if (value9 === 4)
            tries8 = [file("gif")];
          else if (value9 === 2)
            tries8 = [file("png"), file("gif")];
          else
            tries8 = [file("png")];
        }
        out = append(out, Object.assign(new Item, {
          kind: "Sticker",
          id,
          name: as_str(sticker?.name) ?? "sticker",
          tries: tries8,
          animated: equal(format, 2) || equal(format, 4),
          format
        }));
      }
    return out;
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
  function extension(item, sniffed, apng) {
    if (equal(item.kind, "Sticker") && equal(item.format, 2) && equal(sniffed, "png"))
      return apng;
    return sniffed;
  }
  function file_name(item, ext, naming) {
    let name = clean(item.name);
    {
      let value10 = naming;
      if (value10 === "name")
        return `${name}.${ext}`;
      else if (value10 === "id")
        return `${item.id}.${ext}`;
      else
        return `${name}_${item.id}.${ext}`;
    }
  }
  function unique(name, used) {
    if (insert(used, name))
      return name;
    let value11 = rsplit_once(name, ".") ?? [name, ""], stem = value11[0], ext = value11[1];
    for (let item12 of items(range(2, void 0))) {
      let n = item12, candidate13;
      if (is_empty(ext))
        candidate13 = `${stem}_${n}`;
      else
        candidate13 = `${stem}_${n}.${ext}`;
      if (insert(used, clone(candidate13)))
        return candidate13;
    }
    return (() => {
      throw Error("unexpected state");
    })();
  }
  var SECTIONS = [
    ["Files", ["packing", "naming", "list"]],
    ["Zip files", ["folders", "part_kb"]],
    ["Emoji", ["emoji_size", "unavailable"]],
    ["Stickers", ["apng_ext", "lottie"]]
  ];
  function draw_page() {
    show(void 0, SECTIONS);
  }

  class Item {
    kind = "Emoji";
    id = "";
    name = "";
    tries = [];
    animated = !1;
    format = 0;
  }

  class Out {
    name = "";
    bytes = [];
  }

  class Dumper {
    host = new Host;
    servers = [];
    server = "";
    what = "";
    items = [];
    next = 0;
    reading = !1;
    url = "";
    zip = void 0;
    parts = 0;
    used = [];
    ready = [];
    saving = !1;
    saved = 0;
    failed = [];
    listed = [];
    finished = !1;
    running = !1;
    shown = !1;
    status = "";
    $ask(method, payload, tag) {
      return this.host.ask(method, payload, tag);
    }
    $server_name() {
      return otherwise(map(find(iter(this.servers), (arg15) => {
        let id = arg15[0];
        return equal(id, this.server);
      }), (arg14) => {
        let name = arg14[1];
        return clone(name);
      }), () => `server-${this.server}`);
    }
    $start(server, action) {
      if (this.running && !this.finished) {
        this.shown = !0, this.status = "A download is already under way; finish or cancel it first.", this.$draw();
        return;
      }
      Object.assign(this, Object.assign(new Dumper, {
        host: take(this.host, (next) => this.host = next),
        servers: take(this.servers, (next) => this.servers = next)
      })), this.server = discord_id(server) ?? server, this.what = action, this.running = !0, this.shown = !0, this.status = "Reading the server's emoji and stickers", this.$draw();
      {
        let value16, answer;
        if (is_empty(this.servers) && (value16 = this.$ask("servers.list", {}, "servers"), value16 != null) && (answer = value16, !0))
          this.$reply("servers", answer);
      }
      {
        let answer = this.$ask("servers.details", { server: this.server }, "details");
        if (answer != null)
          this.$reply("details", answer);
      }
    }
    $kinds_word() {
      let value18 = as_str(this.what);
      if (value18 === "emojis")
        return "emojis";
      else if (value18 === "stickers")
        return "stickers";
      else
        return "emojis-and-stickers";
    }
    $details(value) {
      let emojis = !equal(this.what, "stickers"), stickers = !equal(this.what, "emojis");
      if (this.items = items2(value, emojis, stickers, this.host.string("emoji_size"), this.host.boolean("lottie"), this.host.boolean("unavailable")), is_empty(this.items)) {
        this.finished = !0, this.status = `This server has no ${(() => {
          if (emojis && stickers)
            return "emoji or stickers";
          else if (emojis)
            return "emoji";
          else
            return "stickers";
        })()} to download.`, this.$draw();
        return;
      }
      this.status = `Reading ${len(this.items)} files`, this.$pump();
    }
    $pump() {
      let read = 0;
      while (this.running && !this.reading && this.next < len(this.items) && len(this.ready) < AHEAD) {
        if (read >= PER_CALL) {
          timers_after(50, "pump");
          break;
        }
        read += 1, this.$read_current();
      }
      if (this.running && !this.reading && this.next >= len(this.items) && !this.finished)
        this.$finish();
      this.$draw();
    }
    $read_current() {
      let value19 = get_mut(this.items, this.next);
      if (value19 == null)
        return;
      let item = value19;
      if (is_empty(item.tries)) {
        let name = clone(item.name);
        this.failed = append(this.failed, name), this.next += 1;
        return;
      }
      let url = remove(item.tries, 0);
      this.url = clone(url), this.reading = !0;
      {
        let answer = this.$ask("media.get", { url }, "media");
        if (answer != null)
          this.$got(answer);
      }
    }
    $got(answer) {
      this.reading = !1;
      let bytes21;
      {
        let value22 = answer;
        if (has(value22, "ok")) {
          let value = value22.ok;
          bytes21 = and_then(as_str(value?.bytes_base64), base64_decode);
        } else
          bytes21 = void 0;
      }
      let value23 = clone(get(this.items, this.next));
      if (value23 == null)
        return;
      let item = value23, sniffed = and_then(bytes21, sniff), value24 = [bytes21, sniffed];
      if (!(value24[0] != null && value24[1] != null)) {
        if (is_empty(this.items[this.next].tries))
          this.failed = append(this.failed, clone(item.name)), this.next += 1;
        return;
      }
      let bytes25 = value24[0], sniffed26 = value24[1];
      this.next += 1;
      let ext = extension(item, sniffed26, this.host.string("apng_ext")), name = file_name(item, ext, this.host.string("naming"));
      if (this.host.boolean("list"))
        this.listed = append(this.listed, {
          kind: (() => {
            if (equal(item.kind, "Emoji"))
              return "emoji";
            else
              return "sticker";
          })(),
          id: item.id,
          name: item.name,
          animated: item.animated,
          file: name,
          url: split(this.url, "?").next() ?? ""
        });
      this.$put(name, item.kind, bytes25);
    }
    $part_bytes() {
      return integer(clamp(this.host.integer("part_kb"), 64, 740)) << 10;
    }
    $put(name, kind, bytes) {
      if (!!equal(this.host.string("packing"), "files")) {
        let name27 = unique(name, this.used);
        push_back(this.ready, Object.assign(new Out, { name: name27, bytes }));
        return;
      }
      let folder28;
      if (!this.host.boolean("folders") || !equal(this.what, "both"))
        folder28 = "";
      else if (equal(kind, "Emoji"))
        folder28 = "emojis/";
      else
        folder28 = "stickers/";
      let name29 = unique(`${folder28}${name}`, this.used), most = this.$part_bytes();
      {
        let value30, zip;
        if ((value30 = this.zip, value30 != null) && (zip = value30, !0) && !is_empty(zip) && zip.$size_with(name29, len(bytes)) > most)
          this.$close_part();
      }
      (this.zip ??= (() => Zip.new_(now_ms()))()).$add(name29, bytes);
    }
    $close_part() {
      let value31 = take(this.zip, (v) => this.zip = void 0);
      if (value31 == null)
        return;
      let zip = value31;
      if (is_empty(zip))
        return;
      this.parts += 1;
      let base = `${clean(this.$server_name())}-${this.$kinds_word()}`, name32;
      if (equal(this.parts, 1))
        name32 = `${base}.zip`;
      else
        name32 = `${base}-${this.parts}.zip`;
      push_back(this.ready, Object.assign(new Out, { name: name32, bytes: zip.$finish() }));
    }
    $finish() {
      if (this.finished = !0, !is_empty(this.listed)) {
        let list = json_to_string_pretty({ server: this.server, name: this.$server_name(), items: this.listed }) ?? "", name = `${clean(this.$server_name())}-${this.$kinds_word()}-list.json`;
        this.$put(name, "Emoji", into_bytes(list));
      }
      this.$close_part(), this.status = clear(this.status);
    }
    $save() {
      if (this.saving)
        return;
      let value33 = front(this.ready);
      if (value33 == null)
        return;
      let out = value33;
      if (len(out.bytes) > 757760)
        return this.status = `${out.name} is ${div_ceil(len(out.bytes), 1024)} KB, more than one save carries; it is skipped.`, pop_front(this.ready), this.$pump();
      this.saving = !0;
      let payload = { name: out.name, bytes_base64: base64_encode(out.bytes) };
      {
        let answer = this.$ask("files.save", payload, "saved");
        if (answer != null)
          this.$reply("saved", answer);
      }
      this.$draw();
    }
    $reply(tag, answer) {
      try {
        let value35 = tag;
        if (value35 === "servers") {
          let value36 = answer;
          if (has(value36, "ok")) {
            let value = value36.ok;
            this.servers = collect(iter(as_array(value)).filter_map((server) => {
              try {
                return [
                  discord_id(requireValue(as_str(server?.id))) ?? "",
                  requireValue(as_str(server?.name))
                ];
              } catch (error) {
                return propagate(error);
              }
            }));
          }
        } else if (value35 === "details") {
          let value37 = answer;
          if (has(value37, "ok")) {
            let value = value37.ok;
            this.$details(value);
          } else if (has(value37, "denied") || has(value37, "error")) {
            let reason = value37.error?.message ?? value37.denied?.reason;
            this.finished = !0, this.running = !1, this.status = `Yapfast couldn't read that server: ${reason}`, this.$draw();
          }
        } else if (value35 === "media")
          this.$got(answer), this.$pump();
        else if (value35 === "saved") {
          this.saving = !1;
          {
            let value38 = answer;
            if (has(value38, "ok") && (() => {
              let value = value38.ok;
              return equal(value?.saved, !0);
            })()) {
              let value = value38.ok;
              pop_front(this.ready), this.saved += 1, toast(`Saved ${as_str(value?.name) ?? "the file"}`);
            } else if (has(value38, "ok"))
              this.status = "Not saved; Save tries it again, Skip leaves it out.";
            else if (has(value38, "denied") || has(value38, "error")) {
              let reason = value38.error?.message ?? value38.denied?.reason;
              this.status = `Couldn't save: ${reason}`;
            }
          }
          this.$pump();
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $draw() {
      if (!this.shown)
        return;
      let title2 = `Download ${this.$server_name()}'s ${replace(this.$kinds_word(), "-", " ")}`, rows = [row([title(title2)])], total = Math.max(len(this.items), 1);
      if (!is_empty(this.items)) {
        let bar = progress(`${Math.min(this.next, len(this.items))} of ${len(this.items)} read`, Math.min(this.next, total), 0, total, "accent");
        bar.fill = !0, rows = append(rows, row([bar]));
      }
      if (!is_empty(this.status))
        rows = append(rows, row([muted(this.status)]));
      let buttons = [];
      if (this.running && !this.finished)
        buttons = append(buttons, secondary("cancel", "Cancel"));
      {
        let out = front(this.ready);
        if (out != null) {
          let size = div_ceil(len(out.bytes), 1024), waiting = len(this.ready) - 1, more40;
          if (equal(waiting, 0))
            more40 = "";
          else
            more40 = ` · ${waiting} more waiting`;
          rows = append(rows, card([heading(out.name), muted(`${size} KB${more40}`)])), buttons = append(buttons, ghost("skip", "Skip it")), buttons = append(buttons, enabled(primary("save", `Save ${clip(out.name, 48)}`), !this.saving));
        } else if (this.finished && this.running)
          rows = append(rows, row([
            text(`Done: ${this.saved} file${(() => {
              if (equal(this.saved, 1))
                return "";
              else
                return "s";
            })()} saved.`)
          ]));
        else if (this.running)
          rows = append(rows, row([spinner("Reading")]));
      }
      if (!is_empty(this.failed)) {
        let shown = collect(clone(iter(this.failed).take(12)));
        rows = append(rows, row([
          muted(`Couldn't read: ${shown.join(", ")}${(() => {
            if (len(this.failed) > 12)
              return ", …";
            else
              return "";
          })()}`)
        ]));
      }
      if (len(this.ready) > 1 && equal(this.saved, 0))
        rows = append(rows, row([
          muted("Yapfast saves 768 KB at most per file, one click each, so a big server comes in parts.")
        ]));
      if (!is_empty(buttons))
        rows = append(rows, end_buttons(buttons));
      dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      for (let item41 of items(this.host.absorb(ctx).replies)) {
        let tag = item41[0], answer = item41[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "pump"))
        this.$pump();
      return;
    }
    $input(_ctx, input) {
      let value42 = input;
      if (value42?.kind === "menu") {
        let { action, target } = value42;
        this.$start(target, action);
      } else if (value42?.kind === "widget" && (() => {
        let { slot, id } = value42;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value42;
        {
          let value43 = as_str(id);
          if (value43 === "save")
            this.$save();
          else if (value43 === "skip")
            pop_front(this.ready), this.$pump();
          else if (value43 === "cancel")
            this.running = !1, this.finished = !0, this.ready = clear(this.ready), this.zip = void 0, this.status = "Cancelled.", this.$draw();
        }
      } else if (value42?.kind === "widget" && (() => {
        let { slot, id } = value42;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id } = value42;
        draw_page();
      } else if (value42?.kind === "dismissed" && (() => {
        let slot = value42.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value42.slot;
        this.shown = !1;
      }
    }
  }
  var plugin = new Dumper;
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
    }
  });
})();
