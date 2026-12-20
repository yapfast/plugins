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

  // packages/implicit-relationships/main.js
  var exports_main = {};
  __export(exports_main, {
    Implicit: () => Implicit,
    Person: () => Person,
    default_avatar: () => default_avatar,
    known: () => known,
    ranked: () => ranked,
    sort_key: () => sort_key
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/implicit-relationships/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.implicit-relationships",
    name: "Implicit Relationships",
    version: "1.0.1",
    description: "Shows your implicit relationships: people you've frecently interacted with and don't have a relationship with, from a button at the foot of the server rail or /implicit. A port of Vencord's ImplicitRelationships. Similar: I Remember You.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/implicit-relationships",
    source: "https://github.com/yapfast/plugins/tree/main/packages/implicit-relationships",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["command", "menu"] },
    permissions: { capabilities: ["relationships.read", "people.read", "clipboard.write"] },
    rail_items: [{ label: "Implicit", action: "open" }],
    commands: [{ name: "implicit", description: "Shows your implicit relationships" }],
    settings: [
      { key: "sort_by_affinity", type: "bool", label: "Sort By Affinity", description: "Whether to sort implicit relationships by their affinity to you.", default: !0 },
      {
        key: "sort",
        type: "select",
        label: "Affinity to sort by",
        default: "overall",
        when: { show: { setting: "sort_by_affinity", is: !0 } },
        options: [{ value: "overall", label: "Overall closeness" }, { value: "dm", label: "How likely you DM" }, { value: "vc", label: "How likely you call" }, { value: "server", label: "How likely you talk in servers" }]
      },
      { key: "friends", type: "bool", label: "Include friends", default: !1 },
      { key: "most", type: "integer", label: "How many to show", default: 25, min: 5, max: 100 }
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
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0, partial_cmp = cmp, sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_f64 = (x) => Number.isFinite(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  var call_send = call;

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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function divider() {
    return { kind: "divider" };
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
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

  // packages/implicit-relationships/main.js
  function sort_key(sort) {
    let value1 = sort;
    if (value1 === "dm")
      return "dm_probability";
    else if (value1 === "vc")
      return "vc_probability";
    else if (value1 === "server")
      return "server_message_probability";
    else
      return "communication_probability";
  }
  function ranked(users, sort, friends, most) {
    try {
      let key = sort_key(sort), out = collect(filter(iter(users), (user) => friends || !equal(user?.is_friend, !0)).filter_map((user) => {
        try {
          let person = requireValue(as_str(user?.person)), score = otherwise(as_f64(user[key]), () => as_f64(user?.affinity)) ?? 0;
          return [person, score];
        } catch (error) {
          return propagate(error);
        }
      }));
      return sort_by(out, (a, b) => partial_cmp(b[1], a[1]) ?? "Equal"), truncate(out, most), out;
    } catch (error) {
      return propagate(error);
    }
  }
  function default_avatar(person) {
    let id = parse(person) ?? 0;
    return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
  }
  function known(person, found) {
    let name = filter(as_str(found?.display_name), (name) => !is_empty(name)) ?? as_str(found?.name) ?? "Unknown user", avatar = map_or_else(filter(as_str(found?.avatar), (avatar) => starts_with(avatar, "https://")), () => default_avatar(person), to_owned);
    return Object.assign(new Person, {
      id: person,
      name,
      username: filter(as_str(found?.username) ?? as_str(found?.name), (username) => !equal(username, name)) ?? "",
      avatar
    });
  }

  class Person {
    id = "";
    name = "";
    username = "";
    avatar = "";
  }

  class Implicit {
    host = new Host;
    people = [];
    search = "";
    shown = [];
    $open() {
      this.search = clear(this.search), dialog(tree([row([spinner("Asking Discord")])]));
      {
        let answer = this.host.ask("relationships.affinities", { of: "users", detailed: !0 }, "affinities");
        if (answer != null)
          this.$show(answer);
      }
    }
    $person(person) {
      let value3 = this.host.ask("people.get", { person }, `name:${person}`);
      if (value3 != null && has(value3, "ok") && (() => value3.ok != null)()) {
        let found = value3.ok;
        return known(person, found);
      } else
        return Object.assign(new Person, {
          id: person,
          name: "Unknown user",
          avatar: default_avatar(person)
        });
    }
    $show(answer) {
      let users4;
      {
        let value5 = answer;
        if (has(value5, "ok")) {
          let value = value5.ok;
          users4 = clone(as_array(value?.users)) ?? [];
        } else if (has(value5, "error") || has(value5, "denied")) {
          let message = value5.error?.message ?? value5.denied?.reason;
          dialog(tree([row([empty_state("users", "Couldn't ask Discord", message)])]));
          return;
        } else
          return;
      }
      let ranked6 = ranked(users4, this.host.string("sort"), this.host.boolean("friends"), integer(clamp(this.host.integer("most"), 5, 100)));
      if (this.people = collect(map(iter(ranked6), (arg7) => {
        let person = arg7[0];
        return this.$person(person);
      })), !this.host.boolean("sort_by_affinity"))
        sort_by_key(this.people, (person) => person.name.toLowerCase());
      this.$draw();
    }
    $draw() {
      let find = this.search.trim().toLowerCase(), matching = collect(clone(filter(iter(this.people), (person) => is_empty(find) || contains(person.name.toLowerCase(), find) || contains(person.username.toLowerCase(), find)))), rows = [
        row([title("Implicit Relationships")]),
        row([input("search", "Search", this.search)])
      ];
      if (is_empty(this.people))
        rows = append(rows, row([empty_state("users", "No one's around to play with Wumpus.", "")]));
      else if (is_empty(matching))
        rows = append(rows, row([
          empty_state("search", "Wumpus looked, but couldn't find anyone with that name.", "")
        ]));
      else
        rows = append(rows, row([caption(`Implicit: ${len(matching)}`)]));
      this.shown = clear(this.shown);
      for (let item8 of items(iter(matching).enumerate())) {
        let index = item8[0], person = item8[1];
        if (index > 0)
          rows = append(rows, row([divider()]));
        this.shown = append(this.shown, clone(person.id));
        let item = list_row(person.avatar, person.name, person.username, !0, [
          icon_button(`profile.${index}`, "user", "Profile"),
          icon_button(`copy.${index}`, "copy", "Copy user ID")
        ]);
        item.width = 32, rows = append(rows, row([item]));
      }
      dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item9 of items(answers.replies)) {
        let tag = item9[0], answer = item9[1];
        if (equal(tag, "affinities"))
          this.$show(answer);
        else {
          let value10, person, value11, found, value12, place;
          if ((value10 = strip_prefix(tag, "name:"), value10 != null) && (person = value10, !0) && (value11 = answer, has(value11, "ok")) && (found = value11.ok, !0) && found != null && (value12 = iter(this.people).position((listed) => equal(listed.id, person)), value12 != null) && (place = value12, !0))
            this.people[place] = known(person, found), this.$draw();
        }
      }
    }
    $command(_ctx, _command) {
      return this.$open(), "none";
    }
    $input(_ctx, input) {
      let value13 = input;
      if (value13?.kind === "menu" && (() => {
        let action = value13.action;
        return equal(action, "open");
      })()) {
        let action = value13.action;
        this.$open();
      } else if (value13?.kind === "widget" && (() => {
        let { slot, id, value } = value13;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value13;
        if (equal(id, "search")) {
          this.search = value, this.$draw();
          return;
        }
        {
          let value14, person;
          if ((value14 = and_then(and_then(strip_prefix(id, "profile."), (index) => ok(parse(index))), (index) => get(this.shown, index)), value14 != null) && (person = value14, !0)) {
            {
              let value15, reason;
              if ((value15 = open_profile(person, void 0), has(value15, "denied")) && (reason = value15.error?.message ?? value15.denied?.reason, !0))
                toast(`Couldn't open the profile: ${reason}`);
            }
            return;
          }
        }
        {
          let value16, person;
          if ((value16 = and_then(and_then(strip_prefix(id, "copy."), (index) => ok(parse(index))), (index) => get(this.shown, index)), value16 != null) && (person = value16, !0))
            post("clipboard.write", { text: person }), toast("Copied the user ID");
        }
      }
    }
  }
  var plugin = new Implicit;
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
    }
  });
})();
