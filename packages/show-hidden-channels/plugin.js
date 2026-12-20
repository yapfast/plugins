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

  // packages/show-hidden-channels/main.js
  var exports_main = {};
  __export(exports_main, {
    Hidden: () => Hidden,
    ShowHiddenChannels: () => ShowHiddenChannels,
    VIEW_CHANNEL: () => VIEW_CHANNEL,
    guild_of: () => guild_of,
    kind_icon: () => kind_icon,
    kind_name: () => kind_name,
    read: () => read,
    server_of_room: () => server_of_room,
    who_can_see: () => who_can_see
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-hidden-channels/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-hidden-channels",
    name: "Show Hidden Channels",
    version: "1.1.1",
    description: "Lists the channels of a server you can't see, who is connected to the private voice ones and who may see them, and marks them with an eye or a lock in the channel list. A port of Vencord's ShowHiddenChannels (also Equicord's).",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-hidden-channels",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-hidden-channels",
    script: "plugin.js",
    activation: { on: ["startup", "event:room_selected", "menu"] },
    permissions: { capabilities: ["servers.read", "channels.decorate"] },
    menus: [
      { target: "server", icon: "eye-off", label: "Hidden channels", action: "list" },
      { target: "server_header", icon: "eye-off", label: "Hidden channels", action: "list" }
    ],
    settings: [
      {
        key: "channel_style",
        type: "select",
        label: "Channel style",
        description: "The style used to display hidden channels: as any other, or faded as a muted channel is.",
        default: "classic",
        options: [
          { value: "classic", label: "Classic" },
          { value: "muted", label: "Muted" }
        ]
      },
      {
        key: "show_mode",
        type: "select",
        label: "How hidden channels are marked",
        description: "The mode used to display hidden channels. Yapfast's own Settings > Discord > Show channels you can't access lists them with a lock in place of the channel's icon; this adds a mark after the name. Marks show only where Yapfast lists the channel.",
        default: "lock_icon",
        options: [
          { value: "lock_icon", label: "Lock in the icon's place" },
          { value: "eye_right", label: "Eye icon on the right" },
          { value: "lock_right", label: "Lock icon on the right" }
        ]
      },
      { key: "info_button", type: "bool", label: "Info button on the row", description: "A button on a hidden channel's row, shown under the pointer, opens what is known of it.", default: !0 },
      { key: "group_by_category", type: "bool", label: "Group the list by category", description: "The Hidden channels list puts each channel under its category.", default: !0 },
      { key: "show_access", type: "bool", label: "Show who can see a channel", description: "The roles that may see it, as far as Discord says (it often says nothing).", default: !0 },
      { key: "show_connected", type: "bool", label: "Show who is connected", description: "The people in a hidden voice channel's call, as the sidebar knows them.", default: !0 }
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
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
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
  function glyph(icon, tone) {
    return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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

  // kit/rows.js
  var SLOT = "channel.rows";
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

  // packages/show-hidden-channels/main.js
  var VIEW_CHANNEL = 1024;
  function kind_name(kind) {
    let value1 = kind;
    if (value1 === 2)
      return "voice";
    else if (value1 === 5)
      return "announcement";
    else if (value1 === 13)
      return "stage";
    else if (value1 === 15)
      return "forum";
    else
      return "text";
  }
  function kind_icon(kind) {
    let value2 = kind;
    if (value2 === 2 || value2 === 13)
      return "volume";
    else if (value2 === 5)
      return "bell";
    else if (value2 === 15)
      return "message";
    else
      return "hash";
  }
  function who_can_see(overwrites) {
    let roles = [], members = 0;
    for (let item3 of items(overwrites)) {
      let id = item3[0], member = item3[1], allow = item3[2];
      if (equal(allow & VIEW_CHANNEL, 0))
        continue;
      if (member)
        members += 1;
      else
        roles = append(roles, clone(id));
    }
    return [roles, members];
  }
  function guild_of(server) {
    return discord_server_id(server);
  }
  function server_of_room(room) {
    try {
      let server = requireValue(discord_room_parts(room))[0];
      return !equal(server, "@me") ? (() => `discord:${server}`)() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function read(list) {
    try {
      return collect(iter(list).filter_map((r) => {
        try {
          return Object.assign(new Hidden, {
            room: requireValue(as_str(r?.room)),
            name: as_str(r?.name) ?? "",
            kind: as_u64(r?.kind) ?? 0,
            parent: map(as_str(r?.parent), to_owned),
            position: as_i64(r?.position) ?? 0,
            voice: as_bool(r?.voice) ?? !1
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }

  class Hidden {
    room = "";
    name = "";
    kind = 0;
    parent = void 0;
    position = 0;
    voice = !1;
  }

  class ShowHiddenChannels {
    host = new Host;
    server = "";
    servers = Object.create(null);
    listed = [];
    listed_server = "";
    open = [];
    access = Object.create(null);
    roles = Object.create(null);
    $marking() {
      return !equal(this.host.string("show_mode"), "lock_icon") || this.host.boolean("info_button") || equal(this.host.string("channel_style"), "muted");
    }
    $mark(hidden) {
      let mode = this.host.string("show_mode"), muted = equal(this.host.string("channel_style"), "muted");
      for (let item5 of items(hidden)) {
        let h6 = item5, mark = RowMark.room(h6.room).$muted(muted);
        {
          let value7 = as_str(mode);
          if (value7 === "eye_right")
            mark = mark.$badge(MemberBadge.new_("", "muted").$icon("eye-off")).$tooltip("Hidden channel");
          else if (value7 === "lock_right")
            mark = mark.$badge(MemberBadge.new_("", "muted").$icon("lock")).$tooltip("Hidden channel");
        }
        if (this.host.boolean("info_button"))
          mark = mark.$button("info", "eye", "What is known of this channel");
        mark.$send();
      }
    }
    $ask_hidden(server, tag) {
      let tag8 = `${tag}:${server}`;
      {
        let answer = this.host.ask("rooms.hidden", { server }, tag8);
        if (answer != null)
          this.$reply(tag8, answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value10 = split_once(tag, ":") ?? [tag, ""], what = value10[0], rest = value10[1];
        {
          let value11 = what;
          if (value11 === "mark") {
            let value12, list;
            if (equal(rest, this.server) && (value12 = answer, has(value12, "ok") && Array.isArray(value12.ok)) && (list = value12.ok, !0))
              this.$mark(read(list));
          } else if (value11 === "list") {
            let value13, list;
            if ((value13 = answer, has(value13, "ok") && Array.isArray(value13.ok)) && (list = value13.ok, !0))
              this.listed = read(list), this.listed_server = rest, this.$dialog();
          } else if (value11 === "overwrites") {
            let value14, access;
            if ((value14 = answer, has(value14, "ok")) && (access = value14.ok, !0)) {
              let list = map(as_array(access?.overwrites), (a) => {
                try {
                  return collect(iter(a).filter_map((o) => {
                    try {
                      return [
                        requireValue(as_str(o?.id)),
                        equal(as_str(o?.kind), "member"),
                        and_then(as_str(o?.allow), (n) => ok(parse(n))) ?? 0,
                        and_then(as_str(o?.deny), (n) => ok(parse(n))) ?? 0
                      ];
                    } catch (error) {
                      return propagate(error);
                    }
                  }));
                } catch (error) {
                  return propagate(error);
                }
              }) ?? [];
              insert(this.access, rest, list), this.$dialog();
            }
          } else if (value11 === "roles") {
            let value15, details;
            if ((value15 = answer, has(value15, "ok")) && (details = value15.ok, !0))
              this.roles = map(as_array(details?.roles), (r) => {
                try {
                  return collect(iter(r).filter_map((r16) => {
                    try {
                      return [
                        requireValue(as_str(r16?.id)),
                        requireValue(as_str(r16?.name))
                      ];
                    } catch (error) {
                      return propagate(error);
                    }
                  }));
                } catch (error) {
                  return propagate(error);
                }
              }) ?? Object.create(null), this.$dialog();
          } else if (value11 === "servers") {
            let value17, list;
            if ((value17 = answer, has(value17, "ok") && Array.isArray(value17.ok)) && (list = value17.ok, !0))
              this.servers = dictionary(iter(list).filter_map((s) => {
                try {
                  return [
                    guild_of(requireValue(as_str(s?.id))),
                    requireValue(as_str(s?.name))
                  ];
                } catch (error) {
                  return propagate(error);
                }
              }));
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $show(server) {
      let server18 = `discord:${guild_of(server)}`;
      this.open = clear(this.open), this.access = clear(this.access), this.listed = clear(this.listed), this.listed_server = clone(server18), this.$ask_hidden(server18, "list");
      {
        let value19, answer;
        if (this.host.boolean("show_access") && (value19 = this.host.ask("servers.details", { server: server18 }, "roles:"), value19 != null) && (answer = value19, !0))
          this.$reply("roles:", answer);
      }
      this.$dialog();
    }
    $show_room(room) {
      let value20 = server_of_room(room);
      if (value20 == null)
        return;
      let server = value20;
      this.$show(server), this.$toggle(room);
    }
    $toggle(room) {
      {
        let value21, at;
        if ((value21 = iter(this.open).position((r) => equal(r, room)), value21 != null) && (at = value21, !0))
          remove(this.open, at);
        else if (this.open = append(this.open, room), this.host.boolean("show_access") && !contains_key(this.access, room)) {
          let tag = `overwrites:${room}`;
          {
            let answer = this.host.ask("rooms.overwrites", { room }, tag);
            if (answer != null)
              this.$reply(tag, answer);
          }
        }
      }
      this.$dialog();
    }
    $category_name(hidden) {
      let value23 = hidden.parent;
      if (value23 == null)
        return "No category";
      let parent = value23, guild = guild_of(this.listed_server);
      {
        let value24 = Request.new_("rooms.get", { room: `discord:${guild}:${parent}` }).$call();
        if (has(value24, "ok")) {
          let v = value24.ok;
          return filter(as_str(v?.name), (n) => !is_empty(n)) ?? "Category";
        } else
          return "Category";
      }
    }
    $connected(room) {
      let value25 = Request.new_("rooms.get", { room }).$call();
      if (has(value25, "ok")) {
        let v = value25.ok;
        return map(as_array(v?.voice), (a) => collect(iter(a).filter_map((p) => map(as_str(p?.name), to_owned)))) ?? [];
      } else
        return [];
    }
    $details(h26) {
      let kind = kind_name(h26.kind), rows = [row([muted(`This is a hidden ${kind} channel.`)])];
      if (!h26.voice) {
        let what27;
        if (equal(h26.kind, 15))
          what27 = "posts";
        else
          what27 = "messages";
        rows = append(rows, row([muted(`You can not see the name or ${what27} of this channel.`)]));
      }
      if (this.host.boolean("show_connected") && h26.voice) {
        let people = this.$connected(h26.room);
        rows = append(rows, row([
          muted((() => {
            if (is_empty(people))
              return "Nobody is connected, as far as Yapfast knows.";
            else
              return `Connected: ${people.join(", ")}`;
          })())
        ]));
      }
      if (this.host.boolean("show_access")) {
        let guild = guild_of(this.listed_server), line28;
        {
          let value29 = get(this.access, h26.room);
          if (value29 == null)
            line28 = "Looking up who can see it...";
          else if (value29 != null) {
            let list = value29;
            {
              let value30 = who_can_see(list), roles = value30[0], members = value30[1], names = collect(map(iter(roles), (id) => {
                if (equal(id, guild))
                  return "@everyone";
                else
                  return otherwise(clone(get(this.roles, id)), () => "a role");
              }));
              if (members > 0)
                names = append(names, (() => {
                  if (equal(members, 1))
                    return "1 person";
                  else
                    return `${members} people`;
                })());
              if (is_empty(names))
                line28 = "Discord doesn't say who can see it.";
              else
                line28 = `Can be seen by ${names.join(", ")}`;
            }
          }
        }
        rows = append(rows, row([muted(line28)]));
      }
      return rows;
    }
    $dialog() {
      let name = otherwise(clone(get(this.servers, guild_of(this.listed_server))), () => "this server"), rows = [row([title("Hidden channels")])], count = len(this.listed);
      if (rows = append(rows, row([
        muted((() => {
          let value31 = count;
          if (value31 === 0)
            return `No channel of ${name} is hidden from you.`;
          else if (value31 === 1)
            return `1 channel of ${name} is hidden from you.`;
          else
            return `${value31} channels of ${name} are hidden from you.`;
        })())
      ])), count > 0)
        rows = append(rows, row([
          muted("Discord only says that these channels exist: their names, topics and messages are not sent to you.")
        ]));
      let listed = clone(this.listed);
      sort_by_key(listed, (h32) => [clone(h32.parent), h32.voice, h32.position]);
      let last = void 0;
      for (let item33 of items(listed)) {
        let h34 = item33;
        if (this.host.boolean("group_by_category") && !equal(last, h34.parent))
          rows = append(rows, row([caption(this.$category_name(h34))]));
        last = clone(h34.parent);
        let open = contains(this.open, h34.room), shown35;
        if (is_empty(h34.name.trim()))
          shown35 = "No Access";
        else
          shown35 = clone(h34.name);
        if (rows = append(rows, row([
          glyph(kind_icon(h34.kind), "muted"),
          text(clip(shown35, 80)),
          at_end(small(ghost(`toggle:${h34.room}`, (() => {
            if (open)
              return "Hide details";
            else
              return "Details";
          })())))
        ])), open)
          rows = extended(rows, this.$details(h34));
      }
      set_slot("dialog", tree(rows));
    }
    $room_selected(room) {
      let value36 = server_of_room(room);
      if (value36 == null)
        return;
      let server = value36;
      if (equal(server, this.server))
        return;
      if (this.server = clone(server), this.$marking())
        this.$ask_hidden(server, "mark");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let answer = this.host.ask("servers.list", {}, "servers:");
        if (answer != null)
          this.$reply("servers:", answer);
      }
      {
        let value38, room, value39, id;
        if ((value38 = Request.new_("rooms.selected", {}).$call(), has(value38, "ok")) && (room = value38.ok, !0) && (value39 = as_str(room?.id), value39 != null) && (id = value39, !0))
          this.$room_selected(id);
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item40 of items(answers.replies)) {
        let tag = item40[0], answer = item40[1];
        this.$reply(tag, answer);
      }
      if (touched) {
        if (clear2(void 0).$post(), this.$marking() && !is_empty(this.server)) {
          let server = clone(this.server);
          this.$ask_hidden(server, "mark");
        }
      }
    }
    $event(_ctx, event) {
      {
        let value41, room;
        if (equal(to_string(event.kind), "room_selected") && (value41 = event.room, value41 != null) && (room = value41, !0)) {
          let room42 = room;
          this.$room_selected(room42);
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value43 = input;
      if (value43?.kind === "menu" && (() => {
        let { action, target } = value43;
        return equal(action, "list");
      })()) {
        let { action, target } = value43;
        this.$show(target);
      } else if (value43?.kind === "widget" && (() => {
        let { slot, id, subject } = value43;
        return equal(slot, SLOT) && equal(id, "info");
      })()) {
        let { slot, id, subject } = value43;
        this.$show_room(subject);
      } else if (value43?.kind === "widget" && (() => {
        let { slot, id } = value43;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value43, room = strip_prefix(id, "toggle:");
        if (room != null)
          this.$toggle(room);
      } else if (value43?.kind === "dismissed" && (() => {
        let slot = value43.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value43.slot;
        this.open = clear(this.open);
      }
    }
  }
  var plugin = new ShowHiddenChannels;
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
