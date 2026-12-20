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

  // packages/copier/main.js
  var exports_main = {};
  __export(exports_main, {
    Copier: () => Copier,
    bare: () => bare,
    format: () => format2,
    full_date: () => full_date,
    quote: () => quote,
    snowflake_ms: () => snowflake_ms
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/copier/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copier",
    name: "Copier",
    version: "1.0.1",
    description: "A Copy… row on the menus of messages, people, conversations, servers and roles that opens a list of what Yapfast's own menus don't copy: mentions, names, a message's text as a quote, profile and canary/ptb links, role IDs, custom formats. Yapfast already copies a message's text, link and ID, a server's and channel's link and ID, and a person's ID. A port of BetterDiscord's Copier. Similar: Export Messages (saves messages to a file), Copy User Mention.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copier",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copier",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "menu",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "clipboard.write",
        "servers.read",
        "people.read",
        "messages.read"
      ]
    },
    menus: [
      {
        target: "message",
        icon: "copy",
        label: "Copy…",
        action: "message"
      },
      {
        target: "user",
        icon: "copy",
        label: "Copy…",
        action: "user"
      },
      {
        target: "channel",
        icon: "copy",
        label: "Copy…",
        action: "channel"
      },
      {
        target: "group_dm",
        icon: "copy",
        label: "Copy…",
        action: "channel"
      },
      {
        target: "server",
        icon: "copy",
        label: "Copy…",
        action: "server"
      },
      {
        target: "role",
        icon: "copy",
        label: "Copy…",
        action: "role"
      }
    ],
    settings: [
      {
        key: "show_button",
        type: "bool",
        label: "Toolbar button",
        description: "Shows a button in the message toolbar (the hover bar) that copies a message's raw text. The Copy dialog has its custom format.",
        default: !0
      },
      {
        key: "user_custom",
        type: "string",
        label: "User format",
        description: "Replacements: $id $name $tag $discriminator $creation $avatar.",
        default: "**$name** - Created at: `$creation`",
        max_length: 2000
      },
      {
        key: "message_custom",
        type: "string",
        label: "Message format",
        description: "Replacements: $authorId $authorTag $authorMention $author $message $id $timestamp $channelId $channelMention. \\n starts a new line.",
        default: "`$author` **$timestamp**\\n> $message",
        max_length: 2000
      },
      {
        key: "guild_custom",
        type: "string",
        label: "Server format",
        description: "Replacements: $id $name $icon $members $creation. $members stays empty: Yapfast doesn't know a server's member count.",
        default: "**$name** with `$members`",
        max_length: 2000
      },
      {
        key: "channel_custom",
        type: "string",
        label: "Channel format",
        description: "Replacements: $id $name $type $serverId $server $creation $channelMention.",
        default: "#$name in **$server**",
        max_length: 2000
      },
      {
        key: "voice_custom",
        type: "string",
        label: "Voice channel format",
        description: "Replacements: $id $name $type $serverId $server $creation $usersConnected $channelMention.",
        default: "**#$name** in **$server** with `$usersConnected` connected users.",
        max_length: 2000
      },
      {
        key: "role_custom",
        type: "string",
        label: "Role format",
        description: "Replacements: $colorHEX $colorRGB $colorINT $name $id $position.",
        default: "**$name** - `$colorHEX`",
        max_length: 2000
      },
      {
        key: "site",
        type: "select",
        label: "Links use",
        description: "Yapfast's own Copy link rows always give discord.com. Pick canary or ptb to get link rows for it here; profile links always use this.",
        default: "discord.com",
        options: [
          {
            value: "discord.com",
            label: "discord.com"
          },
          {
            value: "canary.discord.com",
            label: "canary.discord.com"
          },
          {
            value: "ptb.discord.com",
            label: "ptb.discord.com"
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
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
  var rsplit = (x, p) => split(x, p).rev();
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var bytes = (x) => iter(bytesArray(x));
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"), discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1], discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function discord_snowflake_ms(id) {
    let key = discord_message_id(id) ?? discord_person_id(id);
    if (discord_is_snowflake(key))
      return Number(BigInt(key) >> 22n) + 1420070400000;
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
  var room_parts = discord_room_parts, person_id = discord_person_id;
  var message_id = discord_message_id;
  function user_mention(who) {
    let id = person_id(who);
    if (discord_is_snowflake(id))
      return "<@" + id + ">";
    if (/^@.+:/.test(id))
      return id;
  }
  function channel_mention(room) {
    let id = room_parts(room)?.[1] ?? room.trim();
    if (discord_is_snowflake(id))
      return "<#" + id + ">";
  }
  function role_target(target) {
    return /^(\d{1,20}):(\d{1,20})$/.exec(target)?.slice(1) ?? [void 0, target];
  }
  function channel_link(room) {
    let pair = room_parts(room);
    if (pair)
      return "https://discord.com/channels/" + pair.join("/");
  }
  function message_link(room, message) {
    let base = channel_link(room), id = message_id(message);
    if (base && id)
      return base + "/" + id;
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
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

  // packages/copier/main.js
  function format2(template, vars) {
    let sorted = collect(iter(vars));
    sort_by_key(sorted, (arg1) => {
      let name = arg1[0];
      return -len(name);
    });
    let out = replace(template, "\\n", `
`);
    for (let item2 of items(sorted)) {
      let name = item2[0], value = item2[1];
      out = replace(out, `$${name}`, value);
    }
    return out;
  }
  function quote(text) {
    return collect(map(lines(text), (line) => `> ${line}`)).join(`
`);
  }
  function full_date(ms, offset_minutes) {
    let local = Math.trunc(integer(ms) / 1000) + offset_minutes * 60, value3 = [div_euclid(local, 86400), rem_euclid(local, 86400)], days = value3[0], seconds = value3[1], z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month4;
    if (mp < 10)
      month4 = mp + 3;
    else
      month4 = mp - 9;
    let year = yoe + era * 400 + Number(month4 <= 2), MONTHS = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ];
    return `${["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"][integer(rem_euclid(days, 7))]}, ${day} ${MONTHS[integer(month4 - 1)]} ${year} at ${format(Math.trunc(seconds / 3600), "02")}:${format(Math.trunc(seconds % 3600 / 60), "02")}`;
  }
  function snowflake_ms(id) {
    return discord_snowflake_ms(id);
  }
  function bare(id) {
    return discord_id(id) ?? id;
  }

  class Copier {
    host = new Host;
    room = "";
    options = [];
    title = "";
    template = "";
    vars = [];
    offset_minutes = 0;
    raw_for = "";
    $site() {
      let site = this.host.string("site");
      if (is_empty(site))
        return "discord.com";
      else
        return site;
    }
    $other_site() {
      return !equal(this.$site(), "discord.com");
    }
    $custom() {
      let template = this.host.string(this.template);
      return !is_empty(this.template) && !is_empty(template.trim()) ? (() => format2(template, this.vars))() : void 0;
    }
    $var(name, value) {
      let value5 = value;
      {
        let value6 = find(iter(this.vars), (arg7) => {
          let n = arg7[0];
          return equal(n, name);
        });
        if (value6 != null) {
          let slot = value6;
          slot[1] = value5;
        } else if (value6 == null)
          this.vars = append(this.vars, [name, value5]);
      }
    }
    $date(ms) {
      return full_date(ms, this.offset_minutes);
    }
    $show() {
      let rows = [row([title(this.title)])];
      for (let item8 of items(iter(this.options).enumerate())) {
        let i = item8[0], label = item8[1][0], text = item8[1][1];
        rows = append(rows, row([
          list_choice(`c${i}`, "", label, clip(replace(text, `
`, " "), 100), !1, !1)
        ]));
      }
      {
        let value9, custom;
        if ((value9 = this.$custom(), value9 != null) && (custom = value9, !0))
          rows = append(rows, row([
            list_choice("custom", "", "Custom Format", clip(replace(custom, `
`, " "), 100), !1, !1)
          ]));
      }
      dialog(tree(rows));
    }
    $draw_button() {
      if (this.host.boolean("show_button"))
        set_slot("message.actions", tree([
          row([tip(icon_button("raw", "copy", "Copy raw message"), "Copy raw message")])
        ]));
      else
        clear_slot("message.actions");
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Custom formats", [
        form([
          "user_custom",
          "message_custom",
          "guild_custom",
          "channel_custom",
          "voice_custom",
          "role_custom"
        ])
      ]);
      rows = extended(rows, group("Links and text", [form(["show_button", "site"])])), set_slot("settings.page", tree(rows));
    }
    $open(kind, target) {
      this.options = clear(this.options), this.vars = clear(this.vars), this.template = `${(() => {
        if (equal(kind, "server"))
          return "guild";
        else
          return kind;
      })()}_custom`;
      let site = this.$site();
      {
        let value10 = kind;
        if (value10 === "message") {
          this.title = "Copy from this message";
          let id = bare(target);
          this.$var("id", clone(id));
          {
            let at = snowflake_ms(id);
            if (at != null) {
              let date = this.$date(at);
              this.$var("timestamp", date);
            }
          }
          {
            let value12, channel;
            if ((value12 = room_parts(this.room), value12 != null) && (channel = value12[1], !0)) {
              {
                let value13, link;
                if (this.$other_site() && (value13 = message_link(this.room, target), value13 != null) && (link = value13, !0))
                  this.options = append(this.options, [
                    "Message link",
                    replacen(link, "https://discord.com/", `https://${site}/`, 1)
                  ]);
              }
              let value14 = [channel, channel_mention(this.room) ?? ""], channel15 = value14[0], mention = value14[1];
              this.$var("channelId", channel15), this.$var("channelMention", mention);
            }
          }
          let room = clone(this.room);
          this.$ask("messages.get", { room, message: target }, `message:${target}`);
        } else if (value10 === "user") {
          this.title = "Copy from this person";
          let id = bare(target);
          this.$var("id", clone(id));
          {
            let at = snowflake_ms(id);
            if (at != null) {
              let date = this.$date(at);
              this.$var("creation", date);
            }
          }
          this.$var("discriminator", "0"), this.options = append(this.options, [
            "Mention",
            otherwise(user_mention(id), () => `<@${id}>`)
          ]), this.options = append(this.options, ["Profile link", `https://${site}/users/${id}`]), this.$ask("people.get", { person: id }, `person:${id}`);
        } else if (value10 === "channel") {
          this.title = "Copy from this conversation";
          {
            let value17, server, channel;
            if ((value17 = room_parts(target), value17 != null) && (server = value17[0], !0) && (channel = value17[1], !0)) {
              let value18 = [channel, channel_mention(target) ?? ""], id = value18[0], mention = value18[1];
              if (this.$var("id", id), this.$var("channelMention", mention), this.$var("type", "Text"), !equal(server, "@me"))
                this.$var("serverId", server);
              {
                let at = snowflake_ms(channel);
                if (at != null) {
                  let date = this.$date(at);
                  this.$var("creation", date);
                }
              }
              this.options = append(this.options, ["Mention", channel_mention(target) ?? ""]);
              {
                let value20, link;
                if (this.$other_site() && (value20 = channel_link(target), value20 != null) && (link = value20, !0))
                  this.options = append(this.options, [
                    "Channel link",
                    replacen(link, "https://discord.com/", `https://${site}/`, 1)
                  ]);
              }
            }
          }
          this.$ask("rooms.get", { room: target }, `room:${target}`);
          {
            let value21, server;
            if ((value21 = filter(room_parts(target), (arg22) => {
              let server = arg22[0];
              return !equal(server, "@me");
            }), value21 != null) && (server = value21[0], !0)) {
              let server23 = server;
              this.$ask("servers.list", {}, `servers:${server23}`);
            }
          }
        } else if (value10 === "server") {
          this.title = "Copy from this server";
          let id = bare(target);
          this.$var("id", clone(id));
          {
            let at = snowflake_ms(id);
            if (at != null) {
              let date = this.$date(at);
              this.$var("creation", date);
            }
          }
          if (this.$other_site())
            this.options = append(this.options, ["Server link", `https://${site}/channels/${id}`]);
          this.$ask("servers.list", {}, `server:${id}`);
        } else {
          this.title = "Copy from this role";
          let value25 = role_target(target), server = value25[0], role = value25[1], id = bare(role);
          this.$var("id", clone(id)), this.options = append(this.options, ["Role ID", clone(id)]), this.options = append(this.options, ["Mention", `<@&${id}>`]);
          {
            let server27 = server;
            if (server27 != null) {
              let server28 = bare(server27);
              this.$ask("servers.details", { server: server28 }, `roles:${id}`);
            }
          }
        }
      }
      this.$show();
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      let value30 = answer;
      if (!has(value30, "ok"))
        return;
      let value = value30.ok;
      if (equal(tag, "locale")) {
        this.offset_minutes = as_i64(value?.utc_offset_minutes) ?? 0;
        return;
      }
      if (starts_with(tag, "raw:")) {
        {
          let value31, body;
          if ((value31 = as_str(value?.body_raw) ?? as_str(value?.body), value31 != null) && (body = value31, !0))
            post("clipboard.write", { text: body }), toast("Copied raw message content");
        }
        return;
      }
      if (strip_prefix(tag, "person:") != null) {
        {
          let value33, name;
          if ((value33 = as_str(value?.name), value33 != null) && (name = value33, !0))
            this.options = append(this.options, ["Username", name]), this.$var("tag", name), this.$var("name", name);
        }
        {
          let value34, display;
          if ((value34 = filter(as_str(value?.display_name), (d) => !is_empty(d)), value34 != null) && (display = value34, !0))
            this.options = append(this.options, ["Display name", display]), this.$var("name", display);
        }
        {
          let value35, avatar;
          if ((value35 = as_str(value?.avatar), value35 != null) && (avatar = value35, !0))
            this.$var("avatar", avatar);
        }
      } else if (starts_with(tag, "room:")) {
        {
          let value36, name;
          if ((value36 = as_str(value?.name), value36 != null) && (name = value36, !0))
            this.options = append(this.options, ["Name", name]), this.$var("name", name);
        }
        {
          let people = as_array(value?.voice);
          if (people != null)
            this.template = "voice_custom", this.$var("type", "Voice"), this.$var("usersConnected", to_string(len(people)));
        }
      } else {
        let value38, server;
        if ((value38 = strip_prefix(tag, "servers:") ?? strip_prefix(tag, "server:"), value38 != null) && (server = value38, !0)) {
          let value39 = and_then(as_array(value), (all) => find(iter(all), (s) => equal(as_str(s?.id), server)));
          if (value39 == null)
            return;
          let found = value39, name = as_str(found?.name) ?? "";
          if (starts_with(tag, "servers:"))
            this.$var("server", name);
          else {
            this.options = append(this.options, ["Name", clone(name)]), this.$var("name", name);
            {
              let value40, icon;
              if ((value40 = as_str(found?.icon), value40 != null) && (icon = value40, !0))
                this.$var("icon", icon);
            }
          }
        } else {
          let role = strip_prefix(tag, "roles:");
          if (role != null) {
            let value42 = and_then(as_array(value?.roles), (all) => find(iter(all), (r) => equal(as_str(r?.id), role)));
            if (value42 == null)
              return;
            let found = value42;
            this.$var("name", as_str(found?.name) ?? ""), this.$var("position", to_string(as_i64(found?.position) ?? 0));
            let colour2 = and_then(as_str(found?.colour), colour) ?? map(as_u64(found?.colour), (c) => integer(c)) ?? 0;
            this.$var("colorHEX", `#${format(colour2, "06x")}`), this.$var("colorRGB", `rgb(${colour2 >> 16 & 255}, ${colour2 >> 8 & 255}, ${colour2 & 255})`), this.$var("colorINT", to_string(colour2));
          } else if (starts_with(tag, "message:")) {
            {
              let value43, body;
              if ((value43 = filter(as_str(value?.body_raw) ?? as_str(value?.body), (b) => !is_empty(b)), value43 != null) && (body = value43, !0))
                this.options = append(this.options, ["Text as a quote", quote(body)]), this.$var("message", body);
            }
            {
              let value44, author;
              if ((value44 = as_str(value?.author?.id), value44 != null) && (author = value44, !0)) {
                let mention = otherwise(user_mention(author), () => author);
                this.options = append(this.options, ["Author's ID", author]), this.options = append(this.options, ["Author's mention", clone(mention)]), this.$var("authorId", author), this.$var("authorMention", mention);
              }
            }
            let name = as_str(value?.author?.name) ?? "", shown = otherwise(map(filter(as_str(value?.author?.display_name), (d) => !is_empty(d)), to_owned), () => clone(name));
            this.$var("authorTag", name), this.$var("author", shown);
            {
              let value45, at;
              if ((value45 = filter(as_u64(value?.at), (at) => at > 0), value45 != null) && (at = value45, !0)) {
                let date = this.$date(at);
                this.$var("timestamp", date);
              }
            }
          } else
            return;
        }
      }
      this.$show();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      {
        let value46, locale;
        if ((value46 = this.host.ask("app.locale", {}, "locale"), value46 != null && has(value46, "ok")) && (locale = value46.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.$draw_button(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched()) {
        if (this.$draw_button(), this.$page(), !is_empty(this.options))
          this.$show();
      }
      for (let item47 of items(answers.replies)) {
        let tag = item47[0], answer = item47[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value48;
        if (value48 = event, value48?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value49 = input;
      if (value49?.kind === "menu") {
        let { action, target } = value49;
        this.$open(action, target);
      } else if (value49?.kind === "widget" && (() => {
        let { slot, id } = value49;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value49;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value49?.kind === "widget" && (() => {
        let { slot, id, subject } = value49;
        return equal(slot, "message.actions") && equal(id, "raw");
      })()) {
        let { slot, id, subject } = value49;
        {
          let message = bare(subject);
          this.raw_for = clone(message);
          let room = clone(this.room);
          this.$ask("messages.get", { room, message: subject }, `raw:${message}`);
        }
      } else if (value49?.kind === "widget" && (() => {
        let id = value49.id;
        return equal(id, "custom");
      })()) {
        let id = value49.id, value50, custom;
        if ((value50 = this.$custom(), value50 != null) && (custom = value50, !0))
          post("clipboard.write", { text: custom }), toast("Copied with custom format");
      } else if (value49?.kind === "widget") {
        let id = value49.id, value51, index, value52, label, text;
        if ((value51 = and_then(strip_prefix(id, "c"), (n) => ok(parse(n))), value51 != null) && (index = value51, !0) && (value52 = get(this.options, index), value52 != null) && (label = value52[0], !0) && (text = value52[1], !0))
          post("clipboard.write", { text }), toast(`Copied the ${label.toLowerCase()}`);
      }
    }
  }
  var plugin = new Copier;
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
