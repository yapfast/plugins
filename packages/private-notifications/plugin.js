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

  // packages/private-notifications/main.js
  var exports_main = {};
  __export(exports_main, {
    AFTER: () => AFTER,
    BEFORE: () => BEFORE,
    LEVELS: () => LEVELS,
    Level: () => Level,
    Private: () => Private,
    Rules: () => Rules,
    WORDS: () => WORDS,
    Words: () => Words,
    decide: () => decide,
    default_words: () => default_words,
    drops_avatar: () => drops_avatar,
    fill: () => fill,
    place_of: () => place_of,
    rewritten: () => rewritten,
    server_of: () => server_of
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/private-notifications/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.private-notifications",
    name: "Private Notifications",
    version: "1.1.1",
    description: "Hides what your notifications say, so a message never shows on a screen someone else can see. Five levels: show everything, hide the message text, hide the text and who sent it, hide even the server and channel, or don't show it at all. Its own level for chosen servers, channels and DMs, and an option to work only while you share your screen.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/private-notifications",
    source: "https://github.com/yapfast/plugins/tree/main/packages/private-notifications",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:voice_state"] },
    permissions: { capabilities: ["notifications.intercept", "voice.read", "servers.read", "keybinds", "storage"] },
    keybinds: [
      { action: "toggle", label: "Turn private notifications on or off" }
    ],
    commands: [
      {
        name: "private-notifications",
        description: "Turn private notifications on or off, or set what they hide (default is toggle)",
        options: [
          { name: "value", type: "bool", description: "Whether notifications are private" },
          { name: "level", type: "choice", choices: ["show", "text", "sender", "place", "none"], description: "What they hide: nothing, the text, the text and sender, everything, or don't show" }
        ]
      }
    ],
    menus: [
      { target: "server", icon: "bell-off", label: "Private notifications: next level for this server", action: "server", when: { setting: { setting: "menus", is: !0 } } },
      { target: "channel", icon: "bell-off", label: "Private notifications: next level here", action: "room", when: { setting: { setting: "menus", is: !0 } } },
      { target: "thread", icon: "bell-off", label: "Private notifications: next level here", action: "room", when: { setting: { setting: "menus", is: !0 } } },
      { target: "group_dm", icon: "bell-off", label: "Private notifications: next level here", action: "room", when: { setting: { setting: "menus", is: !0 } } },
      { target: "composer", icon: "bell-off", label: "Turn private notifications on or off", action: "toggle", when: { setting: { setting: "menus", is: !0 } } }
    ],
    settings: [
      { key: "enabled", type: "bool", label: "Private notifications", description: "The master switch. Off, notifications say what Yapfast would say, whatever else is set here.", default: !0 },
      {
        key: "level",
        type: "select",
        label: "What a notification hides",
        default: "text",
        description: "The level for every server, channel and DM with no level of its own below. Hide the text keeps who and where; Hide text and sender keeps only where; Hide everything keeps nothing; Don't show it holds the notification back.",
        options: [
          { value: "show", label: "Show everything" },
          { value: "text", label: "Hide the text" },
          { value: "sender", label: "Hide text and sender" },
          { value: "place", label: "Hide everything" },
          { value: "none", label: "Don't show it" }
        ]
      },
      {
        key: "when",
        type: "select",
        label: "When it hides",
        default: "always",
        options: [
          { value: "always", label: "Always" },
          { value: "sharing", label: "Only while sharing" }
        ]
      },
      {
        key: "sharing_level",
        type: "select",
        label: "While I'm sharing my screen",
        default: "same",
        description: "A level for places that have none of their own, while you share. The stricter of this and the level above is used.",
        options: [
          { value: "same", label: "Same as above" },
          { value: "text", label: "Hide the text" },
          { value: "sender", label: "Hide text and sender" },
          { value: "place", label: "Hide everything" },
          { value: "none", label: "Don't show it" }
        ]
      },
      { key: "hide_avatar", type: "bool", label: "Leave the sender's picture out", description: "At Hide text and sender and above: the picture would give the sender away. Yapfast's notifications and other plugins' toasts alike.", default: !0 },
      { key: "other_plugins", type: "bool", label: "Other plugins' toasts and notifications too", description: "A toast or notification another plugin posts (Toast Notifications, a reminder) is hidden the same way, by the room it is about or the level for everything.", default: !0 },
      { key: "also_camera", type: "bool", label: "Count my camera as sharing", description: "Also treat a call with your camera on as sharing.", default: !1 },
      { key: "title_text", type: "string", label: "Title when the text is hidden", description: "{title} is Yapfast's own title, {sender} the name and {place} the channel and server.", default: "{title}", max_length: 200 },
      { key: "body_text", type: "string", label: "Words instead of the message", description: "Empty shows a blank line.", default: "New message from {sender}", max_length: 400 },
      { key: "title_sender", type: "string", label: "Title when the sender is hidden too", default: "New message in {place}", max_length: 200 },
      { key: "body_sender", type: "string", label: "Words instead of the message and sender", default: "Open Yapfast to read it", max_length: 400 },
      { key: "title_place", type: "string", label: "Title when everything is hidden", default: "New message", max_length: 200 },
      { key: "body_place", type: "string", label: "Words instead of everything", default: "Open Yapfast to read it", max_length: 400 },
      { key: "show_button", type: "bool", label: "Show the button beside the composer", description: "A shield: red while notifications are not private. One click turns private notifications on or off.", default: !0 },
      { key: "menus", type: "bool", label: "Rows in the menus", description: "Right-click a server, channel or DM to give it the next level, or the composer to turn the plugin on or off.", default: !0 },
      { key: "toast", type: "bool", label: "Say what was hidden", description: "A line each time a notification or another plugin's toast was changed or held back, naming who it was from.", default: !1 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0];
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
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
  var room_parts = discord_room_parts;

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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function divider() {
    return { kind: "divider" };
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

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
  class Named {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    id = "";
    name = "";
    icon = "";
  }

  class Scope {
    allow = !1;
    servers = [];
    channels = [];
    $covers(room) {
      let server = filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me")), listed = iter(this.channels).any((channel) => equal(channel.id, room)) || is_some_and(server, (server2) => iter(this.servers).any((listed) => equal(listed.id, server2)));
      if (this.allow)
        return listed;
      else
        return !listed;
    }
    $list_mut(list) {
      let value3 = list;
      if (value3 === "servers")
        return this.servers;
      else if (value3 === "channels")
        return this.channels;
      else
        return;
    }
    $list(list) {
      if (list === "servers")
        return this.servers;
      else
        return this.channels;
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Where it works",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker {
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = Object.create(null);
    rooms = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    scope = new Scope;
    loaded = !1;
    redraw = !1;
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    static default_() {
      return Picker.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker, {
        server_names: Object.create(null),
        server_icons: Object.create(null),
        candidates: Object.create(null),
        rooms: [],
        choosing: Object.create(null),
        finding: Object.create(null),
        scope: new Scope,
        loaded: !1,
        redraw: !1,
        name,
        labels: Labels.default_(),
        fixed: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.scope.allow = allow, this;
    }
    $name() {
      return this.name;
    }
    $servers_tag() {
      return `${this.name}.servers`;
    }
    $answered(tag, answer) {
      return equal(tag, this.$servers_tag()) && this.$servers_answered(answer);
    }
    $load(host) {
      if (!this.loaded) {
        this.loaded = !0, this.scope = Object.assign(new Scope, host.get(this.name));
        {
          let allow = this.fixed;
          if (allow != null)
            this.scope.allow = allow;
        }
      }
    }
    $refresh(host) {
      this.rooms = (() => {
        let value6 = host.ask("rooms.list", { limit: 400 }, `${this.name}.rooms`);
        if (value6 != null && has(value6, "ok") && Array.isArray(value6.ok))
          return value6.ok;
        else
          return [];
      })();
      {
        let answer = host.ask("servers.list", {}, this.$servers_tag());
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $build() {
      let rooms = this.rooms, servers = [], channels = [], dms = [];
      for (let item8 of items(rooms)) {
        let room = item8, id = as_str(room?.id) ?? "", name = as_str(room?.name) ?? "";
        if (is_empty(id))
          continue;
        if (equal(room?.dm, !0))
          dms = append(dms, Object.assign(new Named, { id, name, icon: "" }));
        else {
          let value9, server;
          if ((value9 = as_str(room?.server), value9 != null) && (server = value9, !0)) {
            if (!iter(servers).any((known) => equal(known.id, server)))
              servers = append(servers, Object.assign(new Named, { id: server }));
            let server_name = clone(get(this.server_names, server)) ?? "", label10;
            if (is_empty(server_name))
              label10 = `#${name}`;
            else
              label10 = `#${name} · ${server_name}`;
            let icon = clone(get(this.server_icons, server)) ?? "";
            channels = append(channels, Object.assign(new Named, { id, name: label10, icon }));
          }
        }
      }
      let named = collect(map(iter(this.server_names), (arg11) => {
        let id = arg11[0], name = arg11[1];
        return Object.assign(new Named, {
          id: clone(id),
          name: clone(name),
          icon: clone(get(this.server_icons, id)) ?? ""
        });
      }));
      sort_by(named, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (let item12 of items(servers)) {
        let server = item12;
        if (!iter(named).any((known) => equal(known.id, server.id))) {
          let first = and_then(find(iter(rooms), (room) => equal(room?.server, as_str(server.id))), (room) => as_str(room?.name)) ?? "";
          named = append(named, Object.assign(server, { name: `Server with #${first}` }));
        }
      }
      channels = extended(channels, dms), this.candidates = std_collections_HashMap_from([
        ["servers", named],
        ["channels", channels]
      ]);
    }
    $servers_answered(answer) {
      let value13 = answer;
      if (!(has(value13, "ok") && Array.isArray(value13.ok)))
        return !1;
      let servers = value13.ok;
      for (let item14 of items(servers)) {
        let server = item14;
        {
          let value15, id, name;
          if ((value15 = [as_str(server?.id), as_str(server?.name)], value15[0] != null && value15[1] != null) && (id = value15[0], !0) && (name = value15[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value16, icon;
              if ((value16 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value16 != null) && (icon = value16, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $candidate(list, id) {
      try {
        return clone(find(iter(requireValue(get(this.candidates, list))), (candidate) => equal(candidate.id, id)));
      } catch (error) {
        return propagate(error);
      }
    }
    $offered(list) {
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let scope = this.scope, labels = this.labels, name = this.name, mode17;
      if (scope.allow)
        mode17 = labels.only;
      else
        mode17 = labels.except;
      let rows = [];
      if (this.fixed == null)
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode17))
        ]));
      for (let item18 of items([
        ["servers", as_str(labels.servers), "a server"],
        ["channels", as_str(labels.channels), "a channel or DM"]
      ])) {
        let list = item18[0], title = item18[1], singular = item18[2], entries = scope.$list(list);
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let count19;
        if (is_empty(entries))
          count19 = title;
        else
          count19 = `${title} · ${len(entries)}`;
        if (rows = append(rows, row([caption(count19)])), is_empty(entries))
          rows = append(rows, row([
            muted((() => {
              if (scope.allow)
                return labels.empty_only;
              else
                return labels.empty_except;
            })())
          ]));
        else
          for (let item20 of items(iter(entries).enumerate())) {
            let index = item20[0], entry = item20[1];
            rows = append(rows, row([
              list_row(entry.icon, entry.name, "", equal(list, "servers"), [
                ghost(`${name}.remove.${list}.${index}`, "Remove")
              ])
            ]));
          }
        let value21 = this.$offered(list), free = value21[0], more = value21[1], finding = clone(get(this.finding, list)) ?? "";
        if (is_some_and(get(this.candidates, list), (all) => len(all) > 12))
          rows = append(rows, row([input(`${name}.find.${list}`, `Search for ${singular}`, finding)]));
        if (is_empty(free))
          rows = append(rows, row([
            muted((() => {
              if (is_empty(finding))
                return "Nothing more to add.";
              else
                return "Nothing matches the search.";
            })())
          ]));
        else {
          let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name)), label = `Add ${singular}`;
          if (rows = append(rows, row([
            setting_with(label, "", [
              picker_with_icons(`${name}.pick.${list}`, "", options, chosen),
              small(secondary(`${name}.add.${list}`, "Add"))
            ])
          ])), more > 0)
            rows = append(rows, row([muted(`${more} more: search to find them.`)]));
        }
      }
      return rows;
    }
    $input(host, id, value) {
      let value22 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value22 == null)
        return !1;
      let rest = value22;
      {
        let value23 = rest;
        if ((value23 === "mode" || value23 === "mode.block" || value23 === "mode.allow") && (() => this.fixed != null)())
          return !1;
        else if (value23 === "mode")
          this.scope.allow = equal(value, this.labels.only);
        else if (value23 === "mode.block")
          this.scope.allow = !1;
        else if (value23 === "mode.allow")
          this.scope.allow = !0;
        else {
          {
            let list = strip_prefix(rest, "pick.");
            if (list != null)
              return insert(this.choosing, list, value), !1;
          }
          {
            let list = strip_prefix(rest, "find.");
            if (list != null)
              return insert(this.finding, list, value), this.redraw = !0, !1;
          }
          {
            let list = strip_prefix(rest, "add.");
            if (list != null) {
              let chosen = clone(get(this.choosing, list)), free = this.$offered(list)[0], value28 = map(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free), (c) => clone(c));
              if (value28 == null)
                return !1;
              let pick29 = value28;
              {
                let items = this.scope.$list_mut(list);
                if (items != null)
                  items = append(items, pick29);
              }
            } else {
              let rest32 = strip_prefix(rest, "remove.");
              if (rest32 != null) {
                let value33 = split_once(rest32, ".");
                if (value33 == null)
                  return !1;
                let list = value33[0], index = value33[1], value34 = parse(index);
                if (failed(value34))
                  return !1;
                let index35 = value34;
                {
                  let value36 = this.scope.$list_mut(list);
                  if (value36 != null && (() => index35 < len(value36))())
                    remove(value36, index35);
                  else
                    return !1;
                }
              } else
                return !1;
            }
          }
        }
      }
      return host.put(this.name, this.scope), !0;
    }
  }

  // packages/private-notifications/main.js
  var BEFORE = [
    [
      "Private notifications",
      ["enabled", "level", "when", "sharing_level", "also_camera", "hide_avatar", "other_plugins"]
    ]
  ], WORDS = [
    [
      "What they say instead",
      ["title_text", "body_text", "title_sender", "body_sender", "title_place", "body_place"]
    ]
  ], AFTER = [["The button, the menus and the toast", ["show_button", "menus", "toast"]]], LEVELS = ["Show", "Text", "Sender", "Place", "None"];
  function server_of(room) {
    return filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me"));
  }
  function place_of(title, sender) {
    if (is_empty(sender))
      return "";
    return (and_then(strip_prefix(title, sender), (rest) => strip_prefix(rest, " in ")) ?? "").trim();
  }
  function fill(template, title, sender, place) {
    let out = "", rest = template;
    {
      let value2, at;
      while ((value2 = find(rest, "{"), value2 != null) && (at = value2, !0)) {
        out += rest.slice(0, at);
        let tail = rest.slice(at, void 0), value3 = (() => {
          if (starts_with(tail, "{title}"))
            return [title, 7];
          else if (starts_with(tail, "{sender}"))
            return [sender, 8];
          else if (starts_with(tail, "{place}"))
            return [place, 7];
          else
            return [void 0, 1];
        })(), value = value3[0], len = value3[1];
        {
          let value4 = value;
          if (value4 != null) {
            let value5 = value4;
            if (is_empty(value5) && starts_with(tail, "{place}"))
              for (let item6 of items([" in ", " from ", " at ", " of "])) {
                let joiner = item6;
                if (ends_with(out, joiner)) {
                  out = out.slice(0, -joiner.length);
                  break;
                }
              }
            out += value5;
          } else if (value4 == null)
            out = append(out, "{");
        }
        rest = rest.slice(at + len, void 0);
      }
    }
    return out += rest, out.trim();
  }
  function rewritten(level, words, title, sender, place) {
    if ((() => {
      let value7 = level;
      if (value7 === "Show" || value7 === "None")
        return !0;
      else
        return !1;
    })())
      return;
    return [fill(words.title, title, sender, place), fill(words.body, title, sender, place)];
  }
  function drops_avatar(level, hide_avatar) {
    return hide_avatar && LEVELS.indexOf(level) >= 2;
  }
  function default_words(level) {
    let value8 = level;
    if (value8 === "Text")
      return Object.assign(new Words, { title: "{title}", body: "New message from {sender}" });
    else if (value8 === "Sender")
      return Object.assign(new Words, { title: "New message in {place}", body: "Open Yapfast to read it" });
    else
      return Object.assign(new Words, { title: "New message", body: "Open Yapfast to read it" });
  }
  function decide(rules, own) {
    if (!rules.enabled || rules.only_sharing && !rules.sharing)
      return;
    let level9;
    {
      let value10 = own;
      if (value10 != null)
        level9 = value10;
      else if (value10 == null) {
        let value11 = filter(rules.sharing_level, (arg12) => rules.sharing);
        if (value11 != null) {
          let shared = value11;
          level9 = Math.max(rules.level, shared);
        } else if (value11 == null)
          level9 = rules.level;
      }
    }
    return !equal(level9, "Show") ? level9 : void 0;
  }

  class Words {
    title = "";
    body = "";
  }

  class Rules {
    enabled = !1;
    level = "Show";
    only_sharing = !1;
    sharing_level = void 0;
    sharing = !1;
  }

  class Private {
    host = new Host;
    lists = [];
    view = 0;
    room = "";
    streaming = !1;
    video = !1;
    said = [];
    $sharing() {
      return this.streaming || this.host.boolean("also_camera") && this.video;
    }
    $rules() {
      return Object.assign(new Rules, {
        enabled: this.host.boolean("enabled"),
        level: Level.parse(this.host.string("level")) ?? "Text",
        only_sharing: equal(this.host.string("when"), "sharing"),
        sharing_level: Level.parse(this.host.string("sharing_level")),
        sharing: this.$sharing()
      });
    }
    $own_level(room) {
      try {
        let server = server_of(room), by_room = find(zip(iter(LEVELS), this.lists), (arg13) => {
          let list = arg13[1];
          return iter(list.scope.channels).any((channel) => equal(channel.id, room));
        });
        {
          let value14, level;
          if ((value14 = by_room, value14 != null) && (level = value14[0], !0))
            return level;
        }
        let server15 = requireValue(server);
        return map(find(zip(iter(LEVELS), this.lists), (arg17) => {
          let list = arg17[1];
          return iter(list.scope.servers).any((listed) => equal(listed.id, server15));
        }), (arg16) => arg16[0]);
      } catch (error) {
        return propagate(error);
      }
    }
    $words(level) {
      let value19 = (() => {
        let value18 = level;
        if (value18 === "Text")
          return ["title_text", "body_text"];
        else if (value18 === "Sender")
          return ["title_sender", "body_sender"];
        else
          return ["title_place", "body_place"];
      })(), title = value19[0], body = value19[1];
      return Object.assign(new Words, { title: this.host.string(title), body: this.host.string(body) });
    }
    $answer(n) {
      try {
        let level = requireValue(decide(this.$rules(), this.$own_level(n.room)));
        if (equal(level, "None")) {
          if (this.host.boolean("toast"))
            this.said = append(this.said, `Held back a notification from ${n.author_name}`);
          return Object.assign(clone(n), { show: !1 });
        }
        let place = place_of(n.title, n.author_name), value20 = requireValue(rewritten(level, this.$words(level), n.title, n.author_name, place)), title = value20[0], body = value20[1];
        if (this.host.boolean("toast"))
          this.said = append(this.said, `Hid ${Level.prototype.$what.call(level)} a notification from ${n.author_name}`);
        let avatar = n.avatar && !drops_avatar(level, this.host.boolean("hide_avatar"));
        return Object.assign(clone(n), { title, body, avatar });
      } catch (error) {
        return propagate(error);
      }
    }
    $answer_toast(t) {
      try {
        if (!this.host.boolean("other_plugins"))
          return;
        let own = !is_empty(t.room) ? (() => this.$own_level(t.room))() : void 0, level = requireValue(decide(this.$rules(), own)), poster = rsplit(t.plugin, ".").next() ?? t.plugin;
        if (equal(level, "None")) {
          if (this.host.boolean("toast"))
            this.said = append(this.said, `Held back a toast from ${poster}`);
          return Object.assign(clone(t), { show: !1 });
        }
        let value21 = requireValue(rewritten(level, this.$words(level), t.title, t.title, t.from)), title = value21[0], text = value21[1];
        if (this.host.boolean("toast"))
          this.said = append(this.said, `Hid ${Level.prototype.$what.call(level)} a toast from ${poster}`);
        let changed = Object.assign(clone(t), { text });
        if (LEVELS.indexOf(level) >= 2) {
          if (changed.title = title, drops_avatar(level, this.host.boolean("hide_avatar")))
            changed.avatar = "";
        }
        if (LEVELS.indexOf(level) >= 3)
          changed.from = "";
        return changed;
      } catch (error) {
        return propagate(error);
      }
    }
    $picker(level) {
      let at = iter(LEVELS).position((l) => equal(l, level)) ?? 0;
      return this.lists[at];
    }
    static labels(_level) {
      return Object.assign(Labels.default_(), {
        servers: "Servers",
        channels: "Channels, DMs and people",
        empty_except: "None yet.",
        empty_only: "None yet."
      });
    }
    $new_lists() {
      this.lists = collect(map(iter(LEVELS), (level) => {
        let picker = Picker.named(Level.prototype.$list.call(level)).$labels(Private.labels(level)).$fixed(!0);
        return picker.$load(this.host), picker;
      }));
    }
    $save(level) {
      let picker = this.$picker(level), value22 = [picker.$name(), clone(picker.scope)], name = value22[0], scope = value22[1];
      this.host.put(name, scope);
    }
    $only_here(keep) {
      let value23 = (() => {
        let list = this.$picker(keep);
        return [
          collect(map(iter(list.scope.servers), (n) => clone(n.id))),
          collect(map(iter(list.scope.channels), (n) => clone(n.id)))
        ];
      })(), servers = value23[0], channels = value23[1];
      for (let item24 of items(filter(iter(LEVELS), (level) => !equal(level, keep)))) {
        let level = item24, list = this.$picker(level), before = [len(list.scope.servers), len(list.scope.channels)];
        if (retain(list.scope.servers, (n) => !contains(servers, n.id)), retain(list.scope.channels, (n) => !contains(channels, n.id)), !equal(before, [len(list.scope.servers), len(list.scope.channels)]))
          this.$save(level);
      }
    }
    $named(kind, id, fallback) {
      for (let item25 of items(this.lists)) {
        let list = item25;
        {
          let named = list.$candidate(kind, id);
          if (named != null)
            return named;
        }
      }
      let name27;
      if (equal(kind, "servers"))
        name27 = iter(this.lists).find_map((l) => clone(get(l.server_names, id)));
      else
        name27 = void 0;
      let icon28;
      if (equal(kind, "servers"))
        icon28 = iter(this.lists).find_map((l) => clone(get(l.server_icons, id))) ?? "";
      else
        icon28 = "";
      return { id, name: otherwise(name27, () => fallback), icon: icon28 };
    }
    $cycle(kind, id) {
      let listed = (level, this_) => {
        let list = this_.lists[iter(LEVELS).position((l) => equal(l, level)) ?? 0], entries29;
        if (equal(kind, "servers"))
          entries29 = list.scope.servers;
        else
          entries29 = list.scope.channels;
        return iter(entries29).any((n) => equal(n.id, id));
      }, now = find(iter(LEVELS), (level) => listed(level, this)), next30;
      {
        let value31 = now;
        if (value31 == null)
          next30 = "Show";
        else if (value31 != null) {
          let level = value31;
          next30 = find(iter(LEVELS), (next) => LEVELS.indexOf(next) > LEVELS.indexOf(level));
        }
      }
      let fallback32;
      if (equal(kind, "servers"))
        fallback32 = "this server";
      else
        fallback32 = "this conversation";
      let named = this.$named(kind, id, fallback32), name = clone(named.name);
      {
        let level = now;
        if (level != null) {
          let list = this.$picker(level);
          if (equal(kind, "servers"))
            retain(list.scope.servers, (n) => !equal(n.id, id));
          else
            retain(list.scope.channels, (n) => !equal(n.id, id));
          this.$save(level);
        }
      }
      {
        let value34 = next30;
        if (value34 != null) {
          let level = value34;
          {
            let list = this.$picker(level);
            if (equal(kind, "servers"))
              list.scope.servers = append(list.scope.servers, named);
            else
              list.scope.channels = append(list.scope.channels, named);
            return this.$save(level), `Notifications from ${name} will ${Level.prototype.$says.call(level)}`;
          }
        } else if (value34 == null)
          return `Notifications from ${name} use the level in settings again`;
      }
    }
    $say(words, icon) {
      toast_icon(words, icon);
    }
    $effective() {
      return decide(this.$rules(), void 0);
    }
    $draw() {
      if (!this.host.boolean("show_button")) {
        clear_slot("composer");
        return;
      }
      let rules = this.$rules(), effective = this.$effective(), words35;
      if (!rules.enabled)
        words35 = "Notifications show everything (private notifications are off)";
      else if (rules.only_sharing && !rules.sharing)
        words35 = "Notifications show everything until you share your screen";
      else
        words35 = `Notifications will ${Level.prototype.$says.call(effective ?? "Show")}`;
      let button = icon_button("toggle", "shield", words35);
      if (effective == null)
        button.tone = "danger", button.selected = !0;
      set_slot("composer", tree([row([button])]));
    }
    $page() {
      let rows = [
        row([
          muted("Yapfast asks this plugin before it shows a notification about a message. It changes the words the notification shows; the message itself is never touched, and clicking a notification opens the same conversation.")
        ])
      ];
      rows = extended(rows, sections(BEFORE)), rows = extended(rows, sections(WORDS)), rows = append(rows, row([caption("Preview")]));
      for (let item36 of items(["Text", "Sender", "Place"])) {
        let level = item36, words = this.$words(level);
        {
          let value37, title, body;
          if ((value37 = rewritten(level, words, "Bob in #general (Friends)", "Bob", "#general (Friends)"), value37 != null) && (title = value37[0], !0) && (body = value37[1], !0))
            rows = append(rows, row([list_row("", title, body, !1, [])]));
        }
      }
      rows = append(rows, row([divider()])), rows = append(rows, row([caption("Places with their own level")])), rows = append(rows, row([
        muted(`A server, channel or DM below uses its level whatever the level above says. A channel's own level beats its server's. "When it hides" still applies.`)
      ]));
      let names = collect(map(iter(LEVELS), (level) => Level.prototype.$short.call(level)));
      rows = append(rows, row([
        setting("Show", "Pick the level whose list you want to edit.", segmented("ov.view", names, Level.prototype.$short.call(LEVELS[this.view])))
      ]));
      for (let item38 of items(iter(LEVELS).enumerate())) {
        let at = item38[0], level = item38[1];
        if (!equal(at, this.view)) {
          let list = this.lists[at], value39 = [len(list.scope.servers), len(list.scope.channels)], s = value39[0], c = value39[1];
          if (s + c > 0) {
            let count = (n, one, many) => {
              if (equal(n, 1))
                return `1 ${one}`;
              else
                return `${n} ${many}`;
            };
            rows = append(rows, row([
              muted(`${Level.prototype.$short.call(level)}: ${count(s, "server", "servers")}, ${count(c, "channel or DM", "channels and DMs")}`)
            ]));
          }
        }
      }
      let level = LEVELS[this.view];
      rows = extended(rows, this.lists[this.view].$rows(`Notifications from the places below will ${Level.prototype.$says.call(level)}.`)), rows = append(rows, row([
        setting_with("Start over", "Takes every server, channel and DM off every list.", [
          secondary("reset", "Clear the lists")
        ])
      ])), rows = extended(rows, sections(AFTER)), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      let view = this.view, host = this.host;
      this.lists[view].$refresh(host), this.$page();
    }
    $run(command) {
      let said = [];
      {
        let value40, value;
        if ((value40 = command.options.value, value40 != null) && (value = value40, !0))
          this.host.set("enabled", value), said = append(said, (() => {
            if (value)
              return "Private notifications are on";
            else
              return "Private notifications are off";
          })());
      }
      {
        let value41, level;
        if ((value41 = and_then(command.options.level, Level.parse), value41 != null) && (level = value41, !0))
          this.host.set("level", Level.prototype.$key.call(level)), said = append(said, `Notifications will ${Level.prototype.$says.call(level)}`);
      }
      if (is_empty(said)) {
        let on = !this.host.boolean("enabled");
        this.host.set("enabled", on), said = append(said, (() => {
          if (on)
            return "Private notifications are on";
          else
            return "Private notifications are off";
        })());
      }
      return this.$page(), this.$draw(), { notice: { text: said.join(". ") } };
    }
    $toggle() {
      let on = !this.host.boolean("enabled");
      this.host.set("enabled", on), this.$say((() => {
        if (on)
          return "Private notifications are on";
        else
          return "Private notifications are off";
      })(), "bell-off"), this.$page(), this.$draw();
    }
    $voice(state) {
      this.streaming = as_bool(state?.streaming) ?? !1, this.video = as_bool(state?.video) ?? !1;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$new_lists();
      {
        let value42, state;
        if ((value42 = this.host.ask("voice.state", {}, "voice"), value42 != null && has(value42, "ok")) && (state = value42.ok, !0))
          this.$voice(state);
      }
      this.$refresh_page(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item43 of items(answers.replies)) {
        let tag = item43[0], answer = item43[1];
        if (equal(tag, "voice")) {
          {
            let value44, state;
            if ((value44 = answer, has(value44, "ok")) && (state = value44.ok, !0))
              this.$voice(state), redraw = !0;
          }
          continue;
        }
        for (let item45 of items(this.lists))
          if (item45.$answered(tag, answer))
            redraw = !0;
      }
      if (answers.touched())
        this.$page(), this.$draw();
      else if (redraw)
        this.$page(), this.$draw();
    }
    $event(_ctx, event) {
      {
        let value46 = event;
        if (value46?.kind === "room_selected")
          this.room = event.room ?? "";
        else if (value46?.kind != null && (() => equal(to_string(value46.kind), "voice_state"))()) {
          let envelope = value46;
          {
            let before = this.$sharing(), payload = clone(envelope.payload);
            if (this.$voice(payload), !equal(before, this.$sharing()))
              this.$draw();
          }
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let outcome47;
      {
        let value48 = hook.hook;
        if (value48 === "notification_pre_show")
          outcome47 = map(and_then(hook.subject.notification, (n) => this.$answer(n)), (notification) => ({ changed: { notification } }));
        else if (value48 === "toast_pre_show")
          outcome47 = map(and_then(hook.subject.toast, (t) => this.$answer_toast(t)), (toast) => ({ changed: { toast } }));
        else
          outcome47 = void 0;
      }
      if (!is_empty(this.said))
        timers_after(20, "said");
      return otherwise(outcome47, () => "unchanged");
    }
    $timer(_ctx, tag) {
      if (equal(tag, "said"))
        for (let item49 of items(take(this.said, (next) => this.said = next)))
          toast_icon(item49, "bell-off");
      return;
    }
    $command(_ctx, command) {
      return this.$run(command);
    }
    $input(_ctx, input) {
      let value50 = input;
      if (value50?.kind === "widget") {
        let { slot, id, value } = value50;
        {
          let value51 = as_str(slot);
          if (value51 === "composer" && (() => equal(id, "toggle"))())
            this.$toggle();
          else if (value51 === "settings.page")
            if (equal(id, "#opened"))
              this.$refresh_page();
            else if (equal(id, "ov.view")) {
              let value52, at;
              if ((value52 = iter(LEVELS).position((level) => equal(Level.prototype.$short.call(level), value)), value52 != null) && (at = value52, !0))
                this.view = at, this.$refresh_page();
            } else if (equal(id, "reset")) {
              for (let item53 of items(LEVELS)) {
                let level = item53, list = this.$picker(level);
                list.scope.servers = clear(list.scope.servers), list.scope.channels = clear(list.scope.channels), this.$save(level);
              }
              this.$page();
            } else {
              let level = LEVELS[this.view], value54 = [this.host, this.lists[this.view]], host = value54[0];
              if (value54[1].$input(host, id, value))
                this.$only_here(level), this.$page();
              else if (this.lists[this.view].$take_redraw())
                this.$page();
            }
        }
      } else if (value50?.kind === "menu") {
        let { action, target } = value50;
        {
          let value55 = as_str(action);
          if (value55 === "toggle")
            this.$toggle();
          else if (value55 === "server") {
            let words = this.$cycle("servers", target);
            this.$say(words, "bell-off"), this.$page();
          } else if (value55 === "room") {
            let id56;
            if (is_empty(target))
              id56 = clone(this.room);
            else
              id56 = target;
            let words = this.$cycle("channels", id56);
            this.$say(words, "bell-off"), this.$page();
          }
        }
      } else if (value50?.kind === "keybind" && (() => {
        let action = value50.action;
        return equal(action, "toggle");
      })()) {
        let action = value50.action;
        this.$toggle();
      }
    }
  }

  class Level {
    static parse(text) {
      let value57 = text;
      if (value57 === "show" || value57 === "full")
        return "Show";
      else if (value57 === "text")
        return "Text";
      else if (value57 === "sender")
        return "Sender";
      else if (value57 === "place")
        return "Place";
      else if (value57 === "none")
        return "None";
      else
        return;
    }
    $key() {
      let value58 = this;
      if (value58 === "Show")
        return "show";
      else if (value58 === "Text")
        return "text";
      else if (value58 === "Sender")
        return "sender";
      else if (value58 === "Place")
        return "place";
      else if (value58 === "None")
        return "none";
    }
    $short() {
      let value59 = this;
      if (value59 === "Show")
        return "Show all";
      else if (value59 === "Text")
        return "Hide text";
      else if (value59 === "Sender")
        return "Hide sender";
      else if (value59 === "Place")
        return "Hide all";
      else if (value59 === "None")
        return "Don't show";
    }
    $what() {
      let value60 = this;
      if (value60 === "Text")
        return "the message of";
      else if (value60 === "Sender")
        return "the message and sender of";
      else
        return "everything about";
    }
    $says() {
      let value61 = this;
      if (value61 === "Show")
        return "show everything";
      else if (value61 === "Text")
        return "hide the message text";
      else if (value61 === "Sender")
        return "hide the text and who sent it";
      else if (value61 === "Place")
        return "hide everything, even the server and channel";
      else if (value61 === "None")
        return "not show the notification";
    }
    $list() {
      return `ov_${Level.prototype.$key.call(this)}`;
    }
  }
  var plugin = new Private;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    command(command) {
      return plugin.$command({}, command);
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
