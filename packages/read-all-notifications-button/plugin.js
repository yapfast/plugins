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

  // packages/read-all-notifications-button/main.js
  var exports_main = {};
  __export(exports_main, {
    Plan: () => Plan,
    ROOMS: () => ROOMS,
    ReadAll: () => ReadAll,
    Run: () => Run,
    SERVERS: () => SERVERS,
    Server: () => Server,
    count: () => count,
    direct_messages: () => direct_messages,
    mark: () => mark,
    pick: () => pick,
    server_ids: () => server_ids,
    servers_of: () => servers_of
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/read-all-notifications-button/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.read-all-notifications-button",
    name: "Read All Notifications Button",
    version: "1.0.1",
    description: "Mark every server (and, if you like, your direct messages) read with one button at the foot of the server rail or /read-all. A port of Vencord's ReadAllNotificationsButton with BetterDiscord's options.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/read-all-notifications-button",
    source: "https://github.com/yapfast/plugins/tree/main/packages/read-all-notifications-button",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["command", "menu"] },
    permissions: { capabilities: ["notifications.manage", "servers.read"] },
    rail_items: [{ label: "Read All", action: "read_all", icon: "check" }],
    commands: [
      {
        name: "read-all",
        description: "Mark servers and direct messages read",
        options: [{ name: "what", type: "string", description: "servers, dms or all; leave empty for what the button marks" }]
      }
    ],
    settings: [
      { key: "h_marks", type: "heading", label: "What the button marks", description: "Yapfast marks only what is unread, so a server or conversation with nothing new is left alone." },
      { key: "servers", type: "bool", label: "Servers", description: "Mark every server's unread channels read.", default: !0 },
      { key: "muted", type: "bool", label: "Muted servers", description: "Include servers you muted, as Vencord does. Off: they keep their unread marks.", default: !0, when: { show: { setting: "servers", is: !0 } } },
      { key: "dms", type: "bool", label: "Direct messages", description: "Mark your direct messages and group chats read too (the first 200 conversations of the sidebar).", default: !1 },
      { key: "h_scope", type: "heading", label: "Which servers", description: "The original's Server Black List, with an allow list as well." },
      {
        key: "scope_mode",
        type: "select",
        label: "Servers it works on",
        description: "All except listed marks every server except the ones listed.",
        default: "everywhere",
        options: [{ value: "everywhere", label: "Every server" }, { value: "leave_out", label: "All except listed" }, { value: "only", label: "Only the servers listed" }]
      },
      { key: "servers_off", type: "server", multiple: !0, label: "Leave out these servers", description: "Their unread marks stay when you press the button.", when: { show: { setting: "scope_mode", is: "leave_out" } } },
      { key: "servers_only", type: "server", multiple: !0, label: "Only these servers", description: "The button marks only these servers read.", when: { show: { setting: "scope_mode", is: "only" } } },
      { key: "h_button", type: "heading", label: "The button" },
      { key: "confirm", type: "bool", label: "Ask before marking", description: "Asks for your confirmation before marking anything read.", default: !1 },
      { key: "report", type: "bool", label: "Say what was marked", description: "Shows a short note with how many servers and conversations were marked.", default: !0 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");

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
  function text(text2) {
    return cell("text", text2);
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

  // packages/read-all-notifications-button/main.js
  var SERVERS = "read.servers", ROOMS = "read.rooms";
  function pick(servers, plan_mode, off, only, muted) {
    return collect(map(filter(filter(iter(servers), (server) => muted || !server.muted), (server) => {
      let value1 = plan_mode;
      if (value1 === "leave_out")
        return !contains(off, server.id);
      else if (value1 === "only")
        return contains(only, server.id);
      else
        return !0;
    }), (server) => clone(server.id)));
  }
  function server_ids(value) {
    let all2;
    {
      let value3 = value;
      if (value3 != null && Array.isArray(value3))
        all2 = collect(iter(value3).filter_map((item) => map(as_str(item), to_owned)));
      else if (value3 != null && typeof value3 === "string" && (() => !is_empty(value3))())
        all2 = [value3];
      else
        all2 = [];
    }
    return collect(map(iter(all2), (id) => server_id(id)));
  }
  function servers_of(answer) {
    try {
      let value4 = answer;
      if (!(has(value4, "ok") && Array.isArray(value4.ok)))
        return;
      let servers = value4.ok;
      return collect(iter(servers).filter_map((server) => {
        try {
          return Object.assign(new Server, {
            id: requireValue(as_str(server?.id)),
            muted: as_bool(server?.muted) ?? !1
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function direct_messages(answer) {
    let value5 = answer;
    if (!(has(value5, "ok") && Array.isArray(value5.ok)))
      return;
    let rooms = value5.ok;
    return collect(filter(iter(rooms), (room) => equal(room?.dm, !0)).filter_map((room) => map(as_str(room?.id), to_owned)));
  }
  function count(n, one, many) {
    if (equal(n, 1))
      return `1 ${one}`;
    else
      return `${n} ${many}`;
  }
  function mark(rooms) {
    let done = 0;
    for (let item6 of items(rooms)) {
      let room = item6;
      {
        let value7 = call_send("discord.mark_read", { room });
        if (!failed(value7) && has(value7, "denied")) {
          let reason = value7.error?.message ?? value7.denied?.reason;
          return error(reason);
        } else if (!failed(value7) && has(value7, "error")) {
          let message = value7.error?.message ?? value7.denied?.reason;
          return error(message);
        } else
          done += 1;
      }
    }
    return done;
  }

  class Server {
    id = "";
    muted = !1;
  }

  class Plan {
    servers = !1;
    muted = !1;
    dms = !1;
    mode = "";
    off = [];
    only = [];
    report = !1;
  }

  class Run {
    plan = new Plan;
    servers = void 0;
    rooms = void 0;
  }

  class ReadAll {
    host = new Host;
    run = void 0;
    asking = void 0;
    $plan(what) {
      let value9 = (() => {
        let value8 = as_str(what.trim().toLowerCase());
        if (value8 === "servers" || value8 === "server")
          return [!0, !1];
        else if (value8 === "dms" || value8 === "dm")
          return [!1, !0];
        else if (value8 === "all" || value8 === "both")
          return [!0, !0];
        else
          return [this.host.boolean("servers"), this.host.boolean("dms")];
      })(), servers = value9[0], dms = value9[1];
      return Object.assign(new Plan, {
        servers,
        dms,
        muted: this.host.boolean("muted") || eq_ignore_ascii_case(what.trim(), "all"),
        mode: this.host.string("scope_mode"),
        off: server_ids(this.host.setting("servers_off")),
        only: server_ids(this.host.setting("servers_only")),
        report: this.host.boolean("report")
      });
    }
    $press(what) {
      let plan = this.$plan(what);
      if (this.host.boolean("confirm"))
        this.asking = plan, dialog(tree([
          row([title("Mark everything read?")]),
          row([text("Servers and conversations with unread messages lose their unread marks.")]),
          dialog_buttons(["ask.cancel", "Cancel"], ["ask.ok", "Mark read"], "primary")
        ]));
      else
        this.$start(plan);
    }
    $start(plan) {
      if (!plan.servers && !plan.dms) {
        if (plan.report)
          toast_icon("Nothing to mark: turn on Servers or Direct messages", "bell-off");
        return;
      }
      let value10 = [plan.servers, plan.dms], want_servers = value10[0], want_rooms = value10[1];
      this.run = Object.assign(new Run, { plan, servers: void 0, rooms: void 0 });
      {
        let value11, answer;
        if (want_servers && (value11 = this.host.ask("servers.list", {}, SERVERS), value11 != null) && (answer = value11, !0))
          this.$listed(SERVERS, answer);
      }
      {
        let value12, answer;
        if (want_rooms && (value12 = this.host.ask("rooms.list", {}, ROOMS), value12 != null) && (answer = value12, !0))
          this.$listed(ROOMS, answer);
      }
    }
    $listed(tag, answer) {
      let value13 = this.run;
      if (value13 == null)
        return;
      let run = value13;
      if (tag === SERVERS) {
        let value15 = servers_of(answer);
        if (value15 != null) {
          let list = value15;
          run.servers = list;
        } else if (value15 == null)
          return this.$failed(answer);
      } else {
        let value16 = direct_messages(answer);
        if (value16 != null) {
          let list = value16;
          run.rooms = list;
        } else if (value16 == null)
          return this.$failed(answer);
      }
      if (run.plan.servers && run.servers == null || run.plan.dms && run.rooms == null)
        return;
      let value17 = take(this.run, (v) => this.run = void 0);
      if (value17 == null)
        return;
      let run18 = value17, ids = map(run18.servers, (list) => pick(list, run18.plan.mode, run18.plan.off, run18.plan.only, run18.plan.muted)) ?? "", rooms = run18.rooms ?? "", value19 = [mark(ids), mark(rooms)], servers = value19[0], chats = value19[1];
      if (!run18.plan.report)
        return;
      {
        let value20 = [servers, chats];
        if (failed(value20[0]) || failed(value20[1])) {
          let reason = value20[1].failure;
          toast_icon(`Couldn't mark everything read: ${reason}`, "bell-off");
        } else if (!failed(value20[0]) && value20[0] === 0 && !failed(value20[1]) && value20[1] === 0)
          toast_icon("Nothing to mark", "check");
        else if (!failed(value20[0]) && !failed(value20[1]) && value20[1] === 0) {
          let s = value20[0];
          toast_icon(`Marked ${count(s, "server", "servers")} read`, "check");
        } else if (!failed(value20[0]) && value20[0] === 0 && !failed(value20[1])) {
          let c = value20[1];
          toast_icon(`Marked ${count(c, "conversation", "conversations")} read`, "check");
        } else if (!failed(value20[0]) && !failed(value20[1])) {
          let s = value20[0], c = value20[1];
          toast_icon(`Marked ${count(s, "server", "servers")} and ${count(c, "conversation", "conversations")} read`, "check");
        }
      }
    }
    $failed(answer) {
      let reason21;
      {
        let value22 = answer;
        if (has(value22, "error") || has(value22, "denied")) {
          let message = value22.error?.message ?? value22.denied?.reason;
          reason21 = clone(message);
        } else
          reason21 = "Yapfast didn't answer";
      }
      {
        let value23, run;
        if ((value23 = take(this.run, (v) => this.run = void 0), value23 != null) && (run = value23, !0) && run.plan.report)
          toast_icon(`Couldn't mark everything read: ${reason21}`, "bell-off");
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item24 of items(answers.replies)) {
        let tag = item24[0], answer = item24[1];
        if (equal(tag, SERVERS) || equal(tag, ROOMS))
          this.$listed(tag, answer);
      }
    }
    $command(_ctx, command) {
      let what = command.options.what ?? "";
      return this.$press(what), "none";
    }
    $input(_ctx, input) {
      let value25 = input;
      if (value25?.kind === "menu" && (() => {
        let action = value25.action;
        return equal(action, "read_all");
      })()) {
        let action = value25.action;
        this.$press("");
      } else if (value25?.kind === "widget" && (() => {
        let { slot, id } = value25;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value25;
        {
          let value26 = as_str(id);
          if (value26 === "ask.ok") {
            clear_slot("dialog");
            {
              let plan = take(this.asking, (v) => this.asking = void 0);
              if (plan != null)
                this.$start(plan);
            }
          } else if (value26 === "ask.cancel")
            clear_slot("dialog"), this.asking = void 0;
        }
      }
    }
  }
  var plugin = new ReadAll;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
    }
  });
})();
