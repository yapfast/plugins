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

  // packages/better-folders/main.js
  var exports_main = {};
  __export(exports_main, {
    BetterFolders: () => BetterFolders,
    FolderInfo: () => FolderInfo,
    read_folders: () => read_folders
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-folders/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-folders",
    name: "Better Folders",
    version: "1.0.1",
    description: "Shows the servers of an open folder in a column of their own beside the server rail, with the folder's icon over them and the rail's own unread dots and mention counts, and adds the folder tweaks: close the other folders when one opens, open a server's folder as you switch to it, close it as you pick a server, close them all when you leave for a server outside any or go home, and a badge with how many servers a folder holds. A port of BetterFolders (Vencord, Equicord) and ServerFolders (BetterDiscord).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-folders",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-folders",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:folder_toggle",
        "event:folders_change",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "ui.modify"
      ]
    },
    settings: [
      {
        key: "h_sidebar",
        type: "heading",
        label: "The folder column"
      },
      {
        key: "sidebar",
        type: "bool",
        label: "Show an open folder's servers in a column of their own",
        description: "Beside the server rail, where the folder stays closed; off, folders open in the rail as usual.",
        default: !0
      },
      {
        key: "show_folder_icon",
        type: "select",
        label: "Show the folder's icon over its servers",
        default: "always",
        options: [
          {
            value: "never",
            label: "Never"
          },
          {
            value: "always",
            label: "Always"
          },
          {
            value: "more_than_one",
            label: "With two or more open"
          }
        ],
        when: {
          show: {
            setting: "sidebar",
            is: !0
          }
        },
        description: "Over its servers in the column: always, never, or only while more than one folder is open."
      },
      {
        key: "add_separators",
        type: "bool",
        label: "A line between the servers of different folders",
        default: !0,
        when: {
          show: {
            setting: "sidebar",
            is: !0
          }
        }
      },
      {
        key: "show_count_badge",
        type: "bool",
        label: "A badge with how many servers a folder holds",
        description: "On the folder's tile in the rail.",
        default: !0
      },
      {
        key: "h_behaviour",
        type: "heading",
        label: "Opening and closing"
      },
      {
        key: "close_others",
        type: "bool",
        label: "Close the other folders when a folder opens",
        default: !1
      },
      {
        key: "force_open",
        type: "bool",
        label: "Open a server's folder when you switch to the server",
        default: !1
      },
      {
        key: "close_server_folder",
        type: "bool",
        label: "Close the folder when you pick a server in it",
        default: !1
      },
      {
        key: "close_all_folders",
        type: "bool",
        label: "Close all folders when you pick a server outside any",
        default: !1
      },
      {
        key: "close_all_home_button",
        type: "bool",
        label: "Close all folders when you go home",
        description: "Home is the DM list, where the home button leads.",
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var call_send = call;
  var difference = (a, b) => iter(a.filter((v) => !b.includes(v)));
  var io_set_column = (column) => call("ui.set_column", column), io_clear_column = () => call("ui.clear_column", {});
  var io_open_folder = (folder, open) => call("ui.open_folder", { folder, open }), io_badge = (id, count) => call("ui.mark_place", { place: "folder", id, badges: [{ text: String(count), tone: "muted" }] }), io_clear_badge = (id) => post("ui.clear_places", { place: "folder", id });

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
  var ColumnEntry = {
    folder: (id) => ({ kind: "folder", id }),
    server: (id) => ({ kind: "server", id }),
    divider: () => ({ kind: "divider" })
  };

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

  // kit/folders.js
  function folders() {
    return Request.new_("servers.folders", {});
  }
  function read(answer_) {
    return answer(answer_);
  }
  function changed(payload) {
    try {
      return answer({ ok: clone(requireValue(get(payload, "entries"))) });
    } catch (error) {
      return propagate(error);
    }
  }

  // packages/better-folders/main.js
  function read_folders(entries) {
    let folders = [], open = [];
    for (let item1 of items(entries)) {
      let entry = item1, value2 = entry.folder;
      if (value2 == null)
        continue;
      let folder = value2, value3 = clone(folder.id);
      if (value3 == null)
        continue;
      let id = value3;
      if (equal(folder.open, !0))
        insert(open, clone(id));
      folders = append(folders, Object.assign(new FolderInfo, {
        id,
        name: clone(folder.name),
        servers: clone(entry.servers)
      }));
    }
    return [folders, open];
  }

  class FolderInfo {
    id = "";
    name = void 0;
    servers = [];
  }

  class BetterFolders {
    host = new Host;
    folders = [];
    open = [];
    badged = [];
    last_server = void 0;
    closing = [];
    $on(key) {
      return this.host.boolean(key);
    }
    $folder_of(server) {
      return find(iter(this.folders), (folder) => iter(folder.servers).any((held) => equal(held, server)));
    }
    $ask_folders() {
      let answer = folders().$ask(this.host, "folders");
      if (answer != null)
        this.$take_folders(answer);
    }
    $take_folders(answer) {
      let entries = read(answer);
      if (entries != null) {
        let value6 = read_folders(entries), folders = value6[0], open = value6[1];
        this.folders = folders, this.open = open, this.$draw(), this.$badge();
      }
    }
    $faces() {
      let value7 = as_str(this.host.string("show_folder_icon"));
      if (value7 === "never")
        return !1;
      else if (value7 === "more_than_one")
        return len(this.open) > 1;
      else
        return !0;
    }
    $entries() {
      let entries = [], separators = this.$on("add_separators");
      for (let item8 of items(this.folders)) {
        let folder = item8;
        if (!contains(this.open, folder.id))
          continue;
        if (separators && !is_empty(entries))
          entries = append(entries, ColumnEntry.divider());
        entries = append(entries, ColumnEntry.folder(folder.id));
      }
      return entries;
    }
    $draw() {
      if (!this.$on("sidebar")) {
        io_clear_column();
        return;
      }
      let column = { items: this.$entries(), folder_faces: this.$faces(), keep_open: void 0 };
      io_set_column(column);
    }
    $badge() {
      let wanted9;
      if (this.$on("show_count_badge"))
        wanted9 = collect(map(iter(this.folders), (folder) => clone(folder.id)));
      else
        wanted9 = [];
      for (let item10 of items(difference(this.badged, wanted9)))
        io_clear_badge(item10);
      for (let item11 of items(this.folders)) {
        let folder = item11;
        if (!contains(wanted9, folder.id))
          continue;
        io_badge(folder.id, len(folder.servers));
      }
      this.badged = wanted9;
    }
    $set_open(folder, open) {
      if (open)
        insert(this.open, folder);
      else
        remove(this.open, folder);
    }
    $open_folder(folder, open) {
      if (equal(contains(this.open, folder), open))
        return;
      if (!open)
        insert(this.closing, folder);
      this.$set_open(folder, open), io_open_folder(folder, open);
    }
    $close_all() {
      let open = collect(clone(iter(this.open)));
      for (let item12 of items(open)) {
        let folder = item12;
        this.$open_folder(folder, !1);
      }
    }
    $toggled(folder, open) {
      if (this.$set_open(folder, open), !open)
        remove(this.closing, folder);
      else if (this.$on("close_others")) {
        let others = collect(clone(filter(iter(this.open), (held) => !equal(as_str(held), folder))));
        for (let item13 of items(others)) {
          let other = item13;
          this.$open_folder(other, !1);
        }
      }
      this.$draw();
    }
    $selected(server, dm) {
      let server14 = map(server, to_owned);
      if (equal(server14, this.last_server))
        return;
      this.last_server = clone(server14);
      {
        let value15 = server14;
        if (value15 != null) {
          let server16 = value15;
          {
            let folder = map(this.$folder_of(server16), (folder) => clone(folder.id));
            {
              let value17 = folder;
              if (value17 != null) {
                let folder18 = value17;
                {
                  let was_open = contains(this.open, folder18);
                  if (this.$on("force_open") && !was_open)
                    this.$open_folder(folder18, !0);
                  if (this.$on("close_server_folder") && was_open)
                    this.$open_folder(folder18, !1);
                }
              } else if (value17 == null) {
                if (this.$on("close_all_folders"))
                  this.$close_all();
              }
            }
          }
        } else if (value15 == null) {
          if (dm && this.$on("close_all_home_button"))
            this.$close_all();
        }
      }
      this.$draw();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$ask_folders(), this.$draw();
      return;
    }
    $deactivate(_ctx) {
      io_clear_column();
      for (let item19 of items(take(this.badged, (next) => this.badged = next)))
        io_clear_badge(item19);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item20 of items(answers.replies)) {
        let tag = item20[0], reply = item20[1];
        if (equal(tag, "folders"))
          this.$take_folders(reply);
      }
      if (answers.touched())
        this.$draw(), this.$badge();
    }
    $event(_ctx, event) {
      let payload = clone(event.payload);
      {
        let value21 = event;
        if (value21?.kind === "room_selected") {
          let server = map(as_str(payload?.server), to_owned), dm = as_bool(payload?.dm) ?? !1;
          if (equal(as_bool(payload?.start), !0)) {
            this.last_server = server;
            return;
          }
          this.$selected(server, dm);
        } else if (value21?.kind != null) {
          let value22 = event.kind;
          if (typeof value22 === "string" && (() => equal(value22, "folder_toggle"))()) {
            let name = value22;
            {
              let folder = as_str(payload?.folder) ?? "", open = as_bool(payload?.open) ?? !1;
              if (!is_empty(folder))
                this.$toggled(folder, open);
            }
          } else if (typeof value22 === "string" && (() => equal(value22, "folders_change"))()) {
            let name = value22, entries = changed(payload);
            if (entries != null) {
              let value24 = read_folders(entries), folders = value24[0], open = value24[1];
              if (this.folders = folders, iter(entries).any((entry) => is_some_and(entry.folder, (folder) => folder.open != null)))
                this.open = open;
              this.$draw(), this.$badge();
            }
          }
        }
      }
      return;
    }
    $input(_ctx, input) {}
  }
  var plugin = new BetterFolders;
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
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
