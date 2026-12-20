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

  // packages/ignore-activities/main.js
  var exports_main = {};
  __export(exports_main, {
    App: () => App,
    IgnoreActivities: () => IgnoreActivities,
    MOST: () => MOST,
    SEEN: () => SEEN,
    ignored: () => ignored,
    key_of: () => key_of,
    listed: () => listed,
    type_label: () => type_label
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/ignore-activities/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.ignore-activities",
    name: "Ignore Activities",
    version: "1.0.1",
    description: "Keeps activities off your status. Ignore a whole kind (playing, streaming, listening, watching, competing) or single games and apps, from the list of what Yapfast has seen you run, with a filter list in Whitelist or Blacklist mode. Only what Yapfast publishes as your status is changed: a game still shows as detected. A port of Vencord's IgnoreActivities.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/ignore-activities",
    source: "https://github.com/yapfast/plugins/tree/main/packages/ignore-activities",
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
        key: "list_mode",
        type: "select",
        label: "Filter list mode",
        description: "Whitelist: the apps on the filter list are never ignored, whatever their kind or the list below. Blacklist: the apps on the filter list are ignored.",
        default: "whitelist",
        options: [
          {
            value: "whitelist",
            label: "Whitelist"
          },
          {
            value: "blacklist",
            label: "Blacklist"
          }
        ]
      },
      {
        key: "ignore_playing",
        type: "bool",
        label: "Ignore all playing activities",
        description: "These are usually game and Rich Presence activities.",
        default: !1
      },
      {
        key: "ignore_streaming",
        type: "bool",
        label: "Ignore all streaming activities",
        default: !1
      },
      {
        key: "ignore_listening",
        type: "bool",
        label: "Ignore all listening activities",
        description: "These are usually Spotify activities.",
        default: !1
      },
      {
        key: "ignore_watching",
        type: "bool",
        label: "Ignore all watching activities",
        default: !1
      },
      {
        key: "ignore_competing",
        type: "bool",
        label: "Ignore all competing activities",
        description: "These are normally special game activities.",
        default: !1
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
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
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
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });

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
  function caption(text34) {
    return cell("caption", text34);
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
  }

  // packages/ignore-activities/main.js
  var SEEN = 30, MOST = 200;
  function type_label(kind) {
    let value1 = kind;
    if (value1 === 0)
      return "Playing";
    else if (value1 === 1)
      return "Streaming";
    else if (value1 === 2)
      return "Listening";
    else if (value1 === 3)
      return "Watching";
    else if (value1 === 5)
      return "Competing";
    else
      return "Activity";
  }
  function key_of(activity) {
    let id = as_str(activity?.application_id) ?? "";
    if (is_empty(id))
      return activity_name(activity);
    else
      return id;
  }
  function listed(list, activity) {
    let id = as_str(activity?.application_id) ?? "", name = activity_name(activity);
    return iter(list).any((app) => !is_empty(id) && equal(app.key, id) || !is_empty(name) && eq_ignore_ascii_case(app.key, name));
  }
  function ignored(whitelist, kinds, ignored2, filter, activity) {
    if (is_custom_status(activity))
      return !1;
    let on_filter = listed(filter, activity), by_kind3;
    {
      let value4 = activity_type(activity);
      if (value4 === 0)
        by_kind3 = kinds[0];
      else if (value4 === 1)
        by_kind3 = kinds[1];
      else if (value4 === 2)
        by_kind3 = kinds[2];
      else if (value4 === 3)
        by_kind3 = kinds[3];
      else if (value4 === 5)
        by_kind3 = kinds[4];
      else
        by_kind3 = !1;
    }
    if ((() => {
      if (on_filter)
        return !whitelist;
      else
        return by_kind3;
    })())
      return !0;
    return listed(ignored2, activity) && !(whitelist && on_filter);
  }

  class App {
    key = "";
    name = "";
  }

  class IgnoreActivities {
    host = new Host;
    ignored = [];
    filter = [];
    seen = [];
    seen_dirty = !1;
    typed = "";
    $whitelist() {
      return !equal(this.host.string("list_mode"), "blacklist");
    }
    $kinds() {
      return [
        "ignore_playing",
        "ignore_streaming",
        "ignore_listening",
        "ignore_watching",
        "ignore_competing"
      ].map((key) => this.host.boolean(key));
    }
    $save() {
      let value5 = [clone(this.ignored), clone(this.filter)], ignored6 = value5[0], filter = value5[1];
      this.host.put("ignored", ignored6), this.host.put("filter", filter);
    }
    $remember(given) {
      let before = clone(this.seen);
      for (let item7 of items(given)) {
        let activity = item7, name = activity_name(activity);
        if (is_custom_status(activity) || is_empty(name))
          continue;
        let id = as_str(activity?.application_id) ?? "", kind = activity_type(activity);
        retain(this.seen, (arg8) => {
          let n = arg8[0], i = arg8[1];
          return !(equal(n, name) && equal(i, id));
        }), insert(this.seen, 0, [name, id, kind]);
      }
      if (truncate(this.seen, SEEN), !equal(this.seen, before) && !this.seen_dirty)
        this.seen_dirty = !0, timers_after(0, "seen");
    }
    static app_row(prefix, index, app, sub, action, label) {
      let title9;
      if (is_empty(app.name))
        title9 = clone(app.key);
      else
        title9 = clone(app.name);
      return row([
        list_row("", title9, sub, !1, [ghost(`${prefix}.${index}.${action}`, label)])
      ]);
    }
    $page() {
      let rows = [
        row([
          muted("Keeps activities off your status only. A game Yapfast detects still shows as detected in Settings > Games, as the original's does; it is just left out of what others see.")
        ]),
        row([settings_form([])]),
        row([caption("Ignored apps")])
      ];
      if (is_empty(this.ignored))
        rows = append(rows, row([
          empty_state("eye-off", "No app is ignored", "Ignore an app from the list of what Yapfast has seen below, or add one by its ID or name.")
        ]));
      for (let item10 of items(iter(this.ignored).enumerate())) {
        let index = item10[0], app = item10[1];
        rows = append(rows, IgnoreActivities.app_row("ignored", index, app, app.key, "remove", "Allow again"));
      }
      rows = append(rows, row([
        caption((() => {
          if (this.$whitelist())
            return "Filter list (never ignored)";
          else
            return "Filter list (always ignored)";
        })())
      ])), rows = append(rows, row([
        muted("Application IDs or names of Rich Presence apps. In Whitelist mode these are never ignored, not even by the kinds above; in Blacklist mode they are always ignored.")
      ]));
      for (let item11 of items(iter(this.filter).enumerate())) {
        let index = item11[0], app = item11[1];
        rows = append(rows, IgnoreActivities.app_row("filter", index, app, app.key, "remove", "Remove"));
      }
      if (rows = append(rows, row([
        input("add.key", "Application ID or name", ""),
        secondary("add.ignored", "Ignore app"),
        secondary("add.filter", "Add to filter list")
      ])), rows = append(rows, row([caption("Seen running")])), is_empty(this.seen))
        rows = append(rows, row([
          muted("None seen yet. A game or app you run shows here once Yapfast publishes it.")
        ]));
      for (let item12 of items(iter(this.seen).enumerate())) {
        let index = item12[0], name = item12[1][0], id = item12[1][1], kind = item12[1][2], sub13;
        if (is_empty(id))
          sub13 = type_label(kind);
        else
          sub13 = `${type_label(kind)} · ${id}`;
        let app = Object.assign(new App, {
          key: (() => {
            if (is_empty(id))
              return clone(name);
            else
              return clone(id);
          })(),
          name: clone(name)
        }), value14 = (() => {
          if (iter(this.ignored).any((one) => equal(one.key, app.key)))
            return ["allow", "Allow again"];
          else
            return ["ignore", "Ignore"];
        })(), action = value14[0], label = value14[1];
        rows = append(rows, IgnoreActivities.app_row("seen", index, app, sub13, action, label));
      }
      set_slot("settings.page", tree(rows));
    }
    $add(filter, app) {
      let list15;
      if (filter)
        list15 = this.filter;
      else
        list15 = this.ignored;
      if (is_empty(app.key) || len(list15) >= MOST || iter(list15).any((one) => equal(one.key, app.key)))
        return;
      list15 = append(list15, app), this.$save();
    }
    $edit(id, value) {
      if (equal(id, "add.key")) {
        this.typed = joinText(chars(value).take(120)).trim();
        return;
      }
      {
        let which = strip_prefix(id, "add.");
        if (which != null) {
          let key = take(this.typed, (next) => this.typed = next);
          this.$add(equal(which, "filter"), Object.assign(new App, { key: clone(key), name: key }));
          return;
        }
      }
      let value17 = split_once(id, ".");
      if (value17 == null)
        return;
      let list = value17[0], rest = value17[1], value18 = split_once(rest, ".");
      if (value18 == null)
        return;
      let index = value18[0], action = value18[1], value19 = parse(index);
      if (failed(value19))
        return;
      let index20 = value19;
      {
        let value21 = [list, action];
        if (value21[0] === "ignored" && value21[1] === "remove" && (() => index20 < len(this.ignored))())
          remove(this.ignored, index20), this.$save();
        else if (value21[0] === "filter" && value21[1] === "remove" && (() => index20 < len(this.filter))())
          remove(this.filter, index20), this.$save();
        else if ((value21[0] === "seen" && value21[1] === "ignore" || value21[0] === "seen" && value21[1] === "allow") && (() => index20 < len(this.seen))()) {
          let value22 = clone(this.seen[index20]), name = value22[0], id23 = value22[1], key24;
          if (is_empty(id23))
            key24 = clone(name);
          else
            key24 = id23;
          if (equal(action, "ignore"))
            this.$add(!1, Object.assign(new App, { key: key24, name }));
          else {
            let value25, at;
            if ((value25 = iter(this.ignored).position((one) => equal(one.key, key24)), value25 != null) && (at = value25, !0))
              remove(this.ignored, at), this.$save();
          }
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.ignored = this.host.get("ignored") ?? [], this.filter = this.host.get("filter") ?? [], this.seen = this.host.get("seen") ?? [], this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$page();
    }
    $input(_ctx, input) {
      let value26 = input;
      if (value26?.kind !== "widget")
        return;
      let { slot, id, value } = value26;
      if (!equal(slot, "settings.page"))
        return;
      if (this.$edit(id, value), !equal(id, "add.key"))
        this.$page();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "seen") && this.seen_dirty) {
        this.seen_dirty = !1;
        let seen = clone(this.seen);
        this.host.put("seen", seen), this.$page();
      }
      return;
    }
    $hook(_ctx, hook) {
      let value27 = hook.subject.activity;
      if (value27 == null)
        return "unchanged";
      let given = value27;
      this.$remember(given);
      let value28 = [this.$whitelist(), this.$kinds()], whitelist = value28[0], kinds = value28[1], kept = collect(clone(filter(iter(given), (a) => !ignored(whitelist, kinds, this.ignored, this.filter, a))));
      return (() => {
        if (equal(len(kept), len(given)))
          return "unchanged";
        else
          return { changed: { activity: kept } };
      })();
    }
  }
  var plugin = new IgnoreActivities;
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
