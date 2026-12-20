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

  // packages/split-view/main.js
  var exports_main = {};
  __export(exports_main, {
    KEPT: () => KEPT,
    PRESS: () => PRESS,
    SECTIONS: () => SECTIONS,
    SWAP: () => SWAP,
    Split: () => Split,
    open_plainly: () => open_plainly,
    press_room: () => press_room,
    splittable: () => splittable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/split-view/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.split-view",
    name: "Split View",
    version: "1.1.2",
    description: "Opens a channel, thread or DM beside the open one, with its own messages, composer and width: from its menu, with Ctrl+click or a middle click on its row, by dragging its row onto the conversation's right half, or from a message notification's Open in split view. Ctrl+clicking the open room moves it to the split and the conversation goes back to the room before it. The split's head swaps sides, Ctrl+Tab moves typing between the two sides and Ctrl+W closes it while it shows, a dot marks it when someone writes there while you type elsewhere, and it stays beside other rooms, the friends list and a call, and comes back on the next start. A port of Yapfast's own Split view (not a Vencord plugin). Similar: Sidebar Chat.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/split-view",
    source: "https://github.com/yapfast/plugins/tree/main/packages/split-view",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "event:room_selected",
        "event:beside_change",
        "event:beside_focus",
        "event:message_create"
      ]
    },
    permissions: {
      capabilities: [
        "storage",
        "servers.read",
        "messages.read",
        "channels.decorate",
        "keybinds",
        "startup.open",
        "notifications.intercept"
      ]
    },
    row_clicks: [
      "ctrl",
      "middle"
    ],
    keybinds: [
      {
        action: "other_side",
        label: "Move typing to the other side of the split",
        default: "Ctrl+Tab",
        scope: "window",
        when: {
          beside: "split"
        }
      },
      {
        action: "close",
        label: "Close the split view",
        default: "Ctrl+W",
        scope: "window",
        when: {
          beside: "split"
        }
      }
    ],
    menus: [
      {
        target: "channel",
        icon: "external",
        label: "Open in split view",
        action: "open",
        when: {
          network: "discord",
          setting: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        target: "thread",
        icon: "external",
        label: "Open in split view",
        action: "open",
        when: {
          network: "discord",
          setting: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        target: "group_dm",
        icon: "external",
        label: "Open in split view",
        action: "open",
        when: {
          network: "discord",
          setting: {
            setting: "split_view",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "split_view",
        type: "bool",
        label: "Split view",
        description: "A channel, thread or DM opens beside the open one with its own messages and composer. Off, the plugin does nothing and a split goes away. Not offered for voice channels, forums, locked channels, message requests or Matrix rooms.",
        default: !0
      },
      {
        key: "split_click",
        type: "bool",
        label: "Ctrl+click and middle click to open",
        description: "Ctrl+click or a middle click on a channel or DM in the sidebar opens it in the split. Off, those clicks open the room as a plain click does.",
        default: !0,
        when: {
          enable: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        key: "split_drag",
        type: "bool",
        label: "Drag rows to open",
        description: "Drag a channel or DM row onto the conversation's right half and let go to open it in the split. Off, letting go there does nothing.",
        default: !0,
        when: {
          enable: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        key: "split_notify",
        type: "bool",
        label: "Notification button",
        description: "A message's notification offers Open in split view beside Open. Linux only; Windows' notifications keep Open alone.",
        default: !0,
        when: {
          enable: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        key: "split_dot",
        type: "bool",
        label: "Unread dot",
        description: "If someone else writes in the split while you're typing on the other side, a dot shows by its name until typing moves to it.",
        default: !0,
        when: {
          enable: {
            setting: "split_view",
            is: !0
          }
        }
      },
      {
        key: "split_restore",
        type: "bool",
        label: "Reopen the split on start",
        description: "If Yapfast closes with a split open, it comes back on the next start. Turning this off also forgets the kept room.",
        default: !0,
        when: {
          enable: {
            setting: "split_view",
            is: !0
          }
        }
      }
    ],
    row_drags: [
      "beside"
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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

  // kit/request.js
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

  // kit/beside.js
  var HEADER = "aside.header";
  function focus(to) {
    return Request.new_("ui.focus_beside", { to });
  }
  function mark(dot) {
    return Request.new_("ui.mark_beside", { dot });
  }
  function row_drop(input) {
    let value1 = input;
    if (value1?.kind === "row_drop" && (() => {
      let { room, zone } = value1;
      return equal(zone, "beside");
    })()) {
      let { room, zone } = value1;
      return room;
    } else
      return;
  }
  function open(room) {
    return Request.new_("ui.open_beside", { room: room.trim() });
  }
  function close() {
    return Request.new_("ui.close_beside", {});
  }
  function swap() {
    return Request.new_("ui.swap_beside", {});
  }

  class BesideFocus {
    beside = !1;
    room = void 0;
    static read(payload) {
      return ok(clone(payload));
    }
  }

  class BesideChange {
    room = void 0;
    split = !1;
    open = void 0;
    static read(payload) {
      return ok(clone(payload));
    }
    $closed() {
      return this.room == null;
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

  // kit/notify.js
  class Press {
    id = "";
    static of(input) {
      let value5 = input;
      if (value5?.kind === "clicked" && (() => {
        let { from, id } = value5;
        return equal(from, "notification");
      })()) {
        let { from, id } = value5;
        return Object.assign(new Press, { id: clone(id) });
      } else
        return;
    }
  }

  // kit/rows.js
  class RowClick {
    room = "";
    click = "";
    static of(input) {
      let value10 = input;
      if (value10?.kind === "row_click") {
        let { room, click } = value10;
        return Object.assign(new RowClick, { room: clone(room), click: clone(click) });
      } else
        return;
    }
    $is(click) {
      return equal(this.click, click);
    }
  }

  // packages/split-view/main.js
  var SECTIONS = [
    ["Split view", ["split_view"]],
    ["Ways to open it", ["split_click", "split_drag", "split_notify"]],
    ["While it shows", ["split_dot"]],
    ["Next start", ["split_restore"]]
  ], PRESS = "split|", KEPT = "split_room", SWAP = "swap";
  function press_room(id) {
    return filter(strip_prefix(id, PRESS), (room) => !is_empty(room));
  }
  function splittable(room) {
    return starts_with(room, "discord:");
  }
  function open_plainly(room) {
    call_send("discord.open_room", { room });
  }

  class Split {
    host = new Host;
    open = "";
    before = "";
    split = void 0;
    typing_here = !1;
    dot = !1;
    restored = !1;
    $opened(room) {
      if (is_empty(room) || equal(room, this.open))
        return;
      let old = take(this.open, () => this.open = room);
      if (!is_empty(old))
        this.before = old;
    }
    $learn_open() {
      if (!is_empty(this.open))
        return;
      {
        let value1, room;
        if ((value1 = this.host.ask("rooms.selected", {}, "selected"), value1 != null && has(value1, "ok")) && (room = value1.ok, !0))
          this.$opened(as_str(room?.id) ?? "");
      }
    }
    $on() {
      return this.host.boolean("split_view");
    }
    $kept() {
      return filter(this.host.get(KEPT), (room) => !is_empty(room));
    }
    $forget() {
      if (this.$kept() != null)
        this.host.remove(KEPT);
    }
    $show(room) {
      if (!this.$on() || is_empty(room))
        return;
      if (!splittable(room) || !open(room).$done()) {
        toast("That conversation can't open in a split view");
        return;
      }
      focus("beside").$call();
    }
    $take(room) {
      if (equal(room, this.open)) {
        if (is_empty(this.before) || equal(this.before, room))
          return;
        let before = clone(this.before);
        open_plainly(before);
      }
      this.$show(room);
    }
    $row_click(click) {
      if (this.$on() && this.host.boolean("split_click"))
        this.$take(click.room);
      else
        open_plainly(click.room);
    }
    $row_drop(room) {
      if (this.$on() && this.host.boolean("split_drag"))
        this.$take(room);
    }
    $restore() {
      if (this.restored || is_empty(this.open))
        return;
      if (this.restored = !0, !this.$on() || !this.host.boolean("split_restore")) {
        this.$forget();
        return;
      }
      let value2 = filter(this.$kept(), (room) => !equal(room, this.open));
      if (value2 == null)
        return;
      if (!open(value2).$done())
        this.$forget();
    }
    $beside_changed(change) {
      {
        let value3, open;
        if ((value3 = change.open, value3 != null) && (open = value3, !0))
          this.$opened(open);
      }
      let before = clone(this.split);
      this.split = filter(clone(change.room), (arg4) => change.split);
      {
        let value5 = this.split;
        if (value5 != null && (() => {
          let room = value5;
          return this.host.boolean("split_restore");
        })()) {
          let room = value5;
          {
            let room6 = clone(room);
            this.host.put(KEPT, room6);
          }
        } else if (value5 == null && (() => this.restored)())
          this.$forget();
      }
      if (!equal(this.split, before))
        this.$set_dot(!1);
      this.$draw();
    }
    $focus_changed(focus) {
      if (this.typing_here = focus.beside, focus.beside)
        this.$set_dot(!1);
    }
    $message(room, own) {
      if (is_some_and(this.split, (split) => equal(split, room)) && !own && !this.typing_here && this.$on() && this.host.boolean("split_dot"))
        this.$set_dot(!0);
    }
    $set_dot(dot) {
      if (!equal(this.dot, dot))
        this.dot = dot, mark(dot).$call();
    }
    $draw() {
      if (this.split == null || !this.$on() || !splittable(this.open)) {
        clear_slot(HEADER);
        return;
      }
      set_slot(HEADER, tree([row([icon_button(SWAP, "arrows-left-right", "Swap sides")])]));
    }
    $act(action) {
      if (this.split == null || !this.$on())
        return;
      {
        let value7 = action;
        if (value7 === SWAP) {
          {
            let value8, side;
            if (swap().$done() && (value8 = take(this.split, (v) => this.split = void 0), value8 != null) && (side = value8, !0)) {
              let main = take(this.open, () => this.open = side);
              this.before = clone(main), this.split = main;
            }
          }
          focus("beside").$call(), this.$draw();
        } else if (value7 === "other_side")
          focus("other").$call();
        else if (value7 === "close")
          close().$call();
      }
    }
    $notification(n) {
      if (!(this.$on() && this.host.boolean("split_notify") && n.show && splittable(n.room) && !equal(n.room, this.open) && !equal(this.split, as_str(n.room))))
        return "unchanged";
      let shown = clone(n);
      return shown.buttons = [{ id: `${PRESS}${n.room}`, label: "Open in split view" }], { changed: { notification: shown } };
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), this.$learn_open(), this.$restore(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item9 of items(answers.replies)) {
        let tag = item9[0], reply = item9[1];
        {
          let value10, room;
          if (equal(tag, "selected") && (value10 = reply, has(value10, "ok")) && (room = value10.ok, !0))
            this.$opened(as_str(room?.id) ?? ""), this.$restore(), this.$draw();
        }
      }
      if (answers.touched()) {
        if (!this.$on()) {
          if (take(this.split, (v) => this.split = void 0) != null)
            close().$call();
          this.$set_dot(!1), this.$forget();
        } else {
          if (!this.host.boolean("split_restore"))
            this.$forget();
          if (!this.host.boolean("split_dot"))
            this.$set_dot(!1);
        }
        this.$draw();
      }
    }
    $event(_ctx, event) {
      let name11;
      {
        let value12 = event.kind;
        if (typeof value12 === "string")
          name11 = as_str(value12);
        else
          name11 = "";
      }
      if (!(() => {
        if (event?.kind === "room_selected")
          return !0;
        else
          return !1;
      })())
        this.$learn_open();
      {
        let value14 = event;
        if (value14?.kind === "room_selected") {
          let room = event.room ?? "";
          if (!equal(room, this.open))
            this.before = take(this.open, () => this.open = room);
          this.$restore(), this.$draw();
        } else if (value14?.kind === "message_create") {
          let envelope = value14;
          {
            let own = envelope.own;
            this.$message(event.room, own);
          }
        } else if (value14?.kind != null && (() => equal(name11, "beside_change"))()) {
          let change = BesideChange.read(event.payload);
          if (change != null)
            this.$beside_changed(change);
        } else if (value14?.kind != null && (() => equal(name11, "beside_focus"))()) {
          let focus = BesideFocus.read(event.payload);
          if (focus != null)
            this.$focus_changed(focus);
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value17 = filter(hook.subject.notification, (arg18) => equal(hook.hook, "notification_pre_show"));
      if (value17 != null) {
        let n = value17;
        return this.$notification(n);
      } else if (value17 == null)
        return "unchanged";
    }
    $input(_ctx, input) {
      {
        let click = RowClick.of(input);
        if (click != null) {
          this.$row_click(click);
          return;
        }
      }
      {
        let room = row_drop(input);
        if (room != null) {
          let room21 = room;
          this.$row_drop(room21);
          return;
        }
      }
      {
        let press = Press.of(input);
        if (press != null) {
          {
            let room = press_room(press.id);
            if (room != null) {
              let room24 = room;
              this.$take(room24);
            }
          }
          return;
        }
      }
      {
        let value25 = input;
        if (value25?.kind === "menu" && (() => {
          let { action, target } = value25;
          return equal(action, "open");
        })()) {
          let { action, target } = value25;
          this.$take(target);
        } else if (value25?.kind === "keybind") {
          let action = value25.action;
          this.$act(action);
        } else if (value25?.kind === "widget" && (() => {
          let { slot, id } = value25;
          return equal(slot, HEADER);
        })()) {
          let { slot, id } = value25;
          this.$act(id);
        }
      }
    }
  }
  var plugin = new Split;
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
