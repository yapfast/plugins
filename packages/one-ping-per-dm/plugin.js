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

  // packages/one-ping-per-dm/main.js
  var exports_main = {};
  __export(exports_main, {
    KEPT: () => KEPT,
    OnePing: () => OnePing,
    Rules: () => Rules,
    SECTIONS: () => SECTIONS,
    affected: () => affected,
    is_group: () => is_group,
    pings_anyway: () => pings_anyway,
    says_everyone: () => says_everyone
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/one-ping-per-dm/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.one-ping-per-dm",
    name: "One Ping Per DM",
    version: "1.0.1",
    description: "After the first message of a DM you haven't read, the rest of that conversation's messages stay quiet (no sound, no pop-up) until you open it. Choose user DMs, group DMs or both, whether mentions and @everyone still ping, how long a conversation stays quiet, and people who always ping. A port of Vencord's and Equicord's OnePingPerDM.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/one-ping-per-dm",
    source: "https://github.com/yapfast/plugins/tree/main/packages/one-ping-per-dm",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:room_selected",
        "event:app_focus"
      ]
    },
    permissions: {
      capabilities: [
        "notifications.intercept",
        "storage",
        "servers.read",
        "people.read"
      ]
    },
    settings: [
      {
        key: "channel_to_affect",
        type: "select",
        label: "Which DMs get one ping",
        description: "The rest of a conversation of this kind stays quiet until you open it. Messages in servers are never touched.",
        default: "both_dms",
        options: [
          {
            value: "both_dms",
            label: "Both"
          },
          {
            value: "user_dm",
            label: "User DMs"
          },
          {
            value: "group_dm",
            label: "Group DMs"
          }
        ]
      },
      {
        key: "allow_mentions",
        type: "bool",
        label: "Still ping for @mentions",
        description: "A message that mentions you (or replies to you with a ping) always makes its sound.",
        default: !1
      },
      {
        key: "allow_everyone",
        type: "bool",
        label: "Still ping for @everyone and @here in group DMs",
        description: "Judged by the words @everyone or @here in a group DM message that mentions you.",
        default: !1
      },
      {
        key: "forget_after",
        type: "integer",
        label: "Ping again after (minutes)",
        description: "Yapfast can't tell when you read a conversation on another device, so a conversation also pings again this long after its last ping. 0 waits until you open it here.",
        default: 0,
        min: 0,
        max: 10080
      }
    ],
    menus: [
      {
        target: "user",
        icon: "bell",
        label: "Always ping for this person",
        action: "always"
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
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var is_object = object;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"), discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1];
  function discord_snowflake_ms(id) {
    let key = discord_message_id(id) ?? discord_person_id(id);
    if (discord_is_snowflake(key))
      return Number(BigInt(key) >> 22n) + 1420070400000;
  }
  function increment(x, key, by) {
    insert(x, key, (get(x, key) ?? 0) + by);
  }
  var and = (x, y) => x == null ? void 0 : y;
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
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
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

  // kit/hooks.js
  function notification(pending) {
    return new Notify(clone(pending));
  }
  class Notify {
    constructor(value) {
      this[0] = value;
    }
    $title(title) {
      return this[0].title = title, this;
    }
    $body(body) {
      return this[0].body = body, this;
    }
    $quiet(quiet) {
      return this[0].quiet = quiet, this;
    }
    $volume(percent) {
      return this[0].volume = Math.min(percent, 100), this;
    }
    $avatar(avatar) {
      return this[0].avatar = avatar, this;
    }
    $show() {
      return this[0].show = !0, { changed: { notification: this[0] } };
    }
    $keep_back() {
      return this[0].show = !1, { changed: { notification: this[0] } };
    }
    $answer() {
      return { changed: { notification: this[0] } };
    }
  }

  // kit/people.js
  var EXCEPT = "Everyone except these", ONLY = "Only these", OPTIONS = 64, SEEN = 500;

  class Person {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatar))
        delete result.avatar;
      if (is_empty(this.username))
        delete result.username;
      return result;
    }
    id = "";
    name = "";
    avatar = "";
    username = "";
  }

  class People {
    allow = !1;
    people = [];
    $listed(person) {
      return iter(this.people).any((listed) => equal(listed.id, person));
    }
    $covers(person) {
      return equal(this.$listed(person), this.allow);
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    list = "";
    add = "";
    search = "";
    empty_except = "";
    empty_only = "";
    nobody = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Who it counts",
        except: EXCEPT,
        only: ONLY,
        list: "People",
        add: "Add a person",
        search: "Search for a person",
        empty_except: "Nobody yet, so it counts everyone.",
        empty_only: "Nobody yet. It counts nobody until you add someone.",
        nobody: "Your friends, the people in the open conversation and the people who write while it runs show up here."
      });
    }
  }

  class Candidate {
    person = new Person;
    source = "Me";
    label = "";
  }

  class Picker {
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    default_allow = !1;
    people = new People;
    known = [];
    choosing = "";
    finding = "";
    loaded = !1;
    redraw = !1;
    static default_() {
      return Picker.named("people");
    }
    static named(name) {
      return Object.assign(new Picker, {
        name,
        labels: Labels.default_(),
        fixed: void 0,
        default_allow: !1,
        people: new People,
        known: [],
        choosing: "",
        finding: "",
        loaded: !1,
        redraw: !1
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.default_allow = allow, this.people.allow = allow, this;
    }
    $only_at_first() {
      return this.default_allow = !0, this.people.allow = !0, this;
    }
    $name() {
      return this.name;
    }
    $covers(person) {
      return this.people.$covers(person);
    }
    $listed(person) {
      return this.people.$listed(person);
    }
    $load(host) {
      if (this.loaded)
        return;
      this.loaded = !0, this.people = Object.assign(new People, { allow: this.default_allow, people: [] }, host.get(this.name));
      {
        let allow = this.fixed;
        if (allow != null)
          this.people.allow = allow;
      }
    }
    $tag(what) {
      return `${this.name}.${what}`;
    }
    $refresh(host) {
      for (let item2 of items([
        ["account.me", "me"],
        ["people.friends", "friends"],
        ["people.members", "members"]
      ])) {
        let call = item2[0], what = item2[1];
        {
          let answer = host.ask(call, {}, this.$tag(what));
          if (answer != null)
            this.$take(what, answer);
        }
      }
    }
    $answered(tag, answer) {
      let value4 = and_then(strip_prefix(tag, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value4 == null)
        return !1;
      let what = value4;
      return (() => {
        let value5 = what;
        if (value5 === "me" || value5 === "friends" || value5 === "members")
          return !0;
        else
          return !1;
      })() && this.$take(what, answer);
    }
    $seen(id, name, avatar) {
      let id6 = discord_person_id(id), fresh = !iter(this.known).any((known) => equal(known.person.id, id6));
      if (fresh && filter(iter(this.known), (known) => equal(known.source, "Seen")).count() >= SEEN) {
        let value7, at;
        if ((value7 = iter(this.known).position((known) => equal(known.source, "Seen")), value7 != null) && (at = value7, !0))
          remove(this.known, at);
      }
      return this.$offer(Object.assign(new Person, { id: id6, name, avatar, username: "" }), "Seen"), fresh;
    }
    $take(what, answer) {
      let value8 = answer;
      if (!has(value8, "ok"))
        return !1;
      let value = value8.ok, value10 = (() => {
        let value9 = [what, value];
        if (value9[0] === "me" && object(value9[1]))
          return ["Me", [clone(value)]];
        else if (value9[0] === "friends" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Friend", clone(all)];
        } else if (value9[0] === "members" && Array.isArray(value9[1])) {
          let all = value9[1];
          return ["Member", clone(all)];
        } else
          return !1;
      })(), source = value10[0], list = value10[1];
      for (let item11 of items(list)) {
        let person = item11, value12 = filter(as_str(person?.id), (id) => !is_empty(id));
        if (value12 == null)
          continue;
        let id = value12, name = as_str(person?.display_name) ?? as_str(person?.name) ?? id;
        this.$offer(Object.assign(new Person, {
          id,
          name,
          avatar: as_str(person?.avatar) ?? "",
          username: as_str(person?.username) ?? and(as_str(person?.display_name), as_str(person?.name)) ?? ""
        }), source);
      }
      return !0;
    }
    $offer(person, source) {
      if (is_empty(person.id))
        return;
      if (person.id = discord_person_id(person.id), !starts_with(person.avatar, "https://"))
        person.avatar = clear(person.avatar);
      if (is_empty(person.name.trim()))
        person.name = `User ${person.id}`;
      if (equal(person.username, person.name))
        person.username = clear(person.username);
      {
        let value13 = find(iter(this.known), (known) => equal(known.person.id, person.id));
        if (value13 != null) {
          let known = value13;
          if (source < known.source)
            known.source = source, known.person.name = person.name;
          if (!is_empty(person.avatar))
            known.person.avatar = person.avatar;
          if (!is_empty(person.username))
            known.person.username = person.username;
        } else if (value13 == null)
          this.known = append(this.known, Object.assign(new Candidate, { label: clone(person.name), person, source }));
      }
      this.$sort();
    }
    $sort() {
      sort_by(this.known, (a, b) => cmp(a.source, b.source) || (() => cmp(a.person.name.toLowerCase(), b.person.name.toLowerCase()))());
      let count = Object.create(null);
      for (let item14 of items(this.known))
        increment(count, clone(item14.person.name), 1);
      let used = Object.create(null);
      for (let item15 of items(this.known)) {
        let known = item15, name = known.person.name;
        known.label = (() => {
          if (count[name] < 2)
            return clone(name);
          else if (!is_empty(known.person.username))
            return `${name} (@${known.person.username})`;
          else {
            let n = entry(used, clone(name)).$or_default();
            return n += 1, `${name} (${n})`;
          }
        })();
      }
    }
    $offered() {
      let find = this.finding.trim().toLowerCase(), matching = collect(filter(filter(iter(this.known), (known) => !this.people.$listed(known.person.id)), (known) => is_empty(find) || contains(known.person.name.toLowerCase(), find) || contains(known.person.username.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let labels = this.labels, name = this.name, rows = [];
      if (this.fixed == null) {
        let mode16;
        if (this.people.allow)
          mode16 = labels.only;
        else
          mode16 = labels.except;
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode16))
        ]));
      }
      let listed = this.people.people, caption17;
      if (is_empty(listed))
        caption17 = clone(labels.list);
      else
        caption17 = `${labels.list} · ${len(listed)}`;
      if (rows = append(rows, row([caption(caption17)])), this.fixed != null && !is_empty(what))
        rows = append(rows, row([muted(what)]));
      if (is_empty(listed))
        rows = append(rows, row([
          muted((() => {
            if (this.people.allow)
              return labels.empty_only;
            else
              return labels.empty_except;
          })())
        ]));
      for (let item18 of items(iter(listed).enumerate())) {
        let index = item18[0], person = item18[1], known = map(find(iter(this.known), (known) => equal(known.person.id, person.id)), (known) => known.person), avatar = filter(map(known, (known19) => as_str(known19.avatar)), (avatar) => !is_empty(avatar)) ?? person.avatar, username20;
        if (is_empty(person.username))
          username20 = map(known, (known21) => as_str(known21.username)) ?? "";
        else
          username20 = person.username;
        let sub22;
        if (is_empty(username20))
          sub22 = "";
        else
          sub22 = `@${username20}`;
        let shown = filter(as_str(person.name), (name25) => !is_empty(name25.trim())) ?? filter(map(known, (known24) => as_str(known24.name)), (name23) => !is_empty(name23.trim())), shown26 = map_or_else(shown, () => `User ${person.id}`, to_owned);
        rows = append(rows, row([
          list_row(avatar, shown26, sub22, !0, [ghost(`${name}.remove.${index}`, "Remove")])
        ]));
      }
      let value27 = this.$offered(), free = value27[0], more = value27[1];
      if (len(this.known) > 12)
        rows = append(rows, row([input(`${name}.find`, labels.search, this.finding)]));
      if (is_empty(free)) {
        let line28;
        if (!is_empty(this.finding.trim()))
          line28 = "Nobody matches the search.";
        else if (is_empty(this.known))
          line28 = labels.nobody;
        else
          line28 = "Nobody more to add.";
        rows = append(rows, row([muted(line28)]));
      } else {
        let options = collect(map(iter(free), (c) => [clone(c.label), clone(c.person.avatar)])), chosen = clone((find(iter(free), (c) => equal(c.label, this.choosing)) ?? free[0]).label);
        if (rows = append(rows, row([
          setting_with(labels.add, "", [
            picker_with_icons(`${name}.pick`, "", options, chosen),
            small(secondary(`${name}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(host, id, value) {
      let value29 = this.$edit(id, value);
      if (value29 === "Changed")
        return host.put(this.name, this.people), !0;
      else if (value29 === "Redraw")
        return this.redraw = !0, !1;
      else if (value29 === "None")
        return !1;
    }
    $edit(id, value) {
      let value30 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value30 == null)
        return "None";
      let rest = value30;
      {
        let value31 = rest;
        if (value31 === "mode" && (() => this.fixed == null)()) {
          let allow = equal(value, this.labels.only);
          if (equal(allow, this.people.allow))
            return "None";
          this.people.allow = allow;
        } else if (value31 === "pick")
          return this.choosing = value, "None";
        else if (value31 === "find")
          return this.finding = value, "Redraw";
        else if (value31 === "add") {
          let free = this.$offered()[0], value33 = map(find(iter(free), (c) => equal(c.label, this.choosing)) ?? first(free), (c) => clone(c.person));
          if (value33 == null)
            return "None";
          let pick = value33;
          this.people.people = append(this.people.people, pick), this.choosing = clear(this.choosing);
        } else {
          let value34 = and_then(strip_prefix(rest, "remove."), (index) => ok(parse(index)));
          if (value34 == null)
            return "None";
          let index = value34;
          if (index >= len(this.people.people))
            return "None";
          remove(this.people.people, index);
        }
      }
      return "Changed";
    }
    $add_from_menu(host, id, name) {
      if (is_empty(id) || this.people.$listed(id))
        return !1;
      let person = this.$person_for(id, name);
      {
        let value35, found;
        if (is_empty(person.name) && (value35 = host.ask("people.get", { person: id }, this.$tag("person")), value35 != null && has(value35, "ok")) && (found = value35.ok, !0) && is_object(found)) {
          if (person.name = as_str(found?.display_name) ?? as_str(found?.name) ?? "", is_empty(person.avatar))
            person.avatar = filter(as_str(found?.avatar), (a) => starts_with(a, "https://")) ?? "";
        }
      }
      return this.$list(person), host.put(this.name, this.people), !0;
    }
    $remove(host, id) {
      let before = len(this.people.people);
      if (retain(this.people.people, (person) => !equal(person.id, id)), equal(len(this.people.people), before))
        return !1;
      return host.put(this.name, this.people), !0;
    }
    $person_for(id, name) {
      let known = map(find(iter(this.known), (known) => equal(known.person.id, id)), (known) => clone(known.person)), person = otherwise(known, () => Object.assign(new Person, { id }));
      if (!is_empty(name.trim()))
        person.name = name.trim();
      return person;
    }
    $list(person) {
      if (is_empty(person.name))
        person.name = `User ${person.id}`;
      this.people.people = append(this.people.people, person);
    }
  }

  // packages/one-ping-per-dm/main.js
  var KEPT = 300, SECTIONS = [
    ["Which DMs", ["channel_to_affect"]],
    ["Still ping for", ["allow_mentions", "allow_everyone"]],
    ["Starting over", ["forget_after"]]
  ];
  function is_group(n) {
    return !equal(n.title, n.author_name);
  }
  function says_everyone(body) {
    return contains(body, "@everyone") || contains(body, "@here");
  }
  function pings_anyway(rules, n) {
    if (!n.mention)
      return !1;
    if (is_group(n) && says_everyone(n.body))
      return rules.everyone;
    return rules.mentions;
  }
  function affected(rules, n) {
    if (!n.direct)
      return !1;
    {
      let value1 = as_str(rules.which);
      if (value1 === "user_dm")
        return !is_group(n);
      else if (value1 === "group_dm")
        return is_group(n);
      else
        return !0;
    }
  }

  class OnePing {
    host = new Host;
    always = Picker.default_();
    pinged = Object.create(null);
    open = "";
    focused = !1;
    static default_() {
      return Object.assign(new OnePing, {
        host: new Host,
        always: Picker.named("always").$fixed(!0).$labels(Object.assign(Labels.default_(), {
          list: "Always ping for",
          empty_only: "Nobody yet. Add someone here or from their menu's Always ping for this person."
        })),
        pinged: Object.create(null),
        open: "",
        focused: !0
      });
    }
    $picker() {
      return this.always;
    }
    $rules() {
      return Object.assign(new Rules, {
        which: this.host.string("channel_to_affect"),
        mentions: this.host.boolean("allow_mentions"),
        everyone: this.host.boolean("allow_everyone"),
        forget_ms: integer(Math.max(this.host.integer("forget_after"), 0)) * 60000
      });
    }
    $page() {
      let rows = sections(SECTIONS), picker = this.$picker();
      rows = extended(rows, picker.$rows("People whose messages always ping, even in a conversation that has pinged already.")), set_slot("settings.page", tree(rows));
    }
    $keep() {
      while (len(this.pinged) > KEPT) {
        let value4 = map(iter(this.pinged).min_by_key((arg3) => arg3[1]), (arg2) => {
          let room = arg2[0];
          return clone(room);
        });
        if (value4 == null)
          break;
        let oldest = value4;
        remove(this.pinged, oldest);
      }
      this.host.put("pinged", this.pinged);
    }
    $notification(n) {
      let rules = this.$rules();
      if (!affected(rules, n) || !n.show)
        return "unchanged";
      if (equal(n.room, this.open) && this.focused) {
        if (remove(this.pinged, n.room) != null)
          this.$keep();
        return "unchanged";
      }
      let at = and_then(discord_message_id(n.message), discord_snowflake_ms) ?? 0, last = filter(get(this.pinged, n.room), (last) => !(rules.forget_ms > 0 && saturating_sub(at, last) > rules.forget_ms)), exempt = this.always.$listed(discord_person_id(n.author)) || pings_anyway(rules, n);
      {
        let value5;
        if (value5 = filter(last, (arg6) => !exempt), value5 != null)
          return notification(n).$keep_back();
      }
      if (last == null)
        insert(this.pinged, clone(n.room), at), this.$keep();
      return "unchanged";
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.pinged = this.host.get("pinged") ?? Object.create(null), this.always.$load(this.host), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = answers.touched();
      for (let item7 of items(answers.replies)) {
        let tag = item7[0], answer = item7[1];
        if (this.$picker().$answered(tag, answer))
          redraw = !0;
      }
      if (redraw)
        this.$page();
    }
    $event(_ctx, event) {
      {
        let value8;
        if (value8 = event, value8?.kind === "room_selected") {
          let room = event.room ?? "";
          if (remove(this.pinged, room) != null)
            this.$keep();
          this.open = room;
        }
      }
      if (equal(to_string(event.kind), "app_focus")) {
        if (this.focused = as_bool(event.payload?.focused) ?? !0, this.focused && remove(this.pinged, this.open) != null)
          this.$keep();
      }
      return;
    }
    $hook(_ctx, hook) {
      let value9 = filter(hook.subject.notification, (arg10) => equal(hook.hook, "notification_pre_show"));
      if (value9 != null) {
        let n = value9;
        return this.$notification(n);
      } else if (value9 == null)
        return "unchanged";
    }
    $input(_ctx, input) {
      let value11 = input;
      if (value11?.kind === "menu" && (() => {
        let { action, target } = value11;
        return equal(action, "always");
      })()) {
        let { action, target } = value11;
        {
          let id = discord_person_id(target), host = take(this.host, (next) => this.host = next);
          if (this.$picker().$remove(host, id))
            toast("Their messages ping like anyone's again");
          else
            this.$picker().$add_from_menu(host, id, ""), toast("Their messages always ping");
          this.host = host, this.$page();
        }
      } else if (value11?.kind === "widget" && (() => {
        let { slot, id, value } = value11;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value11;
        {
          let host = take(this.host, (next) => this.host = next), picker = this.$picker();
          if (equal(id, "#opened")) {
            picker.$refresh(host), this.host = host, this.$page();
            return;
          }
          let changed = picker.$input(host, id, value) || picker.$take_redraw();
          if (this.host = host, changed)
            this.$page();
        }
      }
    }
  }

  class Rules {
    which = "";
    mentions = !1;
    everyone = !1;
    forget_ms = 0;
  }
  var plugin = OnePing.default_();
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
