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

  // packages/start-up-page/main.js
  var exports_main = {};
  __export(exports_main, {
    GIVE_UP_MS: () => GIVE_UP_MS,
    RETRY_MS: () => RETRY_MS,
    SETTINGS_SECTIONS: () => SETTINGS_SECTIONS,
    StartUpPage: () => StartUpPage,
    first_text: () => first_text,
    page_name: () => page_name,
    target: () => target
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/start-up-page/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.start-up-page",
    name: "Start Up Page",
    version: "1.1.1",
    description: "Choose which page Yapfast opens to when it starts: Home, a direct message or group, a server or a channel. A port of BetterDiscord's StartUpPage.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/start-up-page",
    source: "https://github.com/yapfast/plugins/tree/main/packages/start-up-page",
    script: "plugin.js",
    activation: { on: ["startup", "event:account_ready", "timer"] },
    permissions: { capabilities: ["servers.read", "startup.open"] },
    settings: [
      {
        key: "startup_page",
        type: "select",
        label: "Startup page",
        description: "The page Yapfast opens to when it starts. Yapfast has no Quests, Discover, Nitro, Shop or Family Center page, so those of the original aren't here.",
        default: "own",
        options: [
          { value: "own", label: "Where Yapfast starts" },
          { value: "friends", label: "Friends" },
          { value: "requests", label: "Requests" },
          { value: "dms", label: "Direct messages" },
          { value: "favorites", label: "Favorites" },
          { value: "dm", label: "Direct message or group" },
          { value: "server", label: "Server" },
          { value: "channel", label: "Channel" },
          { value: "settings", label: "Settings" }
        ]
      },
      {
        key: "settings_page",
        type: "select",
        label: "Settings page",
        description: "Which settings page to load when Settings is your startup page.",
        default: "account",
        when: { show: { setting: "startup_page", is: "settings" } },
        options: [
          { value: "account", label: "My account" },
          { value: "voice", label: "Voice" },
          { value: "messages", label: "Messages" },
          { value: "accessibility", label: "Accessibility" },
          { value: "notifications", label: "Notifications" },
          { value: "discord", label: "Discord" },
          { value: "sounds", label: "Sounds" },
          { value: "advanced", label: "Advanced" },
          { value: "appearance", label: "Appearance" },
          { value: "themes", label: "Themes" },
          { value: "games", label: "Games" },
          { value: "keybinds", label: "Keybinds" },
          { value: "plugins", label: "Plugins" },
          { value: "about", label: "About" }
        ]
      },
      { key: "dm_room", type: "string", label: "Direct message or group", description: "Drawn on the plugin's page.", default: "", max_length: 128, hidden: !0 },
      { key: "server", type: "server", label: "Server", description: "Opens the server's first channel. Only used when the startup page is Server.", when: { show: { setting: "startup_page", is: "server" } } },
      { key: "channel", type: "channel", label: "Channel", description: "A text channel of any server you are in. Only used when the startup page is Channel.", when: { show: { setting: "startup_page", is: "channel" } } },
      { key: "notify", type: "bool", label: "Show a notice when the page opens", description: "A short toast: Opened <page>. Also tells you when the chosen page is not set or can't be opened.", default: !0 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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

  // packages/start-up-page/main.js
  var GIVE_UP_MS = 50000, RETRY_MS = 2000, SETTINGS_SECTIONS = [
    "account",
    "voice",
    "messages",
    "accessibility",
    "notifications",
    "discord",
    "sounds",
    "advanced",
    "appearance",
    "themes",
    "games",
    "keybinds",
    "plugins",
    "about"
  ];
  function target(page, dm, server, channel, section) {
    let some = (s) => !is_empty(s.trim()) ? (() => s.trim())() : void 0;
    {
      let value1 = page;
      if (value1 === "dm")
        return map_or(some(dm), { variant: "Missing", data: "Pick a direct message or group in the plugin's settings" }, "Room");
      else if (value1 === "server")
        return map_or(some(server), { variant: "Missing", data: "Pick a server in the plugin's settings" }, "Room");
      else if (value1 === "channel")
        return map_or(some(channel), { variant: "Missing", data: "Pick a channel in the plugin's settings" }, "Room");
      else if (value1 === "friends" || value1 === "requests" || value1 === "dms" || value1 === "favorites")
        return { variant: "Page", data: page };
      else if (value1 === "settings") {
        let section2 = section.trim();
        if (contains(SETTINGS_SECTIONS, section2))
          return { variant: "Page", data: `settings/${section2}` };
        else
          return { variant: "Page", data: "settings" };
      } else
        return "Own";
    }
  }
  function page_name(page) {
    let value3 = page;
    if (value3 === "dm")
      return "your direct message";
    else if (value3 === "server")
      return "your server";
    else if (value3 === "channel")
      return "your channel";
    else if (value3 === "requests")
      return "Requests";
    else if (value3 === "dms")
      return "Direct Messages";
    else if (value3 === "favorites")
      return "Favorites";
    else if (value3 === "settings")
      return "Settings";
    else
      return "Friends";
  }
  function first_text(value) {
    let value4 = value;
    if (Array.isArray(value4))
      return and_then(first(value4), as_str) ?? "";
    else
      return as_str(value4) ?? "";
  }

  class StartUpPage {
    host = new Host;
    done = !1;
    began = 0;
    dms = [];
    $say(words, icon) {
      if (this.host.boolean("notify"))
        toast_icon(words, icon);
    }
    $read_dms() {
      try {
        let value5, rooms;
        if ((value5 = Request.new_("rooms.list", { limit: 1000 }).$call(), has(value5, "ok") && Array.isArray(value5.ok)) && (rooms = value5.ok, !0))
          this.dms = collect(filter(iter(rooms), (r) => (as_bool(r?.dm) ?? !1) || (as_bool(r?.group) ?? !1)).filter_map((r) => {
            try {
              return [requireValue(as_str(r?.id)), requireValue(as_str(r?.name))];
            } catch (error) {
              return propagate(error);
            }
          }));
      } catch (error) {
        return propagate(error);
      }
    }
    $open() {
      if (this.done)
        return;
      let page = this.host.string("startup_page"), wanted = target(page, this.host.string("dm_room"), first_text(this.host.setting("server") ?? ""), first_text(this.host.setting("channel") ?? ""), this.host.string("settings_page")), opened6;
      {
        let value7 = wanted;
        if (value7 === "Own") {
          this.done = !0;
          return;
        } else if (value7?.variant === "Missing") {
          let why = value7.data;
          this.done = !0, this.$say(why, "close");
          return;
        } else if (value7?.variant === "Page") {
          let page8 = value7.data;
          opened6 = Request.new_("ui.open_page", { page: page8 }).$call();
        } else if (value7?.variant === "Room") {
          let room = value7.data;
          opened6 = Request.new_("discord.open_room", { room }).$call();
        }
      }
      if (has(opened6, "ok"))
        this.done = !0, this.$say(`Opened ${page_name(page)}`, "check");
      else if (saturating_sub(now_ms(), this.began) < GIVE_UP_MS)
        timers_after(RETRY_MS, "retry");
      else
        this.done = !0, this.$say("Couldn't open the startup page", "close");
    }
    $page() {
      this.$read_dms();
      let form = (keys) => row([settings_form(keys)]), rows = group("Startup page", [form(["startup_page"])]);
      {
        let value10 = as_str(this.host.string("startup_page"));
        if (value10 === "dm") {
          let options = collect(map(iter(this.dms), (arg11) => {
            let name = arg11[1];
            return [clone(name), ""];
          })), current = this.host.string("dm_room"), value = map(find(iter(this.dms), (arg13) => {
            let room = arg13[0];
            return equal(room, current);
          }), (arg12) => {
            let name = arg12[1];
            return as_str(name);
          }) ?? "";
          rows = append(rows, row([
            setting("Direct message or group", "Opens it when Yapfast starts. Only used when the startup page is Direct message or group.", picker_with_icons("dm", "Direct message or group", options, value))
          ]));
        } else if (value10 === "server")
          rows = append(rows, form(["server"]));
        else if (value10 === "channel")
          rows = append(rows, form(["channel"]));
        else if (value10 === "settings")
          rows = append(rows, form(["settings_page"]));
      }
      rows = extended(rows, group("Notices", [form(["notify"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.began = now_ms(), this.$page(), this.$open();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$page();
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "account_ready"))
        this.$open();
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "retry"))
        this.$open();
      return;
    }
    $input(_ctx, input) {
      let value14, slot, id, value;
      if ((value14 = input, value14?.kind === "widget") && (slot = value14.slot, !0) && (id = value14.id, !0) && (value = value14.value, !0) && equal(slot, "settings.page")) {
        if (equal(id, "dm")) {
          let value15, room;
          if ((value15 = find(iter(this.dms), (arg16) => {
            let name = arg16[1];
            return equal(name, value);
          }), value15 != null) && (room = value15[0], !0)) {
            let room17 = clone(room);
            this.host.set("dm_room", room17);
          }
        }
        this.$page();
      }
    }
  }
  var plugin = new StartUpPage;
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
