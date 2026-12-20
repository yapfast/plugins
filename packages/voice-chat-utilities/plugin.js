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

  // packages/voice-chat-utilities/main.js
  var exports_main = {};
  __export(exports_main, {
    VoiceChatUtilities: () => VoiceChatUtilities,
    action_of: () => action_of,
    bare: () => bare,
    bare_room: () => bare_room
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-chat-utilities/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-chat-utilities",
    name: "Voice Chat Utilities",
    version: "1.0.1",
    description: "Voice Tools for a whole voice channel: mention everyone in it, or mute, unmute, deafen, undeafen, disconnect or move all of them, a few at a time so Discord's rate limit isn't hit. A port of Equicord's VoiceChatUtilities.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-chat-utilities",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-chat-utilities",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu",
        "timer"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "servers.read",
        "servers.manage"
      ]
    },
    menus: [
      {
        target: "channel",
        label: "Mention all users",
        action: "voice-tools-mention-all",
        icon: "at",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Disconnect all",
        action: "voice-tools-disconnect-all",
        icon: "close",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Mute all",
        action: "voice-tools-mute-all",
        icon: "mic-off",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Unmute all",
        action: "voice-tools-unmute-all",
        icon: "mic",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Deafen all",
        action: "voice-tools-deafen-all",
        icon: "volume-off",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Undeafen all",
        action: "voice-tools-undeafen-all",
        icon: "volume",
        when: {
          voice: !0
        }
      },
      {
        target: "channel",
        label: "Move all",
        action: "voice-tools-move-all",
        icon: "forward",
        when: {
          voice: !0
        }
      }
    ],
    settings: [
      {
        key: "wait_after",
        type: "slider",
        label: "Actions before waiting",
        description: "How many people are changed before a pause, to stay inside Discord's rate limit.",
        default: 5,
        min: 1,
        max: 20,
        step: 1
      },
      {
        key: "wait_seconds",
        type: "slider",
        label: "Seconds to wait between batches",
        description: "The pause after each batch.",
        default: 2,
        min: 1,
        max: 10,
        step: 0.5
      },
      {
        key: "include_self",
        type: "bool",
        label: "Include yourself",
        description: "Mute, deafen and disconnect also act on your own account when you are in the channel (Move all always moves you, as the original).",
        default: !1
      },
      {
        key: "report",
        type: "bool",
        label: "Say how it went",
        description: "A note when a batch is done: how many were changed and how many Discord refused.",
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
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  var push_back = append;
  var pop_front = (x) => x.shift();
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0, as_object_mut = as_object;
  var is_array = Array.isArray;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");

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
  function refusal(answer3) {
    let value4 = answer3;
    if (has(value4, "ok"))
      return;
    else if (has(value4, "error")) {
      let message = value4.error?.message ?? value4.denied?.reason;
      return clone(message);
    } else if (has(value4, "denied")) {
      let reason = value4.error?.message ?? value4.denied?.reason;
      return clone(reason);
    } else
      return `${format(value4, "?")}`;
  }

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
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function title(text35) {
    return cell("title", text35);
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }

  // kit/moderate.js
  function mute(server, person, on) {
    return Moderate.new_(server, person, (() => {
      if (on)
        return "mute";
      else
        return "unmute";
    })());
  }
  function deafen(server, person, on) {
    return Moderate.new_(server, person, (() => {
      if (on)
        return "deafen";
      else
        return "undeafen";
    })());
  }
  function move_to(server, person, channel) {
    let m = Moderate.new_(server, person, "move");
    return m.channel = channel.trim(), m;
  }
  function disconnect(server, person) {
    return Moderate.new_(server, person, "disconnect");
  }

  class Moderate {
    server = "";
    person = "";
    action = "";
    minutes = void 0;
    delete_seconds = void 0;
    role = void 0;
    channel = void 0;
    reason = void 0;
    static MAX_MINUTES = 40320;
    static MAX_DELETE_SECONDS = 604800;
    static new_(server, person, action) {
      return Object.assign(new Moderate, {
        server: discord_server_id(server),
        person: discord_person_id(person),
        action,
        minutes: void 0,
        delete_seconds: void 0,
        role: void 0,
        channel: void 0,
        reason: void 0
      });
    }
    $reason(reason) {
      let reason3 = clip(reason.trim(), 512);
      return this.reason = !is_empty(reason3) ? reason3 : void 0, this;
    }
    $delete_seconds(seconds) {
      if (equal(this.action, "ban"))
        this.delete_seconds = Math.min(seconds, Moderate.MAX_DELETE_SECONDS);
      return this;
    }
    $action() {
      return this.action;
    }
    $request() {
      let payload = { server: this.server, person: this.person, action: this.action }, map = as_object_mut(payload), put = (key, value) => {
        insert(map, key, value);
      };
      {
        let m = this.minutes;
        if (m != null)
          put("minutes", m);
      }
      {
        let s = this.delete_seconds;
        if (s != null)
          put("delete_seconds", s);
      }
      {
        let r = this.role;
        if (r != null)
          put("role", as_str(r));
      }
      {
        let c = this.channel;
        if (c != null)
          put("channel", as_str(c));
      }
      {
        let r = this.reason;
        if (r != null)
          put("reason", as_str(r));
      }
      return Request.new_("discord.moderate", payload);
    }
  }

  // packages/voice-chat-utilities/main.js
  function action_of(menu) {
    return (() => {
      let value1 = menu;
      if (value1 === "voice-tools-disconnect-all")
        return ["disconnect", "Disconnected"];
      else if (value1 === "voice-tools-mute-all")
        return ["mute", "Muted"];
      else if (value1 === "voice-tools-unmute-all")
        return ["unmute", "Unmuted"];
      else if (value1 === "voice-tools-deafen-all")
        return ["deafen", "Deafened"];
      else if (value1 === "voice-tools-undeafen-all")
        return ["undeafen", "Undeafened"];
      else
        return;
    })();
  }
  function bare(id) {
    return discord_person_id(id);
  }
  function bare_room(room) {
    return rsplit(room, ":").next() ?? room;
  }

  class VoiceChatUtilities {
    host = new Host;
    queue = [];
    label = "";
    done = 0;
    failed = 0;
    last_error = "";
    waiting = !1;
    moving = void 0;
    sent = 0;
    $me() {
      let value2 = Request.new_("account.me", {}).$call();
      if (has(value2, "ok")) {
        let v = value2.ok;
        return map(as_str(v?.id), (s) => bare(s)) ?? "";
      } else
        return "";
    }
    $people(room) {
      try {
        let value3 = Request.new_("rooms.get", { room }).$call();
        if (!has(value3, "ok"))
          return;
        let v = value3.ok, server = requireValue(as_str(v?.server)), me = this.$me(), people = collect(iter(requireValue(as_array(v?.voice))).filter_map((p) => {
          try {
            let id = bare(requireValue(as_str(p?.id)));
            return [clone(id), equal(id, me) || equal(as_bool(p?.own), !0)];
          } catch (error) {
            return propagate(error);
          }
        }));
        return [server, people];
      } catch (error) {
        return propagate(error);
      }
    }
    $begin(room, action, label, to) {
      let value4 = this.$people(room);
      if (value4 == null) {
        toast_icon("Couldn't read who is in that channel", "close");
        return;
      }
      let server = value4[0], people = value4[1], with_me = this.host.boolean("include_self") || equal(action, "move");
      for (let item5 of items(people)) {
        let id = item5[0];
        if (item5[1] && !with_me)
          continue;
        push_back(this.queue, [clone(server), id, action, map(to, to_owned)]);
      }
      if (is_empty(this.queue)) {
        toast_icon("There is nobody to do that to", "close");
        return;
      }
      this.label = label, this.done = 0, this.failed = 0, this.sent = 0, this.last_error = clear(this.last_error), this.$step();
    }
    $step() {
      let batch = integer(Math.max(Math.round(this.host.number("wait_after")), 1)), n = 0;
      while (n < batch) {
        let value6 = pop_front(this.queue);
        if (value6 == null)
          break;
        let server = value6[0], person = value6[1], action = value6[2], to = value6[3], m7;
        {
          let value8 = action;
          if (value8 === "move")
            m7 = move_to(server, person, to ?? "");
          else if (value8 === "disconnect")
            m7 = disconnect(server, person);
          else if (value8 === "mute")
            m7 = mute(server, person, !0);
          else if (value8 === "unmute")
            m7 = mute(server, person, !1);
          else if (value8 === "deafen")
            m7 = deafen(server, person, !0);
          else
            m7 = deafen(server, person, !1);
        }
        this.sent += 1;
        {
          let answer = m7.$request().$ask(this.host, "mod");
          if (answer != null)
            this.$settle(answer);
        }
        n += 1;
      }
      if (is_empty(this.queue))
        this.waiting = !1, this.$finish_soon();
      else {
        this.waiting = !0;
        let ms = integer(Math.max(Math.round(this.host.number("wait_seconds") * 1000), 500));
        timers_after(ms, "next");
      }
    }
    $settle(answer) {
      {
        let value10 = refusal(answer);
        if (value10 == null)
          this.done += 1;
        else if (value10 != null) {
          let why = value10;
          this.failed += 1, this.last_error = why;
        }
      }
      this.$finish_soon();
    }
    $finish_soon() {
      if (is_empty(this.queue) && !this.waiting && this.done + this.failed >= this.sent && this.sent > 0) {
        let word = this.label, text11;
        if (equal(this.failed, 0))
          text11 = `${word} ${this.done} ${(() => {
            if (equal(this.done, 1))
              return "person";
            else
              return "people";
          })()}`;
        else
          text11 = `${word} ${this.done}, Discord refused ${this.failed}: ${clip(this.last_error, 80)}`;
        if (this.sent = 0, this.host.boolean("report"))
          toast_icon(text11, (() => {
            if (equal(this.failed, 0))
              return "check";
            else
              return "close";
          })());
      }
    }
    $mention(room) {
      let value12 = this.$people(room);
      if (value12 == null)
        return;
      let people = value12[1], text = "";
      for (let item13 of items(people)) {
        let id = item13[0];
        if (!item13[1])
          text += `<@${id}> `;
      }
      if (is_empty(text)) {
        toast_icon("There is nobody to mention", "close");
        return;
      }
      let open14;
      {
        let value15 = Request.new_("rooms.selected", {}).$call();
        if (has(value15, "ok")) {
          let v = value15.ok;
          open14 = map(as_str(v?.id), to_owned);
        } else
          open14 = void 0;
      }
      {
        let open17 = open14;
        if (open17 != null)
          Request.new_("composer.insert", { room: open17, text }).$post();
      }
    }
    $move_dialog(room) {
      try {
        let value18 = this.$people(room);
        if (value18 == null)
          return;
        let server = value18[0], value19 = Request.new_("rooms.list", {}).$call();
        if (!(has(value19, "ok") && Array.isArray(value19.ok)))
          return;
        let rooms = value19.ok, choices = collect(filter(iter(rooms), (r) => equal(as_str(r?.server), as_str(server)) && !equal(as_str(r?.id), room) && is_array(r?.voice)).filter_map((r) => {
          try {
            return [requireValue(as_str(r?.name)), requireValue(as_str(r?.id))];
          } catch (error) {
            return propagate(error);
          }
        }));
        if (is_empty(choices)) {
          toast_icon("No other voice channel with people in it is listed", "close");
          return;
        }
        let names = collect(map(iter(choices), (arg20) => {
          let n = arg20[0];
          return as_str(n);
        }));
        dialog(tree([
          row([title("Move all")]),
          row([muted("Everyone in this channel, you too, is moved to the channel you pick.")]),
          row([dropdown("target", "Move to", names, names[0])]),
          dialog_buttons(["move_cancel", "Cancel"], ["move_go", "Move all"], "primary")
        ]));
        let first = clone(choices[0][1]);
        this.moving = [room, first, choices];
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      for (let item21 of items(this.host.absorb(ctx).replies)) {
        let answer = item21[1];
        this.$settle(answer);
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "next"))
        if (this.waiting = !1, is_empty(this.queue))
          this.$finish_soon();
        else
          this.$step();
      return;
    }
    $input(_ctx, input) {
      let value22 = input;
      if (value22?.kind === "menu") {
        let { action, target } = value22;
        if (equal(action, "voice-tools-mention-all"))
          this.$mention(target);
        else if (equal(action, "voice-tools-move-all"))
          this.$move_dialog(target);
        else {
          let value23, what, label;
          if ((value23 = action_of(action), value23 != null) && (what = value23[0], !0) && (label = value23[1], !0))
            this.$begin(target, what, label, void 0);
        }
      } else if (value22?.kind === "widget" && (() => {
        let { slot, id, value } = value22;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value22;
        {
          let value24 = as_str(id);
          if (value24 === "target") {
            let value25, to, choices, value26, room;
            if ((value25 = this.moving, value25 != null) && (to = value25[1], !0) && (choices = value25[2], !0) && (value26 = find(iter(choices), (arg27) => {
              let n = arg27[0];
              return equal(n, value);
            }), value26 != null) && (room = value26[1], !0))
              to = clone(room);
          } else if (value24 === "move_go") {
            clear_slot("dialog");
            {
              let value28, room, to;
              if ((value28 = take(this.moving, (v) => this.moving = void 0), value28 != null) && (room = value28[0], !0) && (to = value28[1], !0))
                this.$begin(room, "move", "Moved", bare_room(to));
            }
          } else if (value24 === "move_cancel")
            clear_slot("dialog"), this.moving = void 0;
        }
      }
    }
  }
  var plugin = new VoiceChatUtilities;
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
