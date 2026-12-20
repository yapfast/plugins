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

  // packages/more-user-tags/main.js
  var exports_main = {};
  __export(exports_main, {
    Look: () => Look,
    MEMBERS: () => MEMBERS,
    MENU_TAGGED: () => MENU_TAGGED,
    Member: () => Member,
    TAGS: () => TAGS,
    TONES: () => TONES2,
    Tags: () => Tags,
    default_tone: () => default_tone,
    fitting: () => fitting,
    server_of: () => server_of,
    tag: () => tag,
    tone_label: () => tone_label,
    tone_value: () => tone_value
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/more-user-tags/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.more-user-tags",
    name: "More User Tags",
    version: "1.0.2",
    description: "Small tags beside names in chat and the member list: Owner (in chat; the member list already has Yapfast's crown), Admin, Staff, Mod, VC Mod and Chat Mod from the server's own permissions, a tag of your choosing for any role, and tags for people you pick. Yapfast already tags bots (APP), so there's no bot tag. Words and colours are yours. A port of Equicord's MoreUserTags and BetterDiscord's StaffTag.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/more-user-tags",
    source: "https://github.com/yapfast/plugins/tree/main/packages/more-user-tags",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "member.decorate",
        "decorate",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "storage",
        "servers.read",
        "people.read"
      ]
    },
    menus: [
      {
        target: "user",
        icon: "star",
        label: "Tag them in the member list",
        action: "tag"
      }
    ],
    settings: [
      {
        key: "dont_show_for_bots",
        type: "bool",
        label: "Don't show for bots",
        description: "Don't show the Admin, Staff and Mod tags on bots (Yapfast marks them APP itself)",
        default: !1
      },
      {
        key: "ignore_myself",
        type: "bool",
        label: "Ignore Myself",
        description: "Doesn't add the Owner/Admin/Management Tag for yourself",
        default: !1
      },
      {
        key: "owner",
        type: "string",
        label: "Owner Tag",
        description: "Owns the server. Text on the tag in chat, empty shows none. The member list already marks the owner with Yapfast's crown, so the tag isn't drawn there.",
        default: "OWNER",
        max_length: 16
      },
      {
        key: "owner_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "admin",
        type: "string",
        label: "Admin Tag",
        description: "Has the administrator permission. Text on the tag, empty shows none.",
        default: "ADMIN",
        max_length: 16
      },
      {
        key: "admin_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "admin_members",
        type: "bool",
        label: "Show in member list and profiles",
        description: "Yapfast has no plugin tags on profiles yet, so this is the member list.",
        default: !0
      },
      {
        key: "staff",
        type: "string",
        label: "Staff Tag",
        description: "Can manage the server, channels or roles. Text on the tag, empty shows none.",
        default: "STAFF",
        max_length: 16
      },
      {
        key: "staff_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "staff_members",
        type: "bool",
        label: "Show in member list and profiles",
        description: "Yapfast has no plugin tags on profiles yet, so this is the member list.",
        default: !0
      },
      {
        key: "moderator",
        type: "string",
        label: "Mod Tag",
        description: "Can manage messages or kick/ban people. Text on the tag, empty shows none.",
        default: "MOD",
        max_length: 16
      },
      {
        key: "moderator_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "moderator_members",
        type: "bool",
        label: "Show in member list and profiles",
        description: "Yapfast has no plugin tags on profiles yet, so this is the member list.",
        default: !0
      },
      {
        key: "vc_moderator",
        type: "string",
        label: "VC Mod Tag",
        description: "Can manage voice chats. Text on the tag, empty shows none.",
        default: "VC MOD",
        max_length: 16
      },
      {
        key: "vc_moderator_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "vc_moderator_members",
        type: "bool",
        label: "Show in member list and profiles",
        description: "Yapfast has no plugin tags on profiles yet, so this is the member list.",
        default: !0
      },
      {
        key: "chat_moderator",
        type: "string",
        label: "Chat Mod Tag",
        description: "Can timeout people. Text on the tag, empty shows none.",
        default: "CHAT MOD",
        max_length: 16
      },
      {
        key: "chat_moderator_messages",
        type: "bool",
        label: "Show in messages",
        default: !0
      },
      {
        key: "chat_moderator_members",
        type: "bool",
        label: "Show in member list and profiles",
        description: "Yapfast has no plugin tags on profiles yet, so this is the member list.",
        default: !0
      },
      {
        key: "you",
        type: "string",
        label: "Your Tag",
        description: "Shown on you. Empty shows none.",
        default: "",
        max_length: 16
      },
      {
        key: "picked",
        type: "string",
        label: "Tag for people you tagged from their menu",
        default: "TAGGED",
        max_length: 16
      },
      {
        key: "custom_messages",
        type: "bool",
        label: "Role and people tags in messages too",
        description: "Off, the tags you give roles and people show in the member list only.",
        default: !0
      },
      {
        key: "roles",
        type: "list",
        label: "Role Tags (old)",
        description: "Moved to the plugin's page.",
        max_rows: 64,
        fields: [
          {
            key: "role",
            type: "string",
            label: "Role ID",
            pattern: "[0-9]{15,21}",
            pattern_message: "A role ID: 15 to 21 digits."
          },
          {
            key: "tag",
            type: "string",
            label: "Tag",
            max_length: 16
          },
          {
            key: "tone",
            type: "select",
            label: "Color",
            default: "warning",
            options: [
              {
                value: "normal",
                label: "Plain"
              },
              {
                value: "muted",
                label: "Grey"
              },
              {
                value: "accent",
                label: "Accent"
              },
              {
                value: "success",
                label: "Green"
              },
              {
                value: "warning",
                label: "Yellow"
              },
              {
                value: "danger",
                label: "Red"
              }
            ]
          }
        ],
        when: {
          show: [
            {
              setting: "owner",
              empty: !0
            },
            {
              setting: "owner",
              empty: !1
            }
          ]
        }
      },
      {
        key: "people",
        type: "list",
        label: "Tags for People (old)",
        max_rows: 256,
        fields: [
          {
            key: "id",
            type: "string",
            label: "User ID",
            pattern: "[0-9]{15,21}",
            pattern_message: "A user ID: 15 to 21 digits."
          },
          {
            key: "tag",
            type: "string",
            label: "Tag",
            max_length: 16
          },
          {
            key: "tone",
            type: "select",
            label: "Color",
            default: "success",
            options: [
              {
                value: "normal",
                label: "Plain"
              },
              {
                value: "muted",
                label: "Grey"
              },
              {
                value: "accent",
                label: "Accent"
              },
              {
                value: "success",
                label: "Green"
              },
              {
                value: "warning",
                label: "Yellow"
              },
              {
                value: "danger",
                label: "Red"
              }
            ]
          }
        ],
        description: "Moved to the plugin's page.",
        when: {
          show: [
            {
              setting: "owner",
              empty: !0
            },
            {
              setting: "owner",
              empty: !1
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x, as_slice = to_owned;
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
  var values = (x) => iter(Object.values(x));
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var and = (x, y) => x == null ? void 0 : y;
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var values_mut = values;
  var bitAnd = (a, b) => Number(BigInt(a ?? 0) & BigInt(b ?? 0));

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
  var person_id = discord_person_id;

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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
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

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  function tone_or(tone, fallback) {
    if (contains(TONES, tone))
      return tone;
    else
      return fallback;
  }
  function none_if_blank(text, most) {
    let text1 = text.trim();
    return !is_empty(text1) ? (() => clip(text1, most))() : void 0;
  }
  function redecorate() {
    post("ui.redecorate", {});
  }
  function redecorate_members() {
    post("ui.redecorate_members", {});
  }
  class DecorateRequest {
    room = "";
    message = "";
    author = "";
    author_name = "";
    body = "";
    body_raw = "";
    own = !1;
    pinned = !1;
    stickers = [];
    previous_message = "";
    previous_author = "";
    first_of_group = !1;
    $grouping_known() {
      return this.first_of_group || !is_empty(this.previous_message);
    }
  }
  class MemberRequest {
    server = "";
    room = "";
    member = "";
    name = "";
    own = !1;
    bot = !1;
    roles = [];
    role_names = [];
    owner = !1;
    permissions = void 0;
    $permission_bits() {
      let value2 = this.permissions;
      if (typeof value2 === "string")
        return parse(value2) ?? 0;
      else if (typeof value2 === "number")
        return as_u64(value2) ?? 0;
      else
        return 0;
    }
  }

  class Mark {
    toJSON() {
      let result = { ...this };
      if (this.url == null)
        delete result.url;
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.background == null)
        delete result.background;
      return result;
    }
    text = "";
    style = "";
    url = void 0;
    tooltip = void 0;
    colour = void 0;
    background = void 0;
    static MAX = 16;
    static MAX_CHARS = 200;
    static new_(text, style) {
      return Object.assign(new Mark, { text, style });
    }
    static link(text, url) {
      return Object.assign(Mark.new_(text, "link"), { url });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    static coloured(text, colour) {
      return Mark.new_(text, "colour").$colour(colour);
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $background(colour) {
      return this.background = own_colour(colour), this;
    }
    $usable() {
      return !equal(this.style, "colour") || this.colour != null || this.background != null;
    }
  }

  class AuthorBadge {
    toJSON() {
      let result = { ...this };
      if (this.tooltip == null)
        delete result.tooltip;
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
      return result;
    }
    text = "";
    tone = "";
    tooltip = void 0;
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    static pictures(images) {
      return Object.assign(new AuthorBadge, {
        tone: "accent",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    static MAX = 3;
    static MAX_CHARS = 24;
    static new_(text, tone) {
      return Object.assign(new AuthorBadge, {
        text: clip(text.trim(), AuthorBadge.MAX_CHARS),
        tone: tone === "danger" ? tone : tone_or(tone, "accent")
      });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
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
    static icon_only(icon, tooltip, tone) {
      return is_icon(icon) ? (() => Object.assign(new AuthorBadge, {
        text: "",
        tone: tone === "danger" ? tone : tone_or(tone, "accent"),
        icon
      }).$tip(tooltip))() : void 0;
    }
    $usable() {
      return !is_empty(this.text) || !is_empty(this.icon) || !is_empty(this.images);
    }
  }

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

  class Picture {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.mention))
        delete result.mention;
      if (!this.after)
        delete result.after;
      if (!this.round)
        delete result.round;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    text = "";
    mention = "";
    after = !1;
    round = !1;
    tooltip = "";
    static MAX = 16;
    static at_text(src, words) {
      return Object.assign(new Picture, { src, text: words });
    }
    static at_mention(src, person) {
      return Object.assign(new Picture, { src, mention: person });
    }
    $after(after) {
      return this.after = after, this;
    }
    $round(round) {
      return this.round = round, this;
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280) ?? "", this;
    }
  }

  class Tooltip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.link))
        delete result.link;
      if (is_empty(this.mention))
        delete result.mention;
      return result;
    }
    link = "";
    mention = "";
    text = "";
    static MAX = 16;
    static link(link, text) {
      return Object.assign(new Tooltip, { link, text: clip(text.trim(), 280) });
    }
    static mention(person, text) {
      return Object.assign(new Tooltip, { mention: person, text: clip(text.trim(), 280) });
    }
  }

  class EmojiSwap {
    toJSON() {
      let result = { ...this };
      if (this.with == null)
        delete result.with;
      if (this.with_emoji == null)
        delete result.with_emoji;
      return result;
    }
    emoji = "";
    with = void 0;
    with_emoji = void 0;
    static MAX = 64;
    static hide(emoji) {
      return Object.assign(new EmojiSwap, { emoji });
    }
    static text(emoji, with_) {
      return Object.assign(new EmojiSwap, {
        emoji,
        with: clip(with_, 32),
        with_emoji: void 0
      });
    }
    static picture(emoji, with_emoji) {
      return Object.assign(new EmojiSwap, { emoji, with: void 0, with_emoji });
    }
  }

  class Decoration {
    toJSON() {
      let result = { ...this };
      if (this.tree == null)
        delete result.tree;
      if (this.annotation == null)
        delete result.annotation;
      if (is_empty(this.marks))
        delete result.marks;
      if (is_empty(this.author))
        delete result.author;
      if (is_empty(this.pictures))
        delete result.pictures;
      if (is_empty(this.tooltips))
        delete result.tooltips;
      if (is_empty(this.emoji))
        delete result.emoji;
      if (!this.hide)
        delete result.hide;
      if (!this.hide_media)
        delete result.hide_media;
      if (!this.blur_media)
        delete result.blur_media;
      if (is_empty(this.blur_label))
        delete result.blur_label;
      if (!this.collapse)
        delete result.collapse;
      if (!this.hide_embeds)
        delete result.hide_embeds;
      if (is_empty(this.replace))
        delete result.replace;
      if (is_empty(this.reactions))
        delete result.reactions;
      return result;
    }
    tree = void 0;
    annotation = void 0;
    marks = [];
    author = [];
    pictures = [];
    tooltips = [];
    emoji = [];
    hide = !1;
    hide_media = !1;
    blur_media = !1;
    blur_label = "";
    collapse = !1;
    hide_embeds = !1;
    replace = [];
    reactions = [];
    static BLUR_LABEL_CHARS = 24;
    static blurred(label) {
      return Object.assign(new Decoration, { blur_media: !0, blur_label: label });
    }
    static hidden_with_placeholder() {
      return Object.assign(new Decoration, { hide: !0, collapse: !0 });
    }
    static annotation(text, tone) {
      return Object.assign(new Decoration, { annotation: { text: clip(text, 280), tone } });
    }
    static annotated(annotation) {
      return Object.assign(new Decoration, { annotation: annotation.$into_value() });
    }
    $annotation_colour(colour) {
      {
        let value3, line, code;
        if ((value3 = [this.annotation, own_colour(colour)], value3[0] != null && value3[1] != null) && (line = value3[0], !0) && (code = value3[1], !0))
          line.colour = code;
      }
      return this;
    }
    static card(tree) {
      return Object.assign(new Decoration, { tree });
    }
    static author(badges) {
      return Object.assign(new Decoration, { author: collect(iter(badges)) });
    }
    $is_empty() {
      return this.tree == null && this.annotation == null && is_empty(this.marks) && is_empty(this.author) && is_empty(this.pictures) && is_empty(this.tooltips) && is_empty(this.emoji) && !this.hide && !this.hide_media && !this.blur_media && !this.collapse && !this.hide_embeds && is_empty(this.replace) && is_empty(this.reactions);
    }
    $into_answer() {
      retain(this.marks, (item) => item.$usable()), truncate(this.marks, Mark.MAX), retain(this.author, (item) => item.$usable()), truncate(this.author, AuthorBadge.MAX), truncate(this.pictures, Picture.MAX), truncate(this.tooltips, Tooltip.MAX), truncate(this.emoji, EmojiSwap.MAX), this.blur_label = (() => {
        if (this.blur_media)
          return clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS);
        else
          return "";
      })(), this.collapse &&= this.hide, retain(this.replace, (item) => item.$usable()), truncate(this.replace, TextSwap.MAX);
      for (let item4 of items(this.replace)) {
        let swap = item4;
        swap.to = clip(swap.to, TextSwap.TO_CHARS);
      }
      if (retain(this.reactions, (item) => item.$usable()), truncate(this.reactions, ReactionChip.MAX), this.$is_empty())
        return;
      else
        return ok(this);
    }
  }

  class ReactionChip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatars))
        delete result.avatars;
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    key = "";
    avatars = [];
    text = "";
    tooltip = "";
    static MAX = 20;
    static AVATARS = 8;
    static TEXT_CHARS = 24;
    static new_(key) {
      return Object.assign(new ReactionChip, { key });
    }
    $avatar(address) {
      let address5 = address.trim();
      if (len(this.avatars) < ReactionChip.AVATARS && (starts_with(address5, "https://cdn.discordapp.com/") || starts_with(address5, "https://media.discordapp.net/") || starts_with(address5, "emoji:")))
        this.avatars = append(this.avatars, address5);
      return this;
    }
    $text(text) {
      return this.text = clip(text.trim(), ReactionChip.TEXT_CHARS), this;
    }
    $tooltip(tooltip) {
      return this.tooltip = (lines(tooltip).next() ?? "").trim(), this;
    }
    $usable() {
      return !is_empty(this.key) && !(is_empty(this.avatars) && is_empty(this.text));
    }
  }

  class TextSwap {
    from = "";
    to = "";
    static MAX = 32;
    static FROM_CHARS = 500;
    static TO_CHARS = 4000;
    static new_(from, to) {
      return Object.assign(new TextSwap, { from, to });
    }
    $usable() {
      return !is_empty(this.from) && chars(this.from).count() <= TextSwap.FROM_CHARS;
    }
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

  // kit/roles.js
  var EXCEPT2 = "Every role except these", ONLY2 = "Only these roles", CHOOSE = "Choose a server", OPTIONS2 = 64;
  function sub_line(server, colour) {
    let value1 = [is_empty(server), colour];
    if (value1[0] === !0 && value1[1] == null)
      return "";
    else if (value1[0] === !0 && value1[1] != null) {
      let colour2 = value1[1];
      return `#${format(colour2, "06x")}`;
    } else if (value1[0] === !1 && value1[1] == null)
      return server;
    else if (value1[0] === !1 && value1[1] != null) {
      let colour3 = value1[1];
      return `${server} · #${format(colour3, "06x")}`;
    }
  }

  class Role {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    server = "";
    server_name = "";
    id = "";
    name = "";
    colour = void 0;
    icon = "";
  }

  class Roles {
    allow = !1;
    roles = [];
    $listed(server, role) {
      return iter(this.roles).any((listed) => equal(listed.id, role) && equal(listed.server, server));
    }
    $covers(server, role) {
      return equal(this.$listed(server, role), this.allow);
    }
    $covers_any(server, roles) {
      return equal(iter(roles).any((role) => this.$listed(server, role)), this.allow);
    }
  }

  class Labels2 {
    mode = "";
    except = "";
    only = "";
    list = "";
    server = "";
    add = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels2, {
        mode: "Which roles",
        except: EXCEPT2,
        only: ONLY2,
        list: "Roles",
        server: "Server",
        add: "Add a role",
        empty_except: "None yet, so every role counts.",
        empty_only: "None yet. No role counts until you add one."
      });
    }
  }

  class Server {
    id = "";
    name = "";
    icon = "";
  }

  class Picker2 {
    name = "";
    labels = Labels2.default_();
    fixed = void 0;
    default_allow = !1;
    roles = new Roles;
    servers = [];
    server = void 0;
    details = Object.create(null);
    asked = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    want = void 0;
    static default_() {
      return Picker2.named("roles");
    }
    static named(name) {
      return Object.assign(new Picker2, {
        name,
        labels: Labels2.default_(),
        fixed: void 0,
        default_allow: !1,
        roles: new Roles,
        servers: [],
        server: void 0,
        details: Object.create(null),
        asked: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1,
        want: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.roles.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.roles.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(server, role) {
      return this.roles.$covers(server, role);
    }
    $covers_any(server, roles) {
      return this.roles.$covers_any(server, roles);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.roles = hydrate(Object.assign(new Roles, { allow: this.default_allow }), host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.roles.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      {
        let answer = host.ask("servers.list", {}, this.$tag("servers"));
        if (answer != null)
          this.$take_servers(answer);
      }
      {
        let value6, server;
        if ((value6 = clone(this.server), value6 != null) && (server = value6, !0))
          this.$ask_roles(host, server);
      }
    }
    $choose_server(host, server) {
      if (is_empty(server) || equal(server, "@me"))
        return;
      this.server = server, this.$ask_roles(host, server);
    }
    $ask_roles(host, server) {
      if (contains_key(this.details, server) || !insert(this.asked, server))
        return;
      {
        let answer = host.ask("servers.details", { server }, this.$tag(`roles.${server}`));
        if (answer != null)
          this.$take_roles(server, answer);
      }
    }
    $answered(tag, answer) {
      let value8 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value8 == null)
        return !1;
      let what = value8;
      if (equal(what, "servers"))
        return this.$take_servers(answer);
      {
        let value9 = strip_prefix(what, "roles.");
        if (value9 != null) {
          let server = value9;
          {
            let server10 = server;
            return this.$take_roles(server10, answer);
          }
        } else if (value9 == null)
          return !1;
      }
    }
    $take_servers(answer) {
      try {
        let value11 = answer;
        if (!(has(value11, "ok") && Array.isArray(value11.ok)))
          return !1;
        let servers = value11.ok;
        this.servers = collect(iter(servers).filter_map((server) => {
          try {
            return Object.assign(new Server, {
              id: requireValue(as_str(server?.id)),
              name: requireValue(as_str(server?.name)),
              icon: filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")) ?? ""
            });
          } catch (error) {
            return propagate(error);
          }
        })), sort_by(this.servers, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
        for (let item12 of items(values_mut(this.details))) {
          let roles = item12;
          for (let item13 of items(roles)) {
            let role = item13;
            {
              let value14, server;
              if ((value14 = find(iter(this.servers), (server) => equal(server.id, role.server)), value14 != null) && (server = value14, !0))
                role.server_name = clone(server.name);
            }
          }
        }
        return !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $take_roles(server, answer) {
      try {
        let value15 = answer;
        if (!has(value15, "ok"))
          return insert(this.details, server, []), !0;
        let details = value15.ok, server_name = this.$server_name(server), roles = collect(iter(as_array(details?.roles)).filter_map((role) => {
          try {
            let id = requireValue(as_str(role?.id));
            if (equal(id, server))
              return;
            return [
              as_i64(role?.position) ?? 0,
              Object.assign(new Role, {
                server,
                server_name: clone(server_name),
                id,
                name: as_str(role?.name) ?? id,
                colour: filter(map(as_u64(role?.colour), (colour) => integer(colour)), (colour) => !equal(colour, 0)),
                icon: filter(as_str(role?.icon), (icon) => starts_with(icon, "https://")) ?? ""
              })
            ];
          } catch (error) {
            return propagate(error);
          }
        }));
        return sort_by(roles, (a, b) => cmp(b[0], a[0])), insert(this.details, server, collect(map(iter(roles), (arg16) => arg16[1]))), !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $server_name(server) {
      return map(find(iter(this.servers), (known) => equal(known.id, server)), (known) => clone(known.name)) ?? "";
    }
    $server_icon(server) {
      return map(find(iter(this.servers), (known) => equal(known.id, server)), (known) => clone(known.icon)) ?? "";
    }
    $offered() {
      let value17 = this.server;
      if (value17 == null)
        return [[], 0];
      let server = value17, find = this.finding.trim().toLowerCase(), all = map(get(this.details, server), as_slice) ?? [], seen = Object.create(null), matching = [];
      for (let item18 of items(all)) {
        let role = item18, n = entry(seen, as_str(role.name)).$or_default();
        if (n += 1, this.roles.$listed(role.server, role.id) || !(is_empty(find) || contains(role.name.toLowerCase(), find)))
          continue;
        let label19;
        if (n > 1)
          label19 = `${role.name} (${n})`;
        else
          label19 = clone(role.name);
        matching = append(matching, [label19, role]);
      }
      let more = saturating_sub(len(matching), OPTIONS2);
      return truncate(matching, OPTIONS2), [matching, more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode20;
        if (this.roles.allow)
          mode20 = labels.only;
        else
          mode20 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode20))
        ]));
      }
      let listed = this.roles.roles, caption21;
      if (is_empty(listed))
        caption21 = clone(labels.list);
      else
        caption21 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption21)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.roles.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item22 of items(iter(listed).enumerate())) {
        let index = item22[0], role = item22[1], picture23;
        if (is_empty(role.icon))
          picture23 = this.$server_icon(role.server);
        else
          picture23 = clone(role.icon);
        let server_name24;
        if (is_empty(role.server_name))
          server_name24 = this.$server_name(role.server);
        else
          server_name24 = clone(role.server_name);
        rows = append(rows, row([
          list_row(picture23, role.name, sub_line(server_name24, role.colour), !1, [
            ghost(`${name}.remove.${index}`, "Remove")
          ])
        ]));
      }
      if (is_empty(this.servers))
        return rows = append(rows, row([muted("Your servers show up here once Yapfast lists them.")])), rows;
      let options = [];
      if (this.server == null)
        options = append(options, [CHOOSE, ""]);
      options = extended(options, map(iter(this.servers).take(200), (server) => [clone(server.name), clone(server.icon)]));
      let chosen = otherwise(filter(map(this.server, (id) => this.$server_name(id)), (name25) => !is_empty(name25)), () => CHOOSE);
      rows = append(rows, row([
        setting(labels.server, "", picker_with_icons(`${name}.server`, "", options, chosen))
      ]));
      let value26 = this.server;
      if (value26 == null)
        return rows;
      let server = value26, value27 = get(this.details, server);
      if (value27 == null)
        return rows = append(rows, row([spinner("Reading the server's roles")])), rows;
      let all = value27;
      if (len(all) > 12)
        rows = append(rows, row([input(`${name}.find`, "Search for a role", this.finding)]));
      let value28 = this.$offered(), free = value28[0], more = value28[1];
      if (is_empty(free))
        return rows = append(rows, row([
          muted((() => {
            if (is_empty(all))
              return "This server has no roles to pick.";
            else if (!is_empty(this.finding.trim()))
              return "No role matches the search.";
            else
              return "Every role of this server is listed.";
          })())
        ])), rows;
      let options30 = collect(map(iter(free), (arg29) => {
        let label = arg29[0], role = arg29[1];
        return [clone(label), clone(role.icon)];
      })), chosen32 = clone((find(iter(free), (arg31) => {
        let label = arg31[0];
        return equal(label, this.choosing);
      }) ?? free[0])[0]);
      if (rows = append(rows, row([
        setting_with(labels.add, "", [
          picker_with_icons(`${name}.pick`, "", options30, chosen32),
          small(secondary(`${name}.add`, "Add"))
        ])
      ])), more > 0)
        rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      return rows;
    }
    $input(host, id, value) {
      let edit = this.$edit(id, value);
      {
        let server = take(this.want, (v) => this.want = void 0);
        if (server != null)
          this.$ask_roles(host, server);
      }
      {
        let value34 = edit;
        if (value34 === "Changed")
          return host.put(this.name, this.roles), !0;
        else if (value34 === "Redraw")
          return this.redraw = !0, !1;
        else if (value34 === "None")
          return !1;
      }
    }
    $edit(id, value) {
      let value35 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value35 == null)
        return "None";
      let rest = value35;
      {
        let value36 = rest;
        if (value36 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.roles.allow))
            return "None";
          this.roles.allow = allow;
        } else if (value36 === "server") {
          let value37 = map(find(iter(this.servers), (server) => equal(server.name, value)), (server) => clone(server.id));
          if (value37 == null)
            return "None";
          let server = value37;
          if (!equal(this.server, server))
            this.server = clone(server), this.choosing = clear(this.choosing), this.finding = clear(this.finding), this.want = server;
          return "Redraw";
        } else if (value36 === "pick")
          return this.choosing = value, "None";
        else if (value36 === "find")
          return this.finding = value, "Redraw";
        else if (value36 === "add") {
          let free = this.$offered()[0], value41 = map(find(iter(free), (arg40) => {
            let label = arg40[0];
            return equal(label, this.choosing);
          }) ?? first(free), (arg39) => {
            let role = arg39[1];
            return clone(role);
          });
          if (value41 == null)
            return "None";
          let pick = value41;
          this.roles.roles = append(this.roles.roles, pick), this.choosing = clear(this.choosing);
        } else {
          let value42 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value42 == null)
            return "None";
          let index = value42;
          if (index >= len(this.roles.roles))
            return "None";
          remove(this.roles.roles, index);
        }
      }
      return "Changed";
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

  // packages/more-user-tags/main.js
  var TAGS = [
    ["owner", "Owner Tag"],
    ["admin", "Admin Tag"],
    ["staff", "Staff Tag"],
    ["moderator", "Mod Tag"],
    ["vc_moderator", "VC Mod Tag"],
    ["chat_moderator", "Chat Mod Tag"]
  ], TONES2 = [
    ["normal", "Plain"],
    ["muted", "Grey"],
    ["accent", "Accent"],
    ["success", "Green"],
    ["warning", "Yellow"],
    ["danger", "Red"]
  ], MEMBERS = 5000;
  function fitting(member) {
    let bits = member.bits;
    return collect(map(filter(iter([
      ["owner", member.owner],
      ["admin", !equal(bits & 8, 0)],
      ["staff", !equal(bits & 268435504, 0)],
      ["moderator", !equal(bits & 8198, 0)],
      ["vc_moderator", !equal(bits & 29360128, 0)],
      ["chat_moderator", !equal(bitAnd(bits, 1099511627776), 0)]
    ]), (arg2) => arg2[1]), (arg1) => arg1[0]));
  }
  function tone_value(label) {
    return map_or(find(iter(TONES2), (arg4) => {
      let name = arg4[1];
      return equal(name, label);
    }), "normal", (arg3) => arg3[0]);
  }
  function tone_label(value) {
    return map_or(find(iter(TONES2), (arg6) => {
      let tone = arg6[0];
      return equal(tone, value);
    }), "Plain", (arg5) => arg5[1]);
  }
  function tag(text, tone) {
    let text7 = text.trim();
    return !is_empty(text7) ? (() => [
      clip(text7, 16),
      (() => {
        if (is_empty(tone))
          return "normal";
        else
          return tone;
      })()
    ])() : void 0;
  }
  function server_of(room) {
    try {
      let parts = split(room, ":"), server = [requireValue(parts.next()), requireValue(parts.next())][1];
      return !is_empty(server) && !equal(server, "@me") && parts.next() != null ? server : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var MENU_TAGGED = "menu_tagged";
  function default_tone(what) {
    if (equal(what, "tag_roles"))
      return "warning";
    else
      return "success";
  }

  class Look {
    tag = "";
    tone = "";
  }

  class Member {
    id = "";
    own = !1;
    bot = !1;
    owner = !1;
    bits = 0;
    roles = [];
  }

  class Tags {
    host = new Host;
    roles = Picker2.default_();
    people = Picker.default_();
    members = Object.create(null);
    static default_() {
      return Object.assign(new Tags, {
        host: new Host,
        roles: Picker2.named("tag_roles").$labels(Object.assign(Labels2.default_(), {
          list: "Role Tags",
          add: "Tag a role",
          empty_except: "No role has a tag yet. The first listed role a member has gives the tag."
        })).$fixed(!1),
        people: Picker.named("tag_people").$labels(Object.assign(Labels.default_(), {
          list: "Tags for People",
          add: "Tag a person",
          empty_except: "Nobody has a tag yet."
        })).$fixed(!1),
        members: Object.create(null)
      });
    }
    $looks(what) {
      return this.host.get(`${what}_looks`) ?? Object.create(null);
    }
    $tag_for(member, place) {
      let custom = equal(place, "Members") || this.host.boolean("custom_messages");
      {
        let value9, found;
        if (custom && this.people.$listed(member.id) && (value9 = and_then(get(this.$looks("tag_people"), member.id), (look) => tag(look.tag, look.tone)), value9 != null) && (found = value9, !0))
          return found;
      }
      if (custom && contains(this.$menu_tagged(), member.id))
        return tag(this.host.string("picked"), "success");
      {
        let value10, found;
        if (member.own && (value10 = tag(this.host.string("you"), "accent"), value10 != null) && (found = value10, !0))
          return found;
      }
      if (member.bot && this.host.boolean("dont_show_for_bots"))
        return;
      if (!(member.owner && equal(place, "Members")) && !(member.own && this.host.boolean("ignore_myself"))) {
        let suffix11;
        if (equal(place, "Members"))
          suffix11 = "members";
        else
          suffix11 = "messages";
        {
          let value12, key, value13, found;
          if ((value12 = find(iter(fitting(member)), (key) => this.host.boolean(`${key}_${suffix11}`)), value12 != null) && (key = value12, !0) && (value13 = tag(this.host.string(key), "accent"), value13 != null) && (found = value13, !0))
            return found;
        }
      }
      if (custom) {
        let looks = this.$looks("tag_roles");
        for (let item14 of items(this.roles.roles.roles)) {
          let role = item14;
          {
            let value15, found;
            if (contains(member.roles, role.id) && (value15 = and_then(get(looks, role.id), (look) => tag(look.tag, look.tone)), value15 != null) && (found = value15, !0))
              return found;
          }
        }
      }
      return;
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = [form(["dont_show_for_bots", "ignore_myself"])], examples = collect(map(iter(TAGS), (arg16) => {
        let key = arg16[0], title = arg16[1], text = this.host.string(key), text17;
        if (is_empty(text.trim()))
          text17 = "None";
        else
          text17 = clip(text.trim(), 16);
        return tip(badge(text17, "accent"), title);
      }));
      rows = extended(rows, group("Preview", [row(examples)]));
      for (let item18 of items(TAGS)) {
        let key = item18[0], title = item18[1], value19 = [`${key}_messages`, `${key}_members`], messages = value19[0], members = value19[1], keys20;
        if (equal(key, "owner"))
          keys20 = [key, messages];
        else
          keys20 = [key, messages, members];
        rows = extended(rows, group(title, [form(keys20)]));
      }
      rows = extended(rows, group("More tags", [form(["you", "picked", "custom_messages"])])), rows = extended(rows, this.$list_rows("tag_roles")), rows = extended(rows, this.$list_rows("tag_people")), set_slot("settings.page", tree(rows));
    }
    $list_rows(what) {
      let looks = this.$looks(what), value22 = (() => {
        if (equal(what, "tag_roles")) {
          let list = this.roles.roles.roles;
          return [
            clone(this.roles.labels.list),
            collect(map(iter(list), (role) => [
              clone(role.id),
              clone(role.icon),
              clone(role.name),
              clone(role.server_name),
              !1
            ])),
            this.roles.$rows("")
          ];
        } else {
          let list = this.people.people.people;
          return [
            clone(this.people.labels.list),
            collect(map(iter(list), (person) => {
              let sub21;
              if (is_empty(person.username))
                sub21 = "";
              else
                sub21 = `@${person.username}`;
              return [clone(person.id), clone(person.avatar), clone(person.name), sub21, !0];
            })),
            this.people.$rows("")
          ];
        }
      })(), caption2 = value22[0], entries = value22[1], picker_rows = value22[2], rows = [], caption23;
      if (is_empty(entries))
        caption23 = caption2;
      else
        caption23 = `${caption2} · ${len(entries)}`;
      rows = append(rows, row([caption(caption23)]));
      let tone_names = collect(map(iter(TONES2), (arg24) => arg24[1]));
      for (let item25 of items(iter(entries).enumerate())) {
        let index = item25[0], id = item25[1][0], picture = item25[1][1], name = item25[1][2], sub = item25[1][3], round = item25[1][4], look = clone(get(looks, id)) ?? "";
        rows = append(rows, row([
          list_row(picture, name, sub, round, [ghost(`${what}.remove.${index}`, "Remove")])
        ])), rows = append(rows, row([
          input(`look.${what}.tag.${index}`, "Text on tag", look.tag),
          dropdown(`look.${what}.tone.${index}`, "", tone_names, tone_label(look.tone))
        ]));
      }
      return rows = extended(rows, iter(picker_rows).skip(1 + Math.max(len(entries), 1))), rows;
    }
    $set_look(id, value) {
      let value26 = strip_prefix(id, "look.");
      if (value26 == null)
        return !1;
      let parts = splitn(value26, 3, "."), value27 = [parts.next(), parts.next(), and_then(parts.next(), (i) => ok(parse(i)))];
      if (!(value27[0] != null && value27[1] != null && value27[2] != null))
        return !1;
      let what = value27[0], field = value27[1], index = value27[2], entry28;
      {
        let value29 = what;
        if (value29 === "tag_roles")
          entry28 = map(get(this.roles.roles.roles, index), (role) => clone(role.id));
        else if (value29 === "tag_people")
          entry28 = map(get(this.people.people.people, index), (person) => clone(person.id));
        else
          entry28 = void 0;
      }
      let value30 = entry28;
      if (value30 == null)
        return !1;
      let entry31 = value30, looks = this.$looks(what), look = entry(looks, entry31).$or_insert_with(() => Object.assign(new Look, { tag: "", tone: default_tone(what) }));
      {
        let value32 = field;
        if (value32 === "tag")
          look.tag = clip(value, 16);
        else if (value32 === "tone")
          look.tone = tone_value(value);
        else
          return !1;
      }
      return this.host.put(`${what}_looks`, looks), !0;
    }
    $menu_tagged() {
      return this.host.get(MENU_TAGGED) ?? [];
    }
    $drop_old_picked() {
      if ((() => {
        let value33 = this.host.get("picked");
        if (value33 != null && (Array.isArray(value33) || object(value33)))
          return !0;
        else
          return !1;
      })())
        this.host.remove("picked");
      if ((() => {
        let value34 = this.host.setting("picked");
        if (value34 != null && typeof value34 === "string" && (() => equal(value34, "PICKED"))()) {
          let label = value34;
          return !0;
        } else
          return !1;
      })())
        this.host.set("picked", "TAGGED");
    }
    $settle_looks() {
      for (let item35 of items(["tag_roles", "tag_people"])) {
        let what = item35, looks = this.$looks(what), before = clone(looks), entries36;
        if (equal(what, "tag_roles"))
          entries36 = collect(map(iter(this.roles.roles.roles), (role) => [clone(role.id), role.name.toUpperCase()]));
        else
          entries36 = collect(map(iter(this.people.people.people), (person) => [
            clone(person.id),
            this.host.string("picked")
          ]));
        retain(looks, (id, arg37) => iter(entries36).any((arg38) => {
          let entry = arg38[0];
          return equal(entry, id);
        }));
        for (let item39 of items(entries36)) {
          let id = item39[0], name = item39[1];
          entry(looks, id).$or_insert_with(() => Object.assign(new Look, { tag: clip(name, 16), tone: default_tone(what) }));
        }
        if (!equal(looks, before))
          this.host.put(`${what}_looks`, looks);
      }
    }
    $migrate() {
      migrate(this.host, "roles", "roles_rows", to_owned), migrate(this.host, "people", "people_rows", to_owned);
      for (let item40 of items([
        ["roles_rows", "tag_roles"],
        ["people_rows", "tag_people"]
      ])) {
        let old = item40[0], what = item40[1], value41 = this.host.get(old);
        if (!(value41 != null && Array.isArray(value41)))
          continue;
        let rows = value41, looks = this.$looks(what);
        for (let item42 of items(rows)) {
          let row = item42, id = (as_str(row[(() => {
            if (equal(what, "tag_roles"))
              return "role";
            else
              return "id";
          })()]) ?? "").trim();
          if (is_empty(id))
            continue;
          let look = Object.assign(new Look, {
            tag: as_str(row?.tag) ?? "",
            tone: filter(as_str(row?.tone), (tone) => !is_empty(tone)) ?? default_tone(what)
          });
          if (equal(what, "tag_roles")) {
            if (!iter(this.roles.roles.roles).any((role) => equal(role.id, id)))
              this.roles.roles.roles = append(this.roles.roles.roles, Object.assign(new Role, { id: clone(id), name: `Role ${id}` }));
          } else if (!this.people.$listed(id))
            this.people.people.people = append(this.people.people.people, Object.assign(new Person, { id: clone(id), name: `User ${id}` }));
          insert(looks, id, look);
        }
        if (this.host.put(`${what}_looks`, looks), equal(what, "tag_roles")) {
          let list = clone(this.roles.roles);
          this.host.put(what, list);
        } else {
          let list = clone(this.people.people);
          this.host.put(what, list);
        }
        this.host.put(old, null);
      }
    }
    $refresh_page() {
      this.roles.$refresh(this.host), this.people.$refresh(this.host), this.$draw_page();
    }
    $changed() {
      this.$settle_looks(), redecorate_members(), redecorate(), this.$draw_page();
    }
    $member(request) {
      try {
        let member = Object.assign(new Member, {
          id: discord_id(request.member) ?? request.member,
          own: request.own,
          bot: request.bot,
          owner: request.owner,
          bits: request.$permission_bits(),
          roles: clone(request.roles)
        });
        if (len(this.members) >= MEMBERS)
          this.members = clear(this.members);
        insert(this.members, [clone(request.server), clone(member.id)], clone(member));
        let value43 = requireValue(this.$tag_for(member, "Members")), text = value43[0], tone = value43[1];
        return { text, tone };
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(row) {
      try {
        let id = person_id(row.author), member = and_then(server_of(row.room), (server) => clone(get(this.members, [server, clone(id)]))) ?? Object.assign(new Member, { id, own: row.own }), value44 = requireValue(this.$tag_for(member, "Messages")), text = value44[0], tone = value44[1];
        return Decoration.author([
          AuthorBadge.new_(text, tone_or(tone, "normal"))
        ]).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.roles.$load(this.host), this.people.$load(this.host), this.$drop_old_picked(), this.$migrate(), this.$settle_looks(), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      if (answers.touched())
        redecorate_members(), redecorate(), redraw = !0;
      for (let item45 of items(answers.replies)) {
        let tag46 = item45[0], answer = item45[1];
        redraw |= this.roles.$answered(tag46, answer) | this.people.$answered(tag46, answer);
      }
      if (redraw)
        this.$draw_page();
    }
    $input(_ctx, input) {
      let value47 = input;
      if (value47?.kind === "menu" && (() => {
        let { action, target } = value47;
        return equal(action, "tag");
      })()) {
        let { action, target } = value47;
        {
          let id = discord_id(target) ?? target, picked = this.$menu_tagged(), tagged = !remove(picked, id);
          if (tagged)
            insert(picked, id);
          this.host.put(MENU_TAGGED, picked), redecorate_members(), redecorate(), toast((() => {
            if (tagged)
              return "Tagged";
            else
              return "Tag removed";
          })());
        }
      } else if (value47?.kind === "widget" && (() => {
        let { slot, id, value } = value47;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value47;
        if (equal(id, "#opened"))
          this.$refresh_page();
        else if (this.$set_look(id, value))
          redecorate_members(), redecorate();
        else if (this.roles.$input(this.host, id, value) | this.people.$input(this.host, id, value))
          this.$changed();
        else if (this.roles.$take_redraw() | this.people.$take_redraw())
          this.$draw_page();
      }
    }
  }
  var plugin = Tags.default_();
  register({
    member_decorate(request) {
      return plugin.$member(hydrate(new MemberRequest, request));
    },
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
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
