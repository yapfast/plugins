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

  // packages/role-color-everywhere/main.js
  var exports_main = {};
  __export(exports_main, {
    RoleColor: () => RoleColor,
    YAPFAST_LACKS: () => YAPFAST_LACKS,
    lighten: () => lighten,
    places: () => places2
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/role-color-everywhere/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.role-color-everywhere",
    name: "Role Color Everywhere",
    version: "1.0.1",
    description: "Gives people's names their role colour where Yapfast doesn't: in mentions, the voice list, the typing strip and on the profile card. Yapfast already colours the author line and the member list, so the plugin adds only the lightening there. A port of Vencord's RoleColorEverywhere and BetterDiscord's MoreRoleColors.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/role-color-everywhere",
    source: "https://github.com/yapfast/plugins/tree/main/packages/role-color-everywhere",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["identity"] },
    permissions: { capabilities: ["people.read"] },
    settings: [
      { key: "own", type: "bool", label: "Your own name too", default: !0 },
      { key: "h_where", type: "heading", label: "Colour names in", description: "Yapfast already colours the author line and the member list itself." },
      { key: "mentions", type: "bool", label: "Mentions", description: "A person mentioned in a message.", default: !0 },
      { key: "voice", type: "bool", label: "Voice list", description: "The people in a call.", default: !0 },
      { key: "typing", type: "bool", label: "Typing strip", description: "Who is typing above the composer.", default: !0 },
      { key: "profile", type: "bool", label: "Profile", description: "The profile card and the full profile.", default: !0 },
      { key: "lighten", type: "slider", label: "Lighten dark colours (%)", description: "Mixes a role colour toward white so a dark one stays readable. Above 0 it also takes over the author line and member list (when any place is on), which Yapfast colours itself.", default: 0, min: 0, max: 60 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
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
  class Place {
    static ALL = ["Message", "Mention", "MemberList", "Voice", "Typing", "Profile"];
    $name() {
      let value9 = this;
      if (value9 === "Message")
        return "message";
      else if (value9 === "Mention")
        return "mention";
      else if (value9 === "MemberList")
        return "member_list";
      else if (value9 === "Voice")
        return "voice";
      else if (value9 === "Typing")
        return "typing";
      else if (value9 === "Profile")
        return "profile";
    }
    static parse(word) {
      return find(iter(Place.ALL), (place) => equal(enumName(place), word.trim()));
    }
  }

  // kit/index.js
  function refresh_identity(person) {
    post("identity.refresh", { person });
  }

  // packages/role-color-everywhere/main.js
  var YAPFAST_LACKS = [
    ["Mention", "mentions"],
    ["Voice", "voice"],
    ["Typing", "typing"],
    ["Profile", "profile"]
  ];
  function places2(on, lighten_by) {
    let chosen = collect(map(filter(iter(YAPFAST_LACKS), (arg2) => {
      let key = arg2[1];
      return on(key);
    }), (arg1) => arg1[0]));
    if (is_empty(chosen))
      return;
    let takes_over = (place) => lighten_by > 0 && (() => {
      let value3 = place;
      if (value3 === "Message" || value3 === "MemberList")
        return !0;
      else
        return !1;
    })();
    return collect(filter(iter(Place.ALL), (place) => contains(chosen, place) || takes_over(place)));
  }
  function lighten(colour, percent) {
    let mix = (channel) => channel + Math.trunc((255 - channel) * Math.min(percent, 100) / 100);
    return mix(colour >> 16 & 255) << 16 | mix(colour >> 8 & 255) << 8 | mix(colour & 255);
  }

  class RoleColor {
    host = new Host;
    $identity(request) {
      try {
        if (request.own && !this.host.boolean("own"))
          return;
        let server = requireValue(clone(request.server)), member4;
        {
          let value5 = requireValue(this.host.ask("people.member", { server, person: request.person }, "member"));
          if (has(value5, "ok"))
            member4 = value5.ok;
          else
            return;
        }
        let lighten_by = integer(clamp(this.host.integer("lighten"), 0, 60)), places6 = requireValue(places2((key) => this.host.boolean(key), lighten_by)), colour = integer(requireValue(filter(as_u64(member4?.colour), (colour) => !equal(colour, 0))));
        return new Identity().$name_colour(lighten(colour, lighten_by)).$places(places6).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        refresh_identity(void 0);
    }
  }
  var plugin = new RoleColor;
  register({
    identity(request) {
      return plugin.$identity(request);
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
