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

  // packages/sidebar-chat/main.js
  var exports_main = {};
  __export(exports_main, {
    HISTORY: () => HISTORY,
    KEPT: () => KEPT,
    SidebarChat: () => SidebarChat,
    dm_of: () => dm_of,
    previous: () => previous,
    remember: () => remember,
    sits_beside: () => sits_beside
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/sidebar-chat/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.sidebar-chat",
    name: "Sidebar Chat",
    version: "1.0.1",
    description: "Open a channel, thread or DM beside the conversation you are in, from its menu (Open Sidebar Chat) or a person's menu, and step back to the one before with Open Previous Chat (a keybind). It stays beside other rooms and comes back on the next start. Yapfast's own Split View plugin does the opening with Ctrl+click as well; this is the Equicord SidebarChat's menu rows and its Open Previous Chat. Popout windows are not possible in Yapfast. A port of Equicord's SidebarChat.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/sidebar-chat",
    source: "https://github.com/yapfast/plugins/tree/main/packages/sidebar-chat",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu",
        "event:room_selected",
        "event:beside_change"
      ]
    },
    permissions: {
      capabilities: [
        "storage",
        "servers.read",
        "people.read",
        "keybinds",
        "startup.open"
      ]
    },
    menus: [
      {
        target: "channel",
        icon: "external",
        label: "Open Sidebar Chat",
        action: "open"
      },
      {
        target: "thread",
        icon: "external",
        label: "Open Sidebar Chat",
        action: "open"
      },
      {
        target: "group_dm",
        icon: "external",
        label: "Open Sidebar Chat",
        action: "open"
      },
      {
        target: "user",
        icon: "external",
        label: "Open Sidebar Chat",
        action: "user",
        when: {
          setting: {
            setting: "user_menu",
            is: !0
          }
        }
      }
    ],
    keybinds: [
      {
        action: "previous",
        label: "Open previous sidebar chat"
      },
      {
        action: "close",
        label: "Close the sidebar chat"
      }
    ],
    settings: [
      {
        key: "persist_sidebar",
        type: "bool",
        label: "Keep the sidebar chat open across restarts",
        default: !0,
        description: "Reopens the room beside the conversation once, soon after Yapfast starts."
      },
      {
        key: "user_menu",
        type: "bool",
        label: "Open Sidebar Chat in a person's menu",
        default: !0,
        description: "Opens your direct message with them beside the open conversation. It finds the direct message by the person's name, so two people who share one name may open the wrong one."
      },
      {
        key: "say_refusals",
        type: "bool",
        label: "Say when a conversation can't open beside",
        default: !0,
        description: "Voice channels, forums, locked channels, message requests and the open conversation itself cannot."
      },
      {
        key: "history_size",
        type: "slider",
        label: "Sidebar chats remembered",
        description: "How many rooms Open Previous Chat can step back through.",
        default: 10,
        min: 2,
        max: 30,
        step: 1
      }
    ],
    limits: {
      memory_pages: 96
    }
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
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  function bytesArray(text) {
    if (typeof text !== "string")
      return [...text];
    let out = [];
    for (let c of text) {
      let n = c.codePointAt(0);
      if (n <= 127)
        out.push(n);
      else if (n < 2048)
        out.push(192 | n >> 6, 128 | n & 63);
      else if (n < 65536)
        out.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
      else
        out.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
    }
    return out;
  }
  var bytes = (x) => iter(bytesArray(x));
  var call_send = call;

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

  // kit/beside.js
  function open(room) {
    return Request.new_("ui.open_beside", { room: room.trim() });
  }
  function close() {
    return Request.new_("ui.close_beside", {});
  }
  class BesideChange {
    room = void 0;
    split = !1;
    open = void 0;
    static read(payload) {
      return ok(clone(payload));
    }
    $closed() {
      return this.room == null;
    }
  }

  // kit/text.js
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
  }
  function discord_id(id) {
    try {
      let tail = requireValue(find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)));
      return is_snowflake(tail) ? tail : void 0;
    } catch (error) {
      return propagate(error);
    }
  }

  // kit/ui.js
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/sidebar-chat/main.js
  var KEPT = "kept", HISTORY = "history";
  function previous(history, beside, open) {
    return find(map(iter(history).rev(), as_str), (room) => !equal(room, beside) && !equal(room, open));
  }
  function remember(history, room, most) {
    retain(history, (one) => !equal(one, room)), history = append(history, room);
    let extra = saturating_sub(len(history), Math.max(most, 2));
    drain(history, range(0, extra));
  }
  function sits_beside(room) {
    return starts_with(room, "discord:");
  }
  function dm_of(rooms, names) {
    try {
      let wanted = collect(filter(map(iter(names), (name) => name.trim().toLowerCase()), (name) => !is_empty(name)));
      return iter(requireValue(as_array(rooms))).find_map((room) => {
        try {
          let direct = (as_bool(room?.dm) ?? !1) && !(as_bool(room?.group) ?? !1), name = requireValue(as_str(room?.name)).trim().toLowerCase();
          return direct && contains(wanted, name) ? (() => map(as_str(room?.id), to_owned))() : void 0;
        } catch (error) {
          return propagate(error);
        }
      });
    } catch (error) {
      return propagate(error);
    }
  }

  class SidebarChat {
    host = new Host;
    open = "";
    beside = void 0;
    history = [];
    me = "";
    restored = !1;
    $most() {
      return integer(clamp(this.host.integer("history_size"), 2, 30));
    }
    $say(words) {
      if (this.host.boolean("say_refusals"))
        toast(words);
    }
    $show(room) {
      if (is_empty(room))
        return;
      if (!sits_beside(room) || equal(room, this.open) || !open(room).$done())
        this.$say("That conversation can't open in the sidebar");
    }
    $show_person(person) {
      if (equal(person, this.me))
        return;
      let names = [];
      {
        let value1, one;
        if ((value1 = this.host.ask("people.get", { person }, "person"), value1 != null && has(value1, "ok")) && (one = value1.ok, !0))
          for (let item2 of items(["display_name", "name", "username"])) {
            let key = item2;
            {
              let name = as_str(one[key]);
              if (name != null)
                names = append(names, name);
            }
          }
      }
      let rooms4;
      {
        let value5 = this.host.ask("rooms.list", {}, "rooms");
        if (value5 != null && has(value5, "ok"))
          rooms4 = value5.ok;
        else
          rooms4 = null;
      }
      {
        let value6 = dm_of(rooms4, names);
        if (value6 != null) {
          let room = value6;
          this.$show(room);
        } else if (value6 == null)
          this.$say("No direct message with that person is in your list");
      }
    }
    $step_back() {
      let value7 = map(previous(this.history, this.beside, this.open), to_owned);
      if (value7 != null) {
        let room = value7;
        this.$show(room);
      } else if (value7 == null)
        this.$say("No earlier sidebar chat to open");
    }
    $kept() {
      return filter(this.host.get(KEPT), (room) => !is_empty(room));
    }
    $restore() {
      if (this.restored || is_empty(this.open))
        return;
      if (this.restored = !0, !this.host.boolean("persist_sidebar")) {
        this.host.remove(KEPT);
        return;
      }
      {
        let value8, room;
        if ((value8 = filter(this.$kept(), (room) => !equal(room, this.open)), value8 != null) && (room = value8, !0) && !open(room).$done())
          this.host.remove(KEPT);
      }
    }
    $beside_changed(change) {
      this.beside = filter(clone(change.room), (arg9) => change.split);
      {
        let value10 = clone(this.beside);
        if (value10 != null) {
          let room = value10;
          {
            let most = this.$most();
            if (remember(this.history, room, most), this.host.put(HISTORY, this.history), this.host.boolean("persist_sidebar"))
              this.host.put(KEPT, room);
          }
        } else if (value10 == null && (() => this.restored)())
          this.host.remove(KEPT);
        else if (value10 == null)
          ;
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.history = this.host.get(HISTORY) ?? [];
      {
        let value11, me;
        if ((value11 = this.host.ask("account.me", {}, "me"), value11 != null && has(value11, "ok")) && (me = value11.ok, !0))
          this.me = as_str(me?.id) ?? "";
      }
      {
        let value12, room;
        if ((value12 = this.host.ask("rooms.selected", {}, "selected"), value12 != null && has(value12, "ok")) && (room = value12.ok, !0))
          this.open = as_str(room?.id) ?? "";
      }
      this.$restore();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item13 of items(answers.replies)) {
        let tag = item13[0], reply = item13[1];
        {
          let value14, room;
          if (equal(tag, "selected") && (value14 = reply, has(value14, "ok")) && (room = value14.ok, !0))
            this.open = as_str(room?.id) ?? "", this.$restore();
        }
      }
      if (answers.touched() && !this.host.boolean("persist_sidebar"))
        this.host.remove(KEPT);
    }
    $event(_ctx, event) {
      {
        let value15 = event;
        if (value15?.kind === "room_selected")
          this.open = event.room ?? "", this.$restore();
        else if (value15?.kind != null && (() => (() => {
          let value16 = event.kind;
          if (typeof value16 === "string" && (() => equal(value16, "beside_change"))()) {
            let name = value16;
            return !0;
          } else
            return !1;
        })())()) {
          let change = BesideChange.read(event.payload);
          if (change != null)
            this.$beside_changed(change);
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value18 = input;
      if (value18?.kind === "menu" && (() => {
        let { action, target } = value18;
        return equal(action, "open");
      })()) {
        let { action, target } = value18;
        this.$show(target);
      } else if (value18?.kind === "menu" && (() => {
        let { action, target } = value18;
        return equal(action, "user");
      })()) {
        let { action, target } = value18;
        {
          let person = discord_id(target) ?? target;
          this.$show_person(person);
        }
      } else if (value18?.kind === "keybind" && (() => {
        let action = value18.action;
        return equal(action, "previous");
      })()) {
        let action = value18.action;
        this.$step_back();
      } else if (value18?.kind === "keybind" && (() => {
        let action = value18.action;
        return equal(action, "close");
      })()) {
        let action = value18.action;
        close().$call();
      }
    }
  }
  var plugin = new SidebarChat;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
