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

  // packages/shortcut-screenshare-screen/main.js
  var exports_main = {};
  __export(exports_main, {
    Kind: () => Kind,
    Options: () => Options,
    SECTIONS: () => SECTIONS,
    Shortcut: () => Shortcut,
    Tone: () => Tone,
    call_state: () => call_state,
    options: () => options
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/shortcut-screenshare-screen/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.shortcut-screenshare-screen",
    name: "Shortcut Screenshare Screen",
    version: "1.0.1",
    description: "Start and stop a screenshare of a screen, a camera or the game you are playing from keyboard shortcuts, switch between them, and turn the share's sound on and off, while you are in a call. A port of ShortcutScreenshareScreen for BetterDiscord. Similar: Instant Screenshare.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/shortcut-screenshare-screen",
    source: "https://github.com/yapfast/plugins/tree/main/packages/shortcut-screenshare-screen",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:voice_state",
        "event:game_start",
        "event:game_stop"
      ]
    },
    permissions: {
      capabilities: [
        "keybinds",
        "activity.read",
        "voice.read",
        "voice.control",
        "voice.screen",
        "voice.camera"
      ]
    },
    settings: [
      {
        key: "screen_to_stream",
        type: "string",
        label: "Default display",
        description: "Part of the name of the display to share, any case. Empty shares the whole screen. On Wayland the system's own dialog opens each time a share starts and picks the screen.",
        default: "",
        max_length: 100
      },
      {
        key: "device_to_stream",
        type: "string",
        label: "Default device",
        description: "Part of the name of the camera or capture card to share, any case. Empty takes the first one.",
        default: "",
        max_length: 100
      },
      {
        key: "share_audio",
        type: "bool",
        label: "Share audio",
        description: "If on, the share's sound is shared: everything for a screen, the game's own for a game. Changing it while you share updates the share.",
        default: !0
      },
      {
        key: "behavior_if_streaming",
        type: "select",
        label: "Keybind behavior if already streaming",
        description: "What happens when a share key is pressed while you already share.",
        default: "stop_stream",
        options: [
          {
            value: "stop_stream",
            label: "Stop stream"
          },
          {
            value: "toggle_source",
            label: "Toggle source"
          }
        ]
      },
      {
        key: "show_toast",
        type: "bool",
        label: "Show toasts",
        description: "If on, a toast is shown when the stream is started, switched, updated or stopped.",
        default: !0
      }
    ],
    keybinds: [
      {
        action: "stream_screen",
        label: "Toggle stream screen"
      },
      {
        action: "stream_device",
        label: "Toggle stream device"
      },
      {
        action: "stream_game",
        label: "Toggle stream game"
      },
      {
        action: "stream_stop",
        label: "Stop stream"
      },
      {
        action: "toggle_switch_source",
        label: "Toggle switch source"
      },
      {
        action: "toggle_share_audio",
        label: "Toggle audio"
      }
    ],
    limits: {
      memory_pages: 48
    }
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
  var is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var as_object = (x) => object(x) ? x : void 0, as_object_mut = as_object;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var call_send = call;
  var from = to_owned;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  var ICONS = [
    "previous",
    "play",
    "shuffle",
    "repeat",
    "repeat-one",
    "pause",
    "next",
    "stop",
    "volume",
    "volume-off",
    "music",
    "star",
    "bell",
    "pin",
    "link",
    "download",
    "refresh",
    "search",
    "settings",
    "inbox",
    "users",
    "user",
    "message",
    "image",
    "clock",
    "eye",
    "eye-off",
    "shield",
    "file",
    "sticker",
    "gif",
    "trash",
    "copy",
    "pencil",
    "plus",
    "check",
    "close",
    "mic",
    "hash",
    "palette",
    "history",
    "ban",
    "at",
    "calendar",
    "globe",
    "smile",
    "forward",
    "bell-off",
    "pin-off",
    "folder",
    "headphones",
    "mic-off",
    "crown",
    "gamepad",
    "lock",
    "reply",
    "translate",
    "bold",
    "italic",
    "strikethrough",
    "code",
    "pencil-off",
    "text-case",
    "bot",
    "sparkles",
    "chevron-left",
    "chevron-right",
    "id",
    "external",
    "chain"
  ];
  function is_icon(name) {
    return contains(ICONS, name);
  }
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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

  // kit/voice.js
  function go_live(resolution, fps) {
    let payload = Object.create(null);
    {
      let resolution2 = resolution;
      if (resolution2 != null)
        insert(payload, "resolution", from(enumName(resolution2)));
    }
    {
      let fps4 = fps;
      if (fps4 != null)
        insert(payload, "fps", from(clamp(fps4, 1, 120)));
    }
    return Request.new_("voice.go_live", payload);
  }
  function go_live_with(resolution, fps, source, audio) {
    let request = go_live(resolution, fps);
    {
      let value5, source6, payload;
      if ((value5 = [source, as_object_mut(request.payload)], value5[0] != null && value5[1] != null) && (source6 = value5[0], !0) && (payload = value5[1], !0))
        insert(payload, "source", source6);
    }
    {
      let value7, audio8, payload;
      if ((value7 = [audio, as_object_mut(request.payload)], value7[0] != null && value7[1] != null) && (audio8 = value7[0], !0) && (payload = value7[1], !0))
        insert(payload, "audio", from(audio8));
    }
    return request;
  }
  function stop_live() {
    return Request.new_("voice.stop_live", {});
  }

  // packages/shortcut-screenshare-screen/main.js
  var SECTIONS = [
    ["Default sources", ["screen_to_stream", "device_to_stream"]],
    ["Stream options", ["share_audio"]],
    ["", ["behavior_if_streaming", "show_toast"]]
  ];
  function options(kind, screen, device, game, sound) {
    let named = (name) => map(filter(name.trim(), (name1) => !is_empty(name1)), to_owned);
    {
      let value2 = kind;
      if (value2 === "Screen")
        return Object.assign(new Options, {
          kind: "screen",
          name: named(screen),
          audio: (() => {
            if (sound)
              return "all";
            else
              return "off";
          })()
        });
      else if (value2 === "Device")
        return Object.assign(new Options, { kind: "camera", name: named(device), audio: void 0 });
      else if (value2 === "Game")
        return map(and_then(game, named), (name) => Object.assign(new Options, {
          kind: "window",
          name,
          audio: (() => {
            if (sound)
              return "window";
            else
              return "off";
          })()
        }));
    }
  }
  function call_state() {
    let call = answer(Request.new_("voice.state", {}).$call());
    {
      let value3 = call;
      if (value3 != null) {
        let call4 = value3;
        return [
          is_some_and(as_str(call4?.room), (room) => !is_empty(room)) && is_none_or(as_str(call4?.phase), (phase) => equal(phase, "connected")),
          as_bool(call4?.streaming) ?? !1
        ];
      } else if (value3 == null)
        return [!1, !1];
    }
  }

  class Options {
    kind = "";
    name = void 0;
    audio = void 0;
  }

  class Shortcut {
    host = new Host;
    current = void 0;
    games = [];
    applied_audio = !1;
    static default_() {
      return Object.assign(new Shortcut, {
        host: new Host,
        current: void 0,
        games: [],
        applied_audio: !0
      });
    }
    $page() {
      let rows = [
        row([muted("Bind the keys in Settings > Keybinds, under Shortcut Screenshare Screen.")]),
        row([button("open_keybinds", "Open keybinds")])
      ];
      rows = extended(rows, sections(SECTIONS)), set_slot("settings.page", tree(rows));
    }
    $say(words, tone) {
      if (this.host.boolean("show_toast"))
        toast_icon(words, Tone.prototype.$icon.call(tone));
    }
    $options_for(kind) {
      return options(kind, this.host.string("screen_to_stream"), this.host.string("device_to_stream"), map(last(this.games), as_str), this.host.boolean("share_audio"));
    }
    $go_live(kind, none) {
      let value5 = this.$options_for(kind);
      if (value5 == null)
        return this.$say(replace(none, "{}", Kind.prototype.$word.call(kind)), "Error"), !1;
      let options6 = value5, source = { kind: options6.kind, id: void 0, name: options6.name };
      {
        let value7 = go_live_with(void 0, void 0, source, options6.audio).$call();
        if (has(value7, "denied")) {
          let reason = value7.error?.message ?? value7.denied?.reason;
          return toast_icon(`Couldn't start the share: ${reason}`, Tone.prototype.$icon.call("Error")), !1;
        } else if (has(value7, "error"))
          return this.$say(replace(none, "{}", Kind.prototype.$word.call(kind)), "Error"), !1;
        else
          return this.current = kind, !0;
      }
    }
    $start(kind) {
      let value8 = call_state(), connected = value8[0], streaming = value8[1];
      if (!connected)
        return this.$say("No active call to start screenshare!", "Error");
      if (!streaming) {
        if (this.$go_live(kind, "No available sources to start stream with for type {}!"))
          this.$say("Screenshare started!", "Success");
      } else if (equal(this.host.string("behavior_if_streaming"), "toggle_source")) {
        let current = this.current ?? "Screen", new_9;
        if (equal(current, kind))
          new_9 = Kind.prototype.$switched.call(current);
        else
          new_9 = kind;
        if (this.$go_live(new_9, "No available sources to switch to for type {}!"))
          this.$say(`Screenshare source switched to ${Kind.prototype.$word.call(new_9)}!`, "Info");
      } else
        this.$stop();
    }
    $stop() {
      if (call_state()[1])
        stop_live().$done(), this.current = void 0, this.$say("Screenshare stopped!", "Info");
      else
        this.$say("No active screenshare to stop!", "Warning");
    }
    $update() {
      if (call_state()[1]) {
        let kind = this.current ?? "Screen";
        if (this.$go_live(kind, "No available sources to update stream with!"))
          this.$say("Screenshare updated!", "Info");
      } else
        this.$say("No active screenshare to update!", "Warning");
    }
    $switch_source() {
      if (call_state()[1]) {
        let new_ = Kind.prototype.$switched.call(this.current ?? "Screen");
        if (this.$go_live(new_, "No available sources to switch to for type {}!"))
          this.$say(`Screenshare source switched to ${Kind.prototype.$word.call(new_)}!`, "Info");
      } else
        this.$say("No active screenshare to switch source on!", "Warning");
    }
    $toggle_audio() {
      let on = !this.host.boolean("share_audio");
      this.host.set("share_audio", on), this.applied_audio = on, this.$update(), this.$say(`Stream Audio sharing ${(() => {
        if (on)
          return "enabled";
        else
          return "disabled";
      })()}!`, "Info");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.applied_audio = this.host.boolean("share_audio"), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), audio = this.host.boolean("share_audio");
      if (iter(answers.settings).any((key) => equal(key, "share_audio")) && !equal(audio, this.applied_audio))
        this.applied_audio = audio, this.$update();
    }
    $event(_ctx, event) {
      let payload = event.payload;
      {
        let value10 = as_str(to_string(event.kind));
        if (value10 === "voice_state") {
          if (!(as_bool(payload?.streaming) ?? !1))
            this.current = void 0;
        } else if (value10 === "game_start") {
          let name = as_str(payload?.name) ?? "";
          if (retain(this.games, (game) => !equal(game, name)), !is_empty(name))
            this.games = append(this.games, name);
        } else if (value10 === "game_stop") {
          let name = as_str(payload?.name) ?? "";
          retain(this.games, (game) => !equal(game, name));
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value11 = input;
      if (value11?.kind === "keybind") {
        let action = value11.action;
        {
          let value12 = as_str(action);
          if (value12 === "stream_screen")
            this.$start("Screen");
          else if (value12 === "stream_device")
            this.$start("Device");
          else if (value12 === "stream_game")
            this.$start("Game");
          else if (value12 === "stream_stop")
            this.$stop();
          else if (value12 === "toggle_switch_source")
            this.$switch_source();
          else if (value12 === "toggle_share_audio")
            this.$toggle_audio();
        }
      } else if (value11?.kind === "widget" && (() => {
        let { slot, id } = value11;
        return equal(slot, "settings.page") && equal(id, "open_keybinds");
      })()) {
        let { slot, id } = value11;
        Request.new_("ui.open_page", { page: "settings/keybinds" }).$call();
      }
    }
  }

  class Kind {
    $word() {
      let value13 = this;
      if (value13 === "Screen")
        return "screen";
      else if (value13 === "Device")
        return "device";
      else if (value13 === "Game")
        return "game";
    }
    $switched() {
      let value14 = this;
      if (value14 === "Screen")
        return "Game";
      else if (value14 === "Device" || value14 === "Game")
        return "Screen";
    }
  }

  class Tone {
    $icon() {
      let value15 = this;
      if (value15 === "Success")
        return "check";
      else if (value15 === "Info")
        return "eye";
      else if (value15 === "Warning")
        return "eye-off";
      else if (value15 === "Error")
        return "ban";
    }
  }
  var plugin = Shortcut.default_();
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
