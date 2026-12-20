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

  // packages/channel-badges/main.js
  var exports_main = {};
  __export(exports_main, {
    ChannelBadges: () => ChannelBadges,
    TITLES: () => TITLES,
    TYPES: () => TYPES,
    bare: () => bare,
    kind_of: () => kind_of,
    plan: () => plan,
    sections: () => sections2
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/channel-badges/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.channel-badges",
    name: "Channel Badges",
    version: "1.1.2",
    description: "Adds badges to channels in the channel list based on their type: Text, Voice, Category, News, Stage, Forum, Media, threads, plus Locked, NSFW and Rules. Choose which show, what they say and their colours. A port of Equicord's ChannelBadges.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/channel-badges",
    source: "https://github.com/yapfast/plugins/tree/main/packages/channel-badges",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "channels.decorate"
      ]
    },
    settings: [
      {
        key: "one_badge",
        type: "bool",
        label: "Show only one badge per channel",
        description: "Locked, NSFW or Rules first, else the channel's type. Off: all of them (Yapfast draws three badges at most on a row).",
        default: !1
      },
      {
        key: "follow_theme",
        type: "bool",
        label: "Follow the theme's colours",
        description: "Badges take the theme's colour for their kind and ignore the colours below. Off uses the colours below, the original's to start with.",
        default: !1
      },
      {
        key: "badge_look",
        type: "select",
        label: "Badges look like",
        description: "The original draws solid pills.",
        default: "solid",
        options: [
          {
            value: "solid",
            label: "Solid pill"
          },
          {
            value: "tint",
            label: "Tinted"
          },
          {
            value: "plain",
            label: "Plain words"
          }
        ]
      },
      {
        key: "show_tooltip",
        type: "bool",
        label: "Name each badge in the row's tooltip",
        description: '"This channel is locked.", "This channel is marked as NSFW.", "This channel is the server rules channel."',
        default: !0
      },
      {
        key: "show_text",
        type: "bool",
        label: "Show Text badge",
        default: !0
      },
      {
        key: "show_voice",
        type: "bool",
        label: "Show Voice badge",
        default: !0
      },
      {
        key: "show_category",
        type: "bool",
        label: "Show Category badge",
        default: !0
      },
      {
        key: "show_announcement",
        type: "bool",
        label: "Show Announcement badge",
        default: !0
      },
      {
        key: "show_announcement_thread",
        type: "bool",
        label: "Show Announcement Thread badge",
        default: !0
      },
      {
        key: "show_public_thread",
        type: "bool",
        label: "Show Public Thread badge",
        default: !0
      },
      {
        key: "show_private_thread",
        type: "bool",
        label: "Show Private Thread badge",
        default: !0
      },
      {
        key: "show_stage",
        type: "bool",
        label: "Show Stage badge",
        default: !0
      },
      {
        key: "show_directory",
        type: "bool",
        label: "Show Directory badge",
        default: !0
      },
      {
        key: "show_forum",
        type: "bool",
        label: "Show Forum badge",
        default: !0
      },
      {
        key: "show_media",
        type: "bool",
        label: "Show Media badge",
        default: !0
      },
      {
        key: "show_nsfw",
        type: "bool",
        label: "Show NSFW badge",
        default: !0
      },
      {
        key: "show_locked",
        type: "bool",
        label: "Show Locked badge",
        default: !0
      },
      {
        key: "show_rules",
        type: "bool",
        label: "Show Rules badge",
        default: !0
      },
      {
        key: "show_unknown",
        type: "bool",
        label: "Show Unknown badge",
        default: !0
      },
      {
        key: "label_text",
        type: "string",
        label: "Text badge label",
        default: "Text",
        max_length: 16
      },
      {
        key: "label_voice",
        type: "string",
        label: "Voice badge label",
        default: "Voice",
        max_length: 16
      },
      {
        key: "label_category",
        type: "string",
        label: "Category badge label",
        default: "Category",
        max_length: 16
      },
      {
        key: "label_announcement",
        type: "string",
        label: "Announcement badge label",
        default: "News",
        max_length: 16
      },
      {
        key: "label_announcement_thread",
        type: "string",
        label: "Announcement Thread badge label",
        default: "News Thread",
        max_length: 16
      },
      {
        key: "label_public_thread",
        type: "string",
        label: "Public Thread badge label",
        default: "Thread",
        max_length: 16
      },
      {
        key: "label_private_thread",
        type: "string",
        label: "Private Thread badge label",
        default: "Private Thread",
        max_length: 16
      },
      {
        key: "label_stage",
        type: "string",
        label: "Stage badge label",
        default: "Stage",
        max_length: 16
      },
      {
        key: "label_directory",
        type: "string",
        label: "Directory badge label",
        default: "Directory",
        max_length: 16
      },
      {
        key: "label_forum",
        type: "string",
        label: "Forum badge label",
        default: "Forum",
        max_length: 16
      },
      {
        key: "label_media",
        type: "string",
        label: "Media badge label",
        default: "Media",
        max_length: 16
      },
      {
        key: "label_nsfw",
        type: "string",
        label: "NSFW badge label",
        default: "NSFW",
        max_length: 16
      },
      {
        key: "label_locked",
        type: "string",
        label: "Locked badge label",
        default: "Locked",
        max_length: 16
      },
      {
        key: "label_rules",
        type: "string",
        label: "Rules badge label",
        default: "Rules",
        max_length: 16
      },
      {
        key: "label_unknown",
        type: "string",
        label: "Unknown badge label",
        default: "Unknown",
        max_length: 16
      },
      {
        key: "colour_text",
        type: "string",
        label: "Text badge colour",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it.",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#5865f2"
      },
      {
        key: "colour_voice",
        type: "string",
        label: "Voice badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#3ba55d",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_category",
        type: "string",
        label: "Category badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#4f545c",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_announcement",
        type: "string",
        label: "Announcement badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#faa61a",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_announcement_thread",
        type: "string",
        label: "Announcement Thread badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#7289da",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_public_thread",
        type: "string",
        label: "Public Thread badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#7289da",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_private_thread",
        type: "string",
        label: "Private Thread badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#7289da",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_stage",
        type: "string",
        label: "Stage badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#5865f2",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_directory",
        type: "string",
        label: "Directory badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#faa61a",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_forum",
        type: "string",
        label: "Forum badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#5865f2",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_media",
        type: "string",
        label: "Media badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#5865f2",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_nsfw",
        type: "string",
        label: "NSFW badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#e91e63",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_locked",
        type: "string",
        label: "Locked badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#b9bbbe",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_rules",
        type: "string",
        label: "Rules badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#5865f2",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      },
      {
        key: "colour_unknown",
        type: "string",
        label: "Unknown badge colour",
        placeholder: "#5865f2",
        max_length: 7,
        default: "#747f8d",
        description: "A hex colour such as #5865f2: the original's colour for it to start with. Empty takes the theme's colour for it."
      }
    ],
    limits: {
      memory_pages: 96
    }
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var bytes = (x) => iter(bytesArray(x));
  var call_send = call;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var difference = (a, b) => iter(a.filter((v) => !b.includes(v)));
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

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  class BadgeImage {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    tooltip = "";
    static MAX = 24;
    static new_(src, tooltip) {
      return Object.assign(new BadgeImage, { src, tooltip: clip(tooltip.trim(), 120) });
    }
  }

  // kit/look.js
  function own_colour(code) {
    try {
      let hex = requireValue(strip_prefix(code.trim(), "#"));
      if (!bytes(hex).all((byte) => is_ascii_hexdigit(byte)))
        return;
      let rgb1;
      {
        let value2 = len(hex);
        if (value2 === 3)
          rgb1 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value2 === 6)
          rgb1 = hex;
        else if (value2 === 8)
          rgb1 = hex.slice(0, 6);
        else
          return;
      }
      return `#${rgb1.toLowerCase()}`;
    } catch (error) {
      return propagate(error);
    }
  }
  class MemberBadge {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    text = "";
    tone = "";
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    tooltip = "";
    static MAX_CHARS = 16;
    static new_(text, tone) {
      let tone4;
      if (contains(TONES, tone) || equal(tone, "danger"))
        tone4 = tone;
      else
        tone4 = "normal";
      return Object.assign(new MemberBadge, {
        text: clip(text.trim(), MemberBadge.MAX_CHARS),
        tone: tone4
      });
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    $tooltip(words) {
      return this.tooltip = clip((lines(words).next() ?? "").trim(), 120), this;
    }
    static pictures(images) {
      return Object.assign(new MemberBadge, {
        tone: "normal",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    $into_answer() {
      if (is_empty(this.text) && is_empty(this.icon) && is_empty(this.images))
        return;
      else
        return ok(this);
    }
  }
  class BadgeLook {
    $name() {
      let value7 = this;
      if (value7 === "Solid")
        return "solid";
      else if (value7 === "Tint")
        return "tint";
      else if (value7 === "Plain")
        return "plain";
    }
    static parse(word) {
      let value8 = as_str(word.trim().toLowerCase());
      if (value8 === "solid")
        return "Solid";
      else if (value8 === "tint")
        return "Tint";
      else if (value8 === "plain")
        return "Plain";
      else
        return;
    }
  }

  // kit/text.js
  function colour(text) {
    try {
      let hex = requireValue(strip_prefix(text.trim(), "#")), full7;
      {
        let value8 = len(hex);
        if (value8 === 3)
          full7 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value8 === 6)
          full7 = hex;
        else
          return;
      }
      return ok(from_str_radix(full7, 16));
    } catch (error) {
      return propagate(error);
    }
  }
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function hex_colour(text17) {
    if (typeof text17 !== "string")
      return;
    try {
      let digits = requireValue(strip_prefix(text17.trim(), "#"));
      if (!bytes(digits).all((byte) => is_ascii_hexdigit(byte)))
        return;
      return map(colour(text17), (rgb) => `#${format(rgb, "06x")}`);
    } catch (error) {
      return propagate(error);
    }
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // kit/rows.js
  function clear(room) {
    let value1 = room;
    if (value1 != null) {
      let room2 = value1;
      return Request.new_("ui.clear_rows", { room: room2 });
    } else if (value1 == null)
      return Request.new_("ui.clear_rows", {});
  }
  class Button {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.label))
        delete result.label;
      return result;
    }
    id = "";
    icon = "";
    label = "";
  }

  class RowMark {
    toJSON() {
      let result = { ...this };
      if (this.person == null)
        delete result.person;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (is_empty(this.buttons))
        delete result.buttons;
      if (this.order == null)
        delete result.order;
      if (this.name == null)
        delete result.name;
      if (this.line == null)
        delete result.line;
      if (this.colour == null)
        delete result.colour;
      if (!this.muted)
        delete result.muted;
      if (this.section == null)
        delete result.section;
      if (this.section_colour == null)
        delete result.section_colour;
      return result;
    }
    room = "";
    person = void 0;
    badges = [];
    tooltip = void 0;
    hidden = !1;
    buttons = [];
    order = void 0;
    name = void 0;
    line = void 0;
    colour = void 0;
    muted = !1;
    section = void 0;
    section_colour = void 0;
    static BADGES = 3;
    static BUTTONS = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static LINE_CHARS = 128;
    static SECTION_CHARS = 32;
    static room(room) {
      return Object.assign(new RowMark, { room: room.trim() });
    }
    static person(room, person) {
      return Object.assign(new RowMark, { room: room.trim(), person: person.trim() });
    }
    $badge(badge) {
      {
        let value3, value;
        if (len(this.badges) < RowMark.BADGES && (value3 = badge.$into_answer(), value3 != null) && (value = value3, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(RowMark.TOOLTIP_LINES)), words4 = clip(lines2.join(`
`), RowMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words4) ? words4 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $button(id, icon, label) {
      let id5 = id.trim();
      if (!is_empty(id5) && len(this.buttons) < RowMark.BUTTONS)
        this.buttons = append(this.buttons, Object.assign(new Button, { id: id5, icon: icon.trim(), label: clip(label.trim(), 60) }));
      return this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $name(name) {
      let name6 = clip(name.trim(), RowMark.NAME_CHARS);
      return this.name = !is_empty(name6) ? name6 : void 0, this;
    }
    $line(line) {
      let line7 = clip((lines(line).next() ?? "").trim(), RowMark.LINE_CHARS);
      return this.line = !is_empty(line7) ? line7 : void 0, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $muted(muted) {
      return this.muted = muted, this;
    }
    $section(section) {
      let section8 = clip((lines(section).next() ?? "").trim(), RowMark.SECTION_CHARS);
      return this.section = !is_empty(section8) ? section8 : void 0, this;
    }
    $section_colour(colour) {
      return this.section_colour = own_colour(colour), this;
    }
    $request() {
      return Request.new_("ui.mark_row", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/channel-badges/main.js
  var TYPES = [
    ["text", "Text", "Text", "accent"],
    ["voice", "Voice", "Voice", "success"],
    ["category", "Category", "Category", "muted"],
    ["announcement", "Announcement", "News", "warning"],
    ["announcement_thread", "Announcement Thread", "News Thread", "accent"],
    ["public_thread", "Public Thread", "Thread", "accent"],
    ["private_thread", "Private Thread", "Private Thread", "accent"],
    ["stage", "Stage", "Stage", "accent"],
    ["directory", "Directory", "Directory", "warning"],
    ["forum", "Forum", "Forum", "accent"],
    ["media", "Media", "Media", "accent"],
    ["nsfw", "NSFW", "NSFW", "danger"],
    ["locked", "Locked", "Locked", "muted"],
    ["rules", "Rules", "Rules", "accent"],
    ["unknown", "Unknown", "Unknown", "muted"]
  ], TITLES = [
    ["locked", "This channel is locked."],
    ["nsfw", "This channel is marked as NSFW."],
    ["rules", "This channel is the server rules channel."]
  ];
  function sections2() {
    let parts = [["Badges", ["one_badge", "follow_theme", "badge_look", "show_tooltip"]]];
    for (let item1 of items(TYPES)) {
      let key = item1[0], name = item1[1];
      parts = append(parts, [`${name} badge`, [`show_${key}`, `label_${key}`, `colour_${key}`]]);
    }
    return parts;
  }
  function kind_of(room) {
    let word = replace((as_str(room?.kind) ?? "").trim().toLowerCase(), [" ", "-"], "_"), key2;
    {
      let value3 = as_str(word);
      if (value3 === "")
        return is_some_and(as_array(room?.voice), (people) => !is_empty(people)) ? "voice" : void 0;
      else if (value3 === "text" || value3 === "guild_text" || value3 === "channel" || value3 === "rules")
        key2 = "text";
      else if (value3 === "voice" || value3 === "guild_voice")
        key2 = "voice";
      else if (value3 === "category" || value3 === "guild_category")
        key2 = "category";
      else if (value3 === "announcement" || value3 === "news" || value3 === "guild_announcement")
        key2 = "announcement";
      else if (value3 === "announcement_thread" || value3 === "news_thread")
        key2 = "announcement_thread";
      else if (value3 === "thread" || value3 === "public_thread")
        key2 = "public_thread";
      else if (value3 === "private_thread")
        key2 = "private_thread";
      else if (value3 === "stage" || value3 === "stage_voice" || value3 === "guild_stage_voice")
        key2 = "stage";
      else if (value3 === "directory" || value3 === "guild_directory")
        key2 = "directory";
      else if (value3 === "forum" || value3 === "guild_forum")
        key2 = "forum";
      else if (value3 === "media" || value3 === "guild_media")
        key2 = "media";
      else
        key2 = "unknown";
    }
    return map(find(iter(TYPES), (arg5) => {
      let one = arg5[0];
      return equal(one, key2);
    }), (arg4) => arg4[0]);
  }
  function plan(locked, nsfw, rules, kind, on, one) {
    let conditions = collect(map(filter(iter([
      ["locked", locked],
      ["nsfw", nsfw],
      ["rules", rules]
    ]), (arg7) => {
      let key = arg7[0];
      return arg7[1] && on(key);
    }), (arg6) => arg6[0])), typed = filter(kind, (key) => on(key));
    if (one)
      return collect(iter(first(conditions) ?? typed));
    let out = conditions;
    return out = extended(out, typed), out;
  }
  function bare(id) {
    return rsplit(id, ":").next() ?? id;
  }

  class ChannelBadges {
    host = new Host;
    started = !1;
    server = "";
    rules = void 0;
    rules_for = "";
    marked = [];
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let answer = this.host.ask("rooms.selected", {}, "selected");
        if (answer != null)
          this.$reply("selected", answer);
      }
      this.$refresh();
    }
    $page() {
      let parts = sections2(), borrowed = collect(map(iter(parts), (arg9) => {
        let title = arg9[0], keys = arg9[1];
        return [as_str(title), collect(map(iter(keys), as_str))];
      })), slices = collect(map(iter(borrowed), (arg10) => {
        let title = arg10[0], keys = arg10[1];
        return [title, keys];
      }));
      show("Each channel's kind, NSFW, lock and the server's rules channel come from Yapfast; Category and Directory badges have no row to go on, and archived threads aren't listed.", slices);
    }
    $on(key) {
      return this.host.boolean(`show_${key}`);
    }
    $badge(key) {
      try {
        let value12 = requireValue(find(iter(TYPES), (arg11) => {
          let one = arg11[0];
          return equal(one, key);
        })), default_ = value12[2], tone = value12[3], label = this.host.string(`label_${key}`), words13;
        if (is_empty(label.trim()))
          words13 = default_;
        else
          words13 = label.trim();
        let badge = MemberBadge.new_(words13, tone);
        {
          let value14, colour;
          if (!this.host.boolean("follow_theme") && (value14 = hex_colour(this.host.string(`colour_${key}`)), value14 != null) && (colour = value14, !0))
            badge = badge.$colour(colour);
        }
        {
          let look = BadgeLook.parse(this.host.string("badge_look"));
          if (look != null)
            badge = badge.$look(look);
        }
        return badge;
      } catch (error) {
        return propagate(error);
      }
    }
    $read_rules() {
      if (is_empty(this.server) || equal(this.rules_for, this.server))
        return;
      this.rules_for = clone(this.server), this.rules = void 0;
      let tag = `about:${this.server}`;
      {
        let answer = this.host.ask("servers.details", { server: this.server }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      let value17 = answer;
      if (!has(value17, "ok"))
        return;
      let value = value17.ok;
      {
        let value18 = tag;
        if (value18 === "selected")
          this.server = and_then(as_str(value?.server), discord_id) ?? "";
        else if (value18 === "rooms") {
          let value19, list;
          if ((value19 = value, Array.isArray(value19)) && (list = value19, !0))
            this.$apply(list);
        } else if ((() => equal(strip_prefix(tag, "about:"), as_str(this.server)))())
          this.rules = map(as_str(value?.rules_channel), (id) => bare(id)), this.$rooms_again();
      }
    }
    $rooms_again() {
      let answer = this.host.ask("rooms.list", {}, "rooms");
      if (answer != null)
        this.$reply("rooms", answer);
    }
    $refresh() {
      this.$read_rules(), this.$rooms_again();
    }
    $apply(rooms) {
      let one = this.host.boolean("one_badge"), tooltips = this.host.boolean("show_tooltip"), now = [];
      for (let item21 of items(rooms)) {
        let room = item21, value22 = as_str(room?.id);
        if (value22 == null)
          continue;
        let id = value22;
        if (!equal(and_then(as_str(room?.server), discord_id), as_str(this.server)) || (as_bool(room?.dm) ?? !1) || (as_bool(room?.category) ?? !1))
          continue;
        let locked = (as_bool(room?.locked) ?? !1) || (as_bool(room?.archived) ?? !1), nsfw = as_bool(room?.nsfw) ?? !1, rules = equal(this.rules, bare(id)), keys = plan(locked, nsfw, rules, kind_of(room), (key) => this.$on(key), one);
        if (is_empty(keys))
          continue;
        let mark = RowMark.room(id), lines = [];
        for (let item23 of items(keys)) {
          let key = item23;
          {
            let value24, badge;
            if ((value24 = this.$badge(key), value24 != null) && (badge = value24, !0))
              mark = mark.$badge(badge);
          }
          let title = map_or_else(find(iter(TITLES), (arg26) => {
            let one27 = arg26[0];
            return equal(one27, key);
          }), () => this.host.string(`label_${key}`), (arg25) => arg25[1]);
          lines = append(lines, title);
        }
        if (tooltips)
          mark = mark.$tooltip(lines.join(`
`));
        mark.$send(), insert(now, id);
      }
      for (let item28 of items(difference(this.marked, now)))
        clear(item28).$call();
      this.marked = now;
    }
    $activate(_ctx, _activation) {
      this.$start(), this.$page();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      for (let item29 of items(answers.replies)) {
        let tag = item29[0], answer = item29[1];
        this.$reply(tag, answer);
      }
      if (answers.touched())
        this.$refresh();
    }
    $event(_ctx, event) {
      if (this.$start(), (() => {
        if (event?.kind === "room_selected")
          return !0;
        else
          return !1;
      })()) {
        let server = and_then(as_str(event.payload?.server), discord_id) ?? "";
        if (!is_empty(server) && !equal(server, this.server))
          this.server = server;
        this.$refresh();
      }
      return;
    }
    $input(_ctx, input) {
      let value31, slot, id;
      if ((value31 = input, value31?.kind === "widget") && (slot = value31.slot, !0) && (id = value31.id, !0) && equal(slot, "settings.page") && equal(id, "#opened"))
        this.$page();
    }
  }
  var plugin = new ChannelBadges;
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
