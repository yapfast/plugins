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

  // packages/favorite-anything/main.js
  var exports_main = {};
  __export(exports_main, {
    Favourite: () => Favourite,
    Favourites: () => Favourites,
    SECTIONS: () => SECTIONS,
    label: () => label,
    links: () => links,
    read_export: () => read_export,
    sort_folders: () => sort_folders
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/favorite-anything/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.favorite-anything",
    name: "Favorite Anything",
    version: "1.0.1",
    description: "Favourite any message's files, links and GIFs, or the message itself, from its menu, and send them again from a Favourites tab in the emoji picker. Sort them into folders. Yapfast already has a star on GIFs (in messages and the picker) that keeps them in your Discord favourite GIFs, and favourite emoji and stickers, so this adds only what that lacks: folders, and keeping links, files, text and whole messages. A port of Equicord's FavoriteAnything, BetterDiscord's FavoriteMedia and Equicord's GifCollections.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/favorite-anything",
    source: "https://github.com/yapfast/plugins/tree/main/packages/favorite-anything",
    script: "plugin.js",
    limits: { memory_pages: 96, storage_bytes: 2097152 },
    activation: { on: ["startup", "event:room_selected", "menu", "command"] },
    permissions: { capabilities: ["messages.read", "servers.read", "storage", "messages.send", "messages.attach", "media.read", "files.open", "files.save", "clipboard.write"] },
    menus: [
      { target: "message", label: "Add to favourites", icon: "star", action: "favourite" }
    ],
    commands: [
      { name: "fav", description: "Add a link or text to your favourites", options: [{ name: "what", type: "string", required: !0 }, { name: "folder", type: "string" }] }
    ],
    settings: [
      { key: "click", type: "select", label: "Choosing a favourite", default: "insert", options: [{ value: "insert", label: "Puts it in the composer" }, { value: "send", label: "Sends it at once" }] },
      { key: "whole", type: "select", label: "From a message, keep", description: "Its links, or its text when it has none; or its whole text.", default: "links", options: [{ value: "links", label: "Its links" }, { value: "text", label: "Its whole text" }] },
      { key: "files", type: "bool", label: "Favourite a message's files too", description: "Sent again as files, from what Yapfast holds of them.", default: !0 },
      { key: "folder", type: "string", label: "Folder for new favourites", default: "Favourites", max_length: 32 },
      { key: "most", type: "integer", label: "Most favourites kept", default: 300, min: 10, max: 2000 },
      { key: "newest", type: "bool", label: "Newest first", default: !0 },
      { key: "prevent_duplicates", type: "bool", label: "Prevent adding the same favourite twice", description: "Off lets the same link or text be added again, to any folder.", default: !0 },
      { key: "skip_confirm", type: "bool", label: "Skip deletion confirmation dialogs", description: "Remove deletes a favourite without asking first.", default: !1 },
      { key: "copy_button", type: "bool", label: "Show a Copy link button on each favourite", description: "Copies the favourite's link or text.", default: !1 },
      { key: "folder_sort", type: "select", label: "Sort folders by", default: "name", options: [{ value: "name", label: "Name" }, { value: "created", label: "Creation date" }, { value: "modified", label: "Modified date" }] },
      { key: "folder_order", type: "select", label: "Folder order", default: "asc", options: [{ value: "asc", label: "Ascending" }, { value: "desc", label: "Descending" }] }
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_string = (x) => typeof x === "string";
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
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
  function title(text35) {
    return cell("title", text35);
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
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

  // packages/favorite-anything/main.js
  var SECTIONS = [
    ["Favouriting", ["click", "whole", "files", "folder", "prevent_duplicates"]],
    ["The tab", ["most", "newest", "folder_sort", "folder_order", "copy_button", "skip_confirm"]]
  ];
  function links(body) {
    return collect(map(filter(split(body, (c) => is_whitespace(c) || equal(c, "<") || equal(c, ">")), (word) => starts_with(word, "https://") || starts_with(word, "http://")), (word) => trim_end_matches(word, [")", ".", ","])));
  }
  function label(text) {
    let shown = otherwise(strip_prefix(text, "https://"), () => strip_prefix(text, "http://")) ?? text, shown1 = strip_prefix(shown, "www.") ?? shown;
    return clip(replace(shown1, `
`, " "), 48);
  }
  function sort_folders(folders, by, descending) {
    let first = (items) => map(iter(items), (arg2) => arg2[0]).min() ?? 0, last = (items) => map(iter(items), (arg3) => arg3[0]).max() ?? 0;
    {
      let value4 = by;
      if (value4 === "created")
        sort_by_key(folders, (arg5) => {
          let items = arg5[1];
          return first(items);
        });
      else if (value4 === "modified")
        sort_by_key(folders, (arg6) => {
          let items = arg6[1];
          return last(items);
        });
      else
        sort_by_key(folders, (arg7) => arg7[0].toLowerCase());
    }
    if (descending)
      folders.reverse();
    return folders;
  }
  function read_export(text) {
    try {
      let value = requireValue(ok(json(text))), list = clone(get(value, "favourites")) ?? value;
      return ok(list);
    } catch (error) {
      return propagate(error);
    }
  }

  class Favourite {
    toJSON() {
      let result = { ...this };
      if (this.media == null)
        delete result.media;
      return result;
    }
    text = "";
    folder = "";
    media = void 0;
  }

  class Favourites {
    host = new Host;
    room = "";
    query = "";
    confirming = void 0;
    reading = void 0;
    $open_room() {
      return clone(this.room);
    }
    $all() {
      return this.host.get("all") ?? [];
    }
    $add(texts, folder) {
      return this.$add_items(collect(map(iter(texts), (text) => [text, void 0])), folder);
    }
    $add_items(items2, folder) {
      let all = this.$all(), added = 0;
      for (let item8 of items(items2)) {
        let text = item8[0], media = item8[1], twice = this.host.boolean("prevent_duplicates") && iter(all).any((kept) => equal(kept.text, text) && equal(kept.media, media));
        if (is_empty(text.trim()) || twice)
          continue;
        all = append(all, Object.assign(new Favourite, { text, folder, media })), added += 1;
      }
      let most = integer(clamp(this.host.integer("most"), 10, 2000)), over = saturating_sub(len(all), most);
      return drain(all, range(0, over)), this.host.put("all", all), this.$draw(), added;
    }
    $send_file(room, favourite) {
      let value9 = favourite.media;
      if (value9 == null)
        return;
      let media = value9;
      {
        let value10 = this.host.ask("media.get", { url: media }, "media");
        if (value10 != null && has(value10, "ok") && (() => {
          let file = value10.ok;
          return is_string(file?.bytes_base64);
        })()) {
          let file = value10.ok;
          post("messages.send", {
            room,
            body: "",
            attachments: [{ name: favourite.text, bytes_base64: file?.bytes_base64 }]
          });
        } else
          toast("Couldn't send the file: Yapfast doesn't hold it any more, so open its message and try again");
      }
    }
    $draw() {
      let all = collect(iter(this.$all()).enumerate()), stored = len(all);
      if (this.host.boolean("newest"))
        all.reverse();
      let query = this.query.trim().toLowerCase(), grouped = Object.create(null);
      for (let item11 of items(all)) {
        let index = item11[0], favourite = item11[1];
        if (is_empty(query) || contains(favourite.text.toLowerCase(), query))
          append(entry(grouped, clone(favourite.folder)).$or_default(), [index, favourite]);
      }
      let folders = sort_folders(collect(iter(grouped)), this.host.string("folder_sort"), equal(this.host.string("folder_order"), "desc")), rows = [row([input("search", "Search favourites", this.query)])];
      if (equal(stored, 0))
        rows = append(rows, row([
          empty_state("star", "Favorite files will show up here!", "Choose Add to favourites in a message's menu, or use /fav.")
        ]));
      else if (is_empty(folders))
        rows = append(rows, row([muted("No files match your search.")]));
      let verb12;
      if (equal(this.host.string("click"), "send"))
        verb12 = "Send";
      else
        verb12 = "Insert";
      for (let item13 of items(folders)) {
        let folder = item13[0], items = item13[1], caption = `${folder} · ${len(items)}`, list = map(iter(items).take(60), (arg14) => {
          let index = arg14[0], favourite = arg14[1], value15 = (() => {
            if (favourite.media != null)
              return ["File", "Send"];
            else
              return ["", verb12];
          })(), sub = value15[0], action = value15[1], actions = [small(secondary(`use.${index}`, action))];
          if (this.host.boolean("copy_button"))
            actions = append(actions, ghost(`copy.${index}`, "Copy link"));
          return actions = append(actions, ghost(`del.${index}`, "Remove")), row([
            tip(list_row("", label(favourite.text), sub, !1, actions), clip(favourite.text, 256))
          ]);
        });
        if (rows = extended(rows, group(caption, list)), len(rows) > 40)
          break;
      }
      set_slot("picker.tab", tree(rows));
    }
    $page() {
      let rows = sections(SECTIONS);
      rows = extended(rows, group("Collections", [
        row([
          setting("Import collections", "Adds the favourites of a file made with Export. It replaces the ones you have.", small(secondary("import", "Import")))
        ]),
        row([
          setting("Export collections", "Saves your favourites and their folders as a JSON file.", small(secondary("export", "Export")))
        ]),
        row([
          setting("Reset collections", "Removes every favourite.", small(secondary("reset", "Reset")))
        ])
      ])), set_slot("settings.page", tree(rows));
    }
    $confirm(what, body, button) {
      this.confirming = what, dialog(tree([
        row([title("Are you sure?")]),
        row([text(body)]),
        dialog_buttons(["confirm.cancel", "Nevermind"], ["confirm.ok", button], "danger")
      ]));
    }
    $confirmed() {
      let value16 = take(this.confirming, (v) => this.confirming = void 0);
      if (value16 == null)
        return;
      let what = value16;
      clear_slot("dialog");
      {
        let value17, index;
        if ((value17 = and_then(strip_prefix(what, "del."), (index) => ok(parse(index))), value17 != null) && (index = value17, !0))
          this.$remove(index);
        else if (equal(what, "reset"))
          this.host.put("all", []), this.$draw(), toast("Removed every favourite");
        else if (equal(what, "import"))
          this.$open_import();
      }
    }
    $remove(index) {
      let all = this.$all();
      if (index < len(all))
        remove(all, index), this.host.put("all", all), this.$draw();
    }
    $open_import() {
      this.$ask("files.open", { title: "favourites to import", extensions: ["json"] }, "open");
    }
    $export() {
      let text = to_string({ favourites: this.$all() });
      this.$ask("files.save", { name: "favourites.json", text }, "save");
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      {
        let value19 = [as_str(tag), answer];
        if (value19[0] === "open" && has(value19[1], "ok")) {
          let opened = value19[1].ok;
          {
            let value21 = filter(as_u64(opened?.body), (arg20) => equal(opened?.opened, !0));
            if (value21 == null)
              return;
            let body = value21, bytes = as_u64(opened?.bytes) ?? 0;
            this.reading = body, this.$ask("http.read", { body, offset: 0, length: Math.max(bytes, 1) }, "read");
            return;
          }
        } else if (value19[0] === "read" && has(value19[1], "ok")) {
          let piece = value19[1].ok;
          {
            {
              let body = take(this.reading, (v) => this.reading = void 0);
              if (body != null)
                post("http.release", { body });
            }
            let text = and_then(and_then(as_str(piece?.data_base64), base64_decode), (bytes) => ok(from_utf8(bytes)));
            {
              let value23 = and_then(text, read_export);
              if (value23 != null) {
                let list = value23;
                {
                  let count = len(list);
                  this.host.put("all", list), this.$draw(), toast(`Imported ${count} favourites`);
                }
              } else if (value23 == null)
                toast("Couldn't import: choose a file made with Export collections");
            }
            return;
          }
        } else if (value19[0] === "save" && has(value19[1], "ok")) {
          let saved = value19[1].ok;
          if (equal(saved?.saved, !0))
            toast("Exported your favourites");
          return;
        } else if (value19[0] === "open" || value19[0] === "read" || value19[0] === "save") {
          {
            let body = take(this.reading, (v) => this.reading = void 0);
            if (body != null)
              post("http.release", { body });
          }
          toast("Couldn't read or write the file");
          return;
        }
      }
      if (!equal(tag, "message"))
        return;
      let value25 = answer;
      if (!has(value25, "ok")) {
        toast("That message isn't on screen any more");
        return;
      }
      let message = value25.ok, body = as_str(message?.body) ?? "", found = links(body), items2 = [];
      if (this.host.boolean("files"))
        for (let item26 of items(iter(as_array(message?.attachments)))) {
          let file = item26;
          {
            let value27, name, media;
            if ((value27 = [as_str(file?.name), as_str(file?.media)], value27[0] != null && value27[1] != null) && (name = value27[0], !0) && (media = value27[1], !0))
              items2 = append(items2, [name, media]);
          }
        }
      if (equal(this.host.string("whole"), "text") || is_empty(found) && is_empty(items2)) {
        if (!is_empty(body.trim()))
          items2 = append(items2, [body, void 0]);
      } else
        items2 = extended(items2, map(iter(found), (link) => [link, void 0]));
      let folder = this.host.string("folder"), added = this.$add_items(items2, folder);
      toast((() => {
        if (equal(added, 0))
          return "Already in your favourites";
        else
          return `Added ${added} to ${folder}`;
      })());
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw();
      for (let item28 of items(answers.replies)) {
        let tag = item28[0], answer = item28[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value29;
        if (value29 = event, value29?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $command(_ctx, command) {
      try {
        let what = requireValue(command.options.what), folder = otherwise(map(command.options.folder, to_owned), () => this.host.string("folder")), added = this.$add([what], folder);
        return {
          notice: {
            text: (() => {
              if (equal(added, 0))
                return "Already in your favourites";
              else
                return `Added to ${folder}`;
            })()
          }
        };
      } catch (error) {
        return propagate(error);
      }
    }
    $input(_ctx, input) {
      let value30 = input;
      if (value30?.kind === "menu" && (() => {
        let { action, target } = value30;
        return equal(action, "favourite");
      })()) {
        let { action, target } = value30;
        {
          let id = strip_prefix(target, "e:") ?? target, room = this.$open_room();
          this.$ask("messages.get", { room, message: id }, "message");
        }
      } else if (value30?.kind === "widget" && (() => {
        let { slot, id, value, subject } = value30;
        return equal(slot, "picker.tab");
      })()) {
        let { slot, id, value, subject } = value30;
        {
          if (equal(id, "search")) {
            this.query = value, this.$draw();
            return;
          }
          let value31 = split_once(id, ".");
          if (value31 == null)
            return;
          let what = value31[0], index = value31[1], value32 = parse(index);
          if (failed(value32))
            return;
          let index33 = value32, all = this.$all(), value34 = clone(get(all, index33));
          if (value34 == null)
            return;
          let favourite = value34, room35;
          if (is_empty(subject))
            room35 = this.$open_room();
          else
            room35 = subject;
          {
            let value36 = what;
            if (value36 === "use" && (() => favourite.media != null)())
              this.$send_file(room35, favourite);
            else if (value36 === "use" && (() => equal(this.host.string("click"), "send"))())
              post("messages.send", { room: room35, body: favourite.text });
            else if (value36 === "use")
              post("composer.insert", { room: room35, text: `${favourite.text} ` });
            else if (value36 === "copy")
              post("clipboard.write", { text: favourite.text });
            else if (value36 === "del" && (() => this.host.boolean("skip_confirm"))())
              remove(all, index33), this.host.put("all", all), this.$draw();
            else if (value36 === "del")
              this.$confirm(`del.${index33}`, "This removes the favourite from its folder.", "Remove");
          }
        }
      } else if (value30?.kind === "widget" && (() => {
        let { slot, id } = value30;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value30;
        {
          let value37 = as_str(id);
          if (value37 === "#opened")
            this.$page();
          else if (value37 === "export")
            this.$export();
          else if (value37 === "import" && (() => !is_empty(this.$all()))())
            this.$confirm("import", "Importing collections will overwrite your current collections.", "Import");
          else if (value37 === "import")
            this.$open_import();
          else if (value37 === "reset")
            this.$confirm("reset", "Resetting collections will remove all your collections.", "Reset");
        }
      } else if (value30?.kind === "widget" && (() => {
        let { slot, id } = value30;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value30;
        {
          let value38 = as_str(id);
          if (value38 === "confirm.ok")
            this.$confirmed();
          else if (value38 === "confirm.cancel")
            this.confirming = void 0, clear_slot("dialog");
        }
      } else if (value30?.kind === "dismissed" && (() => {
        let slot = value30.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value30.slot;
        this.confirming = void 0;
      }
    }
  }
  var plugin = new Favourites;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
