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

  // packages/server-list-undo/main.js
  var exports_main = {};
  __export(exports_main, {
    COLOURS: () => COLOURS,
    Draft: () => Draft,
    ListUndo: () => ListUndo,
    UNDO_MS: () => UNDO_MS,
    dialog: () => dialog2,
    folder_ids: () => folder_ids,
    new_plain_folders: () => new_plain_folders,
    same_servers: () => same_servers,
    sent_colour: () => sent_colour,
    swatch_of: () => swatch_of,
    with_settings: () => with_settings
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/server-list-undo/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.server-list-undo",
    name: "Server List Undo",
    version: "1.0.1",
    description: "After your server list changes (a drag on the rail) a line offers Undo for six seconds, which puts the list back as it was. A folder's menu gets Folder settings: its name and one of Discord's 21 colours. A new folder can take a colour you pick. A port of Yapfast's server list undo and folder settings.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/server-list-undo",
    source: "https://github.com/yapfast/plugins/tree/main/packages/server-list-undo",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "event:folders_change",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "servers.arrange"
      ]
    },
    assets: {
      swatch00: "assets/swatch-00.png",
      swatch01: "assets/swatch-01.png",
      swatch02: "assets/swatch-02.png",
      swatch03: "assets/swatch-03.png",
      swatch04: "assets/swatch-04.png",
      swatch05: "assets/swatch-05.png",
      swatch06: "assets/swatch-06.png",
      swatch07: "assets/swatch-07.png",
      swatch08: "assets/swatch-08.png",
      swatch09: "assets/swatch-09.png",
      swatch10: "assets/swatch-10.png",
      swatch11: "assets/swatch-11.png",
      swatch12: "assets/swatch-12.png",
      swatch13: "assets/swatch-13.png",
      swatch14: "assets/swatch-14.png",
      swatch15: "assets/swatch-15.png",
      swatch16: "assets/swatch-16.png",
      swatch17: "assets/swatch-17.png",
      swatch18: "assets/swatch-18.png",
      swatch19: "assets/swatch-19.png",
      swatch20: "assets/swatch-20.png"
    },
    menus: [
      {
        target: "folder",
        icon: "settings",
        label: "Folder settings",
        action: "settings"
      }
    ],
    settings: [
      {
        key: "undo",
        type: "bool",
        label: "Offer Undo after the server list changes",
        description: "A line over the conversation for six seconds, with Undo and Dismiss.",
        default: !0
      },
      {
        key: "colour_new",
        type: "bool",
        label: "Give a new folder a colour",
        description: "Discord makes a folder in its default colour. Folder settings changes it later.",
        default: !1
      },
      {
        key: "new_colour",
        type: "color",
        label: "Colour of a new folder",
        default: "#5865f2",
        when: {
          show: {
            setting: "colour_new",
            is: !0
          }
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_unstable = (x) => x.sort(cmp);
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var wrapping_add = (a, b) => a + b >>> 0;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
  }
  function swatch(colour, text22) {
    return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text22, 200) };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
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
  var NAME_CHARS = 100;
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
  function arrange(entries) {
    let entries1 = collect(map(iter(entries), clean));
    return Request.new_("servers.arrange", { entries: entries1 });
  }
  function clean(entry) {
    let entry2 = clone(entry);
    {
      let value3, folder;
      if ((value3 = entry2.folder, value3 != null) && (folder = value3, !0))
        folder.name = filter(map(take(folder.name, (v) => folder.name = void 0), (n) => clip((lines(n).next() ?? "").trim(), NAME_CHARS)), (n) => !is_empty(n)), folder.colour = and_then(take(folder.colour, (v) => folder.colour = void 0), (c) => own_colour(c));
    }
    return entry2;
  }
  function servers(list) {
    return collect(iter(list).flat_map((e) => map(iter(e.servers), as_str)));
  }
  function find2(list, id) {
    return find(iter(list), (e) => equal(and_then(e.folder, (f) => f.id), id));
  }
  function folder_of_target(target) {
    return filter(strip_prefix(target.trim(), "discord-folder:"), (id) => !is_empty(id));
  }

  // packages/server-list-undo/main.js
  var UNDO_MS = 6000, COLOURS = [
    ["#5865f2", "Blurple (default)"],
    ["#1abc9c", "Teal"],
    ["#2ecc71", "Green"],
    ["#3498db", "Blue"],
    ["#9b59b6", "Purple"],
    ["#e91e63", "Magenta"],
    ["#f1c40f", "Gold"],
    ["#e67e22", "Orange"],
    ["#e74c3c", "Red"],
    ["#95a5a6", "Light grey"],
    ["#607d8b", "Blue grey"],
    ["#11806a", "Dark teal"],
    ["#1f8b4c", "Dark green"],
    ["#206694", "Dark blue"],
    ["#71368a", "Dark purple"],
    ["#ad1457", "Dark magenta"],
    ["#c27c0e", "Dark gold"],
    ["#a84300", "Dark orange"],
    ["#992d22", "Dark red"],
    ["#979c9f", "Grey"],
    ["#546e7a", "Dark blue grey"]
  ];
  function same_servers(a, b) {
    let a1 = servers(a), b2 = servers(b);
    return sort_unstable(a1), sort_unstable(b2), equal(a1, b2);
  }
  function folder_ids(list) {
    try {
      return collect(iter(list).filter_map((e) => {
        try {
          return requireValue(e.folder).id;
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function swatch_of(colour) {
    let value3 = colour;
    if (value3 == null)
      return 0;
    else if (value3 != null) {
      let colour4 = value3;
      return iter(COLOURS).position((arg5) => {
        let hex = arg5[0];
        return eq_ignore_ascii_case(hex, colour4);
      });
    }
  }
  function sent_colour(colour) {
    return filter(and_then(colour, own_colour), (c) => !equal(c, COLOURS[0][0]));
  }
  function with_settings(list, folder, name, colour) {
    try {
      let name6 = filter(name.trim(), (n) => !is_empty(n)), colour7 = sent_colour(colour), list8 = clone(list), found = requireValue(find(iter(list8).filter_map((e) => e.folder), (f) => equal(f.id, folder))), now = [
        clone(found.name),
        filter(and_then(found.colour, own_colour), (c) => !equal(c, COLOURS[0][0]))
      ];
      if (equal(now, [clone(name6), clone(colour7)]))
        return;
      return found.name = name6, found.colour = colour7, list8;
    } catch (error) {
      return propagate(error);
    }
  }
  function new_plain_folders(before, after) {
    let old = folder_ids(before);
    return collect(filter(filter(iter(after).filter_map((e) => e.folder), (f) => f.colour == null).filter_map((f) => clone(f.id)), (id) => !contains(old, as_str(id))));
  }
  function dialog2(draft) {
    let chosen = filter(swatch_of(draft.colour), (arg9) => draft.own == null), tiles = collect(map(iter(COLOURS).enumerate(), (arg10) => {
      let i = arg10[0], name = arg10[1][1];
      return {
        kind: "tile",
        id: `c.${i}`,
        text: "",
        src: `asset:assets/swatch-${format(i, "02")}.png`,
        width: 40,
        selected: equal(chosen, i),
        tooltip: name
      };
    })), rows = [
      row([title("Folder settings")]),
      row([caption("Folder name")]),
      row([input("name", "", draft.name)]),
      row([caption("Folder colour")]),
      row([grid(7, tiles)])
    ];
    {
      let value11, own;
      if ((value11 = draft.own, value11 != null) && (own = value11, !0))
        rows = append(rows, row([swatch(own, `Its colour now, set elsewhere: ${own}`)]));
    }
    return rows = append(rows, dialog_buttons(["cancel", "Cancel"], ["save", "Done"], "primary")), tree(rows);
  }

  class Draft {
    folder = "";
    name = "";
    colour = void 0;
    own = void 0;
  }

  class ListUndo {
    host = new Host;
    known = void 0;
    undo = void 0;
    expect = [];
    shown = 0;
    draft = void 0;
    $read() {
      let value12 = folders().$call();
      if (has(value12, "ok"))
        return read(value12);
      else
        return;
    }
    $write(list, tag) {
      this.expect = append(this.expect, clone(list)), truncate(this.expect, 4);
      {
        let answer = arrange(list).$ask(this.host, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      if ((() => {
        if (has(answer, "ok"))
          return !0;
        else
          return !1;
      })())
        return;
      this.expect = clear(this.expect), toast((() => {
        if (tag === "undo")
          return "Couldn't put your server list back";
        else
          return "Couldn't change the server list";
      })());
    }
    $banner() {
      return tree([
        row([
          icon_text("folder", "Your server list changed."),
          at_end(small(ghost("undo", "Undo"))),
          small(ghost("dismiss", "Dismiss"))
        ])
      ]);
    }
    $show_undo() {
      this.shown = wrapping_add(this.shown, 1), set_slot("banner", this.$banner()), post("timers.after", { interval_ms: UNDO_MS, tag: `undo_gone.${this.shown}` });
    }
    $changed(list) {
      {
        let value16, at;
        if ((value16 = iter(this.expect).position((w) => equal(w, list)), value16 != null) && (at = value16, !0)) {
          drain(this.expect, range(0, at + 1)), this.known = list;
          return;
        }
      }
      let value17 = this.known;
      if (this.known = clone(list), value17 == null)
        return;
      let before = value17;
      if (equal(before, list))
        return;
      if (!same_servers(before, list)) {
        this.$drop_undo();
        return;
      }
      if (this.host.boolean("undo")) {
        if (this.undo == null)
          this.undo = clone(before);
        this.$show_undo();
      }
      {
        let value18, colour;
        if (this.host.boolean("colour_new") && (value18 = own_colour(this.host.string("new_colour")), value18 != null) && (colour = value18, !0)) {
          let fresh = new_plain_folders(before, list);
          if (!is_empty(fresh)) {
            let value19 = this.$read();
            if (value19 == null)
              return;
            let coloured = value19, current = clone(coloured);
            for (let item20 of items(filter(iter(coloured), (e) => is_some_and(e.folder, (f) => f.colour == null)).filter_map((e) => e.folder))) {
              let folder = item20;
              if (is_some_and(folder.id, (id) => contains(fresh, id)))
                folder.colour = sent_colour(colour);
            }
            if (!equal(coloured, current))
              this.$write(coloured, "colour");
          }
        }
      }
    }
    $drop_undo() {
      if (take(this.undo, (v) => this.undo = void 0) != null)
        clear_slot("banner");
    }
    $undo_now() {
      let value21 = take(this.undo, (v) => this.undo = void 0);
      if (value21 == null)
        return;
      let list = value21;
      clear_slot("banner");
      let value22 = this.$read();
      if (value22 == null) {
        toast("Couldn't put your server list back");
        return;
      }
      let now = value22;
      if (!same_servers(now, list)) {
        toast("Couldn't undo: a server was joined or left since");
        return;
      }
      if (!(equal(this.known, now) || contains(this.expect, now))) {
        toast("Couldn't undo: your server list changed again");
        return;
      }
      this.$write(list, "undo");
    }
    $open_settings(target) {
      let value23 = folder_of_target(target);
      if (value23 == null)
        return;
      let id = value23, value24 = this.$read();
      if (value24 == null)
        return;
      let list = value24;
      this.known = clone(list);
      let value25 = and_then(find2(list, id), (e) => clone(e.folder));
      if (value25 == null)
        return;
      let folder = value25, colour = and_then(folder.colour, own_colour), own = filter(clone(colour), (c) => swatch_of(c) == null);
      this.draft = Object.assign(new Draft, {
        folder: id,
        name: folder.name ?? "",
        colour: filter(colour, (c) => !equal(c, COLOURS[0][0])),
        own
      }), this.$show();
    }
    $show() {
      let value26, draft;
      if ((value26 = this.draft, value26 != null) && (draft = value26, !0))
        dialog(dialog2(draft));
    }
    $widget(id, value) {
      let value27 = this.draft;
      if (value27 == null)
        return;
      let draft = value27;
      {
        let value28 = id;
        if (value28 === "name")
          draft.name = value;
        else if (value28 === "cancel")
          this.draft = void 0, clear_slot("dialog");
        else if (value28 === "save")
          this.$save();
        else {
          let value29, index;
          if ((value29 = filter(and_then(strip_prefix(id, "c."), (n) => ok(parse(n))), (n) => n < len(COLOURS)), value29 != null) && (index = value29, !0))
            draft.colour = index > 0 ? (() => COLOURS[index][0])() : void 0, draft.own = void 0, this.$show();
        }
      }
    }
    $save() {
      let value30 = take(this.draft, (v) => this.draft = void 0);
      if (value30 == null)
        return;
      let draft = value30;
      clear_slot("dialog");
      let value31 = this.$read();
      if (value31 == null)
        return;
      let list = value31, colour = clone(draft.colour) ?? clone(draft.own);
      {
        let entries = with_settings(list, draft.folder, draft.name, colour);
        if (entries != null)
          this.$write(entries, "settings");
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.known = this.$read();
      return;
    }
    $timer(_ctx, tag) {
      if (equal(and_then(strip_prefix(tag, "undo_gone."), (n) => ok(parse(n))), this.shown))
        this.$drop_undo();
      return;
    }
    $answered(ctx) {
      for (let item33 of items(this.host.absorb(ctx).replies)) {
        let tag = item33[0], answer = item33[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value34, list;
        if (equal(to_string(event.kind), "folders_change") && (value34 = changed(event.payload), value34 != null) && (list = value34, !0))
          this.$changed(list);
      }
      return;
    }
    $input(_ctx, input) {
      let value35 = input;
      if (value35?.kind === "menu" && (() => {
        let { action, target } = value35;
        return equal(action, "settings");
      })()) {
        let { action, target } = value35;
        this.$open_settings(target);
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id } = value35;
        return equal(slot, "banner") && equal(id, "undo");
      })()) {
        let { slot, id } = value35;
        this.$undo_now();
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id } = value35;
        return equal(slot, "banner") && equal(id, "dismiss");
      })()) {
        let { slot, id } = value35;
        this.$drop_undo();
      } else if (value35?.kind === "widget" && (() => {
        let { slot, id, value } = value35;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value35;
        this.$widget(id, value);
      } else if (value35?.kind === "dismissed" && (() => {
        let slot = value35.slot;
        return equal(slot, "banner");
      })()) {
        let slot = value35.slot;
        this.undo = void 0;
      } else if (value35?.kind === "dismissed" && (() => {
        let slot = value35.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value35.slot;
        this.draft = void 0;
      }
    }
  }
  var plugin = new ListUndo;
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
