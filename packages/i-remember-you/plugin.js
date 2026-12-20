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

  // packages/i-remember-you/main.js
  var exports_main = {};
  __export(exports_main, {
    GROUPED: () => GROUPED,
    Person: () => Person,
    Place: () => Place,
    Remember: () => Remember,
    SHOWN: () => SHOWN,
    day: () => day
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/i-remember-you/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.i-remember-you",
    name: "I Remember You",
    version: "1.0.1",
    description: "Locally saves everyone you've been communicating with (including servers), in case of loss: who wrote to you, where, how often and when you last saw them. Search it on the plugin's page, export it to a file, or clear it. Everything stays on this computer. A port of Equicord's IRememberYou. Similar: Implicit Relationships.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/i-remember-you",
    source: "https://github.com/yapfast/plugins/tree/main/packages/i-remember-you",
    script: "plugin.js",
    limits: { memory_pages: 128, storage_bytes: 4194304 },
    activation: { on: ["startup", "command", "event:message_create", "event:room_selected"] },
    permissions: { capabilities: ["messages.read", "servers.read", "storage", "files.save", "clipboard.write"] },
    commands: [
      {
        name: "remember",
        description: "Look someone up in what you remember",
        options: [{ name: "search", type: "string", description: "A name or an ID" }]
      },
      { name: "remember-forget", description: "Forget everything this plugin remembers" }
    ],
    settings: [
      { key: "dms_only", type: "bool", label: "Only remember people in direct messages", default: !1 },
      { key: "places", type: "bool", label: "Remember conversations and servers too", default: !0 },
      { key: "bots", type: "bool", label: "Remember bots", default: !1 },
      { key: "most", type: "integer", label: "Most people kept", description: "The longest-unseen go first.", default: 3000, min: 100, max: 20000 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  function trim_start_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.startsWith(p))
        x = x.slice(p.length);
      return x;
    }
    let i = 0;
    while (i < x.length && test(p, x[i]))
      i++;
    return x.slice(i);
  }
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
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
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function heading(text4) {
    return cell("heading", text4);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function open_profile(person, server) {
    let payload = { person };
    {
      let value60, server62;
      if ((value60 = filter(server, (server61) => !is_empty(server61)), value60 != null) && (server62 = value60, !0))
        payload.server = server62;
    }
    return answer("ui.open_profile", payload);
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }
  function answer(method, payload) {
    let value70 = call_send(method, payload);
    if (!failed(value70))
      return value70;
    else if (failed(value70)) {
      let error = value70.failure;
      return { variant: "Error", ...{ message: to_string(error) } };
    }
  }

  // packages/i-remember-you/main.js
  var SHOWN = 30, GROUPED = 150;
  function day(ms) {
    let z = integer(Math.trunc(ms / 86400000)) + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), year = yoe + era * 400, doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), date = doy - Math.trunc((153 * mp + 2) / 5) + 1, month1;
    if (mp < 10)
      month1 = mp + 3;
    else
      month1 = mp - 9;
    return `${format(year + Number(month1 <= 2), "04")}-${format(month1, "02")}-${format(date, "02")}`;
  }

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      return result;
    }
    name = "";
    display = "";
    bot = !1;
    first = 0;
    last = 0;
    count = 0;
    room = "";
    avatar = "";
  }

  class Place {
    name = "";
    dm = !1;
    last = 0;
    count = 0;
  }

  class Remember {
    host = new Host;
    people = Object.create(null);
    places = Object.create(null);
    loaded = !1;
    dirty = !1;
    search = "";
    confirming = !1;
    servers = Object.create(null);
    $load() {
      if (!this.loaded)
        this.people = this.host.get("people") ?? Object.create(null), this.places = this.host.get("places") ?? Object.create(null), this.loaded = !0;
    }
    $save() {
      if (this.dirty)
        this.host.put("people", this.people), this.host.put("places", this.places), this.dirty = !1;
      this.$page();
    }
    $see(room, at, who, room_name) {
      this.$load();
      let dm = is_dm(room);
      if (this.host.boolean("dms_only") && !dm)
        return;
      {
        let value2, id, name, display, bot, avatar;
        if ((value2 = who, value2 != null) && (id = value2[0], !0) && (name = value2[1], !0) && (display = value2[2], !0) && (bot = value2[3], !0) && (avatar = value2[4], !0) && (!bot || this.host.boolean("bots"))) {
          let person = entry(this.people, id).$or_insert_with(() => new Person);
          if (equal(person.first, 0))
            person.first = at;
          if (person.name = name, person.display = display, person.bot = bot, person.last = at, person.count += 1, person.room = room, !is_empty(avatar))
            person.avatar = avatar;
        }
      }
      if (this.host.boolean("places") && !is_empty(room)) {
        let place = entry(this.places, room).$or_insert_with(() => new Place);
        if (!is_empty(room_name))
          place.name = room_name;
        place.dm = dm, place.last = at, place.count += 1;
      }
      let most = integer(Math.max(this.host.integer("most"), 100));
      while (len(this.people) > most) {
        let oldest = map(iter(this.people).min_by_key((arg4) => arg4[1].last), (arg3) => {
          let id = arg3[0];
          return clone(id);
        });
        {
          let value5 = oldest;
          if (value5 != null) {
            let id = value5;
            remove(this.people, id);
          } else if (value5 == null)
            break;
        }
      }
      if (!this.dirty)
        this.dirty = !0, timers_after(20000, "save");
    }
    $matching() {
      let search = this.search.trim().toLowerCase(), found = collect(filter(iter(this.people), (arg6) => {
        let id = arg6[0], p = arg6[1];
        return is_empty(search) || contains(id, search) || contains(p.name.toLowerCase(), search) || contains(p.display.toLowerCase(), search);
      }));
      return sort_by(found, (a, b) => cmp(b[1].last, a[1].last)), found;
    }
    $person_row(id, p) {
      let row = list_row(p.avatar, p.name, id, !0, [
        small(icon_button(`profile.${id}`, "user", "View profile"))
      ]);
      row.id = `copy-user.${id}`;
      let username7;
      if (is_empty(p.display))
        username7 = as_str(p.name);
      else
        username7 = as_str(p.display);
      return tip(row, `${username7}, updated at ${day(p.last)}`);
    }
    $group_of(p) {
      let value8 = room_parts(p.room);
      if (value8 != null && (() => {
        let server = value8[0];
        return !equal(server, "@me");
      })())
        return value8[0];
      else
        return "dm";
    }
    $grouped(people, room) {
      let groups = Object.create(null);
      for (let item9 of items(people)) {
        let id = item9[0], p = item9[1];
        append(entry(groups, this.$group_of(p)).$or_default(), [id, p]);
      }
      let groups10 = collect(iter(groups));
      sort_by(groups10, (a, b) => cmp(len(b[1]), len(a[1])));
      let tree = [];
      for (let item11 of items(groups10)) {
        let group = item11[0], people12 = item11[1];
        if (equal(room, 0)) {
          tree = append(tree, row([muted("More are kept than this shows: search for them, or export them all.")]));
          break;
        }
        if (sort_by(people12, (a, b) => cmp(b[1].last, a[1].last)), equal(group, "dm"))
          tree = append(tree, row([heading("Direct Messages")]));
        else {
          let name = otherwise(clone(get(this.servers, group)), () => `Server ${group}`);
          tree = append(tree, row([heading(name), link(`copy-server.${group}`, `(${group})`)]));
        }
        let cells = collect(map(iter(people12).take(room), (arg13) => {
          let id = arg13[0], p = arg13[1];
          return this.$person_row(id, p);
        }));
        room -= len(cells), tree = append(tree, row([grid(2, cells)]));
      }
      return tree;
    }
    $page() {
      let tree2 = [
        row([
          text("Provides a list of users who wrote in the conversations you opened or received, grouped by the server they were last seen in")
        ]),
        row([input("search", "Filter by tag, username", this.search)])
      ];
      if (!is_empty(this.search.trim())) {
        let found = this.$matching(), cells = collect(map(iter(found).take(SHOWN), (arg14) => {
          let id = arg14[0], p = arg14[1];
          return this.$person_row(id, p);
        }));
        if (!is_empty(cells))
          tree2 = append(tree2, row([grid(2, cells)]));
        if (len(found) > SHOWN)
          tree2 = append(tree2, row([muted(`${len(found) - SHOWN} more: type more to narrow it down.`)]));
      }
      let people = collect(iter(this.people));
      if (is_empty(people))
        tree2 = append(tree2, row([text("It's empty right now")]));
      tree2 = extended(tree2, this.$grouped(people, GROUPED));
      let data = [
        row([
          setting("Export", "Saves everyone and every conversation to a JSON file.", small(secondary("export", "Export to a file")))
        ])
      ];
      if (this.confirming)
        data = append(data, row([
          setting_with("Forget everyone and every conversation?", "This can't be undone.", [
            small(secondary("keep", "Keep them")),
            small(danger("forget", "Forget everything"))
          ])
        ]));
      else
        data = append(data, row([
          setting("Forget everything", "Clears every person and conversation kept here.", small(secondary("forget", "Forget")))
        ]));
      tree2 = extended(tree2, group("Your data", data)), tree2 = append(tree2, row([settings_form([])])), set_slot("settings.page", tree(tree2));
    }
    $servers_answered(answer) {
      let value15 = answer;
      if (!(has(value15, "ok") && Array.isArray(value15.ok)))
        return !1;
      let servers = value15.ok;
      for (let item16 of items(servers)) {
        let server = item16;
        {
          let value17, id, name;
          if ((value17 = [as_str(server?.id), as_str(server?.name)], value17[0] != null && value17[1] != null) && (id = value17[0], !0) && (name = value17[1], !0))
            insert(this.servers, id, name);
        }
      }
      return !0;
    }
    $export() {
      let people = collect(map(iter(this.people), (arg18) => {
        let id = arg18[0], p = arg18[1];
        return {
          id,
          name: p.name,
          display_name: p.display,
          bot: p.bot,
          first_seen: p.first,
          last_seen: p.last,
          messages_seen: p.count,
          last_conversation: p.room
        };
      })), places = collect(map(iter(this.places), (arg19) => {
        let id = arg19[0], p = arg19[1];
        return { id, name: p.name, dm: p.dm, last_seen: p.last, messages_seen: p.count };
      })), text = json_to_string_pretty({ people, conversations: places }) ?? "";
      post("files.save", { name: "i-remember-you.json", text });
    }
    $copy(id, said) {
      let value20 = this.host.ask("clipboard.write", { text: id }, "copy");
      if (value20 != null && has(value20, "denied")) {
        let reason = value20.error?.message ?? value20.denied?.reason;
        toast(`Couldn't copy: ${reason}`);
      } else if (value20 != null && has(value20, "error")) {
        let message = value20.error?.message ?? value20.denied?.reason;
        toast(`Couldn't copy: ${message}`);
      } else
        toast(said);
    }
    $forget() {
      this.people = clear(this.people), this.places = clear(this.places), this.host.remove("people"), this.host.remove("places"), this.dirty = !1, this.confirming = !1, this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$load();
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$page();
      return;
    }
    $deactivate(_ctx) {
      this.$save();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item22 of items(answers.replies)) {
        let tag = item22[0], answer = item22[1];
        if (equal(tag, "servers") && this.$servers_answered(answer))
          this.$page();
        {
          let value23, why;
          if (equal(tag, "copy") && (value23 = answer, has(value23, "denied") || has(value23, "error")) && (why = value23.error?.message ?? value23.denied?.reason, !0))
            toast(`Couldn't copy: ${why}`);
        }
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "save"))
        this.$save();
      return;
    }
    $event(_ctx, event) {
      {
        let value24 = event;
        if (value24?.kind === "message_create") {
          let value25 = message(event);
          if (value25 == null)
            return;
          let message2 = value25, who = !message2.author.own ? (() => [
            clone(message2.author.id),
            clone(message2.author.name),
            clone(message2.author.display_name) ?? "",
            message2.author.bot,
            filter(clone(message2.author.avatar), (avatar) => starts_with(avatar, "https://")) ?? ""
          ])() : void 0;
          this.$see(message2.room, event.at, who, "");
        } else if (value24?.kind === "room_selected") {
          let value26, room, view;
          if ((value26 = [event.room, event.payload], value26[0] != null && value26[1] != null) && (room = value26[0], !0) && (view = value26[1], !0) && room_parts(room) != null) {
            if (this.$load(), this.host.boolean("places") && (!this.host.boolean("dms_only") || is_dm(room))) {
              let place = entry(this.places, room).$or_insert_with(() => new Place);
              place.name = view.name, place.dm = is_dm(room), place.last = event.at, this.dirty = !0, timers_after(20000, "save");
            }
          }
        }
      }
      return;
    }
    $input(_ctx, input) {
      this.$load();
      {
        let value27, slot, id, value;
        if ((value27 = input, value27?.kind === "widget") && (slot = value27.slot, !0) && (id = value27.id, !0) && (value = value27.value, !0)) {
          let value28 = as_str(id);
          if (value28 === "search" && (() => equal(slot, "settings.page"))())
            this.search = value, this.$page();
          else if (value28 === "export")
            this.$export();
          else if ((() => starts_with(id, "profile."))())
            open_profile(trim_start_matches(id, "profile."), void 0);
          else if ((() => starts_with(id, "copy-user."))())
            this.$copy(trim_start_matches(id, "copy-user."), "User ID copied to clipboard");
          else if ((() => starts_with(id, "copy-server."))())
            this.$copy(trim_start_matches(id, "copy-server."), "Server ID copied to clipboard");
          else if (value28 === "forget" && (() => !this.confirming)())
            this.confirming = !0, this.$page();
          else if (value28 === "forget")
            this.$forget();
          else if (value28 === "keep")
            this.confirming = !1, this.$page();
        }
      }
    }
    $command(_ctx, command) {
      if (this.$load(), equal(command.name, "remember-forget"))
        return this.$forget(), { notice: { text: "Forgot everyone and every conversation" } };
      this.search = command.options.search ?? "", this.$page();
      let found = this.$matching(), rows = [row([title("I Remember You")])];
      if (is_empty(found))
        rows = append(rows, row([text("It's empty right now")]));
      else
        rows = extended(rows, this.$grouped(found, 15));
      return dialog(tree(rows)), "none";
    }
  }
  var plugin = new Remember;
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
