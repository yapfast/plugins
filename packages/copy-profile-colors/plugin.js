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

  // packages/copy-profile-colors/main.js
  var exports_main = {};
  __export(exports_main, {
    CopyColours: () => CopyColours,
    colours_of: () => colours_of,
    formatted: () => formatted,
    hex: () => hex,
    hsl: () => hsl,
    rgb: () => rgb,
    rgb_parts: () => rgb_parts
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/copy-profile-colors/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copy-profile-colors",
    name: "Copy Profile Colors",
    version: "1.0.1",
    description: "A row in a person's menu that copies their profile's two theme colours, the gradient Nitro gives a profile, and in a server one more for their server profile's. Copy them as the original's line, hex, RGB, HSL, a CSS gradient, Discord's numbers or JSON, or pick one from a window that shows every form. A profile without a theme can give its banner colour instead. A port of Equicord's CopyProfileColors.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copy-profile-colors",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copy-profile-colors",
    script: "plugin.js",
    limits: { memory_pages: 32 },
    activation: { on: ["menu", "event:room_selected"] },
    permissions: { capabilities: ["clipboard.write", "people.read", "servers.read"] },
    menus: [
      { target: "user", icon: "palette", label: "Copy Profile Colors", action: "main" },
      { target: "user", icon: "palette", label: "Copy server profile colors", action: "server", when: { dm: !1 } }
    ],
    settings: [
      {
        key: "format",
        type: "select",
        label: "Copy them as",
        description: "Equicord's form is Primary-color #…, Secondary-Color #…, as the original copies them.",
        default: "equicord",
        options: [
          { value: "equicord", label: "Equicord's form" },
          { value: "hex", label: "Hex: #101111, #653066" },
          { value: "hex_lines", label: "Hex, one per line" },
          { value: "rgb", label: "RGB: rgb(16, 17, 17), …" },
          { value: "hsl", label: "HSL: hsl(180, 3%, 6%), …" },
          { value: "css", label: "A CSS gradient" },
          { value: "decimal", label: "Discord's numbers: 1052945, …" },
          { value: "json", label: 'JSON: ["#101111", "#653066"]' },
          { value: "pick", label: "Show every form to pick from" }
        ]
      },
      { key: "upper", type: "bool", label: "Write hex in capitals", default: !1 },
      { key: "accent", type: "bool", label: "Copy the banner colour when there's no theme", description: "A profile without Nitro's theme colours often has one banner colour. Off, it says there are none, as the original does.", default: !0 },
      { key: "toast", type: "bool", label: "Say what was copied", default: !0 }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var rem_euclid = (a, b) => (a % b + b) % b;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];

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
  var room_parts = discord_room_parts;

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
  function divider() {
    return { kind: "divider" };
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
  }
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/copy-profile-colors/main.js
  function hex(colour, upper) {
    let text = `#${format(colour & 16777215, "06x")}`;
    if (upper)
      return text.toUpperCase();
    else
      return text;
  }
  function rgb_parts(colour) {
    return [integer(colour >> 16), colour >> 8 & 255, colour & 255];
  }
  function rgb(colour) {
    let value1 = rgb_parts(colour), r = value1[0], g = value1[1], b = value1[2];
    return `rgb(${r}, ${g}, ${b})`;
  }
  function hsl(colour) {
    let value2 = rgb_parts(colour), r = value2[0], g = value2[1], b = value2[2], value3 = [Number(r) / 255, Number(g) / 255, Number(b) / 255], r4 = value3[0], g5 = value3[1], b6 = value3[2], max = Math.max(Math.max(r4, g5), b6), min = Math.min(Math.min(r4, g5), b6), light = (max + min) / 2, delta = max - min, value8 = (() => {
      if (equal(delta, 0))
        return [0, 0];
      else {
        let saturation = delta / (1 - Math.abs(2 * light - 1)), hue7;
        if (equal(max, r4))
          hue7 = 60 * rem_euclid((g5 - b6) / delta, 6);
        else if (equal(max, g5))
          hue7 = 60 * ((b6 - r4) / delta + 2);
        else
          hue7 = 60 * ((r4 - g5) / delta + 4);
        return [hue7, saturation];
      }
    })(), hue = value8[0], saturation = value8[1];
    return `hsl(${integer(Math.round(hue)) % 360}, ${integer(Math.round(saturation * 100))}%, ${integer(Math.round(light * 100))}%)`;
  }
  function formatted(colours, format, upper) {
    let hexes = collect(map(iter(colours), (c) => hex(c, upper)));
    {
      let value9 = [format, colours];
      if (value9[0] === "equicord" && value9[1].length === 2) {
        let primary = value9[1][0], secondary = value9[1][1];
        return `Primary-color ${hex(primary, upper)}, Secondary-Color ${hex(secondary, upper)}`;
      } else if (value9[0] === "equicord" && value9[1].length === 1) {
        let only = value9[1][0];
        return `Banner-color ${hex(only, upper)}`;
      } else if (value9[0] === "hex_lines")
        return hexes.join(`
`);
      else if (value9[0] === "rgb")
        return collect(map(iter(colours), (c) => rgb(c))).join(", ");
      else if (value9[0] === "hsl")
        return collect(map(iter(colours), (c) => hsl(c))).join(", ");
      else if (value9[0] === "css" && value9[1].length === 2) {
        let primary = value9[1][0], secondary = value9[1][1];
        return `linear-gradient(${hex(primary, upper)}, ${hex(secondary, upper)})`;
      } else if (value9[0] === "decimal")
        return collect(map(iter(colours), (c) => to_string(c & 16777215))).join(", ");
      else if (value9[0] === "json")
        return `[${collect(map(iter(hexes), (h10) => `"${h10}"`)).join(", ")}]`;
      else
        return hexes.join(", ");
    }
  }
  function colours_of(profile, accent) {
    let theme = collect(iter(as_array(profile?.theme_colours)).filter_map((c) => map(as_u64(c), (c11) => integer(c11))));
    if (len(theme) >= 2)
      return [clone(theme.slice(0, 2)), !0];
    {
      let value12, colour;
      if (accent && (value12 = as_u64(profile?.accent), value12 != null) && (colour = value12, !0))
        return [[integer(colour)], !1];
    }
    return;
  }

  class CopyColours {
    host = new Host;
    room = "";
    offered = [];
    offered_names = [];
    $server() {
      return filter(map(room_parts(this.room), (arg13) => arg13[0]), (server) => !equal(server, "@me"));
    }
    $start(person, in_server) {
      let server14;
      if (in_server)
        server14 = this.$server();
      else
        server14 = void 0;
      if (in_server && server14 == null)
        toast("This is a DM, so it copies their main profile's colours");
      let tag15;
      if (server14 != null)
        tag15 = "server";
      else
        tag15 = "main";
      let payload16;
      {
        let value17 = server14;
        if (value17 != null)
          payload16 = { person, server: value17 };
        else if (value17 == null)
          payload16 = { person };
      }
      {
        let answer = this.host.ask("people.profile", payload16, tag15);
        if (answer != null)
          this.$reply(tag15, answer);
      }
    }
    $reply(tag, answer) {
      if (equal(tag, "selected"))
        return;
      if (equal(tag, "copy")) {
        {
          let value20, reason;
          if ((value20 = answer, has(value20, "denied") || has(value20, "error")) && (reason = value20.error?.message ?? value20.denied?.reason, !0))
            toast(`Error copying profile colors! ${reason}`);
        }
        return;
      }
      let profile21;
      {
        let value22 = answer;
        if (has(value22, "ok"))
          profile21 = value22.ok;
        else if (has(value22, "denied") || has(value22, "error")) {
          let reason = value22.error?.message ?? value22.denied?.reason;
          toast(`Couldn't read their profile: ${reason}`);
          return;
        } else
          return;
      }
      let name = filter(as_str(profile21?.name), (n) => !is_empty(n)) ?? "They", value23 = colours_of(profile21, this.host.boolean("accent"));
      if (value23 == null) {
        let place24;
        if (equal(tag, "server"))
          place24 = "server profile";
        else
          place24 = "profile";
        toast(`No profile colors found! ${name} hasn't given their ${place24} a theme`);
        return;
      }
      let colours = value23[0], theme = value23[1], format = this.host.string("format"), upper = this.host.boolean("upper");
      if (equal(format, "pick")) {
        this.$offer(name, colours, theme, upper);
        return;
      }
      let text = formatted(colours, format, upper), value25 = (() => {
        if (theme)
          return ["profile colors", "Profile colors copied to clipboard!"];
        else
          return ["banner color (no theme)", "Banner color copied to clipboard!"];
      })(), what = value25[0], said = value25[1];
      this.$copy(text, `${name}'s ${what}`, said);
    }
    $copy(text, what, said) {
      let value26 = this.host.ask("clipboard.write", { text }, "copy");
      if (value26 != null && has(value26, "denied"))
        this.offered = [text], this.offered_names = [what], dialog(tree([
          row([title(what)]),
          row([muted("The profile came after the click could copy. Copy it from here.")]),
          row([code(text)]),
          end_buttons([primary("copy.0", "Copy")])
        ]));
      else if (value26 != null && has(value26, "error")) {
        let message = value26.error?.message ?? value26.denied?.reason;
        toast(`Error copying profile colors! ${message}`);
      } else if (this.host.boolean("toast"))
        toast(said);
    }
    $offer(name, colours, theme, upper) {
      let rows = [
        row([
          title(`${name}'s ${(() => {
            if (theme)
              return "profile colors";
            else
              return "banner color";
          })()}`)
        ])
      ], offered = [], names = [], labels27;
      if (theme)
        labels27 = ["Primary", "Secondary"];
      else
        labels27 = ["Banner"];
      for (let item28 of items(zip(iter(colours), labels27))) {
        let colour = item28[0], label = item28[1];
        if (len(rows) > 1)
          rows = append(rows, row([divider()]));
        rows = append(rows, row([swatch(hex(colour, upper), ""), caption(label)]));
        for (let item29 of items([
          ["Hex", hex(colour, upper)],
          ["RGB", rgb(colour)],
          ["HSL", hsl(colour)],
          ["Discord's number", to_string(colour & 16777215)]
        ])) {
          let kind = item29[0], form = item29[1];
          rows = append(rows, row([
            setting(form, kind, small(secondary(`copy.${len(offered)}`, "Copy")))
          ])), names = append(names, `the ${label.toLowerCase()} colour's ${(() => {
            if (equal(kind, "Discord's number"))
              return "number";
            else
              return kind;
          })()}`), offered = append(offered, form);
        }
      }
      if (equal(len(colours), 2)) {
        let both = formatted(colours, "equicord", upper), css = formatted(colours, "css", upper);
        rows = append(rows, row([divider()])), rows = append(rows, row([
          swatch(hex(colours[0], upper), ""),
          swatch(hex(colours[1], upper), ""),
          caption("Both")
        ]));
        for (let item30 of items([
          ["As the original copies them", both, "both colours"],
          ["CSS gradient", css, "the CSS gradient"]
        ])) {
          let kind = item30[0], form = item30[1], what = item30[2];
          rows = append(rows, row([
            setting(form, kind, small(secondary(`copy.${len(offered)}`, "Copy")))
          ])), names = append(names, what), offered = append(offered, form);
        }
      }
      this.offered = offered, this.offered_names = names, dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      for (let item31 of items(this.host.absorb(ctx).replies)) {
        let tag = item31[0], answer = item31[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value32;
        if (value32 = event, value32?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value33 = input;
      if (value33?.kind === "menu") {
        let { action, target } = value33;
        {
          let value34 = as_str(action);
          if (value34 === "main")
            this.$start(target, !1);
          else if (value34 === "server")
            this.$start(target, !0);
        }
      } else if (value33?.kind === "widget" && (() => {
        let { slot, id } = value33;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value33;
        {
          let index = and_then(strip_prefix(id, "copy."), (n) => ok(parse(n)));
          {
            let value35, text;
            if ((value35 = and_then(index, (n) => clone(get(this.offered, n))), value35 != null) && (text = value35, !0)) {
              let what = otherwise(and_then(index, (n) => clone(get(this.offered_names, n))), () => "the colour");
              this.$copy(text, what, "Copied to clipboard!");
            }
          }
        }
      }
    }
  }
  var plugin = new CopyColours;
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
