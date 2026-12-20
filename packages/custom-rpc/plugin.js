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

  // packages/custom-rpc/main.js
  var exports_main = {};
  __export(exports_main, {
    PROFILE_KEYS: () => PROFILE_KEYS,
    Profile: () => Profile,
    Rpc: () => Rpc,
    activity: () => activity,
    local_midnight: () => local_midnight,
    preview: () => preview,
    profile_names: () => profile_names
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/custom-rpc/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.custom-rpc",
    name: "Custom RPC",
    version: "1.0.1",
    description: "Show any activity you like on your profile: playing, streaming, listening to, watching or competing in a name of your choosing, with two lines of detail, a timer, a party size, pictures and up to two link buttons. Turn it on and off with /rpc. A port of Vencord's CustomRPC.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/custom-rpc",
    source: "https://github.com/yapfast/plugins/tree/main/packages/custom-rpc",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup",
        "event:account_ready",
        "event:app_focus",
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "activity.set",
        "storage"
      ]
    },
    commands: [
      {
        name: "rpc",
        description: "Turn your custom activity on or off",
        options: [
          {
            name: "on",
            type: "bool",
            description: "On or off; left out, it switches"
          }
        ]
      }
    ],
    settings: [
      {
        key: "on",
        type: "bool",
        label: "Enable Presence",
        default: !0,
        description: "Whether to show the presence"
      },
      {
        key: "kind",
        type: "select",
        label: "Activity Type",
        default: "playing",
        options: [
          {
            value: "playing",
            label: "Playing"
          },
          {
            value: "streaming",
            label: "Streaming"
          },
          {
            value: "listening",
            label: "Listening"
          },
          {
            value: "watching",
            label: "Watching"
          },
          {
            value: "competing",
            label: "Competing"
          }
        ]
      },
      {
        key: "app_id",
        type: "string",
        label: "Application ID",
        description: "Your own Discord application's ID, for pictures uploaded to it. Empty uses Yapfast's.",
        default: "",
        max_length: 21,
        pattern: "[0-9]{15,21}",
        pattern_message: "An application ID: 15 to 21 digits."
      },
      {
        key: "name",
        type: "string",
        label: "Application Name",
        default: "Yapfast",
        max_length: 128
      },
      {
        key: "details",
        type: "string",
        label: "Detail (line 1)",
        default: "",
        max_length: 128
      },
      {
        key: "state",
        type: "string",
        label: "State (line 2)",
        default: "",
        max_length: 128
      },
      {
        key: "stream_url",
        type: "string",
        label: "Stream link",
        description: "Twitch or YouTube, only if activity type is Streaming.",
        default: "",
        max_length: 512,
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: {
          enable: {
            setting: "kind",
            is: "streaming"
          }
        }
      },
      {
        key: "party_size",
        type: "integer",
        label: "Party Size",
        default: 0,
        min: 0,
        max: 1000,
        when: {
          enable: {
            setting: "kind",
            is: "playing"
          }
        }
      },
      {
        key: "party_max",
        type: "integer",
        label: "Maximum Party Size",
        default: 0,
        min: 0,
        max: 1000,
        description: "0 for no party.",
        when: {
          enable: {
            setting: "kind",
            is: "playing"
          }
        }
      },
      {
        key: "party_id",
        type: "string",
        label: "Party ID",
        default: "",
        max_length: 128,
        when: {
          enable: {
            setting: "kind",
            is: "playing"
          }
        }
      },
      {
        key: "large_image",
        type: "string",
        label: "Large Image URL/Key",
        description: "An https:// address, or an asset name of your application.",
        default: "",
        max_length: 512
      },
      {
        key: "large_text",
        type: "string",
        label: "Large Image Text",
        default: "",
        max_length: 128
      },
      {
        key: "small_image",
        type: "string",
        label: "Small Image URL/Key",
        default: "",
        max_length: 512
      },
      {
        key: "small_text",
        type: "string",
        label: "Small Image Text",
        default: "",
        max_length: 128
      },
      {
        key: "button1",
        type: "string",
        label: "Button1 Text",
        default: "",
        max_length: 32
      },
      {
        key: "url1",
        type: "string",
        label: "Button1 URL",
        default: "",
        max_length: 512,
        pattern: "https?://.+",
        pattern_message: "A web address."
      },
      {
        key: "button2",
        type: "string",
        label: "Button2 Text",
        default: "",
        max_length: 32
      },
      {
        key: "url2",
        type: "string",
        label: "Button2 URL",
        default: "",
        max_length: 512,
        pattern: "https?://.+",
        pattern_message: "A web address."
      },
      {
        key: "timer",
        type: "select",
        label: "Timestamp Mode",
        description: "Current time shows your current time and does not reset after 24 hours.",
        default: "none",
        options: [
          {
            value: "none",
            label: "None"
          },
          {
            value: "since_start",
            label: "Since Yapfast started"
          },
          {
            value: "time",
            label: "Current time, no reset"
          },
          {
            value: "custom",
            label: "Custom"
          }
        ]
      },
      {
        key: "start",
        type: "integer",
        label: "Start Timestamp (in seconds)",
        default: 0,
        min: 0,
        max: 99999999999,
        when: {
          show: {
            setting: "timer",
            is: "custom"
          }
        }
      },
      {
        key: "end",
        type: "integer",
        label: "End Timestamp (in seconds)",
        default: 0,
        min: 0,
        max: 99999999999,
        when: {
          show: {
            setting: "timer",
            is: "custom"
          }
        },
        description: "0 for none."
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var equal = (a, b) => a === b || (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) && a?.length === b?.length && a?.every((v, i) => v === b[i]) || a == null && b == null || a != null && b != null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])), has = (x, key) => x != null && Object.hasOwn(x, key), object = (x) => x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x), to_owned = (x) => x, as_slice = to_owned;
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1));
  function bytesArray(text) {
    if (typeof text !== "string")
      return [...text];
    let out = [];
    for (let c of text) {
      let n = c.codePointAt(0);
      if (n <= 127)
        out.push(n);
      else if (n < 2048)
        out.push(192 | n >> 6, 128 | n & 63);
      else if (n < 65536)
        out.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
      else
        out.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
    }
    return out;
  }
  var bytes = (x) => iter(bytesArray(x));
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function heading(text4) {
    return cell("heading", text4);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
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
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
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

  // packages/custom-rpc/main.js
  var PROFILE_KEYS = [
    "kind",
    "app_id",
    "name",
    "details",
    "state",
    "stream_url",
    "party_size",
    "party_max",
    "party_id",
    "large_image",
    "large_text",
    "small_image",
    "small_text",
    "button1",
    "url1",
    "button2",
    "url2",
    "timer",
    "start",
    "end"
  ];
  function profile_names(profiles) {
    let names = [];
    for (let item1 of items(profiles)) {
      let profile = item1, base2;
      if (is_empty(profile.label.trim()))
        base2 = "Unnamed profile";
      else
        base2 = profile.label.trim();
      let name = clone(base2), n = 2;
      while (contains(names, name) || equal(name, "Add profile"))
        name = `${base2} (${n})`, n += 1;
      names = append(names, name);
    }
    return names = append(names, "Add profile"), names;
  }
  function local_midnight(now_ms, offset_minutes) {
    let day = 86400000, local = integer(now_ms) + offset_minutes * 60000;
    return integer(Math.max(integer(now_ms) - rem_euclid(local, day), 0));
  }
  function activity(get, started, midnight) {
    let name = get("name");
    if (is_empty(name.trim()))
      return;
    let out = Object.create(null);
    insert(out, "name", name.trim()), insert(out, "kind", get("kind"));
    let app3 = get("app_id").trim(), app_ok = !is_empty(app3) && len(app3) <= 20 && bytes(app3).all((b) => is_ascii_digit(b));
    for (let item4 of items([
      "details",
      "state",
      "large_image",
      "large_text",
      "small_image",
      "small_text"
    ])) {
      let key = item4, value5 = get(key).trim(), picture = ends_with(key, "_image");
      if (is_empty(value5) || picture && (!app_ok || starts_with(value5, "http://")))
        continue;
      insert(out, key, value5);
    }
    if (equal(get("kind"), "streaming")) {
      let url = get("stream_url");
      if (iter([
        "https://twitch.tv/",
        "https://www.twitch.tv/",
        "https://youtube.com/",
        "https://www.youtube.com/"
      ]).any((start) => starts_with(url, start)))
        insert(out, "url", url);
      else
        insert(out, "kind", "playing");
    }
    let party_size = parse(get("party_size")) ?? 0, party_max = parse(get("party_max")) ?? 0;
    if (party_max > 0) {
      let party = Object.create(null), id = get("party_id");
      if (!is_empty(id.trim()))
        insert(party, "id", id.trim());
      insert(party, "size", [Math.min(party_size, party_max), party_max]), insert(out, "party", party);
    }
    if (app_ok)
      insert(out, "application_id", app3);
    {
      let value6 = as_str(get("timer"));
      if (value6 === "since_start" && (() => started > 0)())
        insert(out, "start_ms", started);
      else if (value6 === "time" && (() => midnight > 0)())
        insert(out, "start_ms", midnight);
      else if (value6 === "custom") {
        let start = parse(get("start")) ?? 0, end = parse(get("end")) ?? 0;
        if (start > 0)
          insert(out, "start_ms", start * 1000);
        if (end > 0 && end >= start)
          insert(out, "end_ms", end * 1000);
      }
    }
    let buttons = collect(iter([
      ["button1", "url1"],
      ["button2", "url2"]
    ]).filter_map((arg7) => {
      let label = arg7[0], url = arg7[1], value8 = [get(label), get(url)], label9 = value8[0], url10 = value8[1];
      return !is_empty(label9.trim()) && starts_with(url10, "https://") ? (() => ({ label: label9.trim(), url: url10 }))() : void 0;
    }));
    if (!is_empty(buttons))
      insert(out, "buttons", buttons);
    return out;
  }
  function preview(activity11) {
    let text = (key) => as_str(activity11[key]) ?? "", verb12;
    {
      let value13 = as_str(text("kind"));
      if (value13 === "streaming")
        verb12 = "Streaming";
      else if (value13 === "listening")
        verb12 = "Listening to";
      else if (value13 === "watching")
        verb12 = "Watching";
      else if (value13 === "competing")
        verb12 = "Competing in";
      else
        verb12 = "Playing";
    }
    let lines = collect(filter(iter([text("details"), text("state")]), (line) => !is_empty(line)));
    {
      let value14, now, most;
      if ((value14 = map(as_array(activity11?.party?.size), as_slice), value14 != null && value14.length === 2) && (now = value14[0], !0) && (most = value14[1], !0))
        lines = append(lines, `(${now} of ${most})`);
    }
    let large = text("large_image"), picture15;
    if (starts_with(large, "https://"))
      picture15 = large;
    else
      picture15 = "";
    let cells = [
      muted(`${verb12} ${text("name")}`),
      list_row(picture15, text("name"), lines.join(`
`), !1, [])
    ], buttons = collect(map(iter(as_array(activity11?.buttons)).enumerate(), (arg16) => {
      let i = arg16[0], button = arg16[1];
      return enabled(secondary(`preview.button${i}`, as_str(button?.label) ?? ""), !1);
    }));
    if (!is_empty(buttons))
      cells = append(cells, grid(integer(len(buttons)), buttons));
    return card(cells);
  }

  class Rpc {
    host = new Host;
    started = 0;
    shown = void 0;
    offset_minutes = 0;
    profiles = [];
    selected = "";
    $apply() {
      if (equal(this.started, 0) && equal(this.host.string("timer"), "since_start"))
        return;
      let host = this.host, wanted17;
      if (host.boolean("on"))
        wanted17 = activity((key) => host.string(key), this.started, local_midnight(now_ms(), this.offset_minutes));
      else
        wanted17 = void 0;
      if (equal(wanted17, this.shown))
        return;
      {
        let value18 = wanted17;
        if (value18 != null) {
          let payload = value18;
          this.host.ask("activity.set", clone(payload), "set");
        } else if (value18 == null)
          this.host.ask("activity.clear", {}, "clear");
      }
      this.shown = wanted17;
    }
    $snapshot() {
      return dictionary(iter(PROFILE_KEYS).filter_map((key) => map(this.host.setting(key), (value) => [key, value])));
    }
    $save_profiles() {
      let value19 = [clone(this.profiles), clone(this.selected)], profiles = value19[0], selected = value19[1];
      this.host.put("profiles", profiles), this.host.put("selected", selected);
    }
    $load_profiles() {
      if (this.profiles = this.host.get("profiles") ?? [], this.selected = this.host.get("selected") ?? "", is_empty(this.profiles) && this.host.get("profiles_made") == null) {
        let name = this.host.string("name"), label20;
        if (is_empty(name.trim()))
          label20 = "Default";
        else
          label20 = name.trim();
        this.profiles = append(this.profiles, Object.assign(new Profile, { id: "default", label: label20, values: this.$snapshot() })), this.selected = "default", this.host.put("profiles_made", !0), this.$save_profiles();
      }
      if (!iter(this.profiles).any((p) => equal(p.id, this.selected)))
        this.selected = map(first(this.profiles), (p) => clone(p.id)) ?? "";
    }
    $keep_in_profile() {
      let values = this.$snapshot(), selected = clone(this.selected);
      {
        let value21, profile;
        if ((value21 = find(iter(this.profiles), (p) => equal(p.id, selected)), value21 != null) && (profile = value21, !0) && !equal(profile.values, values))
          profile.values = values, this.$save_profiles();
      }
    }
    $select(id) {
      this.$keep_in_profile();
      let value22 = clone(find(iter(this.profiles), (p) => equal(p.id, id)));
      if (value22 == null)
        return;
      let profile = value22;
      for (let item23 of items(PROFILE_KEYS)) {
        let key = item23, wanted = otherwise(clone(get(profile.values, key)), () => clone(this.host.default_of(key))) ?? null;
        if (wanted != null && !equal(this.host.setting(key), clone(wanted)))
          this.host.set(key, wanted);
      }
      this.selected = id, this.$save_profiles(), this.$apply(), this.$page();
    }
    $add_profile() {
      let id = `p${now_ms()}`, values = collect(iter(PROFILE_KEYS).filter_map((key) => map(this.host.default_of(key), (v) => [key, clone(v)])));
      this.$keep_in_profile(), this.profiles = append(this.profiles, Object.assign(new Profile, { id: clone(id), label: "New profile", values })), this.$select(id);
    }
    $profile_input(id, value) {
      let value24 = id;
      if (value24 === "profile.pick") {
        let names = profile_names(this.profiles);
        {
          let value25 = iter(names).position((name) => equal(name, value));
          if (value25 != null && (() => equal(value25, len(this.profiles)))()) {
            let at = value25;
            this.$add_profile();
          } else if (value25 != null) {
            let at = value25;
            {
              let id26 = clone(this.profiles[at].id);
              this.$select(id26);
            }
          } else if (value25 == null)
            ;
        }
      } else if (value24 === "profile.name") {
        let selected = clone(this.selected);
        {
          let value27, profile;
          if ((value27 = find(iter(this.profiles), (p) => equal(p.id, selected)), value27 != null) && (profile = value27, !0))
            profile.label = joinText(chars(value).take(64)), this.$save_profiles();
        }
      } else if (value24 === "profile.delete") {
        let value28 = find(iter(this.profiles), (p) => equal(p.id, this.selected));
        if (value28 == null)
          return;
        let profile = value28;
        dialog(tree([
          row([title("Delete profile")]),
          row([muted(`Delete "${profile.label}"?`)]),
          dialog_buttons(["profile.cancel", "Cancel"], ["profile.confirm", "Delete"], "danger")
        ]));
      } else if (value24 === "profile.confirm") {
        let selected = clone(this.selected);
        retain(this.profiles, (p) => !equal(p.id, selected)), clear_slot("dialog");
        {
          let value29 = map(first(this.profiles), (p) => clone(p.id));
          if (value29 != null) {
            let first = value29;
            this.selected = "", this.$select(first);
          } else if (value29 == null)
            this.selected = clear(this.selected), this.$save_profiles(), this.$page();
        }
      } else if (value24 === "profile.cancel")
        clear_slot("dialog");
    }
    $profile_rows() {
      let names = profile_names(this.profiles), at = iter(this.profiles).position((p) => equal(p.id, this.selected)), options = collect(map(iter(names), as_str)), shown = map_or(at, "", (at30) => options[at30]), rows = [
        row([
          setting("Profile", "Select a profile", dropdown("profile.pick", "", options, shown))
        ])
      ];
      {
        let at32 = at;
        if (at32 != null)
          rows = append(rows, row([
            setting("Profile name", "", input("profile.name", "Profile name", this.profiles[at32].label))
          ])), rows = append(rows, row([
            setting("Delete profile", "", small(secondary("profile.delete", "Delete")))
          ]));
      }
      return rows;
    }
    $page() {
      let rows = [];
      if (!this.host.boolean("on"))
        rows = append(rows, card([
          heading("Custom RPC disabled"),
          text(`The "Enable Presence" setting is disabled, so your presence won't show. If this was unintentional, enable it below.`)
        ]));
      for (let item33 of items([
        "Go to the [Discord Developer Portal](https://discord.com/developers/applications) to create an application and get the application ID.",
        "Upload images in the Rich Presence tab to get the image keys.",
        'If you want to use an image link, download your image and reupload the image to [Imgur](https://imgur.com) and get the image link by right-clicking the image and selecting "Copy image address".',
        "You can't see your own buttons on your profile, but everyone else can see it fine.",
        'Some weird unicode text ("fonts" \uD835\uDD91\uD835\uDD8E\uD835\uDD90\uD835\uDD8A \uD835\uDD99\uD835\uDD8D\uD835\uDD8E\uD835\uDD98) may cause the rich presence to not show up, try using normal letters instead.'
      ]))
        rows = append(rows, row([text(item33)]));
      let form = (keys) => row([settings_form(keys)]);
      rows = append(rows, form(["on"])), rows = extended(rows, group("Profile", this.$profile_rows()));
      let host = this.host;
      {
        let value34, shown;
        if ((value34 = activity((key) => host.string(key), Math.max(this.started, 1), 0), value34 != null) && (shown = value34, !0))
          rows = extended(rows, group("Preview", [preview(shown)]));
      }
      rows = extended(rows, group("Activity", [
        form([
          "kind",
          "app_id",
          "name",
          "details",
          "state",
          "stream_url",
          "party_size",
          "party_max",
          "party_id"
        ])
      ])), rows = extended(rows, group("Images", [form(["large_image", "large_text", "small_image", "small_text"])])), rows = extended(rows, group("Buttons", [form(["button1", "url1", "button2", "url2"])])), rows = extended(rows, group("Time", [form(["timer", "start", "end"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      {
        let value35, locale;
        if ((value35 = this.host.ask("app.locale", {}, "locale"), value35 != null && has(value35, "ok")) && (locale = value35.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.started = now_ms(), this.$load_profiles(), this.$apply(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item36 of items(answers.replies)) {
        let tag = item36[0], answer = item36[1];
        {
          let value37 = answer;
          if (has(value37, "ok") && (() => {
            let locale = value37.ok;
            return equal(tag, "locale");
          })()) {
            let locale = value37.ok;
            this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
          } else if (has(value37, "error") || has(value37, "denied")) {
            let message = value37.error?.message ?? value37.denied?.reason;
            toast(`Couldn't show your activity: ${message}`), this.shown = void 0;
          }
        }
      }
      if (touched)
        this.$keep_in_profile(), this.$apply(), this.$page();
    }
    $input(_ctx, input) {
      let value38 = input;
      if (value38?.kind !== "widget")
        return;
      let { slot, id, value } = value38;
      {
        let value39 = [as_str(slot), as_str(id)];
        if (value39[0] === "settings.page" && value39[1] === "#opened")
          this.$page();
        else if (value39[0] === "settings.page" || value39[0] === "dialog")
          this.$profile_input(id, value);
      }
    }
    $event(_ctx, event) {
      if (equal(this.started, 0))
        this.started = event.at, this.shown = void 0, this.$apply();
      return;
    }
    $command(_ctx, command) {
      if (command.options.on ?? this.shown == null) {
        this.shown = void 0;
        let host = this.host;
        {
          let value40 = activity((key) => host.string(key), this.started, local_midnight(now_ms(), this.offset_minutes));
          if (value40 != null) {
            let payload = value40;
            return this.host.ask("activity.set", clone(payload), "set"), this.shown = payload, { notice: { text: "Your custom activity is showing" } };
          } else if (value40 == null)
            return { failed: { message: "Give the activity a name in the plugin's settings first" } };
        }
      } else
        return this.host.ask("activity.clear", {}, "clear"), this.shown = null, { notice: { text: "Your custom activity is hidden until /rpc on" } };
    }
  }

  class Profile {
    id = "";
    label = "";
    values = Object.create(null);
  }
  var plugin = new Rpc;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
