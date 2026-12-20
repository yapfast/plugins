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

  // packages/character-counter/main.js
  var exports_main = {};
  __export(exports_main, {
    Counted: () => Counted,
    Counter: () => Counter,
    Look: () => Look,
    SECTIONS: () => SECTIONS,
    View: () => View,
    banner_tree: () => banner_tree,
    composer_tree: () => composer_tree,
    length: () => length,
    selected: () => selected,
    tone: () => tone,
    view: () => view
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/character-counter/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.character-counter",
    name: "Character Counter",
    version: "1.0.2",
    description: "Counts the characters in the message box against Discord's limit, beside the composer's buttons or in a banner, and turns yellow and red as you near it. A port of Vencord's CharacterCounter and BetterDiscord's CharCounter.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/character-counter",
    source: "https://github.com/yapfast/plugins/tree/main/packages/character-counter",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:composer_change", "event:room_selected"] },
    permissions: { capabilities: ["drafts.read", "servers.read"] },
    settings: [
      {
        key: "plan",
        type: "select",
        label: "Message limit",
        default: "standard",
        description: "Discord allows 2000 characters per message, 4000 with Nitro. Yapfast can't tell which account you have.",
        options: [
          { value: "standard", label: "2000 (standard)" },
          { value: "nitro", label: "4000 (Nitro)" },
          { value: "custom", label: "My own number" }
        ]
      },
      {
        key: "custom_limit",
        type: "integer",
        label: "Own limit",
        default: 2000,
        min: 1,
        max: 1e5,
        description: "Counted against instead of Discord's.",
        when: { show: { setting: "plan", is: "custom" } }
      },
      {
        key: "count_spaces",
        type: "bool",
        label: "Count spaces and line breaks",
        default: !0,
        description: "Discord counts them against the limit."
      },
      {
        key: "where",
        type: "select",
        label: "Show the counter",
        default: "composer",
        options: [
          { value: "composer", label: "Beside the composer's buttons" },
          { value: "banner", label: "In a banner over the chat" }
        ]
      },
      {
        key: "format",
        type: "select",
        label: "What it says",
        default: "count",
        options: [
          { value: "count", label: "Count / limit (120/2000)" },
          { value: "left", label: "Characters left (1880 left)" },
          { value: "used", label: "Count alone (120)" },
          { value: "percent", label: "Percent of the limit (6%)" }
        ]
      },
      {
        key: "show_after",
        type: "slider",
        label: "Only show after this much of the limit",
        default: 0,
        min: 0,
        max: 100,
        step: 5,
        description: "A percent of the limit; 0 shows the counter as soon as you type."
      },
      { key: "show_empty", type: "bool", label: "Show it with an empty box", default: !1 },
      {
        key: "show_selected",
        type: "bool",
        label: "Count the selected text too",
        default: !1,
        description: "Adds the selection's length in front (3/120/2000). Yapfast only learns the selection when you type or click the counter, so it can lag behind the mouse."
      },
      {
        key: "colour_effects",
        type: "bool",
        label: "Colour it as you near the limit",
        default: !0,
        description: "Muted at first, then yellow, then red."
      },
      {
        key: "warn_at",
        type: "integer",
        label: "Turns yellow at (% of the limit)",
        default: 50,
        min: 1,
        max: 100,
        when: { show: { setting: "colour_effects", is: !0 } }
      },
      {
        key: "danger_at",
        type: "integer",
        label: "Turns red at (% of the limit)",
        default: 90,
        min: 1,
        max: 100,
        when: { show: { setting: "colour_effects", is: !0 } }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure");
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
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0];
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
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var len_utf8 = (x) => String(x).length, len_utf16 = len_utf8;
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
  function decodeUtf8(a, lossy) {
    if (!a)
      return;
    let s = "";
    for (let i = 0;i < a.length; ) {
      let first = a[i++];
      if (first <= 127) {
        s += String.fromCharCode(first);
        continue;
      }
      let count = first < 194 || first > 244 ? 0 : first < 224 ? 1 : first < 240 ? 2 : 3, code = first & 127 >> count + 1, j = 0;
      while (j < count && i < a.length) {
        let b = a[i];
        if (b < 128 || b > 191)
          break;
        if (!j && (first === 224 && b < 160 || first === 237 && b > 159 || first === 240 && b < 144 || first === 244 && b > 143))
          break;
        i++, j++, code = code * 64 + (b & 63);
      }
      if (!count || j !== count) {
        if (!lossy)
          return error("invalid UTF-8");
        code = 65533;
      }
      s += String.fromCodePoint(code);
    }
    return s;
  }
  var from_utf8 = (a) => decodeUtf8(a, !1);
  var encode_utf16 = (x) => iter(x.split(""));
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function toned(cell45, tone) {
    return cell45.tone = cell_tone(tone), cell45;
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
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

  // packages/character-counter/main.js
  var SECTIONS = [
    ["Limit", ["plan", "custom_limit", "count_spaces"]],
    ["Counter", ["where", "format", "show_after", "show_empty", "show_selected"]],
    ["Colours", ["colour_effects", "warn_at", "danger_at"]]
  ];
  function length(text, spaces) {
    if (spaces)
      return encode_utf16(text).count();
    else
      return map(filter(chars(text), (c) => !is_whitespace(c)), len_utf16).sum();
  }
  function selected(body, selection, spaces) {
    if (!selection)
      return 0;
    let bytes = bytesArray(body), lo = Math.min(...selection), hi = Math.max(...selection);
    if (lo < 0 || hi > bytes.length)
      return 0;
    let part = from_utf8(bytes.slice(lo, hi));
    return typeof part === "string" ? length(part, spaces) : 0;
  }
  function tone(percent, look) {
    if (!look.effects)
      return "normal";
    else if (percent >= look.danger_at)
      return "danger";
    else if (percent >= look.warn_at)
      return "warning";
    else
      return "muted";
  }
  function view(count, look) {
    if (equal(count.length, 0) && !look.show_empty)
      return;
    let limit = Math.max(look.limit, 1), percent = count.length * 100 / limit;
    if (percent < look.show_after && !equal(count.length, 0))
      return;
    let shown2;
    {
      let value3 = as_str(look.format);
      if (value3 === "left") {
        let left = integer(limit) - integer(count.length);
        if (left >= 0)
          shown2 = `${left} left`;
        else
          shown2 = `${-left} over`;
      } else if (value3 === "used")
        shown2 = to_string(count.length);
      else if (value3 === "percent")
        shown2 = `${integer(Math.floor(percent))}%`;
      else
        shown2 = `${count.length}/${limit}`;
    }
    let words4;
    if (look.show_selected && count.selected > 0)
      words4 = `${count.selected}/${shown2}`;
    else
      words4 = shown2;
    let detail = `${count.length} of ${limit} characters (${integer(Math.floor(percent))}%)`;
    if (count.length > limit)
      detail += `, ${count.length - limit} over: it needs ${div_ceil(count.length, limit)} messages`;
    else
      detail += `, ${limit - count.length} left`;
    if (count.selected > 0)
      detail += `; ${count.selected} selected`;
    return Object.assign(new View, { words: words4, tone: tone(percent, look), detail });
  }
  function composer_tree(view5) {
    let cells = [];
    if ((() => {
      let value6 = view5.tone;
      if (value6 === "warning" || value6 === "danger")
        return !0;
      else
        return !1;
    })()) {
      let glyph = icon_button("level", "text-case", view5.detail);
      glyph.tone = view5.tone, glyph.selected = !0, cells = append(cells, glyph);
    }
    return cells = append(cells, tip(button("count", view5.words), view5.detail)), tree([row(cells)]);
  }
  function banner_tree(view7) {
    return tree([
      row([
        with_icon(toned(text(view7.words), view7.tone), "text-case"),
        muted(view7.detail)
      ])
    ]);
  }

  class Look {
    limit = 0;
    format = "";
    show_after = 0;
    show_empty = !1;
    show_selected = !1;
    effects = !1;
    warn_at = 0;
    danger_at = 0;
  }

  class Counted {
    length = 0;
    selected = 0;
  }

  class View {
    words = "";
    tone = "";
    detail = "";
  }

  class Counter {
    host = new Host;
    room = "";
    counts = Object.create(null);
    drawn = void 0;
    $look() {
      let limit8;
      {
        let value9 = as_str(this.host.string("plan"));
        if (value9 === "nitro")
          limit8 = 4000;
        else if (value9 === "custom")
          limit8 = integer(clamp(this.host.integer("custom_limit"), 1, 1e5));
        else
          limit8 = 2000;
      }
      return Object.assign(new Look, {
        limit: limit8,
        format: this.host.string("format"),
        show_after: clamp(this.host.number("show_after"), 0, 100),
        show_empty: this.host.boolean("show_empty"),
        show_selected: this.host.boolean("show_selected"),
        effects: this.host.boolean("colour_effects"),
        warn_at: this.host.number("warn_at"),
        danger_at: this.host.number("danger_at")
      });
    }
    $clear() {
      let slot = take(this.drawn, (v) => this.drawn = void 0);
      if (slot != null)
        clear_slot(slot);
    }
    $draw() {
      let look = this.$look(), count = get(this.counts, this.room) ?? "", value11 = view(count, look);
      if (value11 == null) {
        this.$clear();
        return;
      }
      let view12 = value11, value13 = (() => {
        if (equal(this.host.string("where"), "banner"))
          return ["banner", banner_tree(view12)];
        else
          return ["composer", composer_tree(view12)];
      })(), slot = value13[0], tree = value13[1];
      if (is_some_and(this.drawn, (old) => !equal(old, slot)))
        this.$clear();
      set_slot(slot, tree), this.drawn = slot;
    }
    $ask_draft(room) {
      if (is_empty(room))
        return;
      let tag = `draft:${room}`;
      {
        let answer = this.host.ask("composer.get_draft", { room, detail: !0 }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value15 = strip_prefix(tag, "draft:");
        if (value15 == null)
          return;
        let room = value15, value16 = answer;
        if (!has(value16, "ok"))
          return;
        let draft = value16.ok, spaces = this.host.boolean("count_spaces"), value18 = (() => {
          let value17 = draft;
          if (typeof value17 === "string")
            return [clone(value17), void 0];
          else {
            let other = value17;
            return [
              as_str(other?.body) ?? "",
              and_then(as_array(other?.selection), (pair) => {
                try {
                  return [
                    integer(requireValue(as_u64(requireValue(first(pair))))),
                    integer(requireValue(as_u64(requireValue(get(pair, 1)))))
                  ];
                } catch (error) {
                  return propagate(error);
                }
              })
            ];
          }
        })(), body = value18[0], selection = value18[1], count = Object.assign(new Counted, {
          length: length(body, spaces),
          selected: selected(body, selection, spaces)
        });
        if (insert(this.counts, room, count), equal(room, this.room))
          this.$draw();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), show("Counts what you type in the message box against Discord's limit, and warns you before a message gets too long.", SECTIONS);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item19 of items(answers.replies)) {
        let tag = item19[0], answer = item19[1];
        this.$reply(tag, answer);
      }
      if (touched) {
        this.$clear(), this.$draw();
        let room = clone(this.room);
        if (!is_empty(room))
          this.$ask_draft(room);
      }
    }
    $event(_ctx, event) {
      {
        let value20 = as_str(to_string(event.kind));
        if (value20 === "room_selected") {
          this.room = event.room ?? "";
          let room = clone(this.room);
          this.$draw(), this.$ask_draft(room);
        } else if (value20 === "composer_change") {
          let room = as_str(event.payload?.room) ?? event.room ?? "", text = as_str(event.payload?.text) ?? "", spaces = this.host.boolean("count_spaces");
          if (insert(this.counts, clone(room), Object.assign(new Counted, { length: length(text, spaces), selected: 0 })), is_empty(this.room))
            this.room = clone(room);
          if (equal(room, this.room)) {
            if (this.$draw(), this.host.boolean("show_selected"))
              this.$ask_draft(room);
          }
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value21 = input;
      if (value21?.kind !== "widget")
        return;
      let { slot, id } = value21;
      if (equal(slot, "composer") && (equal(id, "count") || equal(id, "level"))) {
        let room = clone(this.room);
        this.$ask_draft(room);
        let look = this.$look(), count = get(this.counts, room) ?? "", shown = Object.assign(look, { show_after: 0, show_empty: !0 });
        {
          let view23 = view(count, shown);
          if (view23 != null)
            toast(view23.detail);
        }
      }
    }
  }
  var plugin = new Counter;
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
