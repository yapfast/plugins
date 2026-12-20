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

  // packages/strip-image-metadata/main.js
  var exports_main = {};
  __export(exports_main, {
    AFTER: () => AFTER,
    BEFORE: () => BEFORE,
    Found: () => Found2,
    Held: () => Held,
    Item: () => Item,
    MIDDLE: () => MIDDLE,
    PIECES: () => PIECES,
    Question: () => Question,
    Stats: () => Stats,
    Strip: () => Strip,
    bytes_words: () => bytes_words,
    mode_of: () => mode_of,
    mode_words: () => mode_words
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/strip-image-metadata/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.strip-image-metadata",
    name: "Strip Image Metadata",
    version: "1.0.3",
    description: "Takes the hidden data out of your pictures before they go up: where they were taken (GPS), the camera and the date, XMP, IPTC, comments and PNG text chunks, and anything hidden after the picture. JPEG, PNG, WebP and GIF are cleaned without being decoded or compressed again, so the picture stays exactly as it was. Remove everything, only the location, or be asked about each picture; everywhere or only in the servers, channels and DMs you pick.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/strip-image-metadata",
    source: "https://github.com/yapfast/plugins/tree/main/packages/strip-image-metadata",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["startup", "event:room_selected"] },
    permissions: { capabilities: ["uploads.intercept", "servers.read", "keybinds", "storage"] },
    keybinds: [
      { action: "toggle", label: "Turn removing hidden data from pictures on or off" },
      { action: "next_mode", label: "Change what is removed from pictures" }
    ],
    commands: [
      {
        name: "strip-image-metadata",
        description: "Turn removing hidden data from pictures on or off, or set what goes (default is toggle)",
        options: [
          { name: "value", type: "bool", description: "Whether to remove hidden data from pictures" },
          { name: "mode", type: "choice", choices: ["all", "ask", "location"], description: "Remove everything, ask for each picture, or remove only the location" }
        ]
      }
    ],
    menus: [
      { target: "composer", icon: "shield", label: "Turn removing hidden data from pictures on or off", action: "toggle", when: { setting: { setting: "composer_menu", is: !0 } } },
      { target: "composer", icon: "image", label: "Change what is removed from pictures", action: "next_mode", when: { setting: { setting: "composer_menu", is: !0 } } }
    ],
    settings: [
      { key: "enabled", type: "bool", label: "Remove hidden data from pictures", description: "The master switch. Off, pictures go up as they are.", default: !0 },
      {
        key: "mode",
        type: "select",
        label: "What to do",
        default: "all",
        description: "Remove all takes everything out; Only the location blanks where it was taken and leaves the rest; Ask me each time asks for each picture that has something.",
        options: [
          { value: "all", label: "Remove all" },
          { value: "ask", label: "Ask me each time" },
          { value: "location", label: "Only the location" }
        ]
      },
      {
        key: "ask_dismiss",
        type: "select",
        label: "If I close the question without answering",
        default: "all",
        options: [
          { value: "all", label: "Remove all" },
          { value: "location", label: "Only the location" },
          { value: "keep", label: "Send it as it is" },
          { value: "skip", label: "Don't send it" }
        ],
        when: { show: { setting: "mode", is: "ask" } }
      },
      { key: "keep_orientation", type: "bool", label: "Keep which way up a photo is", description: "A phone photo's rotation is stored as hidden data. Keeping it (alone, nothing else) stops a photo that was taken sideways from arriving sideways.", default: !0 },
      { key: "keep_icc", type: "bool", label: "Keep the colour profile", description: "The profile says how to show the colours. It says nothing about you, and without it some pictures look different.", default: !0 },
      { key: "trailing", type: "bool", label: "Remove what hides after the picture", description: "Some files carry more after the picture's last byte: a motion photo's video, a second picture. Off, only the metadata blocks go.", default: !0 },
      { key: "do_jpeg", type: "bool", label: "JPEG", description: "Photos from phones and cameras, where location and camera details are kept.", default: !0 },
      { key: "do_png", type: "bool", label: "PNG", description: "Screenshots and drawings: text chunks (an AI picture's prompt), time stamps and EXIF.", default: !0 },
      { key: "do_webp", type: "bool", label: "WebP", description: "EXIF and XMP.", default: !0 },
      { key: "do_gif", type: "bool", label: "GIF", description: "Comments and XMP.", default: !0 },
      {
        key: "unreadable",
        type: "select",
        label: "A picture it can't clean",
        default: "warn",
        description: "HEIC, AVIF, TIFF and camera RAW files carry hidden data this plugin can't take out, and so does a damaged file.",
        options: [
          { value: "send", label: "Send it as it is" },
          { value: "warn", label: "Send it and warn me" },
          { value: "block", label: "Don't send it" }
        ]
      },
      { key: "show_button", type: "bool", label: "Show the button beside the composer", description: "A shield: red where pictures keep their hidden data. One click turns removing it on or off.", default: !0 },
      { key: "composer_menu", type: "bool", label: "Rows in the composer's menu", description: "Right-click the composer to turn it on or off, or change what is removed.", default: !0 },
      { key: "toast", type: "bool", label: "Say what was removed", description: 'A line after each picture: "Removed location from photo.jpg".', default: !0 },
      { key: "toast_clean", type: "bool", label: "Also say when there was nothing to remove", default: !1 }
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
  var ok_or = (x, why) => x ?? error(why);
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

  class EarlyReturn {
    constructor(value) {
      this.value = value;
    }
  }
  function checkResult(x) {
    if (failed(x))
      throw new EarlyReturn(x);
    return x;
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y), saturating_add = (x, y) => Math.min(MAX, x + y), saturating_mul = (x, y) => Math.min(MAX, x * y);
  var checked_add = (a, b) => a + b > MAX ? void 0 : a + b;
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_whitespace = (x) => /^[\t\n\r\f ]$/.test(char(x));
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
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var as_bytes = bytesArray;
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
  var from_utf8_lossy = (a) => decodeUtf8(a, !0);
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
  var from_be_bytes = (a) => a.reduce((n, x) => n * 256 + x, 0), from_le_bytes = (a) => from_be_bytes([...a].reverse()), to_le_bytes = (x, n = 4) => Array.from({ length: n }, (_, i) => x >>> i * 8 & 255), to_be_bytes = (x, n) => to_le_bytes(x, n).reverse();
  var call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function uploads_read(upload, offset, length) {
    let reply = call("uploads.read", { upload, offset, length });
    if (has(reply, "ok"))
      return [base64_decode(reply.ok.data_base64), reply.ok.bytes, reply.ok.eof];
    return call_value("", reply);
  }
  function uploads_write(upload, offset, data) {
    let result = call_value("", call("uploads.write", { upload, offset, data_base64: base64_encode(data) }));
    if (failed(result))
      return result;
    return result?.written ?? error("missing upload acknowledgement");
  }
  var uploads_finish = (upload, send, name, insert) => call_value("", call("uploads.finish", { upload, send: send.toLowerCase(), name, insert }));
  var std_collections_HashMap_from = Object.fromEntries;
  var windows = (a, n) => map(range(0, a.length - n + 1), (i) => a.slice(i, i + n));
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var front_mut = first;

  // packages/strip-image-metadata/filter.js
  function guess(name, content_type) {
    let lower = name.toLowerCase(), extension = map(rsplit_once(lower, "."), (arg1) => arg1[1]) ?? "", content_type2 = content_type.toLowerCase();
    if ((() => {
      let value3 = extension;
      if (value3 === "jpg" || value3 === "jpeg" || value3 === "jpe" || value3 === "jfif" || value3 === "png" || value3 === "apng" || value3 === "webp" || value3 === "gif")
        return !0;
      else
        return !1;
    })() || (() => {
      let value4 = as_str(content_type2);
      if (value4 === "image/jpeg" || value4 === "image/jpg" || value4 === "image/png" || value4 === "image/apng" || value4 === "image/webp" || value4 === "image/gif")
        return !0;
      else
        return !1;
    })())
      return "Handled";
    if ((() => {
      let value5 = extension;
      if (value5 === "heic" || value5 === "heif" || value5 === "hif" || value5 === "avif" || value5 === "tif" || value5 === "tiff" || value5 === "jxl" || value5 === "dng" || value5 === "cr2" || value5 === "cr3" || value5 === "nef" || value5 === "arw" || value5 === "orf" || value5 === "rw2" || value5 === "raf" || value5 === "srw" || value5 === "pef")
        return !0;
      else
        return !1;
    })() || (() => {
      let value6 = as_str(content_type2);
      if (value6 === "image/heic" || value6 === "image/heif" || value6 === "image/avif" || value6 === "image/tiff" || value6 === "image/jxl" || value6 === "image/x-adobe-dng")
        return !0;
      else
        return !1;
    })())
      return "Unsupported";
    return "Other";
  }
  function be32(b) {
    return from_be_bytes([b[0], b[1], b[2], b[3]]);
  }

  class Options {
    mode = "All";
    keep_orientation = !1;
    keep_icc = !1;
    trailing = !1;
    static default_() {
      return Object.assign(new Options, {
        mode: "All",
        keep_orientation: !0,
        keep_icc: !0,
        trailing: !0
      });
    }
  }

  class Found {
    location = !1;
    camera = !1;
    thumbnail = !1;
    xmp = !1;
    iptc = !1;
    text = !1;
    other = !1;
    trailing = !1;
    $any() {
      return !equal(this, new Found);
    }
    $words() {
      let parts = [];
      if (this.location)
        parts = append(parts, "location");
      if (this.camera)
        parts = append(parts, "camera and date");
      if (this.thumbnail)
        parts = append(parts, "a thumbnail");
      if (this.xmp)
        parts = append(parts, "XMP");
      if (this.iptc)
        parts = append(parts, "IPTC");
      if (this.text)
        parts = append(parts, "text");
      if (this.trailing)
        parts = append(parts, "data after the picture");
      if (this.other)
        parts = append(parts, "other hidden data");
      {
        let value7 = len(parts);
        if (value7 === 0)
          return "";
        else if (value7 === 1)
          return parts[0];
        else {
          let n = value7;
          return `${parts.slice(0, n - 1).join(", ")} and ${parts[n - 1]}`;
        }
      }
    }
  }

  class Kind {
    static sniff(head) {
      if (starts_with(head, [255, 216, 255]))
        return "Jpeg";
      else if (starts_with(head, [
        137,
        80,
        78,
        71,
        13,
        10,
        26,
        10
      ]))
        return "Png";
      else if (len(head) >= 12 && equal(head.slice(0, 4), bytesArray("RIFF")) && equal(head.slice(8, 12), bytesArray("WEBP")))
        return "Webp";
      else if (starts_with(head, bytesArray("GIF87a")) || starts_with(head, bytesArray("GIF89a")))
        return "Gif";
      else
        return;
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

  // kit/text.js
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function heading(text4) {
    return cell("heading", text4);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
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

  // packages/strip-image-metadata/xmp.js
  function is_name(byte) {
    return is_ascii_alphanumeric(byte) || (() => {
      let value1 = byte;
      if (value1 === 95 || value1 === 58 || value1 === 46 || value1 === 45)
        return !0;
      else
        return !1;
    })();
  }
  function is_location(name) {
    let local = rsplit(name, ":").next() ?? name;
    return starts_with(local, "GPS") || starts_with(local, "Gps") || (() => {
      let value2 = local;
      if (value2 === "City" || value2 === "State" || value2 === "Country" || value2 === "CountryCode" || value2 === "Location" || value2 === "Sublocation" || value2 === "SubLocation" || value2 === "ProvinceState" || value2 === "CountryName" || value2 === "LocationShown" || value2 === "LocationCreated")
        return !0;
      else
        return !1;
    })();
  }
  function blankPart(bytes, start, end, edit) {
    let part = bytes.slice(start, end);
    if (!edit(part))
      return !1;
    for (let i = 0;i < part.length; i++)
      bytes[start + i] = part[i];
    return !0;
  }
  function blank(xmp, matches) {
    let any = !1, at = 0;
    while (at < len(xmp))
      if (xmp[at] === 60) {
        let start = at + 1;
        if (is_some_and(get(xmp, start), (b) => equal(b, 47) || equal(b, 63) || equal(b, 33))) {
          at += 1;
          continue;
        }
        let end = start;
        while (end < len(xmp) && is_name(xmp[end]))
          end += 1;
        let name = from_utf8_lossy(xmp.slice(start, end));
        if (!is_empty(name) && matches(name)) {
          let close = `</${name}>`, tag_end = map(iter(xmp.slice(end, void 0)).position((b) => equal(b, 62)), (p) => end + p), stop4;
          {
            let value5 = tag_end;
            if (value5 != null && (() => {
              let gt = value5;
              return gt > 0 && equal(xmp[gt - 1], 47);
            })())
              stop4 = value5 + 1;
            else if (value5 != null) {
              let gt = value5;
              stop4 = map(find2(xmp.slice(gt, void 0), as_bytes(close)), (p) => gt + p + len(close)) ?? gt + 1;
            } else if (value5 == null)
              stop4 = void 0;
          }
          {
            let stop7 = stop4;
            if (stop7 != null) {
              xmp.fill(32, at, stop7), any = !0, at = stop7;
              continue;
            }
          }
        }
        let value8 = map(iter(xmp.slice(end, void 0)).position((b) => equal(b, 62)), (p) => end + p);
        if (value8 == null)
          break;
        let gt = value8, cursor = end;
        while (cursor < gt) {
          if (!is_ascii_whitespace(xmp[cursor])) {
            cursor += 1;
            continue;
          }
          let name_start = cursor + 1, name_end = name_start;
          while (name_end < gt && is_name(xmp[name_end]))
            name_end += 1;
          if (equal(name_end, name_start) || !equal(get(xmp, name_end), 61)) {
            cursor += 1;
            continue;
          }
          let value9 = filter(get(xmp, name_end + 1), (q) => equal(q, 34) || equal(q, 39));
          if (value9 == null) {
            cursor = name_end;
            continue;
          }
          let quote10 = value9, value11 = map(iter(xmp.slice(name_end + 2, void 0)).position((b) => equal(b, quote10)), (p) => name_end + 2 + p);
          if (value11 == null)
            break;
          let value_end12 = value11, attribute = from_utf8_lossy(xmp.slice(name_start, name_end));
          if (matches(attribute))
            xmp.fill(32, name_start, value_end12 + 1), any = !0;
          cursor = value_end12 + 1;
        }
        at = gt + 1;
      } else
        at += 1;
    return any;
  }
  function find2(haystack, needle) {
    if (is_empty(needle) || len(haystack) < len(needle))
      return;
    return windows(haystack, len(needle)).position((window) => equal(window, needle));
  }
  function has_location(xmp) {
    let copy = clone(xmp);
    return blank(copy, is_location);
  }
  function blank_iptc_places(block) {
    let any = !1, at = 0;
    while (at + 12 <= len(block) && equal(block.slice(at, at + 4), bytesArray("8BIM"))) {
      let id = from_be_bytes([block[at + 4], block[at + 5]]), name_len = integer(block[at + 6]), cursor = at + 7 + name_len;
      if (equal((1 + name_len) % 2, 1))
        cursor += 1;
      if (cursor + 4 > len(block))
        break;
      let size = integer(from_be_bytes([block[cursor], block[cursor + 1], block[cursor + 2], block[cursor + 3]])), data = cursor + 4, value13 = filter(checked_add(data, size), (end) => end <= len(block));
      if (value13 == null)
        break;
      let end = value13;
      if (equal(id, 1028))
        any |= blankPart(block, data, end, blank_iptc_datasets);
      at = end + size % 2;
    }
    return any;
  }
  function blank_iptc_datasets(iptc) {
    let any = !1, at = 0;
    while (at + 5 <= len(iptc) && equal(iptc[at], 28)) {
      let record = iptc[at + 1], dataset = iptc[at + 2], size = from_be_bytes([iptc[at + 3], iptc[at + 4]]);
      if (!equal(size & 32768, 0))
        break;
      let end = at + 5 + integer(size);
      if (end > len(iptc))
        break;
      if (equal(record, 2) && (() => {
        let value14 = dataset;
        if (value14 === 26 || value14 === 27 || value14 === 90 || value14 === 92 || value14 === 95 || value14 === 100 || value14 === 101)
          return !0;
        else
          return !1;
      })() && iter(iptc.slice(at + 5, end)).any((byte) => !equal(byte, 32)))
        iptc.fill(32, at + 5, end), any = !0;
      at = end;
    }
    return any;
  }

  // packages/strip-image-metadata/gif.js
  var READ_MOST = 1048576;
  function payload(blocks1) {
    let out = [], at = 0;
    while (at < len(blocks1)) {
      let size = integer(blocks1[at]);
      if (equal(size, 0))
        break;
      let end = Math.min(at + 1 + size, len(blocks1));
      extend_from_slice(out, blocks1.slice(at + 1, end)), at = end;
    }
    return out;
  }
  class Gif {
    options = new Options;
    state = "Header";
    head = [];
    chunk = [];
    found = new Found;
    trailing = 0;
    overflow = !1;
    static new_(options) {
      return Object.assign(new Gif, {
        options,
        state: "Header",
        head: [],
        chunk: [],
        found: new Found,
        trailing: 0,
        overflow: !1
      });
    }
    $all() {
      return equal(this.options.mode, "All");
    }
    $app(out) {
      let ext = take(this.chunk, (next) => this.chunk = next), id = get(ext, range(3, 14)) ?? "", plays = equal(id, bytesArray("NETSCAPE2.0")) || equal(id, bytesArray("ANIMEXTS1.0")), is_xmp = equal(id, bytesArray("XMP DataXMP"));
      if (plays)
        extend_from_slice(out, ext);
      else if (this.$all())
        if (is_xmp)
          this.found.xmp = !0;
        else
          this.found.other = !0;
      else if (is_xmp && this.overflow)
        this.found.location = !0;
      else if (is_xmp && has_location(payload(ext.slice(14, void 0))))
        this.found.location = !0;
      else
        extend_from_slice(out, ext);
      this.overflow = !1;
    }
    $feed(input, out) {
      let at = 0;
      while (at < len(input)) {
        let value3 = this.state;
        if (value3 === "Header" || value3 === "Screen") {
          let want4;
          if (equal(this.state, "Header"))
            want4 = 6;
          else
            want4 = 7;
          let take = Math.min(want4 - len(this.head), len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take)), at += take, equal(len(this.head), want4)) {
            if (equal(this.state, "Header")) {
              if (!equal(this.head.slice(0, 3), bytesArray("GIF")))
                return error("not a GIF");
              this.state = "Screen";
            } else {
              let packed = this.head[4];
              this.state = (() => {
                if (!equal(packed & 128, 0))
                  return { variant: "GlobalTable", data: 3 << (packed & 7) + 1 };
                else
                  return "Block";
              })();
            }
            extend_from_slice(out, this.head), this.head = clear(this.head);
          }
        } else if (value3?.variant === "GlobalTable" || value3?.variant === "LocalTable") {
          let left = value3.data;
          {
            let take = Math.min(left, len(input) - at);
            extend_from_slice(out, input.slice(at, at + take)), at += take;
            let local = (() => {
              if (this.state?.variant === "LocalTable")
                return !0;
              else
                return !1;
            })();
            this.state = (() => {
              let value6 = [left - take, local];
              if (value6[0] === 0 && value6[1] === !0)
                return "Lzw";
              else if (value6[0] === 0 && value6[1] === !1)
                return "Block";
              else if (value6[1] === !0)
                return { variant: "LocalTable", data: value6[0] };
              else if (value6[1] === !1)
                return { variant: "GlobalTable", data: value6[0] };
            })();
          }
        } else if (value3 === "Block") {
          let byte = input[at];
          at += 1;
          {
            let value7 = byte;
            if (value7 === 33)
              this.state = "Label";
            else if (value7 === 44)
              out = append(out, byte), this.head = clear(this.head), this.state = "ImageDescriptor";
            else if (value7 === 59)
              out = append(out, byte), this.state = "After";
            else
              return error("a GIF block has an unknown kind");
          }
        } else if (value3 === "Label") {
          let label = input[at];
          at += 1;
          {
            let value8 = label;
            if (value8 === 254 && (() => this.$all())())
              this.found.text = !0, this.state = { variant: "Sub", ...{ drop: !0, left: 0 } };
            else if (value8 === 255)
              this.chunk = clear(this.chunk), extend_from_slice(this.chunk, [33, label]), this.head = clear(this.head), this.state = "App";
            else
              extend_from_slice(out, [33, label]), this.state = { variant: "Sub", ...{ drop: !1, left: 0 } };
          }
        } else if (value3 === "ImageDescriptor") {
          let take = Math.min(9 - len(this.head), len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take)), extend_from_slice(out, input.slice(at, at + take)), at += take, equal(len(this.head), 9)) {
            let packed = this.head[8];
            this.head = clear(this.head), this.state = (() => {
              if (!equal(packed & 128, 0))
                return { variant: "LocalTable", data: 3 << (packed & 7) + 1 };
              else
                return "Lzw";
            })();
          }
        } else if (value3 === "Lzw")
          out = append(out, input[at]), at += 1, this.state = { variant: "Sub", ...{ drop: !1, left: 0 } };
        else if (value3?.variant === "Sub") {
          let { drop, left } = value3;
          if (equal(left, 0)) {
            let size = integer(input[at]);
            if (at += 1, !drop)
              out = append(out, integer(size));
            this.state = (() => {
              if (equal(size, 0))
                return "Block";
              else
                return { variant: "Sub", ...{ drop, left: size } };
            })();
          } else {
            let take = Math.min(left, len(input) - at);
            if (!drop)
              extend_from_slice(out, input.slice(at, at + take));
            at += take, this.state = { variant: "Sub", ...{ drop, left: left - take } };
          }
        } else if (value3 === "App") {
          let byte = input[at];
          if (at += 1, len(this.chunk) < READ_MOST)
            this.chunk = append(this.chunk, byte);
          else
            this.overflow = !0;
          if (Gif.ends(this.head, byte)) {
            if (this.head = clear(this.head), !this.overflow)
              this.$app(out);
            else if (this.$all())
              this.found.other = !0;
            else
              return error("an extension of the GIF is too large to read");
            this.chunk = clear(this.chunk), this.overflow = !1, this.state = "Block";
          }
        } else if (value3 === "After") {
          let rest = input.slice(at, void 0);
          if (this.trailing += len(rest), !(this.$all() && this.options.trailing))
            extend_from_slice(out, rest);
          at = len(input);
        }
      }
      return;
    }
    $finish(_out) {
      if (!equal(this.state, "After"))
        return error("the GIF stops before its end");
      if (this.$all() && this.options.trailing && this.trailing > 16)
        this.found.trailing = !0;
      return;
    }
    $found() {
      return this.found;
    }
    static ends(walk, byte) {
      if (is_empty(walk))
        extend_from_slice(walk, [0, 1]);
      if (equal(walk[1], 1)) {
        if (equal(byte, 0))
          return !0;
        walk[0] = byte, walk[1] = 0;
      } else if (walk[0] -= 1, equal(walk[0], 0))
        walk[1] = 1;
      return !1;
    }
  }

  // packages/strip-image-metadata/exif.js
  function open(bytes) {
    let big1;
    {
      let value2 = get(bytes, range(0, 2));
      if (value2 != null && equal(value2, bytesArray("MM")))
        big1 = !0;
      else if (value2 != null && equal(value2, bytesArray("II")))
        big1 = !1;
      else
        return error("EXIF has no byte order");
    }
    let tiff = Object.assign(new Tiff, { bytes, big: big1 });
    if (!equal(tiff.$u16(2), 42))
      return error("EXIF has no TIFF header");
    return tiff;
  }
  function type_size(kind) {
    let value3 = kind;
    if (value3 === 1 || value3 === 2 || value3 === 6 || value3 === 7)
      return 1;
    else if (value3 === 3 || value3 === 8)
      return 2;
    else if (value3 === 4 || value3 === 9 || value3 === 11 || value3 === 13)
      return 4;
    else if (value3 === 5 || value3 === 10 || value3 === 12 || value3 === 16 || value3 === 17 || value3 === 18)
      return 8;
    else
      return 1;
  }
  function ifd0(tiff) {
    try {
      let at = integer(requireValue(ok_or(tiff.$u32(4), "EXIF has no first IFD"))), count = integer(requireValue(ok_or(tiff.$u16(at), "EXIF's first IFD is cut short")));
      if (requireValue(ok_or(checked_add(at, 2 + count * 12 + 4), "EXIF's first IFD is too long")) > len(tiff.bytes))
        return error("EXIF's first IFD is cut short");
      return [at, count];
    } catch (error) {
      return propagate(error);
    }
  }
  function unreadable() {
    return Object.assign(new Report, { camera: !0 });
  }
  function inspect(bytes) {
    try {
      let tiff = requireValue(open(bytes)), value4 = requireValue(ifd0(tiff)), at = value4[0], count = value4[1], report = new Report, others = 0;
      for (let item5 of items(range(0, count))) {
        let index = item5, entry = at + 2 + index * 12;
        {
          let value6 = tiff.$u16(entry);
          if (value6 != null && value6 === 34853)
            report.gps = !0;
          else if (value6 != null && value6 === 274) {
            if (equal(tiff.$u16(entry + 2), 3) && equal(tiff.$u32(entry + 4), 1))
              report.orientation = tiff.$u16(entry + 8);
          } else
            others += 1;
        }
      }
      return report.camera = others > 0, report.thumbnail = is_some_and(tiff.$u32(at + 2 + count * 12), (next) => !equal(next, 0)), report;
    } catch (error) {
      return propagate(error);
    }
  }
  function remove_gps(bytes) {
    try {
      let value10 = (() => {
        let tiff = requireValue(open(bytes)), value7 = requireValue(ifd0(tiff)), at = value7[0], count = value7[1], found = void 0;
        for (let item8 of items(range(0, count))) {
          let index = item8, entry = at + 2 + index * 12;
          if (equal(tiff.$u16(entry), 34853)) {
            found = [
              entry,
              integer(requireValue(ok_or(tiff.$u32(entry + 8), "EXIF's GPS pointer is cut short")))
            ];
            break;
          }
        }
        let value9 = found;
        if (value9 == null)
          return !1;
        let entry_at = value9[0], gps_at = value9[1];
        return [at, count, gps_at, entry_at, tiff.big];
      })();
      if (value10 === !1)
        return !1;
      let at = value10[0], count = value10[1], gps_at = value10[2], entry_at = value10[3], big = value10[4], zero = [];
      {
        let tiff = Object.assign(new Tiff, { bytes, big });
        {
          let entries = tiff.$u16(gps_at);
          if (entries != null) {
            let entries12 = integer(entries), end = Math.min(saturating_add(gps_at, 2 + entries12 * 12 + 4), len(bytes));
            for (let item13 of items(range(0, entries12))) {
              let index = item13, entry = gps_at + 2 + index * 12, value14 = [tiff.$u16(entry + 2), tiff.$u32(entry + 4)];
              if (!(value14[0] != null && value14[1] != null))
                break;
              let kind = value14[0], items = value14[1], size = saturating_mul(type_size(kind), integer(items));
              {
                let value15, offset;
                if (size > 4 && (value15 = tiff.$u32(entry + 8), value15 != null) && (offset = value15, !0)) {
                  let offset16 = integer(offset);
                  {
                    let value17, stop;
                    if ((value17 = filter(checked_add(offset16, size), (stop) => stop <= len(bytes)), value17 != null) && (stop = value17, !0))
                      zero = append(zero, [offset16, stop]);
                  }
                }
              }
            }
            zero = append(zero, [gps_at, end]);
          }
        }
      }
      for (let item18 of items(zero)) {
        let from = item18[0], to = item18[1];
        bytes.fill(0, from, to);
      }
      let ifd_end = at + 2 + count * 12 + 4;
      bytes.copyWithin(entry_at, entry_at + 12, ifd_end), bytes.fill(0, ifd_end - 12, ifd_end);
      let new_count = integer(count - 1), raw19;
      if (big)
        raw19 = to_be_bytes(new_count, 2);
      else
        raw19 = to_le_bytes(new_count, 2);
      return bytes[at] = raw19[0], bytes[at + 1] = raw19[1], !0;
    } catch (error) {
      return propagate(error);
    }
  }
  function rotation_only(orientation) {
    let out = [];
    return extend_from_slice(out, bytesArray("MM\x00*\x00\x00\x00\b\x00\x01")), extend_from_slice(out, to_be_bytes(274, 2)), extend_from_slice(out, to_be_bytes(3, 2)), extend_from_slice(out, to_be_bytes(1)), extend_from_slice(out, to_be_bytes(orientation, 2)), extend_from_slice(out, [0, 0, 0, 0, 0, 0]), out;
  }

  class Report {
    gps = !1;
    camera = !1;
    thumbnail = !1;
    orientation = void 0;
  }

  class Tiff {
    bytes = [];
    big = !1;
    $u16(at) {
      try {
        let b = requireValue(get(this.bytes, range(at, requireValue(checked_add(at, 2)))));
        return (() => {
          if (this.big)
            return from_be_bytes([b[0], b[1]]);
          else
            return from_le_bytes([b[0], b[1]]);
        })();
      } catch (error) {
        return propagate(error);
      }
    }
    $u32(at) {
      try {
        let b = requireValue(get(this.bytes, range(at, requireValue(checked_add(at, 4))))), array = [b[0], b[1], b[2], b[3]];
        return (() => {
          if (this.big)
            return from_be_bytes(array);
          else
            return from_le_bytes(array);
        })();
      } catch (error) {
        return propagate(error);
      }
    }
  }

  // packages/strip-image-metadata/jpeg.js
  var EXIF = bytesArray("Exif\x00\x00"), XMP = bytesArray("http://ns.adobe.com/xap/1.0/\x00"), XMP_EXTENSION = bytesArray("http://ns.adobe.com/xmp/extension/\x00"), ICC = bytesArray("ICC_PROFILE\x00"), PHOTOSHOP = bytesArray("Photoshop 3.0\x00"), TRAILING_WORTH = 16;
  class Jpeg {
    options = new Options;
    state = "Start";
    head = [];
    body = [];
    code = 0;
    need = 0;
    found = new Found;
    trailing = 0;
    trailing_loud = !1;
    static new_(options) {
      return Object.assign(new Jpeg, {
        options,
        state: "Start",
        head: [],
        body: [],
        code: 0,
        need: 0,
        found: new Found,
        trailing: 0,
        trailing_loud: !1
      });
    }
    $all() {
      return equal(this.options.mode, "All");
    }
    $put(out, body) {
      out = append(out, 255), out = append(out, this.code), extend_from_slice(out, to_be_bytes(len(body) + 2, 2)), extend_from_slice(out, body);
    }
    $segment(out) {
      let body = take(this.body, (next) => this.body = next), code = this.code, all = this.$all();
      {
        let value2 = code;
        if (value2 === 224 && (() => starts_with(body, bytesArray("JFIF\x00")))())
          this.$put(out, body);
        else if (value2 === 224 && (() => all)())
          if (starts_with(body, bytesArray("JFXX\x00")))
            this.found.thumbnail = !0;
          else
            this.found.other = !0;
        else if (value2 === 225 && (() => starts_with(body, EXIF))())
          this.$exif(out, body);
        else if (value2 === 225 && (() => starts_with(body, XMP) || starts_with(body, XMP_EXTENSION))())
          if (all)
            this.found.xmp = !0;
          else {
            let body3 = body, skip4;
            if (starts_with(body3, XMP))
              skip4 = len(XMP);
            else
              skip4 = len(XMP_EXTENSION);
            if (blankPart(body3, skip4, void 0, (part) => blank(part, is_location)))
              this.found.location = !0;
            this.$put(out, body3);
          }
        else if (value2 === 226 && (() => starts_with(body, ICC))())
          if (this.options.keep_icc || !all)
            this.$put(out, body);
          else
            this.found.other = !0;
        else if (value2 === 237 && (() => starts_with(body, PHOTOSHOP))())
          if (all)
            this.found.iptc = !0;
          else {
            let body5 = body;
            if (blankPart(body5, len(PHOTOSHOP), void 0, blank_iptc_places))
              this.found.location = !0;
            this.$put(out, body5);
          }
        else if (value2 === 238 && (() => starts_with(body, bytesArray("Adobe")))())
          this.$put(out, body);
        else if (value2 === 254 && (() => all)())
          this.found.text = !0;
        else if (value2 >= 225 && value2 <= 239 && (() => all)())
          this.found.other = !0;
        else
          this.$put(out, body);
      }
    }
    $exif(out, body) {
      let tiff = body.slice(len(EXIF), void 0);
      if (this.$all()) {
        let report = otherwise(inspect(tiff), (arg6) => unreadable());
        this.found.location ||= report.gps, this.found.camera ||= report.camera, this.found.thumbnail ||= report.thumbnail;
        {
          let value7, turn;
          if ((value7 = filter(report.orientation, (turn) => this.options.keep_orientation && contains(range(2, 9), turn)), value7 != null) && (turn = value7, !0)) {
            let kept = clone(EXIF);
            extend_from_slice(kept, rotation_only(turn)), this.$put(out, kept);
          }
        }
        return;
      }
      {
        let tiff = body.slice(len(EXIF)), value8 = remove_gps(tiff);
        if (!failed(value8)) {
          let had = value8;
          if (had)
            for (let i = 0;i < tiff.length; ++i)
              body[len(EXIF) + i] = tiff[i];
          this.found.location ||= had, this.$put(out, body);
        } else if (failed(value8))
          this.found.location = !0, this.found.camera = !0;
      }
    }
    $feed(input, out) {
      let at = 0;
      while (at < len(input)) {
        let value9 = this.state;
        if (value9 === "Start") {
          if (this.head = append(this.head, input[at]), at += 1, equal(len(this.head), 2)) {
            if (!equal(this.head, [255, 216]))
              return error("not a JPEG");
            extend_from_slice(out, this.head), this.head = clear(this.head), this.state = "Marker";
          }
        } else if (value9 === "Marker") {
          if (!equal(input[at], 255))
            return error("a JPEG segment doesn't start with 0xFF");
          at += 1, this.state = "Code";
        } else if (value9 === "Code") {
          let code = input[at];
          at += 1;
          {
            let value10 = code;
            if (value10 === 255)
              ;
            else if (value10 === 0)
              return error("a JPEG marker has code 0");
            else if (value10 === 1 || value10 >= 208 && value10 <= 216)
              extend_from_slice(out, [255, code]), this.state = "Marker";
            else if (value10 === 217)
              extend_from_slice(out, [255, 217]), this.state = "After";
            else
              this.code = code, this.head = clear(this.head), this.state = "Length";
          }
        } else if (value9 === "Length") {
          if (this.head = append(this.head, input[at]), at += 1, equal(len(this.head), 2)) {
            let length = integer(from_be_bytes([this.head[0], this.head[1]]));
            if (length < 2)
              return error("a JPEG segment is shorter than its length");
            if (this.head = clear(this.head), this.need = length - 2, this.body = clear(this.body), this.state = "Body", equal(this.need, 0))
              this.$finish_segment(out);
          }
        } else if (value9 === "Body") {
          let take = Math.min(this.need, len(input) - at);
          if (extend_from_slice(this.body, input.slice(at, at + take)), at += take, this.need -= take, equal(this.need, 0))
            this.$finish_segment(out);
        } else if (value9 === "Scan") {
          let value11 = iter(input.slice(at, void 0)).position((byte) => equal(byte, 255));
          if (value11 != null) {
            let run = value11;
            extend_from_slice(out, input.slice(at, at + run)), at += run + 1, this.state = "ScanFf";
          } else if (value11 == null)
            extend_from_slice(out, input.slice(at, void 0)), at = len(input);
        } else if (value9 === "ScanFf") {
          let next = input[at];
          {
            let value12 = next;
            if (value12 === 0 || value12 >= 208 && value12 <= 215)
              extend_from_slice(out, [255, next]), at += 1, this.state = "Scan";
            else if (value12 === 255)
              out = append(out, 255), at += 1;
            else
              this.state = "Code";
          }
        } else if (value9 === "After") {
          let rest = input.slice(at, void 0);
          if (this.trailing += len(rest), this.trailing_loud ||= iter(rest).any((byte) => !equal(byte, 0) && !is_ascii_whitespace(byte)), !(this.$all() && this.options.trailing))
            extend_from_slice(out, rest);
          at = len(input);
        }
      }
      return;
    }
    $finish(_out) {
      if (this.$all() && this.options.trailing && this.trailing > TRAILING_WORTH && this.trailing_loud)
        this.found.trailing = !0;
      {
        let value13 = this.state;
        if (value13 === "Marker" || value13 === "Scan" || value13 === "ScanFf" || value13 === "After")
          return;
        else
          return error("the JPEG stops in the middle of a segment");
      }
    }
    $found() {
      return this.found;
    }
    $finish_segment(out) {
      this.$segment(out), this.state = (() => {
        if (equal(this.code, 218))
          return "Scan";
        else
          return "Marker";
      })();
    }
  }

  // packages/strip-image-metadata/png.js
  var SIGNATURE = [
    137,
    80,
    78,
    71,
    13,
    10,
    26,
    10
  ], READ_MOST2 = 1048576, XMP_KEYWORD = bytesArray("XML:com.adobe.xmp"), PICTURE = [
    bytesArray("tRNS"),
    bytesArray("cHRM"),
    bytesArray("gAMA"),
    bytesArray("sRGB"),
    bytesArray("cICP"),
    bytesArray("mDCV"),
    bytesArray("cLLI"),
    bytesArray("sBIT"),
    bytesArray("bKGD"),
    bytesArray("hIST"),
    bytesArray("pHYs"),
    bytesArray("sPLT"),
    bytesArray("acTL"),
    bytesArray("fcTL")
  ];
  function crc_table() {
    let table = Array.from({ length: 256 }, () => 0), n = 0;
    while (n < 256) {
      let c = integer(n), k = 0;
      while (k < 8)
        c = (() => {
          if (!equal(c & 1, 0))
            return 3988292384 ^ c >>> 1;
          else
            return c >>> 1;
        })(), k += 1;
      table[n] = c, n += 1;
    }
    return table;
  }
  var CRC = crc_table();
  function crc32(parts) {
    let c = 4294967295;
    for (let item1 of items(parts)) {
      let part = item1;
      for (let item2 of items(part))
        c = CRC[integer((c ^ integer(item2)) & 255)] ^ c >>> 8;
    }
    return c ^ 4294967295;
  }
  function text_start(data, key_end) {
    try {
      let at = key_end + 3;
      for (let item3 of items(range(0, 2)))
        at += requireValue(iter(requireValue(get(data, range(at, void 0)))).position((byte) => equal(byte, 0))) + 1;
      return at <= len(data) ? at : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  class Png {
    options = new Options;
    state = "Signature";
    head = [];
    kind = [];
    length = 0;
    chunk = [];
    found = new Found;
    iend = !1;
    trailing = 0;
    static new_(options) {
      return Object.assign(new Png, {
        options,
        state: "Signature",
        head: [],
        kind: Array.from({ length: 4 }, () => 0),
        length: 0,
        chunk: [],
        found: new Found,
        iend: !1,
        trailing: 0
      });
    }
    $plan() {
      let kind = this.kind, critical = equal(kind[0] & 32, 0), all = equal(this.options.mode, "All");
      if (critical || equal(kind, bytesArray("fdAT")) || iter(PICTURE).any((known) => equal(known, kind)))
        return "Pass";
      if (equal(kind, bytesArray("iCCP")))
        return (() => {
          if (this.options.keep_icc || !all)
            return "Pass";
          else
            return { variant: "Skip", data: (f) => f.other = !0 };
        })();
      let readable = this.length <= READ_MOST2;
      {
        let value4 = kind;
        if ((equal(value4, bytesArray("eXIf")) || equal(value4, bytesArray("iTXt")) || equal(value4, bytesArray("tEXt")) || equal(value4, bytesArray("zTXt"))) && (() => readable)())
          return "Buffer";
        else if (equal(value4, bytesArray("eXIf")) && (() => all)())
          return { variant: "Skip", data: (f) => f.camera = !0 };
        else if (equal(value4, bytesArray("eXIf")))
          return { variant: "Skip", data: (f) => f.location = !0 };
        else if ((equal(value4, bytesArray("iTXt")) || equal(value4, bytesArray("tEXt")) || equal(value4, bytesArray("zTXt"))) && (() => all)())
          return { variant: "Skip", data: (f) => f.text = !0 };
        else if (equal(value4, bytesArray("iTXt")) || equal(value4, bytesArray("tEXt")) || equal(value4, bytesArray("zTXt")))
          return { variant: "Skip", data: (f) => f.location = !0 };
        else if (equal(value4, bytesArray("tIME")) && (() => all)())
          return { variant: "Skip", data: (f) => f.camera = !0 };
        else if ((() => all)())
          return { variant: "Skip", data: (f) => f.other = !0 };
        else
          return "Pass";
      }
    }
    $buffered(out) {
      let all = equal(this.options.mode, "All"), size = len(this.chunk) - 4, kind = this.kind, data = clone(this.chunk.slice(0, size)), emit = (out5, kind6, data7) => {
        extend_from_slice(out5, to_be_bytes(integer(len(data7)))), extend_from_slice(out5, kind6), extend_from_slice(out5, data7), extend_from_slice(out5, to_be_bytes(crc32([kind6, data7])));
      };
      {
        let value8 = kind;
        if (equal(value8, bytesArray("eXIf")))
          if (all) {
            let report = otherwise(inspect(data), (arg9) => unreadable());
            this.found.location ||= report.gps, this.found.camera ||= report.camera, this.found.thumbnail ||= report.thumbnail;
            {
              let value10, turn;
              if ((value10 = filter(report.orientation, (turn) => this.options.keep_orientation && contains(range(2, 9), turn)), value10 != null) && (turn = value10, !0))
                emit(out, kind, rotation_only(turn));
            }
          } else {
            let value11 = remove_gps(data);
            if (!failed(value11)) {
              let had = value11;
              this.found.location ||= had, emit(out, kind, data);
            } else if (failed(value11))
              this.found.location = !0, this.found.camera = !0;
          }
        else if (equal(value8, bytesArray("iTXt"))) {
          let key_end = iter(data).position((byte) => equal(byte, 0)) ?? len(data), is_xmp = equal(data.slice(0, key_end), XMP_KEYWORD);
          if (all)
            if (is_xmp)
              this.found.xmp = !0;
            else
              this.found.text = !0;
          else if (is_xmp) {
            let compressed = is_some_and(get(data, key_end + 1), (flag) => !equal(flag, 0)), text_at = text_start(data, key_end);
            {
              let value12 = [compressed, text_at];
              if (value12[0] === !1 && value12[1] != null) {
                let at = value12[1];
                if (blankPart(data, at, void 0, (part) => blank(part, is_location)))
                  this.found.location = !0;
                emit(out, kind, data);
              } else
                this.found.location = !0;
            }
          } else
            extend_from_slice(out, to_be_bytes(integer(size))), extend_from_slice(out, kind), extend_from_slice(out, this.chunk);
        } else {
          let key_end = iter(data).position((byte) => equal(byte, 0)) ?? len(data);
          if (all)
            this.found.text = !0;
          else if (starts_with(data.slice(0, key_end), bytesArray("Raw profile type")))
            this.found.location = !0;
          else
            extend_from_slice(out, to_be_bytes(integer(size))), extend_from_slice(out, kind), extend_from_slice(out, this.chunk);
        }
      }
    }
    $feed(input, out) {
      let at = 0;
      while (at < len(input)) {
        let value13 = this.state;
        if (value13 === "Signature") {
          let want = 8 - len(this.head), take = Math.min(want, len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take)), at += take, equal(len(this.head), 8)) {
            if (!equal(this.head, SIGNATURE))
              return error("not a PNG");
            extend_from_slice(out, this.head), this.head = clear(this.head), this.state = "Header";
          }
        } else if (value13 === "Header") {
          let want = 8 - len(this.head), take2 = Math.min(want, len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take2)), at += take2, equal(len(this.head), 8)) {
            if (this.length = be32(this.head.slice(0, 4)), this.length > 2147483647)
              return error("a PNG chunk is longer than a PNG may be");
            this.kind = [this.head[4], this.head[5], this.head[6], this.head[7]];
            let header = take(this.head, (next) => this.head = next), left = integer(this.length) + 4;
            {
              let value14 = this.$plan();
              if (value14 === "Pass")
                extend_from_slice(out, header), this.iend = equal(this.kind, bytesArray("IEND")), this.state = { variant: "Pass", data: left };
              else if (value14?.variant === "Skip") {
                let mark = value14.data;
                mark(this.found), this.state = { variant: "Skip", data: left };
              } else if (value14 === "Buffer")
                this.chunk = clear(this.chunk), this.state = "Buffer";
            }
          }
        } else if (value13?.variant === "Pass") {
          let left = value13.data;
          {
            let take = integer(Math.min(left, integer(len(input) - at)));
            extend_from_slice(out, input.slice(at, at + take)), at += take;
            let left15 = left - integer(take);
            this.state = (() => {
              if (left15 > 0)
                return { variant: "Pass", data: left15 };
              else if (this.iend)
                return "After";
              else
                return "Header";
            })();
          }
        } else if (value13?.variant === "Skip") {
          let left = value13.data;
          {
            let take = integer(Math.min(left, integer(len(input) - at)));
            at += take;
            let left16 = left - integer(take);
            this.state = (() => {
              if (left16 > 0)
                return { variant: "Skip", data: left16 };
              else
                return "Header";
            })();
          }
        } else if (value13 === "Buffer") {
          let want = integer(this.length) + 4 - len(this.chunk), take = Math.min(want, len(input) - at);
          if (extend_from_slice(this.chunk, input.slice(at, at + take)), at += take, equal(len(this.chunk), integer(this.length) + 4))
            this.$buffered(out), this.chunk = clear(this.chunk), this.state = "Header";
        } else if (value13 === "After") {
          let rest = input.slice(at, void 0);
          if (this.trailing += len(rest), !(equal(this.options.mode, "All") && this.options.trailing))
            extend_from_slice(out, rest);
          at = len(input);
        }
      }
      return;
    }
    $finish(_out) {
      if (!equal(this.state, "After"))
        return error("the PNG stops before its IEND");
      if (equal(this.options.mode, "All") && this.options.trailing && this.trailing > 16)
        this.found.trailing = !0;
      return;
    }
    $found() {
      return this.found;
    }
  }

  // packages/strip-image-metadata/webp.js
  var EXIF_PREFIX = bytesArray("Exif\x00\x00"), READ_MOST3 = 1048576;
  function padded(size) {
    return integer(size) + (integer(size) & 1);
  }
  class Plan {
    removed = 0;
    rotation = void 0;
    rotation_chunk = 0;
  }

  class Scan {
    options = new Options;
    total = 0;
    at = 0;
    riff_end = 0;
    plan = new Plan;
    started = !1;
    done = !1;
    seen = 0;
    static new_(options, total) {
      return Object.assign(new Scan, {
        options,
        total,
        at: 12,
        riff_end: 0,
        plan: new Plan,
        started: !1,
        done: !1,
        seen: 0
      });
    }
    static drops(options, fourcc) {
      if (!equal(options.mode, "All"))
        return !1;
      {
        let value1 = fourcc;
        if (equal(value1, bytesArray("VP8 ")) || equal(value1, bytesArray("VP8L")) || equal(value1, bytesArray("VP8X")) || equal(value1, bytesArray("ALPH")) || equal(value1, bytesArray("ANIM")) || equal(value1, bytesArray("ANMF")))
          return !1;
        else if (equal(value1, bytesArray("ICCP")))
          return !options.keep_icc;
        else
          return !0;
      }
    }
    $step(read, budget) {
      try {
        if (!this.started) {
          let head = requireValue(read(0, 12));
          if (len(head) < 12 || !equal(head.slice(0, 4), bytesArray("RIFF")) || !equal(head.slice(8, 12), bytesArray("WEBP")))
            return error("not a WebP");
          this.riff_end = Math.min(integer(from_le_bytes([head[4], head[5], head[6], head[7]])) + 8, this.total), this.started = !0;
        }
        for (let item2 of items(range(0, budget))) {
          if (this.at + 8 > this.riff_end) {
            this.done = !0;
            return;
          }
          if (this.seen += 1, this.seen > 1e5)
            return error("the WebP has too many chunks");
          let head = requireValue(read(this.at, 8));
          if (len(head) < 8)
            return error("the WebP's chunk list is cut short");
          let size = from_le_bytes([head[4], head[5], head[6], head[7]]), whole = 8 + padded(size);
          if (this.at + whole > this.riff_end + 1)
            return error("a WebP chunk runs past the end of the file");
          if (Scan.drops(this.options, head.slice(0, 4))) {
            if (this.plan.removed += whole, equal(head.slice(0, 4), bytesArray("EXIF")) && this.options.keep_orientation && size <= READ_MOST3 && this.plan.rotation == null) {
              let data = requireValue(read(this.at + 8, size)), tiff = strip_prefix(data, EXIF_PREFIX) ?? data;
              {
                let value3, turn;
                if ((value3 = filter(and_then(ok(inspect(tiff)), (r) => r.orientation), (t) => contains(range(2, 9), t)), value3 != null) && (turn = value3, !0))
                  this.plan.rotation = turn, this.plan.rotation_chunk = 8 + padded(integer(len(rotation_only(turn)))), this.plan.removed -= this.plan.rotation_chunk;
              }
            }
          }
          this.at += whole;
        }
        return;
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Webp {
    options = new Options;
    plan = new Plan;
    state = "Header";
    head = [];
    fourcc = [];
    size = 0;
    pad = 0;
    chunk = [];
    found = new Found;
    left = 0;
    trailing = 0;
    rotation_done = !1;
    static new_(options, plan) {
      return Object.assign(new Webp, {
        options,
        plan,
        state: "Header",
        head: [],
        fourcc: Array.from({ length: 4 }, () => 0),
        size: 0,
        pad: 0,
        chunk: [],
        found: new Found,
        left: 0,
        trailing: 0,
        rotation_done: !1
      });
    }
    $all() {
      return equal(this.options.mode, "All");
    }
    static emit(out, fourcc, data) {
      if (extend_from_slice(out, fourcc), extend_from_slice(out, to_le_bytes(integer(len(data)))), extend_from_slice(out, data), equal(len(data) % 2, 1))
        out = append(out, 0);
    }
    $buffered(out) {
      let size = integer(this.size), data = clone(this.chunk.slice(0, size)), fourcc = this.fourcc;
      {
        let value4 = fourcc;
        if (equal(value4, bytesArray("VP8X"))) {
          if (this.$all() && !is_empty(data)) {
            if (!this.options.keep_icc)
              data[0] &= -33;
            if (data[0] &= -5, this.plan.rotation == null)
              data[0] &= -9;
          }
          Webp.emit(out, fourcc, data);
        } else if (equal(value4, bytesArray("EXIF"))) {
          let prefix5;
          if (starts_with(data, EXIF_PREFIX))
            prefix5 = len(EXIF_PREFIX);
          else
            prefix5 = 0;
          if (this.$all()) {
            let report = otherwise(inspect(data.slice(prefix5, void 0)), (arg6) => unreadable());
            this.found.location ||= report.gps, this.found.camera ||= report.camera, this.found.thumbnail ||= report.thumbnail;
            {
              let value7, turn;
              if ((value7 = filter(this.plan.rotation, (arg8) => !this.rotation_done), value7 != null) && (turn = value7, !0))
                this.rotation_done = !0, Webp.emit(out, fourcc, rotation_only(turn));
            }
          } else {
            let tiff = data.slice(prefix5), value9 = remove_gps(tiff);
            if (!failed(value9)) {
              let had = value9;
              if (had)
                for (let i = 0;i < tiff.length; ++i)
                  data[prefix5 + i] = tiff[i];
              this.found.location ||= had, Webp.emit(out, fourcc, data);
            } else if (failed(value9))
              this.found.location = !0, this.found.camera = !0;
          }
        } else if (this.$all())
          this.found.xmp = !0;
        else {
          if (blank(data, is_location))
            this.found.location = !0;
          Webp.emit(out, fourcc, data);
        }
      }
    }
    $feed(input, out) {
      let at = 0;
      while (at < len(input)) {
        let value10 = this.state;
        if (value10 === "Header") {
          let take = Math.min(12 - len(this.head), len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take)), at += take, equal(len(this.head), 12)) {
            if (!equal(this.head.slice(0, 4), bytesArray("RIFF")) || !equal(this.head.slice(8, 12), bytesArray("WEBP")))
              return error("not a WebP");
            let old = integer(from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]])), new_ = saturating_sub(old, this.plan.removed);
            extend_from_slice(out, bytesArray("RIFF")), extend_from_slice(out, to_le_bytes(integer(new_))), extend_from_slice(out, bytesArray("WEBP")), this.left = saturating_sub(old, 4), this.head = clear(this.head), this.state = (() => {
              if (this.left >= 8)
                return "Chunk";
              else
                return "After";
            })();
          }
        } else if (value10 === "Chunk") {
          let take2 = Math.min(8 - len(this.head), len(input) - at);
          if (extend_from_slice(this.head, input.slice(at, at + take2)), at += take2, equal(len(this.head), 8)) {
            this.fourcc = [this.head[0], this.head[1], this.head[2], this.head[3]], this.size = from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]]), this.pad = integer(this.size) & 1;
            let whole = integer(this.size) + this.pad;
            if (8 + whole > this.left)
              return error("a WebP chunk runs past the end of the file");
            this.left -= 8 + whole;
            let header = take(this.head, (next) => this.head = next), all = this.$all(), readable = this.size <= READ_MOST3;
            {
              let value11 = this.fourcc;
              if (equal(value11, bytesArray("VP8X")))
                this.chunk = clear(this.chunk), this.state = "Buffer";
              else if ((equal(value11, bytesArray("EXIF")) || equal(value11, bytesArray("XMP "))) && (() => readable)())
                this.chunk = clear(this.chunk), this.state = "Buffer";
              else if ((equal(value11, bytesArray("EXIF")) || equal(value11, bytesArray("XMP "))) && (() => all)()) {
                if (equal(this.fourcc, bytesArray("EXIF")))
                  this.found.camera = !0;
                else
                  this.found.xmp = !0;
                this.state = { variant: "Skip", data: whole };
              } else if (equal(value11, bytesArray("EXIF")) || equal(value11, bytesArray("XMP ")))
                return this.found.location = !0, error("a WebP's metadata is too large to read");
              else if (equal(value11, bytesArray("ICCP")) && (() => !this.options.keep_icc && all)())
                this.found.other = !0, this.state = { variant: "Skip", data: whole };
              else if (equal(value11, bytesArray("VP8 ")) || equal(value11, bytesArray("VP8L")) || equal(value11, bytesArray("ALPH")) || equal(value11, bytesArray("ANIM")) || equal(value11, bytesArray("ANMF")) || equal(value11, bytesArray("ICCP")))
                extend_from_slice(out, header), this.state = { variant: "Pass", data: whole };
              else if ((() => all)())
                this.found.other = !0, this.state = { variant: "Skip", data: whole };
              else
                extend_from_slice(out, header), this.state = { variant: "Pass", data: whole };
            }
            if ((() => {
              let value12 = this.state;
              if (value12?.variant === "Pass" && value12.data === 0 || value12?.variant === "Skip" && value12.data === 0)
                return !0;
              else
                return !1;
            })())
              this.state = (() => {
                if (this.left >= 8)
                  return "Chunk";
                else
                  return "After";
              })();
            else if (equal(this.state, "Buffer") && equal(whole, 0))
              this.$buffered(out), this.state = (() => {
                if (this.left >= 8)
                  return "Chunk";
                else
                  return "After";
              })();
          }
        } else if (value10?.variant === "Pass") {
          let left = value10.data;
          {
            let take = integer(Math.min(left, integer(len(input) - at)));
            extend_from_slice(out, input.slice(at, at + take)), at += take;
            let left13 = left - integer(take);
            this.state = (() => {
              if (left13 > 0)
                return { variant: "Pass", data: left13 };
              else if (this.left >= 8)
                return "Chunk";
              else
                return "After";
            })();
          }
        } else if (value10?.variant === "Skip") {
          let left = value10.data;
          {
            let take = integer(Math.min(left, integer(len(input) - at)));
            at += take;
            let left14 = left - integer(take);
            this.state = (() => {
              if (left14 > 0)
                return { variant: "Skip", data: left14 };
              else if (this.left >= 8)
                return "Chunk";
              else
                return "After";
            })();
          }
        } else if (value10 === "Buffer") {
          let whole = integer(this.size) + integer(this.pad), take = Math.min(whole - len(this.chunk), len(input) - at);
          if (extend_from_slice(this.chunk, input.slice(at, at + take)), at += take, equal(len(this.chunk), whole))
            this.$buffered(out), this.chunk = clear(this.chunk), this.state = (() => {
              if (this.left >= 8)
                return "Chunk";
              else
                return "After";
            })();
        } else if (value10 === "After") {
          let rest = input.slice(at, void 0);
          if (this.trailing += len(rest), !(this.$all() && this.options.trailing))
            extend_from_slice(out, rest);
          at = len(input);
        }
      }
      return;
    }
    $finish(_out) {
      if (!equal(this.state, "After"))
        return error("the WebP stops before its chunks do");
      if (this.$all() && this.options.trailing && this.trailing > 16)
        this.found.trailing = !0;
      return;
    }
    $found() {
      return this.found;
    }
  }

  // packages/strip-image-metadata/job.js
  var PIECE = 131072;

  class Job {
    upload = 0;
    options = new Options;
    kinds = [];
    dry = !1;
    phase = "Sniff";
    kind = void 0;
    filter = void 0;
    read_at = 0;
    wrote = 0;
    size = 0;
    out = [];
    static new_(upload, options, kinds, dry) {
      return Object.assign(new Job, {
        upload,
        options,
        kinds,
        dry,
        phase: "Sniff",
        kind: void 0,
        filter: void 0,
        read_at: 0,
        wrote: 0,
        size: 0,
        out: []
      });
    }
    $on(kind) {
      return this.kinds[(() => {
        let value1 = kind;
        if (value1 === "Jpeg")
          return 0;
        else if (value1 === "Png")
          return 1;
        else if (value1 === "Webp")
          return 2;
        else if (value1 === "Gif")
          return 3;
      })()];
    }
    $step(io, pieces) {
      try {
        {
          let value2;
          if (value2 = this.phase, value2 === "Sniff") {
            let value3 = requireValue(io.$read(0, 16)), head = value3[0], size = value3[1];
            this.size = size;
            let value4 = Kind.sniff(head);
            if (value4 == null)
              return { variant: "Done", data: "Unknown" };
            let kind = value4;
            if (!this.$on(kind))
              return { variant: "Done", data: { variant: "Skipped", data: kind } };
            if (this.kind = kind, kind === "Webp")
              this.phase = { variant: "Scan", data: Scan.new_(this.options, size) };
            else
              this.filter = (() => {
                let value6 = kind;
                if (value6 === "Jpeg")
                  return Jpeg.new_(this.options);
                else if (value6 === "Png")
                  return Png.new_(this.options);
                else
                  return Gif.new_(this.options);
              })(), this.phase = "Copy";
            return "More";
          }
        }
        {
          let value7, scan;
          if ((value7 = this.phase, value7?.variant === "Scan") && (scan = value7.data, !0)) {
            let read = (offset, length) => map(io.$read(offset, length), (arg8) => arg8[0]);
            if (checkResult(scan.$step(read, 30)), scan.done) {
              let plan = scan.plan;
              this.filter = Webp.new_(this.options, plan), this.phase = "Copy";
            }
            return "More";
          }
        }
        let kind = requireValue(ok_or(this.kind, "no kind"));
        for (let item9 of items(range(0, pieces))) {
          let value10 = requireValue(io.$read(this.read_at, PIECE)), piece = value10[0], size = value10[1], eof = value10[2];
          this.size = size;
          let filter = requireValue(ok_or(this.filter, "no filter"));
          this.out = clear(this.out), checkResult(filter.$feed(piece, this.out)), this.read_at += integer(len(piece));
          let last = eof || is_empty(piece);
          if (last)
            checkResult(filter.$finish(this.out));
          if (!this.dry && !is_empty(this.out))
            checkResult(io.$write(this.wrote, this.out));
          if (this.wrote += integer(len(this.out)), last) {
            let found = clone(filter.$found());
            return {
              variant: "Done",
              data: (() => {
                if (found.$any())
                  return {
                    variant: "Cleaned",
                    ...{ kind, found, before: this.size, after: this.wrote }
                  };
                else
                  return { variant: "Nothing", data: kind };
              })()
            };
          }
        }
        return "More";
      } catch (error) {
        return propagate(error);
      }
    }
  }

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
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

  // packages/strip-image-metadata/main.js
  var PIECES = 1, BEFORE = [["Hidden data", ["enabled", "mode", "ask_dismiss"]]], MIDDLE = [
    ["What stays and what goes", ["keep_orientation", "keep_icc", "trailing"]],
    ["Which pictures", ["do_jpeg", "do_png", "do_webp", "do_gif", "unreadable"]]
  ], AFTER = [
    ["The button, the menu and the toast", ["show_button", "composer_menu", "toast", "toast_clean"]]
  ];
  function mode_of(text) {
    if (equal(text, "location"))
      return "Location";
    else
      return "All";
  }
  function mode_words(mode) {
    let value1 = mode;
    if (value1 === "ask")
      return "You are asked about each picture";
    else if (value1 === "location")
      return "Only where a picture was taken is removed";
    else
      return "All hidden data is removed";
  }
  function bytes_words(bytes) {
    if (bytes >= 1048576)
      return `${format(bytes / 1048576, ".1")} MB`;
    else if (bytes >= 1024)
      return `${format(bytes / 1024, ".1")} KB`;
    else
      return `${bytes} bytes`;
  }

  class Held {
    constructor(value) {
      this[0] = value;
    }
    $read(offset, length) {
      return map_err(uploads_read(this[0], offset, length), (error) => to_string(error));
    }
    $write(offset, bytes) {
      try {
        let written = requireValue(map_err(uploads_write(this[0], offset, bytes), (error) => to_string(error)));
        if (!equal(written, offset + integer(len(bytes))))
          return error(`the host kept ${written} bytes of the copy, not ${offset + integer(len(bytes))}`);
        return;
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Item {
    name = "";
    stage = "Look";
    job = new Job;
    mode = "All";
  }

  class Question {
    upload = 0;
    name = "";
    found = new Found;
  }

  class Strip {
    host = new Host;
    picker = Picker.default_();
    room = "";
    work = [];
    questions = [];
    asking = void 0;
    said = [];
    $options(mode) {
      return {
        mode,
        keep_orientation: this.host.boolean("keep_orientation"),
        keep_icc: this.host.boolean("keep_icc"),
        trailing: this.host.boolean("trailing")
      };
    }
    $kinds() {
      return [
        this.host.boolean("do_jpeg"),
        this.host.boolean("do_png"),
        this.host.boolean("do_webp"),
        this.host.boolean("do_gif")
      ];
    }
    $here(room) {
      return this.host.boolean("enabled") && this.picker.scope.$covers(room);
    }
    $say(words, icon) {
      this.said = append(this.said, [words, icon]), timers_after(10, "said");
    }
    $wake() {
      timers_after(2, "work");
    }
    $take(file) {
      if (!this.$here(file.room))
        return "unchanged";
      {
        let value2 = guess(file.name, file.content_type ?? "");
        if (value2 === "Other")
          return "unchanged";
        else if (value2 === "Unsupported") {
          let value3 = as_str(this.host.string("unreadable"));
          if (value3 === "block")
            return {
              block: {
                reason: `${file.name} can't be cleaned of its hidden data, and you asked not to send those.`
              }
            };
          else if (value3 === "warn")
            return this.$say(`${file.name} still has its hidden data: this can't clean that kind of picture`, "shield"), "unchanged";
          else
            return "unchanged";
        } else if (value2 === "Handled") {
          let mode = this.host.string("mode"), value5 = (() => {
            let value4 = as_str(mode);
            if (value4 === "ask")
              return ["Look", "All", !0];
            else
              return ["Clean", mode_of(value4), !1];
          })(), stage = value5[0], job_mode = value5[1], dry = value5[2], job = Job.new_(file.upload, this.$options(job_mode), this.$kinds(), dry);
          return push_back(this.work, Object.assign(new Item, { name: clone(file.name), stage, job, mode: job_mode })), this.$wake(), { changed: { attachment: { ...file, hold: !0 } } };
        }
      }
    }
    $unreadable(upload, name, why) {
      let value6 = as_str(this.host.string("unreadable"));
      if (value6 === "block")
        uploads_finish(upload, "Nothing", void 0, void 0), this.$say(`${name} wasn't sent: it can't be cleaned (${why})`, "shield");
      else if (value6 === "warn")
        uploads_finish(upload, "Original", void 0, void 0), this.$say(`${name} still has its hidden data: it can't be cleaned (${why})`, "shield");
      else
        uploads_finish(upload, "Original", void 0, void 0);
    }
    $work_step() {
      let value7 = front_mut(this.work);
      if (value7 == null)
        return;
      let item = value7, upload = item.job.upload, result = item.job.$step(new Held(upload), PIECES);
      {
        let value8 = result;
        if (!failed(value8) && value8 === "More")
          this.$wake();
        else if (!failed(value8) && value8?.variant === "Done") {
          let outcome = value8.data, item10 = pop_front(this.work);
          if (item10 != null)
            this.$done(upload, item10, outcome);
        } else if (failed(value8)) {
          let why = value8.failure, item12 = pop_front(this.work);
          if (item12 != null)
            this.$unreadable(upload, item12.name, why);
        }
      }
      if (!is_empty(this.work))
        this.$wake();
    }
    $done(upload, item, outcome) {
      let value13 = item, { name, stage, mode } = value13;
      {
        let value14 = [stage, outcome];
        if (value14[0] === "Look" && value14[1]?.variant === "Cleaned") {
          let found = value14[1].found;
          push_back(this.questions, Object.assign(new Question, { upload, name, found })), this.$ask();
        } else if (value14[0] === "Clean" && value14[1]?.variant === "Cleaned") {
          let found = value14[1].found, before = value14[1].before, after = value14[1].after;
          {
            if (uploads_finish(upload, "Replacement", void 0, void 0) !== !0) {
              this.$say("Could not confirm the cleaned upload of " + name, "shield");
              return;
            }
            this.$count(saturating_sub(before, after));
            let removed15;
            if (equal(mode, "Location"))
              removed15 = "location";
            else
              removed15 = found.$words();
            this.$say(`Removed ${removed15} from ${name}`, "shield");
          }
        } else if (value14[1]?.variant === "Nothing") {
          if (uploads_finish(upload, "Original", void 0, void 0), this.host.boolean("toast_clean"))
            this.$say(`${name} had nothing to remove`, "shield");
        } else if (value14[1]?.variant === "Skipped")
          uploads_finish(upload, "Original", void 0, void 0);
        else if (value14[1] === "Unknown")
          this.$unreadable(upload, name, "it isn't a JPEG, PNG, WebP or GIF");
      }
    }
    $count(bytes) {
      let stats = this.host.get("stats") ?? new Stats;
      stats.pictures += 1, stats.bytes += bytes, this.host.put("stats", stats);
    }
    $ask() {
      if (this.asking != null)
        return;
      let value16 = front(this.questions);
      if (value16 == null) {
        clear_slot("dialog");
        return;
      }
      let question = value16;
      this.asking = question.upload;
      let found = question.found, rows = [
        row([heading("Remove hidden data from this picture?")]),
        row([text(question.name)]),
        row([muted(`It carries ${found.$words()}. Your original file isn't touched.`)])
      ];
      if (len(this.questions) > 1)
        rows = append(rows, row([muted(`${len(this.questions) - 1} more pictures wait after this one.`)]));
      let buttons = [ghost("ask.skip", "Don't send"), secondary("ask.keep", "Send as it is")];
      if (found.location && Found2.prototype.$any_other.call(found))
        buttons = append(buttons, secondary("ask.location", "Remove only the location"));
      buttons = append(buttons, button_kind("ask.all", "Remove all", "primary")), rows = append(rows, end_buttons(buttons)), dialog(tree(rows));
    }
    $answer(choice) {
      let value17 = pop_front(this.questions);
      if (value17 == null)
        return;
      let question = value17;
      this.asking = void 0;
      let value18 = question, { upload, name } = value18;
      {
        let value19 = choice;
        if (value19 === "keep")
          uploads_finish(upload, "Original", void 0, void 0);
        else if (value19 === "skip")
          uploads_finish(upload, "Nothing", void 0, void 0), this.$say(`${name} wasn't sent`, "shield");
        else {
          let other = value19;
          {
            let mode20;
            if (equal(other, "location"))
              mode20 = "Location";
            else
              mode20 = "All";
            let job = Job.new_(upload, this.$options(mode20), this.$kinds(), !1);
            push_back(this.work, Object.assign(new Item, { name, stage: "Clean", job, mode: mode20 })), this.$wake();
          }
        }
      }
      this.$ask();
    }
    $dismissed() {
      if (this.asking == null)
        return;
      let choice = this.host.string("ask_dismiss");
      this.$answer((() => {
        if (is_empty(choice))
          return "all";
        else
          return choice;
      })());
    }
    $draw() {
      if (!this.host.boolean("show_button") || is_empty(this.room)) {
        clear_slot("composer");
        return;
      }
      let on = this.$here(this.room), words21;
      if (!this.host.boolean("enabled"))
        words21 = "Pictures go up with their hidden data (removing it is off)";
      else if (!this.picker.scope.$covers(this.room))
        words21 = "Pictures go up with their hidden data (not in this place)";
      else {
        let value22 = as_str(this.host.string("mode"));
        if (value22 === "ask")
          words21 = "You are asked about each picture's hidden data";
        else if (value22 === "location")
          words21 = "Pictures lose the place they were taken";
        else
          words21 = "Pictures lose their hidden data before they go up";
      }
      let button = icon_button("toggle", "shield", words21);
      if (!on)
        button.tone = "danger", button.selected = !0;
      set_slot("composer", tree([row([button])]));
    }
    static labels() {
      return {
        mode: "Remove hidden data",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels, DMs and people",
        empty_except: "None yet, so pictures are cleaned everywhere.",
        empty_only: "None yet, so no picture is cleaned until you add one."
      };
    }
    $save() {
      let scope = clone(this.picker.scope);
      this.host.put(this.picker.$name(), scope);
    }
    $page() {
      let rows = [
        row([
          muted("Yapfast hands each picture to this plugin before it goes up. It makes a copy without the hidden data and uploads that. The picture's pixels are never changed or compressed again, and your own file isn't touched.")
        ])
      ];
      rows = extended(rows, sections(BEFORE)), rows = extended(rows, sections(MIDDLE)), rows = append(rows, row([caption("Where")])), rows = extended(rows, this.picker.$rows("Pictures are cleaned everywhere except what you list, or only in what you list.")), rows = append(rows, row([
        setting_with("Start over", "Takes every server, channel and DM off the list.", [
          secondary("reset", "Clear the list")
        ])
      ])), rows = extended(rows, sections(AFTER)), rows = append(rows, row([caption("What goes")]));
      for (let item23 of items([
        "JPEG: EXIF (location, camera, date, thumbnail), XMP, IPTC, comments, extra data after the picture. Rotation and colour profile stay if you keep them.",
        "PNG: text chunks, time stamps, EXIF, XMP and private chunks. Everything that is the picture goes through byte for byte.",
        "WebP: EXIF, XMP and unknown chunks. GIF: comments and extensions that aren't how it plays.",
        "Only the location: GPS and place names are blanked where they are, everything else stays as it was."
      ]))
        rows = append(rows, row([muted(item23)]));
      let stats = this.host.get("stats") ?? new Stats;
      rows = append(rows, row([
        setting_with(`${stats.pictures} pictures cleaned, ${bytes_words(stats.bytes)} removed`, "Since the plugin was installed, or the count last started over.", [secondary("reset_stats", "Start over")])
      ])), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $flip() {
      let on = !this.host.boolean("enabled");
      if (this.host.set("enabled", on), on)
        return "Pictures lose their hidden data before they go up";
      else
        return "Pictures go up as they are";
    }
    $next_mode() {
      let next24;
      {
        let value25 = as_str(this.host.string("mode"));
        if (value25 === "all")
          next24 = "location";
        else if (value25 === "location")
          next24 = "ask";
        else
          next24 = "all";
      }
      return this.host.set("mode", next24), mode_words(next24);
    }
    $refresh_all() {
      this.$page(), this.$draw();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker = Picker.default_().$labels(Strip.labels()), this.picker.$load(this.host), this.$refresh_page(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item26 of items(answers.replies)) {
        let tag = item26[0], answer = item26[1];
        if (this.picker.$answered(tag, answer))
          redraw = !0;
      }
      if (answers.touched())
        this.$refresh_all();
      else if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      {
        let value27;
        if (value27 = event, value27?.kind === "room_selected")
          this.room = event.room ?? "", this.$draw();
      }
      return;
    }
    $hook(_ctx, hook) {
      let value29 = filter(hook.subject.attachment, (arg28) => equal(hook.hook, "attachment_pre_upload"));
      if (value29 == null)
        return "unchanged";
      let file30 = clone(value29);
      return this.$take(file30);
    }
    $timer(_ctx, tag) {
      {
        let value31 = tag;
        if (value31 === "work")
          this.$work_step();
        else if (value31 === "said") {
          if (this.host.boolean("toast") || !is_empty(this.said))
            for (let item32 of items(take(this.said, (next) => this.said = next))) {
              let words = item32[0], icon = item32[1];
              if (this.host.boolean("toast") || contains(words, "still has") || contains(words, "wasn't sent"))
                toast_icon(words, icon);
            }
        }
      }
      return;
    }
    $command(_ctx, command) {
      let said = [];
      {
        let value33, value;
        if ((value33 = command.options.value, value33 != null) && (value = value33, !0))
          this.host.set("enabled", value), said = append(said, (() => {
            if (value)
              return "Removing hidden data from pictures is on";
            else
              return "Removing hidden data from pictures is off";
          })());
      }
      {
        let value34, mode;
        if ((value34 = filter(command.options.mode, (mode) => (() => {
          let value35 = mode;
          if (value35 === "all" || value35 === "ask" || value35 === "location")
            return !0;
          else
            return !1;
        })()), value34 != null) && (mode = value34, !0))
          this.host.set("mode", mode), said = append(said, mode_words(mode));
      }
      if (is_empty(said))
        said = append(said, this.$flip());
      return this.$refresh_all(), { notice: { text: said.join(". ") } };
    }
    $input(_ctx, input) {
      let value36 = input;
      if (value36?.kind === "widget") {
        let { slot, id, value } = value36;
        {
          let value37 = as_str(slot);
          if (value37 === "composer" && (() => equal(id, "toggle"))()) {
            let words = this.$flip();
            this.$say(words, "shield"), this.$refresh_all();
          } else if (value37 === "dialog") {
            let choice = strip_prefix(id, "ask.");
            if (choice != null) {
              let choice39 = choice;
              this.$answer(choice39);
            }
          } else if (value37 === "settings.page") {
            if (equal(id, "#opened"))
              this.$refresh_page();
            else if (equal(id, "reset"))
              this.picker.scope.servers = clear(this.picker.scope.servers), this.picker.scope.channels = clear(this.picker.scope.channels), this.$save(), this.$refresh_all();
            else if (equal(id, "reset_stats"))
              this.host.put("stats", new Stats), this.$page();
            else if (this.picker.$input(this.host, id, value))
              this.$refresh_all();
            else if (this.picker.$take_redraw())
              this.$page();
          }
        }
      } else if (value36?.kind === "dismissed" && (() => {
        let slot = value36.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value36.slot;
        this.$dismissed();
      } else if (value36?.kind === "menu" || value36?.kind === "keybind") {
        let action = value36.action;
        {
          let words40;
          {
            let value41 = as_str(action);
            if (value41 === "toggle")
              words40 = this.$flip();
            else if (value41 === "next_mode")
              words40 = this.$next_mode();
            else
              return;
          }
          this.$say(words40, "shield"), this.$refresh_all();
        }
      }
    }
  }

  class Stats {
    pictures = 0;
    bytes = 0;
  }

  class Found2 {
    $any_other() {
      return Object.assign(clone(this), { location: !1 }).$any();
    }
  }
  var plugin = new Strip;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    command(command) {
      return plugin.$command({}, command);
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
