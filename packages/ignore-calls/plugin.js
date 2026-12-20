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

  // packages/ignore-calls/main.js
  var exports_main = {};
  __export(exports_main, {
    Dm: () => Dm,
    IgnoreCalls: () => IgnoreCalls,
    RING_TOAST: () => RING_TOAST,
    ROOMS: () => ROOMS,
    ignore: () => ignore,
    short: () => short,
    stored: () => stored
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/ignore-calls/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.ignore-calls",
    name: "Ignore Calls",
    version: "1.0.1",
    description: "Calls from chosen people or group chats don't ring or notify, for now or for good; an incoming call from anyone else gets an Ignore button. The conversation still shows the call, so you can join it. A port of Equicord's IgnoreCalls.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/ignore-calls",
    source: "https://github.com/yapfast/plugins/tree/main/packages/ignore-calls",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu",
        "event:call_incoming"
      ]
    },
    permissions: {
      capabilities: [
        "voice.read",
        "voice.control",
        "servers.read",
        "storage"
      ]
    },
    menus: [
      {
        target: "group_dm",
        icon: "bell-off",
        label: "Ignore calls for now",
        action: "ignore-calls-temp"
      },
      {
        target: "group_dm",
        icon: "bell-off",
        label: "Always ignore calls",
        action: "ignore-calls-perm"
      }
    ],
    settings: [
      {
        key: "ignore_button",
        type: "bool",
        label: "An Ignore button on an incoming call",
        description: "A toast names who is calling, with Ignore: that call goes quiet, as the original's button under the call does.",
        default: !0
      },
      {
        key: "ignore_seconds",
        type: "integer",
        label: "Ignore keeps the conversation quiet for (seconds)",
        description: "How long after Ignore that conversation's calls stay quiet before they ring again.",
        default: 60,
        min: 10,
        max: 600,
        step: 10
      },
      {
        key: "decline",
        type: "bool",
        label: "Decline ignored calls",
        description: "The original lets an ignored call ring out for the caller. On, the call is declined at once, which the caller sees.",
        default: !1
      },
      {
        key: "say",
        type: "bool",
        label: "Say when a call was ignored",
        description: "A short toast naming who called.",
        default: !0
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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
  function caption(text34) {
    return cell("caption", text34);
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

  // packages/ignore-calls/main.js
  var ROOMS = "rooms", RING_TOAST = "toast";
  function stored(host) {
    return host.get(ROOMS) ?? [];
  }
  function short(room) {
    return rsplit(room, ":").next() ?? room;
  }
  function ignore(room, ignore1) {
    Request.new_("voice.ignore_call", { room, ignore: ignore1 }).$post();
  }

  class Dm {
    id = "";
    name = "";
    group = !1;
  }

  class IgnoreCalls {
    host = new Host;
    temporary = [];
    dms = [];
    ringing = void 0;
    $permanent() {
      return stored(this.host);
    }
    $is_ignored(room) {
      return contains(this.temporary, room) || iter(this.$permanent()).any((r) => equal(r, room));
    }
    $name_of(room) {
      return otherwise(filter(map(find(iter(this.dms), (dm) => equal(dm.id, room)), (dm) => clone(dm.name)), (n) => !is_empty(n)), () => "this conversation");
    }
    $list_dms() {
      try {
        let value2, list;
        if ((value2 = Request.new_("rooms.list", {}).$call(), has(value2, "ok") && Array.isArray(value2.ok)) && (list = value2.ok, !0))
          this.dms = collect(filter(iter(list), (room) => as_bool(room?.dm) ?? !1).filter_map((room) => {
            try {
              return Object.assign(new Dm, {
                id: requireValue(as_str(room?.id)),
                name: as_str(room?.name) ?? "",
                group: as_bool(room?.group) ?? !1
              });
            } catch (error) {
              return propagate(error);
            }
          }));
      } catch (error) {
        return propagate(error);
      }
    }
    $toggle_temporary(room) {
      let name = this.$name_of(room);
      if (remove(this.temporary, room)) {
        if (!iter(this.$permanent()).any((r) => equal(r, room)))
          ignore(room, !1);
        toast_icon(`Calls from ${name} ring again`, "phone");
      } else
        insert(this.temporary, room), ignore(room, !0), toast_icon(`Calls from ${name} are ignored until Yapfast closes`, "bell-off");
      this.$page();
    }
    $toggle_permanent(room) {
      let name = this.$name_of(room), rooms = this.$permanent();
      {
        let value3, at;
        if ((value3 = iter(rooms).position((r) => equal(r, room)), value3 != null) && (at = value3, !0)) {
          if (remove(rooms, at), !contains(this.temporary, room))
            ignore(room, !1);
          toast_icon(`Calls from ${name} ring again`, "phone");
        } else
          rooms = append(rooms, room), ignore(room, !0), toast_icon(`Calls from ${name} are always ignored`, "bell-off");
      }
      this.host.put(ROOMS, rooms), this.$page();
    }
    $incoming(room, caller_name, group) {
      let name4;
      if (group)
        name4 = this.$name_of(room);
      else if (is_empty(caller_name))
        name4 = this.$name_of(room);
      else
        name4 = caller_name;
      if (this.$is_ignored(room)) {
        if (this.host.boolean("decline"))
          Request.new_("voice.decline", { room }).$post();
        if (this.host.boolean("say"))
          toast_icon(`Ignored a call from ${name4}`, "bell-off");
        return;
      }
      if (!this.host.boolean("ignore_button"))
        return;
      this.ringing = room, set_slot(RING_TOAST, tree([
        row([
          list_row("", clip(`${name4} is calling`, 80), "Ignore keeps this call quiet", !1, [
            small(secondary("ignore", "Ignore"))
          ])
        ])
      ]));
    }
    $ignore_now() {
      let value5 = take(this.ringing, (v) => this.ringing = void 0);
      if (value5 == null)
        return;
      let room = value5;
      clear_slot(RING_TOAST), ignore(room, !0);
      let seconds = integer(clamp(this.host.integer("ignore_seconds"), 10, 600));
      if (timers_after(seconds * 1000, `ring:${room}`), this.host.boolean("say"))
        toast_icon(`Ignoring ${this.$name_of(room)} for ${seconds} seconds`, "bell-off");
    }
    $page() {
      this.$list_dms();
      let permanent = this.$permanent(), rows = [
        row([
          muted("Right-click a DM or group chat and choose Ignore calls for now or Always ignore calls; calls from it then neither ring nor notify, and the conversation still shows the call so you can join it.")
        ])
      ];
      if (rows = extended(rows, sections([["An incoming call", ["ignore_button", "ignore_seconds", "decline", "say"]]])), rows = append(rows, row([
        caption((() => {
          if (is_empty(permanent))
            return "Always ignored";
          else
            return `Always ignored · ${len(permanent)}`;
        })())
      ])), is_empty(permanent))
        rows = append(rows, row([
          empty_state("bell-off", "Nobody yet", "Pick a DM or group chat below, or use its menu.")
        ]));
      for (let item6 of items(permanent)) {
        let room = item6, dm = find(iter(this.dms), (dm) => equal(dm.id, room)), name = otherwise(filter(map(dm, (dm7) => clone(dm7.name)), (n) => !is_empty(n)), () => "A conversation Yapfast no longer lists"), sub8;
        if (is_some_and(dm, (dm9) => dm9.group))
          sub8 = "Group chat";
        else
          sub8 = "Direct message";
        rows = append(rows, row([
          list_row("", name, sub8, !1, [
            small(danger(`remove:${short(room)}`, "Remove"))
          ])
        ]));
      }
      let options = collect(map(filter(iter(this.dms), (dm) => !contains(permanent, dm.id)), (dm) => [clone(dm.name), ""]));
      if (!is_empty(options))
        rows = append(rows, row([
          picker_with_icons("add", "Add a DM or group chat", options, ""),
          primary("add_go", "Always ignore")
        ]));
      if (!is_empty(this.temporary)) {
        rows = append(rows, row([caption("Ignored until Yapfast closes")]));
        for (let item10 of items(clone(this.temporary))) {
          let room = item10, name = this.$name_of(room);
          rows = append(rows, row([
            list_row("", name, "For now", !1, [
              small(ghost(`untemp:${short(room)}`, "Ring again"))
            ])
          ]));
        }
      }
      set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      for (let item11 of items(this.$permanent()))
        ignore(item11, !0);
      this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$page();
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "call_incoming")) {
        let payload = event.payload, room = as_str(payload?.room) ?? "", caller = as_str(payload?.caller_name) ?? "", group = as_bool(payload?.group) ?? !1;
        if (!is_empty(room))
          this.$list_dms(), this.$incoming(room, caller, group);
      }
      return;
    }
    $timer(_ctx, tag) {
      {
        let value12, room;
        if ((value12 = strip_prefix(tag, "ring:"), value12 != null) && (room = value12, !0) && !this.$is_ignored(room))
          ignore(room, !1);
      }
      return;
    }
    $input(_ctx, input) {
      let value13 = input;
      if (value13?.kind === "menu" && (() => {
        let { action, target } = value13;
        return equal(action, "ignore-calls-temp");
      })()) {
        let { action, target } = value13;
        this.$list_dms(), this.$toggle_temporary(target);
      } else if (value13?.kind === "menu" && (() => {
        let { action, target } = value13;
        return equal(action, "ignore-calls-perm");
      })()) {
        let { action, target } = value13;
        this.$list_dms(), this.$toggle_permanent(target);
      } else if (value13?.kind === "widget" && (() => {
        let { slot, id } = value13;
        return equal(slot, RING_TOAST) && equal(id, "ignore");
      })()) {
        let { slot, id } = value13;
        this.$ignore_now();
      } else if (value13?.kind === "widget" && (() => {
        let { slot, id, value } = value13;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value13, number = strip_prefix(id, "remove:");
        if (number != null) {
          let value15, room;
          if ((value15 = find(iter(this.$permanent()), (room) => equal(short(room), number)), value15 != null) && (room = value15, !0))
            this.$toggle_permanent(room);
        } else {
          let number = strip_prefix(id, "untemp:");
          if (number != null) {
            let value17, room;
            if ((value17 = clone(find(iter(this.temporary), (room) => equal(short(room), number))), value17 != null) && (room = value17, !0))
              this.$toggle_temporary(room);
          } else if (equal(id, "add"))
            this.host.put("picked", value);
          else if (equal(id, "add_go")) {
            let picked = this.host.get("picked") ?? "";
            {
              let value18, dm;
              if ((value18 = clone(find(iter(this.dms), (dm) => equal(dm.name, picked))), value18 != null) && (dm = value18, !0))
                this.$toggle_permanent(dm.id);
              else
                toast_icon("Pick a DM or group chat first", "close");
            }
          }
        }
      }
    }
  }
  var plugin = new IgnoreCalls;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
