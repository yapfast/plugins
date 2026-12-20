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

  // packages/hide-servers/main.js
  var exports_main = {};
  __export(exports_main, {
    BUTTON: () => BUTTON,
    HideServers: () => HideServers,
    SECTIONS: () => SECTIONS,
    SERVERS: () => SERVERS,
    Server: () => Server,
    count: () => count,
    folder_of: () => folder_of,
    hidden_count: () => hidden_count,
    rows: () => rows,
    server_of: () => server_of,
    servers_of: () => servers_of,
    set_in: () => set_in
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/hide-servers/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.hide-servers",
    name: "Hide Servers",
    version: "1.0.1",
    description: "Hide servers and folders from the server rail with a right click (Hide server, Hide folder). A Hidden servers button at the foot of the rail shows how many are hidden and brings them back one by one or all at once. A port of Equicord's HideServers and BetterDiscord's ServerHider.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/hide-servers",
    source: "https://github.com/yapfast/plugins/tree/main/packages/hide-servers",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "storage",
        "ui.modify"
      ]
    },
    menus: [
      {
        target: "server",
        icon: "eye-off",
        label: "Hide server",
        action: "hide_server"
      },
      {
        target: "server_header",
        icon: "eye-off",
        label: "Hide server",
        action: "hide_server"
      },
      {
        target: "folder",
        icon: "eye-off",
        label: "Hide folder",
        action: "hide_folder"
      }
    ],
    settings: [
      {
        key: "show_indicator",
        type: "bool",
        label: "Show how many are hidden on the button",
        description: "The Hidden servers button at the foot of the rail carries the count and says it on hover. Off takes the button away too; hidden servers can still be shown again from this plugin's settings page.",
        default: !0
      },
      {
        key: "tell_me",
        type: "bool",
        label: "Say so when you hide something",
        description: "A short note saying what was hidden and where to find it again.",
        default: !0
      }
    ],
    limits: {
      memory_pages: 48
    },
    rail_items: [
      {
        label: "Hidden servers",
        action: "hidden",
        icon: "eye-off"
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var from = to_owned;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
  }
  function setting_with(label, description, controls) {
    return {
      kind: "setting",
      text: clip(label, 200),
      description: clip(description, 600),
      cells: collect(iter(controls))
    };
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
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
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
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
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

  // kit/folders.js
  function folders() {
    return Request.new_("servers.folders", {});
  }
  function read(answer_) {
    return answer(answer_);
  }
  function servers(list) {
    return collect(iter(list).flat_map((e) => map(iter(e.servers), as_str)));
  }
  function folder_of_target(target) {
    return filter(strip_prefix(target.trim(), "discord-folder:"), (id) => !is_empty(id));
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

  // kit/rail.js
  function clear2(spot, id) {
    let payload = Object.create(null);
    if (insert(payload, "place", from(enumName(spot))), !equal(spot, "Home"))
      insert(payload, "id", from(id));
    return Request.new_("ui.clear_places", payload);
  }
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

  // packages/hide-servers/main.js
  var SERVERS = "servers", BUTTON = "hidden", SECTIONS = [["The button and the notes", ["show_indicator", "tell_me"]]];
  function server_of(target) {
    return server_id(target.trim());
  }
  function folder_of(target) {
    return otherwise(folder_of_target(target), () => target.trim());
  }
  function set_in(list, id, on) {
    let at = iter(list).position((x) => equal(x, id));
    {
      let value1 = [on, at];
      if (value1[0] === !0 && value1[1] == null)
        return list = append(list, id), !0;
      else if (value1[0] === !1 && value1[1] != null) {
        let at2 = value1[1];
        return remove(list, at2), !0;
      } else
        return !1;
    }
  }
  function hidden_count(servers, hidden, hidden_folders, rail) {
    let in_hidden_folder = (id) => iter(rail).any((e) => iter(e.servers).any((s) => equal(s, id)) && is_some_and(and_then(e.folder, (f) => f.id), (f) => contains(hidden_folders, f)));
    return filter(iter(servers), (s) => contains(hidden, s.id) || in_hidden_folder(s.id)).count();
  }
  function rows(servers2, hidden, hidden_folders, rail) {
    let out = [];
    for (let item3 of items(rail)) {
      let entry = item3, value4 = entry.folder;
      if (value4 == null)
        continue;
      let folder = value4, value5 = filter(folder.id, (id) => contains(hidden_folders, id));
      if (value5 == null)
        continue;
      let id = value5, name = otherwise(filter(clone(folder.name), (n) => !is_empty(n)), () => "Folder");
      out = append(out, {
        variant: "Folder",
        ...{ id: clone(id), name, servers: len(entry.servers) }
      });
    }
    let order6;
    if (is_empty(rail))
      order6 = collect(map(iter(servers2), (s) => as_str(s.id)));
    else
      order6 = servers(rail);
    let listed = collect(filter(iter(servers2), (s) => contains(hidden, s.id)));
    sort_by_key(listed, (s) => iter(order6).position((id) => equal(id, s.id)) ?? MAX);
    for (let item7 of items(listed)) {
      let server = item7;
      out = append(out, {
        variant: "Server",
        ...{ id: clone(server.id), name: clone(server.name), icon: clone(server.icon) }
      });
    }
    return out;
  }
  function servers_of(answer) {
    try {
      let value8 = answer;
      if (!(has(value8, "ok") && Array.isArray(value8.ok)))
        return;
      let list = value8.ok;
      return collect(iter(list).filter_map((s) => {
        try {
          return Object.assign(new Server, {
            id: requireValue(as_str(s?.id)),
            name: as_str(s?.name) ?? "",
            icon: as_str(s?.icon) ?? ""
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function count(n) {
    if (equal(n, 1))
      return "1 server";
    else
      return `${n} servers`;
  }

  class Server {
    id = "";
    name = "";
    icon = "";
  }

  class HideServers {
    host = new Host;
    servers = [];
    hidden_servers = [];
    hidden_folders = [];
    marked = [];
    page_open = !1;
    dialog_open = !1;
    $rail() {
      return read(folders().$call()) ?? [];
    }
    $load() {
      this.hidden_servers = this.host.get("hidden_servers") ?? [], this.hidden_folders = this.host.get("hidden_folders") ?? [];
    }
    $save() {
      let value9 = [clone(this.hidden_servers), clone(this.hidden_folders)], servers = value9[0], folders = value9[1];
      this.host.put("hidden_servers", servers), this.host.put("hidden_folders", folders);
    }
    $ask_servers() {
      let answer = this.host.ask("servers.list", {}, SERVERS);
      if (answer != null)
        this.$listed(answer);
    }
    $listed(answer) {
      let list = servers_of(answer);
      if (list != null)
        this.servers = list, this.$apply(), this.$redraw();
    }
    $apply() {
      let wanted = collect(map(iter(this.hidden_servers), (id) => ["Server", clone(id)]).chain(map(iter(this.hidden_folders), (id) => ["Folder", clone(id)])));
      for (let item12 of items(take(this.marked, (next) => this.marked = next))) {
        let spot = item12[0], id = item12[1];
        if (!contains(wanted, [spot, clone(id)]))
          clear2(spot, id).$done();
      }
      for (let item13 of items(wanted)) {
        let spot = item13[0], id = item13[1];
        if (spot === "Folder")
          PlaceMark.folder(id).$hidden(!0).$send();
        else
          PlaceMark.server(id).$hidden(!0).$send();
      }
      this.marked = wanted;
      let n = hidden_count(this.servers, this.hidden_servers, this.hidden_folders, this.$rail());
      if (n > 0 && this.host.boolean("show_indicator"))
        PlaceMark.rail_item(BUTTON).$badge(MemberBadge.new_(to_string(n), "accent")).$tooltip(`${count(n)} hidden`).$send();
      else
        PlaceMark.rail_item(BUTTON).$hidden(!0).$send();
    }
    $name_of(id) {
      return otherwise(filter(map(find(iter(this.servers), (s) => equal(s.id, id)), (s) => clone(s.name)), (n) => !is_empty(n)), () => "The server");
    }
    $is_open(id) {
      let value15 = this.host.ask("rooms.selected", {}, "selected");
      if (value15 != null && has(value15, "ok")) {
        let room = value15.ok;
        return is_some_and(as_str(room?.server), (server) => equal(server_id(server), id));
      } else
        return !1;
    }
    $say(words) {
      if (this.host.boolean("tell_me"))
        toast_icon(words, "eye-off");
    }
    $hide_server(target) {
      let id = server_of(target);
      if (is_empty(id) || !set_in(this.hidden_servers, id, !0))
        return;
      this.$save(), this.$apply(), this.$redraw();
      let name = this.$name_of(id), words16;
      if (this.$is_open(id))
        words16 = `${name} is hidden. It leaves the rail when you open another server; Hidden servers, at the foot of the rail, brings it back.`;
      else
        words16 = `${name} is hidden. Hidden servers, at the foot of the rail, brings it back.`;
      this.$say(words16);
    }
    $hide_folder(target) {
      let id = folder_of(target);
      if (is_empty(id) || !set_in(this.hidden_folders, id, !0))
        return;
      this.$save(), this.$apply(), this.$redraw(), this.$say("The folder and its servers are hidden. Hidden servers, at the foot of the rail, brings them back.");
    }
    $show(id, folder) {
      let changed17;
      if (folder)
        changed17 = set_in(this.hidden_folders, id, !1);
      else
        changed17 = set_in(this.hidden_servers, id, !1);
      if (changed17)
        this.$save(), this.$apply(), this.$redraw();
    }
    $show_all() {
      if (is_empty(this.hidden_servers) && is_empty(this.hidden_folders))
        return;
      this.hidden_servers = clear(this.hidden_servers), this.hidden_folders = clear(this.hidden_folders), this.$save(), this.$apply(), this.$redraw(), this.$say("Every server and folder is back on the rail.");
    }
    $list() {
      let shown = rows(this.servers, this.hidden_servers, this.hidden_folders, this.$rail());
      if (is_empty(shown))
        return [
          row([
            empty_state("eye", "Nothing is hidden", "Right-click a server or folder on the rail and choose Hide.")
          ])
        ];
      return collect(map(iter(shown), (item) => {
        let value18 = item;
        if (value18?.variant === "Folder") {
          let { id, name, servers } = value18;
          return row([
            list_row("", name, `Folder, ${count(servers)}`, !1, [
              small(secondary(`f.${id}`, "Show"))
            ])
          ]);
        } else if (value18?.variant === "Server") {
          let { id, name, icon } = value18;
          return row([
            list_row(icon, name, "", !1, [small(secondary(`s.${id}`, "Show"))])
          ]);
        }
      }));
    }
    $page() {
      let rows19 = [
        row([
          muted("Servers and folders you hide leave the rail. Yapfast keeps the server you have open and the one your call is in on it.")
        ])
      ];
      rows19 = append(rows19, row([caption("Hidden")])), rows19 = extended(rows19, this.$list()), rows19 = append(rows19, row([
        setting_with("Show everything again", "Takes every server and folder off the hidden list.", [
          danger("show_all", "Show all")
        ])
      ])), rows19 = extended(rows19, sections(SECTIONS)), set_slot("settings.page", tree(rows19));
    }
    $dialog() {
      let rows20 = [row([title("Hidden servers")])];
      return rows20 = extended(rows20, this.$list()), rows20 = append(rows20, dialog_buttons(["show_all", "Show all"], ["close", "Done"], "primary")), tree(rows20);
    }
    $redraw() {
      if (this.page_open)
        this.$page();
      if (this.dialog_open)
        dialog(this.$dialog());
    }
    $pressed(id) {
      let server = strip_prefix(id, "s.");
      if (server != null)
        this.$show(server, !1);
      else {
        let folder = strip_prefix(id, "f.");
        if (folder != null)
          this.$show(folder, !0);
        else if (equal(id, "show_all"))
          this.$show_all();
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$load(), this.$apply(), this.$page(), this.$ask_servers();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item23 of items(answers.replies)) {
        let tag = item23[0], answer = item23[1];
        if (equal(tag, SERVERS))
          this.$listed(answer);
      }
      if (answers.touched())
        this.$apply(), this.$page();
    }
    $input(_ctx, input) {
      let value24 = input;
      if (value24?.kind === "menu") {
        let { action, target } = value24;
        {
          let value25 = as_str(action);
          if (value25 === "hide_server")
            this.$hide_server(target);
          else if (value25 === "hide_folder")
            this.$hide_folder(target);
          else if (value25 === "hidden")
            this.dialog_open = !0, this.$ask_servers(), dialog(this.$dialog());
        }
      } else if (value24?.kind === "widget" && (() => {
        let { slot, id } = value24;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value24;
        if (equal(id, "#opened"))
          this.page_open = !0, this.$ask_servers(), this.$page();
        else
          this.$pressed(id);
      } else if (value24?.kind === "widget" && (() => {
        let { slot, id } = value24;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value24;
        if (equal(id, "close"))
          this.dialog_open = !1, clear_slot("dialog");
        else
          this.$pressed(id);
      } else if (value24?.kind === "dismissed" && (() => {
        let slot = value24.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value24.slot;
        this.dialog_open = !1;
      }
    }
  }
  var plugin = new HideServers;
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
