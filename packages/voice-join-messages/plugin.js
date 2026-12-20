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

  // packages/voice-join-messages/main.js
  var exports_main = {};
  __export(exports_main, {
    Change: () => Change,
    LISTS: () => LISTS,
    Messages: () => Messages,
    Named: () => Named,
    Place: () => Place,
    bare: () => bare,
    changes: () => changes,
    company: () => company,
    joined: () => joined,
    places: () => places,
    read_list: () => read_list,
    server_of: () => server_of,
    shown: () => shown,
    whereabouts: () => whereabouts,
    write_list: () => write_list
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-join-messages/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-join-messages",
    name: "Voice Join Messages",
    version: "1.0.1",
    description: "Tells you when your friends (or anyone) join a voice channel, and if you like when they leave or move, with who else is there: a toast you can click to open the channel, a notification or a line in the chat banner, and a chime if you want one. Only you see these messages. Friends and places are chosen from lists. A port of Equicord's VoiceJoinMessages.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-join-messages",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-join-messages",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: ["startup"]
    },
    permissions: {
      capabilities: ["servers.read", "people.read", "notifications", "audio.play", "storage"]
    },
    assets: {
      join: "sounds/join.wav",
      leave: "sounds/leave.wav",
      move: "sounds/move.wav"
    },
    settings: [
      {
        key: "join",
        type: "bool",
        label: "Friend Direct Messages",
        description: "Receive notifications when your friends join a voice channel",
        default: !0
      },
      {
        key: "members",
        type: "bool",
        label: "Friend Direct Messages Show Members",
        description: "Show a list of other members in the voice channel when receiving a notification of your friend joining a voice channel",
        default: !0
      },
      {
        key: "count",
        type: "bool",
        label: "Friend Direct Messages Show Member Count",
        description: "Show the count of other members in the voice channel when receiving a notification of your friend joining a voice channel",
        default: !1
      },
      {
        key: "same_channel",
        type: "bool",
        label: "Friend Direct Messages Self",
        description: "Receive notifications even if you are in the same voice channel as them",
        default: !1
      },
      {
        key: "notify",
        type: "bool",
        label: "System notification",
        description: "Also as a system notification; click it to open the channel. The original's messages could be made silent instead.",
        default: !1
      },
      {
        key: "ignore_blocked",
        type: "bool",
        label: "Ignore Blocked Users",
        description: "Do not send messages about blocked users joining/leaving/moving voice channels",
        default: !0
      },
      {
        key: "who",
        type: "select",
        label: "Whose joins",
        description: "Your friends, or everyone in the voice channels you can see.",
        default: "friends",
        options: [
          { value: "friends", label: "Your friends" },
          { value: "everyone", label: "Everyone you can see" }
        ]
      },
      {
        key: "places",
        type: "select",
        label: "Servers and channels",
        description: "The servers and voice channels listed below.",
        default: "block",
        options: [
          { value: "block", label: "Everywhere except these" },
          { value: "allow", label: "Only in these" }
        ]
      },
      { key: "dm_calls", type: "bool", label: "Calls in DMs and groups", default: !0 },
      {
        key: "join_text",
        type: "string",
        label: "Join message",
        description: "{user}, {channel} and {server} are filled in.",
        default: "{user} joined {channel}",
        when: { show: { setting: "join", is: !0 } }
      },
      { key: "leave", type: "bool", label: "When someone leaves", default: !1 },
      {
        key: "leave_text",
        type: "string",
        label: "Leave message",
        default: "{user} left {channel}",
        when: { show: { setting: "leave", is: !0 } }
      },
      { key: "move", type: "bool", label: "When someone moves to another channel", default: !1 },
      {
        key: "move_text",
        type: "string",
        label: "Move message",
        description: "{from} is the channel they left.",
        default: "{user} moved to {channel}",
        when: { show: { setting: "move", is: !0 } }
      },
      {
        key: "toast",
        type: "bool",
        label: "Toast",
        description: "Click it to open the channel.",
        default: !0
      },
      { key: "notice", type: "bool", label: "Line in the chat's banner", default: !1 },
      {
        key: "sound",
        type: "bool",
        label: "Play a chime",
        description: "A rising chime for a join, a falling one for a leave, a step for a move.",
        default: !1
      },
      {
        key: "volume",
        type: "slider",
        label: "Chime volume",
        default: 60,
        min: 0,
        max: 100,
        when: { show: { setting: "sound", is: !0 } }
      },
      {
        key: "interval",
        type: "integer",
        label: "Seconds between looks at the voice channels",
        description: "Yapfast tells plugins about other channels' calls when asked, so the plugin looks this often. Shorter is quicker and wakes it more.",
        default: 5,
        min: 2,
        max: 120
      },
      {
        key: "most",
        type: "integer",
        label: "Most messages at once",
        description: "The rest are summed up in one.",
        default: 5,
        min: 1,
        max: 50
      },
      { key: "startup", type: "bool", label: "When Yapfast starts, tell who is already in voice", default: !1 }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x), unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var failed = (x) => has(x, "failure");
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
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

  // kit/text.js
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
  var server_id = discord_server_id;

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
  function notice(text69) {
    post("ui.notice", { text: clip(text69, 2000) });
  }

  // packages/voice-join-messages/main.js
  function places(rooms) {
    try {
      return collect(iter(as_array(rooms)).filter_map((room) => {
        try {
          let voice = requireValue(as_array(room?.voice));
          if (is_empty(voice))
            return;
          return Object.assign(new Place, {
            id: requireValue(as_str(room?.id)),
            name: as_str(room?.name) ?? "",
            server: map(as_str(room?.server), bare),
            dm: equal(room?.dm, !0),
            people: collect(iter(voice).filter_map((person) => {
              try {
                return [
                  requireValue(as_str(person?.id)),
                  as_str(person?.name) ?? "",
                  equal(person?.own, !0)
                ];
              } catch (error) {
                return propagate(error);
              }
            }))
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function bare(id) {
    return server_id(id);
  }
  function whereabouts(places1) {
    let out = Object.create(null);
    for (let item2 of items(places1)) {
      let place = item2;
      for (let item3 of items(place.people)) {
        let id = item3[0];
        if (!item3[2])
          entry(out, clone(id)).$or_insert_with(() => clone(place.id));
      }
    }
    return out;
  }
  function changes(before, after) {
    let out = [];
    for (let item4 of items(after)) {
      let person = item4[0], room = item4[1];
      {
        let value5 = get(before, person);
        if (value5 == null)
          out = append(out, { variant: "Join", ...{ person: clone(person), room: clone(room) } });
        else if (value5 != null && (() => !equal(value5, room))()) {
          let from = value5;
          out = append(out, {
            variant: "Move",
            ...{ person: clone(person), from: clone(from), room: clone(room) }
          });
        }
      }
    }
    for (let item6 of items(before)) {
      let person = item6[0], room = item6[1];
      if (!contains_key(after, person))
        out = append(out, { variant: "Leave", ...{ person: clone(person), room: clone(room) } });
    }
    return out;
  }
  function joined(names) {
    let value7 = names;
    if (value7.length === 0)
      return "";
    else if (value7.length === 1) {
      let one = value7[0];
      return clone(one);
    } else if (value7.length >= 2) {
      let rest = value7.slice(0, -1), last = value7.at(-1);
      return `${rest.join(", ")} and ${last}`;
    }
  }
  function company(others, members, count) {
    if (!members && !count)
      return "";
    if (is_empty(others))
      return ", nobody else is in the voice channel";
    let out = "";
    if (count) {
      let n = len(others);
      out += ` with ${n} other member${(() => {
        if (equal(n, 1))
          return "";
        else
          return "s";
      })()}`;
    }
    if (members) {
      out += (() => {
        if (count)
          return ", ";
        else
          return " with ";
      })();
      let shown8 = collect(clone(iter(others).take(10)));
      if (len(others) > 10)
        shown8 = append(shown8, `${len(others) - 10} more`);
      out += joined(shown8);
    }
    return out;
  }
  function read_list(value) {
    try {
      return collect(iter(and_then(value, (value9) => clone(as_array(value9))) ?? []).filter_map((entry) => {
        try {
          return Object.assign(new Named, {
            id: requireValue(as_str(entry?.id)),
            name: as_str(entry?.name) ?? ""
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function write_list(list) {
    return collect(map(iter(list), (entry) => ({ id: entry.id, name: entry.name })));
  }
  var LISTS = [
    ["only", "Allowed friends", "None yet, so every friend counts.", "a friend"],
    ["never", "Ignored friends", "None yet.", "a friend"],
    ["servers", "Servers", "None yet.", "a server"],
    ["channels", "Voice channels", "None yet.", "a channel"]
  ];
  function shown(name) {
    return strip_prefix(name, "\uD83D\uDD0A ") ?? name;
  }
  function server_of(room) {
    try {
      let server = requireValue(split_once(requireValue(strip_prefix(room, "discord:")), ":"))[0];
      return !equal(server, "@me") ? (() => server)() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }

  class Place {
    id = "";
    name = "";
    server = void 0;
    dm = !1;
    people = [];
  }

  class Named {
    id = "";
    name = "";
  }

  class Messages {
    host = new Host;
    last = void 0;
    rooms = Object.create(null);
    friends = [];
    blocked = [];
    servers = [];
    pictures = Object.create(null);
    looks = 0;
    choosing = Object.create(null);
    interval = 0;
    $list(key) {
      return read_list(this.host.get(key));
    }
    $start_timer() {
      let interval = clamp(this.host.integer("interval"), 2, 120);
      if (equal(interval, this.interval))
        return;
      if (!equal(this.interval, 0))
        post("timers.cancel", { tag: "look" });
      this.interval = interval, post("timers.every", { interval_ms: interval * 1000, tag: "look" });
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $read_people() {
      if (this.looks = 0, this.$ask("people.friends", {}, "friends"), this.host.boolean("ignore_blocked"))
        this.$ask("people.blocked", {}, "blocked");
    }
    $look() {
      if (this.looks += 1, this.looks >= 12)
        this.$read_people();
      this.$ask("rooms.list", { limit: 200 }, "rooms");
    }
    $reply(tag, answer) {
      let value12 = answer;
      if (!has(value12, "ok"))
        return;
      let value = value12.ok;
      {
        let value13 = tag;
        if (value13 === "friends")
          this.$keep_pictures(value, "avatar"), this.friends = read_list(value), sort_by_key(this.friends, (friend) => friend.name.toLowerCase());
        else if (value13 === "blocked")
          this.blocked = unique(map(iter(read_list(value)), (person) => person.id));
        else if (value13 === "servers") {
          this.$keep_pictures(value, "icon");
          let servers = read_list(value);
          for (let item14 of items(servers)) {
            let server = item14;
            server.id = bare(server.id);
          }
          sort_by_key(servers, (server) => server.name.toLowerCase()), this.servers = servers, this.$draw_page();
        } else if (value13 === "rooms")
          this.$compare(value);
      }
    }
    $keep_pictures(list, key) {
      for (let item15 of items(iter(as_array(list)))) {
        let entry = item15;
        {
          let value16, id, picture;
          if ((value16 = [
            as_str(entry?.id),
            filter(as_str(entry[key]), (p) => starts_with(p, "https://"))
          ], value16[0] != null && value16[1] != null) && (id = value16[0], !0) && (picture = value16[1], !0))
            insert(this.pictures, bare(id), picture);
        }
      }
    }
    $picture(key, id) {
      let id17;
      if (equal(key, "channels"))
        id17 = server_of(id) ?? "";
      else
        id17 = id;
      return clone(get(this.pictures, id17)) ?? "";
    }
    $compare(rooms) {
      let found = places(rooms);
      this.$remember(found);
      let now = whereabouts(found), before = clone(this.rooms);
      this.rooms = dictionary(map(iter(found), (place) => [clone(place.id), clone(place)]));
      let last = this.last;
      this.last = clone(now);
      let changes18;
      {
        let value19 = last;
        if (value19 != null)
          changes18 = changes(value19, now);
        else if (value19 == null && (() => this.host.boolean("startup"))())
          changes18 = changes(Object.create(null), now);
        else if (value19 == null)
          return;
      }
      let mine = unique(map(filter(iter(found), (place) => iter(place.people).any((arg21) => arg21[2])), (place) => clone(place.id))), lines = collect(filter(iter(changes18), (change) => this.$wanted(change, mine)).filter_map((change) => map(this.$line(change, before), (arg22) => {
        let text = arg22[0], kind = arg22[1];
        return [text, Change.prototype.$room.call(change), kind];
      })));
      this.$tell(lines);
    }
    $remember(found) {
      let seen = this.$list("seen"), grew = !1;
      for (let item23 of items(filter(iter(found), (place) => !place.dm))) {
        let place = item23, label = this.$place_label(place);
        {
          let value24 = find(iter(seen), (entry) => equal(entry.id, place.id));
          if (value24 != null && (() => equal(value24.name, label))()) {
            let entry = value24;
          } else if (value24 != null) {
            let entry = value24;
            entry.name = label, grew = !0;
          } else if (value24 == null)
            seen = append(seen, Object.assign(new Named, { id: clone(place.id), name: label })), grew = !0;
        }
      }
      if (grew) {
        if (len(seen) > 200)
          drain(seen, range(0, len(seen) - 200));
        this.host.put("seen", write_list(seen));
      }
    }
    $server_name(server) {
      return map(find(iter(this.servers), (entry) => equal(entry.id, server)), (entry) => clone(entry.name));
    }
    $place_label(place) {
      let value25 = and_then(place.server, (server) => this.$server_name(server));
      if (value25 != null) {
        let server = value25;
        return `${place.name} · ${server}`;
      } else if (value25 == null)
        return clone(place.name);
    }
    $wanted(change, mine) {
      let kind26;
      {
        let value27 = change;
        if (value27?.variant === "Join")
          kind26 = "join";
        else if (value27?.variant === "Leave")
          kind26 = "leave";
        else if (value27?.variant === "Move")
          kind26 = "move";
      }
      if (!this.host.boolean(kind26))
        return !1;
      let person = Change.prototype.$person.call(change), listed = (key) => iter(this.$list(key)).any((entry) => equal(entry.id, person));
      if (!equal(this.host.string("who"), "everyone")) {
        if (!iter(this.friends).any((friend) => equal(friend.id, person)))
          return !1;
        let only = this.$list("only");
        if (!is_empty(only) && !iter(only).any((entry) => equal(entry.id, person)))
          return !1;
      }
      if (listed("never"))
        return !1;
      if (this.host.boolean("ignore_blocked") && contains(this.blocked, person))
        return !1;
      let room = Change.prototype.$room.call(change);
      if (!this.host.boolean("same_channel") && contains(mine, room))
        return !1;
      let place = get(this.rooms, room);
      if (is_some_and(place, (place28) => place28.dm) || contains(room, ":@me:"))
        return this.host.boolean("dm_calls");
      let server = otherwise(and_then(place, (place29) => clone(place29.server)), () => server_of(room)), in_lists = iter(this.$list("channels")).any((entry) => equal(entry.id, room)) || is_some_and(server, (server30) => iter(this.$list("servers")).any((entry) => equal(entry.id, server30)));
      if (equal(this.host.string("places"), "allow"))
        return in_lists;
      else
        return !in_lists;
    }
    $line(change, before) {
      let room_of = (id) => otherwise(get(this.rooms, id), () => get(before, id)), place = room_of(Change.prototype.$room.call(change)), person = Change.prototype.$person.call(change), name = otherwise(otherwise(filter(map(find(iter([
        place,
        room_of((() => {
          let value34 = change;
          if (value34?.variant === "Move")
            return value34.from;
          else
            return Change.prototype.$room.call(change);
        })())
      ]).flatten().flat_map((place33) => iter(place33.people)), (arg32) => {
        let id = arg32[0];
        return equal(id, person);
      }), (arg31) => {
        let name = arg31[1];
        return clone(name);
      }), (name) => !is_empty(name)), () => map(find(iter(this.friends), (friend) => equal(friend.id, person)), (friend) => clone(friend.name))), () => "Someone"), channel = map_or_else(place, () => "a voice channel", (place35) => {
        if (place35.dm)
          return `a call in ${place35.name}`;
        else
          return clone(place35.name);
      }), server = and_then(and_then(place, (place36) => place36.server), (server) => this.$server_name(server)) ?? "", value38 = (() => {
        let value37 = change;
        if (value37?.variant === "Join")
          return ["join_text", "join"];
        else if (value37?.variant === "Leave")
          return ["leave_text", "leave"];
        else if (value37?.variant === "Move")
          return ["move_text", "move"];
      })(), key = value38[0], kind = value38[1], from39;
      {
        let value40 = change;
        if (value40?.variant === "Move") {
          let from = value40.from;
          from39 = map(room_of(from), (place41) => clone(place41.name)) ?? "";
        } else
          from39 = "";
      }
      let template = this.host.string(key);
      if (is_empty(template.trim()))
        return;
      let text = fill(template, [
        ["user", name],
        ["channel", channel],
        ["server", server],
        ["from", from39]
      ]);
      if (!(() => {
        if (change?.variant === "Leave")
          return !0;
        else
          return !1;
      })()) {
        let others = map(place, (place43) => collect(map(filter(iter(place43.people), (arg46) => {
          let id = arg46[0];
          return !equal(id, person);
        }), (arg44) => {
          let name45 = arg44[1];
          if (arg44[2])
            return "you";
          else
            return clone(name45);
        }))) ?? [];
        text += company(others, this.host.boolean("members"), this.host.boolean("count"));
      }
      return [text, kind];
    }
    $tell(lines) {
      if (is_empty(lines))
        return;
      let most = integer(clamp(this.host.integer("most"), 1, 50)), value47 = [this.host.boolean("toast"), this.host.boolean("notify"), this.host.boolean("notice")], toast2 = value47[0], notify = value47[1], notice2 = value47[2];
      for (let item48 of items(iter(lines).take(most))) {
        let text = item48[0], room = item48[1];
        if (toast2)
          toast_with(text, room, "voice");
        if (notify)
          post("notify.send", { text: clip(text, 400), room });
        if (notice2)
          notice(text);
      }
      if (len(lines) > most) {
        let rest = `${len(lines) - most} more voice changes`;
        if (toast2)
          toast(rest);
        if (notify)
          post("notify.send", { text: rest });
        if (notice2)
          notice(rest);
      }
      if (this.host.boolean("sound")) {
        let kind = lines[0][2];
        post("audio.play", { asset: kind, volume: clamp(this.host.integer("volume"), 0, 100) });
      }
    }
    $candidates(key) {
      let pool49;
      {
        let value50 = key;
        if (value50 === "only" || value50 === "never")
          pool49 = clone(this.friends);
        else if (value50 === "servers")
          pool49 = clone(this.servers);
        else
          pool49 = this.$list("seen");
      }
      let taken = this.$list(key), out = [];
      for (let item51 of items(filter(iter(pool49), (entry) => !iter(taken).any((t) => equal(t.id, entry.id))))) {
        let entry = item51, label52;
        if (is_empty(entry.name.trim()))
          label52 = clone(entry.id);
        else
          label52 = shown(entry.name);
        if (iter(out).any((arg53) => {
          let l = arg53[0];
          return equal(l, label52);
        }))
          label52 = `${label52} (${entry.id})`;
        if (out = append(out, [label52, entry]), len(out) >= 100)
          break;
      }
      return out;
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = [form(["join", "members", "count", "same_channel", "notify"])], block = (rows54, key) => {
        let value56 = find(iter(LISTS), (arg55) => {
          let k = arg55[0];
          return equal(k, key);
        }) ?? LISTS[0], title = value56[1], empty = value56[2], singular = value56[3], entries = this.$list(key), people = (() => {
          let value57 = key;
          if (value57 === "only" || value57 === "never")
            return !0;
          else
            return !1;
        })(), caption58;
        if (is_empty(entries))
          caption58 = title;
        else
          caption58 = `${title} · ${len(entries)}`;
        rows54 = append(rows54, row([caption(caption58)]));
        {
          let value59 = key;
          if (value59 === "only")
            rows54 = append(rows54, row([muted("Friends you want to receive join messages from")]));
          else if (value59 === "never")
            rows54 = append(rows54, row([muted("Friends you don't want to receive join messages from")]));
        }
        if (is_empty(entries))
          rows54 = append(rows54, row([muted(empty)]));
        for (let item60 of items(iter(entries).take(40).enumerate())) {
          let index = item60[0], entry = item60[1];
          rows54 = append(rows54, row([
            list_row(this.$picture(key, entry.id), shown(entry.name), "", people, [
              ghost(`remove.${key}.${index}`, "Remove")
            ])
          ]));
        }
        let candidates = this.$candidates(key);
        if (is_empty(candidates))
          rows54 = append(rows54, row([
            muted((() => {
              let value61 = key;
              if (value61 === "channels")
                return "Voice channels show up here once someone has been in them while the plugin runs.";
              else if (value61 === "servers")
                return "Reading your servers…";
              else
                return "No more friends to add.";
            })())
          ]));
        else {
          let options = collect(map(iter(candidates), (arg62) => {
            let label = arg62[0], entry = arg62[1];
            return [clone(label), this.$picture(key, entry.id)];
          })), labels = collect(map(iter(candidates), (arg63) => {
            let label = arg63[0];
            return as_str(label);
          })), chosen = otherwise(clone(filter(get(this.choosing, key), (c) => contains(labels, as_str(c)))), () => labels[0]);
          rows54 = append(rows54, row([
            setting_with(`Add ${singular}`, "", [
              picker_with_icons(`pick.${key}`, "", options, chosen),
              small(secondary(`add.${key}`, "Add"))
            ])
          ]));
        }
      };
      block(rows, "only"), block(rows, "never"), rows = append(rows, form(["ignore_blocked"])), rows = extended(rows, group("Whose joins and where", [form(["who", "places", "dm_calls"])])), block(rows, "servers"), block(rows, "channels"), rows = extended(rows, group("Messages", [form(["join_text", "leave", "leave_text", "move", "move_text"])])), rows = extended(rows, group("How you're told", [
        form(["toast", "notice", "sound", "volume", "interval", "most", "startup"])
      ])), rows = append(rows, row([
        setting_with("Try it", "Shows an example message and plays the chime.", [
          small(secondary("try", "Show an example")),
          small(secondary("listen", "Play the chime"))
        ])
      ])), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      if (equal(id, "#opened")) {
        this.$ask("servers.list", {}, "servers"), this.$draw_page();
        return;
      }
      if (equal(id, "try")) {
        let text64 = `${fill(this.host.string("join_text"), [
          ["user", "Ada"],
          ["channel", "Lounge"],
          ["server", "Book Club"],
          ["from", ""]
        ])}${company(["Bo", "Cy"], this.host.boolean("members"), this.host.boolean("count"))}`;
        toast(text64);
        return;
      }
      if (equal(id, "listen")) {
        post("audio.play", { asset: "join", volume: clamp(this.host.integer("volume"), 0, 100) });
        return;
      }
      {
        let key = strip_prefix(id, "pick.");
        if (key != null) {
          insert(this.choosing, key, value);
          return;
        }
      }
      {
        let key = strip_prefix(id, "add.");
        if (key != null) {
          let candidates = this.$candidates(key), chosen = clone(get(this.choosing, key)), pick = find(iter(candidates), (arg67) => {
            let label = arg67[0];
            return equal(label, chosen);
          }) ?? first(candidates);
          {
            let value68, entry;
            if ((value68 = pick, value68 != null) && (entry = value68[1], !0)) {
              let list = this.$list(key);
              list = append(list, clone(entry)), this.host.put(key, write_list(list)), remove(this.choosing, key);
            }
          }
          this.$draw_page();
          return;
        }
      }
      {
        let value69, rest, value70, key, index, value71, index72;
        if ((value69 = strip_prefix(id, "remove."), value69 != null) && (rest = value69, !0) && (value70 = rsplit_once(rest, "."), value70 != null) && (key = value70[0], !0) && (index = value70[1], !0) && (value71 = parse(index), !failed(value71)) && (index72 = value71, !0)) {
          let list = this.$list(key);
          if (index72 < len(list))
            remove(list, index72), this.host.put(key, write_list(list));
          this.$draw_page();
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$read_people(), this.$ask("servers.list", {}, "servers"), this.$start_timer(), this.$look();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (iter(answers.settings).any((key) => equal(key, "interval")))
        this.$start_timer();
      if (iter(answers.settings).any((key) => equal(key, "ignore_blocked")))
        this.$read_people();
      for (let item73 of items(answers.replies)) {
        let tag = item73[0], answer = item73[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "look"))
        this.$look();
      return;
    }
    $input(_ctx, input) {
      let value74, slot, id, value;
      if ((value74 = input, value74?.kind === "widget") && (slot = value74.slot, !0) && (id = value74.id, !0) && (value = value74.value, !0) && equal(slot, "settings.page"))
        this.$page_input(id, value);
    }
  }

  class Change {
    $person() {
      let value75 = this;
      if (value75?.variant === "Join" || value75?.variant === "Leave" || value75?.variant === "Move")
        return value75.person;
    }
    $room() {
      let value76 = this;
      if (value76?.variant === "Join" || value76?.variant === "Leave" || value76?.variant === "Move")
        return value76.room;
    }
  }
  var plugin = new Messages;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
