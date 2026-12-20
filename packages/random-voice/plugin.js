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

  // packages/random-voice/main.js
  var exports_main = {};
  __export(exports_main, {
    AFTER_MS: () => AFTER_MS,
    AFTER_TRIES: () => AFTER_TRIES,
    Channel: () => Channel,
    NO_LIMIT: () => NO_LIMIT,
    RandomVoice: () => RandomVoice,
    Rules: () => Rules,
    SLOT: () => SLOT,
    Who: () => Who,
    bare: () => bare,
    candidates: () => candidates,
    compares: () => compares,
    has_state_filters: () => has_state_filters,
    in_scope: () => in_scope,
    passes: () => passes,
    pool: () => pool,
    state_matches: () => state_matches
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/random-voice/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.random-voice",
    name: "Random Voice",
    version: "1.1.4",
    description: "Adds a button near mute that joins a random voice channel with people in it, and a keybind. A port of Equicord's RandomVoice.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/random-voice",
    source: "https://github.com/yapfast/plugins/tree/main/packages/random-voice",
    script: "plugin.js",
    activation: { on: ["startup", "event:voice_state"] },
    permissions: { capabilities: ["keybinds", "people.read", "relationships.read", "servers.read", "voice.read", "voice.control", "voice.camera", "voice.screen"] },
    keybinds: [{ action: "random", label: "Join a random voice channel" }],
    settings: [
      {
        key: "servers_mode",
        type: "select",
        label: "Servers searched",
        description: "Which servers the button looks in. Direct message calls are never picked.",
        default: "all",
        options: [{ value: "all", label: "All my servers" }, { value: "only", label: "Only the servers picked" }, { value: "except", label: "All but the servers picked" }]
      },
      { key: "servers", type: "server", label: "Servers", multiple: !0, when: { show: { setting: "servers_mode", not: "all" } } },
      {
        key: "user_amount_operation",
        type: "select",
        label: "People in the channel",
        description: "Compare the number of people already in a channel with the amount below.",
        default: "more",
        options: [{ value: "more", label: "More than" }, { value: "less", label: "Less than" }, { value: "equal", label: "Equal to" }]
      },
      { key: "user_amount", type: "slider", label: "Amount of users", default: 3, min: 0, max: 15, step: 1 },
      {
        key: "spaces_left_operation",
        type: "select",
        label: "Spaces left in the channel",
        description: "Compare the spots still free (the channel's limit less the people in it; a channel with no limit counts as 99) with the amount below.",
        default: "more",
        options: [{ value: "more", label: "More than" }, { value: "less", label: "Less than" }, { value: "equal", label: "Equal to" }]
      },
      { key: "spaces_left", type: "slider", label: "Amount of spaces", default: 3, min: 0, max: 15, step: 1 },
      {
        key: "vc_limit_operation",
        type: "select",
        label: "The channel's user limit",
        description: "Compare the channel's own limit (99 when it has none) with the amount below.",
        default: "more",
        options: [{ value: "more", label: "More than" }, { value: "less", label: "Less than" }, { value: "equal", label: "Equal to" }]
      },
      { key: "vc_limit", type: "slider", label: "Voice channel limit", default: 5, min: 1, max: 15, step: 1 },
      { key: "prioritize_friends", type: "bool", label: "Prioritize friends", description: "Prefer channels with your friends in them when possible.", default: !1 },
      { key: "avoid_stages", type: "bool", label: "Avoid stage channels", description: "Avoids joining a stage channel.", default: !1 },
      { key: "avoid_afk", type: "bool", label: "Avoid AFK channels", description: "Avoids joining a server's AFK voice channel.", default: !1 },
      { key: "video", type: "bool", label: "Camera on", description: "Search for users with their camera on.", default: !1 },
      { key: "stream", type: "bool", label: "Streaming", description: "Search for users who are streaming.", default: !1 },
      { key: "mute", type: "bool", label: "Muted", description: "Search for users who are muted.", default: !1 },
      { key: "deafen", type: "bool", label: "Deafened", description: "Search for users who are deafened.", default: !1 },
      { key: "include_states", type: "bool", label: "Include channels with those users", description: "Only channels with someone who has every state above switched on.", default: !1 },
      { key: "avoid_states", type: "bool", label: "Avoid channels with those users", description: "Skip channels with someone who has every state above switched on.", default: !1 },
      { key: "auto_navigate", type: "bool", label: "Open the voice channel", description: "Also shows the channel's own page when the call is joining.", default: !1 },
      { key: "self_mute", type: "bool", label: "Mute on join", description: "Mutes your microphone once the call is joined, as the Mute button does.", default: !1 },
      { key: "self_deafen", type: "bool", label: "Deafen on join", description: "Deafens you once the call is joined (which mutes as well).", default: !1 },
      { key: "auto_camera", type: "bool", label: "Turn on the camera", description: "Switches your camera on once the call is joined.", default: !1 },
      { key: "auto_stream", type: "bool", label: "Start sharing the screen", description: "Starts Go Live in the call you joined, with the source chosen last. This can show other people what is on your screen.", default: !1 },
      { key: "leave_empty", type: "bool", label: "Find another call when it empties", description: "When everyone else leaves the call you are in, offers to find a random one.", default: !1 },
      { key: "notify_join", type: "bool", label: "Say where it joined", description: "A short notice with the channel's name.", default: !1 }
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
  var as_deref = to_owned, len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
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
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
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
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0;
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var rsplit = (x, p) => split(x, p).rev();
  var call_send = call;
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var from = to_owned;
  var fract = (x) => x - Math.trunc(x);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  // kit/request.js
  function refusal(answer3) {
    let value4 = answer3;
    if (has(value4, "ok"))
      return;
    else if (has(value4, "error")) {
      let message = value4.error?.message ?? value4.denied?.reason;
      return clone(message);
    } else if (has(value4, "denied")) {
      let reason = value4.error?.message ?? value4.denied?.reason;
      return clone(reason);
    } else
      return `${format(value4, "?")}`;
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
  function toggle(id, text12, checked) {
    return { kind: "toggle", id, text: clip(text12, 64), checked };
  }
  function slider(id, text14, value, min, max) {
    return { kind: "slider", id, text: clip(text14, 64), value: number_text(value), min, max };
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }

  // kit/voice.js
  function set_camera(on) {
    return Request.new_("voice.set_camera", { on });
  }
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
  function join(room, video) {
    return Request.new_("voice.join", { room: room.trim(), video });
  }
  var set_muted = (muted) => call_send("voice.set", { muted }), set_deafened = (deafened) => call_send("voice.set", { deafened });

  // packages/random-voice/main.js
  var SLOT = "account.panel", AFTER_MS = 400, AFTER_TRIES = 30, NO_LIMIT = 99;
  function bare(id) {
    return discord_server_id(id);
  }
  function compares(op, people, amount) {
    let value1 = op;
    if (value1 === "equal")
      return equal(people, amount);
    else if (value1 === "less")
      return people < amount;
    else
      return people > amount;
  }
  function state_matches(who, rules) {
    return !(rules.mute && !who.muted || rules.deafen && !who.deafened || rules.video && !who.video || rules.stream && !who.streaming);
  }
  function has_state_filters(rules) {
    return rules.mute || rules.deafen || rules.video || rules.stream;
  }
  function passes(channel, rules) {
    let limit = channel.user_limit ?? NO_LIMIT;
    if (!compares(rules.spaces_op, saturating_sub(limit, len(channel.people)), rules.spaces) || !compares(rules.op, len(channel.people), rules.amount) || !compares(rules.limit_op, limit, rules.limit))
      return !1;
    if (rules.avoid_stages && channel.stage)
      return !1;
    if (!has_state_filters(rules))
      return !0;
    let any = iter(channel.people).any((who) => state_matches(who, rules));
    return !(rules.include && !any) && !(rules.avoid && any);
  }
  function in_scope(server, rules) {
    let value2 = as_str(rules.mode);
    if (value2 === "only")
      return iter(rules.servers).any((s) => equal(bare(s), server));
    else if (value2 === "except")
      return !iter(rules.servers).any((s) => equal(bare(s), server));
    else
      return !0;
  }
  function candidates(rooms, rules, current) {
    try {
      return collect(filter(filter(iter(rooms).filter_map((r) => {
        try {
          let room = requireValue(otherwise(as_str(r?.room), () => as_str(r?.id))), value3 = requireValue(discord_room_parts(room)), server = value3[0], channel = value3[1];
          if (equal(server, "@me") || (as_bool(r?.dm) ?? !1) || (as_bool(r?.group) ?? !1))
            return;
          let people = collect(iter(requireValue(as_array(r?.voice))).filter_map((p) => {
            try {
              return Object.assign(new Who, {
                id: requireValue(as_str(p?.id)),
                own: as_bool(p?.own) ?? !1,
                muted: as_bool(p?.muted) ?? !1,
                deafened: as_bool(p?.deafened) ?? !1,
                streaming: as_bool(p?.streaming) ?? !1,
                video: as_bool(p?.video) ?? !1
              });
            } catch (error) {
              return propagate(error);
            }
          }));
          if (is_empty(people) || iter(people).any((p) => p.own) || equal(current, room))
            return;
          return Object.assign(new Channel, {
            room,
            server,
            channel,
            people,
            user_limit: filter(map(as_u64(r?.user_limit), (n) => integer(n)), (n) => n > 0),
            stage: equal(as_str(r?.kind), "stage")
          });
        } catch (error) {
          return propagate(error);
        }
      }), (c) => in_scope(c.server, rules)), (c) => passes(c, rules)));
    } catch (error) {
      return propagate(error);
    }
  }
  function pool(found, rules, friends) {
    if (rules.friends_first) {
      let with_ = collect(filter(iter(found), (c) => iter(c.people).any((p) => iter(friends).any((f) => equal(f, discord_person_id(p.id))))));
      if (!is_empty(with_))
        return with_;
    }
    return collect(iter(found));
  }

  class Who {
    id = "";
    own = !1;
    muted = !1;
    deafened = !1;
    streaming = !1;
    video = !1;
  }

  class Channel {
    room = "";
    server = "";
    channel = "";
    people = [];
    user_limit = void 0;
    stage = !1;
  }

  class Rules {
    mode = "";
    servers = [];
    op = "";
    amount = 0;
    friends_first = !1;
    avoid_afk = !1;
    video = !1;
    stream = !1;
    mute = !1;
    deafen = !1;
    include = !1;
    avoid = !1;
    spaces_op = "";
    spaces = 0;
    limit_op = "";
    limit = 0;
    avoid_stages = !1;
  }

  class RandomVoice {
    host = new Host;
    friends = [];
    servers = [];
    afk = Object.create(null);
    waiting = void 0;
    after = void 0;
    others = 0;
    seed = 0;
    $rules() {
      let servers4;
      {
        let value5 = this.host.setting("servers");
        if (value5 != null && Array.isArray(value5))
          servers4 = collect(iter(value5).filter_map((v) => map(as_str(v), to_owned)));
        else
          servers4 = [];
      }
      return Object.assign(new Rules, {
        mode: this.host.string("servers_mode"),
        servers: servers4,
        op: this.host.string("user_amount_operation"),
        amount: integer(Math.max(this.host.number("user_amount"), 0)),
        friends_first: this.host.boolean("prioritize_friends"),
        avoid_afk: this.host.boolean("avoid_afk"),
        video: this.host.boolean("video"),
        stream: this.host.boolean("stream"),
        mute: this.host.boolean("mute"),
        deafen: this.host.boolean("deafen"),
        include: this.host.boolean("include_states"),
        avoid: this.host.boolean("avoid_states"),
        spaces_op: this.host.string("spaces_left_operation"),
        spaces: integer(Math.max(this.host.number("spaces_left"), 0)),
        limit_op: this.host.string("vc_limit_operation"),
        limit: integer(Math.max(this.host.number("vc_limit"), 0)),
        avoid_stages: this.host.boolean("avoid_stages")
      });
    }
    $random(below) {
      if (equal(this.seed, 0))
        this.seed = now_ms() | 1;
      return this.seed ^= this.seed << 13, this.seed ^= this.seed >> 7, this.seed ^= this.seed << 17, integer((this.seed >>> 0) % integer(Math.max(below, 1)));
    }
    $panel() {
      set_slot(SLOT, tree([
        row([
          at_end(icon_button("random", "shuffle", "Random Voice")),
          at_end(icon_button("filters", "settings", "Random Voice filters"))
        ])
      ]));
    }
    $join_random() {
      let rules = this.$rules(), current6;
      {
        let value7 = Request.new_("voice.state", {}).$call();
        if (has(value7, "ok") && (() => value7.ok != null)()) {
          let v = value7.ok;
          current6 = map(as_str(v?.room), to_owned);
        } else
          current6 = void 0;
      }
      let rooms8;
      {
        let value9 = Request.new_("rooms.list", { limit: 2000 }).$call();
        if (has(value9, "ok") && Array.isArray(value9.ok))
          rooms8 = value9.ok;
        else
          rooms8 = [];
      }
      let found = candidates(rooms8, rules, current6);
      if (rules.avoid_afk) {
        let missing = filter(map(iter(found), (c) => clone(c.server)), (s) => !contains_key(this.afk, s)).fold([], (arg10, s) => {
          let all = arg10;
          if (!contains(all, s))
            all = append(all, s);
          return all;
        });
        if (!is_empty(missing)) {
          for (let item11 of items(missing)) {
            let server = item11;
            {
              let answer = this.host.ask("servers.details", { server }, `afk:${server}`);
              if (answer != null)
                this.$afk_known(server, answer);
            }
          }
          if (iter(missing).any((s) => !contains_key(this.afk, s))) {
            this.waiting = [found, missing];
            return;
          }
        }
      }
      this.$pick(found, rules);
    }
    $afk_known(server, answer) {
      let afk13;
      {
        let value14 = answer;
        if (has(value14, "ok")) {
          let details = value14.ok;
          afk13 = map(as_str(details?.afk_channel), (c) => rsplit(c, ":").next() ?? c);
        } else
          afk13 = void 0;
      }
      insert(this.afk, server, afk13);
      {
        let value15, found, servers;
        if ((value15 = take(this.waiting, (v) => this.waiting = void 0), value15 != null) && (found = value15[0], !0) && (servers = value15[1], !0))
          if (iter(servers).all((s) => contains_key(this.afk, s))) {
            let rules = this.$rules();
            this.$pick(found, rules);
          } else
            this.waiting = [found, servers];
      }
    }
    $pick(found, rules) {
      let found16 = collect(filter(iter(found), (c) => !(rules.avoid_afk && equal(and_then(get(this.afk, c.server), as_deref), as_str(c.channel))))), friends = clone(this.friends), chosen17;
      {
        let pool18 = pool(found16, rules, friends);
        if (is_empty(pool18))
          chosen17 = void 0;
        else {
          let at = this.$random(len(pool18));
          chosen17 = clone(pool18[at]);
        }
      }
      let value19 = chosen17;
      if (value19 == null) {
        toast_icon("Failed to find a voice channel.", "close");
        return;
      }
      let channel = value19;
      {
        let answer = join(channel.room, !1).$ask(this.host, `join:${channel.room}`);
        if (answer != null)
          this.$joined(channel.room, answer);
      }
    }
    $joined(room, answer) {
      let value21 = refusal(answer);
      if (value21 != null)
        toast_icon(`Couldn't join: ${value21}`, "close");
      else if (value21 == null) {
        if (this.host.boolean("self_deafen"))
          set_deafened(!0);
        else if (this.host.boolean("self_mute"))
          set_muted(!0);
        if (this.host.boolean("notify_join"))
          toast_icon("Joining a random voice channel", "shuffle");
        if (this.host.boolean("auto_navigate"))
          Request.new_("discord.open_room", { room }).$post();
        if (this.host.boolean("auto_camera") || this.host.boolean("auto_stream"))
          this.after = [room, 0], timers_after(AFTER_MS, "after");
      }
    }
    $follow_up() {
      let value22 = clone(this.after);
      if (value22 == null)
        return;
      let room = value22[0], tries = value22[1];
      if (!(() => {
        let value23 = Request.new_("voice.state", {}).$call();
        if (has(value23, "ok") && (() => {
          let v = value23.ok;
          return equal(as_str(v?.room), as_str(room)) && equal(as_str(v?.phase), "connected");
        })()) {
          let v = value23.ok;
          return !0;
        } else
          return !1;
      })()) {
        if (tries < AFTER_TRIES)
          this.after = [room, tries + 1], timers_after(AFTER_MS, "after");
        else
          this.after = void 0;
        return;
      }
      this.after = void 0;
      {
        let value24, answer;
        if (this.host.boolean("auto_camera") && (value24 = set_camera(!0).$ask(this.host, "camera"), value24 != null) && (answer = value24, !0))
          this.$followed("camera", answer);
      }
      {
        let value25, answer;
        if (this.host.boolean("auto_stream") && (value25 = go_live(void 0, void 0).$ask(this.host, "golive"), value25 != null) && (answer = value25, !0))
          this.$followed("golive", answer);
      }
    }
    $followed(tag, answer) {
      let why = refusal(answer);
      if (why != null) {
        let what27;
        if (equal(tag, "camera"))
          what27 = "turn the camera on";
        else
          what27 = "go live";
        toast_icon(`Couldn't ${what27}: ${why}`, "close");
      }
    }
    $voice_state(payload) {
      let people = clone(as_array(payload?.people)) ?? [], others = filter(iter(people), (p) => !(as_bool(p?.own) ?? !1)).count(), in_call = is_some_and(as_str(payload?.room), (r) => !is_empty(r)), emptied = in_call && this.others > 0 && equal(others, 0);
      if (this.others = (() => {
        if (in_call)
          return others;
        else
          return 0;
      })(), emptied && this.host.boolean("leave_empty"))
        set_slot("toast", tree([
          row([
            list_row("", "Everyone left", "Find another voice channel?", !1, [
              small(primary("again", "Find one"))
            ])
          ])
        ]));
    }
    $dialog() {
      let rules = this.$rules(), rows = [row([title("Random Voice")])];
      rows = append(rows, row([caption("Servers")]));
      let modes = ["All servers", "Only these", "All but these"], mode28;
      {
        let value29 = as_str(rules.mode);
        if (value29 === "only")
          mode28 = modes[1];
        else if (value29 === "except")
          mode28 = modes[2];
        else
          mode28 = modes[0];
      }
      if (rows = append(rows, row([segmented("mode", modes, mode28)])), !equal(rules.mode, "all"))
        for (let item30 of items(this.servers)) {
          let id = item30[0], name = item30[1], on = iter(rules.servers).any((s) => equal(bare(s), id));
          rows = append(rows, row([toggle(`srv:${id}`, clip(name, 60), on)]));
        }
      rows = append(rows, row([caption("State filters")]));
      for (let item31 of items([
        ["mute", "Muted"],
        ["deafen", "Deafened"],
        ["video", "Camera"],
        ["stream", "Stream"]
      ])) {
        let key = item31[0], label = item31[1];
        rows = append(rows, row([toggle(`t:${key}`, label, this.host.boolean(key))]));
      }
      rows = append(rows, row([toggle("t:include_states", "Include filters", rules.include)])), rows = append(rows, row([toggle("t:avoid_states", "Avoid filters", rules.avoid)])), rows = append(rows, row([caption("User amount")])), rows = append(rows, row([
        slider("amount", `${rules.amount} user${(() => {
          if (equal(rules.amount, 1))
            return "";
          else
            return "s";
        })()}`, rules.amount, 0, 15)
      ]));
      let ops = ["More than", "Less than", "Equal to"], pick = (op) => {
        let value32 = op;
        if (value32 === "less")
          return ops[1];
        else if (value32 === "equal")
          return ops[2];
        else
          return ops[0];
      };
      rows = append(rows, row([segmented("op", ops, pick(rules.op))])), rows = append(rows, row([caption("Spaces left")])), rows = append(rows, row([
        slider("spaces", `${rules.spaces} space${(() => {
          if (equal(rules.spaces, 1))
            return "";
          else
            return "s";
        })()}`, rules.spaces, 0, 15)
      ])), rows = append(rows, row([segmented("spaces_op", ops, pick(rules.spaces_op))])), rows = append(rows, row([caption("Voice limit")])), rows = append(rows, row([slider("limit", `limit of ${rules.limit}`, rules.limit, 1, 15)])), rows = append(rows, row([segmented("limit_op", ops, pick(rules.limit_op))])), rows = append(rows, row([caption("Join settings")]));
      for (let item33 of items([
        ["auto_camera", "Auto camera"],
        ["auto_stream", "Auto stream"],
        ["self_mute", "Auto mute"],
        ["self_deafen", "Auto deafen"],
        ["leave_empty", "Leave when empty"],
        ["auto_navigate", "Auto navigate"],
        ["prioritize_friends", "Prioritize friends"],
        ["avoid_stages", "Avoid stage"],
        ["avoid_afk", "Avoid AFK"]
      ])) {
        let key = item33[0], label = item33[1];
        rows = append(rows, row([toggle(`t:${key}`, label, this.host.boolean(key))]));
      }
      set_slot("dialog", tree(rows));
    }
    $dialog_input(id, value) {
      {
        let key = strip_prefix(id, "t:");
        if (key != null)
          this.host.set(key, equal(value, "true"));
        else {
          let server = strip_prefix(id, "srv:");
          if (server != null) {
            let list = collect(map(iter(this.$rules().servers), (s) => `discord:${bare(s)}`)), full = `discord:${server}`;
            if (equal(value, "true")) {
              if (!contains(list, full))
                list = append(list, full);
            } else
              retain(list, (s) => !equal(s, full));
            this.host.set("servers", list);
          } else if (equal(id, "mode")) {
            let mode36;
            {
              let value37 = value;
              if (value37 === "Only these")
                mode36 = "only";
              else if (value37 === "All but these")
                mode36 = "except";
              else
                mode36 = "all";
            }
            this.host.set("servers_mode", mode36);
          } else {
            let value38, key;
            if ((value38 = (() => {
              let value39 = id;
              if (value39 === "op")
                return "user_amount_operation";
              else if (value39 === "spaces_op")
                return "spaces_left_operation";
              else if (value39 === "limit_op")
                return "vc_limit_operation";
              else
                return;
            })(), value38 != null) && (key = value38, !0)) {
              let op40;
              {
                let value41 = value;
                if (value41 === "Less than")
                  op40 = "less";
                else if (value41 === "Equal to")
                  op40 = "equal";
                else
                  op40 = "more";
              }
              this.host.set(key, op40);
            } else {
              let value42, key;
              if ((value42 = (() => {
                let value43 = id;
                if (value43 === "amount")
                  return "user_amount";
                else if (value43 === "spaces")
                  return "spaces_left";
                else if (value43 === "limit")
                  return "vc_limit";
                else
                  return;
              })(), value42 != null) && (key = value42, !0))
                this.host.set(key, Math.round(decimal(value) ?? 0));
            }
          }
        }
      }
      this.$dialog();
    }
    $reply(tag, answer) {
      try {
        {
          let server = strip_prefix(tag, "afk:");
          if (server != null)
            return this.$afk_known(server, answer);
        }
        {
          let room = strip_prefix(tag, "join:");
          if (room != null)
            return this.$joined(room, answer);
        }
        if (equal(tag, "camera") || equal(tag, "golive"))
          return this.$followed(tag, answer);
        {
          let value46 = [tag, answer];
          if (value46[0] === "friends" && has(value46[1], "ok") && Array.isArray(value46[1].ok)) {
            let list = value46[1].ok;
            this.friends = collect(map(iter(list).filter_map((f) => as_str(f?.id)), (id) => discord_person_id(id)));
          } else if (value46[0] === "servers" && has(value46[1], "ok") && Array.isArray(value46[1].ok)) {
            let list = value46[1].ok;
            this.servers = collect(iter(list).filter_map((s) => {
              try {
                return [bare(requireValue(as_str(s?.id))), requireValue(as_str(s?.name))];
              } catch (error) {
                return propagate(error);
              }
            })), sort_by_key(this.servers, (arg47) => arg47[1].toLowerCase());
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$panel();
      for (let item48 of items([
        ["people.friends", "friends"],
        ["servers.list", "servers"]
      ])) {
        let method = item48[0], tag = item48[1];
        {
          let answer = this.host.ask(method, {}, tag);
          if (answer != null)
            this.$reply(tag, answer);
        }
      }
      return;
    }
    $answered(ctx) {
      for (let item50 of items(this.host.absorb(ctx).replies)) {
        let tag = item50[0], answer = item50[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "voice_state")) {
        let payload = clone(event.payload);
        this.$voice_state(payload);
      }
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "after"))
        this.$follow_up();
      return;
    }
    $input(_ctx, input) {
      let value51 = input;
      if (value51?.kind === "keybind" && (() => {
        let action = value51.action;
        return equal(action, "random");
      })()) {
        let action = value51.action;
        this.$join_random();
      } else if (value51?.kind === "widget") {
        let { slot, id, value } = value51;
        {
          let value52 = [as_str(slot), as_str(id)];
          if (value52[0] === SLOT && value52[1] === "random")
            this.$join_random();
          else if (value52[0] === SLOT && value52[1] === "filters")
            this.$dialog();
          else if (value52[0] === "toast" && value52[1] === "again")
            clear_slot("toast"), this.$join_random();
          else if (value52[0] === "dialog")
            this.$dialog_input(id, value);
        }
      }
    }
  }
  var plugin = new RandomVoice;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
