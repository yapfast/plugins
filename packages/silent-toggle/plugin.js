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

  // packages/silent-toggle/main.js
  var exports_main = {};
  __export(exports_main, {
    SECTIONS: () => SECTIONS,
    Silent: () => Silent,
    silenced: () => silenced
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/silent-toggle/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.silent-toggle",
    name: "Silent Message Toggle",
    version: "1.0.1",
    description: "A switch beside the composer that sends your messages as @silent, so nobody gets a notification. It can turn itself off after one message, stay on, or start on. A port of Vencord's SilentMessageToggle.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/silent-toggle",
    source: "https://github.com/yapfast/plugins/tree/main/packages/silent-toggle",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected"] },
    permissions: { capabilities: ["messages.intercept", "keybinds", "servers.read", "storage"] },
    keybinds: [
      { action: "toggle", label: "Turn silent sending on or off" }
    ],
    settings: [
      { key: "per_channel", type: "bool", label: "Remember the switch per conversation", default: !1, description: "Each conversation has its own switch, kept over restarts." },
      { key: "persist", type: "select", label: "Keep the switch", description: "How to persist the silent message toggle state: not at all (reset on channel change), across channels, or across channels and restarts.", default: "none", options: [{ value: "none", label: "Don't persist" }, { value: "channels", label: "Across channels" }, { value: "restarts", label: "Across restarts" }], when: { enable: { setting: "per_channel", is: !1 } } },
      { key: "auto_disable", type: "bool", label: "Automatically disable after sending", description: "Automatically disable the silent message toggle again after sending one.", default: !0 },
      { key: "start_on", type: "bool", label: "Start with the switch on", default: !1 },
      { key: "show_button", type: "bool", label: "Show the composer switch", default: !0 },
      { key: "toast", type: "bool", label: "Say when it turns on or off", default: !1 },
      { key: "after_send", type: "select", label: "After a silent message", default: "off", options: [{ value: "off", label: "Turn the switch off" }, { value: "stay", label: "Keep it on" }], when: { show: [{ setting: "persist", is: "none" }, { setting: "persist", not: "none" }] }, description: "Replaced by Automatically disable after sending; kept so a saved choice moves over once." }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // kit/settings.js
  function marker(old, new_) {
    return `kit.migrated.${old}.${new_}`;
  }
  function migrate(host, old_key, new_key, convert) {
    let mark = marker(old_key, new_key);
    {
      let value2 = read("storage.get", mark);
      if (value2?.variant === "Value" && value2.data === null)
        ;
      else if (value2?.variant === "Value")
        return "Nothing";
      else if (value2 === "Later")
        return "Later";
    }
    let old3;
    if (host.declares(old_key)) {
      let value4 = read("settings.get", old_key);
      if (value4?.variant === "Value" && (() => {
        let value = value4.data;
        return equal(value, host.default_of(old_key));
      })()) {
        let value = value4.data;
        old3 = null;
      } else if (value4?.variant === "Value")
        old3 = value4.data;
      else if (value4 === "Later")
        return "Later";
    } else {
      let value5 = read("storage.get", old_key);
      if (value5?.variant === "Value")
        old3 = value5.data;
      else if (value5 === "Later")
        return "Later";
    }
    let as_setting = host.declares(new_key) && !(() => {
      let value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget"))
        return !0;
      else
        return !1;
    })(), outcome7;
    {
      let value8 = [old3 == null, convert_value(old3, convert)];
      if (value8[0] === !0 || value8[0] === !1 && value8[1] == null)
        outcome7 = "Nothing";
      else if (value8[0] === !1 && value8[1] != null && (() => {
        let new_ = value8[1];
        return as_setting;
      })()) {
        let new_ = value8[1];
        {
          let value9 = read("settings.get", new_key);
          if (value9?.variant === "Value" && (() => {
            let now = value9.data;
            return now != null && !equal(now, host.default_of(new_key));
          })()) {
            let now = value9.data;
            outcome7 = "Kept";
          } else if (value9?.variant === "Value")
            host.set(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value9 === "Later")
            return "Later";
        }
      } else if (value8[0] === !1 && value8[1] != null) {
        let new_ = value8[1];
        {
          let value10 = read("storage.get", new_key);
          if (value10?.variant === "Value" && value10.data === null)
            host.put(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value10?.variant === "Value")
            outcome7 = "Kept";
          else if (value10 === "Later")
            return "Later";
        }
      }
    }
    return host.put(mark, !0), outcome7;
  }
  function convert_value(old, convert) {
    if (old == null)
      return;
    else
      return filter(convert(old), (new_) => new_ != null);
  }
  function read(method, key) {
    let value11 = call_send(method, { key });
    if (!failed(value11) && has(value11, "ok"))
      return { variant: "Value", data: value11.ok };
    else if (!failed(value11) && has(value11, "pending"))
      return "Later";
    else
      return { variant: "Value", data: null };
  }

  // packages/silent-toggle/main.js
  var SECTIONS = [
    ["The switch", ["persist", "per_channel", "auto_disable", "start_on"]],
    ["Looks", ["show_button", "toast"]]
  ];
  function silenced(body) {
    let trimmed = body.trimStart();
    if (is_some_and(strip_prefix(trimmed, "@silent"), (rest) => is_empty(rest) || starts_with(rest, is_whitespace)) || is_empty(body.trim()))
      return;
    return `@silent ${body}`;
  }

  class Silent {
    host = new Host;
    on = !1;
    rooms = [];
    room = "";
    $is_on(room) {
      if (this.host.boolean("per_channel"))
        return contains(this.rooms, room);
      else
        return this.on;
    }
    $set(room, on) {
      if (this.host.boolean("per_channel")) {
        if (on)
          insert(this.rooms, room);
        else
          remove(this.rooms, room);
        let rooms = clone(this.rooms);
        this.host.put("rooms", rooms);
      } else
        this.on = on, this.host.put("on", on);
      if (this.host.boolean("toast"))
        toast((() => {
          if (on)
            return "Silent sending is on";
          else
            return "Silent sending is off";
        })());
      this.$draw();
    }
    $draw() {
      if (!this.host.boolean("show_button")) {
        clear_slot("composer");
        return;
      }
      let on = this.$is_on(this.room), button1;
      if (on)
        button1 = icon_button("toggle", "bell", "Disable Silent Message");
      else {
        let off = icon_button("toggle", "bell-off", "Enable Silent Message");
        off.tone = "danger", off.selected = !0, button1 = off;
      }
      set_slot("composer", tree([row([button1])]));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), migrate(this.host, "after_send", "auto_disable", (old) => !equal(as_str(old), "stay"));
      let kept2;
      if (equal(this.host.string("persist"), "restarts"))
        kept2 = this.host.get("on");
      else
        kept2 = void 0;
      this.on = kept2 ?? this.host.boolean("start_on"), this.rooms = this.host.get("rooms") ?? [], this.$draw();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$draw();
    }
    $event(_ctx, event) {
      {
        let value3;
        if (value3 = event, value3?.kind === "room_selected") {
          let room = event.room ?? "";
          if (!equal(room, this.room) && !is_empty(this.room) && equal(this.host.string("persist"), "none") && !this.host.boolean("per_channel"))
            this.on = !1, this.host.put("on", !1);
          this.room = room, this.$draw();
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value5 = filter(hook.subject.draft, (arg4) => equal(hook.hook, "message_pre_send"));
      if (value5 == null)
        return "unchanged";
      let draft = value5;
      if (!this.$is_on(draft.room))
        return "unchanged";
      let value6 = silenced(draft.body);
      if (value6 == null)
        return "unchanged";
      let body = value6, draft7 = Object.assign(clone(draft), { body });
      if (this.host.boolean("auto_disable")) {
        let room = clone(draft7.room);
        this.$set(room, !1);
      }
      return { changed: { draft: draft7 } };
    }
    $input(_ctx, input) {
      let room8;
      {
        let value9 = input;
        if (value9?.kind === "widget" && (() => {
          let { id, subject } = value9;
          return equal(id, "toggle");
        })()) {
          let { id, subject } = value9;
          if (is_empty(subject))
            room8 = clone(this.room);
          else
            room8 = clone(subject);
        } else if (value9?.kind === "keybind" && (() => {
          let action = value9.action;
          return equal(action, "toggle");
        })()) {
          let action = value9.action;
          room8 = clone(this.room);
        } else
          return;
      }
      let on = !this.$is_on(room8);
      this.$set(room8, on);
    }
  }
  var plugin = new Silent;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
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
