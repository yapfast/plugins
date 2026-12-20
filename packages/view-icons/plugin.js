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

  // packages/view-icons/main.js
  var exports_main = {};
  __export(exports_main, {
    BANNER_HEIGHT: () => BANNER_HEIGHT,
    PICTURE_SIDE: () => PICTURE_SIDE,
    View: () => View,
    ViewIcons: () => ViewIcons,
    describe: () => describe,
    hex: () => hex,
    is_animated: () => is_animated,
    name_of: () => name_of,
    restyled: () => restyled
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/view-icons/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.view-icons",
    name: "View Icons",
    version: "1.0.1",
    description: "View avatar, View server avatar and View banner rows on a person's menu and View icon on a server's: each opens the picture in a window, with a button for the full-size file and one to copy its link. Choose the file format and size, whether a row opens a window, the browser or just copies the link, and whether a banner's colour shows with it. A port of Vencord's and Equicord's ViewIcons and BetterDiscord's ViewProfilePicture.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/view-icons",
    source: "https://github.com/yapfast/plugins/tree/main/packages/view-icons",
    script: "plugin.js",
    limits: { memory_pages: 32 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: { capabilities: ["people.read", "servers.read", "clipboard.write", "open.app"] },
    menus: [
      { target: "user", icon: "image", label: "View avatar", action: "avatar", when: { setting: { setting: "show_avatar", is: !0 } } },
      { target: "user", icon: "image", label: "View server avatar", action: "server_avatar", when: { dm: !1, setting: { setting: "show_server_avatar", is: !0 } } },
      { target: "user", icon: "image", label: "View banner", action: "banner", when: { setting: { setting: "show_banner", is: !0 } } },
      { target: "server", icon: "image", label: "View icon", action: "icon", when: { setting: { setting: "show_icon", is: !0 } } },
      { target: "server_header", icon: "image", label: "View icon", action: "icon", when: { setting: { setting: "show_icon", is: !0 } } }
    ],
    settings: [
      {
        key: "format",
        type: "select",
        label: "Picture format",
        description: "The file type of a picture that doesn't move. Discord can give any of the three.",
        default: "webp",
        options: [
          { value: "webp", label: "WebP" },
          { value: "png", label: "PNG" },
          { value: "jpg", label: "JPG" }
        ]
      },
      {
        key: "animated_format",
        type: "select",
        label: "Animated picture format",
        description: "The file type of a picture that moves. The original always gives WebP.",
        default: "webp",
        options: [
          { value: "webp", label: "WebP" },
          { value: "gif", label: "GIF" }
        ]
      },
      { key: "full_size", type: "bool", label: "Open at full size", description: "Open and copy the biggest picture Discord has (4096 px) in place of the size above. The original's window shows the chosen size and its link opens the biggest.", default: !0 },
      {
        key: "size",
        type: "select",
        label: "Picture size",
        description: "How many pixels wide the link a row opens or copies is. Used while Open at full size is off.",
        default: "1024",
        when: { enable: { setting: "full_size", is: !1 } },
        options: ["16", "32", "64", "128", "256", "512", "1024", "2048", "4096"]
      },
      {
        key: "click",
        type: "select",
        label: "A row opens",
        description: "What choosing a row does. If Yapfast can't open the browser or copy in time, the window shows instead.",
        default: "window",
        options: [
          { value: "window", label: "A window with the picture" },
          { value: "browser", label: "The picture in your browser" },
          { value: "copy", label: "Nothing, it copies the link" }
        ]
      },
      { key: "details", type: "bool", label: "Show the file's details", description: "Under the picture in the window: its type and size.", default: !0 },
      { key: "toast", type: "bool", label: "Say what happened", description: "A short note when a link is copied or a picture isn't there.", default: !0 },
      { key: "show_avatar", type: "bool", label: "View avatar", description: "A row on a person's menu.", default: !0 },
      { key: "show_server_avatar", type: "bool", label: "View server avatar", description: "A row on a person's menu in a server. It says so when they have no server avatar.", default: !0 },
      { key: "show_banner", type: "bool", label: "View banner", description: "A row on a person's menu.", default: !0 },
      { key: "show_icon", type: "bool", label: "View icon", description: "A row on a server's menu.", default: !0 },
      {
        key: "banner_colour",
        type: "select",
        label: "Show the banner's colour",
        description: "ViewProfilePicture's Include banner color: the colour of a profile's banner beside it.",
        default: "no_banner",
        options: [
          { value: "never", label: "Never" },
          { value: "no_banner", label: "No banner picture" },
          { value: "always", label: "Always" }
        ]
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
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
  var room_parts = discord_room_parts;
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
  function code(text5) {
    return cell("code", text5);
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function swatch(colour, text22) {
    return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text22, 200) };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function page(intro, parts) {
    let rows = [];
    {
      let value3, intro5;
      if ((value3 = filter(map(intro, trim), (intro4) => !is_empty(intro4)), value3 != null) && (intro5 = value3, !0))
        rows = append(rows, row([muted(intro5)]));
    }
    return rows = extended(rows, sections(parts)), tree(rows);
  }
  function show(intro, parts) {
    set_slot("settings.page", page(intro, parts));
  }

  // packages/view-icons/main.js
  var PICTURE_SIDE = 512, BANNER_HEIGHT = 205;
  function is_animated(url) {
    let value1 = split_once(url, "?") ?? [url, ""], path = value1[0], query = value1[1], file = rsplit(path, "/").next() ?? "";
    return starts_with(file, "a_") || ends_with(file, ".gif") || split(query, "&").any((part) => equal(part, "animated=true"));
  }
  function restyled(url, format, animated_format, size) {
    let animated = is_animated(url), value2 = split_once(url, "?") ?? [url, ""], path = value2[0], query = value2[1], wanted3;
    if (animated)
      wanted3 = animated_format;
    else
      wanted3 = format;
    let path4;
    {
      let value5 = rsplit_once(path, ".");
      if (value5 != null && (() => {
        let stem = value5[0], ext = value5[1];
        return !contains(ext, "/") && (() => {
          let value6 = ext;
          if (value6 === "png" || value6 === "jpg" || value6 === "jpeg" || value6 === "webp" || value6 === "gif")
            return !0;
          else
            return !1;
        })();
      })()) {
        let stem = value5[0], ext = value5[1];
        path4 = `${stem}.${wanted3}`;
      } else
        path4 = path;
    }
    let parts = collect(filter(split(query, "&"), (part) => !is_empty(part) && !starts_with(part, "size="))), size7 = `size=${size}`;
    return parts = append(parts, size7), `${path4}?${parts.join("&")}`;
  }
  function describe(url) {
    let value8 = split_once(url, "?") ?? [url, ""], path = value8[0], query = value8[1], kind = (rsplit(path, ".").next() ?? "").toUpperCase(), size = split(query, "&").find_map((part) => strip_prefix(part, "size="));
    {
      let value9 = size;
      if (value9 != null)
        return `${kind}, ${value9} px`;
      else if (value9 == null)
        return kind;
    }
  }
  function hex(colour) {
    return `#${format(colour & 16777215, "06x")}`;
  }
  function name_of(value) {
    return filter(as_str(value?.display_name), (n) => !is_empty(n)) ?? as_str(value?.name) ?? "They";
  }

  class View {
    title = "";
    shown = "";
    full = "";
    colour = void 0;
    banner = !1;
  }

  class ViewIcons {
    host = new Host;
    room = "";
    view = new View;
    base = [];
    $open_room() {
      return clone(this.room);
    }
    $server() {
      return this.$open_room(), filter(map(room_parts(this.room), (arg11) => arg11[0]), (server) => !equal(server, "@me"));
    }
    $full_of(url) {
      let size12;
      if (this.host.boolean("full_size"))
        size12 = "4096";
      else
        size12 = this.host.string("size");
      return restyled(url, this.host.string("format"), this.host.string("animated_format"), size12);
    }
    $say(text) {
      if (this.host.boolean("toast"))
        toast(text);
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $start(action, target) {
      let value14 = action;
      if (value14 === "avatar" || value14 === "server_avatar")
        this.$ask("people.get", { person: target }, `${action}:${target}`);
      else if (value14 === "banner") {
        let payload = { person: target };
        this.$ask("people.profile", payload, "banner");
      } else if (value14 === "icon")
        this.$ask("servers.list", {}, `icon:${server_id(target)}`);
    }
    $reply(tag, answer) {
      let value15;
      {
        let value16 = answer;
        if (has(value16, "ok"))
          value15 = value16.ok;
        else if (has(value16, "denied") || has(value16, "error")) {
          let reason = value16.error?.message ?? value16.denied?.reason;
          if (equal(tag, "open") || equal(tag, "copy"))
            this.$say(`Couldn't do that: ${reason}`);
          else
            this.$say(`Couldn't read the picture: ${reason}`);
          return;
        } else
          return;
      }
      if (equal(tag, "open") || equal(tag, "copy") || equal(tag, "colour"))
        return;
      let value17 = split_once(tag, ":") ?? [tag, ""], kind = value17[0], subject = value17[1];
      {
        let value18 = kind;
        if (value18 === "avatar") {
          let name = name_of(value15);
          {
            let value19 = filter(as_str(value15?.avatar), (a) => !is_empty(a));
            if (value19 != null) {
              let url = value19;
              this.$offer(`${name}'s avatar`, url, void 0);
            } else if (value19 == null)
              this.$say(`${name} has no avatar to show`);
          }
        } else if (value18 === "server_avatar") {
          this.base = [as_str(value15?.avatar) ?? "", name_of(value15)];
          {
            let value20 = this.$server();
            if (value20 != null) {
              let server = value20;
              this.$ask("people.member", { server, person: subject }, "member");
            } else if (value20 == null)
              this.$say("This isn't a server, so there is no server avatar");
          }
        } else if (value18 === "member") {
          let value21 = clone(this.base), base = value21[0], name = value21[1];
          {
            let value22 = filter(as_str(value15?.avatar), (a) => !is_empty(a) && !equal(a, base));
            if (value22 != null) {
              let url = value22;
              this.$offer(`${name}'s server avatar`, url, void 0);
            } else if (value22 == null)
              this.$say(`${name} has no server avatar here`);
          }
        } else if (value18 === "banner") {
          let name = name_of(value15), url = filter(as_str(value15?.banner), (b) => !is_empty(b)), colour = map(as_u64(value15?.accent), (c) => integer(c)), colour23;
          {
            let value24 = as_str(this.host.string("banner_colour"));
            if (value24 === "always")
              colour23 = colour;
            else if (value24 === "never")
              colour23 = void 0;
            else if ((() => url == null)())
              colour23 = colour;
            else
              colour23 = void 0;
          }
          {
            let value25 = [url, colour23];
            if (value25[0] != null) {
              let url26 = value25[0], colour27 = value25[1];
              this.$offer(`${name}'s banner`, url26, colour27);
            } else if (value25[0] == null && value25[1] != null) {
              let colour28 = value25[1];
              this.$offer_colour(`${name}'s banner colour`, colour28);
            } else if (value25[0] == null && value25[1] == null)
              this.$say(`${name} has no banner to show`);
          }
        } else if (value18 === "icon") {
          let found = and_then(as_array(value15), (all) => find(iter(all), (s) => equal(as_str(s?.id), subject))), name = and_then(found, (s) => as_str(s?.name)) ?? "This server";
          {
            let value29 = filter(and_then(found, (s) => as_str(s?.icon)), (i) => !is_empty(i));
            if (value29 != null) {
              let url = value29;
              this.$offer(`${name}'s icon`, url, void 0);
            } else if (value29 == null)
              this.$say(`${name} has no icon to show`);
          }
        }
      }
    }
    $offer(title, url, colour) {
      let banner = ends_with(title, "'s banner");
      this.view = Object.assign(new View, {
        title,
        shown: url,
        full: this.$full_of(url),
        colour,
        banner
      }), this.$act();
    }
    $offer_colour(title, colour) {
      this.view = Object.assign(new View, {
        title,
        shown: "",
        full: "",
        colour,
        banner: !1
      }), this.$act();
    }
    $act() {
      let value30 = as_str(this.host.string("click"));
      if (value30 === "browser" && (() => !is_empty(this.view.full))()) {
        if (!this.$open_full())
          this.$window();
      } else if (value30 === "copy") {
        let text31;
        if (is_empty(this.view.full))
          text31 = map(this.view.colour, hex) ?? "";
        else
          text31 = clone(this.view.full);
        if (!this.$copy(text31))
          this.$window();
      } else
        this.$window();
    }
    $open_full() {
      let url = clone(this.view.full);
      return !(() => {
        let value32 = this.host.ask("open.url", { url }, "open");
        if (value32 != null && (has(value32, "denied") || has(value32, "error")))
          return !0;
        else
          return !1;
      })();
    }
    $copy(text) {
      let value33 = this.host.ask("clipboard.write", { text }, "copy");
      if (value33 != null && (has(value33, "denied") || has(value33, "error")))
        return !1;
      else
        return this.$say("Copied to clipboard"), !0;
    }
    $window() {
      let view = this.view, rows = [row([title(view.title)])];
      if (!is_empty(view.shown)) {
        let picture = image(restyled(view.shown, this.host.string("format"), this.host.string("animated_format"), "512"), view.title);
        if (picture.width = PICTURE_SIDE, picture.height = (() => {
          if (view.banner)
            return BANNER_HEIGHT;
          else
            return PICTURE_SIDE;
        })(), rows = append(rows, row([picture])), this.host.boolean("details"))
          rows = append(rows, row([muted(`Opens as ${describe(view.full)}`)]));
      }
      {
        let value34, colour;
        if ((value34 = view.colour, value34 != null) && (colour = value34, !0))
          rows = append(rows, row([
            swatch(hex(colour), ""),
            code(hex(colour)),
            small(secondary("copy_colour", "Copy colour"))
          ]));
      }
      let buttons = [];
      if (!is_empty(view.full))
        buttons = append(buttons, secondary("copy", "Copy link")), buttons = append(buttons, primary("open", "Open full size"));
      if (!is_empty(buttons))
        rows = append(rows, end_buttons(buttons));
      dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show("Rows on a person's and a server's menu that show their avatar, banner or icon.", [
        ["Picture", ["format", "animated_format", "full_size", "size"]],
        ["When you choose a row", ["click", "details", "toast"]],
        ["Rows", ["show_avatar", "show_server_avatar", "show_banner", "show_icon", "banner_colour"]]
      ]);
      return;
    }
    $answered(ctx) {
      for (let item35 of items(this.host.absorb(ctx).replies)) {
        let tag = item35[0], answer = item35[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value36;
        if (value36 = event, value36?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value37 = input;
      if (value37?.kind === "menu") {
        let { action, target } = value37;
        this.$start(action, target);
      } else if (value37?.kind === "widget" && (() => {
        let { slot, id } = value37;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value37;
        {
          let value38 = as_str(id);
          if (value38 === "open") {
            if (!this.$open_full())
              this.$say("Yapfast couldn't open the link; use Copy link");
          } else if (value38 === "copy") {
            let text = clone(this.view.full);
            if (!this.$copy(text))
              this.$say("Yapfast couldn't copy the link");
          } else if (value38 === "copy_colour") {
            let text = map(this.view.colour, hex) ?? "";
            if (!this.$copy(text))
              this.$say("Yapfast couldn't copy the colour");
          }
        }
      }
    }
  }
  var plugin = new ViewIcons;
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
