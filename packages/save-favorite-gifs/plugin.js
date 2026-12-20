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

  // packages/save-favorite-gifs/main.js
  var exports_main = {};
  __export(exports_main, {
    AT_ONCE: () => AT_ONCE,
    GESTURE_MS: () => GESTURE_MS,
    Gif: () => Gif,
    MOST_BYTES: () => MOST_BYTES,
    Saver: () => Saver,
    addresses: () => addresses,
    checked_address: () => checked_address,
    csv_field: () => csv_field,
    date: () => date,
    extension: () => extension,
    host_of: () => host_of,
    html_escape: () => html_escape,
    parse: () => parse2,
    parts: () => parts,
    render: () => render,
    under: () => under,
    way: () => way
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/save-favorite-gifs/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.save-favorite-gifs",
    name: "Save Favorite GIFs",
    version: "1.0.1",
    description: "Saves your favourite GIFs to a file you choose: every one, or only the ones that still load, as a text list, JSON, CSV, Markdown or an HTML page to look through. /savegifs and /saveworkinggifs, or the buttons on its settings page. A port of Equicord's SaveFavoriteGIFs.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/save-favorite-gifs",
    source: "https://github.com/yapfast/plugins/tree/main/packages/save-favorite-gifs",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["command", "menu"] },
    permissions: {
      capabilities: ["media.read", "files.save", "network"],
      network: ["*.tenor.com", "*.giphy.com", "*.imgur.com"]
    },
    commands: [
      { name: "savegifs", description: "Save all favorite GIF urls to a text file" },
      { name: "saveworkinggifs", description: "Test all favorite GIFs and only save the ones that are still working" }
    ],
    settings: [
      {
        key: "format",
        type: "select",
        label: "File format",
        description: "Text has one link per line, JSON carries sizes, CSV is for a spreadsheet, Markdown is links, and the web page shows them.",
        default: "txt",
        options: [
          { value: "txt", label: "Text (.txt)" },
          { value: "json", label: "JSON (.json)" },
          { value: "csv", label: "CSV (.csv)" },
          { value: "md", label: "Markdown (.md)" },
          { value: "html", label: "Web page (.html)" }
        ]
      },
      {
        key: "address",
        type: "select",
        label: "Which address",
        description: "A favourite has the link Discord keeps it by (a Tenor page, say) and the file it plays. JSON, CSV and the page always carry both.",
        default: "link",
        options: [
          { value: "link", label: "The link" },
          { value: "file", label: "The file" },
          { value: "both", label: "Both" }
        ]
      },
      { key: "dated", type: "bool", label: "Put the date in the file name", default: !0 },
      { key: "check_discord", type: "bool", label: "Check GIFs kept on Discord too", description: "For the working check: Discord's own files are read through Yapfast, which downloads each one (up to about 750 KB) to see that it is there.", default: !0 },
      { key: "keep_unchecked", type: "bool", label: "Keep GIFs that can't be checked", description: "For the working check: a GIF on a site this plugin doesn't reach (it reaches Tenor, Giphy and Imgur) is kept in the file unless this is off.", default: !0 },
      { key: "toasts", type: "bool", label: "Show progress toasts", default: !0 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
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
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_inclusive = (x, p) => {
    let a = [], i = 0;
    for (let [at, s] of match_indices(x, p))
      a.push(x.slice(i, at + s.length)), i = at + s.length;
    if (i < x.length)
      a.push(x.slice(i));
    return iter(a);
  };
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
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function toast_with(text66, room, id) {
    let payload = { text: clip(text66, 400), id };
    {
      let room68 = room;
      if (room68 != null)
        payload.room = room68;
    }
    post("ui.toast", payload);
  }

  // packages/save-favorite-gifs/main.js
  var MOST_BYTES = 778240, AT_ONCE = 6, GESTURE_MS = 4500;
  function parse2(value) {
    return collect(iter(as_array(value)).filter_map((gif) => {
      let url = (as_str(gif?.url) ?? "").trim(), src = (as_str(gif?.src) ?? "").trim();
      if (is_empty(url) && is_empty(src))
        return;
      return Object.assign(new Gif, {
        url: (() => {
          if (is_empty(url))
            return clone(src);
          else
            return url;
        })(),
        src,
        video: as_bool(gif?.video) ?? !1,
        width: as_u64(gif?.width) ?? 0,
        height: as_u64(gif?.height) ?? 0
      });
    }));
  }
  function host_of(url) {
    try {
      let rest = requireValue(otherwise(strip_prefix(url, "https://"), () => strip_prefix(url, "http://"))), host = requireValue(split(requireValue(split(rest, ["/", "?", "#"]).next()), ":").next());
      return !is_empty(host) ? (() => host.toLowerCase())() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function under(host, domain) {
    return equal(host, domain) || ends_with(host, `.${domain}`);
  }
  function way(url, check_discord) {
    let value1 = host_of(url);
    if (value1 == null)
      return "None";
    let host = value1;
    if ((() => {
      let value2 = as_str(host);
      if (value2 === "cdn.discordapp.com" || value2 === "media.discordapp.net")
        return !0;
      else
        return !1;
    })() && starts_with(url, "https://"))
      return (() => {
        if (check_discord)
          return "Discord";
        else
          return "None";
      })();
    if (starts_with(url, "https://") && iter(["tenor.com", "giphy.com", "imgur.com"]).any((domain) => under(host, domain)))
      return "Site";
    return "None";
  }
  function checked_address(gif) {
    if (is_empty(gif.src))
      return gif.url;
    else
      return gif.src;
  }
  function date(ms) {
    let z = integer(Math.trunc(ms / 86400000)) + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month3;
    if (mp < 10)
      month3 = mp + 3;
    else
      month3 = mp - 9;
    let year = yoe + era * 400 + Number(month3 <= 2);
    return `${format(year, "04")}-${format(month3, "02")}-${format(day, "02")}`;
  }
  function extension(format) {
    let value4 = format;
    if (value4 === "json")
      return "json";
    else if (value4 === "csv")
      return "csv";
    else if (value4 === "md")
      return "md";
    else if (value4 === "html")
      return "html";
    else
      return "txt";
  }
  function csv_field(text) {
    if (contains(text, [",", '"', `
`, "\r"]))
      return `"${replace(text, '"', '""')}"`;
    else
      return text;
  }
  function html_escape(text) {
    return replace(replace(replace(replace(text, "&", "&amp;"), "<", "&lt;"), ">", "&gt;"), '"', "&quot;");
  }
  function addresses(gif, address) {
    let value5 = address;
    if (value5 === "file" && (() => !is_empty(gif.src))())
      return [gif.src];
    else if (value5 === "both" && (() => !is_empty(gif.src) && !equal(gif.src, gif.url))())
      return [gif.url, gif.src];
    else
      return [gif.url];
  }
  function render(gifs, format, address, title) {
    let value6 = format;
    if (value6 === "json") {
      let list = collect(map(iter(gifs), (gif) => ({
        url: gif.url,
        src: gif.src,
        video: gif.video,
        width: gif.width,
        height: gif.height
      })));
      return json_to_string_pretty({ gifs: list }) ?? "";
    } else if (value6 === "csv") {
      let out = `url,src,video,width,height
`;
      for (let item7 of items(gifs)) {
        let gif = item7;
        out += `${csv_field(gif.url)},${csv_field(gif.src)},${gif.video},${gif.width},${gif.height}
`;
      }
      return out;
    } else if (value6 === "md") {
      let out = `# ${title}

`;
      for (let item8 of items(iter(gifs).enumerate())) {
        let index = item8[0], gif = item8[1], links = collect(map(iter(addresses(gif, address)), (url) => `<${url}>`));
        out += `${index + 1}. ${links.join(" · ")}
`;
      }
      return out;
    } else if (value6 === "html") {
      let out = `<!doctype html>
<html><head><meta charset="utf-8"><title>${html_escape(title)}</title>
<style>body{font-family:sans-serif;background:#1e1f22;color:#dbdee1}main{display:flex;flex-wrap:wrap;gap:8px}a{color:#00a8fc}figure{margin:0;width:200px}img,video{width:200px;border-radius:6px}</style></head>
<body><h1>${html_escape(title)}</h1><p>${len(gifs)} GIFs</p><main>
`;
      for (let item9 of items(gifs)) {
        let gif = item9, shown10;
        if (is_empty(gif.src))
          shown10 = gif.url;
        else
          shown10 = gif.src;
        let picture11;
        if (gif.video)
          picture11 = `<video src="${html_escape(shown10)}" autoplay loop muted playsinline></video>`;
        else
          picture11 = `<img src="${html_escape(shown10)}" loading="lazy" alt="">`;
        out += `<figure>${picture11}<figcaption><a href="${html_escape(gif.url)}">${html_escape(gif.url)}</a></figcaption></figure>
`;
      }
      return out += `</main></body></html>
`, out;
    } else {
      let out = "";
      for (let item12 of items(gifs))
        out += addresses(item12, address).join(" "), out = append(out, `
`);
      return out;
    }
  }
  function parts(name, text, most) {
    if (len(text) <= most)
      return [[name, text]];
    let pieces = [], piece = "";
    for (let item13 of items(split_inclusive(text, `
`))) {
      let line = item13;
      if (!is_empty(piece) && len(piece) + len(line) > most)
        pieces = append(pieces, take(piece, (next) => piece = next));
      piece += line;
    }
    if (!is_empty(piece))
      pieces = append(pieces, piece);
    let value14 = rsplit_once(name, ".") ?? [name, "txt"], stem = value14[0], ext = value14[1], count = len(pieces);
    return collect(map(iter(pieces).enumerate(), (arg15) => {
      let index = arg15[0], text16 = arg15[1];
      return [`${stem}-part${index + 1}of${count}.${ext}`, text16];
    }));
  }

  class Gif {
    url = "";
    src = "";
    video = !1;
    width = 0;
    height = 0;
  }

  class Saver {
    host = new Host;
    want = void 0;
    asked_at = 0;
    gifs = [];
    found = [];
    next = 0;
    out = 0;
    checking = !1;
    queue = [];
    dialog = !1;
    status = "";
    $toast(text) {
      if (this.host.boolean("toasts"))
        toast(text);
    }
    $start(want) {
      if (this.checking || this.want != null) {
        this.$toast("Already saving your GIFs");
        return;
      }
      this.asked_at = now_ms(), this.want = want, this.status = "Reading your favourite GIFs…", this.$draw();
      {
        let answer = this.host.ask("gifs.favourites", {}, "favourites");
        if (answer != null)
          this.$reply("favourites", answer);
      }
    }
    $file_name(stem) {
      let format = this.host.string("format"), name = stem;
      if (this.host.boolean("dated")) {
        let now = now_ms();
        if (now > 0)
          name = append(name, "-"), name += date(now);
      }
      return `${name}.${extension(format)}`;
    }
    $render(gifs, title) {
      return render(gifs, this.host.string("format"), this.host.string("address"), title);
    }
    $favourites(gifs) {
      let want = take(this.want, (v) => this.want = void 0);
      if (is_empty(gifs)) {
        this.status = "You have no favourite GIFs.", this.$toast((() => {
          if (equal(want, "Working"))
            return "No favorite GIFs found?";
          else
            return "No favorite GIFs found..?";
        })()), this.$draw();
        return;
      }
      {
        let value18 = want;
        if (value18 != null && value18 === "All") {
          let text = this.$render(gifs, "Favourite GIFs"), name = this.$file_name("favorite-gifs");
          this.status = `${len(gifs)} favourite GIFs.`, this.$offer(parts(name, text, MOST_BYTES));
        } else if (value18 != null && value18 === "Working")
          this.found = Array.from({ length: len(gifs) }, () => "Waiting"), this.gifs = gifs, this.next = 0, this.out = 0, this.checking = !0, this.$toast(`Testing ${len(this.gifs)} GIFs.. This may take a moment...`), this.$pump();
        else if (value18 == null)
          ;
      }
      this.$draw();
    }
    $pump() {
      let discord = this.host.boolean("check_discord");
      while (this.checking && this.out < AT_ONCE && this.next < len(this.gifs)) {
        let index = this.next;
        this.next += 1;
        let address = checked_address(this.gifs[index]);
        {
          let value19 = way(address, discord);
          if (value19 === "None")
            this.found[index] = "Unchecked";
          else if (value19 === "Site") {
            this.out += 1;
            let tag = `head:${index}`, request = Object.assign(http_HttpRequest_get(address), { method: "HEAD" });
            {
              let answer = this.host.ask("http.fetch", request, tag);
              if (answer != null)
                this.$reply(tag, answer);
            }
          } else if (value19 === "Discord") {
            this.out += 1;
            let tag = `media:${index}`;
            {
              let answer = this.host.ask("media.get", { url: address }, tag);
              if (answer != null)
                this.$reply(tag, answer);
            }
          }
        }
      }
      if (this.checking && equal(this.out, 0) && this.next >= len(this.gifs))
        this.$checked();
    }
    $checked() {
      this.checking = !1;
      let keep_unchecked = this.host.boolean("keep_unchecked"), count = (wanted) => filter(iter(this.found), (found) => equal(found, wanted)).count(), value22 = [count("Works"), count("Broken"), count("Unchecked")], works = value22[0], broken = value22[1], unchecked = value22[2], kept = collect(map(filter(zip(iter(this.gifs), this.found), (arg24) => {
        let found = arg24[1];
        return equal(found, "Works") || keep_unchecked && equal(found, "Unchecked");
      }), (arg23) => {
        let gif = arg23[0];
        return clone(gif);
      }));
      if (this.status = `${works} work, ${broken} look broken, ${unchecked} couldn't be checked.`, is_empty(kept)) {
        this.$toast("None of your saved GIFs appear to be working."), this.$draw();
        return;
      }
      let text = this.$render(kept, "Working favourite GIFs"), name = this.$file_name("working-gifs");
      this.$toast(`Filtered ${broken} possibly broken GIFs. Saved ${len(kept)} working GIFs.`), this.$offer(parts(name, text, MOST_BYTES)), this.$draw();
    }
    $offer(files) {
      if (this.queue = files, !this.dialog && saturating_sub(now_ms(), this.asked_at) <= GESTURE_MS)
        this.$save_next();
      else
        this.$ask_click();
    }
    $ask_click() {
      let value25 = first(this.queue);
      if (value25 == null)
        return;
      let name = value25[0];
      toast_with(`Click here to save ${name}`, void 0, "save");
    }
    $save_next() {
      if (this.dialog || is_empty(this.queue))
        return;
      let value26 = remove(this.queue, 0), name = value26[0], text = value26[1];
      this.dialog = !0;
      {
        let answer = this.host.ask("files.save", { name, text }, "saved");
        if (answer != null)
          this.$reply("saved", answer);
      }
    }
    $check_done(index, found) {
      if (get_mut(this.found, index) != null)
        this.found[index] = found;
      this.out = saturating_sub(this.out, 1), this.status = `Checked ${filter(iter(this.found), (found29) => !equal(found29, "Waiting")).count()} of ${len(this.found)}…`, this.$pump(), this.$draw();
    }
    $reply(tag, answer) {
      if (equal(tag, "favourites")) {
        {
          let value30 = answer;
          if (has(value30, "ok")) {
            let value = value30.ok;
            this.$favourites(parse2(value));
          } else if (has(value30, "denied") || has(value30, "error")) {
            let reason = value30.error?.message ?? value30.denied?.reason;
            this.want = void 0, this.status = `Couldn't read your favourite GIFs: ${reason}`, toast(this.status), this.$draw();
          } else
            this.want = void 0, this.status = "This Yapfast can't read favourite GIFs.", this.$draw();
        }
        return;
      }
      if (equal(tag, "saved")) {
        this.dialog = !1;
        {
          let value31 = answer;
          if (has(value31, "ok") && (() => {
            let value = value31.ok;
            return as_bool(value?.saved) ?? !1;
          })()) {
            let value = value31.ok;
            {
              let name = as_str(value?.name) ?? "the file";
              this.$toast(`Saved GIFs successfully as ${name}`);
            }
          } else if (has(value31, "ok"))
            this.$toast("Didn't save the GIFs");
          else if (has(value31, "denied") || has(value31, "error")) {
            let reason = value31.error?.message ?? value31.denied?.reason;
            toast(`Failed to save GIFs: ${reason}`);
          }
        }
        this.$ask_click();
        return;
      }
      let value32 = split_once(tag, ":");
      if (value32 == null)
        return;
      let kind = value32[0], index = value32[1], value33 = parse(index);
      if (failed(value33))
        return;
      let index34 = value33;
      {
        let value35 = kind;
        if (value35 === "head" || value35 === "get") {
          let value36;
          {
            let value37 = answer;
            if (has(value37, "ok"))
              value36 = value37.ok;
            else
              value36 = null;
          }
          {
            let body = as_u64(value36?.body_id);
            if (body != null)
              post("http.release", { body });
          }
          let status = as_u64(value36?.status) ?? 0;
          if (contains(range(200, 300), status))
            this.$check_done(index34, "Works");
          else if (equal(kind, "head") && !(() => {
            let value39 = status;
            if (value39 === 404 || value39 === 410)
              return !0;
            else
              return !1;
          })()) {
            let tag40 = `get:${index34}`, address = map(get(this.gifs, index34), (gif) => checked_address(gif)) ?? "";
            {
              let answer42 = this.host.ask("http.fetch", http_HttpRequest_get(address), tag40);
              if (answer42 != null)
                this.$reply(tag40, answer42);
            }
          } else
            this.$check_done(index34, "Broken");
        } else if (value35 === "media") {
          let found43;
          {
            let value44 = answer;
            if (has(value44, "ok"))
              found43 = "Works";
            else if (has(value44, "denied") && (() => {
              let reason = value44.error?.message ?? value44.denied?.reason;
              return contains(reason, "bytes");
            })()) {
              let reason = value44.error?.message ?? value44.denied?.reason;
              found43 = "Works";
            } else if (value44 === "unsupported")
              found43 = "Unchecked";
            else
              found43 = "Broken";
          }
          this.$check_done(index34, found43);
        }
      }
    }
    $draw() {
      let busy = this.checking || this.want != null, rows = [
        row([
          setting("Save favorite GIFs", "Save all favorite GIF URLs to a file", small(secondary("all", "Save")))
        ]),
        row([
          setting("Save only working GIFs", "Test all favorite GIFs and only save the ones that are still working", small(secondary("working", "Save")))
        ])
      ];
      if (busy)
        rows = append(rows, row([spinner(this.status)]));
      else if (!is_empty(this.status))
        rows = append(rows, row([muted(this.status)]));
      if (!is_empty(this.queue)) {
        let left = len(this.queue), files45;
        if (equal(left, 1))
          files45 = "1 file is left to save";
        else
          files45 = `${left} files are left to save`;
        rows = append(rows, row([
          setting(files45, "Yapfast saves one at a time, each on a click.", small(primary("next", "Save the next one")))
        ]));
      }
      let form = (keys) => row([settings_form(keys)]);
      rows = extended(rows, group("The file", [form(["format", "address", "dated"])])), rows = extended(rows, group("Working check", [form(["check_discord", "keep_unchecked", "toasts"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw();
      return;
    }
    $answered(ctx) {
      for (let item46 of items(this.host.absorb(ctx).replies)) {
        let tag = item46[0], answer = item46[1];
        this.$reply(tag, answer);
      }
    }
    $command(_ctx, command) {
      {
        let value47 = as_str(command.name);
        if (value47 === "savegifs")
          this.$start("All");
        else if (value47 === "saveworkinggifs")
          this.$start("Working");
      }
      return "none";
    }
    $input(_ctx, input) {
      let value48 = input;
      if (value48?.kind === "clicked" && (() => {
        let id = value48.id;
        return equal(id, "save");
      })()) {
        let id = value48.id;
        this.asked_at = now_ms(), this.$save_next();
      } else if (value48?.kind === "widget" && (() => {
        let { slot, id } = value48;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value48;
        {
          let value49 = as_str(id);
          if (value49 === "all")
            this.$start("All");
          else if (value49 === "working")
            this.$start("Working");
          else if (value49 === "next")
            this.asked_at = now_ms(), this.$save_next();
          else
            this.$draw();
        }
      }
    }
  }
  var plugin = new Saver;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
    }
  });
})();
