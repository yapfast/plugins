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

  // packages/ping-notifications/main.js
  var exports_main = {};
  __export(exports_main, {
    KEEP_MS: () => KEEP_MS,
    Ping: () => Ping,
    plain: () => plain,
    readable: () => readable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/ping-notifications/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.ping-notifications",
    name: "Ping Notifications",
    version: "1.0.1",
    description: "The original's card in Yapfast for DMs and mentions while you're in the app (the author's avatar, who wrote where, and the message), with mentions, channels, roles and emoji as readable words. Yapfast already sends a desktop notification for DMs and mentions while you're away, so this draws no system notification. A port of Equicord's PingNotifications. Similar: Toast Notifications.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/ping-notifications",
    source: "https://github.com/yapfast/plugins/tree/main/packages/ping-notifications",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:message_create",
        "event:room_selected",
        "event:app_focus"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "people.read"
      ]
    },
    settings: [
      {
        key: "friends",
        type: "bool",
        label: "Friends",
        default: !1,
        description: "Notify when friends send messages in servers"
      },
      {
        key: "mentions",
        type: "bool",
        label: "Mentions",
        default: !0,
        description: "Notify when someone @mentions you directly"
      },
      {
        key: "dms",
        type: "bool",
        label: "Dms",
        default: !0,
        description: "Notify for direct messages (DMs)"
      },
      {
        key: "when_away",
        type: "bool",
        label: "Also while Yapfast isn't in front",
        default: !1,
        description: "Yapfast's own desktop notification already covers DMs and mentions then; on, the card shows as well"
      },
      {
        key: "show_in_active",
        type: "bool",
        label: "Show In Active",
        default: !1,
        description: "Show notifications even for currently active channel"
      },
      {
        key: "ignore_muted",
        type: "bool",
        label: "Ignore Muted",
        default: !0,
        description: "Skip notifications from muted servers, channels, or users"
      },
      {
        key: "length",
        type: "integer",
        label: "Characters of the message shown",
        default: 200,
        min: 40,
        max: 2000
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
  var unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);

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
  var room_parts = discord_room_parts;
  var server_id = discord_server_id;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

  // kit/ui.js
  function tree(rows) {
    return { rows: collect(iter(rows)) };
  }
  function row(cells) {
    return { cells: collect(iter(cells)) };
  }
  function divider() {
    return { kind: "divider" };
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

  // packages/ping-notifications/stack.js
  var AVATAR = 40;
  function picture(address) {
    return filter(address, (address1) => starts_with(address1, "https://")) ?? "";
  }

  class Entry {
    n = 0;
    at = 0;
    shown = new Shown;
    room = "";
    message = "";
  }

  class Shown {
    header = void 0;
    picture = "";
    name = "";
    line = "";
    static new_(avatar, name, line) {
      return Object.assign(new Shown, {
        header: void 0,
        picture: picture(avatar),
        name,
        line
      });
    }
    static card(avatar, title, line) {
      return Shown.new_(avatar, title, line);
    }
  }

  class Stack {
    entries = [];
    next = 0;
    names = Object.create(null);
    servers = Object.create(null);
    servers_asked = !1;
    servers_answered = !1;
    $room_name(room) {
      return get(this.names, room);
    }
    $remember_servers(answer) {
      for (let item2 of items(iter(as_array(answer)))) {
        let server = item2;
        {
          let value3, id, name;
          if ((value3 = [as_str(server?.id), as_str(server?.name)], value3[0] != null && value3[1] != null) && (id = value3[0], !0) && (name = value3[1], !0)) {
            let id4 = server_id(id);
            insert(this.servers, id4, [name, picture(as_str(server?.icon))]);
          }
        }
      }
    }
    $server_of(room) {
      try {
        let server = requireValue(room_parts(room))[0];
        return get(this.servers, server);
      } catch (error) {
        return propagate(error);
      }
    }
    $remember_room(room, name) {
      if (len(this.names) > 400)
        this.names = clear(this.names);
      insert(this.names, room, name);
    }
    $push(at, shown, room, message, most) {
      this.next += 1, this.entries = append(this.entries, Object.assign(new Entry, { n: this.next, at, shown, room, message }));
      let over = saturating_sub(len(this.entries), Math.max(most, 1));
      drain(this.entries, range(0, over));
    }
    $clear() {
      this.entries = clear(this.entries);
    }
    $draw(now, keep_ms) {
      if (retain(this.entries, (entry) => saturating_sub(now, entry.at) < keep_ms), is_empty(this.entries)) {
        clear_slot("toast");
        return;
      }
      let rows = [];
      for (let item6 of items(this.entries)) {
        let entry = item6, shown = entry.shown;
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let sub7;
        {
          let value8 = shown.header;
          if (value8 != null && (() => {
            let words = value8[1];
            return !is_empty(shown.line);
          })())
            sub7 = `${value8[1]}
${shown.line}`;
          else if (value8 != null) {
            let words = value8[1];
            sub7 = clone(words);
          } else if (value8 == null)
            sub7 = clone(shown.line);
        }
        let message = list_choice(`open.${entry.n}`, shown.picture, shown.name, sub7, !0, !1);
        message.width = AVATAR, rows = append(rows, row([message]));
      }
      set_slot("toast", tree(rows));
    }
    $open(id) {
      let value9 = and_then(strip_prefix(id, "open."), (n) => ok(parse(n)));
      if (value9 == null)
        return !1;
      let n = value9;
      {
        let value10, entry;
        if ((value10 = find(iter(this.entries), (entry) => equal(entry.n, n) && !is_empty(entry.room)), value10 != null) && (entry = value10, !0))
          post("messages.jump_to", { room: entry.room, message: entry.message });
      }
      return !0;
    }
  }

  // packages/ping-notifications/main.js
  var KEEP_MS = 5500;
  function plain(id) {
    return discord_id(id) ?? id;
  }
  function readable(body, name_of) {
    let out = "", rest = body;
    {
      let value1, open;
      while ((value1 = find(rest, "<"), value1 != null) && (open = value1, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0), value2 = find(after, ">");
        if (value2 == null)
          return out += rest.slice(open, void 0), out;
        let close = value2, inner = after.slice(0, close), words3;
        {
          let id = strip_prefix(inner, "@&");
          if (id != null)
            words3 = is_snowflake(id) ? (() => "@role")() : void 0;
          else {
            let value5, id;
            if ((value5 = otherwise(strip_prefix(inner, "@!"), () => strip_prefix(inner, "@")), value5 != null) && (id = value5, !0))
              words3 = is_snowflake(id) ? (() => `@${otherwise(name_of(id), () => "someone")}`)() : void 0;
            else {
              let stamp = strip_prefix(inner, "t:");
              if (stamp != null)
                words3 = is_some_and(split(stamp, ":").next(), (n) => !is_empty(n) && bytes(n).all((b) => is_ascii_digit(b) || equal(b, 45))) ? (() => "a date")() : void 0;
              else {
                let id = strip_prefix(inner, "#");
                if (id != null)
                  words3 = is_snowflake(id) ? (() => "#channel")() : void 0;
                else {
                  let emoji = otherwise(strip_prefix(inner, "a:"), () => strip_prefix(inner, ":"));
                  words3 = map(filter(and_then(emoji, (e) => split_once(e, ":")), (arg9) => {
                    let id = arg9[1];
                    return is_snowflake(id);
                  }), (arg8) => `:${arg8[0]}:`);
                }
              }
            }
          }
        }
        {
          let value10 = words3;
          if (value10 != null)
            out += value10;
          else if (value10 == null)
            out += rest.slice(open, open + close + 2);
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }

  class Ping {
    host = new Host;
    stack = new Stack;
    room = "";
    focused = !1;
    names = Object.create(null);
    friends = [];
    muted_servers = [];
    muted_channels = [];
    asked_at = 0;
    $refresh() {
      let now = now_ms();
      if (!equal(this.asked_at, 0) && saturating_sub(now, this.asked_at) < 60000)
        return;
      this.asked_at = Math.max(now, 1);
      {
        let value12, answer;
        if (this.host.boolean("friends") && (value12 = this.host.ask("people.friends", {}, "friends"), value12 != null) && (answer = value12, !0))
          this.$answer("friends", answer);
      }
      {
        let value13, answer;
        if (this.host.boolean("ignore_muted") && (value13 = this.host.ask("servers.list", {}, "servers"), value13 != null) && (answer = value13, !0))
          this.$answer("servers", answer);
      }
    }
    $answer(tag, answer) {
      let value14 = answer;
      if (!(has(value14, "ok") && Array.isArray(value14.ok)))
        return;
      let items = value14.ok;
      {
        let value15 = tag;
        if (value15 === "friends")
          this.friends = unique(map(iter(items).filter_map((person) => as_str(person?.id)), plain));
        else if (value15 === "servers")
          this.muted_servers = unique(map(filter(iter(items), (server) => equal(server?.muted, !0)).filter_map((server) => as_str(server?.id)), to_owned)), this.muted_channels = unique(iter(items).flat_map((server) => clone(as_array(server?.muted_channels)) ?? []).filter_map((channel) => map(as_str(channel), to_owned)));
      }
    }
    $muted(room) {
      let value16 = room_parts(room);
      if (value16 == null)
        return !1;
      let server = value16[0], channel = value16[1];
      return contains(this.muted_servers, server) || contains(this.muted_channels, channel);
    }
    $input(_ctx, input) {
      let value17 = input;
      if (value17?.kind === "widget") {
        let id = value17.id;
        this.stack.$open(id);
      } else if (value17?.kind === "dismissed")
        this.stack.$clear();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.focused = !0, this.$refresh();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item18 of items(answers.replies)) {
        let tag = item18[0], answer = item18[1];
        this.$answer(tag, answer);
      }
      if (iter(answers.settings).any((key) => equal(key, "friends") || equal(key, "ignore_muted")))
        this.asked_at = 0, this.$refresh();
    }
    $event(_ctx, event) {
      {
        let value19 = event;
        if (value19?.kind === "room_selected")
          this.room = event.room ?? "", this.$refresh();
        else if (value19?.kind === "message_create") {
          let value20 = message(event);
          if (value20 == null)
            return;
          let message2 = value20;
          if (insert(this.names, clone(message2.author.id), clone(message2.author.name)), message2.author.own || event.own)
            return;
          if (!this.focused && !this.host.boolean("when_away"))
            return;
          let direct = is_dm(message2.room);
          if (this.host.boolean("ignore_muted") && this.$muted(message2.room))
            return;
          let friend = !direct && this.host.boolean("friends") && contains(this.friends, plain(message2.author.id));
          if (!(message2.mentions_me && this.host.boolean("mentions") || friend || direct && this.host.boolean("dms")) || equal(message2.room, this.room) && !this.host.boolean("show_in_active"))
            return;
          let place21;
          {
            let value22 = this.host.ask("rooms.get", { room: message2.room }, "room");
            if (value22 != null && has(value22, "ok")) {
              let room = value22.ok;
              place21 = map(as_str(room?.name), to_owned);
            } else
              place21 = void 0;
          }
          let theirs = (name) => equal(name, message2.author.name) || equal(message2.author.display_name, as_str(name)), place23 = otherwise(filter(place21, (name) => !is_empty(name) && !(direct && theirs(name))), () => "DM"), names = this.names, body = readable(message2.body, (id) => clone(get(names, id))), most = integer(Math.max(this.host.integer("length"), 20)), shown = clip(body, most), shown24;
          if (is_empty(shown) && !is_empty(message2.attachments))
            shown24 = "sent an attachment";
          else
            shown24 = shown;
          let title = `${message2.author.display_name ?? message2.author.name} in ${place23}`, card = Shown.card(message2.author.avatar, title, shown24), now = now_ms();
          this.stack.$push(now, card, message2.room, message2.id, 3), this.stack.$draw(now, KEEP_MS);
        } else if ((() => equal(to_string(event.kind), "app_focus"))())
          this.focused = as_bool(event.payload?.focused) ?? !0;
      }
      return;
    }
  }
  var plugin = new Ping;
  register({
    input(input) {
      plugin.$input(input, input);
    },
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
