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

  // packages/rpc-editor/main.js
  var exports_main = {};
  __export(exports_main, {
    KINDS: () => KINDS,
    MOST: () => MOST,
    RpcEditor: () => RpcEditor,
    Rule: () => Rule,
    SEEN: () => SEEN,
    fill: () => fill,
    label_of: () => label_of,
    rewrite: () => rewrite,
    set_or_clear: () => set_or_clear
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/rpc-editor/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.rpc-editor",
    name: "RPCEditor",
    version: "1.0.1",
    description: "Edit what Yapfast publishes for a game or app you are running: change its activity type (playing, streaming, listening, watching, competing), name, details, state, images and timestamps, or hide it, by rules per application. Hiding a game Yapfast detects partly repeats Settings > Games > Never show as a game; what this adds is hiding by rule, matching by name or ID, and covering apps that are not detected games. Use :name:, :details:, :state:, :large_text:, :large_image:, :small_text: and :small_image: to reuse the original text, and null to clear a line. You are responsible for what you publish as your presence: there is no cap on what you can edit, and Discord's rules still apply to it. A port of Equicord's RPCEditor.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/rpc-editor",
    source: "https://github.com/yapfast/plugins/tree/main/packages/rpc-editor",
    script: "plugin.js",
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "presence.write",
        "storage"
      ]
    },
    settings: [
      {
        key: "on",
        type: "bool",
        label: "Edit my activities",
        default: !0,
        description: "Turn every rule off at once without losing them"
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map;
  var map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0, as_object = (x) => object(x) ? x : void 0, as_object_mut = as_object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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

  // kit/hooks.js
  function activity_type(activity) {
    return as_u64(activity?.type) ?? 0;
  }
  function activity_name(activity) {
    return as_str(activity?.name) ?? "";
  }
  function is_custom_status(activity) {
    return equal(activity_type(activity), 4);
  }
  var ACTIVITIES = 10;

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
  function muted(text3) {
    return cell("muted", text3);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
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
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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

  // packages/rpc-editor/main.js
  var SEEN = 24, MOST = 100, KINDS = [
    ["keep", "Keep as it is"],
    ["playing", "Playing"],
    ["streaming", "Streaming"],
    ["listening", "Listening"],
    ["watching", "Watching"],
    ["competing", "Competing"]
  ];
  function set_or_clear(map, key, text) {
    if (is_empty(text))
      remove(map, key);
    else
      insert(map, key, text);
  }
  function fill(text, original) {
    if (equal(text, "null"))
      return "";
    let part = (value) => as_str(value) ?? "";
    return replace(replace(replace(replace(replace(replace(replace(text, ":name:", part(original?.name)), ":details:", part(original?.details)), ":state:", part(original?.state)), ":large_image:", part(original?.assets?.large_image)), ":large_text:", part(original?.assets?.large_text)), ":small_image:", part(original?.assets?.small_image)), ":small_text:", part(original?.assets?.small_text));
  }
  function rewrite(rules, given) {
    let out = [];
    for (let item1 of items(given)) {
      let activity = item1, current = clone(activity);
      if (!is_custom_status(activity))
        for (let item2 of items(rules)) {
          let rule = item2, value3 = current;
          if (value3 == null)
            break;
          let now = value3;
          if (rule.$applies(now))
            current = rule.$edit(now);
        }
      out = extended(out, current);
    }
    return !equal(out, given) ? out : void 0;
  }
  function label_of(kind) {
    return map_or(find(iter(KINDS), (arg5) => {
      let value = arg5[0];
      return equal(value, kind);
    }), KINDS[0][1], (arg4) => arg4[1]);
  }

  class RpcEditor {
    host = new Host;
    seen = [];
    rules = [];
    open = void 0;
    seen_dirty = !1;
    static text_row(index, field, label, hint, value) {
      return row([setting(label, hint, input(`rule.${index}.${field}`, label, value))]);
    }
    $rule_rows(index, rule) {
      let id = (field) => `rule.${index}.${field}`, title = `Application ${index + 1}`, part = [
        row([
          setting_with(title, "", [
            small(ghost(id("close"), "Close")),
            small(ghost(id("delete"), "Delete"))
          ])
        ]),
        row([
          switch_(id("on"), "Apply edits to app", "Turn this rule off without losing it", rule.on)
        ]),
        RpcEditor.text_row(index, "app", "Application ID or name", "The ID of the app or game, or its name as your profile shows it", rule.app)
      ];
      if (!is_empty(this.seen)) {
        let options = collect(map(iter(this.seen), (arg6) => {
          let name = arg6[0], id7 = arg6[1];
          return [RpcEditor.seen_label(name, id7), ""];
        }));
        part = append(part, row([
          setting("Pick a running app", "Fills in the application ID from an app seen running", picker_with_icons(id("pick"), "", options, ""))
        ]));
      }
      let kinds = collect(map(iter(KINDS), (arg8) => arg8[1]));
      if (part = append(part, row([
        setting("New activity type", "", dropdown(id("kind"), "", kinds, label_of(rule.kind)))
      ])), equal(rule.kind, "streaming"))
        part = append(part, RpcEditor.text_row(index, "stream_url", "Stream URL", "Must be a YouTube or Twitch address", rule.stream_url));
      let playing = equal(rule.kind, "playing") || equal(rule.kind, "keep"), value9 = (() => {
        if (playing)
          return ["(first line)", "(second line)", "(third line)"];
        else
          return ["", "(first line)", "(second line)"];
      })(), first = value9[0], second = value9[1], third = value9[2];
      if (part = append(part, RpcEditor.text_row(index, "name", `New name ${first}`.trimEnd(), "", rule.name)), part = append(part, RpcEditor.text_row(index, "details", `New details ${second}`, "", rule.details)), part = append(part, RpcEditor.text_row(index, "state", `New state ${third}`, "", rule.state)), !rule.hide_assets)
        part = append(part, RpcEditor.text_row(index, "large_text", "Large image text", "", rule.large_text)), part = append(part, RpcEditor.text_row(index, "large_image", "Large image URL or key", "", rule.large_image)), part = append(part, RpcEditor.text_row(index, "small_text", "Small image text", "", rule.small_text)), part = append(part, RpcEditor.text_row(index, "small_image", "Small image URL or key", "", rule.small_image));
      return part = append(part, row([
        switch_(id("hide_assets"), "Hide assets", "Leave out the large and small images", rule.hide_assets)
      ])), part = append(part, row([
        switch_(id("hide_timestamps"), "Hide timestamps", "Leave out the elapsed or remaining time", rule.hide_timestamps)
      ])), part = append(part, row([
        switch_(id("hide"), "Hide this activity completely", "Publish nothing for this app. For a game Yapfast detects, Settings > Games > Never show as a game does this too; this one works by rule, matches by name or ID, and also covers an app's own Rich Presence", rule.hide)
      ])), [card(iter(part).flat_map((row) => clone(as_array(row?.cells)) ?? []))];
    }
    static seen_label(name, id) {
      if (is_empty(id))
        return name;
      else
        return `${name} (${id})`;
    }
    $edit(id, value) {
      let value10 = strip_prefix(id, "rule.");
      if (value10 == null)
        return "None";
      let rest = value10;
      if (equal(rest, "new")) {
        if (len(this.rules) >= MOST)
          return "None";
        return this.rules = append(this.rules, Rule.default_()), this.open = len(this.rules) - 1, "Changed";
      }
      let value11 = split_once(rest, ".");
      if (value11 == null)
        return "None";
      let index = value11[0], what = value11[1], value12 = parse(index);
      if (failed(value12))
        return "None";
      let index13 = value12;
      if (index13 >= len(this.rules))
        return "None";
      let on = equal(value, "true"), seen = clone(this.seen), rule = this.rules[index13], text = joinText(chars(value).take(300));
      {
        let value14 = what;
        if (value14 === "open")
          return this.open = index13, "Redraw";
        else if (value14 === "close")
          return this.open = void 0, "Redraw";
        else if (value14 === "delete")
          return remove(this.rules, index13), this.open = void 0, "Changed";
        else if (value14 === "on")
          rule.on = on;
        else if (value14 === "hide_assets")
          rule.hide_assets = on;
        else if (value14 === "hide_timestamps")
          rule.hide_timestamps = on;
        else if (value14 === "hide")
          rule.hide = on;
        else if (value14 === "kind")
          rule.kind = map_or(find(iter(KINDS), (arg16) => {
            let label = arg16[1];
            return equal(label, value);
          }), "keep", (arg15) => arg15[0]);
        else if (value14 === "pick") {
          let value18 = find(iter(seen), (arg17) => {
            let name = arg17[0], app = arg17[1];
            return equal(RpcEditor.seen_label(name, app), value);
          });
          if (value18 == null)
            return "None";
          let name = value18[0], app = value18[1];
          rule.app = (() => {
            if (is_empty(app))
              return clone(name);
            else
              return clone(app);
          })();
        } else if (value14 === "app")
          return rule.app = text.trim(), "Typed";
        else if (value14 === "stream_url")
          rule.stream_url = text.trim();
        else if (value14 === "name")
          rule.name = text;
        else if (value14 === "details")
          rule.details = text;
        else if (value14 === "state")
          rule.state = text;
        else if (value14 === "large_text")
          rule.large_text = text;
        else if (value14 === "large_image")
          rule.large_image = text;
        else if (value14 === "small_text")
          rule.small_text = text;
        else if (value14 === "small_image")
          rule.small_image = text;
        else
          return "None";
      }
      if ((() => {
        let value19 = what;
        if (value19 === "name" || value19 === "details" || value19 === "state" || value19 === "large_text" || value19 === "large_image" || value19 === "small_text" || value19 === "small_image" || value19 === "stream_url")
          return !0;
        else
          return !1;
      })())
        return "Typed";
      return "Changed";
    }
    $save() {
      let rules = clone(this.rules);
      this.host.put("rules", rules);
    }
    $page() {
      let rows = [
        row([
          muted("Changes what Yapfast publishes as your activity for the apps you name. There is no limit on what you can set: what others see on your profile is your responsibility, and Discord's rules still apply to it.")
        ]),
        row([settings_form(["on"])]),
        row([
          caption((() => {
            if (is_empty(this.rules))
              return "Applications";
            else
              return `Applications · ${len(this.rules)}`;
          })())
        ])
      ];
      if (is_empty(this.rules))
        rows = append(rows, row([
          empty_state("pencil", "No rules yet", "Add an application, then say what to change about its activity.")
        ]));
      for (let item20 of items(iter(this.rules).enumerate())) {
        let index = item20[0], rule = item20[1];
        if (equal(this.open, index)) {
          rows = extended(rows, this.$rule_rows(index, rule));
          continue;
        }
        let title21;
        if (is_empty(rule.app))
          title21 = "No application yet";
        else
          title21 = clone(rule.app);
        let what22;
        if (rule.hide)
          what22 = "Hidden";
        else
          what22 = label_of(rule.kind);
        let sub = `Application ${index + 1} · ${what22}${(() => {
          if (rule.on)
            return "";
          else
            return " · Off";
        })()}`;
        rows = append(rows, row([list_row("", title21, sub, !1, [ghost(`rule.${index}.open`, "Edit")])]));
      }
      if (len(this.rules) < MOST)
        rows = append(rows, row([secondary("rule.new", "Add application")]));
      if (rows = append(rows, row([caption("Running activities")])), is_empty(this.seen))
        rows = append(rows, row([muted("None seen yet. A game or app you run shows here with its application ID.")]));
      for (let item23 of items(this.seen)) {
        let name = item23[0], id = item23[1];
        rows = append(rows, row([muted(RpcEditor.seen_label(name, id))]));
      }
      rows = append(rows, row([caption("Variables")])), rows = append(rows, row([
        muted("In every field except the stream URL: :name:, :details:, :state:, :large_image:, :large_text:, :small_image:, :small_text: stand for the original's text. Leave a field empty to keep it as it is; write null to clear it.")
      ])), set_slot("settings.page", tree(rows));
    }
    $remember(given) {
      let before = clone(this.seen);
      for (let item24 of items(iter(given).rev())) {
        let activity = item24;
        if (is_custom_status(activity))
          continue;
        let name = activity_name(activity), id = as_str(activity?.application_id) ?? "";
        if (is_empty(name))
          continue;
        retain(this.seen, (arg25) => {
          let n = arg25[0], i = arg25[1];
          return !(equal(n, name) && equal(i, id));
        }), insert(this.seen, 0, [name, id]);
      }
      if (truncate(this.seen, SEEN), !equal(this.seen, before) && !this.seen_dirty)
        this.seen_dirty = !0, timers_after(0, "seen");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.seen = this.host.get("seen") ?? [], this.rules = (this.host.get("rules") ?? []).map((r) => hydrate(new Rule, r)), this.$page();
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $input(_ctx, input) {
      let value26 = input;
      if (value26?.kind !== "widget")
        return;
      let { slot, id, value } = value26;
      if (!equal(slot, "settings.page"))
        return;
      {
        let value27 = this.$edit(id, value);
        if (value27 === "None")
          ;
        else if (value27 === "Redraw")
          this.$page();
        else if (value27 === "Typed")
          this.$save();
        else if (value27 === "Changed")
          this.$save(), this.$page();
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "seen") && this.seen_dirty) {
        this.seen_dirty = !1;
        let value = clone(this.seen);
        this.host.put("seen", value), this.$page();
      }
      return;
    }
    $hook(_ctx, hook) {
      let value28 = hook.subject.activity;
      if (value28 == null)
        return "unchanged";
      let given = value28;
      if (this.$remember(given), !this.host.boolean("on"))
        return "unchanged";
      return (() => {
        let value29 = rewrite(this.rules, given);
        if (value29 != null)
          return { changed: { activity: collect(iter(value29).take(ACTIVITIES)) } };
        else if (value29 == null)
          return "unchanged";
      })();
    }
  }

  class Rule {
    on = !1;
    app = "";
    kind = "";
    stream_url = "";
    name = "";
    details = "";
    state = "";
    large_text = "";
    large_image = "";
    small_text = "";
    small_image = "";
    hide_assets = !1;
    hide_timestamps = !1;
    hide = !1;
    static default_() {
      return Object.assign(new Rule, {
        on: !0,
        app: "",
        kind: "keep",
        stream_url: "",
        name: "",
        details: "",
        state: "",
        large_text: "",
        large_image: "",
        small_text: "",
        small_image: "",
        hide_assets: !1,
        hide_timestamps: !1,
        hide: !1
      });
    }
    $applies(activity) {
      if (!this.on || is_empty(this.app))
        return !1;
      let id = as_str(activity?.application_id) ?? "";
      return !is_empty(id) && equal(id, this.app) || eq_ignore_ascii_case(activity_name(activity), this.app);
    }
    $edit(activity) {
      if (this.hide)
        return;
      let out = clone(activity), value30 = as_object_mut(out);
      if (value30 == null)
        return out;
      let map = value30, code31;
      {
        let value32 = as_str(this.kind);
        if (value32 === "playing")
          code31 = 0;
        else if (value32 === "streaming")
          code31 = 1;
        else if (value32 === "listening")
          code31 = 2;
        else if (value32 === "watching")
          code31 = 3;
        else if (value32 === "competing")
          code31 = 5;
        else
          code31 = void 0;
      }
      {
        let code34 = code31;
        if (code34 != null)
          insert(map, "type", code34);
      }
      if (equal(code31, 1) && !is_empty(this.stream_url))
        insert(map, "url", this.stream_url);
      if (!is_empty(this.name)) {
        let name = fill(this.name, activity);
        if (!is_empty(name))
          insert(map, "name", name);
      }
      for (let item35 of items([
        ["details", this.details],
        ["state", this.state]
      ])) {
        let key = item35[0], text = item35[1];
        if (!is_empty(text))
          set_or_clear(map, key, fill(text, activity));
      }
      if (this.hide_assets)
        remove(map, "assets");
      else {
        let assets = clone(and_then(get(map, "assets"), as_object)) ?? "";
        for (let item36 of items([
          ["large_text", this.large_text],
          ["large_image", this.large_image],
          ["small_text", this.small_text],
          ["small_image", this.small_image]
        ])) {
          let key = item36[0], text = item36[1];
          if (!is_empty(text))
            set_or_clear(assets, key, fill(text, activity));
        }
        if (is_empty(assets))
          remove(map, "assets");
        else
          insert(map, "assets", assets);
      }
      if (this.hide_timestamps)
        remove(map, "timestamps");
      return out;
    }
  }
  var plugin = new RpcEditor;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
