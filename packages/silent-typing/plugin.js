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

  // packages/silent-typing/main.js
  var exports_main = {};
  __export(exports_main, {
    AFTER: () => AFTER,
    BEFORE: () => BEFORE,
    Rules: () => Rules,
    Typing: () => Typing,
    Verdict: () => Verdict,
    decide: () => decide,
    listed: () => listed,
    server_of: () => server_of,
    tooltip: () => tooltip
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/silent-typing/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.silent-typing",
    name: "Silent Typing",
    version: "1.0.1",
    description: `Hides that you are typing: the "is typing..." line never goes out. Everywhere, or only in the servers, channels and DMs you pick (or everywhere except them), with a button beside the composer, menu rows, commands and keybinds to hide or show it on the go, and exceptions for a while after you send a message and for the call you are in. A port of Vencord's and Equicord's SilentTyping and BetterDiscord's InvisibleTyping.`,
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/silent-typing",
    source: "https://github.com/yapfast/plugins/tree/main/packages/silent-typing",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected", "event:voice_state"] },
    permissions: { capabilities: ["typing.intercept", "messages.intercept", "voice.read", "servers.read", "keybinds", "storage"] },
    keybinds: [
      { action: "toggle", label: "Hide or show my typing everywhere" },
      { action: "toggle_channel", label: "Hide or show my typing in this channel" },
      { action: "toggle_server", label: "Hide or show my typing in this server" }
    ],
    commands: [
      { name: "silenttype", description: "Hide or show that you're typing (default is toggle)", options: [{ name: "value", type: "bool", description: "Whether to hide that you're typing" }] },
      { name: "silent-typing", description: "Hide your typing indicator, here or everywhere", options: [
        { name: "toggle", type: "choice", choices: ["global", "channel", "server"], description: "Hide or show it everywhere, in this channel or in this server" },
        { name: "hidden_by_default", type: "bool", description: "Hide it everywhere except the list (on) or only where the list says (off)" },
        { name: "button", type: "bool", description: "Show the button beside the composer" },
        { name: "menu", type: "bool", description: "Show the rows in the composer's menu" }
      ] }
    ],
    menus: [
      { target: "composer", icon: "pencil-off", label: "Hide or show my typing everywhere", action: "global", when: { setting: { setting: "composer_menu", is: !0 } } },
      { target: "composer", icon: "hash", label: "Hide or show my typing in this channel", action: "composer_channel", when: { setting: { setting: "composer_menu", is: !0 } } },
      { target: "composer", icon: "globe", label: "Hide or show my typing in this server", action: "composer_server", when: { dm: !1, setting: { setting: "composer_menu", is: !0 } } },
      { target: "channel", icon: "pencil-off", label: "Hide or show my typing here", action: "channel" },
      { target: "thread", icon: "pencil-off", label: "Hide or show my typing here", action: "channel" },
      { target: "group_dm", icon: "pencil-off", label: "Hide or show my typing here", action: "channel" },
      { target: "server", icon: "pencil-off", label: "Hide or show my typing in this server", action: "server" }
    ],
    settings: [
      { key: "hide", type: "bool", label: "Hide that I'm typing", description: "The master switch. Off, your typing shows everywhere as usual, whatever the list below says.", default: !0 },
      { key: "after_servers", type: "integer", label: "Show it after I send in a server, for (seconds)", description: "After you send a message in a server channel your typing shows for this long, so people see that more is coming. 0 never shows it. Where it already shows, this changes nothing.", default: 0, min: 0, max: 3600, step: 1 },
      { key: "after_dms", type: "integer", label: "Show it after I send in a DM, for (seconds)", description: "The same for DMs and group DMs.", default: 0, min: 0, max: 3600, step: 1 },
      { key: "in_voice", type: "bool", label: "Always show it in the chat of the call I'm in", description: "While you are connected to a voice channel, your typing shows in that channel's own chat.", default: !1 },
      { key: "show_button", type: "bool", label: "Show the button beside the composer", description: "The struck pencil while your typing is hidden in this conversation, the plain pencil while it shows. Its tooltip says why.", default: !0 },
      { key: "click", type: "select", label: "Clicking the button hides or shows it in", default: "channel", options: [{ value: "channel", label: "This channel" }, { value: "server", label: "This server" }, { value: "global", label: "Everywhere" }] },
      { key: "composer_menu", type: "bool", label: "Rows in the composer's menu", description: "Right-click the composer: hide or show your typing everywhere, in this channel or in this server.", default: !0 },
      { key: "toast", type: "bool", label: "Say what changed", description: "A line at the top when a click, menu row, command or keybind hides or shows your typing.", default: !0 }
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
  var get_mut = get, contains_key = has, first = (x) => x?.[0];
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y), saturating_add = (x, y) => Math.min(MAX, x + y);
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
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  class Clock {
    at = 0;
    $read() {
      return this.at = now_ms() || this.at, this.at;
    }
    $see(at) {
      this.at = Math.max(this.at, at);
    }
    $last() {
      return this.at || this.$read();
    }
  }

  // kit/index.js
  function redecorate() {
    post("ui.redecorate", {});
  }

  // kit/text.js
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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

  // packages/silent-typing/main.js
  var BEFORE = [["Hiding my typing", ["hide"]]], AFTER = [
    ["Exceptions", ["after_servers", "after_dms", "in_voice"]],
    ["The button and the menu", ["show_button", "click", "composer_menu", "toast"]]
  ];
  function server_of(room) {
    return filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me"));
  }
  function listed(scope, room) {
    if (iter(scope.channels).any((channel) => equal(channel.id, room)))
      return "Channel";
    else if (is_some_and(server_of(room), (server) => iter(scope.servers).any((listed2) => equal(listed2.id, server))))
      return "Server";
    else
      return "No";
  }
  function decide(rules, room) {
    if (!rules.hide)
      return Object.assign(new Verdict, { hidden: !1, why: "Off" });
    if (rules.in_voice && equal(rules.voice_room, room))
      return Object.assign(new Verdict, { hidden: !1, why: "Voice" });
    let window3;
    if (is_dm(room))
      window3 = rules.after_dms;
    else
      window3 = rules.after_servers;
    if (window3 > 0 && is_some_and(rules.last_sent, (sent) => rules.now < saturating_add(sent, window3 * 1000)))
      return Object.assign(new Verdict, { hidden: !1, why: "Recent" });
    return Object.assign(new Verdict, {
      hidden: rules.scope.$covers(room),
      why: { variant: "List", data: listed(rules.scope, room) }
    });
  }
  function tooltip(verdict) {
    let place = (listed4) => {
      let value5 = listed4;
      if (value5 === "Channel")
        return "this channel";
      else if (value5 === "Server")
        return "this server";
      else if (value5 === "No")
        return "everywhere else";
    };
    {
      let value6 = verdict.why;
      if (value6 === "Off")
        return "Typing visible (hiding is off)";
      else if (value6 === "Voice")
        return "Typing visible: you are in this call";
      else if (value6 === "Recent")
        return "Typing visible for a moment: you just sent a message";
      else if (value6?.variant === "List" && (() => {
        let listed7 = value6.data;
        return verdict.hidden;
      })()) {
        let listed7 = value6.data;
        return `Typing hidden (${(() => {
          if (equal(listed7, "No"))
            return "here";
          else
            return place(listed7);
        })()})`;
      } else if (value6?.variant === "List") {
        let listed8 = value6.data;
        return `Typing visible (${place(listed8)})`;
      }
    }
  }

  class Verdict {
    hidden = !1;
    why = "Off";
  }

  class Rules {
    hide = !1;
    scope = new Scope;
    in_voice = !1;
    voice_room = void 0;
    after_servers = 0;
    after_dms = 0;
    last_sent = void 0;
    now = 0;
  }

  class Typing {
    host = new Host;
    picker = Picker.default_();
    room = "";
    room_name = "";
    voice_room = void 0;
    sent = Object.create(null);
    unstamped = [];
    clock = new Clock;
    $verdict(room, now) {
      let rules = Object.assign(new Rules, {
        hide: this.host.boolean("hide"),
        scope: this.picker.scope,
        in_voice: this.host.boolean("in_voice"),
        voice_room: this.voice_room,
        after_servers: integer(Math.max(this.host.integer("after_servers"), 0)),
        after_dms: integer(Math.max(this.host.integer("after_dms"), 0)),
        last_sent: get(this.sent, room),
        now
      });
      return decide(rules, room);
    }
    $save() {
      let scope = clone(this.picker.scope);
      this.host.put(this.picker.$name(), scope);
    }
    $window_ms(room) {
      let seconds9;
      if (is_dm(room))
        seconds9 = this.host.integer("after_dms");
      else
        seconds9 = this.host.integer("after_servers");
      return integer(Math.max(seconds9, 0)) * 1000;
    }
    $arm_window(now) {
      let next = filter(map(iter(this.sent), (arg10) => {
        let room = arg10[0], at = arg10[1];
        return saturating_add(at, this.$window_ms(room));
      }), (end) => end > now).min();
      {
        let end = next;
        if (end != null)
          timers_after(end - now + 25, "window");
      }
    }
    $draw() {
      if (!this.host.boolean("show_button") || is_empty(this.room)) {
        clear_slot("composer");
        return;
      }
      let verdict = this.$verdict(this.room, this.clock.$read()), button12;
      if (verdict.hidden) {
        let struck = icon_button("toggle", "pencil-off", tooltip(verdict));
        struck.tone = "danger", struck.selected = !0, button12 = struck;
      } else
        button12 = icon_button("toggle", "pencil", tooltip(verdict));
      set_slot("composer", tree([row([button12])]));
    }
    $say(words, icon) {
      if (this.host.boolean("toast"))
        toast_icon(words, icon);
    }
    $called(room) {
      let name13;
      if (equal(room, this.room) && !is_empty(this.room_name))
        name13 = clone(this.room_name);
      else {
        let value14 = this.picker.$candidate("channels", room);
        if (value14 != null)
          name13 = split(value14.name, " · ").next() ?? "";
        else if (value14 == null)
          return "this conversation";
      }
      if (is_dm(room) || starts_with(name13, "#"))
        return name13;
      else
        return `#${name13}`;
    }
    $flip_global() {
      let hide = !this.host.boolean("hide");
      if (this.host.set("hide", hide), hide)
        return "Your typing is hidden";
      else
        return "Your typing is shown everywhere";
    }
    $flip_channel(room) {
      let here = this.$called(room);
      {
        let value15 = listed(this.picker.scope, room);
        if (value15 === "Server")
          return "Its server is on the list: change it from the server instead.";
        else if (value15 === "Channel")
          retain(this.picker.scope.channels, (channel) => !equal(channel.id, room));
        else if (value15 === "No") {
          let named = otherwise(this.picker.$candidate("channels", room), () => ({
            id: room,
            name: clone(here),
            icon: ""
          }));
          this.picker.scope.channels = append(this.picker.scope.channels, named);
        }
      }
      return this.$save(), this.$report(room, here);
    }
    $flip_server(room) {
      let value16 = map(server_of(room), to_owned);
      if (value16 == null)
        return "Direct messages have no server.";
      let server = value16, name = otherwise(clone(get(this.picker.server_names, server)), () => "this server");
      if (iter(this.picker.scope.servers).any((listed17) => equal(listed17.id, server)))
        retain(this.picker.scope.servers, (listed18) => !equal(listed18.id, server));
      else {
        let icon = clone(get(this.picker.server_icons, server)) ?? "";
        this.picker.scope.servers = append(this.picker.scope.servers, {
          id: server,
          name: clone(name),
          icon
        });
      }
      return this.$save(), this.$report(room, name);
    }
    $report(room, place) {
      let verdict = this.$verdict(room, 0), hidden = this.picker.scope.$covers(room), words19;
      if (hidden)
        words19 = "hidden";
      else
        words19 = "shown";
      if (equal(verdict.why, "Off"))
        return `Your typing will be ${words19} in ${place}, once hiding is on`;
      return `Your typing is ${words19} in ${place}`;
    }
    $flip(kind, room) {
      let value20 = kind;
      if (value20 === "global")
        return this.$flip_global();
      else if (value20 === "server")
        return this.$flip_server(room);
      else
        return this.$flip_channel(room);
    }
    $act(kind, room) {
      let words = this.$flip(kind, room);
      this.$say(words, (() => {
        if (equal(kind, "global"))
          return "pencil-off";
        else
          return "pencil";
      })()), redecorate(), this.$page(), this.$draw();
    }
    $page() {
      let rows = [
        row([
          muted("Yapfast stops saying that you're typing, in the places below. Nothing else about your messages changes.")
        ])
      ];
      rows = extended(rows, sections(BEFORE)), rows = append(rows, row([caption("Where")])), rows = extended(rows, this.picker.$rows("Hidden everywhere except what you list, or only in what you list.")), rows = append(rows, row([
        setting_with("Start over", "Takes every server, channel and DM off the list.", [
          secondary("reset", "Clear the list")
        ])
      ])), rows = extended(rows, sections(AFTER)), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    static labels() {
      return {
        mode: "Hide my typing",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels, DMs and people",
        empty_except: "None yet, so your typing is hidden everywhere.",
        empty_only: "None yet, so your typing shows everywhere."
      };
    }
    $run(command) {
      let room = otherwise(clone(command.room), () => clone(this.room));
      if (equal(command.name, "silenttype")) {
        let hide = command.options.value ?? !this.host.boolean("hide");
        return this.host.set("hide", hide), this.$draw(), {
          notice: {
            text: (() => {
              if (hide)
                return "Silent typing enabled!";
              else
                return "Silent typing disabled!";
            })()
          }
        };
      }
      let said = [];
      {
        let kind = command.options.toggle;
        if (kind != null)
          said = append(said, this.$flip(kind, room));
      }
      {
        let by_default = command.options.hidden_by_default;
        if (by_default != null)
          this.picker.scope.allow = !by_default, this.$save(), said = append(said, (() => {
            if (by_default)
              return "Your typing is hidden everywhere except the list";
            else
              return "Your typing is hidden only where the list says";
          })());
      }
      {
        let value23, button;
        if ((value23 = command.options.button, value23 != null) && (button = value23, !0))
          this.host.set("show_button", button), said = append(said, (() => {
            if (button)
              return "The button is shown";
            else
              return "The button is hidden";
          })());
      }
      {
        let value24, menu;
        if ((value24 = command.options.menu, value24 != null) && (menu = value24, !0))
          this.host.set("composer_menu", menu), said = append(said, (() => {
            if (menu)
              return "The composer's menu rows are shown";
            else
              return "The composer's menu rows are hidden";
          })());
      }
      if (is_empty(said)) {
        let verdict = this.$verdict(room, this.clock.$read());
        said = append(said, tooltip(verdict));
      }
      return this.$page(), this.$draw(), { notice: { text: said.join(". ") } };
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker = Picker.default_().$labels(Typing.labels()), this.picker.$load(this.host), this.$refresh_page(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      this.clock.$read();
      let redraw = !1;
      for (let item25 of items(answers.replies)) {
        let tag = item25[0], answer = item25[1];
        if (this.picker.$answered(tag, answer))
          redraw = !0;
      }
      if (answers.touched())
        this.$page(), this.$draw();
      if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      this.clock.$see(event.at);
      {
        let value26 = event;
        if (value26?.kind === "room_selected") {
          this.clock.$read(), this.room = event.room ?? "";
          let payload = event.payload;
          this.room_name = as_str(payload?.name) ?? as_str(payload?.room_name) ?? "", this.$draw();
        } else if (value26?.kind != null && (() => equal(to_string(value26.kind), "voice_state"))()) {
          let envelope = value26;
          if (this.voice_room = map(as_str(envelope.payload?.room), to_owned), this.host.boolean("in_voice"))
            this.$draw();
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value27 = hook.hook;
      if (value27 === "typing_pre_send") {
        let value28 = hook.subject.typing;
        if (value28 == null)
          return "unchanged";
        let typing = value28, now29;
        if (contains_key(this.sent, typing.room))
          now29 = this.clock.$last();
        else
          now29 = 0;
        if (this.$verdict(typing.room, now29).hidden)
          return { block: { reason: "Hiding that you are typing" } };
        return "unchanged";
      } else if (value27 === "message_pre_send") {
        {
          let value30, draft;
          if ((value30 = hook.subject.draft, value30 != null) && (draft = value30, !0)) {
            let window31;
            if (is_dm(draft.room))
              window31 = this.host.integer("after_dms");
            else
              window31 = this.host.integer("after_servers");
            if (window31 > 0)
              insert(this.sent, clone(draft.room), this.clock.$last()), this.unstamped = append(this.unstamped, clone(draft.room)), timers_after(50, "stamp");
          }
        }
        return "unchanged";
      } else
        return "unchanged";
    }
    $timer(_ctx, tag) {
      if (equal(tag, "stamp")) {
        let now = this.clock.$read();
        for (let item32 of items(take(this.unstamped, (next) => this.unstamped = next))) {
          let room = item32;
          if (get_mut(this.sent, room) != null)
            this.sent[room] = now;
        }
        this.$arm_window(now), this.$draw();
      } else if (equal(tag, "window")) {
        let now = this.clock.$read();
        retain(this.sent, (arg34, at) => now < saturating_add(at, 3600000)), this.$arm_window(now), this.$draw();
      }
      return;
    }
    $command(_ctx, command) {
      return this.$run(command);
    }
    $input(_ctx, input) {
      let value35 = input;
      if (value35?.kind === "widget") {
        let { slot, id, value, subject } = value35;
        {
          let value36 = as_str(slot);
          if (value36 === "composer" && (() => equal(id, "toggle"))()) {
            let kind = this.host.string("click"), room37;
            if (is_empty(subject))
              room37 = clone(this.room);
            else
              room37 = subject;
            this.$act(kind, room37);
          } else if (value36 === "settings.page") {
            if (equal(id, "#opened"))
              this.$refresh_page();
            else if (equal(id, "reset"))
              this.picker.scope.servers = clear(this.picker.scope.servers), this.picker.scope.channels = clear(this.picker.scope.channels), this.$save(), this.$page(), this.$draw();
            else if (this.picker.$input(this.host, id, value))
              this.$page(), this.$draw();
            else if (this.picker.$take_redraw())
              this.$page();
          }
        }
      } else if (value35?.kind === "menu") {
        let { action, target } = value35;
        {
          let room38;
          if (is_empty(target))
            room38 = clone(this.room);
          else
            room38 = clone(target);
          {
            let value39 = as_str(action);
            if (value39 === "global")
              this.$act("global", room38);
            else if (value39 === "composer_channel" || value39 === "channel")
              this.$act("channel", room38);
            else if (value39 === "composer_server")
              this.$act("server", room38);
            else if (value39 === "server")
              this.$act_server_id(target);
          }
        }
      } else if (value35?.kind === "keybind") {
        let action = value35.action;
        {
          let value40 = as_str(action);
          if (value40 === "toggle")
            this.$act("global", clone(this.room));
          else if (value40 === "toggle_channel")
            this.$act("channel", clone(this.room));
          else if (value40 === "toggle_server")
            this.$act("server", clone(this.room));
        }
      }
    }
    $act_server_id(server) {
      this.$act("server", `discord:${server}:0`);
    }
  }
  var plugin = new Typing;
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
