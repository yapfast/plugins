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

  // packages/reverse-image-search/main.js
  var exports_main = {};
  __export(exports_main, {
    ENGINES: () => ENGINES,
    Engine: () => Engine,
    Search: () => Search,
    attachment: () => attachment,
    avatar_address: () => avatar_address,
    emoji_address: () => emoji_address,
    search_address: () => search_address,
    sticker_address: () => sticker_address
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/reverse-image-search/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.reverse-image-search",
    name: "Reverse Image Search",
    version: "1.0.1",
    description: "A Search row on a picture's, a sticker's, a person's avatar's and a server's menu that looks the picture up on reverse image search engines: Google Lens, Yandex, SauceNAO, IQDB, Bing, TinEye and ImgOps from the start, Google Images, Baidu, Sogou, KarmaDecay, trace.moe and ascii2d to turn on, and any of your own. Pick one from a list, open them all, or go straight to one. Heads up: the engine you open is sent the picture's Discord address, which anyone with it can open until it expires. A port of Vencord's ReverseImageSearch and the search of BetterDiscord's ImageUtilities.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/reverse-image-search",
    source: "https://github.com/yapfast/plugins/tree/main/packages/reverse-image-search",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "menu",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "open.app",
        "messages.read",
        "servers.read",
        "people.read"
      ]
    },
    menus: [
      {
        target: "image",
        icon: "search",
        label: "Search Image",
        action: "image"
      },
      {
        target: "sticker",
        icon: "search",
        label: "Search sticker",
        action: "sticker"
      },
      {
        target: "emoji",
        icon: "search",
        label: "Search emoji",
        action: "emoji",
        when: { setting: { setting: "custom_emojis", is: !0 } }
      },
      {
        target: "server",
        icon: "search",
        label: "Search server icon",
        action: "server",
        when: { setting: { setting: "server_icons", is: !0 } }
      },
      {
        target: "user",
        icon: "search",
        label: "Search avatar",
        action: "avatar",
        when: { setting: { setting: "user_avatars", is: !0 } }
      }
    ],
    settings: [
      {
        key: "row",
        type: "select",
        label: "What the Search row does",
        description: "Show the engines that are on to pick from, open every engine that is on, or go straight to one.",
        default: "pick",
        options: [
          {
            value: "pick",
            label: "Pick from a list"
          },
          {
            value: "all",
            label: "Open every engine"
          },
          {
            value: "google_lens",
            label: "Open Google Lens"
          },
          {
            value: "yandex",
            label: "Open Yandex"
          },
          {
            value: "saucenao",
            label: "Open SauceNAO"
          },
          {
            value: "iqdb",
            label: "Open IQDB"
          },
          {
            value: "bing",
            label: "Open Bing"
          },
          {
            value: "tineye",
            label: "Open TinEye"
          },
          {
            value: "imgops",
            label: "Open ImgOps"
          },
          {
            value: "google",
            label: "Open Google Images"
          },
          {
            value: "baidu",
            label: "Open Baidu"
          },
          {
            value: "sogou",
            label: "Open Sogou"
          },
          {
            value: "karmadecay",
            label: "Open KarmaDecay"
          },
          {
            value: "tracemoe",
            label: "Open trace.moe"
          },
          {
            value: "ascii2d",
            label: "Open ascii2d"
          }
        ]
      },
      {
        key: "all_row",
        type: "bool",
        label: "Offer All in the list",
        description: "Opens every engine that is on at once, each in its own tab, as Vencord's All does.",
        default: !0,
        when: {
          show: {
            setting: "row",
            is: "pick"
          }
        }
      },
      {
        key: "user_avatars",
        type: "bool",
        label: "User Avatars",
        description: "Search avatar on a person's menu, as ImageUtilities' switch.",
        default: !0
      },
      {
        key: "server_icons",
        type: "bool",
        label: "Server Icons",
        description: "Search server icon on a server's menu.",
        default: !0
      },
      {
        key: "custom_emojis",
        type: "bool",
        label: "Custom Emojis",
        description: "Search emoji on a custom emoji's menu.",
        default: !0
      },
      {
        key: "google_lens",
        type: "bool",
        label: "Google",
        description: "Google Lens.",
        default: !0
      },
      {
        key: "yandex",
        type: "bool",
        label: "Yandex",
        default: !0
      },
      {
        key: "saucenao",
        type: "bool",
        label: "SauceNAO",
        default: !0,
        description: "Finds the source of anime art, manga and illustrations."
      },
      {
        key: "iqdb",
        type: "bool",
        label: "IQDB",
        default: !0,
        description: "Searches the anime image boards."
      },
      {
        key: "bing",
        type: "bool",
        label: "Bing",
        default: !0
      },
      {
        key: "tineye",
        type: "bool",
        label: "TinEye",
        default: !0
      },
      {
        key: "imgops",
        type: "bool",
        label: "ImgOps",
        default: !0,
        description: "A page of every other tool for the picture: more engines, metadata, editing."
      },
      {
        key: "google",
        type: "bool",
        label: "Google Images",
        default: !1,
        description: "Google's old search by image; Google sends it on to Lens now."
      },
      {
        key: "baidu",
        type: "bool",
        label: "Baidu",
        default: !1
      },
      {
        key: "sogou",
        type: "bool",
        label: "Sogou",
        default: !1
      },
      {
        key: "karmadecay",
        type: "bool",
        label: "KarmaDecay (Reddit)",
        default: !1,
        description: "Finds where a picture was posted on Reddit."
      },
      {
        key: "tracemoe",
        type: "bool",
        label: "trace.moe (anime scenes)",
        default: !1,
        description: "Finds the anime, episode and moment a screenshot is from."
      },
      {
        key: "ascii2d",
        type: "bool",
        label: "ascii2d",
        default: !1,
        description: "An anime and illustration search, good at finding the artist."
      },
      {
        key: "custom",
        type: "list",
        label: "Engines",
        description: "A name and an address. Write {url} where the picture's address goes, or {raw} for it unencoded; an address with neither gets it on the end.",
        max_rows: 32,
        fields: [
          {
            key: "name",
            type: "string",
            label: "Name",
            max_length: 32,
            placeholder: "My engine"
          },
          {
            key: "url",
            type: "string",
            label: "Address",
            max_length: 512,
            placeholder: "https://example.com/search?url={url}",
            pattern: "https?://.+",
            pattern_message: "Start the address with https://."
          },
          {
            key: "on",
            type: "bool",
            label: "On",
            default: !0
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0, strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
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
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png"), discord_Emoji_custom = (name, id, animated) => ({
    name,
    id,
    animated,
    key: name + ":" + id,
    url: discord_emoji_url(id, animated)
  });
  function discord_Emoji_parse(text) {
    let s = text.trim(), match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
    if (match)
      return discord_Emoji_custom(match[2], match[3], !!match[1]);
    if (s && !/^:[^:]+:$/.test(s))
      return { key: s, name: s, animated: !1 };
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  function emojiMarkup(e) {
    return e.id ? "<" + (e.animated ? "a" : "") + ":" + e.name + ":" + e.id + ">" : e.key;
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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }

  // kit/text.js
  function url_encode(text) {
    let out = "";
    for (let item1 of items(bytes(text))) {
      let byte = item1;
      {
        let value2 = byte;
        if (value2 >= 65 && value2 <= 90 || value2 >= 97 && value2 <= 122 || value2 >= 48 && value2 <= 57 || value2 === 45 || value2 === 95 || value2 === 46 || value2 === 126)
          out = append(out, String.fromCodePoint(byte));
        else
          out += `%${format(byte, "02X")}`;
      }
    }
    return out;
  }
  function fill(template, values) {
    let out = "", rest = template;
    {
      let value3, open;
      while ((value3 = find(rest, "{"), value3 != null) && (open = value3, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0);
        {
          let value4 = find(after, "}");
          if (value4 != null) {
            let close = value4;
            {
              let name = after.slice(0, close);
              {
                let value5 = find(iter(values), (arg6) => {
                  let key = arg6[0];
                  return equal(key, name);
                });
                if (value5 != null) {
                  let value = value5[1];
                  out += value;
                } else if (value5 == null)
                  out = append(out, "{"), out += name, out = append(out, "}");
              }
              rest = after.slice(close + 1, void 0);
            }
          } else if (value4 == null)
            out += rest.slice(open, void 0), rest = "";
        }
      }
    }
    return out += rest, out;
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
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function glyph(icon, tone) {
    return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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

  // packages/reverse-image-search/main.js
  var ENGINES = [
    ["google_lens", "Google", "https://lens.google.com/uploadbyurl?url={url}"],
    ["yandex", "Yandex", "https://yandex.com/images/search?rpt=imageview&url={url}"],
    ["saucenao", "SauceNAO", "https://saucenao.com/search.php?url={url}"],
    ["iqdb", "IQDB", "https://iqdb.org/?url={url}"],
    ["bing", "Bing", "https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:{url}"],
    ["tineye", "TinEye", "https://tineye.com/search?url={url}"],
    ["imgops", "ImgOps", "https://imgops.com/start?url={url}"],
    ["google", "Google Images", "https://www.google.com/searchbyimage?sbisrc=cr_1&image_url={url}"],
    ["baidu", "Baidu", "https://image.baidu.com/pcdutu?queryImageUrl={url}"],
    ["sogou", "Sogou", "https://pic.sogou.com/ris?flag=1&drag=0&query={url}"],
    ["karmadecay", "KarmaDecay (Reddit)", "https://karmadecay.com/search?q={url}"],
    ["tracemoe", "trace.moe (anime scenes)", "https://trace.moe/?url={url}"],
    ["ascii2d", "ascii2d", "https://ascii2d.net/search/url/{url}"]
  ];
  function search_address(template, picture) {
    let template1 = template.trim();
    if (!(starts_with(template1, "https://") || starts_with(template1, "http://")))
      return;
    let encoded = url_encode(picture);
    return (() => {
      if (contains(template1, "{url}") || contains(template1, "{raw}"))
        return fill(template1, [
          ["url", encoded],
          ["raw", picture]
        ]);
      else
        return `${template1}${encoded}`;
    })();
  }
  function emoji_address(key) {
    try {
      let emoji = requireValue(discord_Emoji_parse(key));
      return otherwise(emoji.url, () => map(emoji.id, (id) => discord_emoji_url(id, emoji.animated)));
    } catch (error) {
      return propagate(error);
    }
  }
  function attachment(subject) {
    try {
      let value2 = requireValue(rsplit_once(subject, ":")), message = value2[0], index = value2[1], index3 = requireValue(ok(parse(index)));
      return !is_empty(message) ? (() => ({ variant: "Attachment", ...{ message, index: index3, id: subject } }))() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function avatar_address(avatar) {
    let lower = avatar.toLowerCase();
    if (!(starts_with(lower, "https://cdn.discordapp.com/") || starts_with(lower, "https://media.discordapp.net/")))
      return;
    let bare = split(avatar, ["?", "#"]).next() ?? avatar, bare4;
    {
      let value5 = strip_suffix(bare, ".webp");
      if (value5 != null)
        bare4 = `${value5}.png`;
      else if (value5 == null)
        bare4 = bare;
    }
    return `${bare4}?size=1024`;
  }
  function sticker_address(id) {
    let id6 = discord_id(id) ?? id;
    return is_snowflake(id6) ? (() => `https://media.discordapp.net/stickers/${id6}.png?size=320`)() : void 0;
  }

  class Engine {
    name = "";
    address = "";
  }

  class Search {
    host = new Host;
    room = "";
    picture = "";
    offered = [];
    $engines() {
      let out = collect(map(filter(iter(ENGINES), (arg8) => {
        let key = arg8[0];
        return this.host.boolean(key);
      }), (arg7) => {
        let name = arg7[1], address = arg7[2];
        return Object.assign(new Engine, { name, address });
      }));
      for (let item9 of items(this.host.rows("custom"))) {
        let row = item9, name = field(row, "name"), address = field(row, "url");
        if (flag(row, "on", !0) && !is_empty(address.trim())) {
          let name10;
          if (is_empty(name.trim()))
            name10 = clone(address);
          else
            name10 = name;
          out = append(out, Object.assign(new Engine, { name: name10, address }));
        }
      }
      return out;
    }
    $open_room() {
      return clone(this.room);
    }
    $start(wanted) {
      let value11 = wanted;
      if (value11?.variant === "Attachment") {
        let { message, index, id } = value11;
        {
          let tag = `message:${index}:${id}`, room = this.$open_room();
          {
            let answer = this.host.ask("messages.get", { room, message }, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      } else if (value11?.variant === "Emoji") {
        let key = value11.data;
        {
          let value13 = emoji_address(key);
          if (value13 != null) {
            let address = value13;
            this.$found(address, "this emoji");
          } else if (value13 == null)
            toast("That emoji has no picture to search");
        }
      } else if (value11?.variant === "Sticker") {
        let id = value11.data;
        {
          let value14 = sticker_address(id);
          if (value14 != null) {
            let address = value14;
            this.$found(address, "this sticker");
          } else if (value14 == null)
            toast("That sticker has no picture to search");
        }
      } else if (value11?.variant === "Avatar") {
        let person = value11.data;
        {
          let tag = `avatar:${person}`;
          {
            let answer = this.host.ask("people.get", { person }, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      } else if (value11?.variant === "Server") {
        let server = value11.data;
        {
          let tag = `servers:${server}`;
          {
            let answer = this.host.ask("servers.list", {}, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      }
    }
    $reply(tag, answer) {
      try {
        let value17;
        {
          let value18 = answer;
          if (has(value18, "ok"))
            value17 = value18.ok;
          else if (has(value18, "error") || has(value18, "denied")) {
            let message = value18.error?.message ?? value18.denied?.reason;
            toast(`Couldn't find the picture: ${message}`);
            return;
          } else
            return;
        }
        {
          let rest = strip_prefix(tag, "message:");
          if (rest != null) {
            let value20 = split_once(rest, ":") ?? [rest, ""], index = value20[0], id = value20[1], index21 = parse(index) ?? MAX, files = clone(as_array(value17?.attachments)) ?? [], file = otherwise(find(iter(files), (file) => equal(as_str(file?.id), id)), () => get(files, index21));
            {
              let value22 = and_then(file, (file23) => {
                try {
                  return [
                    requireValue(as_str(file23?.media)),
                    as_str(file23?.name) ?? "this picture"
                  ];
                } catch (error) {
                  return propagate(error);
                }
              });
              if (value22 != null && (() => {
                let address = value22[0], name = value22[1];
                return starts_with(address, "https://");
              })()) {
                let address = value22[0], name = value22[1];
                this.$found(address, name);
              } else
                toast("That picture has no address a search engine could open");
            }
          } else if (starts_with(tag, "avatar:")) {
            let name = as_str(value17?.display_name) ?? as_str(value17?.name) ?? "this person";
            {
              let value24 = and_then(as_str(value17?.avatar), avatar_address);
              if (value24 != null) {
                let address = value24;
                this.$found(address, `${name}'s avatar`);
              } else if (value24 == null)
                toast(`Yapfast has no picture of ${name}'s avatar to search`);
            }
          } else {
            let server = strip_prefix(tag, "servers:");
            if (server != null) {
              let bare = discord_id(server) ?? server, icon = iter(as_array(value17)).find_map((one) => {
                try {
                  let id = requireValue(as_str(one?.id));
                  return equal(discord_id(id) ?? id, bare) ? (() => [
                    map(as_str(one?.icon), to_owned),
                    as_str(one?.name) ?? "this server"
                  ])() : void 0;
                } catch (error) {
                  return propagate(error);
                }
              });
              {
                let value26 = icon;
                if (value26 != null && value26[0] != null) {
                  let address = value26[0], name = value26[1];
                  {
                    let sized27;
                    if (contains(address, "?"))
                      sized27 = address;
                    else
                      sized27 = `${address}?size=1024`;
                    this.$found(sized27, `${name}'s icon`);
                  }
                } else if (value26 != null && value26[0] == null)
                  toast("That server has no icon");
                else if (value26 == null)
                  toast("Yapfast doesn't know that server");
              }
            }
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $found(picture, what) {
      let engines = this.$engines();
      if (is_empty(engines)) {
        toast("No search engine is on: turn some on in the plugin's settings");
        return;
      }
      let row = this.host.string("row");
      {
        let value28 = as_str(row);
        if (value28 === "all")
          this.$open_all(picture, what, engines);
        else if (value28 === "pick")
          this.$offer(picture, what, engines);
        else {
          let key = value28;
          {
            let value29 = find(iter(ENGINES), (arg30) => {
              let k = arg30[0];
              return equal(k, key);
            });
            if (value29 != null) {
              let name = value29[1], address = value29[2];
              if (!this.$open(picture, Object.assign(new Engine, { name, address })))
                this.$offer(picture, what, engines);
            } else if (value29 == null)
              this.$offer(picture, what, engines);
          }
        }
      }
    }
    $offer(picture, what, engines) {
      let rows = [row([title("Search Image")]), row([muted(clip(what, 120))])];
      if (rows = extended(rows, map(iter(engines).enumerate(), (arg31) => {
        let index = arg31[0], engine = arg31[1];
        return row([
          glyph("search", "muted"),
          list_choice(`engine.${index}`, "", engine.name, "", !1, !1)
        ]);
      })), this.host.boolean("all_row") && len(engines) > 1)
        rows = append(rows, row([
          glyph("globe", "muted"),
          tip(list_choice("engine.all", "", "All", "", !1, !1), "Open every engine that is on, each in its own tab")
        ]));
      this.picture = picture, this.offered = engines, dialog(tree(rows));
    }
    $open(picture, engine) {
      let value32 = search_address(engine.address, picture);
      if (value32 != null) {
        let url = value32;
        return !(() => {
          let value33 = this.host.ask("open.url", { url }, "opened");
          if (value33 != null && has(value33, "denied"))
            return !0;
          else
            return !1;
        })();
      } else if (value32 == null)
        return toast(`${engine.name}'s address doesn't start with https://`), !0;
    }
    $open_all(picture, what, engines) {
      for (let item34 of items(engines)) {
        let engine = item34;
        if (!this.$open(picture, engine))
          return this.$offer(picture, what, clone(engines));
      }
    }
    $page() {
      let builtin = collect(map(iter(ENGINES), (arg35) => arg35[0])), rows = [
        row([
          muted("A picture's, a sticker's, a reaction's (custom emoji), a server's and a person's menu get a Search row. Each engine is sent the picture's address, never the picture or anything else.")
        ])
      ];
      rows = extended(rows, group("The menu row", [row([settings_form(["row", "all_row"])])])), rows = extended(rows, group("Reverse Image Search Engines", [row([settings_form(builtin)])])), rows = extended(rows, group("Your own engines", [row([settings_form(["custom"])])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      for (let item36 of items(this.host.absorb(ctx).replies)) {
        let tag = item36[0], answer = item36[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value37;
        if (value37 = event, value37?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(ctx, input) {
      let value38 = input;
      if (value38?.kind === "menu") {
        let { action, target } = value38;
        {
          let wanted39;
          {
            let value40 = as_str(action);
            if (value40 === "image")
              wanted39 = attachment(target);
            else if (value40 === "sticker")
              wanted39 = { variant: "Sticker", data: target };
            else if (value40 === "server")
              wanted39 = { variant: "Server", data: target };
            else if (value40 === "avatar")
              wanted39 = { variant: "Avatar", data: target };
            else if (value40 === "emoji")
              wanted39 = {
                variant: "Emoji",
                data: map_or(ctx.emoji, target, (emoji) => emojiMarkup(emoji))
              };
            else
              wanted39 = void 0;
          }
          {
            let value41 = wanted39;
            if (value41 != null) {
              let wanted42 = value41;
              this.$start(wanted42);
            } else if (value41 == null)
              toast("That isn't a picture this plugin can search");
          }
        }
      } else if (value38?.kind === "widget" && (() => {
        let { slot, id } = value38;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id } = value38;
        this.$page();
      } else if (value38?.kind === "widget" && (() => {
        let { slot, id } = value38;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value38;
        {
          let picture = clone(this.picture);
          if (equal(id, "engine.all")) {
            let engines = clone(this.offered);
            this.$open_all(picture, "This picture", engines);
          } else {
            let value43, engine;
            if ((value43 = clone(and_then(and_then(strip_prefix(id, "engine."), (n) => ok(parse(n))), (n) => get(this.offered, n))), value43 != null) && (engine = value43, !0))
              this.$open(picture, engine);
          }
        }
      }
    }
  }
  var plugin = new Search;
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
