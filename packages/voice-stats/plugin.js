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

  // packages/voice-stats/main.js
  var exports_main = {};
  __export(exports_main, {
    Stats: () => Stats,
    Time: () => Time,
    spoken: () => spoken
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-stats/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-stats",
    name: "Voice Stats",
    version: "1.0.1",
    description: "Counts how long you spend in voice calls with each person, while you are in the call together, and shows it on their profile and in a Voice time together menu row. /voicestats lists the people you have talked with the longest. Everything stays on this computer. A port of Equicord's VoiceStats.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-stats",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-stats",
    script: "plugin.js",
    limits: { memory_pages: 64, storage_bytes: 1048576 },
    activation: { on: ["startup", "command", "menu", "event:voice_state", "event:profile_open"] },
    permissions: { capabilities: ["voice.read", "people.read", "storage"] },
    menus: [{ target: "user", label: "Voice time together", icon: "clock", action: "together" }],
    commands: [
      {
        name: "voicestats",
        description: "List the people you have spent the most time in calls with",
        options: [{ name: "search", type: "string", description: "A name or an ID" }]
      },
      { name: "voicestats-reset", description: "Forget all voice time" }
    ],
    settings: [
      { key: "profile", type: "bool", label: "Show it on profiles", description: "Adds a line to the profile of anyone you've spent call time with.", default: !0 },
      { key: "top", type: "integer", label: "People listed by /voicestats", default: 10, min: 3, max: 30 },
      { key: "alone", type: "bool", label: "Count time when it is only the two of you", description: "Off counts only calls with three people or more.", default: !0 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get;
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
  function entry(x, key) {
    let put = (make) => {
      if (!has(x, key))
        insert(x, key, make());
      return x[key];
    };
    return {
      $or_insert: (v) => put(() => v),
      $or_default: () => put(() => []),
      $or_insert_with: put,
      $and_modify(fn) {
        if (has(x, key))
          fn(x[key]);
        return this;
      }
    };
  }
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_string = (x) => typeof x === "string";
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }), timers_cancel = (tag) => call("timers.cancel", { tag });
  class Pattern {
    constructor(source) {
      this.source = source, this.flags = "";
    }
    $case_insensitive(yes) {
      if (yes)
        this.flags += "i";
      return this;
    }
    $multi_line(yes) {
      if (yes)
        this.flags += "m";
      return this;
    }
    $dot_matches_new_line(yes) {
      if (yes)
        this.flags += "s";
      return this;
    }
    $size_limit(limit) {
      return this.limit = limit, this;
    }
    $build() {
      if (this.source.length > (this.limit ?? 65536))
        return error("Pattern too long");
      try {
        return this.re = new RegExp(this.source.replace(/^\(\?i\)/, ""), this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g"), this;
      } catch (e) {
        return error(String(e));
      }
    }
    $is_match(text) {
      return this.re.lastIndex = 0, this.re.test(text);
    }
    $replace_all(text, replacement) {
      return text.replace(this.re, replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n));
    }
    $find_iter(text) {
      return iter([...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        $start: () => m.index,
        $end: () => m.index + m[0].length
      })));
    }
    $captures(text) {
      return this.re.lastIndex = 0, this.re.exec(text) ?? void 0;
    }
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function title(text35) {
    return cell("title", text35);
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }

  // kit/index.js
  class ProfileOpen {
    person = "";
    server = void 0;
    large = !1;
    beside_dm = !1;
    static of(event) {
      try {
        if (!equal(to_string(event.kind), "profile_open"))
          return;
        let payload = event.payload;
        return Object.assign(new ProfileOpen, {
          person: requireValue(filter(as_str(payload?.person), (person) => !is_empty(person))),
          server: map(filter(as_str(payload?.server), (server) => !is_empty(server)), to_owned),
          large: as_bool(payload?.large) ?? !1,
          beside_dm: as_bool(payload?.beside_dm) ?? !1
        });
      } catch (error) {
        return propagate(error);
      }
    }
  }

  // packages/voice-stats/main.js
  function spoken(ms) {
    let seconds = Math.trunc(ms / 1000), value1 = [Math.trunc(seconds / 3600), Math.trunc(seconds % 3600 / 60), seconds % 60], h2 = value1[0], m = value1[1], s = value1[2];
    if (h2 > 0)
      return `${h2}h ${m}m ${s}s`;
    else if (m > 0)
      return `${m}m ${s}s`;
    else
      return `${s}s`;
  }

  class Time {
    name = "";
    ms = 0;
    calls = 0;
  }

  class Stats {
    host = new Host;
    totals = Object.create(null);
    loaded = !1;
    with = [];
    since = 0;
    in_call = !1;
    dirty = !1;
    $load() {
      if (!this.loaded)
        this.totals = this.host.get("totals") ?? Object.create(null), this.loaded = !0;
    }
    $save() {
      if (this.dirty)
        this.host.put("totals", this.totals), this.dirty = !1;
    }
    $accrue(now) {
      if (this.in_call && this.since > 0 && now > this.since) {
        let spent = now - this.since;
        for (let item3 of items(clone(this.with))) {
          let id = item3;
          {
            let time = get_mut(this.totals, id);
            if (time != null)
              time.ms += spent, this.dirty = !0;
          }
        }
      }
      this.since = now;
    }
    $voice(now, call) {
      try {
        this.$load(), this.$accrue(now);
        let people = collect(iter(as_array(call?.people)).filter_map((p) => {
          try {
            return [
              requireValue(as_str(p?.id)),
              as_str(p?.name) ?? "",
              as_bool(p?.own) ?? !1
            ];
          } catch (error) {
            return propagate(error);
          }
        })), was_in = this.in_call;
        this.in_call = is_string(call?.room) && !equal(as_str(call?.phase), "joining");
        let with_ = [], count = len(people);
        if (this.in_call && (this.host.boolean("alone") || count >= 3))
          for (let item5 of items(people)) {
            let id = item5[0], name = item5[1];
            if (item5[2])
              continue;
            let time = entry(this.totals, clone(id)).$or_insert_with(() => new Time);
            if (!is_empty(name))
              time.name = clone(name);
            if (!contains(this.with, id))
              time.calls += 1, this.dirty = !0;
            insert(with_, clone(id));
          }
        if (this.with = with_, this.in_call && !was_in)
          timers_every(60000, "tick");
        else if (!this.in_call && was_in)
          timers_cancel("tick");
        this.$save();
      } catch (error) {
        return propagate(error);
      }
    }
    $time(id) {
      return filter(get(this.totals, id), (time) => time.ms > 0);
    }
    $profile(person) {
      let id = discord_id(person) ?? person;
      this.$load();
      {
        let value6, time;
        if (this.host.boolean("profile") && (value6 = this.$time(id), value6 != null) && (time = value6, !0)) {
          let tree2 = tree([row([icon_text("mic", spoken(time.ms))])]);
          set_slot_for("profile.section", person, tree2);
        } else
          clear_slot_for("profile.section", person);
      }
    }
    $together(person) {
      this.$load();
      let id = discord_id(person) ?? person, rows = [row([title("Voice Time")])];
      {
        let value7 = this.$time(id);
        if (value7 != null) {
          let time = value7;
          {
            let with_8;
            if (is_empty(time.name))
              with_8 = "them";
            else
              with_8 = replace(time.name, "*", "\\*");
            rows = append(rows, row([text(spoken(time.ms))])), rows = append(rows, row([
              muted(`In calls with ${with_8}, over ${time.calls} call${(() => {
                if (equal(time.calls, 1))
                  return "";
                else
                  return "s";
              })()}`)
            ]));
          }
        } else if (value7 == null)
          rows = append(rows, row([
            empty_state("clock", "No voice time together yet", "It adds up while you're in a call with them.")
          ]));
      }
      dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), clear_slot("profile.section");
      return;
    }
    $deactivate(_ctx) {
      this.$accrue(now_ms()), this.$save();
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $timer(_ctx, tag) {
      if (equal(tag, "tick"))
        this.$load(), this.$accrue(now_ms()), this.$save();
      return;
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "voice_state")) {
        let value9 = [event.at, clone(event.payload)], at = value9[0], payload = value9[1];
        this.$voice(at, payload);
      } else {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile(opened.person);
      }
      return;
    }
    $input(_ctx, input) {
      let value11 = input;
      if (value11?.kind === "menu" && (() => {
        let { action, target } = value11;
        return equal(action, "together");
      })()) {
        let { action, target } = value11;
        this.$together(target);
      }
    }
    $command(_ctx, command) {
      if (this.$load(), equal(command.name, "voicestats-reset"))
        return this.totals = clear(this.totals), this.host.remove("totals"), { notice: { text: "Forgot all voice time" } };
      let search = (command.options.search ?? "").trim().toLowerCase(), found = collect(filter(iter(this.totals), (arg12) => {
        let id = arg12[0], t = arg12[1];
        return t.ms > 0 && (is_empty(search) || contains(id, search) || contains(t.name.toLowerCase(), search));
      }));
      if (sort_by(found, (a, b) => cmp(b[1].ms, a[1].ms)), is_empty(found))
        return { notice: { text: "No voice time yet" } };
      let top = integer(clamp(this.host.integer("top"), 3, 30));
      return { notice: { text: collect(map(iter(found).take(top), (arg13) => {
        let id = arg13[0], t = arg13[1];
        return `**${replace(t.name, "*", "\\*")}** \`${id}\`: ${spoken(t.ms)} in ${t.calls} calls`;
      })).join(`
`) } };
    }
  }
  var plugin = new Stats;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    deactivate() {
      return { state: plugin.$deactivate({}) };
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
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
