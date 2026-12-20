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

  // packages/relationship-notifier/main.js
  var exports_main = {};
  __export(exports_main, {
    Known: () => Known,
    Logged: () => Logged,
    Notifier: () => Notifier,
    SETTLE_MS: () => SETTLE_MS,
    SHOWN: () => SHOWN,
    Snapshot: () => Snapshot,
    gone: () => gone,
    known: () => known,
    time_of_day: () => time_of_day,
    what: () => what
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/relationship-notifier/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.relationship-notifier",
    name: "Relationship Notifier",
    version: "1.0.1",
    description: "Notifies you when a friend, group chat, or server removes you, and keeps a log of them you can open with /relationships. A port of Vencord's RelationshipNotifier.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/relationship-notifier",
    source: "https://github.com/yapfast/plugins/tree/main/packages/relationship-notifier",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:relationship_add",
        "event:relationship_remove",
        "event:relationship_request",
        "command",
        "event:server_remove",
        "event:group_dm_remove"
      ]
    },
    permissions: {
      capabilities: [
        "relationships.read",
        "people.read",
        "notifications",
        "storage",
        "servers.read"
      ]
    },
    commands: [
      {
        name: "relationships",
        description: "Friends, requests, servers and groups you lost lately"
      },
      {
        name: "relationships-clear",
        description: "Forget the log"
      }
    ],
    settings: [
      {
        key: "notices",
        type: "bool",
        label: "Notices",
        description: "Also show a notice at the top of your screen when removed (use this if you don't want to miss any notifications).",
        default: !1
      },
      {
        key: "offline_removals",
        type: "bool",
        label: "Offline Removals",
        default: !0,
        description: "Notify you when starting Yapfast if you were removed while offline."
      },
      {
        key: "friend_removed",
        type: "bool",
        label: "Friends",
        default: !0,
        description: "Notify when a friend removes you"
      },
      {
        key: "request_gone",
        type: "bool",
        label: "Friend Request Cancels",
        default: !0,
        description: "Notify when a friend request is cancelled"
      },
      {
        key: "server_gone",
        type: "bool",
        label: "Servers",
        default: !0,
        description: "Notify when removed from a server"
      },
      {
        key: "group_gone",
        type: "bool",
        label: "Groups",
        default: !0,
        description: "Notify when removed from a group chat"
      },
      {
        key: "friend_added",
        type: "bool",
        label: "New Friends",
        default: !1,
        description: "Notify when someone becomes your friend"
      },
      {
        key: "request_in",
        type: "bool",
        label: "Friend Requests",
        default: !1,
        description: "Notify when a friend request arrives"
      },
      {
        key: "how",
        type: "select",
        label: "Tell me with",
        default: "both",
        options: [
          {
            value: "notify",
            label: "A system notification"
          },
          {
            value: "toast",
            label: "A toast in Yapfast"
          },
          {
            value: "both",
            label: "Both"
          },
          {
            value: "log",
            label: "Only the log"
          }
        ]
      },
      {
        key: "keep",
        type: "integer",
        label: "Log entries kept",
        default: 100,
        min: 0,
        max: 1000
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var contains_key = has;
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var rem_euclid = (a, b) => (a % b + b) % b;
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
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
  var call_send = call;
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function open_profile(person, server) {
    let payload = { person };
    {
      let value60, server62;
      if ((value60 = filter(server, (server61) => !is_empty(server61)), value60 != null) && (server62 = value60, !0))
        payload.server = server62;
    }
    return answer("ui.open_profile", payload);
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function notice(text69) {
    post("ui.notice", { text: clip(text69, 2000) });
  }
  function answer(method, payload) {
    let value70 = call_send(method, payload);
    if (!failed(value70))
      return value70;
    else if (failed(value70)) {
      let error = value70.failure;
      return { variant: "Error", ...{ message: to_string(error) } };
    }
  }

  // packages/relationship-notifier/main.js
  function time_of_day(at, offset_minutes) {
    let minutes = rem_euclid(Math.trunc(integer(Math.trunc(at / 1000)) / 60) + offset_minutes, 1440);
    return `${format(Math.trunc(minutes / 60), "02")}:${format(minutes % 60, "02")}`;
  }
  var SHOWN = 250, SETTLE_MS = 20000;
  function known(answer, picture) {
    try {
      let value1 = answer;
      if (!(has(value1, "ok") && Array.isArray(value1.ok)))
        return;
      let items = value1.ok;
      return dictionary(iter(items).filter_map((item) => {
        try {
          let id = requireValue(as_str(item?.id)), name = as_str(item?.display_name) ?? as_str(item?.name) ?? id, picture2 = filter(as_str(item[picture]), (p) => starts_with(p, "https://")) ?? "";
          return [
            id,
            Object.assign(Object.create(null), { name, ...picture2 ? { picture: picture2 } : {} })
          ];
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function gone(before, now) {
    if (is_empty(now))
      return [];
    return collect(map(filter(iter(before), (arg5) => {
      let id = arg5[0];
      return !contains_key(now, id);
    }), (arg3) => arg3[1]));
  }
  function what(kind, payload) {
    return (() => {
      let value6 = kind;
      if (value6 === "relationship_remove" && (() => equal(payload?.was, "friend"))())
        return ["friend_removed", "{user} removed you as a friend."];
      else if (value6 === "relationship_remove")
        return ["request_gone", "A friend request from {user} has been removed."];
      else if (value6 === "server_remove")
        return ["server_gone", "You were removed from the server {user}."];
      else if (value6 === "group_dm_remove")
        return ["group_gone", "You were removed from the group {user}."];
      else if (value6 === "relationship_add")
        return ["friend_added", "{user} is your friend now."];
      else if (value6 === "relationship_request" && (() => equal(payload?.incoming, !0))())
        return ["request_in", "{user} sent you a friend request."];
      else
        return;
    })();
  }

  class Notifier {
    host = new Host;
    names = Object.create(null);
    avatars = Object.create(null);
    shown = "";
    friends_now = void 0;
    servers_now = void 0;
    compared = !1;
    offset = 0;
    $tell(words, at, picture, person) {
      let how = this.host.string("how");
      if (equal(how, "notify") || equal(how, "both"))
        post("notify.send", { text: words });
      let picture7;
      if (starts_with(picture ?? "", "https://"))
        picture7 = picture;
      else
        picture7 = "";
      let round = !is_empty(person);
      if (equal(how, "toast") || equal(how, "both")) {
        let row8;
        if (is_empty(person))
          row8 = list_row(picture7, words, "", !1, []);
        else
          row8 = list_choice("profile", picture7, words, "", !0, !1);
        row8.width = 40, row8.round = round, this.shown = person, set_slot("toast", tree([row([row8])]));
      }
      if (this.host.boolean("notices"))
        notice(words);
      let keep = integer(clamp(this.host.integer("keep"), 0, 1000));
      if (keep > 0) {
        let log = this.host.get("log") ?? [];
        log = append(log, [at, words, picture7, round]);
        let over = saturating_sub(len(log), keep);
        drain(log, range(0, over)), this.host.put("log", log);
      }
    }
    $name(person) {
      return otherwise(clone(get(this.names, person)), () => `User ${person}`);
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      let parts = splitn(tag, 3, "|"), value10 = [parts.next(), parts.next(), parts.next()];
      if (!(value10[0] != null && value10[1] != null && value10[2] != null))
        return;
      let person = value10[0], words = value10[1], at = value10[2];
      {
        let value11, value;
        if ((value11 = answer, has(value11, "ok")) && (value = value11.ok, !0)) {
          {
            let value12, name;
            if ((value12 = as_str(value?.display_name) ?? as_str(value?.name), value12 != null) && (name = value12, !0))
              insert(this.names, person, name);
          }
          {
            let value13, avatar;
            if ((value13 = as_str(value?.avatar), value13 != null) && (avatar = value13, !0))
              insert(this.avatars, person, avatar);
          }
        }
      }
      let line = replace(words, "{user}", this.$name(person)), avatar = clone(get(this.avatars, person)) ?? "";
      this.$tell(line, parse(at) ?? 0, avatar, person);
    }
    $page() {
      let rows = group("General", [
        row([settings_form(["notices", "offline_removals", "how", "keep"])])
      ]);
      rows = extended(rows, group("Removed", [
        row([settings_form(["friend_removed", "request_gone", "server_gone", "group_gone"])])
      ])), rows = extended(rows, group("Added", [row([settings_form(["friend_added", "request_in"])])])), set_slot("settings.page", tree(rows));
    }
    $read_lists() {
      this.friends_now = void 0, this.servers_now = void 0;
      for (let item14 of items([
        ["people.friends", "snap.friends"],
        ["servers.list", "snap.servers"]
      ])) {
        let method = item14[0], tag = item14[1];
        {
          let answer = this.host.ask(method, {}, tag);
          if (answer != null)
            this.$listed(tag, answer);
        }
      }
    }
    $listed(tag, answer) {
      {
        let value16 = tag;
        if (value16 === "snap.friends")
          this.friends_now = known(answer, "avatar") ?? "";
        else if (value16 === "snap.servers")
          this.servers_now = known(answer, "icon") ?? "";
        else
          return;
      }
      let value17 = [clone(this.friends_now), clone(this.servers_now)];
      if (!(value17[0] != null && value17[1] != null))
        return;
      let friends = value17[0], servers = value17[1], before = this.host.get("snapshot") ?? new Snapshot;
      if (!this.compared) {
        if (this.compared = !0, this.host.boolean("offline_removals")) {
          if (this.host.boolean("friend_removed"))
            for (let item18 of items(gone(before.friends, friends))) {
              let friend = item18;
              this.$tell(`You are no longer friends with ${friend.name}.`, now_ms(), friend.picture, "");
            }
          if (this.host.boolean("server_gone"))
            for (let item19 of items(gone(before.servers, servers))) {
              let server = item19;
              this.$tell(`You are no longer in the server ${server.name}.`, now_ms(), server.picture, "");
            }
        }
      }
      let friends20;
      if (is_empty(friends))
        friends20 = before.friends;
      else
        friends20 = friends;
      let servers21;
      if (is_empty(servers))
        servers21 = before.servers;
      else
        servers21 = servers;
      this.host.put("snapshot", Object.assign(new Snapshot, { friends: friends20, servers: servers21 }));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      {
        let value22, value;
        if ((value22 = this.host.ask("app.locale", {}, "locale"), value22 != null && has(value22, "ok")) && (value = value22.ok, !0))
          this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
      }
      post("timers.after", { interval_ms: SETTLE_MS, tag: "offline" });
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "offline"))
        this.$read_lists();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item23 of items(answers.replies)) {
        let tag = item23[0], answer = item23[1];
        if (starts_with(tag, "snap."))
          this.$listed(tag, answer);
        else if (equal(tag, "locale")) {
          let value24, value;
          if ((value24 = answer, has(value24, "ok")) && (value = value24.ok, !0))
            this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
        } else
          this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      if (this.compared)
        this.$read_lists();
      let value25 = what(to_string(event.kind), event.payload);
      if (value25 == null)
        return;
      let setting = value25[0], words = value25[1];
      if (!this.host.boolean(setting))
        return;
      let payload = event.payload, person = as_str(payload?.person) ?? "";
      {
        let value26, picture;
        if ((value26 = filter(as_str(payload?.avatar), (arg27) => !is_empty(person)), value26 != null) && (picture = value26, !0))
          insert(this.avatars, clone(person), picture);
      }
      {
        let value28, name;
        if ((value28 = filter(as_str(payload?.name), (name) => !is_empty(name)), value28 != null) && (name = value28, !0)) {
          if (!is_empty(person))
            insert(this.names, clone(person), name);
          let picture = otherwise(map(as_str(payload?.icon), to_owned), () => clone(get(this.avatars, person))) ?? "", line = replace(words, "{user}", name);
          this.$tell(line, event.at, picture, person);
          return;
        }
      }
      if (contains_key(this.names, person)) {
        let line = replace(words, "{user}", this.$name(person)), avatar = clone(get(this.avatars, person)) ?? "";
        this.$tell(line, event.at, avatar, person);
      } else {
        let tag = `${person}|${words}|${event.at}`;
        this.$ask("people.get", { person }, tag);
      }
      return;
    }
    $input(_ctx, input) {
      {
        let value29, slot, id;
        if ((value29 = input, value29?.kind === "widget") && (slot = value29.slot, !0) && (id = value29.id, !0) && equal(slot, "settings.page")) {
          if (equal(id, "#opened"))
            this.$page();
          return;
        }
      }
      {
        let value30, id;
        if ((value30 = input, value30?.kind === "widget") && (id = value30.id, !0) && equal(id, "profile") && !is_empty(this.shown))
          open_profile(this.shown, void 0);
      }
    }
    $command(_ctx, command) {
      if (equal(command.name, "relationships-clear"))
        return this.host.remove("log"), { notice: { text: "Cleared the log" } };
      let log = this.host.get("log") ?? [], rows = [row([title("Friends and servers lately")])];
      if (is_empty(log))
        rows = append(rows, row([
          empty_state("users", "Nothing has happened yet", "Friends, requests, servers and groups you lose show up here.")
        ]));
      else {
        let said31;
        if (len(log) > SHOWN)
          said31 = `The newest ${SHOWN} of ${len(log)}, newest first. /relationships-clear forgets them.`;
        else
          said31 = "The newest first. /relationships-clear forgets them.";
        rows = append(rows, row([muted(said31)])), rows = extended(rows, map(iter(log).rev().take(SHOWN), (entry) => {
          let value32 = Logged.prototype.$parts.call(Array.isArray(entry) ? { variant: entry.length === 2 ? "Plain" : "Pictured", data: entry } : entry), at = value32[0], words = value32[1], picture = value32[2], round = value32[3], row2 = list_row(picture, words, time_of_day(at, this.offset), round, []);
          return row2.width = 32, row([row2]);
        }));
      }
      return dialog(tree(rows)), "none";
    }
  }

  class Known {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.picture))
        delete result.picture;
      return result;
    }
    name = "";
    picture = "";
  }

  class Snapshot {
    friends = Object.create(null);
    servers = Object.create(null);
  }

  class Logged {
    $parts() {
      let value33 = this;
      if (value33?.variant === "Pictured") {
        let at = value33.data[0], words = value33.data[1], picture = value33.data[2], round = value33.data[3];
        return [at, words, picture, round];
      } else if (value33?.variant === "Plain") {
        let at = value33.data[0], words = value33.data[1];
        return [at, words, "", !0];
      }
    }
  }
  var plugin = new Notifier;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
