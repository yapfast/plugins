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

  // packages/game-activity-toggle/main.js
  var exports_main = {};
  __export(exports_main, {
    PLAY_BUILTIN: () => PLAY_BUILTIN,
    SLOTS: () => SLOTS,
    Toggle: () => Toggle,
    icon: () => icon,
    loudness: () => loudness,
    slot_for: () => slot_for,
    tip: () => tip
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/game-activity-toggle/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.game-activity-toggle",
    name: "Game Activity Toggle",
    version: "1.2.1",
    description: "A button to show or hide the game you're playing, over your account, in the voice panel or in a call's controls, as well as a row in your own menu and a key binding. It remembers its own state because Yapfast can't tell a plugin whether your game is shown. The original's Spotify switch isn't here. Heads up: the enable and disable sounds are Discord's own sound files, which Yapfast can't play for a plugin yet, so they stay silent until it can. A port of Vencord and Equicord's GameActivityToggle and BetterDiscord's GameActivityToggle.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/game-activity-toggle",
    source: "https://github.com/yapfast/plugins/tree/main/packages/game-activity-toggle",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "presence.write",
        "audio.play",
        "keybinds",
        "storage"
      ]
    },
    keybinds: [
      {
        action: "toggle",
        label: "Show or hide your game activity"
      },
      {
        action: "enable",
        label: "Show your game activity"
      },
      {
        action: "disable",
        label: "Hide your game activity"
      }
    ],
    menus: [
      {
        target: "user",
        label: "Toggle Game Activity",
        icon: "gamepad",
        action: "toggle",
        when: {
          own: !0,
          setting: {
            setting: "show_item",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "show_button",
        type: "bool",
        label: "Show Quick Toggle Button",
        description: "A button that shows or hides the game you're playing, lit in red while it is hidden.",
        default: !0
      },
      {
        key: "place",
        type: "select",
        label: "Where the button goes",
        description: "Over your account is always there, as the original's is next to the mute and deafen buttons; the other two show only in a call.",
        default: "account",
        options: [
          {
            value: "account",
            label: "Over your account"
          },
          {
            value: "voice",
            label: "In the voice panel"
          },
          {
            value: "call",
            label: "In a call's controls"
          }
        ],
        when: {
          show: {
            setting: "show_button",
            is: !0
          }
        }
      },
      {
        key: "icon",
        type: "select",
        label: "Icon",
        description: "Yapfast has no crossed-out gamepad, so the eye icon is the one that changes shape when your game is hidden; a gamepad stays a gamepad and only its colour changes.",
        default: "gamepad",
        options: [
          {
            value: "gamepad",
            label: "Gamepad"
          },
          {
            value: "eye",
            label: "Eye (crossed out when hidden)"
          }
        ],
        when: {
          show: {
            setting: "show_button",
            is: !0
          }
        }
      },
      {
        key: "glow",
        type: "bool",
        label: "Red glow while hidden",
        description: "The original lights its button red while your game activity is off. A call's controls light their own colour, so this is for the other two places.",
        default: !0,
        when: {
          show: [
            {
              setting: "show_button",
              is: !0
            },
            {
              setting: "place",
              not: "call"
            }
          ]
        }
      },
      {
        key: "show_item",
        type: "bool",
        label: "Show Quick Toggle Item",
        description: "A Toggle Game Activity row in your own menu (right-click yourself).",
        default: !1
      },
      {
        key: "notice",
        type: "bool",
        label: "Say it in a notice",
        description: "A notice on each change. The button already shows it, so this is for the key bindings and the menu row.",
        default: !1
      },
      {
        key: "play_enable",
        type: "bool",
        label: "Play Enable Sound",
        default: !0
      },
      {
        key: "enable_sound",
        type: "select",
        label: "Enable Sound",
        default: "stream_started",
        options: [
          {
            value: "deafen",
            label: "Deafen"
          },
          {
            value: "disconnect",
            label: "Disconnect"
          },
          {
            value: "mention1",
            label: "Mention1"
          },
          {
            value: "mention2",
            label: "Mention2"
          },
          {
            value: "mention3",
            label: "Mention3"
          },
          {
            value: "message1",
            label: "Message1"
          },
          {
            value: "message2",
            label: "Message2"
          },
          {
            value: "message3",
            label: "Message3"
          },
          {
            value: "mute",
            label: "Mute"
          },
          {
            value: "stream_ended",
            label: "Stream Ended"
          },
          {
            value: "stream_started",
            label: "Stream Started"
          },
          {
            value: "stream_user_joined",
            label: "Stream User Joined"
          },
          {
            value: "stream_user_left",
            label: "Stream User Left"
          },
          {
            value: "undeafen",
            label: "Undeafen"
          },
          {
            value: "unmute",
            label: "Unmute"
          },
          {
            value: "user_join",
            label: "User Join"
          },
          {
            value: "user_leave",
            label: "User Leave"
          }
        ],
        when: {
          show: {
            setting: "play_enable",
            is: !0
          }
        },
        description: "Discord's own sound played when your game activity is shown, as Yapfast plays it."
      },
      {
        key: "play_disable",
        type: "bool",
        label: "Play Disable Sound",
        default: !0
      },
      {
        key: "disable_sound",
        type: "select",
        label: "Disable Sound",
        default: "stream_ended",
        options: [
          {
            value: "deafen",
            label: "Deafen"
          },
          {
            value: "disconnect",
            label: "Disconnect"
          },
          {
            value: "mention1",
            label: "Mention1"
          },
          {
            value: "mention2",
            label: "Mention2"
          },
          {
            value: "mention3",
            label: "Mention3"
          },
          {
            value: "message1",
            label: "Message1"
          },
          {
            value: "message2",
            label: "Message2"
          },
          {
            value: "message3",
            label: "Message3"
          },
          {
            value: "mute",
            label: "Mute"
          },
          {
            value: "stream_ended",
            label: "Stream Ended"
          },
          {
            value: "stream_started",
            label: "Stream Started"
          },
          {
            value: "stream_user_joined",
            label: "Stream User Joined"
          },
          {
            value: "stream_user_left",
            label: "Stream User Left"
          },
          {
            value: "undeafen",
            label: "Undeafen"
          },
          {
            value: "unmute",
            label: "Unmute"
          },
          {
            value: "user_join",
            label: "User Join"
          },
          {
            value: "user_leave",
            label: "User Leave"
          }
        ],
        when: {
          show: {
            setting: "play_disable",
            is: !0
          }
        },
        description: "Discord's own sound played when your game activity is hidden, as Yapfast plays it."
      },
      {
        key: "volume",
        type: "slider",
        label: "Sound volume",
        default: 40,
        min: 0,
        max: 100,
        step: 5,
        description: "The original plays them at 0.4 (40)."
      },
      {
        key: "restore",
        type: "bool",
        label: "Put it back as I left it",
        description: "Sends the last state you chose again as Yapfast starts, as the original does (for up to three days there). Yapfast can't read whether your game is shown, so this keeps Discord and the button the same.",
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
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
  var call_send = call;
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/game-activity-toggle/main.js
  var PLAY_BUILTIN = "audio.play_builtin";
  function tip(shown) {
    if (shown)
      return "Disable Game Activity";
    else
      return "Enable Game Activity";
  }
  function icon(style, shown) {
    let value1 = [style, shown];
    if (value1[0] === "eye" && value1[1] === !0)
      return "eye";
    else if (value1[0] === "eye" && value1[1] === !1)
      return "eye-off";
    else
      return "gamepad";
  }
  function loudness(volume) {
    return integer(Math.round(Math.sqrt(clamp(volume, 0, 100) / 100) * 100));
  }
  function slot_for(place) {
    let value2 = place;
    if (value2 === "voice")
      return "voice.panel";
    else if (value2 === "call")
      return "call.actions";
    else
      return "account.panel";
  }
  var SLOTS = ["account.panel", "voice.panel", "call.actions"];

  class Toggle {
    host = new Host;
    shown = !1;
    before = void 0;
    said = !1;
    $draw() {
      let place = this.host.string("place"), wanted3;
      if (this.host.boolean("show_button"))
        wanted3 = slot_for(place);
      else
        wanted3 = void 0;
      for (let item4 of items(SLOTS)) {
        let slot = item4;
        if (!equal(slot, wanted3))
          clear_slot(slot);
      }
      {
        let slot = wanted3;
        if (slot != null) {
          let button = icon_button("toggle", icon(this.host.string("icon"), this.shown), tip(this.shown));
          if (!this.shown) {
            if (button.selected = !0, this.host.boolean("glow") && !equal(slot, "call.actions"))
              button.tone = "danger";
          }
          if (equal(slot, "account.panel"))
            button = at_end(button);
          set_slot(slot, tree([row([button])]));
        }
      }
    }
    $sound(shown) {
      let value6 = (() => {
        if (shown)
          return ["play_enable", "enable_sound"];
        else
          return ["play_disable", "disable_sound"];
      })(), play = value6[0], pick = value6[1], volume = clamp(this.host.integer("volume"), 0, 100);
      if (!this.host.boolean(play) || equal(volume, 0))
        return;
      let answer = Request.new_(PLAY_BUILTIN, {
        sound: this.host.string(pick),
        volume: loudness(volume)
      }).$call();
      {
        let value7, why;
        if ((value7 = refusal(answer), value7 != null) && (why = value7, !0) && !this.said)
          this.said = !0, toast(`Couldn't play Discord's sound: ${why}`);
      }
    }
    $set(shown) {
      if (this.before = this.shown, this.shown = shown, this.host.put("shown", shown), this.$sound(shown), this.host.boolean("notice"))
        toast_icon((() => {
          if (shown)
            return "Game activity shown";
          else
            return "Game activity hidden";
        })(), (() => {
          if (shown)
            return "eye";
          else
            return "eye-off";
        })());
      this.$draw();
      {
        let answer = this.host.ask("discord.set_activity", { enabled: shown }, "set");
        if (answer != null)
          this.$reply("set", answer);
      }
    }
    $reply(tag, answer) {
      if (!equal(tag, "set"))
        return;
      {
        let value9 = answer;
        if (has(value9, "ok"))
          this.before = void 0;
        else if (has(value9, "denied") || has(value9, "error")) {
          let reason = value9.error?.message ?? value9.denied?.reason;
          {
            let value10, before;
            if ((value10 = take(this.before, (v) => this.before = void 0), value10 != null) && (before = value10, !0))
              this.shown = before, this.host.put("shown", before), this.$draw();
          }
          toast(`Couldn't change your game activity: ${reason}`);
        }
      }
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Button", [form(["show_button", "place", "icon", "glow", "show_item"])]);
      rows = extended(rows, group("Feedback", [
        form(["notice", "play_enable", "enable_sound", "play_disable", "disable_sound", "volume"])
      ])), rows = extended(rows, group("When Yapfast starts", [form(["restore"])]));
      let line11;
      if (this.shown)
        line11 = "Your game activity is shown, as far as this plugin knows.";
      else
        line11 = "Your game activity is hidden, as far as this plugin knows.";
      rows = extended(rows, group("State", [
        row([muted(line11)]),
        row([
          muted("Yapfast can't tell a plugin whether it is shown, so if you changed it somewhere else, set it here again.")
        ]),
        row([button("page.show", "Show my game"), button("page.hide", "Hide my game")])
      ])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      let kept = this.host.get("shown");
      if (this.shown = kept ?? !0, equal(kept, !1) && this.host.boolean("restore"))
        this.host.ask("discord.set_activity", { enabled: !1 }, "restore");
      this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item12 of items(answers.replies)) {
        let tag = item12[0], answer = item12[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$draw();
    }
    $input(_ctx, input) {
      let value13 = input;
      if (value13?.kind === "widget" && (() => {
        let id = value13.id;
        return equal(id, "toggle");
      })()) {
        let id = value13.id;
        this.$set(!this.shown);
      } else if (value13?.kind === "widget" && (() => {
        let { slot, id } = value13;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value13;
        {
          let value14 = as_str(id);
          if (value14 === "#opened")
            this.$draw_page();
          else if (value14 === "page.show")
            this.$set(!0), this.$draw_page();
          else if (value14 === "page.hide")
            this.$set(!1), this.$draw_page();
        }
      } else if (value13?.kind === "menu" && (() => {
        let action = value13.action;
        return equal(action, "toggle");
      })()) {
        let action = value13.action;
        this.$set(!this.shown);
      } else if (value13?.kind === "keybind") {
        let action = value13.action;
        {
          let value15 = as_str(action);
          if (value15 === "toggle")
            this.$set(!this.shown);
          else if (value15 === "enable")
            this.$set(!0);
          else if (value15 === "disable")
            this.$set(!1);
        }
      }
    }
  }
  var plugin = new Toggle;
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
    }
  });
})();
