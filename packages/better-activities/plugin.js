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

  // packages/better-activities/main.js
  var exports_main = {};
  __export(exports_main, {
    Activities: () => Activities,
    FRESH_MS: () => FRESH_MS,
    Kind: () => Kind,
    Person: () => Person,
    badge: () => badge,
    badge_parts: () => badge_parts,
    read_line: () => read_line
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var concat = (x) => x.some(Array.isArray) ? x.flat() : x.join(""), as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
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
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  class MemberRequest {
    server = "";
    room = "";
    member = "";
    name = "";
    own = !1;
    bot = !1;
    roles = [];
    role_names = [];
    owner = !1;
    permissions = void 0;
    $permission_bits() {
      let value2 = this.permissions;
      if (typeof value2 === "string")
        return parse(value2) ?? 0;
      else if (typeof value2 === "number")
        return as_u64(value2) ?? 0;
      else
        return 0;
    }
  }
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
  // packages/better-activities/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-activities",
    name: "Better Activities",
    version: "1.0.2",
    description: "What people are doing as a bare green icon beside their name in the member list (a gamepad for playing, music for Spotify, a globe for streaming, an eye for watching…), each kind on or off (playing and listening start off, since Yapfast already draws those), people and activities left out by pick. Yapfast already shows each member's activity icon and name under their name, and every activity on their profile, so this adds only the per-kind mark and the filters. A port of Equicord's BetterActivities and BetterDiscord's ActivityIcons.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-activities",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-activities",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup",
        "member.decorate",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "storage"
      ]
    },
    menus: [
      {
        target: "user",
        label: "Hide their activity icons",
        icon: "eye-off",
        action: "hide"
      }
    ],
    settings: [
      {
        key: "member_list",
        type: "bool",
        label: "Member list",
        description: "Show activity icons in the member list",
        default: !0
      },
      {
        key: "names",
        type: "bool",
        label: "Names",
        description: "Show the activity's name beside its icon, within the member list's 16 characters",
        default: !1
      },
      {
        key: "special_first",
        type: "bool",
        label: "Special first",
        description: "Show special activities first (Currently Spotify and Twitch)",
        default: !0
      },
      {
        key: "bots",
        type: "bool",
        label: "Ignore bots",
        description: "Show no icons for bots",
        default: !0
      },
      {
        key: "playing",
        type: "bool",
        label: "Normal activity icons",
        description: "Show icons for normal activities (games and other activities).",
        default: !0
      },
      {
        key: "spotify",
        type: "bool",
        label: "Listening icons",
        description: "Show icons for listening activities (Spotify).",
        default: !0
      },
      {
        key: "listening",
        type: "bool",
        label: "Other listening icons",
        description: "Show icons for listening activities other than Spotify.",
        default: !0
      },
      {
        key: "streaming",
        type: "bool",
        label: "Streaming icons",
        description: "Show icons for streaming activities (Twitch, YouTube).",
        default: !0
      },
      {
        key: "watching",
        type: "bool",
        label: "Watching icons",
        description: "Show icons for watching activities (YouTube Watch Together, etc.).",
        default: !0
      },
      {
        key: "competing",
        type: "bool",
        label: "Competing icons",
        description: "Show icons for competing activities.",
        default: !0
      },
      {
        key: "hang",
        type: "bool",
        label: "Hang out icons",
        description: "Show icons for hanging out.",
        default: !0
      }
    ]
  };

  // packages/better-activities/main.js
  var FRESH_MS = 3000;
  function read_line(line) {
    try {
      let value2 = requireValue(iter([
        ["Listening to ", "listening"],
        ["Playing ", "playing"],
        ["Streaming ", "streaming"],
        ["Watching ", "watching"],
        ["Competing in ", "competing"]
      ]).find_map((arg1) => {
        try {
          let prefix = arg1[0], kind = arg1[1];
          return [requireValue(strip_prefix(line, prefix)), kind];
        } catch (error) {
          return propagate(error);
        }
      })), rest = value2[0], kind = value2[1], name = rest.trim();
      return !is_empty(name) ? (() => [Kind.of(kind, name), name])() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function badge(activities, special_first, names) {
    try {
      let sorted = collect(iter(activities));
      if (special_first)
        sort_by_key(sorted, (arg3) => {
          let kind = arg3[0];
          return !Kind.prototype.$special.call(kind);
        });
      let first2 = requireValue(first(sorted)), marks = [];
      for (let item4 of items(sorted)) {
        let kind = item4[0];
        if (!contains(marks, Kind.prototype.$mark.call(kind)))
          marks = append(marks, Kind.prototype.$mark.call(kind));
      }
      let text5;
      if (names && equal(len(marks), 1))
        text5 = `${first2[0].$mark()} ${first2[1]}`;
      else
        text5 = concat(marks);
      return clip(text5, 16);
    } catch (error) {
      return propagate(error);
    }
  }
  function badge_parts(activities, special_first, names) {
    try {
      let sorted = collect(iter(activities));
      if (special_first)
        sort_by_key(sorted, (arg6) => {
          let kind = arg6[0];
          return !Kind.prototype.$special.call(kind);
        });
      let first2 = requireValue(first(sorted)), kinds = [];
      for (let item7 of items(sorted)) {
        let kind = item7[0];
        if (!iter(kinds).any((seen) => equal(Kind.prototype.$mark.call(seen), Kind.prototype.$mark.call(kind))))
          kinds = append(kinds, kind);
      }
      let text8;
      if (len(kinds) > 1)
        text8 = `+${len(kinds) - 1}`;
      else if (names)
        text8 = clip(first2[1], 16);
      else
        text8 = "";
      return [Kind.prototype.$icon.call(first2[0]), text8];
    } catch (error) {
      return propagate(error);
    }
  }

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      return result;
    }
    id = "";
    name = "";
    avatar = "";
  }

  class Activities {
    host = new Host;
    started = !1;
    lines = Object.create(null);
    names = Object.create(null);
    avatars = Object.create(null);
    fresh = !1;
    unsupported = !1;
    seen = [];
    ignored_people = [];
    ignored_activities = [];
    friends = [];
    pick_person = "";
    pick_activity = "";
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.ignored_people = this.host.get("ignored_people") ?? [], this.ignored_activities = this.host.get("ignored_activities") ?? [], this.$draw_page();
    }
    $read_members() {
      if (this.unsupported || this.fresh)
        return;
      this.fresh = !0, timers_after(FRESH_MS, "stale");
      {
        let value9 = this.host.ask("people.members", {}, "members");
        if (value9 != null && has(value9, "ok") && Array.isArray(value9.ok)) {
          let members = value9.ok;
          this.lines = clear(this.lines);
          for (let item10 of items(members)) {
            let member = item10, value11 = as_str(member?.id);
            if (value11 == null)
              continue;
            let id = value11, id12 = discord_id(id) ?? id;
            {
              let value13, name;
              if ((value13 = as_str(member?.display_name) ?? as_str(member?.name), value13 != null) && (name = value13, !0))
                insert(this.names, clone(id12), name);
            }
            {
              let value14, avatar;
              if ((value14 = filter(as_str(member?.avatar), (avatar) => !is_empty(avatar)), value14 != null) && (avatar = value14, !0))
                insert(this.avatars, clone(id12), avatar);
            }
            {
              let line = as_str(member?.activity);
              if (line != null) {
                {
                  let value16, name;
                  if ((value16 = read_line(line), value16 != null) && (name = value16[1], !0) && len(this.seen) < 64)
                    insert(this.seen, name);
                }
                insert(this.lines, id12, line);
              }
            }
          }
        } else if (value9 != null && value9 === "unsupported")
          this.unsupported = !0;
      }
    }
    $ignored(person) {
      return iter(this.ignored_people).any((ignored) => equal(discord_id(ignored.id) ?? ignored.id, person));
    }
    $wanted(kind, name) {
      return this.host.boolean(Kind.prototype.$setting.call(kind)) && !iter(this.ignored_activities).any((ignored) => eq_ignore_ascii_case(ignored, name));
    }
    $reply(tag, answer) {
      try {
        let value17, friends;
        if (equal(tag, "friends") && (value17 = answer, has(value17, "ok") && Array.isArray(value17.ok)) && (friends = value17.ok, !0))
          this.friends = collect(iter(friends).filter_map((friend) => {
            try {
              return Object.assign(new Person, {
                id: requireValue(as_str(friend?.id)),
                name: requireValue(as_str(friend?.name)),
                avatar: as_str(friend?.avatar) ?? ""
              });
            } catch (error) {
              return propagate(error);
            }
          })), this.$draw_page();
      } catch (error) {
        return propagate(error);
      }
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Member list", [form(["member_list", "names", "special_first", "bots"])]);
      rows = extended(rows, group("Which activities get an icon", [
        form(["playing", "spotify", "listening", "streaming", "watching", "competing", "hang"])
      ]));
      let people = collect(map(iter(this.ignored_people).enumerate(), (arg18) => {
        let index = arg18[0], person = arg18[1];
        return row([
          list_row(person.avatar, person.name, "", !0, [
            ghost(`remove.people.${index}`, "Remove")
          ])
        ]);
      }));
      if (is_empty(people))
        rows = extended(rows, group("People left out", [
          row([
            empty_state("users", "Nobody is left out", "Everyone's activities show. Pick someone below, or right-click them: Hide their activity icons.")
          ])
        ]));
      else
        rows = extended(rows, group(`People left out · ${len(people)}`, people));
      let candidates = this.$person_candidates();
      if (is_empty(candidates))
        rows = append(rows, row([muted("Your friends and the open member list appear here to pick from.")]));
      else {
        let options = collect(map(iter(candidates), (person) => [clone(person.name), clone(person.avatar)])), chosen19;
        if (iter(candidates).any((person) => equal(person.name, this.pick_person)))
          chosen19 = as_str(this.pick_person);
        else
          chosen19 = as_str(options[0][0]);
        rows = append(rows, row([
          setting_with("Leave someone out", "", [
            picker_with_icons("pick.people", "", options, chosen19),
            small(secondary("add.people", "Add"))
          ])
        ]));
      }
      let activities = collect(map(iter(this.ignored_activities).enumerate(), (arg20) => {
        let index = arg20[0], name = arg20[1];
        return row([
          list_row("", name, "", !1, [ghost(`remove.activities.${index}`, "Remove")])
        ]);
      }));
      if (is_empty(activities))
        rows = extended(rows, group("Activities left out", [
          row([
            empty_state("inbox", "No activities are left out", "Every activity shows. Pick one below to hide it everywhere.")
          ])
        ]));
      else
        rows = extended(rows, group(`Activities left out · ${len(activities)}`, activities));
      let seen = collect(map(filter(iter(this.seen), (name) => !contains(this.ignored_activities, name)), as_str));
      if (is_empty(seen))
        rows = append(rows, row([
          muted("Activities appear here to pick from once someone in the member list is doing one.")
        ]));
      else {
        let chosen21;
        if (contains(seen, as_str(this.pick_activity)))
          chosen21 = as_str(this.pick_activity);
        else
          chosen21 = seen[0];
        rows = append(rows, row([
          setting_with("Leave an activity out", "", [
            dropdown("pick.activities", "", seen, chosen21),
            small(secondary("add.activities", "Add"))
          ])
        ]));
      }
      set_slot("settings.page", tree(rows));
    }
    $person_candidates() {
      let all = clone(this.friends);
      for (let item22 of items(this.names)) {
        let id = item22[0], name = item22[1];
        if (!iter(all).any((person) => equal(discord_id(person.id) ?? person.id, id)))
          all = append(all, Object.assign(new Person, {
            id: `discord:${id}`,
            name: clone(name),
            avatar: clone(get(this.avatars, id)) ?? ""
          }));
      }
      return retain(all, (person) => !this.$ignored(discord_id(person.id) ?? person.id)), sort_by_key(all, (person) => person.name.toLowerCase()), truncate(all, 64), all;
    }
    $save_lists() {
      this.host.put("ignored_people", this.ignored_people), this.host.put("ignored_activities", this.ignored_activities), this.$draw_page();
    }
    $page_input(id, value) {
      let value23 = id;
      if (value23 === "#opened") {
        this.$read_members();
        {
          let answer = this.host.ask("people.friends", {}, "friends");
          if (answer != null)
            this.$reply("friends", answer);
        }
        this.$draw_page();
      } else if (value23 === "pick.people")
        this.pick_person = value;
      else if (value23 === "pick.activities")
        this.pick_activity = value;
      else if (value23 === "add.people") {
        let candidates = this.$person_candidates();
        {
          let value25, person;
          if ((value25 = find(iter(candidates), (person) => equal(person.name, this.pick_person)) ?? first(candidates), value25 != null) && (person = value25, !0))
            this.ignored_people = append(this.ignored_people, clone(person)), this.$save_lists();
        }
      } else if (value23 === "add.activities") {
        let seen = collect(clone(filter(iter(this.seen), (name) => !contains(this.ignored_activities, name))));
        {
          let value26, name;
          if ((value26 = find(iter(seen), (name) => equal(name, this.pick_activity)) ?? first(seen), value26 != null) && (name = value26, !0))
            this.ignored_activities = append(this.ignored_activities, clone(name)), this.$save_lists();
        }
      } else {
        let other = value23, value27, index;
        if ((value27 = and_then(strip_prefix(other, "remove.people."), (index) => ok(parse(index))), value27 != null) && (index = value27, !0)) {
          if (index < len(this.ignored_people))
            remove(this.ignored_people, index), this.$save_lists();
        } else {
          let value28, index;
          if ((value28 = and_then(strip_prefix(other, "remove.activities."), (index) => ok(parse(index))), value28 != null) && (index = value28, !0) && index < len(this.ignored_activities))
            remove(this.ignored_activities, index), this.$save_lists();
        }
      }
    }
    $member(request) {
      try {
        if (this.$start(), !this.host.boolean("member_list") || request.bot && this.host.boolean("bots"))
          return;
        let person = discord_id(request.member) ?? request.member;
        if (this.$ignored(person))
          return;
        this.$read_members();
        let value29 = requireValue(read_line(requireValue(get(this.lines, person)))), kind = value29[0], name = value29[1];
        if (!this.$wanted(kind, name))
          return;
        let value30 = requireValue(badge_parts([[kind, name]], this.host.boolean("special_first"), this.host.boolean("names"))), icon = value30[0], text = value30[1];
        return MemberBadge.new_(text, "success").$icon(icon).$look("Plain").$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "stale"))
        this.fresh = !1;
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw_page();
      for (let item31 of items(answers.replies)) {
        let tag = item31[0], answer = item31[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value32 = input;
        if (value32?.kind === "menu" && (() => {
          let { action, target } = value32;
          return equal(action, "hide");
        })()) {
          let { action, target } = value32;
          {
            let id = discord_id(target) ?? target;
            {
              let value33, index;
              if ((value33 = iter(this.ignored_people).position((person) => equal(discord_id(person.id) ?? person.id, id)), value33 != null) && (index = value33, !0))
                remove(this.ignored_people, index), toast("Their activity icons show again once the member list redraws");
              else {
                this.$read_members();
                let name = otherwise(clone(get(this.names, id)), () => "Someone");
                toast(`Hid ${name}'s activity icons, once the member list redraws`);
                let avatar = clone(get(this.avatars, id)) ?? "";
                this.ignored_people = append(this.ignored_people, Object.assign(new Person, { id: clone(target), name, avatar }));
              }
            }
            this.$save_lists();
          }
        } else if (value32?.kind === "widget" && (() => {
          let { slot, id, value } = value32;
          return equal(slot, "settings.page");
        })()) {
          let { slot, id, value } = value32;
          this.$page_input(id, value);
        }
      }
    }
  }

  class Kind {
    static of(kind, name) {
      let value34 = kind;
      if (value34 === "listening" && (() => equal(name, "Spotify"))())
        return "Spotify";
      else if (value34 === "listening")
        return "Listening";
      else if (value34 === "streaming")
        return "Streaming";
      else if (value34 === "watching")
        return "Watching";
      else if (value34 === "competing")
        return "Competing";
      else if (value34 === "hang")
        return "Hang";
      else
        return "Playing";
    }
    $mark() {
      let value35 = this;
      if (value35 === "Playing")
        return "\uD83C\uDFAE";
      else if (value35 === "Spotify")
        return "\uD83C\uDFB5";
      else if (value35 === "Listening")
        return "\uD83C\uDFA7";
      else if (value35 === "Streaming")
        return "\uD83D\uDCE1";
      else if (value35 === "Watching")
        return "\uD83D\uDCFA";
      else if (value35 === "Competing")
        return "\uD83C\uDFC6";
      else if (value35 === "Hang")
        return "\uD83D\uDCAC";
    }
    $icon() {
      let value36 = this;
      if (value36 === "Playing")
        return "gamepad";
      else if (value36 === "Spotify")
        return "music";
      else if (value36 === "Listening")
        return "headphones";
      else if (value36 === "Streaming")
        return "globe";
      else if (value36 === "Watching")
        return "eye";
      else if (value36 === "Competing")
        return "crown";
      else if (value36 === "Hang")
        return "message";
    }
    $setting() {
      let value37 = this;
      if (value37 === "Playing")
        return "playing";
      else if (value37 === "Spotify")
        return "spotify";
      else if (value37 === "Listening")
        return "listening";
      else if (value37 === "Streaming")
        return "streaming";
      else if (value37 === "Watching")
        return "watching";
      else if (value37 === "Competing")
        return "competing";
      else if (value37 === "Hang")
        return "hang";
    }
    $special() {
      return (() => {
        let value38 = this;
        if (value38 === "Spotify" || value38 === "Streaming")
          return !0;
        else
          return !1;
      })();
    }
  }
  var plugin = new Activities;
  register({
    member_decorate(request) {
      return plugin.$member(hydrate(new MemberRequest, request));
    },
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
    }
  });
})();
