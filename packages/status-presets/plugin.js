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

  // packages/status-presets/main.js
  var exports_main = {};
  __export(exports_main, {
    Preset: () => Preset,
    Presets: () => Presets,
    clears: () => clears,
    custom_emoji_name: () => custom_emoji_name,
    payload: () => payload,
    status_name: () => status_name,
    yes: () => yes
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/status-presets/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.status-presets",
    name: "Status Presets",
    version: "1.0.1",
    description: "Remember your custom statuses and set them again with one click or a command: /status Lunch. Presets live in settings or are saved from a command, can carry an emoji and clear themselves after a while, and show as buttons on the plugin's page. A port of Equicord's StatusPresets and BetterDiscord's CustomStatusPresets.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/status-presets",
    source: "https://github.com/yapfast/plugins/tree/main/packages/status-presets",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "presence.write",
        "storage"
      ]
    },
    commands: [
      {
        name: "status",
        description: "Set one of your status presets",
        options: [
          {
            name: "name",
            type: "string",
            required: !0,
            description: "The preset's name"
          }
        ]
      },
      {
        name: "status-save",
        description: "Save a status as a preset",
        options: [
          {
            name: "name",
            type: "string",
            required: !0
          },
          {
            name: "text",
            type: "string",
            required: !0,
            description: "The status line"
          },
          {
            name: "emoji",
            type: "string",
            description: "An emoji to go with it"
          },
          {
            name: "minutes",
            type: "integer",
            description: "Clear it after this many minutes; 0 or none keeps it"
          }
        ]
      },
      {
        name: "status-delete",
        description: "Remove a preset you saved with /status-save",
        options: [
          {
            name: "name",
            type: "string",
            required: !0
          }
        ]
      },
      {
        name: "status-list",
        description: "List your presets"
      },
      {
        name: "status-clear",
        description: "Clear your custom status"
      }
    ],
    settings: [
      {
        key: "presets",
        type: "list",
        label: "Presets",
        max_rows: 64,
        fields: [
          {
            key: "name",
            type: "string",
            label: "Name",
            max_length: 32
          },
          {
            key: "emoji",
            type: "string",
            label: "Emoji",
            max_length: 16
          },
          {
            key: "text",
            type: "string",
            label: "Status",
            max_length: 128
          },
          {
            key: "clear",
            type: "select",
            label: "Clear after",
            default: "minutes",
            options: [
              {
                value: "minutes",
                label: "After the minutes set"
              },
              {
                value: "never",
                label: "Never"
              },
              {
                value: "today",
                label: "Today"
              },
              {
                value: "30",
                label: "Clear after 0.5h"
              },
              {
                value: "60",
                label: "Clear after 1h"
              },
              {
                value: "240",
                label: "Clear after 4h"
              },
              {
                value: "1440",
                label: "Clear after 24h"
              }
            ]
          },
          {
            key: "minutes",
            type: "integer",
            label: 'Minutes, for "after the minutes set"',
            min: 0,
            max: 10080
          },
          {
            key: "status",
            type: "select",
            label: "Status",
            default: "keep",
            options: [
              {
                value: "keep",
                label: "Keep the one you have"
              },
              {
                value: "online",
                label: "Online"
              },
              {
                value: "idle",
                label: "Idle"
              },
              {
                value: "dnd",
                label: "Do Not Disturb"
              },
              {
                value: "invisible",
                label: "Invisible"
              }
            ]
          },
          {
            key: "on",
            type: "bool",
            label: "On",
            default: !0
          }
        ],
        description: "Each preset: its emoji and status text, when it clears, the online status set with it, and a switch (off, it isn't offered), as CustomStatusPresets' list. Presets saved with /status-save show above too; remove those with /status-delete."
      },
      {
        key: "panel",
        type: "bool",
        label: "Show the presets on this page",
        default: !0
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var keys = (x) => iter(Object.keys(x));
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var rem_euclid = (a, b) => (a % b + b) % b;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0, strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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

  // packages/status-presets/main.js
  function yes() {
    return !0;
  }
  function custom_emoji_name(emoji) {
    let inner = and_then(strip_prefix(emoji, "<"), (e) => strip_suffix(e, ">"));
    {
      let value1, inner2, value3, rest, value4, name;
      if ((value1 = inner, value1 != null) && (inner2 = value1, !0) && (value3 = otherwise(strip_prefix(inner2, "a:"), () => strip_prefix(inner2, ":")), value3 != null) && (rest = value3, !0) && (value4 = split_once(rest, ":"), value4 != null) && (name = value4[0], !0) && !is_empty(name))
        return `:${name}:`;
    }
    return emoji;
  }
  function payload(preset, now_ms, offset_minutes) {
    let out = { text: preset.text }, emoji = custom_emoji_name(preset.emoji.trim());
    if (!is_empty(emoji))
      out.emoji = emoji;
    {
      let seconds = preset.$clear_after(now_ms, offset_minutes);
      if (seconds != null)
        out.clear_after = seconds;
    }
    return out;
  }
  function clears(preset) {
    let minutes6;
    {
      let value7 = as_str(preset.clear);
      if (value7 === "never")
        return "";
      else if (value7 === "today")
        return ", clears at midnight";
      else if (value7 === "" || value7 === "minutes")
        minutes6 = preset.minutes;
      else
        minutes6 = parse(value7) ?? 0;
    }
    {
      let value8 = minutes6;
      if (value8 === 0)
        return "";
      else if (value8 === 1)
        return ", clears after 1 minute";
      else if ((() => {
        let m = value8;
        return equal(m % 60, 0) && m >= 60;
      })()) {
        let m = value8;
        return `, clears after ${Math.trunc(m / 60)} hour${(() => {
          if (equal(m, 60))
            return "";
          else
            return "s";
        })()}`;
      } else
        return `, clears after ${value8} minutes`;
    }
  }
  function status_name(status) {
    let value9 = status;
    if (value9 === "online")
      return "Online";
    else if (value9 === "idle")
      return "Idle";
    else if (value9 === "dnd")
      return "Do Not Disturb";
    else if (value9 === "invisible")
      return "Invisible";
    else
      return value9;
  }

  class Preset {
    text = "";
    emoji = "";
    minutes = 0;
    clear = "";
    status = "";
    on = !1;
    $clear_after(now_ms, offset_minutes) {
      let value10 = as_str(this.clear);
      if (value10 === "never")
        return;
      else if (value10 === "today") {
        let day = 86400, local = integer(Math.trunc(now_ms / 1000)) + offset_minutes * 60;
        return integer(day - rem_euclid(local, day));
      } else if (value10 === "" || value10 === "minutes")
        return this.minutes > 0 ? this.minutes * 60 : void 0;
      else
        return map(filter(ok(parse(value10)), (m) => m > 0), (m) => m * 60);
    }
  }

  class Presets {
    host = new Host;
    offset_minutes = 0;
    $all() {
      let all = Object.create(null);
      for (let item11 of items(this.host.rows("presets"))) {
        let row = item11, name = field(row, "name").trim();
        if (!is_empty(name)) {
          let minutes = parse(field(row, "minutes")) ?? 0;
          insert(all, name, Object.assign(new Preset, {
            text: field(row, "text"),
            emoji: field(row, "emoji"),
            minutes,
            clear: field(row, "clear"),
            status: replace(field(row, "status"), "keep", ""),
            on: flag(row, "on", !0)
          }));
        }
      }
      let made = this.host.get("made") ?? Object.create(null);
      for (let item12 of items(made)) {
        let name = item12[0], preset = item12[1];
        entry(all, name).$or_insert(preset);
      }
      return Object.fromEntries(Object.entries(all).sort(([a], [b]) => cmp(a, b)));
    }
    $find(name) {
      let all = this.$all(), wanted = name.trim().toLowerCase();
      return find(iter(all), (arg13) => {
        let known = arg13[0];
        return equal(known.toLowerCase(), wanted);
      });
    }
    $draw() {
      if (!this.host.boolean("panel")) {
        clear_slot("settings.page");
        return;
      }
      let all = collect(filter(iter(this.$all()), (arg14) => arg14[1].on)), rows = [row([caption("Set your status")])];
      if (is_empty(all))
        rows = append(rows, row([
          empty_state("inbox", "No presets yet", "Add one below, or save one with /status-save.")
        ]));
      else
        for (let item15 of items(iter(all).enumerate())) {
          let i = item15[0], name = item15[1][0], preset = item15[1][1], label16;
          if (is_empty(preset.emoji))
            label16 = clone(preset.text);
          else
            label16 = `${preset.emoji} ${preset.text}`;
          let sub = `/status ${name}`;
          if (sub += clears(preset), !is_empty(preset.status))
            sub += `, ${status_name(preset.status)}`;
          rows = append(rows, row([
            tip(list_choice(`p${i}`, "", label16, sub, !1, !1), `Set your status to “${preset.text}”`)
          ]));
        }
      rows = append(rows, row([
        setting("Clear your custom status", "", small(secondary("clear", "Clear")))
      ])), rows = extended(rows, group("Edit presets", [row([settings_form(["presets", "panel"])])])), set_slot("settings.page", tree(rows));
    }
    $set(preset) {
      if (post("discord.set_custom_status", payload(preset, now_ms(), this.offset_minutes)), !is_empty(preset.status))
        post("discord.set_status", { status: preset.status });
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      {
        let value17, locale;
        if ((value17 = this.host.ask("app.locale", {}, "locale"), value17 != null && has(value17, "ok")) && (locale = value17.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item18 of items(answers.replies)) {
        let tag = item18[0], answer = item18[1];
        {
          let value19, locale;
          if ((value19 = [equal(tag, "locale"), answer], value19[0] === !0 && has(value19[1], "ok")) && (locale = value19[1].ok, !0))
            this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
        }
      }
      if (answers.touched())
        this.$draw();
    }
    $input(_ctx, input) {
      {
        let value20, id;
        if ((value20 = input, value20?.kind === "widget") && (id = value20.id, !0) && equal(id, "clear")) {
          post("discord.set_custom_status", { text: "" });
          return;
        }
      }
      {
        let value21, id, value22, index, value23, preset;
        if ((value21 = input, value21?.kind === "widget") && (id = value21.id, !0) && (value22 = and_then(strip_prefix(id, "p"), (n) => ok(parse(n))), value22 != null) && (index = value22, !0) && (value23 = filter(iter(this.$all()), (arg24) => arg24[1].on).nth(index), value23 != null) && (preset = value23[1], !0))
          this.$set(preset);
      }
    }
    $command(_ctx, command) {
      try {
        let name = (command.options.name ?? "").trim();
        {
          let value25 = as_str(command.name);
          if (value25 === "status") {
            let value26 = this.$find(name);
            if (value26 != null && (() => {
              let name27 = value26[0];
              return !value26[1].on;
            })()) {
              let name27 = value26[0], preset = value26[1];
              return { failed: { message: `The preset \`${name27}\` is turned off in settings.` } };
            } else if (value26 != null) {
              let name28 = value26[0], preset = value26[1];
              return this.$set(preset), { notice: { text: `Status set to “${preset.text}” (${name28}).` } };
            } else if (value26 == null)
              return { failed: { message: `No preset called \`${name}\`. /status-list lists them.` } };
          } else if (value25 === "status-save") {
            if (is_empty(name))
              return { failed: { message: "A preset needs a name." } };
            let preset = Object.assign(new Preset, {
              text: requireValue(command.options.text).trim(),
              emoji: (command.options.emoji ?? "").trim(),
              minutes: integer(Math.max(command.options.minutes ?? 0, 0)),
              clear: "",
              status: "",
              on: !0
            }), made = this.host.get("made") ?? Object.create(null);
            return insert(made, clone(name), preset), this.host.put("made", made), this.$draw(), { notice: { text: `Successfully Saved Status \`${name}\`` } };
          } else if (value25 === "status-delete") {
            let made = this.host.get("made") ?? Object.create(null), wanted = name.toLowerCase(), key = clone(find(keys(made), (k) => equal(k.toLowerCase(), wanted)));
            {
              let value29 = and_then(key, (k) => remove(made, k));
              if (value29 != null)
                return this.host.put("made", made), this.$draw(), { notice: { text: `Removed the preset \`${name}\`.` } };
              else if (value29 == null)
                return {
                  failed: {
                    message: `No preset \`${name}\` saved with /status-save; presets in settings are removed there.`
                  }
                };
            }
          } else if (value25 === "status-clear")
            return post("discord.set_custom_status", { text: "" }), { notice: { text: "Custom status cleared." } };
          else {
            let all = this.$all();
            if (is_empty(all))
              return { notice: { text: "No presets yet: /status-save makes one." } };
            return { notice: { text: collect(map(iter(all), (arg30) => {
              let n = arg30[0], p = arg30[1];
              return replace(`\`${n}\`: ${p.emoji} ${p.text}`, "  ", " ");
            })).join(`
`) } };
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new Presets;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
    }
  });
})();
