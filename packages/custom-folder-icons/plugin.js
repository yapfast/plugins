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

  // packages/custom-folder-icons/main.js
  var exports_main = {};
  __export(exports_main, {
    CDN: () => CDN,
    Choice: () => Choice,
    CustomFolderIcons: () => CustomFolderIcons,
    FOLDERS: () => FOLDERS,
    Place: () => Place,
    SECTIONS: () => SECTIONS,
    SERVERS: () => SERVERS,
    cdn_picture: () => cdn_picture,
    places: () => places,
    tabs: () => tabs
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/custom-folder-icons/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.custom-folder-icons",
    name: "Custom Folder Icons",
    version: "1.0.1",
    description: "Give a server folder its own picture on your rail, for your eyes only. Right-click a folder, Change folder icon, or pick one on the plugin's page. The picture shows on the closed folder; you can also give a folder its own colour. Yapfast shows a folder's name and colour as Discord has them and can't change either; this changes only this computer. A port of Equicord's CustomFolderIcons.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/custom-folder-icons",
    source: "https://github.com/yapfast/plugins/tree/main/packages/custom-folder-icons",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "event:folders_change"] },
    permissions: { capabilities: ["servers.read", "storage", "ui.modify"] },
    menus: [
      { target: "folder", icon: "image", label: "Change folder icon", action: "edit" },
      { target: "folder", icon: "pencil-off", label: "Reset folder icon", action: "reset" }
    ],
    settings: [
      { key: "show_icons", type: "bool", label: "Show custom folder icons", description: "Draw your pictures and colours on the rail. Off, every folder looks as Yapfast draws it and your choices stay saved.", default: !0 }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  function changed(payload) {
    try {
      return answer({ ok: clone(requireValue(get(payload, "entries"))) });
    } catch (error) {
      return propagate(error);
    }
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

  // packages/custom-folder-icons/main.js
  var SERVERS = "servers", FOLDERS = "folders", SECTIONS = [["Folder icons", ["show_icons"]]], CDN = ["cdn.discordapp.com", "media.discordapp.net"];
  function cdn_picture(icon) {
    let icon1 = icon.trim();
    return len(icon1) <= 512 && is_some_and(and_then(strip_prefix(icon1, "https://"), (rest) => split(rest, ["/", "?", "#"]).next()), (host) => iter(CDN).any((cdn) => eq_ignore_ascii_case(host, cdn)));
  }
  function places(list) {
    try {
      return collect(iter(list).filter_map((entry) => {
        try {
          let folder = requireValue(entry.folder), id = requireValue(filter(clone(folder.id), (id) => !is_empty(id)));
          return Object.assign(new Place, {
            id,
            name: filter(clone(folder.name), (n) => !is_empty(n.trim())),
            servers: clone(entry.servers)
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
    let pages3 = collect(map(iter(pages), (arg2) => {
      let label = arg2[0], rows = arg2[1];
      return { label, rows };
    }));
    return { kind: "tabs", id, tabs: pages3 };
  }

  class Choice {
    icon = "";
    colour = "";
    $icon() {
      return cdn_picture(this.icon) ? (() => this.icon.trim())() : void 0;
    }
    $colour() {
      return own_colour(this.colour);
    }
    $is_empty() {
      return this.$icon() == null && this.$colour() == null;
    }
    $mark(id) {
      let mark = PlaceMark.folder(id);
      {
        let value4, icon;
        if ((value4 = this.$icon(), value4 != null) && (icon = value4, !0))
          mark = mark.$icon(icon);
      }
      {
        let value5, colour;
        if ((value5 = this.$colour(), value5 != null) && (colour = value5, !0))
          mark = mark.$colour(colour);
      }
      return mark;
    }
    $summary() {
      let parts = [];
      if (this.$icon() != null)
        parts = append(parts, "Picture");
      {
        let value6, colour;
        if ((value6 = this.$colour(), value6 != null) && (colour = value6, !0))
          parts = append(parts, `Colour ${colour}`);
      }
      return parts.join(" · ");
    }
  }

  class Place {
    id = "";
    name = void 0;
    servers = [];
  }

  class CustomFolderIcons {
    host = new Host;
    folders = [];
    names = Object.create(null);
    editing = void 0;
    confirming = !1;
    marked = [];
    picked = "";
    page_open = !1;
    $choices() {
      return records(this.host.get("choices"), Choice);
    }
    $save(choices) {
      this.host.put("choices", choices);
    }
    $place(id) {
      return find(iter(this.folders), (p) => equal(p.id, id));
    }
    $name_of(id) {
      let value7 = this.$place(id);
      if (value7 == null)
        return `Folder ${id}`;
      let place = value7;
      {
        let value8, name;
        if ((value8 = place.name, value8 != null) && (name = value8, !0))
          return clone(name);
      }
      let names = collect(iter(place.servers).filter_map((s) => map(get(this.names, s), as_str)).take(3));
      if (is_empty(names))
        return "Folder";
      else
        return clip(names.join(", "), 48);
    }
    $label_of(place) {
      let name = this.$name_of(place.id);
      if (filter(iter(this.folders), (p) => equal(this.$name_of(p.id), name)).count() > 1)
        return `${name} · ${place.id}`;
      else
        return name;
    }
    $ask() {
      {
        let answer = folders().$ask(this.host, FOLDERS);
        if (answer != null)
          this.$listed(answer);
      }
      {
        let answer = this.host.ask("servers.list", {}, SERVERS);
        if (answer != null)
          this.$servers_listed(answer);
      }
    }
    $listed(answer) {
      let list = read(answer);
      if (list != null)
        this.folders = places(list), this.$redraw();
    }
    $servers_listed(answer) {
      try {
        let value12, list;
        if ((value12 = answer, has(value12, "ok") && Array.isArray(value12.ok)) && (list = value12.ok, !0))
          this.names = dictionary(iter(list).filter_map((s) => {
            try {
              return [requireValue(as_str(s?.id)), requireValue(as_str(s?.name))];
            } catch (error) {
              return propagate(error);
            }
          })), this.$redraw();
      } catch (error) {
        return propagate(error);
      }
    }
    $apply() {
      let choices13;
      if (this.host.boolean("show_icons"))
        choices13 = this.$choices();
      else
        choices13 = Object.create(null);
      let wanted = collect(map(filter(iter(choices13), (arg15) => {
        let c = arg15[1];
        return !is_empty(c);
      }), (arg14) => {
        let id = arg14[0];
        return clone(id);
      }));
      for (let item16 of items(take(this.marked, (next) => this.marked = next))) {
        let id = item16;
        if (!contains(wanted, id))
          clear2("Folder", id).$done();
      }
      for (let item17 of items(wanted)) {
        let id = item17;
        choices13[id].$mark(id).$send();
      }
      this.marked = wanted;
    }
    $page() {
      let choices = this.$choices(), rows = [
        row([
          muted("Changes are on this computer only. The picture shows on the closed folder; the colour is the folder's own on this computer.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS));
      let changed = collect(filter(iter(choices), (arg18) => {
        let c = arg18[1];
        return !is_empty(c);
      })), caption19;
      if (is_empty(changed))
        caption19 = "Changed Folders";
      else
        caption19 = `Changed Folders · ${len(changed)}`;
      if (rows = append(rows, row([caption(caption19)])), is_empty(changed))
        rows = append(rows, row([
          empty_state("folder", "No folder changed yet", "Pick one below, or right-click a folder and choose Change folder icon.")
        ]));
      for (let item20 of items(changed)) {
        let id = item20[0], choice = item20[1];
        rows = append(rows, row([
          list_row(choice.$icon() ?? "", this.$name_of(id), choice.$summary(), !1, [
            ghost(`open.${id}`, "Edit"),
            ghost(`remove.${id}`, "Remove")
          ])
        ]));
      }
      if (!is_empty(this.folders)) {
        let options = collect(map(iter(this.folders), (p) => [
          this.$label_of(p),
          and_then(get(choices, p.id), (v) => v.$icon()) ?? ""
        ])), value = map(this.$place(this.picked), (p) => this.$label_of(p)) ?? "";
        rows = append(rows, row([caption("Edit a folder")])), rows = append(rows, row([
          picker_with_icons("pick", "Folder", options, value),
          primary("edit_picked", "Edit")
        ]));
      }
      if (!is_empty(changed))
        rows = append(rows, row([
          setting("Reset all", "Every changed folder goes back to how Yapfast draws it.", small(danger("reset_all", "Reset")))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $dialog() {
      let value21 = this.editing;
      if (value21 == null)
        return;
      let id = value21[0], choice = value21[1], icon = group("Folder Icon", [
        row([input("icon", "https://cdn.discordapp.com/...", choice.icon)]),
        row([
          muted("A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.")
        ])
      ]), tint = group("Folder Colour", [
        row([color("colour", choice.colour)]),
        row([
          muted("The folder's colour on this computer: its background while closed, its icon and strip while open.")
        ])
      ]), rows = [
        row([title("Change folder icon")]),
        row([muted(this.$name_of(id))]),
        row([
          tabs("tab", [
            ["Closed", icon],
            ["Colour", tint]
          ])
        ]),
        end_buttons([danger("reset", "Unset"), primary("save", "Save")])
      ];
      dialog(tree(rows));
    }
    $open(id) {
      if (is_empty(id))
        return;
      this.confirming = !1;
      let choice = clone(get(this.$choices(), id)) ?? new Choice;
      if (this.editing = [id, choice], this.$place(id) == null)
        this.$ask();
      this.$dialog();
    }
    $remove(id) {
      let choices = this.$choices(), had = remove(choices, id) != null;
      if (had)
        this.$save(choices), this.$apply();
      return had;
    }
    $redraw() {
      if (this.page_open)
        this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$apply(), this.$page(), this.$ask();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item22 of items(answers.replies)) {
        let tag = item22[0], answer = item22[1];
        {
          let value23 = as_str(tag);
          if (value23 === FOLDERS)
            this.$listed(answer);
          else if (value23 === SERVERS)
            this.$servers_listed(answer);
        }
      }
      if (answers.touched())
        this.$apply(), this.$page();
    }
    $event(_ctx, event) {
      {
        let value24, list;
        if (equal(to_string(event.kind), "folders_change") && (value24 = changed(event.payload), value24 != null) && (list = value24, !0))
          this.folders = places(list), this.$redraw();
      }
      return;
    }
    $input(_ctx, input) {
      let value25 = input;
      if (value25?.kind === "menu") {
        let { action, target } = value25;
        {
          let value26 = map(folder_of_target(target), to_owned);
          if (value26 == null)
            return;
          let id = value26;
          {
            let value27 = as_str(action);
            if (value27 === "edit")
              this.$open(id);
            else if (value27 === "reset") {
              if (this.$remove(id))
                this.$redraw(), toast(`Reset the icon of ${this.$name_of(id)}`);
            }
          }
        }
      } else if (value25?.kind === "widget" && (() => {
        let { slot, id, value } = value25;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value25;
        if (equal(id, "#opened"))
          this.page_open = !0, this.$ask(), this.$page();
        else if (equal(id, "pick"))
          this.picked = map(find(iter(this.folders), (p) => equal(this.$label_of(p), value)), (p) => clone(p.id)) ?? "";
        else if (equal(id, "edit_picked")) {
          let picked = clone(this.picked);
          this.$open(picked);
        } else if (equal(id, "reset_all"))
          this.editing = void 0, this.confirming = !0, dialog(tree([
            row([title("Reset all")]),
            row([text("Are you sure you want to reset every folder icon?")]),
            dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger")
          ]));
        else {
          let folder = strip_prefix(id, "open.");
          if (folder != null)
            this.$open(folder);
          else {
            let folder = strip_prefix(id, "remove.");
            if (folder != null)
              this.$remove(folder), this.$page();
          }
        }
      } else if (value25?.kind === "widget" && (() => {
        let { slot, id } = value25;
        return equal(slot, "dialog") && this.confirming;
      })()) {
        let { slot, id } = value25;
        if (this.confirming = !1, clear_slot("dialog"), equal(id, "reset_all_yes"))
          this.$save(Object.create(null)), this.$apply(), this.$page(), toast("Reset every folder icon");
      } else if (value25?.kind === "widget" && (() => {
        let { slot, id, value } = value25;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value25;
        {
          let value30 = this.editing;
          if (value30 == null)
            return;
          let folder = value30[0], choice = value30[1];
          {
            let value31 = as_str(id);
            if (value31 === "icon")
              choice.icon = value;
            else if (value31 === "colour") {
              let colour = hex_colour(value);
              if (colour != null)
                choice.colour = colour;
              else if (is_empty(value.trim()))
                choice.colour = clear(choice.colour);
            } else if (value31 === "save" || value31 === "reset") {
              let folder33 = clone(folder), choice34 = clone(choice), choices = this.$choices(), saved = equal(id, "save") && !is_empty(choice34), dropped = equal(id, "save") && !is_empty(choice34.icon.trim()) && choice34.$icon() == null;
              if (saved)
                insert(choices, clone(folder33), choice34);
              else
                remove(choices, folder33);
              this.$save(choices), this.editing = void 0, clear_slot("dialog"), this.$apply(), this.$page();
              let name = this.$name_of(folder33);
              toast((() => {
                if (dropped)
                  return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail does not show it`;
                else if (saved)
                  return `Saved the icon of ${name}`;
                else
                  return `Reset the icon of ${name}`;
              })());
            }
          }
        }
      } else if (value25?.kind === "dismissed" && (() => {
        let slot = value25.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value25.slot;
        this.editing = void 0, this.confirming = !1;
      }
    }
  }
  var plugin = new CustomFolderIcons;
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
