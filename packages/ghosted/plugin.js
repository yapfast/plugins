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

  // packages/ghosted/main.js
  var exports_main = {};
  __export(exports_main, {
    ACTION: () => ACTION,
    DM_PREFIX: () => DM_PREFIX,
    EXPIRE: () => EXPIRE,
    Ghost: () => Ghost,
    Ghosted: () => Ghosted,
    KEY: () => KEY,
    MOST: () => MOST,
    ago: () => ago,
    channel: () => channel,
    is_group: () => is_group,
    tooltip: () => tooltip
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/ghosted/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.ghosted",
    name: "Ghosted",
    version: "1.0.1",
    description: "A ghost button at the foot of the server rail counts the direct messages you haven't answered, and opens a list of them. A DM is a ghost while its last message is theirs: your reply clears it. Leave out bots and chosen people, only count recent conversations, and unghost a DM from its menu. A port of Equicord's Ghosted.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/ghosted",
    source: "https://github.com/yapfast/plugins/tree/main/packages/ghosted",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "menu",
        "event:message_create",
        "event:message_update"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "storage",
        "ui.modify",
        "channels.decorate"
      ]
    },
    rail_items: [
      {
        label: "Ghosted",
        action: "ghosts",
        icon: "eye-off"
      }
    ],
    menus: [
      {
        target: "group_dm",
        label: "Unghost",
        action: "unghost",
        icon: "eye"
      }
    ],
    settings: [
      {
        key: "h_who",
        type: "heading",
        label: "What counts as a ghost",
        description: "A direct message or group chat whose last message is someone else's. Your reply, or Unghost in its menu, clears it until they write again. Yapfast sees messages only while it runs, so a ghost is found when its message arrives."
      },
      {
        key: "ignore_bots",
        type: "bool",
        label: "Ignore bots",
        description: "DMs whose last message is from a bot never count.",
        default: !0
      },
      {
        key: "exclude_groups",
        type: "bool",
        label: "Exclude group DMs",
        description: "Group chats never count as ghosts, only one to one DMs.",
        default: !1
      },
      {
        key: "exempt_people",
        type: "person",
        multiple: !0,
        label: "Never ghost these people",
        description: "Their messages never count, in a DM or in a group chat."
      },
      {
        key: "max_inactive",
        type: "select",
        label: "Only count recent messages",
        description: "A message older than this no longer counts as a ghost.",
        default: "0",
        options: [
          {
            value: "0",
            label: "No limit"
          },
          {
            value: "3600000",
            label: "1 hour"
          },
          {
            value: "86400000",
            label: "1 day"
          },
          {
            value: "604800000",
            label: "1 week"
          },
          {
            value: "2592000000",
            label: "1 month"
          }
        ]
      },
      {
        key: "h_button",
        type: "heading",
        label: "The button"
      },
      {
        key: "show_indicator",
        type: "bool",
        label: "Show indicator",
        description: "The ghost button on the rail. Off takes it away; it also goes away by itself when nobody is waiting.",
        default: !0
      },
      {
        key: "icon",
        type: "select",
        label: "Button icon",
        default: "eye-off",
        options: [
          {
            value: "eye-off",
            label: "Hidden eye"
          },
          {
            value: "message",
            label: "Speech bubble"
          },
          {
            value: "smile",
            label: "Smile"
          },
          {
            value: "bell",
            label: "Bell"
          },
          {
            value: "bot",
            label: "Bot"
          }
        ]
      },
      {
        key: "badge",
        type: "bool",
        label: "Count on the button",
        description: "A badge with how many DMs are waiting.",
        default: !0
      },
      {
        key: "question_dot",
        type: "bool",
        label: "Dot for questions",
        description: "The button's dot lights while a waiting message has a question mark, as the original's orange ghost does.",
        default: !0
      },
      {
        key: "tooltip_names",
        type: "bool",
        label: "Name them in the tooltip",
        description: "Up to five names; more are counted.",
        default: !0
      },
      {
        key: "dm_marks",
        type: "bool",
        label: "Ghost beside each waiting DM",
        description: "A small hidden-eye badge after the name of every DM or group chat that is waiting on you, in the sidebar. A question lights it in the accent.",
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var call_send = call, call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var discord_room = (room) => call_value("", call("rooms.get", { room }));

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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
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

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  class BadgeImage {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    tooltip = "";
    static MAX = 24;
    static new_(src, tooltip) {
      return Object.assign(new BadgeImage, { src, tooltip: clip(tooltip.trim(), 120) });
    }
  }

  // kit/look.js
  function own_colour(code) {
    try {
      let hex = requireValue(strip_prefix(code.trim(), "#"));
      if (!bytes(hex).all((byte) => is_ascii_hexdigit(byte)))
        return;
      let rgb1;
      {
        let value2 = len(hex);
        if (value2 === 3)
          rgb1 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value2 === 6)
          rgb1 = hex;
        else if (value2 === 8)
          rgb1 = hex.slice(0, 6);
        else
          return;
      }
      return `#${rgb1.toLowerCase()}`;
    } catch (error) {
      return propagate(error);
    }
  }
  class MemberBadge {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    text = "";
    tone = "";
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    tooltip = "";
    static MAX_CHARS = 16;
    static new_(text, tone) {
      let tone4;
      if (contains(TONES, tone) || equal(tone, "danger"))
        tone4 = tone;
      else
        tone4 = "normal";
      return Object.assign(new MemberBadge, {
        text: clip(text.trim(), MemberBadge.MAX_CHARS),
        tone: tone4
      });
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    $tooltip(words) {
      return this.tooltip = clip((lines(words).next() ?? "").trim(), 120), this;
    }
    static pictures(images) {
      return Object.assign(new MemberBadge, {
        tone: "normal",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    $into_answer() {
      if (is_empty(this.text) && is_empty(this.icon) && is_empty(this.images))
        return;
      else
        return ok(this);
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

  // kit/rail.js
  class PlaceMark {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.id))
        delete result.id;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (this.name == null)
        delete result.name;
      if (this.icon == null)
        delete result.icon;
      if (this.unread == null)
        delete result.unread;
      if (this.colour == null)
        delete result.colour;
      if (this.order == null)
        delete result.order;
      return result;
    }
    place = "";
    id = "";
    badges = [];
    tooltip = void 0;
    hidden = !1;
    name = void 0;
    icon = void 0;
    unread = void 0;
    colour = void 0;
    order = void 0;
    static BADGES = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static on(spot, id) {
      return Object.assign(new PlaceMark, {
        place: enumName(spot),
        id: (() => {
          if (equal(spot, "Home"))
            return "";
          else
            return id.trim();
        })()
      });
    }
    static server(id) {
      return PlaceMark.on("Server", id);
    }
    static folder(id) {
      return PlaceMark.on("Folder", id);
    }
    static home() {
      return PlaceMark.on("Home", "");
    }
    static rail_item(action) {
      return PlaceMark.on("RailItem", action);
    }
    static friend(person) {
      return PlaceMark.on("Friend", person);
    }
    $badge(badge) {
      {
        let value1, value;
        if (len(this.badges) < PlaceMark.BADGES && (value1 = badge.$into_answer(), value1 != null) && (value = value1, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(PlaceMark.TOOLTIP_LINES)), words2 = clip(lines2.join(`
`), PlaceMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words2) ? words2 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $name(name) {
      let name3 = clip(name.trim(), PlaceMark.NAME_CHARS);
      return this.name = !is_empty(name3) ? name3 : void 0, this;
    }
    $icon(icon) {
      let icon4 = icon.trim();
      if (starts_with(icon4, "https://") && len(icon4) <= 512 || is_icon(icon4))
        this.icon = icon4;
      return this;
    }
    $unread(unread) {
      return this.unread = unread, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $changes_the_list() {
      return this.hidden || this.name != null || this.icon != null || this.unread != null || this.colour != null || this.order != null;
    }
    $is_empty() {
      return is_empty(this.badges) && this.tooltip == null && !this.$changes_the_list();
    }
    $request() {
      return Request.new_("ui.mark_place", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // kit/rows.js
  function clear2(room) {
    let value1 = room;
    if (value1 != null) {
      let room2 = value1;
      return Request.new_("ui.clear_rows", { room: room2 });
    } else if (value1 == null)
      return Request.new_("ui.clear_rows", {});
  }
  class Button {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.label))
        delete result.label;
      return result;
    }
    id = "";
    icon = "";
    label = "";
  }

  class RowMark {
    toJSON() {
      let result = { ...this };
      if (this.person == null)
        delete result.person;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (is_empty(this.buttons))
        delete result.buttons;
      if (this.order == null)
        delete result.order;
      if (this.name == null)
        delete result.name;
      if (this.line == null)
        delete result.line;
      if (this.colour == null)
        delete result.colour;
      if (!this.muted)
        delete result.muted;
      if (this.section == null)
        delete result.section;
      if (this.section_colour == null)
        delete result.section_colour;
      return result;
    }
    room = "";
    person = void 0;
    badges = [];
    tooltip = void 0;
    hidden = !1;
    buttons = [];
    order = void 0;
    name = void 0;
    line = void 0;
    colour = void 0;
    muted = !1;
    section = void 0;
    section_colour = void 0;
    static BADGES = 3;
    static BUTTONS = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static LINE_CHARS = 128;
    static SECTION_CHARS = 32;
    static room(room) {
      return Object.assign(new RowMark, { room: room.trim() });
    }
    static person(room, person) {
      return Object.assign(new RowMark, { room: room.trim(), person: person.trim() });
    }
    $badge(badge) {
      {
        let value3, value;
        if (len(this.badges) < RowMark.BADGES && (value3 = badge.$into_answer(), value3 != null) && (value = value3, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(RowMark.TOOLTIP_LINES)), words4 = clip(lines2.join(`
`), RowMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words4) ? words4 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $button(id, icon, label) {
      let id5 = id.trim();
      if (!is_empty(id5) && len(this.buttons) < RowMark.BUTTONS)
        this.buttons = append(this.buttons, Object.assign(new Button, { id: id5, icon: icon.trim(), label: clip(label.trim(), 60) }));
      return this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $name(name) {
      let name6 = clip(name.trim(), RowMark.NAME_CHARS);
      return this.name = !is_empty(name6) ? name6 : void 0, this;
    }
    $line(line) {
      let line7 = clip((lines(line).next() ?? "").trim(), RowMark.LINE_CHARS);
      return this.line = !is_empty(line7) ? line7 : void 0, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $muted(muted) {
      return this.muted = muted, this;
    }
    $section(section) {
      let section8 = clip((lines(section).next() ?? "").trim(), RowMark.SECTION_CHARS);
      return this.section = !is_empty(section8) ? section8 : void 0, this;
    }
    $section_colour(colour) {
      return this.section_colour = own_colour(colour), this;
    }
    $request() {
      return Request.new_("ui.mark_row", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/ghosted/main.js
  var ACTION = "ghosts", KEY = "ghosts", EXPIRE = "expire", DM_PREFIX = "discord:@me:", MOST = 200;
  function tooltip(names) {
    let value1 = len(names);
    if (value1 === 0)
      return "No Ghosted Users";
    else if (value1 >= 1 && value1 <= 5)
      return names.join(", ");
    else
      return `${value1} Ghosted Users`;
  }
  function ago(now, at) {
    let minutes = Math.trunc(saturating_sub(now, at) / 60000), value3 = (() => {
      let value2 = minutes;
      if (value2 >= 0 && value2 <= 59)
        return [Math.max(minutes, 1), "min"];
      else if (value2 >= 60 && value2 <= 1439)
        return [Math.trunc(minutes / 60), "hour"];
      else
        return [Math.trunc(minutes / 1440), "day"];
    })(), n = value3[0], unit = value3[1], plural4;
    if (equal(unit, "min") || equal(n, 1))
      plural4 = "";
    else
      plural4 = "s";
    return `${n} ${unit}${plural4} ago`;
  }
  function is_group(room) {
    return is_some_and(ok(discord_room(room)), (view) => view.group);
  }
  function channel(room) {
    return rsplit(room, ":").next() ?? room;
  }

  class Ghost {
    room = "";
    person = "";
    name = "";
    avatar = "";
    message = "";
    at = 0;
    question = !1;
  }

  class Ghosted {
    host = new Host;
    ghosts = [];
    loaded = !1;
    shown = void 0;
    badged = [];
    $load() {
      if (!this.loaded)
        this.ghosts = this.host.get(KEY) ?? [], this.loaded = !0;
    }
    $save() {
      this.host.put(KEY, this.ghosts);
    }
    $limit() {
      return parse(this.host.string("max_inactive")) ?? 0;
    }
    $exempt(person) {
      let value5 = this.host.setting("exempt_people");
      if (value5 != null && Array.isArray(value5))
        return iter(value5).filter_map(as_str).any((one) => equal(one, person));
      else if (value5 != null && typeof value5 === "string")
        return equal(value5, person);
      else
        return !1;
    }
    $expire(now) {
      let limit = this.$limit();
      if (equal(limit, 0) || equal(now, 0))
        return !1;
      let before = len(this.ghosts);
      return retain(this.ghosts, (ghost) => saturating_sub(now, ghost.at) <= limit), !equal(len(this.ghosts), before);
    }
    $mark() {
      if (is_empty(this.ghosts) || !this.host.boolean("show_indicator"))
        return PlaceMark.rail_item(ACTION).$hidden(!0);
      let mark = PlaceMark.rail_item(ACTION).$icon(this.host.string("icon")).$unread(this.host.boolean("question_dot") && iter(this.ghosts).any((g) => g.question));
      if (this.host.boolean("badge") && !is_empty(this.ghosts))
        mark = mark.$badge(MemberBadge.new_(to_string(len(this.ghosts)), "accent"));
      let names = collect(map(iter(this.ghosts), (g) => as_str(g.name))), words6;
      if (this.host.boolean("tooltip_names") || is_empty(names))
        words6 = tooltip(names);
      else
        words6 = `${len(names)} Ghosted Users`;
      return mark.$tooltip(clip(words6, 190));
    }
    $draw() {
      let mark = this.$mark(), now = clone(mark.$request().payload);
      if (equal(this.shown, now))
        return;
      mark.$send(), this.shown = now;
    }
    $mark_rows() {
      let wanted7;
      if (this.host.boolean("dm_marks"))
        wanted7 = collect(map(iter(this.ghosts), (ghost) => [clone(ghost.room), ghost.question]));
      else
        wanted7 = [];
      for (let item8 of items(take(this.badged, (next) => this.badged = next))) {
        let room = item8;
        if (!iter(wanted7).any((arg9) => {
          let wanted10 = arg9[0];
          return equal(wanted10, room);
        }))
          clear2(room).$done();
      }
      for (let item11 of items(wanted7)) {
        let room = item11[0], question = item11[1], tone12;
        if (question)
          tone12 = "accent";
        else
          tone12 = "muted";
        if (RowMark.room(room).$badge(MemberBadge.new_("", tone12).$icon("eye-off")).$tooltip((() => {
          if (question)
            return "Waiting on you, and it asks something";
          else
            return "Waiting on you";
        })()).$send())
          this.badged = append(this.badged, clone(room));
      }
    }
    $changed() {
      this.$save(), this.$draw(), this.$mark_rows(), this.$arm();
    }
    $arm() {
      if (this.$limit() > 0 && !is_empty(this.ghosts))
        timers_after(60000, EXPIRE);
    }
    $remove(room) {
      let before = len(this.ghosts);
      return retain(this.ghosts, (ghost) => !equal(ghost.room, room)), !equal(len(this.ghosts), before);
    }
    $message(event, edited) {
      let value13 = map(filter(event.room, (room) => starts_with(room, DM_PREFIX)), to_owned);
      if (value13 == null)
        return;
      let room = value13, value14 = message(event);
      if (value14 == null)
        return;
      let message2 = value14;
      this.$load();
      let group = !edited && this.host.boolean("exclude_groups") && is_group(room);
      if (edited) {
        let question = contains(message2.body, "?");
        {
          let value15, ghost;
          if ((value15 = find(iter(this.ghosts), (g) => equal(g.room, room) && equal(g.message, message2.id) && !equal(g.question, question)), value15 != null) && (ghost = value15, !0))
            ghost.question = question, this.$changed();
        }
        return;
      }
      let gone16;
      if (event.own || message2.author.own)
        gone16 = this.$remove(room);
      else if (group || this.host.boolean("ignore_bots") && message2.author.bot || this.$exempt(message2.author.id))
        gone16 = this.$remove(room);
      else {
        let ghost = Object.assign(new Ghost, {
          room: clone(room),
          person: clone(message2.author.id),
          name: otherwise(filter(clone(message2.author.display_name), (n) => !is_empty(n)), () => clone(message2.author.name)),
          avatar: clone(message2.author.avatar) ?? "",
          message: clone(message2.id),
          at: (() => {
            if (message2.at > 0)
              return message2.at;
            else
              return event.at;
          })(),
          question: contains(message2.body, "?")
        });
        if (this.$remove(room), this.ghosts = append(this.ghosts, ghost), len(this.ghosts) > MOST)
          remove(this.ghosts, 0);
        gone16 = !0;
      }
      if (gone16) {
        let now = event.at;
        this.$expire(now), this.$changed();
      }
    }
    $list() {
      let now = now_ms();
      if (this.$expire(now))
        this.$changed();
      let rows = [row([title(`Ghosted Users (${len(this.ghosts)})`)])];
      if (is_empty(this.ghosts))
        rows = append(rows, row([
          empty_state("smile", "No ghosts here!", "Every DM you have heard from has your answer.")
        ])), rows = append(rows, dialog_buttons(void 0, ["close", "Close"], "primary"));
      else {
        for (let item17 of items(this.ghosts)) {
          let ghost2 = item17, id = channel(ghost2.room), sub18;
          if (ghost2.question)
            sub18 = `Asked something, ${ago(now, ghost2.at)}`;
          else
            sub18 = ago(now, ghost2.at);
          rows = append(rows, row([
            list_row(ghost2.avatar, ghost2.name, sub18, !0, [
              button(`open.${id}`, "Open"),
              ghost(`clear.${id}`, "Clear")
            ])
          ]));
        }
        rows = append(rows, dialog_buttons(["close", "Close"], ["clear_all", "Clear all"], "primary"));
      }
      dialog(tree(rows));
    }
    $room_of(id) {
      return map(find(iter(this.ghosts), (g) => equal(channel(g.room), id)), (g) => clone(g.room));
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), this.host.read_all(), this.$load(), this.$expire(now_ms()))
        this.$save();
      this.$draw(), this.$arm();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$load(), this.$expire(now_ms()), this.shown = void 0, this.$draw();
    }
    $event(_ctx, event) {
      {
        let value19 = as_str(event.kind);
        if (value19 === "message_create")
          this.$message(event, !1);
        else if (value19 === "message_update")
          this.$message(event, !0);
      }
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, EXPIRE)) {
        if (this.$load(), this.$expire(now_ms()))
          this.$save(), this.$draw();
        this.$arm();
      }
      return;
    }
    $input(_ctx, input) {
      this.$load();
      {
        let value20 = input;
        if (value20?.kind === "menu" && (() => {
          let action = value20.action;
          return equal(action, ACTION);
        })()) {
          let action = value20.action;
          this.$list();
        } else if (value20?.kind === "menu" && (() => {
          let { action, target } = value20;
          return equal(action, "unghost");
        })()) {
          let { action, target } = value20;
          if (this.$remove(target))
            this.$changed(), toast_icon("Unghosted", "eye");
          else
            toast_icon("Nobody is waiting on this conversation", "smile");
        } else if (value20?.kind === "widget" && (() => {
          let { slot, id } = value20;
          return equal(slot, "dialog");
        })()) {
          let { slot, id } = value20;
          if (equal(id, "close"))
            clear_slot("dialog");
          else if (equal(id, "clear_all"))
            this.ghosts = clear(this.ghosts), this.$changed(), this.$list();
          else {
            let channel22 = strip_prefix(id, "clear.");
            if (channel22 != null) {
              {
                let room = this.$room_of(channel22);
                if (room != null)
                  this.$remove(room), this.$changed();
              }
              this.$list();
            } else {
              let value24, channel25, value26, room;
              if ((value24 = strip_prefix(id, "open."), value24 != null) && (channel25 = value24, !0) && (value26 = this.$room_of(channel25), value26 != null) && (room = value26, !0))
                clear_slot("dialog"), post("discord.open_room", { room });
            }
          }
        }
      }
    }
  }
  var plugin = new Ghosted;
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
