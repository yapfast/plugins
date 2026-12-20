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

  // packages/invite-defaults/main.js
  var exports_main = {};
  __export(exports_main, {
    InviteDefaults: () => InviteDefaults,
    TRIES: () => TRIES,
    failure: () => failure,
    guild_of: () => guild_of,
    next_room: () => next_room,
    server_of_room: () => server_of_room,
    whole: () => whole
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/invite-defaults/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.invite-defaults",
    name: "Invite Defaults",
    version: "1.0.1",
    description: "Remembered defaults for server invites: choose the expiry, the number of uses and temporary membership once, then make an invite with them in one click from a server's or channel's menu (Quick Invite). Yapfast's Invite People dialog offers expiry and uses but forgets them each time. A port of Equicord's InviteDefaults.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/invite-defaults",
    source: "https://github.com/yapfast/plugins/tree/main/packages/invite-defaults",
    script: "plugin.js",
    activation: {
      on: [
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "servers.manage",
        "servers.read",
        "clipboard.write"
      ]
    },
    settings: [
      {
        key: "invite_duration",
        type: "select",
        label: "Invite expires after",
        default: "0",
        options: [
          {
            value: "1800",
            label: "30 minutes"
          },
          {
            value: "3600",
            label: "1 hour"
          },
          {
            value: "21600",
            label: "6 hours"
          },
          {
            value: "43200",
            label: "12 hours"
          },
          {
            value: "86400",
            label: "1 day"
          },
          {
            value: "604800",
            label: "7 days"
          },
          {
            value: "0",
            label: "Forever"
          }
        ],
        description: "Used by Quick Invite."
      },
      {
        key: "max_uses",
        type: "select",
        label: "Invite can be used",
        default: "0",
        options: [
          {
            value: "0",
            label: "Any number of times"
          },
          {
            value: "1",
            label: "1 time"
          },
          {
            value: "5",
            label: "5 times"
          },
          {
            value: "10",
            label: "10 times"
          },
          {
            value: "25",
            label: "25 times"
          },
          {
            value: "50",
            label: "50 times"
          },
          {
            value: "100",
            label: "100 times"
          }
        ]
      },
      {
        key: "temporary_membership",
        type: "bool",
        label: "Temporary membership",
        default: !1,
        description: "People who join by it are removed when they go offline, unless a role is given."
      },
      {
        key: "copy_link",
        type: "bool",
        label: "Copy the link",
        description: "Put the new invite's link on the clipboard.",
        default: !0
      },
      {
        key: "say_done",
        type: "bool",
        label: "Say what was made",
        description: "A short note with the link. A refusal from Discord is always said.",
        default: !0
      }
    ],
    menus: [
      {
        target: "channel",
        icon: "link",
        label: "Quick Invite",
        action: "quick",
        when: {
          permission: "create_instant_invite"
        }
      },
      {
        target: "server",
        icon: "link",
        label: "Quick Invite",
        action: "quick",
        when: {
          permission: "create_instant_invite"
        }
      },
      {
        target: "server_header",
        icon: "link",
        label: "Quick Invite",
        action: "quick",
        when: {
          permission: "create_instant_invite"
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
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var is_ok = (x) => !failed(x);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var call_send = call;
  var clipboard_write = (text) => call("clipboard.write", { text });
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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
  }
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

  // kit/server.js
  function create_invite(room, max_age, max_uses, temporary) {
    return Request.new_("invites.create", {
      room,
      max_age,
      max_uses,
      temporary
    });
  }
  function new_invite_answer(answer_) {
    return answer(answer_);
  }

  // kit/text.js
  var server_id = discord_server_id;

  // kit/ui.js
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

  // packages/invite-defaults/main.js
  var TRIES = 3;
  function whole(value) {
    let value1 = value;
    if (typeof value1 === "string")
      return parse(value1.trim()) ?? 0;
    else if (typeof value1 === "number")
      return and_then(as_u64(value1), (n) => ok(Number(n))) ?? 0;
    else
      return 0;
  }
  function server_of_room(room) {
    try {
      let parts = split(room, ":");
      requireValue(equal(parts.next(), "discord") ? !0 : void 0);
      let guild = requireValue(filter(parts.next(), (guild) => !is_empty(guild) && !equal(guild, "@me")));
      return requireValue(filter(parts.next(), (channel) => !is_empty(channel))), guild;
    } catch (error) {
      return propagate(error);
    }
  }
  function guild_of(target) {
    return server_id(target.trim());
  }
  function next_room(rooms, guild, tried) {
    try {
      let fresh = (room) => equal(room?.server, guild) && is_some_and(as_str(room?.id), (id) => !iter(tried).any((t) => equal(t, id))), pick = requireValue(otherwise(find(filter(iter(rooms), fresh), (room) => !equal(room?.voice, !0)), () => find(iter(rooms), fresh)));
      return map(as_str(pick?.id), to_owned);
    } catch (error) {
      return propagate(error);
    }
  }
  function failure(why) {
    return `Couldn't make the invite: ${why}`;
  }

  class InviteDefaults {
    host = new Host;
    guild = void 0;
    tried = [];
    $room_for(kind, target, open) {
      if (!equal(kind, "server"))
        return filter(target.trim(), (room) => !is_empty(room));
      let guild = guild_of(target);
      {
        let value2, room;
        if ((value2 = filter(open, (room) => equal(server_of_room(room), guild)), value2 != null) && (room = value2, !0))
          return room;
      }
      return this.$listed_room(guild);
    }
    $listed_room(guild) {
      let value3 = this.host.ask("rooms.list", { limit: 400 }, "rooms");
      if (value3 != null && has(value3, "ok") && Array.isArray(value3.ok)) {
        let rooms = value3.ok;
        return next_room(rooms, guild, this.tried);
      } else
        return;
    }
    $retry() {
      let value5 = filter(clone(this.guild), (arg4) => len(this.tried) < TRIES);
      if (value5 == null)
        return !1;
      let guild = value5, value6 = this.$listed_room(guild);
      if (value6 == null)
        return !1;
      let room = value6;
      return this.$send(room), !0;
    }
    $send(room) {
      this.tried = append(this.tried, room);
      let age = whole(this.host.setting("invite_duration") ?? ""), uses = whole(this.host.setting("max_uses") ?? ""), temporary = this.host.boolean("temporary_membership");
      {
        let answer = create_invite(room, age, uses, temporary).$ask(this.host, "invite");
        if (answer != null)
          this.$finished(answer);
      }
    }
    $quick(kind, target, open) {
      this.tried = clear(this.tried), this.guild = equal(kind, "server") ? (() => guild_of(target))() : void 0;
      let value8 = this.$room_for(kind, target, open);
      if (value8 == null) {
        toast_icon("Couldn't tell which channel to invite to.", "close");
        return;
      }
      let room = value8;
      this.$send(room);
    }
    $finished(answer) {
      let value9 = new_invite_answer(answer);
      if (value9 == null) {
        if (this.$retry())
          return;
        let why = otherwise(refusal(answer), () => "Discord said no");
        toast_icon(failure(why), "close");
        return;
      }
      let invite = value9;
      this.guild = void 0;
      let link10;
      if (is_empty(invite.url))
        link10 = `https://discord.gg/${invite.code}`;
      else
        link10 = invite.url;
      if (this.host.boolean("copy_link") && is_ok(clipboard_write(link10))) {
        if (this.host.boolean("say_done"))
          toast_icon(`Invite link copied: ${link10}`, "copy");
      } else if (this.host.boolean("say_done") || this.host.boolean("copy_link"))
        toast_icon(`Invite made: ${link10}`, "link");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      for (let item11 of items(this.host.absorb(ctx).replies)) {
        let tag = item11[0], answer = item11[1];
        if (equal(tag, "invite"))
          this.$finished(answer);
      }
    }
    $input(ctx, input) {
      let value12, action, target;
      if ((value12 = input, value12?.kind === "menu") && (action = value12.action, !0) && (target = value12.target, !0) && equal(action, "quick")) {
        let kind13;
        if (server_of_room(target) != null)
          kind13 = "room";
        else
          kind13 = "server";
        this.$quick(kind13, target, ctx.room);
      }
    }
  }
  var plugin = new InviteDefaults;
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
