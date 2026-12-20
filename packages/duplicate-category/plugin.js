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

  // packages/duplicate-category/main.js
  var exports_main = {};
  __export(exports_main, {
    Draft: () => Draft,
    DuplicateCategory: () => DuplicateCategory,
    FALLBACK_NAME: () => FALLBACK_NAME,
    NAME_MOST: () => NAME_MOST,
    SECTIONS: () => SECTIONS,
    clean_name: () => clean_name,
    overwrites_for: () => overwrites_for
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/duplicate-category/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.duplicate-category",
    name: "Duplicate Category",
    version: "1.0.1",
    description: "Adds a Duplicate category row to a category's menu: name the new category and copy the original's permissions to it, or leave it on the server's defaults. A port of Equicord's DuplicateCategory.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/duplicate-category",
    source: "https://github.com/yapfast/plugins/tree/main/packages/duplicate-category",
    script: "plugin.js",
    activation: {
      on: [
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "servers.manage"
      ]
    },
    menus: [
      {
        target: "category",
        icon: "copy",
        label: "Duplicate category",
        action: "duplicate",
        when: {
          permission: "manage_channels"
        }
      }
    ],
    settings: [
      {
        key: "copy_permissions",
        type: "bool",
        label: "Copy permissions to start with",
        description: "Whether the Copy Permissions switch in the dialog starts on. On copies the original category's permission overwrites; off gives the new category the server's default permissions.",
        default: !0
      },
      {
        key: "default_name",
        type: "string",
        label: "Fallback name",
        description: "The name the dialog starts with only when the category's own name can't be read. Normally it starts on the category's name. Up to 100 characters.",
        default: "New Category",
        max_length: 100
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var call_send = call, call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var discord_room = (room) => call_value("", call("rooms.get", { room }));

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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function toggle(id, text12, checked) {
    return { kind: "toggle", id, text: clip(text12, 64), checked };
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
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
  }
  class Request {
    method = "";
    payload = void 0;
    static new_(method, payload) {
      return Object.assign(new Request, { method, payload: payload ?? null });
    }
    $ask(host, tag) {
      return host.ask(this.method, this.payload, tag);
    }
    $call() {
      return otherwise(call_send(this.method, this.payload), (error) => ({
        error: { message: to_string(error) }
      }));
    }
    $done() {
      return (() => {
        let value5 = this.$call();
        if (has(value5, "ok") && (() => {
          let value = value5.ok;
          return !equal(value, !1);
        })()) {
          let value = value5.ok;
          return !0;
        } else
          return !1;
      })();
    }
    $post() {
      post(this.method, this.payload);
    }
  }

  // kit/server.js
  function overwrites(room) {
    return Request.new_("rooms.overwrites", { room });
  }
  function overwrites_answer(answer_) {
    let result = answer(answer_);
    if (result?.overwrites)
      result.overwrites = result.overwrites.map((o) => hydrate(new Overwrite, o));
    return result;
  }
  function created_room(answer_) {
    let value1 = answer_;
    if (has(value1, "ok")) {
      let value = value1.ok;
      return map(as_str(value?.room), to_owned);
    } else
      return;
  }
  class Overwrite {
    id = "";
    kind = "";
    allow = "";
    deny = "";
    $allow_bits() {
      return parse(this.allow) ?? 0;
    }
    $deny_bits() {
      return parse(this.deny) ?? 0;
    }
    $is_role() {
      return equal(this.kind, "role");
    }
  }
  class NewChannel {
    toJSON() {
      let result = { ...this };
      if (this.parent == null)
        delete result.parent;
      if (this.topic == null)
        delete result.topic;
      if (is_empty(this.overwrites))
        delete result.overwrites;
      return result;
    }
    server = "";
    name = "";
    kind = "";
    parent = void 0;
    topic = void 0;
    overwrites = [];
    static new_(server, name) {
      return Object.assign(new NewChannel, {
        server,
        name: joinText(chars(name.trim()).take(100)),
        kind: enumName("Text"),
        parent: void 0,
        topic: void 0,
        overwrites: []
      });
    }
    $kind(kind) {
      return this.kind = enumName(kind), this;
    }
    $parent(category) {
      return this.parent = !is_empty(category) ? (() => category)() : void 0, this;
    }
    $topic(topic) {
      return this.topic = !is_empty(topic) ? (() => joinText(chars(topic).take(1024)))() : void 0, this;
    }
    $overwrites(overwrites4) {
      return this.overwrites = overwrites4, this;
    }
    $request() {
      return Request.new_("channels.create", this);
    }
  }

  // packages/duplicate-category/main.js
  var SECTIONS = [["New category", ["copy_permissions", "default_name"]]], NAME_MOST = 100, FALLBACK_NAME = "New Category";
  function overwrites_for(draft) {
    if (!draft.copy)
      return [];
    {
      let value1 = draft.access;
      if (value1?.variant === "Read") {
        let list = value1.data;
        return clone(list);
      } else
        return;
    }
  }
  function clean_name(name) {
    let name2 = joinText(chars(name.trim()).take(NAME_MOST));
    return !is_empty(name2) ? name2 : void 0;
  }

  class Draft {
    server = "";
    name = "";
    copy = !1;
    access = "Reading";
    waiting = !1;
    saving = !1;
    error = "";
  }

  class DuplicateCategory {
    host = new Host;
    draft = void 0;
    $page() {
      set_slot("settings.page", tree(sections(SECTIONS)));
    }
    $start_name() {
      let name = this.host.string("default_name");
      return otherwise(clean_name(name), () => FALLBACK_NAME);
    }
    $dialog() {
      let value3 = this.draft;
      if (value3 == null)
        return;
      let draft = value3, rows = [row([title("Create Category")])];
      if (rows = extended(rows, group("Category Name", [row([input("name", FALLBACK_NAME, draft.name)])])), rows = append(rows, row([toggle("copy", "Copy Permissions", draft.copy)])), rows = append(rows, row([
        muted("Copy the original category's permissions to the new category. Turn this off to use the server's default permissions.")
      ])), !is_empty(draft.error))
        rows = append(rows, row([badge(draft.error, "danger")]));
      rows = append(rows, dialog_buttons(["cancel", "Cancel"], [
        "create",
        (() => {
          if (draft.saving)
            return "Creating...";
          else
            return "Create Category";
        })()
      ], "primary")), dialog(tree(rows));
    }
    $open(target) {
      let value4 = discord_room_parts(target);
      if (value4 == null)
        return;
      let server = value4[0], real = map(filter(ok(discord_room(target)), (room) => room.category), (room) => room.name), server5 = discord_server_id(server);
      this.draft = Object.assign(new Draft, {
        server: server5,
        name: otherwise(and_then(real, clean_name), () => this.$start_name()),
        copy: this.host.boolean("copy_permissions"),
        access: "Reading",
        waiting: !1,
        saving: !1,
        error: ""
      });
      {
        let answer = overwrites(target).$ask(this.host, `access:${target}`);
        if (answer != null)
          this.$access(answer);
      }
      this.$dialog();
    }
    $access(answer) {
      let value7 = this.draft;
      if (value7 == null)
        return;
      let draft = value7;
      if (draft.access = (() => {
        let value8 = overwrites_answer(answer);
        if (value8 != null)
          return { variant: "Read", data: value8.overwrites };
        else if (value8 == null)
          return "Failed";
      })(), draft.waiting)
        draft.waiting = !1, draft.saving = !1, this.$create();
    }
    $create() {
      let value9 = this.draft;
      if (value9 == null)
        return;
      let draft = value9;
      if (draft.saving)
        return;
      let value10 = clean_name(draft.name);
      if (value10 == null)
        return draft.error = "Give the category a name.", this.$dialog();
      let name = value10, value11 = overwrites_for(draft);
      if (value11 == null) {
        if (equal(draft.access, "Failed"))
          draft.error = "Its permissions could not be read. Turn off Copy Permissions to go on.", this.$dialog();
        else
          draft.waiting = !0, draft.saving = !0, this.$dialog();
        return;
      }
      let list = value11;
      draft.error = clear(draft.error), draft.saving = !0;
      let sent = NewChannel.new_(draft.server, name).$kind("Category").$overwrites(list).$request().$ask(this.host, "create");
      {
        let answer = sent;
        if (answer != null)
          this.$created(answer);
        else
          this.$dialog();
      }
    }
    $created(answer) {
      if (created_room(answer) != null)
        this.draft = void 0, clear_slot("dialog"), toast("Category created.");
      else {
        let value13, draft;
        if ((value13 = this.draft, value13 != null) && (draft = value13, !0))
          draft.saving = !1, draft.error = "Could not create the category. Check your permissions and try again.", this.$dialog();
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item14 of items(answers.replies)) {
        let tag = item14[0], answer = item14[1];
        if (starts_with(tag, "access:"))
          this.$access(answer);
        else if (equal(tag, "create"))
          this.$created(answer);
      }
    }
    $input(_ctx, input) {
      let value15 = input;
      if (value15?.kind === "menu" && (() => {
        let { action, target } = value15;
        return equal(action, "duplicate");
      })()) {
        let { action, target } = value15;
        this.$open(target);
      } else if (value15?.kind === "widget" && (() => {
        let { slot, id, value } = value15;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value15;
        {
          let value16 = this.draft;
          if (value16 == null)
            return;
          let draft = value16;
          {
            let value17 = as_str(id);
            if (value17 === "name")
              draft.name = joinText(chars(value).take(NAME_MOST));
            else if (value17 === "copy")
              draft.copy = !draft.copy, draft.error = clear(draft.error), this.$dialog();
            else if (value17 === "create")
              this.$create();
            else if (value17 === "cancel")
              this.draft = void 0, clear_slot("dialog");
          }
        }
      } else if (value15?.kind === "dismissed" && (() => {
        let slot = value15.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value15.slot;
        this.draft = void 0;
      }
    }
  }
  var plugin = new DuplicateCategory;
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
