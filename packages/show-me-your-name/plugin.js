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

  // packages/show-me-your-name/main.js
  var exports_main = {};
  __export(exports_main, {
    DEFAULT_TEMPLATE: () => DEFAULT_TEMPLATE,
    Item: () => Item,
    Kind: () => Kind,
    Known: () => Known,
    MEMBERS_EVERY: () => MEMBERS_EVERY,
    MOST: () => MOST,
    Make: () => Make,
    NICKNAME: () => NICKNAME,
    Names: () => Names,
    Out: () => Out,
    Smyn: () => Smyn,
    compose: () => compose,
    cut: () => cut,
    hide: () => hide,
    norm: () => norm,
    parse_template: () => parse_template,
    preset: () => preset,
    separator: () => separator,
    symbols: () => symbols,
    template_of: () => template_of
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-me-your-name/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-me-your-name",
    name: "Show Me Your Name",
    version: "1.0.1",
    description: "Shows any mix of a person's custom nickname, friend nickname, server nickname, display name and username as one name: pick a format or write a template such as {custom, friend, nick} [{display}] (@{user}). Choose where it shows, leave people out, and give anyone a custom nickname from their menu. A port of ShowMeYourName from Vencord, Equicord and BetterDiscord.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-me-your-name",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-me-your-name",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["identity", "menu"] },
    permissions: { capabilities: ["people.read", "storage"] },
    menus: [{ target: "user", icon: "id", label: "Set SMYN nickname", action: "nickname" }],
    settings: [
      {
        key: "format",
        type: "select",
        label: "Name format",
        description: "What a name is made of. The first name that exists is shown as it is; the others follow in the order given, with their brackets.",
        default: "everything",
        options: [
          { value: "everything", label: "Nickname [name] (@user)" },
          { value: "user_nick", label: "Username (nickname)" },
          { value: "nick_user", label: "Nickname (username)" },
          { value: "nick_at_user", label: "Nickname (@username)" },
          { value: "user", label: "Username only" },
          { value: "nick", label: "Nickname only" },
          { value: "custom", label: "My own template" }
        ]
      },
      {
        key: "template",
        type: "string",
        label: "Template",
        description: "Up to four parts, each one name or several to fall back on, in braces: {custom}, {friend}, {nick}, {display}, {user}. Put up to three symbols before or after a part, as [{display}] or (@{user}). Example: {custom, friend, nick} [{display}] (@{user}).",
        default: "{custom, friend, nick} [{display}] (@{user})",
        max_length: 160,
        when: { show: { setting: "format", is: "custom" } }
      },
      {
        key: "separator",
        type: "select",
        label: "Between the names",
        default: "space",
        options: [
          { value: "space", label: "A space" },
          { value: "none", label: "Nothing" },
          { value: "dot", label: "A dot" },
          { value: "dash", label: "A dash" },
          { value: "bar", label: "A bar" },
          { value: "slash", label: "A slash" },
          { value: "comma", label: "A comma" },
          { value: "custom", label: "My own" }
        ]
      },
      {
        key: "separator_text",
        type: "string",
        label: "My own separator",
        description: "Put between the names, as typed.",
        default: "",
        max_length: 8,
        placeholder: " | ",
        when: { show: { setting: "separator", is: "custom" } }
      },
      { key: "remove_duplicates", type: "bool", label: "Leave out repeated names", description: "If two of the names are the same, show it once.", default: !0 },
      { key: "split_names", type: "bool", label: "Tell nicknames from display names", description: "Yapfast gives one name per person: the server nickname if they have one, else the display name. On, each profile is fetched once to tell the two apart: one Discord request per person and server.", default: !1 },
      { key: "messages", type: "bool", label: "In messages", description: "On the author line of each message.", default: !0 },
      { key: "mentions", type: "bool", label: "In mentions", default: !0 },
      { key: "member_list", type: "bool", label: "In the member list", default: !0 },
      { key: "voice", type: "bool", label: "In the voice list", default: !0 },
      { key: "typing", type: "bool", label: "In who is typing", default: !0 },
      { key: "profiles", type: "bool", label: "On profiles", description: "The card and the full profile. Yapfast's handle line under the name already shows the username.", default: !0 },
      { key: "own", type: "bool", label: "My own name too", default: !0 },
      { key: "friend_only_dms", type: "bool", label: "Friend nicknames only in DMs", description: "In servers, a friend's nickname for someone isn't used.", default: !1 },
      { key: "custom_only_dms", type: "bool", label: "Custom nicknames only in DMs", description: "In servers, the nicknames you set here aren't used.", default: !1 },
      { key: "skip_people", type: "person", multiple: !0, label: "Leave these people as they are", description: "Their names stay as Yapfast shows them." },
      {
        key: "streamer",
        type: "select",
        label: "Hide names",
        description: "Yapfast can't tell a plugin that streamer mode is on, so this is a switch of its own: it cuts the names it covers to their first letter.",
        default: "off",
        options: [
          { value: "off", label: "Off" },
          { value: "usernames", label: "Usernames" },
          { value: "all", label: "Every name" }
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x;
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var ok_or_else = (x, fn) => x ?? error(fn());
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
  var contains_key = has, first = (x) => x?.[0];
  var keys = (x) => iter(Object.keys(x));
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
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var is_control = (c) => /^\p{Cc}$/u.test(c);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var and = (x, y) => x == null ? void 0 : y;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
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
  function refresh_identity(person) {
    post("identity.refresh", { person });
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
  function places(list) {
    let out = [];
    for (let item3 of items(list)) {
      let place = item3;
      if (!contains(out, place))
        out = append(out, enumName(place));
    }
    return out;
  }
  class Identity {
    toJSON() {
      let result = { ...this };
      if (this.display_name == null)
        delete result.display_name;
      if (this.name_colour == null)
        delete result.name_colour;
      if (this.avatar == null)
        delete result.avatar;
      if (this.banner == null)
        delete result.banner;
      if (this.decoration == null)
        delete result.decoration;
      if (this.pronouns == null)
        delete result.pronouns;
      if (is_empty(this.badges))
        delete result.badges;
      if (is_empty(this.places))
        delete result.places;
      if (is_empty(this.name_places))
        delete result.name_places;
      if (is_empty(this.colour_places))
        delete result.colour_places;
      if (is_empty(this.avatar_places))
        delete result.avatar_places;
      return result;
    }
    display_name = void 0;
    name_colour = void 0;
    avatar = void 0;
    banner = void 0;
    decoration = void 0;
    pronouns = void 0;
    badges = [];
    places = [];
    name_places = [];
    colour_places = [];
    avatar_places = [];
    $name(name) {
      let name5 = name.trim();
      return this.display_name = !is_empty(name5) ? (() => name5)() : void 0, this;
    }
    $name_colour(rgb) {
      return this.name_colour = rgb & 16777215, this;
    }
    $name_colour_code(code) {
      return this.name_colour = and_then(own_colour(code), (code6) => ok(from_str_radix(code6.slice(1, void 0), 16))), this;
    }
    $avatar(url) {
      return this.avatar = url, this;
    }
    $places(list) {
      return this.places = places(list), this;
    }
    $name_places(list) {
      return this.name_places = places(list), this;
    }
    $colour_places(list) {
      return this.colour_places = places(list), this;
    }
    $avatar_places(list) {
      return this.avatar_places = places(list), this;
    }
    $is_empty() {
      return this.display_name == null && this.name_colour == null && this.avatar == null && this.banner == null && this.decoration == null && this.pronouns == null && is_empty(this.badges);
    }
    $into_answer() {
      if (this.$is_empty())
        return;
      else
        return ok(this);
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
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
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
  }
  function toned(cell45, tone) {
    return cell45.tone = cell_tone(tone), cell45;
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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

  // kit/people.js
  var EXCEPT = "Everyone except these", ONLY = "Only these", OPTIONS = 64, SEEN = 500;

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      if (is_empty(this.username))
        delete result.username;
      return result;
    }
    id = "";
    name = "";
    avatar = "";
    username = "";
  }

  class People {
    allow = !1;
    people = [];
    $listed(person) {
      return iter(this.people).any((listed) => equal(listed.id, person));
    }
    $covers(person) {
      return equal(this.$listed(person), this.allow);
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    list = "";
    add = "";
    search = "";
    empty_except = "";
    empty_only = "";
    nobody = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Who it counts",
        except: EXCEPT,
        only: ONLY,
        list: "People",
        add: "Add a person",
        search: "Search for a person",
        empty_except: "Nobody yet, so it counts everyone.",
        empty_only: "Nobody yet. It counts nobody until you add someone.",
        nobody: "Your friends, the people in the open conversation and the people who write while it runs show up here."
      });
    }
  }

  class Candidate {
    person = new Person;
    source = "Me";
    label = "";
  }

  class Picker {
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    default_allow = !1;
    people = new People;
    known = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    static default_() {
      return Picker.named("people");
    }
    static named(name) {
      return Object.assign(new Picker, {
        name,
        labels: Labels.default_(),
        fixed: void 0,
        default_allow: !1,
        people: new People,
        known: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.people.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.people.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(person) {
      return this.people.$covers(person);
    }
    $listed(person) {
      return this.people.$listed(person);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.people = Object.assign(new People, { allow: this.default_allow, people: [] }, host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.people.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      for (let item2 of items([
        ["account.me", "me"],
        ["people.friends", "friends"],
        ["people.members", "members"]
      ])) {
        let call = item2[0], what = item2[1];
        {
          let answer = host.ask(call, {}, this.$tag(what));
          if (answer != null)
            this.$take(what, answer);
        }
      }
    }
    $answered(tag, answer) {
      let value4 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value4 == null)
        return !1;
      let what = value4;
      return (() => {
        let value5 = what;
        if (value5 === "me" || value5 === "friends" || value5 === "members")
          return !0;
        else
          return !1;
      })() && this.$take(what, answer);
    }
    $seen(id, name, avatar) {
      let id6 = discord_person_id(id), fresh = !iter(this.known).any((known) => equal(known.person.id, id6));
      if (fresh && filter(iter(this.known), (known) => equal(known.source, "Seen")).count() >= SEEN) {
        let value7, at;
        if ((value7 = iter(this.known).position((known) => equal(known.source, "Seen")), value7 != null) && (at = value7, !0))
          remove(this.known, at);
      }
      return this.$offer(Object.assign(new Person, { id: id6, name, avatar, username: "" }), "Seen"), fresh;
    }
    $take(what, answer) {
      let value8 = answer;
      if (!has(value8, "ok"))
        return !1;
      let value = value8.ok, value10 = (() => {
        let value9 = [what, value];
        if (value9[0] === "me" && object(value9[1]))
          return ["Me", [clone(value)]];
        else if (value9[0] === "friends" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Friend", clone(all)];
        } else if (value9[0] === "members" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Member", clone(all)];
        } else
          return !1;
      })(), source = value10[0], list = value10[1];
      for (let item11 of items(list)) {
        let person = item11, value12 = filter(as_str(person?.id), (id) => !is_empty(id));
        if (value12 == null)
          continue;
        let id = value12, name = as_str(person?.display_name) ?? as_str(person?.name) ?? id;
        this.$offer(Object.assign(new Person, {
          id,
          name,
          avatar: as_str(person?.avatar) ?? "",
          username: as_str(person?.username) ?? and(as_str(person?.display_name), as_str(person?.name)) ?? ""
        }), source);
      }
      return !0;
    }
    $offer(person, source) {
      if (is_empty(person.id))
        return;
      if (person.id = discord_person_id(person.id), !starts_with(person.avatar, "https://"))
        person.avatar = clear(person.avatar);
      if (is_empty(person.name.trim()))
        person.name = `User ${person.id}`;
      if (equal(person.username, person.name))
        person.username = clear(person.username);
      {
        let value13 = find(iter(this.known), (known) => equal(known.person.id, person.id));
        if (value13 != null) {
          let known = value13;
          if (source < known.source)
            known.source = source, known.person.name = person.name;
          if (!is_empty(person.avatar))
            known.person.avatar = person.avatar;
          if (!is_empty(person.username))
            known.person.username = person.username;
        } else if (value13 == null)
          this.known = append(this.known, Object.assign(new Candidate, { label: clone(person.name), person, source }));
      }
      this.$sort();
    }
    $sort() {
      sort_by(this.known, (a, b) => cmp(a.source, b.source) || (() => cmp(a.person.name.toLowerCase(), b.person.name.toLowerCase()))());
      let count = Object.create(null);
      for (let item14 of items(this.known))
        increment(count, clone(item14.person.name), 1);
      let used = Object.create(null);
      for (let item15 of items(this.known)) {
        let known = item15, name = known.person.name;
        known.label = (() => {
          if (count[name] < 2)
            return clone(name);
          else if (!is_empty(known.person.username))
            return `${name} (@${known.person.username})`;
          else {
            let n = entry(used, clone(name)).$or_default();
            return n += 1, `${name} (${n})`;
          }
        })();
      }
    }
    $offered() {
      let find = this.finding.trim().toLowerCase(), matching = collect(filter(filter(iter(this.known), (known) => !this.people.$listed(known.person.id)), (known) => is_empty(find) || contains(known.person.name.toLowerCase(), find) || contains(known.person.username.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode16;
        if (this.people.allow)
          mode16 = labels.only;
        else
          mode16 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode16))
        ]));
      }
      let listed = this.people.people, caption17;
      if (is_empty(listed))
        caption17 = clone(labels.list);
      else
        caption17 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption17)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.people.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item18 of items(iter(listed).enumerate())) {
        let index = item18[0], person = item18[1], known = map(find(iter(this.known), (known) => equal(known.person.id, person.id)), (known) => known.person), avatar = filter(map(known, (known19) => as_str(known19.avatar)), (avatar) => !is_empty(avatar)) ?? person.avatar, username20;
        if (is_empty(person.username))
          username20 = map(known, (known21) => as_str(known21.username)) ?? "";
        else
          username20 = person.username;
        let sub22;
        if (is_empty(username20))
          sub22 = "";
        else
          sub22 = `@${username20}`;
        let shown = filter(as_str(person.name), (name25) => !is_empty(name25.trim())) ?? filter(map(known, (known24) => as_str(known24.name)), (name23) => !is_empty(name23.trim())), shown26 = map_or_else(shown, () => `User ${person.id}`, to_owned);
        rows = append(rows, row([
          list_row(avatar, shown26, sub22, !0, [ghost(`${name}.remove.${index}`, "Remove")])
        ]));
      }
      let value27 = this.$offered(), free = value27[0], more = value27[1];
      if (len(this.known) > 12)
        rows = append(rows, row([input(`${name}.find`, labels.search, this.finding)]));
      if (is_empty(free)) {
        let line28;
        if (!is_empty(this.finding.trim()))
          line28 = "Nobody matches the search.";
        else if (is_empty(this.known))
          line28 = labels.nobody;
        else
          line28 = "Nobody more to add.";
        rows = append(rows, row([muted(line28)]));
      } else {
        let options = collect(map(iter(free), (c) => [clone(c.label), clone(c.person.avatar)])), chosen = clone((find(iter(free), (c) => equal(c.label, this.choosing)) ?? free[0]).label);
        if (rows = append(rows, row([
          setting_with(labels.add, "", [
            picker_with_icons(`${name}.pick`, "", options, chosen),
            small(secondary(`${name}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(host, id, value) {
      let value29 = this.$edit(id, value);
      if (value29 === "Changed")
        return host.put(this.name, this.people), !0;
      else if (value29 === "Redraw")
        return this.redraw = !0, !1;
      else if (value29 === "None")
        return !1;
    }
    $edit(id, value) {
      let value30 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value30 == null)
        return "None";
      let rest = value30;
      {
        let value31 = rest;
        if (value31 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.people.allow))
            return "None";
          this.people.allow = allow;
        } else if (value31 === "pick")
          return this.choosing = value, "None";
        else if (value31 === "find")
          return this.finding = value, "Redraw";
        else if (value31 === "add") {
          let free = this.$offered()[0], value33 = map(find(iter(free), (c) => equal(c.label, this.choosing)) ?? first(free), (c) => clone(c.person));
          if (value33 == null)
            return "None";
          let pick = value33;
          this.people.people = append(this.people.people, pick), this.choosing = clear(this.choosing);
        } else {
          let value34 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value34 == null)
            return "None";
          let index = value34;
          if (index >= len(this.people.people))
            return "None";
          remove(this.people.people, index);
        }
      }
      return "Changed";
    }
    $add_from_menu(host, id, name) {
      if (is_empty(id) || this.people.$listed(id))
        return !1;
      let person = this.$person_for(id, name);
      {
        let value35, found;
        if (is_empty(person.name) && (value35 = host.ask("people.get", { person: id }, this.$tag("person")), value35 != null && has(value35, "ok")) && (found = value35.ok, !0) && is_object(found)) {
          if (person.name = as_str(found?.display_name) ?? as_str(found?.name) ?? "", is_empty(person.avatar))
            person.avatar = filter(as_str(found?.avatar), (a) => starts_with(a, "https://")) ?? "";
        }
      }
      return this.$list(person), host.put(this.name, this.people), !0;
    }
    $remove(host, id) {
      let before = len(this.people.people);
      if (retain(this.people.people, (person) => !equal(person.id, id)), equal(len(this.people.people), before))
        return !1;
      return host.put(this.name, this.people), !0;
    }
    $person_for(id, name) {
      let known = map(find(iter(this.known), (known) => equal(known.person.id, id)), (known) => clone(known.person)), person = otherwise(known, () => Object.assign(new Person, { id }));
      if (!is_empty(name.trim()))
        person.name = name.trim();
      return person;
    }
    $list(person) {
      if (is_empty(person.name))
        person.name = `User ${person.id}`;
      this.people.people = append(this.people.people, person);
    }
  }

  // packages/show-me-your-name/main.js
  var DEFAULT_TEMPLATE = "{custom, friend, nick} [{display}] (@{user})";
  function preset(format) {
    return (() => {
      let value1 = format;
      if (value1 === "everything")
        return DEFAULT_TEMPLATE;
      else if (value1 === "user_nick")
        return "{user} ({custom, friend, nick, display})";
      else if (value1 === "nick_user")
        return "{custom, friend, nick, display} ({user})";
      else if (value1 === "user")
        return "{user}";
      else if (value1 === "nick")
        return "{custom, friend, nick, display}";
      else if (value1 === "nick_at_user")
        return "{custom, friend, nick, display} (@{user})";
      else
        return;
    })();
  }
  function symbols(text) {
    let count = chars(text).count();
    return contains(range(1, 4), count) && chars(text).all((c) => !is_alphanumeric(c) && !is_whitespace(c) && !is_control(c));
  }
  function parse_template(template) {
    try {
      let tokens = [], value2 = ["", 0], current = value2[0], depth = value2[1];
      for (let item3 of items(chars(template.trim()))) {
        let c = item3;
        {
          let value4 = c;
          if (value4 === "{")
            depth += 1;
          else if (value4 === "}")
            depth -= 1;
        }
        if (is_whitespace(c) && depth <= 0) {
          if (!is_empty(current))
            tokens = append(tokens, take(current, (next) => current = next));
        } else
          current = append(current, c);
      }
      if (!is_empty(current))
        tokens = append(tokens, current);
      if (is_empty(tokens))
        return error("The template is empty.");
      if (len(tokens) > 4)
        return error("A template has at most four parts.");
      let items2 = [];
      for (let item5 of items(tokens)) {
        let token = item5, value6 = [find(token, "{"), rfind(token, "}")];
        if (!(value6[0] != null && value6[1] != null))
          return error(`"${token}" has no name in braces, such as {user}.`);
        let open = value6[0], close = value6[1];
        if (close < open)
          return error(`"${token}" has its braces the wrong way round.`);
        let value7 = [token.slice(0, open), token.slice(open + 1, close), token.slice(close + 1, void 0)], prefix = value7[0], inner = value7[1], suffix = value7[2];
        if (contains(inner, "{") || contains(inner, "}"))
          return error(`"${token}" has braces inside braces.`);
        for (let item8 of items([
          ["before", prefix],
          ["after", suffix]
        ])) {
          let what = item8[0], around = item8[1];
          if (!is_empty(around) && !symbols(around))
            return error(`"${token}": only one to three symbols may stand ${what} a name.`);
        }
        let kinds = [];
        for (let item9 of items(filter(map(split(inner, ","), trim), (word) => !is_empty(word)))) {
          let word = item9;
          kinds = append(kinds, requireValue(ok_or_else(Kind.parse(word), () => `"${word}" isn't a name: use custom, friend, nick, display or user.`)));
        }
        if (is_empty(kinds))
          return error(`"${token}" has no name in its braces.`);
        if (len(kinds) > 5)
          return error(`"${token}" has more than five names to fall back on.`);
        items2 = append(items2, Object.assign(new Item, { prefix, suffix, kinds }));
      }
      return items2;
    } catch (error) {
      return propagate(error);
    }
  }
  function compose(items2, names, make) {
    try {
      let outs = collect(map(iter(items2).filter_map((item) => iter(item.kinds).find_map((kind) => map(names.$get(kind), (name) => Object.assign(new Out, {
        kind,
        name,
        prefix: clone(item.prefix),
        suffix: clone(item.suffix)
      })))), to_owned));
      if (is_empty(outs))
        return;
      if (make.remove_duplicates) {
        let different = [];
        for (let item10 of items(iter(outs).flatten()))
          insert(different, item10.name.toLowerCase());
        let prioritise_user = len(different) > 1;
        for (let item11 of items(range(1, len(outs)).rev())) {
          let later = item11;
          for (let item12 of items(range(0, later).rev())) {
            let earlier = item12, value13 = [outs[earlier], outs[later]];
            if (!(value13[0] != null && value13[1] != null))
              continue;
            let a = value13[0], b = value13[1];
            if (!equal(a.name.toLowerCase(), b.name.toLowerCase()))
              continue;
            if (equal(b.kind, "User") && prioritise_user)
              outs[earlier] = void 0;
            else
              outs[later] = void 0;
          }
        }
      }
      let left = iter(outs).flatten(), text = requireValue(left.next()).name;
      for (let item14 of items(left)) {
        let out = item14;
        text += make.separator, text += out.prefix, text += out.name, text += out.suffix;
      }
      return text;
    } catch (error) {
      return propagate(error);
    }
  }
  function cut(name) {
    return map(chars(name).next(), (first) => `${first}...`) ?? "";
  }
  function hide(names, how) {
    if (equal(how, "off"))
      return;
    let user = map(clone(names.user), (user) => user.toLowerCase()), cutting = (key, is_user) => {
      let name = names[key];
      {
        let text = name;
        if (text != null) {
          if (equal(how, "all") || is_user || equal(user, as_str(text.toLowerCase())))
            names[key] = cut(text);
        }
      }
    };
    cutting("custom", !1), cutting("friend", !1), cutting("nick", !1), cutting("display", !1), cutting("user", !0);
  }
  function separator(host) {
    return (() => {
      let value16 = as_str(host.string("separator"));
      if (value16 === "none")
        return "";
      else if (value16 === "dot")
        return " · ";
      else if (value16 === "dash")
        return " - ";
      else if (value16 === "bar")
        return " | ";
      else if (value16 === "slash")
        return " / ";
      else if (value16 === "comma")
        return ", ";
      else if (value16 === "custom")
        return host.string("separator_text");
      else
        return " ";
    })();
  }
  function template_of(host) {
    let format = host.string("format");
    {
      let value17 = preset(format);
      if (value17 != null)
        return value17;
      else if (value17 == null)
        return host.string("template");
    }
  }
  function norm(id) {
    return discord_id(id) ?? id;
  }
  var MOST = 2000, MEMBERS_EVERY = 25, NICKNAME = 32;

  class Item {
    prefix = "";
    suffix = "";
    kinds = [];
  }

  class Names {
    custom = void 0;
    friend = void 0;
    nick = void 0;
    display = void 0;
    user = void 0;
    $get(kind) {
      return filter(map((() => {
        let value18 = kind;
        if (value18 === "Custom")
          return this.custom;
        else if (value18 === "Friend")
          return this.friend;
        else if (value18 === "Nick")
          return this.nick;
        else if (value18 === "Display")
          return this.display;
        else if (value18 === "User")
          return this.user;
      })(), trim), (name) => !is_empty(name));
    }
  }

  class Make {
    remove_duplicates = !1;
    separator = "";
    static default_() {
      return Object.assign(new Make, { remove_duplicates: !0, separator: " " });
    }
  }

  class Out {
    kind = "Custom";
    name = "";
    prefix = "";
    suffix = "";
  }

  class Known {
    username = void 0;
    friend = void 0;
  }

  class Smyn {
    host = new Host;
    names = Object.create(null);
    named = Picker.default_();
    known = Object.create(null);
    wanted = Object.create(null);
    tried = [];
    profiles = Object.create(null);
    profiling = [];
    asked = 0;
    members_at = void 0;
    members_out = !1;
    editing = void 0;
    who = void 0;
    static default_() {
      return Object.assign(new Smyn, {
        host: new Host,
        names: Object.create(null),
        named: Picker.named("named").$labels(Object.assign(Labels.default_(), {
          list: "Custom nicknames",
          add: "Give someone a nickname",
          empty_except: "Nobody yet. Pick someone below, or choose Set SMYN nickname in a person's menu."
        })).$fixed(!1),
        known: Object.create(null),
        wanted: Object.create(null),
        tried: [],
        profiles: Object.create(null),
        profiling: [],
        asked: 0,
        members_at: void 0,
        members_out: !1,
        editing: void 0,
        who: void 0
      });
    }
    $places() {
      return collect(map(filter(iter([
        ["messages", "Message"],
        ["mentions", "Mention"],
        ["member_list", "MemberList"],
        ["voice", "Voice"],
        ["typing", "Typing"],
        ["profiles", "Profile"]
      ]), (arg20) => {
        let key = arg20[0];
        return this.host.boolean(key);
      }), (arg19) => arg19[1]));
    }
    $skipped(person) {
      let id = norm(person);
      {
        let value21 = this.host.setting("skip_people");
        if (value21 != null && Array.isArray(value21))
          return iter(value21).filter_map(as_str).any((skipped) => equal(norm(skipped), id));
        else if (value21 != null && typeof value21 === "string") {
          let one = value21;
          return !is_empty(one) && equal(norm(one), id);
        } else
          return !1;
      }
    }
    $make() {
      return Object.assign(new Make, {
        remove_duplicates: this.host.boolean("remove_duplicates"),
        separator: separator(this.host)
      });
    }
    $want(person) {
      let id = norm(person);
      if (contains_key(this.wanted, id))
        return;
      if (len(this.wanted) > MOST)
        this.wanted = clear(this.wanted);
      insert(this.wanted, id, person), this.$ask_members();
    }
    $ask_members() {
      if (this.members_out || is_some_and(this.members_at, (at) => this.asked < at + MEMBERS_EVERY))
        return;
      this.members_at = this.asked;
      {
        let answer = this.host.ask("people.members", {}, "members");
        if (answer != null)
          this.$members_answered(answer);
        else
          this.members_out = !0;
      }
    }
    $members_answered(answer) {
      this.members_out = !1;
      let value23 = answer;
      if (!(has(value23, "ok") && Array.isArray(value23.ok)))
        return;
      let list = value23.ok;
      if (len(this.known) > MOST)
        this.known = clear(this.known);
      let learnt = !1;
      for (let item24 of items(list)) {
        let member = item24, value25 = as_str(member?.id);
        if (value25 == null)
          continue;
        let id26 = norm(value25);
        {
          let value27, user;
          if ((value27 = filter(as_str(member?.display_name), (user) => !is_empty(user)), value27 != null) && (user = value27, !0))
            entry(this.known, clone(id26)).$or_insert_with(() => new Known).username = user;
        }
        learnt |= remove(this.wanted, id26) != null;
      }
      let left = collect(map(iter(this.wanted), (arg28) => {
        let id = arg28[0], person = arg28[1];
        return [clone(id), clone(person)];
      }));
      for (let item29 of items(left)) {
        let id = item29[0], person = item29[1];
        if (insert(this.tried, clone(id))) {
          let answer31 = this.host.ask("people.get", { person }, `get ${person}`);
          if (answer31 != null)
            this.$get_answered(person, answer31);
        }
      }
      if (learnt)
        refresh_identity(void 0);
    }
    $get_answered(person, answer) {
      let value32 = answer;
      if (!has(value32, "ok"))
        return;
      let found = value32.ok, value33 = filter(as_str(found?.display_name), (shown) => !is_empty(shown));
      if (value33 == null)
        return;
      let shown = value33, id = norm(person), known = entry(this.known, clone(id)).$or_insert_with(() => new Known);
      if (as_bool(found?.own) ?? !1)
        known.username = shown;
      else
        known.friend = shown;
      remove(this.wanted, id), refresh_identity(person);
    }
    $profile_wanted(person, server) {
      let key = [norm(person), norm(server)];
      if (contains_key(this.profiles, key) || !insert(this.profiling, key))
        return;
      {
        let answer = this.host.ask("people.profile", { person, server }, `profile ${server} ${person}`);
        if (answer != null)
          this.$profile_answered(person, server, answer);
      }
    }
    $profile_answered(person, server, answer) {
      let key = [norm(person), norm(server)];
      remove(this.profiling, key);
      let value35 = answer;
      if (!has(value35, "ok"))
        return;
      let profile = value35.ok;
      if (!is_object(profile))
        return;
      let name = map(filter(as_str(profile?.name), (name) => !is_empty(name)), to_owned), nick = map(filter(and_then(find(iter(as_array(profile?.mutual_servers)), (entry) => is_some_and(as_str(entry?.id), (id) => equal(norm(id), norm(server)))), (entry) => as_str(entry?.nick)), (nick) => !is_empty(nick)), to_owned);
      if (len(this.profiles) > MOST)
        this.profiles = clear(this.profiles);
      insert(this.profiles, key, [name, nick]), refresh_identity(person);
    }
    $names_of(request) {
      let id = norm(request.person), in_guild = request.server != null, shown = filter(request.name.trim(), (name) => !is_empty(name)), user = otherwise(filter(clone(request.username), (user) => !is_empty(user)), () => and_then(get(this.known, id), (known) => clone(known.username)));
      if (user == null)
        this.$want(request.person), user = and_then(get(this.known, id), (known) => clone(known.username));
      let value36 = [
        clone(shown),
        (() => {
          if (in_guild)
            return shown;
          else
            return;
        })()
      ], display = value36[0], nick = value36[1];
      {
        let value37, server;
        if (this.host.boolean("split_names") && (value37 = request.server, value37 != null) && (server = value37, !0)) {
          if (!contains_key(this.profiles, [clone(id), norm(server)]))
            this.$profile_wanted(request.person, server);
          {
            let value38, name, server_nick;
            if ((value38 = clone(get(this.profiles, [clone(id), norm(server)])), value38 != null) && (name = value38[0], !0) && (server_nick = value38[1], !0))
              display = name ?? display, nick = server_nick;
          }
        }
      }
      let friend = filter(and_then(get(this.known, id), (known) => clone(known.friend)), (arg39) => !(in_guild && this.host.boolean("friend_only_dms"))), custom = filter(clone(get(this.names, id)), (arg40) => !(in_guild && this.host.boolean("custom_only_dms")));
      return Object.assign(new Names, {
        custom,
        friend,
        nick,
        display,
        user
      });
    }
    $identity(request) {
      try {
        if (this.asked += 1, this.named.$seen(norm(request.person), request.name.trim(), ""), request.own && !this.host.boolean("own") || this.$skipped(request.person))
          return;
        let places = this.$places();
        if (is_empty(places))
          return;
        let items = requireValue(ok(otherwise(parse_template(template_of(this.host)), (arg41) => parse_template(DEFAULT_TEMPLATE)))), names = this.$names_of(request);
        hide(names, this.host.string("streamer"));
        let name = requireValue(compose(items, names, this.$make()));
        if (equal(name, request.name))
          return;
        return new Identity().$name(clip(name, 64)).$places(places).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $preview() {
      let template = template_of(this.host), sample = Object.assign(new Names, {
        custom: void 0,
        friend: void 0,
        nick: "Ada",
        display: "Ada Lovelace",
        user: "ada_l"
      }), rows = [row([caption("Preview")])];
      {
        let value42 = parse_template(template);
        if (!failed(value42)) {
          let items = value42;
          {
            let shown = compose(items, sample, this.$make()) ?? "";
            rows = append(rows, row([text(shown)])), rows = append(rows, row([
              muted("For someone with the nickname Ada, the display name Ada Lovelace, and the username ada_l.")
            ]));
          }
        } else if (failed(value42)) {
          let why = value42.failure;
          rows = append(rows, row([
            toned(icon_text("bell", `${why} The default template is used.`), "warning")
          ]));
        }
      }
      return rows;
    }
    $draw_page() {
      let rows = sections([
        ["Format", ["format", "template", "separator", "separator_text", "remove_duplicates", "split_names"]]
      ]);
      rows = extended(rows, this.$preview()), rows = extended(rows, sections([
        ["Where it shows", ["messages", "mentions", "member_list", "voice", "typing", "profiles"]],
        ["Whose names", ["own", "friend_only_dms", "custom_only_dms", "skip_people"]],
        ["Streamer mode", ["streamer"]]
      ]));
      let listed = this.named.people.people, caption43;
      if (is_empty(listed))
        caption43 = "Custom nicknames";
      else
        caption43 = `Custom nicknames · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption43)])), is_empty(listed))
        rows = append(rows, row([muted(this.named.labels.empty_except)]));
      for (let item44 of items(iter(listed).enumerate())) {
        let index = item44[0], person = item44[1], nickname = clone(get(this.names, norm(person.id))) ?? "";
        rows = append(rows, row([
          list_row(person.avatar, person.name, nickname, !0, [
            ghost(`open.${index}`, "Edit"),
            ghost(`named.remove.${index}`, "Remove")
          ])
        ]));
      }
      let skip = 1 + Math.max(len(listed), 1);
      rows = extended(rows, iter(this.named.$rows("")).skip(skip)), set_slot("settings.page", tree(rows));
    }
    $settle() {
      this.names = this.host.get("names") ?? Object.create(null);
      let names = this.names;
      retain(this.named.people.people, (person) => contains_key(names, norm(person.id)));
      for (let item45 of items(keys(this.names))) {
        let id = item45;
        if (!this.named.$listed(id))
          this.named.people.people = append(this.named.people.people, Object.assign(new Person, { id: clone(id), name: `User ${id}` }));
      }
      let list = clone(this.named.people);
      this.host.put("named", list);
    }
    $open(person) {
      let current = clone(get(this.names, norm(person))) ?? "";
      this.who = void 0;
      {
        let answer = this.host.ask("people.get", { person }, "who");
        if (answer != null)
          this.$who_answered(answer);
      }
      this.editing = [person, current], this.$draw_dialog();
    }
    $who_answered(answer) {
      let value47 = answer;
      if (!has(value47, "ok"))
        return;
      let found = value47.ok, name = filter(as_str(found?.name), (name) => !is_empty(name)) ?? as_str(found?.display_name) ?? "";
      if (is_empty(name))
        return;
      let avatar = filter(as_str(found?.avatar), (avatar) => starts_with(avatar, "https://")) ?? "";
      this.who = [name, avatar];
    }
    $draw_dialog() {
      let value48 = this.editing;
      if (value48 == null)
        return;
      let person = value48[0], value = value48[1], placeholder = otherwise(map(this.who, (arg49) => {
        let name = arg49[0];
        return clone(name);
      }), () => `User ${norm(person)}`), rows = [row([title("SMYN Nickname")])];
      rows = append(rows, row([muted("A nickname only you see. Show it with {custom} in the template.")])), rows = extended(rows, group("SMYN Nickname", [row([input("name", clip(placeholder, 64), value)])])), rows = append(rows, end_buttons([danger("reset", "Reset SMYN nickname"), primary("save", "Save")])), dialog(tree(rows));
    }
    $finish(save) {
      let value50 = take(this.editing, (v) => this.editing = void 0);
      if (value50 == null)
        return;
      let person = value50[0], value = value50[1], id = norm(person), value51 = joinText(chars(value.trim()).take(NICKNAME)), saved = save && !is_empty(value51);
      if (saved)
        insert(this.names, clone(id), value51);
      else
        remove(this.names, id);
      this.host.put("names", this.names);
      let who = take(this.who, (v) => this.who = void 0);
      if (saved) {
        let value52 = clone(who) ?? "", name = value52[0], avatar = value52[1];
        {
          let value53 = find(iter(this.named.people.people), (listed) => equal(norm(listed.id), id));
          if (value53 != null) {
            let listed = value53;
            if (!is_empty(name))
              listed.name = name;
            if (!is_empty(avatar))
              listed.avatar = avatar;
          } else if (value53 == null)
            this.named.people.people = append(this.named.people.people, Object.assign(new Person, {
              id: clone(id),
              name: (() => {
                if (is_empty(name))
                  return `User ${id}`;
                else
                  return name;
              })(),
              avatar
            }));
        }
        let list = clone(this.named.people);
        this.host.put("named", list);
      } else
        this.named.$remove(this.host, id);
      clear_slot("dialog"), refresh_identity(person), this.$draw_page();
      let name = otherwise(map(who, (arg54) => arg54[0]), () => "them");
      if (saved)
        toast_icon(`Saved your nickname for ${name}`, "check");
      else
        toast_icon(`Reset your nickname for ${name}`, "id");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.named.$load(this.host), this.$settle(), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        refresh_identity(void 0), this.$draw_page();
      for (let item55 of items(answers.replies)) {
        let tag = item55[0], answer = item55[1];
        if (this.named.$answered(tag, answer))
          this.$draw_page();
        else if (equal(tag, "members"))
          this.$members_answered(answer);
        else if (equal(tag, "who")) {
          if (this.$who_answered(answer), this.editing != null)
            this.$draw_dialog();
        } else {
          let person = strip_prefix(tag, "get ");
          if (person != null)
            this.$get_answered(person, answer);
          else {
            let value57, rest, value58, server, person;
            if ((value57 = strip_prefix(tag, "profile "), value57 != null) && (rest = value57, !0) && (value58 = split_once(rest, " "), value58 != null) && (server = value58[0], !0) && (person = value58[1], !0))
              this.$profile_answered(person, server, answer);
          }
        }
      }
    }
    $input(_ctx, input) {
      let value59 = input;
      if (value59?.kind === "menu" && (() => {
        let { action, target } = value59;
        return equal(action, "nickname");
      })()) {
        let { action, target } = value59;
        this.$open(target);
      } else if (value59?.kind === "widget" && (() => {
        let { slot, id, value } = value59;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value59;
        if (equal(id, "#opened"))
          this.named.$refresh(this.host), this.$draw_page();
        else {
          let value60, index;
          if ((value60 = and_then(strip_prefix(id, "open."), (index) => ok(parse(index))), value60 != null) && (index = value60, !0)) {
            let value61, person;
            if ((value61 = map(get(this.named.people.people, index), (person) => clone(person.id)), value61 != null) && (person = value61, !0))
              this.$open(person);
          } else {
            let before = collect(map(iter(this.named.people.people), (person) => clone(person.id)));
            if (this.named.$input(this.host, id, value)) {
              let now = collect(map(iter(this.named.people.people), (person) => clone(person.id)));
              {
                let value62, added;
                if ((value62 = clone(find(iter(now), (id63) => !contains(before, id63))), value62 != null) && (added = value62, !0))
                  this.named.$remove(this.host, added), this.$open(added);
                else {
                  let keep = unique(map(iter(now), (id64) => norm(id64))), before65 = len(this.names);
                  if (retain(this.names, (person, arg66) => contains(keep, person)), !equal(len(this.names), before65))
                    this.host.put("names", this.names), refresh_identity(void 0);
                  this.$draw_page();
                }
              }
            } else if (this.named.$take_redraw())
              this.$draw_page();
          }
        }
      } else if (value59?.kind === "widget" && (() => {
        let { slot, id, value } = value59;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value59;
        {
          let value67 = as_str(id);
          if (value67 === "name") {
            let value68, current;
            if ((value68 = this.editing, value68 != null) && (current = value68[1], !0))
              this.editing[1] = value;
          } else if (value67 === "save")
            this.$finish(!0);
          else if (value67 === "reset")
            this.$finish(!1);
        }
      } else if (value59?.kind === "dismissed" && (() => {
        let slot = value59.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value59.slot;
        this.editing = void 0;
      }
    }
  }

  class Kind {
    static parse(word) {
      return (() => {
        let value69 = as_str(word.trim().toLowerCase());
        if (value69 === "custom")
          return "Custom";
        else if (value69 === "friend")
          return "Friend";
        else if (value69 === "nick")
          return "Nick";
        else if (value69 === "display")
          return "Display";
        else if (value69 === "user")
          return "User";
        else
          return;
      })();
    }
  }
  var plugin = Smyn.default_();
  register({
    identity(request) {
      return plugin.$identity(request);
    },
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
