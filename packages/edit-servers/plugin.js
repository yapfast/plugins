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

  // packages/edit-servers/main.js
  var exports_main = {};
  __export(exports_main, {
    CDN: () => CDN,
    Edit: () => Edit,
    EditServers: () => EditServers,
    SECTIONS: () => SECTIONS,
    SERVERS: () => SERVERS,
    Server: () => Server,
    cdn_picture: () => cdn_picture,
    server_of: () => server_of,
    servers_of: () => servers_of,
    tabs: () => tabs
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/edit-servers/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.edit-servers",
    name: "Edit Servers",
    version: "1.0.1",
    description: "Rename a server, give it another icon or tint on your rail, for your eyes only. Right-click a server, Local server settings, or pick one on the plugin's page. Discord and everyone else keep seeing the real name and icon. Yapfast has no local server rename of its own (its Edit Server Profile and folder names are saved on your Discord account). The new name and icon show on the rail tile (tooltip, initials, picture); Yapfast gives plugins no way to change them in headers, the quick switcher or invites. A port of BetterDiscord's EditServers.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/edit-servers",
    source: "https://github.com/yapfast/plugins/tree/main/packages/edit-servers",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "event:server_join", "event:server_remove"] },
    permissions: { capabilities: ["servers.read", "storage", "ui.modify"] },
    menus: [
      { target: "server", icon: "pencil", label: "Local server settings", action: "edit" },
      { target: "server", icon: "pencil-off", label: "Reset local server settings", action: "reset" },
      { target: "server_header", icon: "pencil", label: "Local server settings", action: "edit" },
      { target: "server_header", icon: "pencil-off", label: "Reset local server settings", action: "reset" }
    ],
    settings: [
      { key: "guild_list", type: "bool", label: "Server list", description: "Show the changed names, icons and tints on the server rail. Off, the rail shows every server as Discord names it and your changes stay saved.", default: !0 },
      { key: "add_original_tooltip", type: "bool", label: "Add original tooltip", description: "Hovering over a renamed server on the rail also says the name Discord gives it.", default: !0 }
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  function records(data, Type) {
    return Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, hydrate(new Type, v)]));
  }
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

  // kit/text.js
  function colour(text) {
    try {
      let hex = requireValue(strip_prefix(text.trim(), "#")), full7;
      {
        let value8 = len(hex);
        if (value8 === 3)
          full7 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value8 === 6)
          full7 = hex;
        else
          return;
      }
      return ok(from_str_radix(full7, 16));
    } catch (error) {
      return propagate(error);
    }
  }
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function color(id, value) {
    return { kind: "color", id, value: hex_colour(value) ?? "" };
  }
  function hex_colour(text17) {
    if (typeof text17 !== "string")
      return;
    try {
      let digits = requireValue(strip_prefix(text17.trim(), "#"));
      if (!bytes(digits).all((byte) => is_ascii_hexdigit(byte)))
        return;
      return map(colour(text17), (rgb) => `#${format(rgb, "06x")}`);
    } catch (error) {
      return propagate(error);
    }
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/edit-servers/main.js
  var SERVERS = "servers", SECTIONS = [["Server list", ["guild_list", "add_original_tooltip"]]], CDN = ["cdn.discordapp.com", "media.discordapp.net"];
  function cdn_picture(icon) {
    let icon1 = icon.trim();
    return len(icon1) <= 512 && is_some_and(and_then(strip_prefix(icon1, "https://"), (rest) => split(rest, ["/", "?", "#"]).next()), (host) => iter(CDN).any((cdn) => eq_ignore_ascii_case(host, cdn)));
  }
  function server_of(target) {
    return server_id(target.trim());
  }
  function servers_of(answer) {
    try {
      let value2 = answer;
      if (!(has(value2, "ok") && Array.isArray(value2.ok)))
        return;
      let list = value2.ok;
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
  function tabs(id, pages) {
    let pages4 = collect(map(iter(pages), (arg3) => {
      let label = arg3[0], rows = arg3[1];
      return { label, rows };
    }));
    return { kind: "tabs", id, tabs: pages4 };
  }

  class Edit {
    name = "";
    icon = "";
    colour = "";
    $name() {
      let name = this.name.trim();
      return !is_empty(name) ? (() => clip(name, PlaceMark.NAME_CHARS))() : void 0;
    }
    $icon() {
      return cdn_picture(this.icon) ? (() => this.icon.trim())() : void 0;
    }
    $colour() {
      return own_colour(this.colour);
    }
    $is_empty() {
      return this.$name() == null && this.$icon() == null && this.$colour() == null;
    }
    $mark(id, original, tooltip) {
      let mark = PlaceMark.server(id);
      {
        let value5, name;
        if ((value5 = this.$name(), value5 != null) && (name = value5, !0)) {
          {
            let value6, original8;
            if (tooltip && (value6 = filter(original, (original7) => !is_empty(original7) && !equal(original7, name)), value6 != null) && (original8 = value6, !0))
              mark = mark.$tooltip(`Originally ${original8}`);
          }
          mark = mark.$name(name);
        }
      }
      {
        let value9, icon;
        if ((value9 = this.$icon(), value9 != null) && (icon = value9, !0))
          mark = mark.$icon(icon);
      }
      {
        let value10, colour;
        if ((value10 = this.$colour(), value10 != null) && (colour = value10, !0))
          mark = mark.$colour(colour);
      }
      return mark;
    }
    $summary() {
      let parts = [];
      {
        let value11, name;
        if ((value11 = this.$name(), value11 != null) && (name = value11, !0))
          parts = append(parts, `Name ${clip(name, 32)}`);
      }
      if (this.$icon() != null)
        parts = append(parts, "icon");
      {
        let value12, colour;
        if ((value12 = this.$colour(), value12 != null) && (colour = value12, !0))
          parts = append(parts, colour);
      }
      return parts.join(" · ");
    }
  }

  class Server {
    id = "";
    name = "";
    icon = "";
  }

  class EditServers {
    host = new Host;
    servers = [];
    editing = void 0;
    confirming = !1;
    marked = [];
    picked = "";
    page_open = !1;
    $edits() {
      return records(this.host.get("edits"), Edit);
    }
    $save(edits) {
      this.host.put("edits", edits);
    }
    $server(id) {
      return find(iter(this.servers), (server) => equal(server.id, id));
    }
    $name_of(id) {
      return otherwise(filter(map(this.$server(id), (server) => clone(server.name)), (name) => !is_empty(name)), () => "The server");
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
      let edits15;
      if (this.host.boolean("guild_list"))
        edits15 = this.$edits();
      else
        edits15 = Object.create(null);
      let tooltip = this.host.boolean("add_original_tooltip"), wanted = collect(map(filter(iter(edits15), (arg17) => {
        let edit = arg17[1];
        return !is_empty(edit);
      }), (arg16) => {
        let id = arg16[0];
        return clone(id);
      }));
      for (let item18 of items(take(this.marked, (next) => this.marked = next))) {
        let id = item18;
        if (!contains(wanted, id))
          clear2("Server", id).$done();
      }
      for (let item19 of items(wanted)) {
        let id = item19, original = map(this.$server(id), (server) => clone(server.name));
        edits15[id].$mark(id, original, tooltip).$send();
      }
      this.marked = wanted;
    }
    $label_of(server) {
      if (filter(iter(this.servers), (other) => equal(other.name, server.name)).count() > 1)
        return `${server.name} · ${server.id}`;
      else
        return clone(server.name);
    }
    $picker_options() {
      return collect(map(iter(this.servers), (server) => [this.$label_of(server), clone(server.icon)]));
    }
    $page() {
      let edits = this.$edits(), rows = [
        row([
          muted("Changes are on this computer only. The new name, icon and tint show on the server's tile on the rail.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS));
      let changed = collect(filter(iter(edits), (arg20) => {
        let edit = arg20[1];
        return !is_empty(edit);
      })), caption21;
      if (is_empty(changed))
        caption21 = "Changed Servers";
      else
        caption21 = `Changed Servers · ${len(changed)}`;
      if (rows = append(rows, row([caption(caption21)])), is_empty(changed))
        rows = append(rows, row([
          empty_state("pencil", "No server changed yet", "Pick one below, or right-click a server and choose Local server settings.")
        ]));
      for (let item22 of items(changed)) {
        let id = item22[0], edit = item22[1], picture = otherwise(edit.$icon(), () => map(this.$server(id), (server) => clone(server.icon))) ?? "", name = otherwise(filter(map(this.$server(id), (server) => clone(server.name)), (name) => !is_empty(name)), () => `Server ${id}`);
        rows = append(rows, row([
          list_row(picture, name, edit.$summary(), !1, [
            ghost(`open.${id}`, "Edit"),
            ghost(`remove.${id}`, "Remove")
          ])
        ]));
      }
      if (!is_empty(this.servers)) {
        let options = this.$picker_options(), value = map(this.$server(this.picked), (server) => this.$label_of(server)) ?? "";
        rows = append(rows, row([caption("Edit a server")])), rows = append(rows, row([
          picker_with_icons("pick", "Server", options, value),
          primary("edit_picked", "Edit")
        ]));
      }
      if (!is_empty(changed))
        rows = append(rows, row([
          setting("Reset all", "Every changed server goes back to how Discord shows it.", small(danger("reset_all", "Reset")))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $dialog() {
      let value23 = this.editing;
      if (value23 == null)
        return;
      let id = value23[0], edit = value23[1], original = this.$name_of(id), picture = map(this.$server(id), (server) => clone(server.icon)) ?? "", server = group("Server Name", [
        row([input("name", clip(original, 64), edit.name)])
      ]);
      server = extended(server, group("Server Icon", [
        row([input("icon", clip(picture, 64), edit.icon)]),
        row([
          muted("A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.")
        ])
      ]));
      let colour = group("Server Colour", [
        row([color("colour", edit.colour)]),
        row([muted("Tints the server's tile while it sits in an open folder.")])
      ]), rows = [
        row([title("Local server settings")]),
        row([muted(original)]),
        row([
          tabs("tab", [
            ["Server", server],
            ["Colour", colour]
          ])
        ]),
        end_buttons([danger("reset", "Reset server"), primary("save", "Save")])
      ];
      dialog(tree(rows));
    }
    $open(id) {
      if (is_empty(id))
        return;
      this.confirming = !1;
      let edit = clone(get(this.$edits(), id)) ?? new Edit;
      if (this.editing = [id, edit], this.$server(id) == null)
        this.$ask_servers();
      this.$dialog();
    }
    $remove(id) {
      let edits = this.$edits(), had = remove(edits, id) != null;
      if (had)
        this.$save(edits), this.$apply();
      return had;
    }
    $redraw() {
      if (this.page_open)
        this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$apply(), this.$page(), this.$ask_servers();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item24 of items(answers.replies)) {
        let tag = item24[0], answer = item24[1];
        if (equal(tag, SERVERS))
          this.$listed(answer);
      }
      if (answers.touched())
        this.$apply(), this.$page();
    }
    $event(_ctx, event) {
      if ((() => {
        let value25 = as_str(to_string(event.kind));
        if (value25 === "server_join" || value25 === "server_remove")
          return !0;
        else
          return !1;
      })())
        this.$ask_servers();
      return;
    }
    $input(_ctx, input) {
      let value26 = input;
      if (value26?.kind === "menu") {
        let { action, target } = value26;
        {
          let id = server_of(target);
          {
            let value27 = as_str(action);
            if (value27 === "edit")
              this.$open(id);
            else if (value27 === "reset") {
              if (this.$remove(id))
                this.$redraw(), toast(`Reset ${this.$name_of(id)}`);
            }
          }
        }
      } else if (value26?.kind === "widget" && (() => {
        let { slot, id, value } = value26;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value26;
        if (equal(id, "#opened"))
          this.page_open = !0, this.$ask_servers(), this.$page();
        else if (equal(id, "pick"))
          this.picked = map(find(iter(this.servers), (server) => equal(this.$label_of(server), value)), (server) => clone(server.id)) ?? "";
        else if (equal(id, "edit_picked")) {
          let picked = clone(this.picked);
          this.$open(picked);
        } else if (equal(id, "reset_all"))
          this.editing = void 0, this.confirming = !0, dialog(tree([
            row([title("Reset all")]),
            row([text("Are you sure you want to reset all Servers?")]),
            dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger")
          ]));
        else {
          let server = strip_prefix(id, "open.");
          if (server != null)
            this.$open(server);
          else {
            let server = strip_prefix(id, "remove.");
            if (server != null)
              this.$remove(server), this.$page();
          }
        }
      } else if (value26?.kind === "widget" && (() => {
        let { slot, id } = value26;
        return equal(slot, "dialog") && this.confirming;
      })()) {
        let { slot, id } = value26;
        if (this.confirming = !1, clear_slot("dialog"), equal(id, "reset_all_yes"))
          this.$save(Object.create(null)), this.$apply(), this.$page(), toast("Reset every changed server");
      } else if (value26?.kind === "widget" && (() => {
        let { slot, id, value } = value26;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value26;
        {
          let value30 = this.editing;
          if (value30 == null)
            return;
          let server = value30[0], edit = value30[1];
          {
            let value31 = as_str(id);
            if (value31 === "name")
              edit.name = value;
            else if (value31 === "icon")
              edit.icon = value;
            else if (value31 === "colour") {
              let colour = hex_colour(value);
              if (colour != null)
                edit.colour = colour;
              else if (is_empty(value.trim()))
                edit.colour = clear(edit.colour);
            } else if (value31 === "save" || value31 === "reset") {
              let server33 = clone(server), edit34 = clone(edit), edits = this.$edits(), saved = equal(id, "save") && !is_empty(edit34), dropped_icon = equal(id, "save") && !is_empty(edit34.icon.trim()) && edit34.$icon() == null;
              if (saved)
                insert(edits, clone(server33), edit34);
              else
                remove(edits, server33);
              this.$save(edits), this.editing = void 0, clear_slot("dialog"), this.$apply(), this.$page();
              let name = this.$name_of(server33);
              toast((() => {
                if (dropped_icon)
                  return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail keeps the old one`;
                else if (saved)
                  return `Saved ${name}'s Local server settings`;
                else
                  return `Reset ${name}`;
              })());
            }
          }
        }
      } else if (value26?.kind === "dismissed" && (() => {
        let slot = value26.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value26.slot;
        this.editing = void 0, this.confirming = !1;
      }
    }
  }
  var plugin = new EditServers;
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
