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

  // packages/folding-lists/main.js
  var exports_main = {};
  __export(exports_main, {
    Ask: () => Ask,
    Folding: () => Folding,
    PIN_CHANNELS: () => PIN_CHANNELS,
    PIN_MEMBERS: () => PIN_MEMBERS,
    SECTIONS: () => SECTIONS,
    SLIDE_MS: () => SLIDE_MS,
    fold: () => fold
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/folding-lists/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.folding-lists",
    name: "Folding Lists",
    version: "1.0.1",
    description: "Folds the channel list and the member list out of the way until the pointer is on them, so the chat gets most of the window. The channel list keeps a 34 px sliver of its rows' icons beside the rail (unread and mentions, DM pictures, who's in voice channels, the server's icon), the member list a 56 px column of faces; rest the pointer on one and it unrolls over the chat, staying while the pointer goes back over the rail, and folds again when it leaves. A pin at the top of each keeps it open, beside the chat, through restarts, and Ctrl+Shift+B pins the channel list. A port of Yapfast's own folding panels (not a Vencord plugin).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/folding-lists",
    source: "https://github.com/yapfast/plugins/tree/main/packages/folding-lists",
    script: "plugin.js",
    limits: {
      memory_pages: 32
    },
    activation: {
      on: [
        "startup",
        "event:pane_fold"
      ]
    },
    permissions: {
      capabilities: [
        "storage",
        "servers.read",
        "ui.modify",
        "keybinds"
      ]
    },
    keybinds: [
      {
        action: "pin_channels",
        label: "Pin the folding channel list open, or let it fold",
        default: "Ctrl+Shift+B",
        scope: "window"
      }
    ],
    settings: [
      {
        key: "fold_channels",
        type: "bool",
        label: "Fold the channel list",
        description: "The channel list folds to a 34 px sliver of its rows' icons beside the server rail, and unrolls to its full width over the chat while the pointer is on it.",
        default: !0
      },
      {
        key: "fold_members",
        type: "bool",
        label: "Fold the member list",
        description: "The member list folds to a 56 px column of avatars at the right, and unrolls leftward over the chat the same way.",
        default: !0
      },
      {
        key: "unroll_delay",
        type: "slider",
        label: "Open delay",
        description: "How long the pointer rests on a folded list before it unrolls, in milliseconds, so passing over one doesn't flicker.",
        default: 120,
        min: 0,
        max: 1000,
        step: 10
      },
      {
        key: "fold_delay",
        type: "slider",
        label: "Close delay",
        description: "How long after the pointer leaves an unrolled list it folds again, in milliseconds.",
        default: 300,
        min: 0,
        max: 1500,
        step: 10
      },
      {
        key: "unrolled_shadow",
        type: "bool",
        label: "Shadow while open",
        description: "A list unrolled over the chat casts a soft shadow on it. A pinned one never does, since nothing lies over the chat.",
        default: !0
      },
      {
        key: "folded_unread",
        type: "bool",
        label: "Show unread and mentions on folded icons",
        description: "An unread channel's icon is bright, with the unread notch at the sliver's edge, and mentions count on the icon's corner.",
        default: !0,
        when: {
          enable: {
            setting: "fold_channels",
            is: !0
          }
        }
      },
      {
        key: "folded_voice",
        type: "bool",
        label: "Show who's in voice channels when folded",
        description: "Up to three faces of who's in a voice channel stack under its icon, then +N, with a red dot on anyone streaming.",
        default: !0,
        when: {
          enable: {
            setting: "fold_channels",
            is: !0
          }
        }
      },
      {
        key: "folded_server",
        type: "bool",
        label: "Show the server's icon when folded",
        description: "The server's icon, or the logo on the DM home, stands where the list's header was.",
        default: !0,
        when: {
          enable: {
            setting: "fold_channels",
            is: !0
          }
        }
      },
      {
        key: "pin_button",
        type: "bool",
        label: "Keep-open pin",
        description: "A pin at the top of each unrolled list keeps it open, taking its room beside the chat, until unpinned; pins stay through restarts.",
        default: !0
      },
      {
        key: "animations",
        type: "bool",
        label: "Extra animations",
        description: "The lists slide as they unroll and fold. Off, they snap.",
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  var call_send = call;
  var log_info = log;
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
  var pin_pane = (pane, pinned) => call_send("ui.pin_pane", { pane, pinned });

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

  // packages/folding-lists/main.js
  var SECTIONS = [
    ["Side panels", ["fold_channels", "fold_members"]],
    ["Timing", ["unroll_delay", "fold_delay"]],
    ["Folded", ["folded_unread", "folded_voice", "folded_server"]],
    ["Unrolled", ["unrolled_shadow", "pin_button"]],
    ["Motion", ["animations"]]
  ], PIN_CHANNELS = "pin_channels", PIN_MEMBERS = "pin_members", SLIDE_MS = 250;
  function fold(ask) {
    if (!ask.on)
      return;
    let fold1 = {
      open_ms: Math.min(ask.open_ms, 1000),
      close_ms: Math.min(ask.close_ms, 1500),
      shadow: ask.shadow,
      pin_button: ask.pin_button,
      animate_ms: (() => {
        if (ask.animate)
          return SLIDE_MS;
        else
          return 0;
      })(),
      pinned: ask.pinned
    };
    {
      let value2, unread, voice, server_icon;
      if ((value2 = ask.sliver, value2 != null) && (unread = value2[0], !0) && (voice = value2[1], !0) && (server_icon = value2[2], !0))
        fold1.sliver = { unread, voice, server_icon };
    }
    return fold1;
  }

  class Folding {
    host = new Host;
    channels_pinned = !1;
    $flag(key) {
      return this.host.boolean(key);
    }
    $millis(key) {
      return integer(clamp(this.host.integer(key), 0, 1500));
    }
    $pinned(key) {
      return this.host.get(key) ?? !1;
    }
    $apply() {
      let common = (this_, on, pin, sliver) => fold(Object.assign(new Ask, {
        on: this_.$flag(on),
        open_ms: this_.$millis("unroll_delay"),
        close_ms: this_.$millis("fold_delay"),
        shadow: this_.$flag("unrolled_shadow"),
        pin_button: this_.$flag("pin_button"),
        animate: this_.$flag("animations"),
        pinned: this_.$pinned(pin),
        sliver
      })), sidebar = common(this, "fold_channels", PIN_CHANNELS, [
        this.$flag("folded_unread"),
        this.$flag("folded_voice"),
        this.$flag("folded_server")
      ]), members = common(this, "fold_members", PIN_MEMBERS, void 0);
      this.channels_pinned = sidebar != null && this.$pinned(PIN_CHANNELS);
      let answer = call_send("ui.fold_panes", { sidebar, members });
      {
        let value3, answered, value4, refused;
        if ((value3 = answer, !failed(value3) && has(value3, "ok")) && (answered = value3.ok, !0) && (value4 = get(answered, "refused"), value4 != null) && (refused = value4, !0))
          log_info(`the theme keeps these panes from folding: ${refused}`);
      }
    }
    $pane_folded(payload) {
      let pinned = as_bool(payload?.pinned) ?? !1, key5;
      {
        let value6 = as_str(payload?.pane);
        if (value6 != null && value6 === "sidebar")
          this.channels_pinned = pinned, key5 = PIN_CHANNELS;
        else if (value6 != null && value6 === "members")
          key5 = PIN_MEMBERS;
        else
          return;
      }
      if (!equal(this.$pinned(key5), pinned))
        this.host.put(key5, pinned);
    }
    $toggle_channels() {
      if (!this.$flag("fold_channels"))
        return;
      let pinned = !this.channels_pinned;
      pin_pane("sidebar", pinned);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), this.$apply();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$apply();
    }
    $event(_ctx, event) {
      if ((() => {
        let value7 = event.kind;
        if (typeof value7 === "string" && (() => equal(value7, "pane_fold"))()) {
          let name = value7;
          return !0;
        } else
          return !1;
      })())
        this.$pane_folded(event.payload);
      return;
    }
    $input(_ctx, input) {
      let value8, action;
      if ((value8 = input, value8?.kind === "keybind") && (action = value8.action, !0) && equal(action, "pin_channels"))
        this.$toggle_channels();
    }
  }

  class Ask {
    on = !1;
    open_ms = 0;
    close_ms = 0;
    shadow = !1;
    pin_button = !1;
    animate = !1;
    pinned = !1;
    sliver = void 0;
  }
  var plugin = new Folding;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
