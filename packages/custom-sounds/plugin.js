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

  // packages/custom-sounds/main.js
  var exports_main = {};
  __export(exports_main, {
    CHUNK: () => CHUNK,
    MOST_BYTES: () => MOST_BYTES,
    Override: () => Override,
    PIECE: () => PIECE,
    Reading: () => Reading,
    SOUNDS: () => SOUNDS,
    Sounds: () => Sounds,
    imported: () => imported,
    matches: () => matches,
    replacement: () => replacement
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }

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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  var extend_from_slice = extend;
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
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0, decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  var from_utf8_lossy = (a) => decodeUtf8(a, !0);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
  function base64_decode(s) {
    if (typeof s !== "string" || s.length % 4 === 1)
      return;
    let last = s.length;
    while (last && s[last - 1] === "=")
      last--;
    if (s.length - last > 2 || last % 4 === 1)
      return;
    let bits = 0, n = 0, i = 0, out = new Uint8Array(Math.floor(last * 3 / 4));
    for (let j = 0;j < last; j++) {
      let v = alphabet.indexOf(s[j]);
      if (v < 0)
        return;
      if (n = n << 6 | v, bits += 6, bits >= 8)
        bits -= 8, out[i++] = n >> bits & 255;
    }
    return out;
  }
  var log_info = log;
  var fract = (x) => x - Math.trunc(x);
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function slider(id, text14, value, min, max) {
    return { kind: "slider", id, text: clip(text14, 64), value: number_text(value), min, max };
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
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
  function switch_(id, label, description, on) {
    return { kind: "toggle", id, text: clip(label, 200), description: clip(description, 600), checked: on };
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/custom-sounds/main.js
  var SOUNDS = [
    ["deafen", "Deafen", "deafen"],
    ["mention", "Mention", "mention1"],
    ["message", "Message", "message1"],
    ["mute", "Mute", "mute"],
    ["stream_stop", "Stream Ended", "stream_ended"],
    ["stream_start", "Stream Started", "stream_started"],
    ["viewer_join", "Stream User Joined", "stream_user_joined"],
    ["viewer_leave", "Stream User Left", "stream_user_left"],
    ["undeafen", "Undeafen", "undeafen"],
    ["unmute", "Unmute", "unmute"],
    ["join", "User Join", "user_join"],
    ["leave", "User Leave", "user_leave"]
  ], MOST_BYTES = 761856, CHUNK = 393216, PIECE = 524288;
  function replacement(event, over, file) {
    try {
      if (!over.enabled)
        return;
      if (equal(over.selected, "custom")) {
        let file1 = requireValue(file);
        return { event, sound_base64: file1, volume: over.volume };
      }
      return { event, volume: over.volume };
    } catch (error) {
      return propagate(error);
    }
  }
  function matches(query, name, id) {
    let query2 = query.trim().toLowerCase();
    return is_empty(query2) || contains(name.toLowerCase(), query2) || contains(id.toLowerCase(), query2);
  }
  function imported(text) {
    try {
      let file = requireValue(map_err(json(text), (error) => to_string(error))), value3 = as_array(file?.overrides);
      if (value3 == null)
        return error("it has no overrides");
      return collect(iter(value3).filter_map((setting) => {
        try {
          return [requireValue(as_str(setting?.id)), Override.read(setting)];
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }

  class Override {
    enabled = !1;
    selected = "";
    volume = 0;
    file = void 0;
    static default_() {
      return Object.assign(new Override, {
        enabled: !1,
        selected: "default",
        volume: 100,
        file: void 0
      });
    }
    static read(value) {
      return Object.assign(new Override, {
        enabled: equal(value?.enabled, !0),
        selected: (() => {
          let value4 = as_str(value?.selectedSound);
          if (value4 != null && value4 === "custom")
            return "custom";
          else
            return "default";
        })(),
        volume: map_or(as_u64(value?.volume), 100, (volume) => integer(Math.min(volume, 100))),
        file: map(filter(as_str(value?.selectedFileId), (id) => !is_empty(id)), to_owned)
      });
    }
    $write() {
      return {
        enabled: this.enabled,
        selectedSound: this.selected,
        volume: this.volume,
        selectedFileId: this.file
      };
    }
  }

  class Reading {
    body = 0;
    name = "";
    target = "";
    bytes = [];
  }

  class Sounds {
    host = new Host;
    search = "";
    reading = void 0;
    said = !1;
    $over(id) {
      return map(this.host.get(`o.${id}`), (value) => Override.read(value)) ?? Override.default_();
    }
    $put_over(id, over) {
      this.host.put(`o.${id}`, over.$write());
    }
    $files() {
      try {
        return collect(iter(and_then(this.host.get("files"), (files) => clone(as_array(files))) ?? []).filter_map((file) => {
          try {
            return [
              requireValue(as_str(file?.id)),
              as_str(file?.name) ?? "sound",
              as_u64(file?.chunks) ?? 1
            ];
          } catch (error) {
            return propagate(error);
          }
        }));
      } catch (error) {
        return propagate(error);
      }
    }
    $file(id) {
      try {
        let chunks = requireValue(find(iter(this.$files()), (arg5) => {
          let known = arg5[0];
          return equal(known, id);
        }))[2], whole = "";
        for (let item7 of items(range(0, chunks))) {
          let at = item7;
          whole += requireValue(this.host.get(`file.${id}.${at}`));
        }
        return whole;
      } catch (error) {
        return propagate(error);
      }
    }
    $apply(event, id) {
      let over = this.$over(id), file = and_then(over.file, (file) => this.$file(file)), answer8;
      {
        let value9 = replacement(event, over, file);
        if (value9 != null) {
          let payload = value9;
          answer8 = this.host.ask("sounds.replace", payload, "replace");
        } else if (value9 == null)
          answer8 = this.host.ask("sounds.clear", { event }, "replace");
      }
      {
        let answer11 = answer8;
        if (answer11 != null)
          this.$reply("replace", answer11);
      }
    }
    $apply_all() {
      for (let item12 of items(SOUNDS)) {
        let event = item12[0], id = item12[2];
        this.$apply(event, id);
      }
    }
    $preview(event, id) {
      let over = this.$over(id);
      if (over.enabled && equal(over.selected, "custom")) {
        {
          let value13 = and_then(over.file, (file) => this.$file(file));
          if (value13 != null)
            post("audio.play", { sound_base64: value13, volume: over.volume });
          else if (value13 == null)
            toast("No custom sound file available for preview");
        }
        return;
      }
      post("audio.play_builtin", { sound: event });
    }
    $draw() {
      let rows = [
        row([
          end_buttons([
            small(primary("import", "Import")),
            small(secondary("export", "Export")),
            small(danger("reset", "Reset all")),
            small(ghost("debug", "Debug"))
          ])
        ]),
        row([caption("Search Sounds")]),
        row([input("search", "Search by name or ID", this.search)])
      ], files = this.$files();
      for (let item14 of items(SOUNDS)) {
        let name = item14[1], id = item14[2];
        if (!matches(this.search, name, id))
          continue;
        let over = this.$over(id);
        if (rows = append(rows, row([switch_(`on.${id}`, name, "", over.enabled)])), !over.enabled)
          continue;
        rows = append(rows, end_buttons([small(primary(`preview.${id}`, "Preview"))])), rows = append(rows, row([slider(`volume.${id}`, "Volume", Number(over.volume), 0, 100)]));
        let source15;
        if (equal(over.selected, "custom"))
          source15 = "Custom";
        else
          source15 = "Default";
        if (rows = append(rows, row([
          setting("Sound source", "", dropdown(`source.${id}`, "", ["Default", "Custom"], source15))
        ])), !equal(over.selected, "custom"))
          continue;
        let names = ["Select a file..."];
        names = extended(names, map(iter(files), (arg16) => {
          let name17 = arg16[1];
          return as_str(name17);
        }));
        let chosen = map_or(and_then(over.file, (file) => find(iter(files), (arg20) => {
          let known = arg20[0];
          return equal(known, file);
        })), "Select a file...", (arg18) => {
          let name19 = arg18[1];
          return as_str(name19);
        });
        rows = append(rows, row([setting("Custom file", "", dropdown(`file.${id}`, "", names, chosen))]));
        let buttons = [small(secondary(`upload.${id}`, "Upload new"))];
        if (is_some_and(over.file, (file) => iter(files).any((arg21) => {
          let known = arg21[0];
          return equal(known, file);
        })))
          buttons = append(buttons, small(danger(`delete.${id}`, "Delete selected file")));
        rows = append(rows, end_buttons(buttons));
      }
      set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      let sound = (rest) => find(iter(SOUNDS), (arg22) => {
        let known = arg22[2];
        return equal(known, rest);
      });
      if (equal(id, "#opened")) {
        this.$draw();
        return;
      }
      if (equal(id, "search"))
        this.search = value;
      else if (equal(id, "import")) {
        this.$open("import", "settings to import", ["json"]);
        return;
      } else if (equal(id, "export")) {
        this.$export();
        return;
      } else if (equal(id, "reset")) {
        for (let item23 of items(SOUNDS)) {
          let id24 = item23[2];
          this.$put_over(id24, Override.default_());
        }
        this.$apply_all(), toast("All overrides reset successfully!");
      } else if (equal(id, "debug")) {
        this.$debug();
        return;
      } else {
        let value25, event, sound26;
        if ((value25 = and_then(strip_prefix(id, "on."), sound), value25 != null) && (event = value25[0], !0) && (sound26 = value25[2], !0)) {
          let over = this.$over(sound26);
          over.enabled = equal(value, "true"), this.$put_over(sound26, over), this.$apply(event, sound26);
        } else {
          let value27, event, sound28;
          if ((value27 = and_then(strip_prefix(id, "preview."), sound), value27 != null) && (event = value27[0], !0) && (sound28 = value27[2], !0)) {
            this.$preview(event, sound28);
            return;
          } else {
            let value29, event, sound30;
            if ((value29 = and_then(strip_prefix(id, "volume."), sound), value29 != null) && (event = value29[0], !0) && (sound30 = value29[2], !0)) {
              let value31 = decimal(value);
              if (failed(value31))
                return;
              let volume = value31, over = this.$over(sound30);
              over.volume = integer(clamp(Math.round(volume), 0, 100)), this.$put_over(sound30, over), this.$apply(event, sound30);
              return;
            } else {
              let value32, event, sound33;
              if ((value32 = and_then(strip_prefix(id, "source."), sound), value32 != null) && (event = value32[0], !0) && (sound33 = value32[2], !0)) {
                let over = this.$over(sound33);
                over.selected = (() => {
                  if (equal(value, "Custom"))
                    return "custom";
                  else
                    return "default";
                })(), this.$put_over(sound33, over), this.$apply(event, sound33);
              } else {
                let value34, event, sound35;
                if ((value34 = and_then(strip_prefix(id, "file."), sound), value34 != null) && (event = value34[0], !0) && (sound35 = value34[2], !0)) {
                  let over = this.$over(sound35);
                  over.file = map(find(iter(this.$files()), (arg38) => {
                    let name = arg38[1];
                    return equal(name, value);
                  }), (arg36) => arg36[0]), this.$put_over(sound35, over), this.$apply(event, sound35);
                } else {
                  let value39, name, sound40;
                  if ((value39 = and_then(strip_prefix(id, "upload."), sound), value39 != null) && (name = value39[1], !0) && (sound40 = value39[2], !0)) {
                    this.$open(sound40, `a sound for ${name}`, ["wav", "ogg", "mp3"]);
                    return;
                  } else {
                    let value41, event, sound42;
                    if ((value41 = and_then(strip_prefix(id, "delete."), sound), value41 != null) && (event = value41[0], !0) && (sound42 = value41[2], !0)) {
                      let over = this.$over(sound42);
                      {
                        let value43, file;
                        if ((value43 = take(over.file, (v) => over.file = void 0), value43 != null) && (file = value43, !0))
                          this.$drop_file(file), over.selected = "default", this.$put_over(sound42, over), this.$apply(event, sound42), toast("File deleted successfully");
                      }
                    } else
                      return;
                  }
                }
              }
            }
          }
        }
      }
      this.$draw();
    }
    $open(target, title, extensions) {
      if (this.reading != null)
        return;
      {
        let answer = this.host.ask("files.open", { title, extensions }, `open.${target}`);
        if (answer != null)
          this.$reply(`open.${target}`, answer);
      }
    }
    $drop_file(id) {
      let files = and_then(this.host.get("files"), (v) => clone(as_array(v))) ?? [], chunks = map_or(find(iter(this.$files()), (arg46) => {
        let known = arg46[0];
        return equal(known, id);
      }), 0, (arg45) => arg45[2]);
      retain(files, (file) => !equal(as_str(file?.id), id)), this.host.put("files", files);
      for (let item47 of items(range(0, chunks))) {
        let at = item47;
        this.host.remove(`file.${id}.${at}`);
      }
    }
    $keep_file(name, bytes) {
      try {
        let files = and_then(this.host.get("files"), (v) => clone(as_array(v))) ?? [], id = to_string(map_or(iter(files).filter_map((file) => {
          try {
            return ok(parse(requireValue(as_str(file?.id))));
          } catch (error) {
            return propagate(error);
          }
        }).max(), 1, (n) => n + 1)), chunks2 = collect(chunks(bytes, CHUNK));
        for (let item48 of items(iter(chunks2).enumerate())) {
          let at = item48[0], chunk = item48[1];
          this.host.put(`file.${id}.${at}`, base64_encode(chunk));
        }
        return files = append(files, { id, name: clip(name, 60), chunks: len(chunks2) }), this.host.put("files", files), id;
      } catch (error) {
        return propagate(error);
      }
    }
    $export() {
      let overrides = collect(iter(SOUNDS).filter_map((arg49) => {
        let id = arg49[2], over = this.$over(id);
        return over.enabled || !equal(over.selected, "default") ? (() => ({
          id,
          enabled: over.enabled,
          selectedSound: over.selected,
          selectedFileId: over.file,
          volume: over.volume
        }))() : void 0;
      })), count = len(overrides), text = json_to_string_pretty({
        overrides,
        __note: "Audio files are not included in exports and will need to be re-uploaded after import"
      }) ?? "";
      {
        let answer = this.host.ask("files.save", { name: "customSounds-settings.json", text }, `export.${count}`);
        if (answer != null)
          this.$reply(`export.${count}`, answer);
      }
    }
    $debug() {
      let files = this.$files();
      log_info(`[CustomSounds] Stored files: ${len(files)}`);
      for (let item51 of items(files)) {
        let id = item51[0], name = item51[1], chunks = item51[2];
        log_info(`[CustomSounds] File ${id}: ${name}, ${chunks} chunk(s)`);
      }
      let enabled = 0;
      for (let item52 of items(SOUNDS)) {
        let name = item52[1], id = item52[2], over = this.$over(id);
        enabled += Number(over.enabled), log_info(`[CustomSounds] ${id} (${name}): enabled ${over.enabled}, selectedSound ${over.selected}, selectedFileId ${format(over.file, "?")}, volume ${over.volume}`);
      }
      log_info(`[CustomSounds] Total enabled overrides: ${enabled}`);
    }
    $read_on() {
      let value53 = this.reading;
      if (value53 == null)
        return;
      let reading = value53, payload = { body: reading.body, offset: len(reading.bytes), length: PIECE };
      {
        let answer = this.host.ask("http.read", payload, "read");
        if (answer != null)
          this.$reply("read", answer);
      }
    }
    $read_whole(reading) {
      if (post("http.release", { body: reading.body }), equal(reading.target, "import")) {
        {
          let value55 = imported(from_utf8_lossy(reading.bytes));
          if (!failed(value55)) {
            let overrides = value55;
            for (let item56 of items(SOUNDS)) {
              let id = item56[2];
              this.$put_over(id, Override.default_());
            }
            for (let item57 of items(overrides)) {
              let id = item57[0], over = item57[1];
              if (iter(SOUNDS).any((arg58) => {
                let known = arg58[2];
                return equal(known, id);
              }))
                this.$put_over(id, over);
            }
            this.$apply_all(), toast("Settings imported successfully!");
          } else if (failed(value55))
            toast("Error importing settings. Check console for details.");
        }
        this.$draw();
        return;
      }
      let value60 = find(iter(SOUNDS), (arg59) => {
        let id = arg59[2];
        return equal(id, reading.target);
      });
      if (value60 == null)
        return;
      let event = value60[0], sound = value60[2], id = this.$keep_file(reading.name, reading.bytes), over = this.$over(sound);
      over.file = id, over.selected = "custom", this.$put_over(sound, over), this.$apply(event, sound), toast(`File uploaded successfully: ${reading.name}`), this.$draw();
    }
    $reply(tag, answer) {
      if (equal(tag, "replace")) {
        {
          let value61, reason;
          if ((value61 = answer, has(value61, "denied") || has(value61, "error")) && (reason = value61.error?.message ?? value61.denied?.reason, !0) && !this.said)
            this.said = !0, toast(`Couldn't change the sound: ${reason}`);
        }
        return;
      }
      {
        let count = strip_prefix(tag, "export.");
        if (count != null) {
          {
            let value63 = answer;
            if (has(value63, "ok") && (() => {
              let saved = value63.ok;
              return equal(saved?.saved, !0);
            })()) {
              let saved = value63.ok;
              toast(`Exported ${count} settings (audio files not included)`);
            } else if (has(value63, "denied") || has(value63, "error")) {
              let reason = value63.error?.message ?? value63.denied?.reason;
              toast(`Couldn't export: ${reason}`);
            }
          }
          return;
        }
      }
      {
        let target = strip_prefix(tag, "open.");
        if (target != null) {
          let opened65;
          {
            let value66 = answer;
            if (has(value66, "ok"))
              opened65 = value66.ok;
            else if (has(value66, "denied") || has(value66, "error")) {
              let reason = value66.error?.message ?? value66.denied?.reason;
              toast(`Error uploading file: ${reason}`);
              return;
            } else
              return;
          }
          let value68 = filter(as_u64(opened65?.body), (arg67) => equal(opened65?.opened, !0));
          if (value68 == null)
            return;
          let body = value68, name = as_str(opened65?.name) ?? "sound", bytes = as_u64(opened65?.bytes) ?? 0, limit69;
          if (equal(target, "import"))
            limit69 = 1048576;
          else
            limit69 = MOST_BYTES;
          if (bytes > limit69) {
            post("http.release", { body }), toast(`${name} is ${div_ceil(bytes, 1024)} KB: Yapfast takes a sound up to ${Math.trunc(MOST_BYTES / 1024)} KB, and plays its first 10 seconds`);
            return;
          }
          if (!equal(target, "import"))
            toast("Uploading file...");
          this.reading = Object.assign(new Reading, { body, name, target, bytes: [] }), this.$read_on();
          return;
        }
      }
      if (equal(tag, "read")) {
        let value70 = take(this.reading, (v) => this.reading = void 0);
        if (value70 == null)
          return;
        let reading = value70, piece71;
        {
          let value72 = answer;
          if (has(value72, "ok"))
            piece71 = value72.ok;
          else if (has(value72, "denied") || has(value72, "error")) {
            let reason = value72.error?.message ?? value72.denied?.reason;
            post("http.release", { body: reading.body }), toast(`Error uploading file: ${reason}`);
            return;
          } else
            return;
        }
        {
          let data = and_then(as_str(piece71?.data_base64), base64_decode);
          if (data != null)
            extend_from_slice(reading.bytes, data);
        }
        if (equal(piece71?.eof, !0) || integer(len(reading.bytes)) >= Math.max(MOST_BYTES, 1048576))
          this.$read_whole(reading);
        else
          this.reading = reading, this.$read_on();
      }
    }
    $activate(_ctx, _activation) {
      for (let item74 of items(SOUNDS)) {
        let event = item74[0], id = item74[2];
        if (this.$over(id).enabled)
          this.$apply(event, id);
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item75 of items(answers.replies)) {
        let tag = item75[0], answer = item75[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value76, slot, id, value;
      if ((value76 = input, value76?.kind === "widget") && (slot = value76.slot, !0) && (id = value76.id, !0) && (value = value76.value, !0) && equal(slot, "settings.page"))
        this.$page_input(id, value);
    }
  }
  var plugin = new Sounds;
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
