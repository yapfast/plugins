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

  // packages/whitelisted-emojis/main.js
  var exports_main = {};
  __export(exports_main, {
    ALLOWED_MARK: () => ALLOWED_MARK,
    Allowed: () => Allowed,
    COMMON: () => COMMON,
    Named: () => Named,
    OPTIONS: () => OPTIONS,
    PICTURES: () => PICTURES,
    SHOWN: () => SHOWN,
    Whitelist: () => Whitelist,
    export_: () => export_,
    import_: () => import_,
    reaction: () => reaction,
    servers_of_rooms: () => servers_of_rooms,
    suggested: () => suggested
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/whitelisted-emojis/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.whitelisted-emojis",
    name: "Whitelisted Emojis",
    version: "1.0.2",
    description: "Adds the ability to disable all emojis in the :emoji suggestions except for a whitelisted set: custom emoji picked from your servers' (one by one or a whole server at once) and Unicode emoji picked from a set or typed in. Right-click a reaction or a server to add or remove its emoji; export and import the list. A port of Equicord's WhitelistedEmojis. Similar: Picker: Emoji.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/whitelisted-emojis",
    source: "https://github.com/yapfast/plugins/tree/main/packages/whitelisted-emojis",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "storage",
        "servers.read",
        "files.save",
        "files.open",
        "ui.modify"
      ]
    },
    menus: [
      {
        target: "emoji",
        label: "Add to or remove from whitelist",
        icon: "smile",
        action: "emoji"
      },
      {
        target: "server",
        label: "Add all guild emojis",
        icon: "plus",
        action: "allow-server"
      },
      {
        target: "server",
        label: "Remove all guild emojis",
        icon: "trash",
        action: "remove-server"
      }
    ],
    settings: [
      {
        key: "unicode",
        type: "bool",
        label: "Default Emojis",
        description: "Hide default Unicode emojis from the emoji suggestions unless whitelisted. Yapfast cannot filter these yet: it suggests all of them.",
        default: !0
      },
      {
        key: "custom",
        type: "bool",
        label: "Server Emojis",
        description: "Hide custom server emojis from the emoji suggestions unless whitelisted. The whitelisted ones are offered as the plugin's own suggestions.",
        default: !0
      },
      {
        key: "disable_toasts",
        type: "bool",
        label: "Disable Toasts",
        description: "Don't show toasts when adding or removing emojis.",
        default: !1
      },
      {
        key: "toasts",
        type: "bool",
        label: "Show Toasts",
        description: "Kept for older versions: moved once into Disable Toasts.",
        default: !0,
        when: {
          show: [
            {
              setting: "unicode",
              is: !0
            },
            {
              setting: "unicode",
              is: !1
            }
          ]
        }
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x, as_slice = to_owned;
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var ok_or = (x, why) => x ?? error(why);
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var contains_key = has, first = (x) => x?.[0];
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  function dedup(x) {
    let i = 0;
    for (let v of x)
      if (!i || !equal(x[i - 1], v))
        x[i++] = v;
    x.length = i;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var from_utf8_lossy = (a) => decodeUtf8(a, !0);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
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
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png");
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }

  // packages/whitelisted-emojis/emoji.js
  var VS16 = "️", ZWJ = "‍", KEYCAP = "⃣";
  function regional(c) {
    return c >= "\uD83C\uDDE6" && c <= "\uD83C\uDDFF";
  }
  function modifier(c) {
    return c >= "\uD83C\uDFFB" && c <= "\uD83C\uDFFF";
  }
  function tag(c) {
    return c >= "\uDB40\uDC20" && c <= "\uDB40\uDC7F";
  }
  function pictographic(c) {
    let n = integer(c);
    return (() => {
      let value1 = n;
      if (value1 >= 8986 && value1 <= 8987 || value1 === 9000 || value1 === 9167 || value1 >= 9193 && value1 <= 9203 || value1 >= 9208 && value1 <= 9210 || value1 >= 9728 && value1 <= 9732 || value1 === 9742 || value1 === 9745 || value1 >= 9748 && value1 <= 9749 || value1 === 9752 || value1 === 9757 || value1 === 9760 || value1 >= 9762 && value1 <= 9763 || value1 === 9766 || value1 === 9770 || value1 >= 9774 && value1 <= 9775 || value1 >= 9784 && value1 <= 9786 || value1 === 9792 || value1 === 9794 || value1 >= 9800 && value1 <= 9811 || value1 >= 9823 && value1 <= 9824 || value1 === 9827 || value1 >= 9829 && value1 <= 9830 || value1 === 9832 || value1 === 9851 || value1 >= 9854 && value1 <= 9855 || value1 >= 9874 && value1 <= 9879 || value1 === 9881 || value1 >= 9883 && value1 <= 9884 || value1 >= 9888 && value1 <= 9889 || value1 === 9895 || value1 >= 9898 && value1 <= 9899 || value1 >= 9904 && value1 <= 9905 || value1 >= 9917 && value1 <= 9918 || value1 >= 9924 && value1 <= 9925 || value1 === 9928 || value1 >= 9934 && value1 <= 9935 || value1 === 9937 || value1 >= 9939 && value1 <= 9940 || value1 >= 9961 && value1 <= 9962 || value1 >= 9968 && value1 <= 9973 || value1 >= 9975 && value1 <= 9978 || value1 === 9981 || value1 === 9986 || value1 === 9989 || value1 >= 9992 && value1 <= 9997 || value1 === 9999 || value1 === 10002 || value1 === 10004 || value1 === 10006 || value1 === 10013 || value1 === 10017 || value1 === 10024 || value1 >= 10035 && value1 <= 10036 || value1 === 10052 || value1 === 10055 || value1 === 10060 || value1 === 10062 || value1 >= 10067 && value1 <= 10069 || value1 === 10071 || value1 >= 10083 && value1 <= 10084 || value1 >= 10133 && value1 <= 10135 || value1 === 10145 || value1 === 10160 || value1 === 10175 || value1 >= 11035 && value1 <= 11036 || value1 === 11088 || value1 === 11093 || value1 === 126980 || value1 === 127183 || value1 >= 127344 && value1 <= 127345 || value1 >= 127358 && value1 <= 127359 || value1 === 127374 || value1 >= 127377 && value1 <= 127386 || value1 >= 127489 && value1 <= 127490 || value1 === 127514 || value1 === 127535 || value1 >= 127538 && value1 <= 127546 || value1 >= 127568 && value1 <= 127569 || value1 >= 127744 && value1 <= 127994 || value1 >= 128000 && value1 <= 128591 || value1 >= 128640 && value1 <= 128767 || value1 >= 128992 && value1 <= 129023 || value1 >= 129280 && value1 <= 129535 || value1 >= 129648 && value1 <= 129791)
        return !0;
      else
        return !1;
    })();
  }
  function text_default(c) {
    let n = integer(c);
    return (() => {
      let value2 = n;
      if (value2 === 169 || value2 === 174 || value2 === 8252 || value2 === 8265 || value2 === 8482 || value2 === 8505 || value2 >= 8596 && value2 <= 8601 || value2 >= 8617 && value2 <= 8618 || value2 === 9410 || value2 >= 9642 && value2 <= 9643 || value2 === 9654 || value2 === 9664 || value2 >= 9723 && value2 <= 9726 || value2 >= 10548 && value2 <= 10549 || value2 >= 11013 && value2 <= 11015 || value2 === 12336 || value2 === 12349 || value2 === 12951 || value2 === 12953)
        return !0;
      else
        return !1;
    })();
  }
  function custom_at(text) {
    try {
      let rest = requireValue(strip_prefix(text, "<")), rest3 = requireValue(otherwise(strip_prefix(rest, "a:"), () => strip_prefix(rest, ":"))), name_end = requireValue(find(rest3, ":")), name = rest3.slice(0, name_end);
      if (is_empty(name) || len(name) > 64 || !bytes(name).all((b) => is_ascii_alphanumeric(b) || equal(b, 95) || equal(b, 126)))
        return;
      let after = rest3.slice(name_end + 1, void 0), id_end = requireValue(find(after, ">")), id = after.slice(0, id_end);
      if (is_empty(id) || len(id) > 21 || !bytes(id).all((b) => is_ascii_digit(b)))
        return;
      return [len(text) - len(after) + id_end + 1, id, split(name, "~").next() ?? name];
    } catch (error) {
      return propagate(error);
    }
  }
  function unicode_at(chars, at) {
    let c = chars[at], next = get(chars, at + 1);
    if (regional(c))
      return (() => {
        if (is_some_and(next, regional))
          return 2;
        else
          return 0;
      })();
    if (is_ascii_digit(c) || equal(c, "#") || equal(c, "*"))
      return (() => {
        let value4 = [next, get(chars, at + 2)];
        if (value4[0] != null && value4[0] === KEYCAP)
          return 2;
        else if (value4[0] != null && value4[0] === VS16 && value4[1] != null && value4[1] === KEYCAP)
          return 3;
        else
          return 0;
      })();
    if (!(pictographic(c) || text_default(c) && equal(next, VS16)))
      return 0;
    let end = at + 1;
    while (!0) {
      let value5 = get(chars, end);
      if (value5 != null && (() => {
        let c6 = value5;
        return equal(c6, VS16) || modifier(c6) || tag(c6);
      })()) {
        let c6 = value5;
        end += 1;
      } else if (value5 != null && value5 === ZWJ && (() => is_some_and(get(chars, end + 1), (arg7) => {
        let c8 = arg7;
        return pictographic(c8) || text_default(c8);
      }))())
        end += 2;
      else
        break;
    }
    return end - at;
  }
  function scan(text) {
    let found = [], chars = collect(char_indices(text)), only = collect(map(iter(chars), (arg9) => arg9[1])), index = 0;
    while (index < len(chars)) {
      let value10 = chars[index], byte = value10[0], c = value10[1];
      {
        let value11, length, id, name;
        if (equal(c, "<") && (value11 = custom_at(text.slice(byte, void 0)), value11 != null) && (length = value11[0], !0) && (id = value11[1], !0) && (name = value11[2], !0)) {
          found = append(found, { variant: "Custom", ...{ id, name } });
          let end = byte + length;
          while (index < len(chars) && chars[index][0] < end)
            index += 1;
          continue;
        }
      }
      let taken = unicode_at(only, index);
      if (taken > 0)
        found = append(found, {
          variant: "Unicode",
          data: joinText(iter(only.slice(index, index + taken)))
        }), index += taken;
      else
        index += 1;
    }
    return found;
  }
  function base(emoji) {
    return joinText(filter(chars(emoji), (arg12) => {
      let c = arg12;
      return !equal(c, VS16) && !modifier(c);
    }));
  }
  function unicode_in(text) {
    let out = [];
    for (let item13 of items(scan(text))) {
      let found = item13;
      {
        let value14, emoji;
        if ((value14 = found, value14?.variant === "Unicode") && (emoji = value14.data, !0) && !contains(out, emoji))
          out = append(out, emoji);
      }
    }
    return out;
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

  // kit/request.js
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // kit/picker.js
  var SUGGESTIONS = 512;
  function suggestions(items) {
    let items1 = collect(filter(iter(items), (item) => item.$usable()).take(SUGGESTIONS));
    return Request.new_("ui.set_suggestions", { items: items1 });
  }

  class PickerOptions {
    toJSON() {
      let result = { ...this };
      if (this.gif_pick == null)
        delete result.gif_pick;
      if (this.sticker_pick == null)
        delete result.sticker_pick;
      if (this.hide_unavailable == null)
        delete result.hide_unavailable;
      if (is_empty(this.hide_servers))
        delete result.hide_servers;
      if (this.suggest == null)
        delete result.suggest;
      if (this.favourites_first == null)
        delete result.favourites_first;
      if (this.gif_tab == null)
        delete result.gif_tab;
      return result;
    }
    gif_pick = void 0;
    sticker_pick = void 0;
    hide_unavailable = void 0;
    hide_servers = [];
    suggest = void 0;
    favourites_first = void 0;
    gif_tab = void 0;
    static SERVERS = 512;
    static new_() {
      return new PickerOptions;
    }
    $gif_pick(pick) {
      return this.gif_pick = enumName(pick), this;
    }
    $sticker_pick(pick) {
      return this.sticker_pick = enumName(pick), this;
    }
    $hide_unavailable(hide) {
      return this.hide_unavailable = hide, this;
    }
    $hide_servers(servers) {
      return this.hide_servers = collect(filter(map(iter(servers), (server) => server.trim()), (server) => !is_empty(server) && len(server) <= 128).take(PickerOptions.SERVERS)), this;
    }
    $suggest(suggest) {
      return this.suggest = enumName(suggest), this;
    }
    $favourites_first(first) {
      return this.favourites_first = first, this;
    }
    $gif_tab_favourites(favourites) {
      return this.gif_tab = (() => {
        if (favourites)
          return "favourites";
        else
          return "trending";
      })(), this;
    }
    $request() {
      return Request.new_("ui.picker_options", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  class Suggestion {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.detail))
        delete result.detail;
      return result;
    }
    name = "";
    insert = "";
    detail = "";
    static NAME_CHARS = 32;
    static INSERT_CHARS = 2000;
    static DETAIL_CHARS = 64;
    static new_(name, insert) {
      let name2 = joinText(filter(chars(trim_matches(name.trim(), ":")), (c) => is_ascii_alphanumeric(c) || contains("_+-", c)).take(Suggestion.NAME_CHARS));
      return Object.assign(new Suggestion, {
        name: name2,
        insert: joinText(chars(insert).take(Suggestion.INSERT_CHARS)),
        detail: ""
      });
    }
    $detail(detail) {
      return this.detail = clip(detail.trim(), Suggestion.DETAIL_CHARS), this;
    }
    $usable() {
      return chars(this.name).count() >= 2 && !is_empty(this.insert);
    }
  }

  // kit/settings.js
  function marker(old, new_) {
    return `kit.migrated.${old}.${new_}`;
  }
  function migrate(host, old_key, new_key, convert) {
    let mark = marker(old_key, new_key);
    {
      let value2 = read("storage.get", mark);
      if (value2?.variant === "Value" && value2.data === null)
        ;
      else if (value2?.variant === "Value")
        return "Nothing";
      else if (value2 === "Later")
        return "Later";
    }
    let old3;
    if (host.declares(old_key)) {
      let value4 = read("settings.get", old_key);
      if (value4?.variant === "Value" && (() => {
        let value = value4.data;
        return equal(value, host.default_of(old_key));
      })()) {
        let value = value4.data;
        old3 = null;
      } else if (value4?.variant === "Value")
        old3 = value4.data;
      else if (value4 === "Later")
        return "Later";
    } else {
      let value5 = read("storage.get", old_key);
      if (value5?.variant === "Value")
        old3 = value5.data;
      else if (value5 === "Later")
        return "Later";
    }
    let as_setting = host.declares(new_key) && !(() => {
      let value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget"))
        return !0;
      else
        return !1;
    })(), outcome7;
    {
      let value8 = [old3 == null, convert_value(old3, convert)];
      if (value8[0] === !0 || value8[0] === !1 && value8[1] == null)
        outcome7 = "Nothing";
      else if (value8[0] === !1 && value8[1] != null && (() => {
        let new_ = value8[1];
        return as_setting;
      })()) {
        let new_ = value8[1];
        {
          let value9 = read("settings.get", new_key);
          if (value9?.variant === "Value" && (() => {
            let now = value9.data;
            return now != null && !equal(now, host.default_of(new_key));
          })()) {
            let now = value9.data;
            outcome7 = "Kept";
          } else if (value9?.variant === "Value")
            host.set(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value9 === "Later")
            return "Later";
        }
      } else if (value8[0] === !1 && value8[1] != null) {
        let new_ = value8[1];
        {
          let value10 = read("storage.get", new_key);
          if (value10?.variant === "Value" && value10.data === null)
            host.put(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value10?.variant === "Value")
            outcome7 = "Kept";
          else if (value10 === "Later")
            return "Later";
        }
      }
    }
    return host.put(mark, !0), outcome7;
  }
  function convert_value(old, convert) {
    if (old == null)
      return;
    else
      return filter(convert(old), (new_) => new_ != null);
  }
  function read(method, key) {
    let value11 = call_send(method, { key });
    if (!failed(value11) && has(value11, "ok"))
      return { variant: "Value", data: value11.ok };
    else if (!failed(value11) && has(value11, "pending"))
      return "Later";
    else
      return { variant: "Value", data: null };
  }

  // packages/whitelisted-emojis/main.js
  var COMMON = [
    "\uD83D\uDE02",
    "\uD83D\uDE2D",
    "❤️",
    "\uD83D\uDC4D",
    "\uD83D\uDC4E",
    "\uD83D\uDE4F",
    "\uD83D\uDE0A",
    "\uD83D\uDE0D",
    "\uD83E\uDD7A",
    "\uD83D\uDE05",
    "\uD83E\uDD23",
    "\uD83D\uDE0E",
    "\uD83D\uDE22",
    "\uD83D\uDE21",
    "\uD83D\uDD25",
    "✨",
    "\uD83D\uDC80",
    "\uD83D\uDC40",
    "\uD83C\uDF89",
    "\uD83D\uDCAF",
    "✅",
    "❌",
    "\uD83D\uDC4B",
    "\uD83E\uDD14",
    "\uD83D\uDE33",
    "\uD83D\uDE44",
    "\uD83D\uDE34",
    "\uD83E\uDD70",
    "\uD83D\uDE18",
    "\uD83D\uDC96",
    "\uD83E\uDEE1",
    "\uD83E\uDD37"
  ], SHOWN = 80, OPTIONS = 64, ALLOWED_MARK = " · allowed", PICTURES = 4000;
  function suggested(list) {
    let out = [];
    for (let item1 of items(filter(iter(list), (entry) => !is_empty(entry.id)))) {
      let entry = item1, insert = `<${(() => {
        if (entry.animated)
          return "a";
        else
          return "";
      })()}:${entry.name}:${entry.id}>`, suggestion = Suggestion.new_(entry.name, insert).$detail(entry.server_name);
      if (suggestion.$usable() && !iter(out).any((known) => equal(known.insert, suggestion.insert)))
        out = append(out, suggestion);
    }
    return out;
  }
  function reaction(key) {
    let key2 = key.trim();
    {
      let value3, id, name;
      if ((value3 = iter(scan(key2)).next(), value3 != null && value3?.variant === "Custom") && (id = value3.id, !0) && (name = value3.name, !0)) {
        let animated = starts_with(key2, "<a:");
        return Object.assign(Allowed.custom(id, name, "", ""), { animated });
      }
    }
    {
      let value4, name, id;
      if ((value4 = rsplit_once(trim_start_matches(key2, "a:"), ":"), value4 != null) && (name = value4[0], !0) && (id = value4[1], !0) && !is_empty(id) && bytes(id).all((b) => is_ascii_digit(b)))
        return Object.assign(Allowed.custom(id, name, "", ""), { animated: starts_with(key2, "a:") });
    }
    return map(iter(unicode_in(key2)).next(), (text) => Allowed.unicode(text));
  }
  function import_(text) {
    try {
      let value = requireValue(map_err(json(text), (error) => `it isn't JSON: ${error}`)), items2 = requireValue(ok_or(as_array(value?.emojis), "it has no `emojis` list")), out = [];
      for (let item5 of items(items2)) {
        let item = item5, surrogates = as_str(item?.surrogates) ?? as_str(item?.text) ?? "", id = as_str(item?.id) ?? "", entry6;
        if (!is_empty(surrogates))
          entry6 = Object.assign(Allowed.unicode(surrogates), { name: as_str(item?.name) ?? "" });
        else if (!is_empty(id) && bytes(id).all((b) => is_ascii_digit(b)))
          entry6 = Object.assign(Allowed.custom(id, as_str(item?.name) ?? "emoji", as_str(item?.guildId) ?? as_str(item?.server) ?? "", as_str(item?.guildName) ?? ""), { animated: as_bool(item?.animated) ?? !1 });
        else
          continue;
        if (!iter(out).any((known) => known.$same(entry6)))
          out = append(out, entry6);
      }
      return out;
    } catch (error) {
      return propagate(error);
    }
  }
  function export_(list) {
    let emojis = collect(map(iter(list), (entry) => {
      if (is_empty(entry.id))
        return { type: "emoji", id: "", name: entry.name, surrogates: entry.text };
      else
        return {
          type: "emoji",
          id: entry.id,
          name: entry.name,
          guildId: entry.server,
          guildName: entry.server_name,
          animated: entry.animated
        };
    }));
    return json_to_string_pretty({ emojis }) ?? "";
  }
  function servers_of_rooms(rooms) {
    let servers = [];
    for (let item7 of items(rooms)) {
      let value8 = as_str(item7?.server);
      if (value8 == null)
        continue;
      let server = value8;
      if (equal(server, "@me") || iter(servers).any((entry) => equal(entry.id, server)))
        continue;
      let names = collect(filter(iter(rooms), (other) => equal(other?.server, server)).filter_map((other) => as_str(other?.name))), name9;
      {
        let value10 = len(names);
        if (value10 === 0)
          name9 = `Server ${server}`;
        else if (value10 === 1 || value10 === 2)
          name9 = `Server · ${collect(map(iter(names), (name) => `#${name}`)).join(", ")}`;
        else {
          let more = value10;
          name9 = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
        }
      }
      servers = append(servers, Object.assign(new Named, { id: server, name: name9 }));
    }
    return servers;
  }

  class Allowed {
    id = "";
    name = "";
    text = "";
    server = "";
    server_name = "";
    animated = !1;
    static custom(id, name, server, server_name) {
      return Object.assign(new Allowed, { id, name, server, server_name });
    }
    static unicode(text) {
      return Object.assign(new Allowed, { text });
    }
    $same(other) {
      if (is_empty(this.id) && is_empty(other.id))
        return equal(base(this.text), base(other.text));
      else
        return equal(this.id, other.id);
    }
  }

  class Named {
    id = "";
    name = "";
  }

  class Whitelist {
    host = new Host;
    list = [];
    servers = [];
    emojis = Object.create(null);
    moving = [];
    chosen = Object.create(null);
    finding = Object.create(null);
    typed = "";
    pictures = Object.create(null);
    page_open = !1;
    reading = void 0;
    $apply() {
      if (this.host.boolean("custom"))
        PickerOptions.new_().$suggest("Unicode").$send(), suggestions(suggested(this.list)).$done();
      else
        PickerOptions.new_().$send(), suggestions([]).$done();
    }
    $toast(text) {
      if (!this.host.boolean("disable_toasts"))
        toast(text);
    }
    $save() {
      let list = clone(this.list);
      if (this.host.put("list", list), this.$apply(), this.page_open)
        this.$draw_page();
    }
    $add_many(entries) {
      let added = 0;
      for (let item11 of items(entries)) {
        let entry = item11;
        if (!iter(this.list).any((known) => known.$same(entry)))
          this.list = append(this.list, entry), added += 1;
      }
      return added;
    }
    $migrate_toasts() {
      migrate(this.host, "toasts", "disable_toasts", (old) => map(as_bool(old), (show) => !show));
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $server_name(id) {
      return otherwise(map(find(iter(this.servers), (server) => equal(server.id, id)), (server) => clone(server.name)), () => `Server ${id}`);
    }
    $details(server, tag) {
      this.$ask("servers.details", { server }, `${tag}:${server}`);
    }
    $reply(tag, answer) {
      try {
        if (equal(tag, "servers") && (() => {
          if (answer === "unsupported")
            return !0;
          else
            return !1;
        })()) {
          this.$ask("rooms.list", { limit: 400 }, "rooms");
          return;
        }
        if (equal(tag, "opened") || equal(tag, "read")) {
          this.$import_reply(tag, answer);
          return;
        }
        if (equal(tag, "saved")) {
          {
            let value14 = answer;
            if (has(value14, "ok") && (() => {
              let value = value14.ok;
              return equal(value?.saved, !0);
            })()) {
              let value = value14.ok;
              this.$toast("Successfully exported emojis");
            } else if (has(value14, "ok"))
              ;
            else if (has(value14, "denied") || has(value14, "error")) {
              let reason = value14.error?.message ?? value14.denied?.reason;
              toast(`Couldn't export: ${reason}`);
            } else
              toast("Couldn't export: this Yapfast can't save files");
          }
          return;
        }
        let value15;
        {
          let value16 = answer;
          if (has(value16, "ok"))
            value15 = value16.ok;
          else if (has(value16, "denied") || has(value16, "error")) {
            let reason = value16.error?.message ?? value16.denied?.reason;
            if (starts_with(tag, "allow:"))
              toast(`Couldn't read that server's emoji: ${reason}`);
            return;
          } else
            return;
        }
        {
          let value17 = tag;
          if (value17 === "servers") {
            this.servers = collect(iter(as_array(value15)).filter_map((server) => {
              try {
                return Object.assign(new Named, {
                  id: requireValue(as_str(server?.id)),
                  name: as_str(server?.name) ?? "Server"
                });
              } catch (error) {
                return propagate(error);
              }
            })), sort_by_key(this.servers, (server) => server.name.toLowerCase());
            for (let item18 of items(iter(as_array(value15)))) {
              let server = item18;
              this.$keep_picture(as_str(server?.id), as_str(server?.icon));
            }
          } else if (value17 === "rooms")
            this.servers = servers_of_rooms(map(as_array(value15), as_slice) ?? []);
          else {
            let value19 = split_once(tag, ":");
            if (value19 == null)
              return;
            let kind = value19[0], server = value19[1], list = collect(iter(as_array(value15?.emojis)).filter_map((emoji) => {
              try {
                return [requireValue(as_str(emoji?.id)), as_str(emoji?.name) ?? "emoji"];
              } catch (error) {
                return propagate(error);
              }
            }));
            insert(this.emojis, server, clone(list));
            for (let item20 of items(iter(as_array(value15?.emojis)))) {
              let emoji = item20;
              {
                let value21, id;
                if ((value21 = [as_str(emoji?.id), as_bool(emoji?.animated)], value21[0] != null && value21[1] != null && value21[1] === !0) && (id = value21[0], !0))
                  insert(this.moving, id);
              }
            }
            for (let item22 of items(iter(as_array(value15?.emojis)))) {
              let emoji = item22;
              this.$keep_picture(as_str(emoji?.id), as_str(emoji?.url));
            }
            let server_name = this.$server_name(server);
            {
              let value23 = kind;
              if (value23 === "allow") {
                let added = this.$add_many(collect(map(iter(list), (arg24) => {
                  let id = arg24[0], name = arg24[1];
                  return Object.assign(Allowed.custom(id, name, server, server_name), {
                    animated: contains(this.moving, id)
                  });
                })));
                this.$toast(`Added ${added} emojis to the list, ${len(list) - added} already in the list`), this.$save();
                return;
              } else if (value23 === "remove") {
                let before = len(this.list), ids = unique(map(iter(list), (arg25) => arg25[0]));
                retain(this.list, (entry) => !equal(entry.server, server) && !contains(ids, entry.id)), this.$toast(`Removed ${before - len(this.list)} emojis from the list`), this.$save();
                return;
              }
            }
          }
        }
        if (this.page_open)
          this.$draw_page();
      } catch (error) {
        return propagate(error);
      }
    }
    $import_reply(tag, answer) {
      let value26;
      {
        let value27 = answer;
        if (has(value27, "ok"))
          value26 = value27.ok;
        else if (value27 === "unsupported") {
          toast("Couldn't import: this Yapfast can't open files for plugins yet"), this.reading = void 0;
          return;
        } else if (has(value27, "denied") || has(value27, "error")) {
          let reason = value27.error?.message ?? value27.denied?.reason;
          toast(`Couldn't import: ${reason}`), this.reading = void 0;
          return;
        } else if (has(value27, "pending"))
          return;
      }
      if (equal(tag, "opened")) {
        if (!equal(value26?.opened, !0))
          return;
        let value28 = as_u64(value26?.body);
        if (value28 == null)
          return;
        let body = value28;
        this.reading = [body, []], this.$read_more();
        return;
      }
      let value29 = take(this.reading, (v) => this.reading = void 0);
      if (value29 == null)
        return;
      let body = value29[0], bytes = value29[1], piece = and_then(as_str(value26?.data_base64), base64_decode) ?? "";
      if (extend_from_slice(bytes, piece), equal(value26?.eof, !0) || is_empty(piece)) {
        post("http.release", { body });
        {
          let value30 = import_(from_utf8_lossy(bytes));
          if (!failed(value30)) {
            let list = value30;
            this.list = list, this.$toast("Successfully imported emojis"), this.$save();
          } else if (failed(value30)) {
            let why = value30.failure;
            toast(`Failed to import emojis: ${why}`);
          }
        }
        return;
      }
      this.reading = [body, bytes], this.$read_more();
    }
    $read_more() {
      let value31 = this.reading;
      if (value31 == null)
        return;
      let body = value31[0], bytes = value31[1], payload = { body, offset: len(bytes), length: 524288 };
      this.$ask("http.read", payload, "read");
    }
    $open_page() {
      this.page_open = !0, this.$ask("servers.list", {}, "servers"), this.$draw_page();
    }
    $offered_servers() {
      let find = map(get(this.finding, "server"), (find) => find.trim().toLowerCase()) ?? "", matching = collect(clone(filter(iter(this.servers), (server) => is_empty(find) || contains(server.name.toLowerCase(), find)))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $offered_emojis(server) {
      let find = map(get(this.finding, "emoji"), (find) => trim_matches(find.trim(), ":").toLowerCase()) ?? "", matching = collect(clone(filter(iter(get(this.emojis, server)), (arg32) => {
        let name = arg32[1];
        return is_empty(find) || contains(name.toLowerCase(), find);
      }))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $search_rows(key, more, what) {
      let finding = clone(get(this.finding, key)) ?? "", rows = [];
      if (more > 0 || !is_empty(finding))
        rows = append(rows, row([input(`find.${key}`, `Search for ${what}`, finding)]));
      if (more > 0)
        rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      return rows;
    }
    $picked_server() {
      try {
        let label = clone(get(this.chosen, "server")), servers = this.$offered_servers()[0], server = requireValue(otherwise(and_then(label, (label34) => clone(find(iter(servers), (server) => equal(server.name, label34)))), () => clone(first(servers))));
        if (!contains_key(this.emojis, server.id))
          insert(this.emojis, clone(server.id), []), this.$details(server.id, "emojis");
        return server;
      } catch (error) {
        return propagate(error);
      }
    }
    $keep_picture(id, picture) {
      let value35 = [id, picture];
      if (!(value35[0] != null && value35[1] != null))
        return;
      let id36 = value35[0], picture37 = value35[1];
      if (starts_with(picture37, "https://") && (len(this.pictures) < PICTURES || contains_key(this.pictures, id36)))
        insert(this.pictures, id36, picture37);
    }
    $picture(id) {
      return clone(get(this.pictures, id)) ?? "";
    }
    static group_head(name, id) {
      return row([heading(name), at_end(small(secondary(id, "Remove all")))]);
    }
    $emoji_item(index, entry) {
      let value39 = (() => {
        if (is_empty(entry.id))
          return ["", clone(entry.text)];
        else {
          let known = this.$picture(entry.id), picture38;
          if (is_empty(known))
            picture38 = `${discord_emoji_url(entry.id, !1)}?size=64`;
          else
            picture38 = known;
          return [picture38, clone(entry.name)];
        }
      })(), picture = value39[0], name = value39[1];
      return list_row(picture, name, "", !1, [ghost(`rm.${index}`, "Remove")]);
    }
    $draw_page() {
      let rows = [row([settings_form(["unicode", "custom", "disable_toasts"])])], shown = 0, defaults = collect(filter(iter(this.list).enumerate(), (arg40) => {
        let entry = arg40[1];
        return is_empty(entry.server);
      })), groups = Object.create(null);
      for (let item42 of items(filter(iter(this.list).enumerate(), (arg41) => {
        let entry = arg41[1];
        return !is_empty(entry.server);
      }))) {
        let index = item42[0], entry2 = item42[1];
        append(entry(groups, clone(entry2.server)).$or_default(), [index, entry2]);
      }
      let sections = [];
      if (!is_empty(defaults))
        sections = append(sections, ["Default emojis", "rmgroup.default", defaults]);
      for (let item43 of items(iter(groups).enumerate())) {
        let group = item43[0], server = item43[1][0], entries = item43[1][1], name = otherwise(map(find(iter(entries), (arg45) => {
          let entry = arg45[1];
          return !is_empty(entry.server_name);
        }), (arg44) => {
          let entry = arg44[1];
          return clone(entry.server_name);
        }), () => this.$server_name(server));
        sections = append(sections, [`${name} emojis`, `rmgroup.${group}`, entries]);
      }
      for (let item46 of items(sections)) {
        let name = item46[0], remove_all = item46[1], entries = item46[2], room = saturating_sub(SHOWN, shown), cells = collect(map(iter(entries).take(room), (arg47) => {
          let index = arg47[0], entry = arg47[1];
          return this.$emoji_item(index, entry);
        }));
        if (shown += len(cells), rows = append(rows, Whitelist.group_head(name, remove_all)), rows = extended(rows, map(iter(cells), (cell) => row([cell]))), len(entries) > room)
          rows = append(rows, row([muted(`${len(entries) - room} more`)]));
      }
      if (is_empty(this.list))
        rows = append(rows, row([
          empty_state("image", "No emojis in the whitelist", "Add them below, or from a reaction's or a server's menu.")
        ]));
      rows = append(rows, end_buttons([
        secondary("export", "Export emojis"),
        secondary("import", "Import emojis"),
        secondary("reset", "Reset emojis")
      ]));
      let custom = [], value48 = this.$offered_servers(), servers = value48[0], more_servers = value48[1];
      custom = extended(custom, this.$search_rows("server", more_servers, "a server"));
      {
        let value49 = this.$picked_server();
        if (value49 == null && (() => is_empty(this.servers))())
          custom = append(custom, row([
            muted("Your servers load here. You can also right-click a server for Add all guild emojis, or a reaction to add or remove it.")
          ]));
        else if (value49 == null)
          custom = append(custom, row([muted("No server matches the search.")]));
        else if (value49 != null) {
          let server = value49;
          {
            let options = collect(map(iter(servers), (server50) => [clone(server50.name), this.$picture(server50.id)]));
            custom = append(custom, row([
              setting("Server", "", picker_with_icons("pick.server", "", options, server.name))
            ]));
            let value51 = this.$offered_emojis(server.id), emojis = value51[0], more_emoji = value51[1];
            if (custom = extended(custom, this.$search_rows("emoji", more_emoji, "an emoji")), is_empty(emojis)) {
              let searched = is_some_and(get(this.finding, "emoji"), (find) => !is_empty(find.trim()));
              custom = append(custom, row([
                muted((() => {
                  if (searched)
                    return "No emoji matches the search.";
                  else
                    return "No custom emoji in this server, or they are still loading.";
                })())
              ]));
            } else {
              let options54 = collect(map(iter(emojis), (arg52) => {
                let id = arg52[0], name = arg52[1], mark53;
                if (iter(this.list).any((entry) => equal(entry.id, id)))
                  mark53 = ALLOWED_MARK;
                else
                  mark53 = "";
                return [`:${name}:${mark53}`, this.$picture(id)];
              })), chosen = otherwise(clone(filter(get(this.chosen, "emoji"), (label) => iter(options54).any((arg55) => {
                let name = arg55[0];
                return equal(name, label);
              }))), () => clone(options54[0][0]));
              custom = append(custom, row([
                setting_with("Emoji", "", [
                  picker_with_icons("pick.emoji", "", options54, chosen),
                  small(secondary("add.emoji", "Add"))
                ])
              ]));
            }
            custom = append(custom, row([
              setting_with("All guild emojis", "", [
                small(secondary("remove.server", "Remove all")),
                small(secondary("add.server", "Add all"))
              ])
            ]));
          }
        }
      }
      rows = extended(rows, group("Add custom emojis", custom));
      let picks = collect(map(filter(iter(COMMON).enumerate(), (arg57) => {
        let text = arg57[1];
        return !iter(this.list).any((entry) => is_empty(entry.id) && equal(base(entry.text), base(text)));
      }), (arg56) => {
        let index = arg56[0], text = arg56[1];
        return tip(small(ghost(`common.${index}`, text)), "Add to Whitelist");
      })), unicode_rows = [];
      if (!is_empty(picks))
        unicode_rows = append(unicode_rows, row([grid(8, picks)]));
      unicode_rows = append(unicode_rows, row([
        input("typed", "Type or paste emoji", this.typed),
        small(secondary("add.typed", "Add these"))
      ])), rows = extended(rows, group("Add Unicode emojis", unicode_rows)), set_slot("settings.page", tree(rows));
    }
    $confirm(body, yes) {
      dialog(tree([
        row([title("Are you sure?")]),
        row([text(body)]),
        dialog_buttons(["confirm.cancel", "Cancel"], yes, "danger")
      ]));
    }
    $page_input(id, value) {
      {
        let value58 = id;
        if (value58 === "#opened")
          return this.$open_page();
        else if (value58 === "find.server" || value58 === "find.emoji")
          insert(this.finding, trim_start_matches(id, "find."), value);
        else if (value58 === "pick.server")
          insert(this.chosen, "server", value), remove(this.chosen, "emoji");
        else if (value58 === "pick.emoji") {
          insert(this.chosen, "emoji", value);
          return;
        } else if (value58 === "typed") {
          this.typed = value;
          return;
        } else if (value58 === "add.emoji") {
          let value59 = this.$picked_server();
          if (value59 == null)
            return;
          let server = value59, emojis = this.$offered_emojis(server.id)[0], chosen = map(get(this.chosen, "emoji"), (label) => trim_matches(trim_end_matches(label, ALLOWED_MARK), ":")), value62 = otherwise(and_then(chosen, (name) => clone(find(iter(emojis), (arg61) => {
            let n = arg61[1];
            return equal(n, name);
          }))), () => clone(first(emojis)));
          if (value62 == null)
            return;
          let emoji = value62[0], name = value62[1];
          if (this.$add_many([
            Object.assign(Allowed.custom(emoji, name, server.id, server.name), {
              animated: contains(this.moving, emoji)
            })
          ]) > 0)
            this.$toast(`Added ":${name}:" to the list`);
          else
            this.$toast(`":${name}:" is already in the list`);
          return this.$save();
        } else if (value58 === "add.server" || value58 === "remove.server") {
          let value63 = this.$picked_server();
          if (value63 == null)
            return;
          let server = value63, kind64;
          if (equal(id, "add.server"))
            kind64 = "allow";
          else
            kind64 = "remove";
          return this.$details(server.id, kind64);
        } else if (value58 === "add.typed") {
          let found = unicode_in(this.typed);
          if (is_empty(found)) {
            toast("Couldn't allow them: there's no emoji in what you typed");
            return;
          }
          let added = this.$add_many(collect(map(iter(found), (text) => Allowed.unicode(text))));
          return this.$toast(`Added ${added} emojis to the list, ${len(found) - added} already in the list`), this.typed = clear(this.typed), this.$save();
        } else if (value58 === "export") {
          let text = export_(this.list);
          {
            let answer = this.host.ask("files.save", { name: "whitelisted-emojis.json", text }, "saved");
            if (answer != null)
              this.$reply("saved", answer);
          }
          return;
        } else if (value58 === "import")
          return this.$confirm("This will overwrite your current whitelist.", ["import.yes", "Import"]);
        else if (value58 === "reset")
          return this.$confirm("This will remove all emojis from your whitelist.", ["reset.yes", "Reset"]);
        else if (value58 === "confirm.cancel")
          return clear_slot("dialog");
        else if (value58 === "import.yes") {
          clear_slot("dialog"), this.$ask("files.open", { title: "Import Emojis", extensions: ["json"] }, "opened");
          return;
        } else if (value58 === "reset.yes")
          return clear_slot("dialog"), this.list = clear(this.list), this.$toast("Reset emojis"), this.$save();
        else {
          {
            let value66, index;
            if ((value66 = and_then(strip_prefix(id, "rm."), (n) => ok(parse(n))), value66 != null) && (index = value66, !0)) {
              if (index < len(this.list)) {
                let gone = remove(this.list, index);
                this.$toast(`Removed "${(() => {
                  if (is_empty(gone.id))
                    return gone.text;
                  else
                    return `:${gone.name}:`;
                })()}" from the list`);
              }
              return this.$save();
            }
          }
          {
            let group = strip_prefix(id, "rmgroup.");
            if (group != null) {
              let before = len(this.list);
              if (equal(group, "default"))
                retain(this.list, (entry) => !is_empty(entry.server));
              else {
                let value68, group69;
                if ((value68 = parse(group), !failed(value68)) && (group69 = value68, !0)) {
                  let servers = collect(map(filter(iter(this.list), (entry) => !is_empty(entry.server)), (entry) => clone(entry.server)));
                  servers.sort(), dedup(servers);
                  {
                    let server = clone(get(servers, group69));
                    if (server != null)
                      retain(this.list, (entry) => !equal(entry.server, server));
                  }
                }
              }
              return this.$toast(`Removed ${before - len(this.list)} emojis from the list`), this.$save();
            }
          }
          {
            let value71, index;
            if ((value71 = and_then(strip_prefix(id, "common."), (n) => ok(parse(n))), value71 != null) && (index = value71, !0)) {
              let value72 = get(COMMON, index);
              if (value72 == null)
                return;
              let text = value72, entry = Allowed.unicode(text);
              {
                let value73, at;
                if ((value73 = iter(this.list).position((known) => known.$same(entry)), value73 != null) && (at = value73, !0))
                  remove(this.list, at);
                else
                  this.list = append(this.list, entry);
              }
              return this.$save();
            }
          }
          return;
        }
      }
      this.$draw_page();
    }
    $menu(action, target) {
      let value74 = action;
      if (value74 === "emoji") {
        let value75 = reaction(target);
        if (value75 == null) {
          toast("Couldn't read that emoji");
          return;
        }
        let entry = value75;
        entry.animated ||= contains(this.moving, entry.id);
        let label76;
        if (is_empty(entry.id))
          label76 = clone(entry.text);
        else
          label76 = `:${entry.name}:`;
        {
          let value77, at;
          if ((value77 = iter(this.list).position((known) => known.$same(entry)), value77 != null) && (at = value77, !0))
            remove(this.list, at), this.$toast(`Removed "${label76}" from the list`);
          else
            this.list = append(this.list, entry), this.$toast(`Added "${label76}" to the list`);
        }
        this.$save();
      } else if (value74 === "allow-server") {
        let server = discord_id(target) ?? target;
        this.$details(server, "allow");
      } else if (value74 === "remove-server") {
        let server = discord_id(target) ?? target;
        this.$details(server, "remove");
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.list = (this.host.get("list") ?? []).map((item) => hydrate(new Allowed, item)), this.$migrate_toasts(), this.$apply(), this.$ask("servers.list", {}, "servers");
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (this.$apply(), this.page_open)
          this.$draw_page();
      }
      for (let item78 of items(answers.replies)) {
        let tag = item78[0], answer = item78[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value79 = input;
      if (value79?.kind === "menu") {
        let { action, target } = value79;
        this.$menu(action, target);
      } else if (value79?.kind === "widget" && (() => {
        let { slot, id, value } = value79;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value79;
        this.$page_input(id, value);
      } else if (value79?.kind === "widget" && (() => {
        let { slot, id, value } = value79;
        return equal(slot, "dialog") && (() => {
          let value80 = as_str(id);
          if (value80 === "confirm.cancel" || value80 === "import.yes" || value80 === "reset.yes")
            return !0;
          else
            return !1;
        })();
      })()) {
        let { slot, id, value } = value79;
        this.$page_input(id, value);
      }
    }
  }
  var plugin = new Whitelist;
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
    }
  });
})();
