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

  // packages/voice-channel-log/main.js
  var exports_main = {};
  __export(exports_main, {
    CHANNELS: () => CHANNELS,
    Call: () => Call,
    Entry: () => Entry,
    Log: () => Log,
    Person: () => Person,
    changes: () => changes,
    clock: () => clock,
    date: () => date,
    elapsed: () => elapsed,
    event_icon: () => event_icon
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-channel-log/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-channel-log",
    name: "Voice Channel Log",
    version: "1.0.1",
    description: "Keeps a log of what happens in the voice call you are in, with joins, leaves, mutes, deafens, cameras and screen shares, and shows it with /vclog. A port of Equicord's VoiceChannelLog.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-channel-log",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-channel-log",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: ["event:voice_state", "command"]
    },
    permissions: {
      capabilities: ["voice.read", "storage", "people.read"]
    },
    commands: [
      { name: "vclog", description: "Show the log of the voice channel you are in, or the last one you were in" },
      { name: "vclog-clear", description: "Forget the voice channel logs" }
    ],
    settings: [
      { key: "joins", type: "bool", label: "Log Join Leave", description: "Log when users join, leave, or move between voice channels.", default: !0 },
      { key: "server", type: "bool", label: "Log Mute Deafen", description: "Log when users are server muted or deafened.", default: !0 },
      { key: "camera", type: "bool", label: "Log Video", description: "Log when users turn their camera on or off.", default: !0 },
      { key: "stream", type: "bool", label: "Log Stream", description: "Log when users start or stop screensharing.", default: !0 },
      { key: "ignore_blocked", type: "bool", label: "Ignore Blocked Users", description: "Do not log blocked users.", default: !1 },
      { key: "mutes", type: "bool", label: "Log when users mute or deafen themselves", default: !0 },
      { key: "self", type: "bool", label: "Log what you do yourself", default: !0 },
      { key: "most", type: "integer", label: "Entries kept per channel", default: 200, min: 20, max: 1000 },
      { key: "system_time", type: "bool", label: "Times in this computer's time zone", default: !0 },
      {
        key: "offset",
        type: "integer",
        label: "Hours from UTC, when not the computer's",
        default: 0,
        min: -12,
        max: 14,
        when: { show: { setting: "system_time", is: !1 } }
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x), unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has;
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var checked_sub = (a, b) => a < b ? void 0 : a - b;
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  var call_send = call;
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/voice-channel-log/main.js
  var CHANNELS = 12;
  function changes(before, after) {
    let out = [], name = (p, id) => {
      if (is_empty(p.name))
        return id;
      else
        return clone(p.name);
    };
    if (!equal(before.room, after.room)) {
      if (after.room != null) {
        out = append(out, ["Join", "You", "Joined the channel", !0]);
        for (let item2 of items(filter(iter(after.people), (arg1) => !arg1[1].own))) {
          let id = item2[0], p = item2[1];
          out = append(out, ["Join", name(p, id), "Was already in the channel", !1]);
        }
      }
      return out;
    }
    for (let item3 of items(after.people)) {
      let id = item3[0], p = item3[1], who = name(p, id);
      {
        let value4 = get(before.people, id);
        if (value4 == null)
          out = append(out, ["Join", who, "Joined the channel", p.own]);
        else if (value4 != null) {
          let was = value4;
          for (let item5 of items([
            ["Mute", p.muted, was.muted, "Muted", "Unmuted"],
            ["Mute", p.deafened, was.deafened, "Deafened", "Undeafened"],
            ["Server", p.server_muted, was.server_muted, "Server muted", "Server unmuted"],
            ["Camera", p.video, was.video, "Turned on camera", "Turned off camera"],
            ["Stream", p.streaming, was.streaming, "Started screensharing", "Stopped screensharing"]
          ])) {
            let kind = item5[0], now = item5[1], then = item5[2], on = item5[3], off = item5[4];
            if (!equal(now, then))
              out = append(out, [
                kind,
                clone(who),
                (() => {
                  if (now)
                    return on;
                  else
                    return off;
                })(),
                p.own
              ]);
          }
        }
      }
    }
    for (let item6 of items(before.people)) {
      let id = item6[0], p = item6[1];
      if (!contains_key(after.people, id))
        out = append(out, ["Join", name(p, id), "Left the channel", p.own]);
    }
    return out;
  }
  function clock(ms, offset) {
    let secs = integer(Math.trunc(ms / 1000)) + offset * 60, day = rem_euclid(secs, 86400), value7 = [Math.trunc(day / 3600), Math.trunc(day % 3600 / 60)], hour = value7[0], minute = value7[1];
    return `${(() => {
      if (equal(hour % 12, 0))
        return 12;
      else
        return hour % 12;
    })()}:${format(minute, "02")} ${(() => {
      if (hour < 12)
        return "AM";
      else
        return "PM";
    })()}`;
  }
  function event_icon(what) {
    let what8 = what.toLowerCase();
    if (starts_with(what8, "left"))
      return "chevron-left";
    else if (contains(what8, "deafen"))
      return "volume-off";
    else if (contains(what8, "mute"))
      return "mic-off";
    else if (contains(what8, "camera"))
      return "image";
    else if (contains(what8, "screenshar"))
      return "eye";
    else
      return "chevron-right";
  }
  function elapsed(start, at) {
    try {
      let minutes = Math.trunc(requireValue(checked_sub(at, start)) / 60000);
      return (() => {
        let value9 = [Math.trunc(minutes / 60), minutes % 60];
        if (value9[0] === 0 && value9[1] === 0)
          return "start of call";
        else if (value9[0] === 0)
          return `${value9[1]}m into the call`;
        else {
          let h10 = value9[0], m = value9[1];
          return `${h10}h ${m}m into the call`;
        }
      })();
    } catch (error) {
      return propagate(error);
    }
  }
  function date(ms, offset) {
    let days = div_euclid(integer(Math.trunc(ms / 1000)) + offset * 60, 86400), z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month11;
    if (mp < 10)
      month11 = mp + 3;
    else
      month11 = mp - 9;
    let year = yoe + era * 400 + Number(month11 <= 2), DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${DAYS[integer(rem_euclid(days, 7))]} ${MONTHS[integer(month11 - 1)]} ${format(day, "02")} ${year}`;
  }

  class Person {
    name = "";
    muted = !1;
    deafened = !1;
    server_muted = !1;
    video = !1;
    streaming = !1;
    own = !1;
  }

  class Call {
    room = void 0;
    name = "";
    people = Object.create(null);
    static read(value) {
      try {
        let flag = (p, k) => as_bool(p[k]) ?? !1, people = dictionary(iter(as_array(value?.people)).filter_map((p) => {
          try {
            return [
              requireValue(as_str(p?.id)),
              Object.assign(new Person, {
                name: as_str(p?.name) ?? "",
                muted: flag(p, "muted"),
                deafened: flag(p, "deafened"),
                server_muted: flag(p, "server_muted"),
                video: flag(p, "video"),
                streaming: flag(p, "streaming"),
                own: flag(p, "own")
              })
            ];
          } catch (error) {
            return propagate(error);
          }
        }));
        return Object.assign(new Call, {
          room: map(as_str(value?.room), to_owned),
          name: as_str(value?.name) ?? "",
          people
        });
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Log {
    host = new Host;
    call = new Call;
    shown = void 0;
    blocked = [];
    $offset_minutes() {
      if (this.host.boolean("system_time"))
        for (let item12 of items(["app.locale", "app.version"])) {
          let method = item12;
          {
            let value13, answer, value14, minutes;
            if ((value13 = call_send(method, {}), !failed(value13) && has(value13, "ok")) && (answer = value13.ok, !0) && (value14 = as_i64(answer?.utc_offset_minutes), value14 != null) && (minutes = value14, !0))
              return minutes;
          }
        }
      return this.host.integer("offset") * 60;
    }
    $wanted(kind, own) {
      if (own && !this.host.boolean("self"))
        return !1;
      return this.host.boolean((() => {
        let value15 = kind;
        if (value15 === "Join")
          return "joins";
        else if (value15 === "Mute")
          return "mutes";
        else if (value15 === "Server")
          return "server";
        else if (value15 === "Camera")
          return "camera";
        else if (value15 === "Stream")
          return "stream";
      })());
    }
    $read_blocked() {
      if (!this.host.boolean("ignore_blocked"))
        return;
      {
        let answer = this.host.ask("people.blocked", {}, "blocked");
        if (answer != null)
          this.$reply("blocked", answer);
      }
    }
    $reply(tag, answer) {
      let value17, people;
      if ((value17 = [tag, answer], value17[0] === "blocked" && has(value17[1], "ok") && Array.isArray(value17[1].ok)) && (people = value17[1].ok, !0)) {
        this.blocked = unique(iter(people).filter_map((person) => map(as_str(person?.id), to_owned)));
        let call = take(this.call, (next) => this.call = next);
        this.call = this.$seen(call);
      }
    }
    $seen(call) {
      if (this.host.boolean("ignore_blocked"))
        retain(call.people, (id, person) => person.own || !contains(this.blocked, id));
      return call;
    }
    static draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Logging", [
        form(["joins", "server", "camera", "stream", "ignore_blocked", "system_time", "offset"])
      ]);
      rows = extended(rows, group("Added in this port", [form(["mutes", "self", "most"])])), set_slot("settings.page", tree(rows));
    }
    $logs() {
      return this.host.get("logs") ?? Object.create(null);
    }
    $show(room) {
      let logs = this.$logs(), room18 = otherwise(map(room, to_owned), () => this.host.get("last")), value20 = and_then(room18, (room19) => map(get(logs, room19), (log) => [room19, log]));
      if (value20 == null)
        return { notice: { text: "Nothing logged yet: join a voice channel first" } };
      let room21 = value20[0], name = value20[1][0], entries = value20[1][1].map((data) => ({ variant: data.length === 3 ? "Full" : "Line", data }));
      this.shown = room21;
      let offset = this.$offset_minutes(), SHOWN = 70, tree2 = [row([title(`${name} logs`)])];
      if (len(entries) > SHOWN)
        tree2 = append(tree2, row([muted(`The newest ${SHOWN} of ${len(entries)} entries`)]));
      if (is_empty(entries))
        tree2 = append(tree2, row([empty_state("", "No logs to display.", "")]));
      let day = "", start = void 0;
      for (let item22 of items(entries.slice(0, saturating_sub(len(entries), SHOWN)))) {
        let entry = item22;
        {
          let value23, at, who, what;
          if ((value23 = entry, value23?.variant === "Full") && (at = value23.data[0], !0) && (who = value23.data[1], !0) && (what = value23.data[2], !0) && equal(who, "You") && equal(what, "Joined the channel"))
            start = at;
        }
      }
      for (let item24 of items(entries.slice(saturating_sub(len(entries), SHOWN), void 0))) {
        let entry = item24, at = Entry.prototype.$at.call(entry), today = date(at, offset);
        if (!equal(today, day))
          tree2 = append(tree2, row([caption(today)])), day = today;
        let value26 = (() => {
          let value25 = entry;
          if (value25?.variant === "Full") {
            let who = value25.data[1], what = value25.data[2];
            return [as_str(who), as_str(what)];
          } else if (value25?.variant === "Line") {
            let line = value25.data[1];
            return [as_str(line), ""];
          }
        })(), who = value26[0], what = value26[1];
        if (equal(who, "You") && equal(what, "Joined the channel"))
          start = at;
        let stamp = text(clock(at, offset)), time27;
        {
          let value28 = and_then(start, (start29) => elapsed(start29, at));
          if (value28 != null) {
            let into = value28;
            time27 = at_end(grid(1, [at_end(clone(stamp)), at_end(small(muted(into)))]));
          } else if (value28 == null)
            time27 = at_end(stamp);
        }
        let icon = glyph(event_icon(what), "muted"), line = list_row("", who, what, !0, [time27, icon]);
        line.width = 32, line.small = !0, tree2 = append(tree2, row([line]));
      }
      return tree2 = append(tree2, end_buttons([danger("clear", "Clear logs")])), dialog(tree(tree2)), "none";
    }
    $clear() {
      let value30 = clone(this.shown);
      if (value30 == null)
        return;
      let room = value30, logs = this.$logs();
      {
        let log = get_mut(logs, room);
        if (log != null)
          log[1] = clear(log[1]), this.host.put("logs", logs);
      }
      this.$show(room);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$read_blocked();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item32 of items(answers.replies)) {
        let tag = item32[0], answer = item32[1];
        this.$reply(tag, answer);
      }
      if (iter(answers.settings).any((key) => equal(key, "ignore_blocked")))
        this.$read_blocked();
    }
    $event(_ctx, event) {
      if (!equal(to_string(event.kind), "voice_state"))
        return;
      let after = this.$seen(Call.read(event.payload));
      if (!equal(after.room != null, this.call.room != null))
        if (after.room != null)
          set_slot("call.actions", tree([row([icon_button("logs", "file", "Voice channel logs")])]));
        else
          clear_slot("call.actions");
      let found = changes(this.call, after);
      this.call = after;
      let value33 = clone(this.call.room);
      if (value33 == null)
        return;
      let room = value33, lines = collect(map(filter(iter(found), (arg35) => {
        let kind = arg35[0], own = arg35[3];
        return this.$wanted(kind, own);
      }), (arg34) => {
        let who = arg34[1], what = arg34[2];
        return [who, what];
      }));
      if (is_empty(lines))
        return;
      let logs = this.$logs(), most = integer(Math.max(this.host.integer("most"), 20)), at = event.at, entry2 = entry(logs, clone(room)).$or_insert_with(() => [clone(this.call.name), []]);
      entry2[0] = clone(this.call.name), extend(entry2[1], map(iter(lines), (arg36) => {
        let who = arg36[0], what = arg36[1];
        return [at, who, what];
      }));
      let over = saturating_sub(len(entry2[1]), most);
      drain(entry2[1], range(0, over));
      while (len(logs) > CHANNELS) {
        let oldest = map(iter(logs).min_by_key((arg38) => {
          let entries = arg38[1][1];
          return map_or(last(entries), 0, (entry2) => entry2[0]);
        }), (arg37) => {
          let k = arg37[0];
          return clone(k);
        });
        {
          let value39 = oldest;
          if (value39 != null && (() => !equal(value39, room))())
            remove(logs, value39);
          else
            break;
        }
      }
      this.host.put("logs", logs), this.host.put("last", room);
      return;
    }
    $command(_ctx, command) {
      if (equal(command.name, "vclog-clear"))
        return this.host.put("logs", Object.create(null)), { notice: { text: "Voice logs cleared" } };
      let room = clone(this.call.room);
      return this.$show(room);
    }
    $input(_ctx, input) {
      let value40 = input;
      if (value40?.kind === "widget" && (() => {
        let { slot, id } = value40;
        return equal(slot, "dialog") && equal(id, "clear");
      })()) {
        let { slot, id } = value40;
        this.$clear();
      } else if (value40?.kind === "widget" && (() => {
        let { slot, id } = value40;
        return equal(slot, "call.actions") && equal(id, "logs");
      })()) {
        let { slot, id } = value40;
        {
          let room = clone(this.call.room);
          {
            let value41, text;
            if ((value41 = this.$show(room), value41?.notice != null) && (text = value41.notice.text, !0))
              toast(text);
          }
        }
      } else if (value40?.kind === "widget" && (() => {
        let { slot, id } = value40;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id } = value40;
        Log.draw_page();
      } else if (value40?.kind === "dismissed" && (() => {
        let slot = value40.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value40.slot;
        this.shown = void 0;
      }
    }
  }

  class Entry {
    $at() {
      let value42 = this;
      if (value42?.variant === "Full" || value42?.variant === "Line")
        return value42.data[0];
    }
  }
  var plugin = new Log;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    command(command) {
      return plugin.$command({}, command);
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
