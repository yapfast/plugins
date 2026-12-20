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

  // packages/vc-narrator/main.js
  var exports_main = {};
  __export(exports_main, {
    Call: () => Call,
    Narrator: () => Narrator,
    Person: () => Person,
    SAMPLES: () => SAMPLES,
    changes: () => changes,
    draw_page: () => draw_page,
    expand: () => expand,
    sayable: () => sayable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/vc-narrator/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.vc-narrator",
    name: "VC Narrator",
    version: "1.0.2",
    description: "Says out loud, in your system's voice, who joins and leaves your voice call and who mutes, deafens, starts streaming or turns their camera on, with every line's words yours to change. A port of Vencord's VcNarrator.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/vc-narrator",
    source: "https://github.com/yapfast/plugins/tree/main/packages/vc-narrator",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: ["event:voice_state", "command"]
    },
    permissions: {
      capabilities: ["voice.read", "audio.speak", "people.read"]
    },
    commands: [
      { name: "narrator-test", description: "Say a test line in the narrator's voice" }
    ],
    settings: [
      {
        key: "voice",
        type: "string",
        label: "Voice",
        description: "One of your system's voices by name (spd-say -L, say -v '?', or Windows' voices). Empty is the default.",
        default: "",
        max_length: 64,
        placeholder: "Default voice"
      },
      { key: "volume", type: "slider", label: "Volume", description: "Narrator Volume", default: 100, min: 0, max: 100 },
      {
        key: "rate",
        type: "slider",
        label: "Rate",
        description: "Narrator Speed, in percent of the voice's normal speed.",
        default: 100,
        min: 50,
        max: 200,
        step: 1
      },
      { key: "say_own_name", type: "bool", label: "Say Own Name", description: "Say own name", default: !1 },
      {
        key: "latin",
        type: "bool",
        label: "Latin Only",
        description: "Strip non latin characters from names before saying them",
        default: !1
      },
      { key: "join", type: "string", label: "Join Message", description: "Join Message", default: "{{USER}} joined", max_length: 200 },
      { key: "leave", type: "string", label: "Leave Message", description: "Leave Message", default: "{{USER}} left", max_length: 200 },
      { key: "move", type: "string", label: "Move Message", description: "Move Message: when you switch to another channel.", default: "{{USER}} moved to {{CHANNEL}}", max_length: 200 },
      { key: "mute", type: "string", label: "Mute Message", description: "Mute Message (only self for now)", default: "{{USER}} muted", max_length: 200 },
      { key: "unmute", type: "string", label: "Unmute Message", description: "Unmute Message (only self for now)", default: "{{USER}} unmuted", max_length: 200 },
      { key: "deafen", type: "string", label: "Deafen Message", description: "Deafen Message (only self for now)", default: "{{USER}} deafened", max_length: 200 },
      { key: "undeafen", type: "string", label: "Undeafen Message", description: "Undeafen Message (only self for now)", default: "{{USER}} undeafened", max_length: 200 },
      {
        key: "you_join",
        type: "string",
        label: "Your join message",
        description: "When you join a call.",
        default: "You joined {{CHANNEL}}",
        max_length: 200
      },
      {
        key: "stream",
        type: "string",
        label: "Stream message",
        default: "{{USER}} started streaming",
        max_length: 200
      },
      { key: "camera", type: "string", label: "Camera message", default: "", max_length: 200 },
      { key: "self", type: "bool", label: "Narrate what you do yourself", description: "Your own streams and cameras too. Your own mutes and deafens are always said, as in the original.", default: !1 },
      {
        key: "unknown",
        type: "string",
        label: "Name for someone Yapfast can't name",
        default: "Someone",
        max_length: 64
      },
      {
        key: "most",
        type: "integer",
        label: "Most lines at once",
        description: "When many people join together, say how many instead.",
        default: 3,
        min: 1,
        max: 20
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure");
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
  var keys = (x) => iter(Object.keys(x));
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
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

  // kit/text.js
  function fill(template, values) {
    let out = "", rest = template;
    {
      let value3, open;
      while ((value3 = find(rest, "{"), value3 != null) && (open = value3, !0)) {
        out += rest.slice(0, open);
        let after = rest.slice(open + 1, void 0);
        {
          let value4 = find(after, "}");
          if (value4 != null) {
            let close = value4;
            {
              let name = after.slice(0, close);
              {
                let value5 = find(iter(values), (arg6) => {
                  let key = arg6[0];
                  return equal(key, name);
                });
                if (value5 != null) {
                  let value = value5[1];
                  out += value;
                } else if (value5 == null)
                  out = append(out, "{"), out += name, out = append(out, "}");
              }
              rest = after.slice(close + 1, void 0);
            }
          } else if (value4 == null)
            out += rest.slice(open, void 0), rest = "";
        }
      }
    }
    return out += rest, out;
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
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/vc-narrator/main.js
  function changes(before, after) {
    let out = [];
    if (!equal(before.room, after.room)) {
      if (after.room != null)
        out = append(out, [
          (() => {
            if (before.room != null)
              return "move";
            else
              return "you_join";
          })(),
          ""
        ]);
      return out;
    }
    for (let item1 of items(after.people)) {
      let id = item1[0], person = item1[1];
      {
        let value2 = get(before.people, id);
        if (value2 == null)
          out = append(out, ["join", clone(id)]);
        else if (value2 != null) {
          let was = value2;
          if (person.own) {
            if (!equal(person.deafened, was.deafened))
              out = append(out, [
                (() => {
                  if (person.deafened)
                    return "deafen";
                  else
                    return "undeafen";
                })(),
                clone(id)
              ]);
            else if (!equal(person.muted, was.muted))
              out = append(out, [
                (() => {
                  if (person.muted)
                    return "mute";
                  else
                    return "unmute";
                })(),
                clone(id)
              ]);
          }
          if (person.streaming && !was.streaming)
            out = append(out, ["stream", clone(id)]);
          if (person.video && !was.video)
            out = append(out, ["camera", clone(id)]);
        }
      }
    }
    for (let item3 of items(keys(before.people))) {
      let id = item3;
      if (!contains_key(after.people, id))
        out = append(out, ["leave", clone(id)]);
    }
    return out;
  }
  function expand(template, user, channel) {
    let line = replace(replace(replace(replace(template, "{{USER}}", user), "{{CHANNEL}}", channel), "{{DISPLAY_NAME}}", user), "{{NICKNAME}}", user);
    return fill(line, [
      ["user", user],
      ["channel", channel]
    ]);
  }
  function sayable(name, latin) {
    if (!latin)
      return name;
    return joinText(filter(chars(name), (c) => is_ascii_alphanumeric(c) || equal(c, " "))).trim();
  }
  var SAMPLES = [
    ["join", "Join"],
    ["leave", "Leave"],
    ["move", "Move"],
    ["you_join", "You join"],
    ["mute", "Mute"],
    ["unmute", "Unmute"],
    ["deafen", "Deafen"],
    ["undeafen", "Undeafen"],
    ["stream", "Stream"],
    ["camera", "Camera"]
  ];
  function draw_page() {
    let buttons = map(iter(SAMPLES), (arg4) => {
      let key = arg4[0], label = arg4[1];
      return small(secondary(`sample.${key}`, label));
    }), form = (keys) => row([settings_form(keys)]), rows = [
      row([
        muted("You can customise the spoken messages below. You can disable specific messages by setting them to nothing. The special placeholders {{USER}}, {{DISPLAY_NAME}}, {{NICKNAME}} and {{CHANNEL}} will be replaced with the user's name (nothing if it's yourself), the user's display name, the user's nickname and the channel's name respectively.")
      ])
    ];
    rows = extended(rows, group("Play example sounds", [row([grid(5, buttons)])])), rows = extended(rows, group("Voice", [form(["voice", "volume", "rate"])])), rows = extended(rows, group("Messages", [
      form(["say_own_name", "latin", "join", "leave", "move", "mute", "unmute", "deafen", "undeafen"])
    ])), rows = extended(rows, group("Added in this port", [form(["you_join", "stream", "camera", "self", "unknown", "most"])])), set_slot("settings.page", tree(rows));
  }

  class Person {
    muted = !1;
    deafened = !1;
    streaming = !1;
    video = !1;
    own = !1;
  }

  class Call {
    room = void 0;
    name = "";
    people = Object.create(null);
    static read(value) {
      let people = Object.create(null);
      for (let item5 of items(iter(as_array(value?.people)))) {
        let person = item5, value6 = as_str(person?.id);
        if (value6 == null)
          continue;
        insert(people, value6, Object.assign(new Person, {
          muted: as_bool(person?.muted) ?? !1,
          deafened: as_bool(person?.deafened) ?? !1,
          streaming: as_bool(person?.streaming) ?? !1,
          video: as_bool(person?.video) ?? !1,
          own: as_bool(person?.own) ?? !1
        }));
      }
      return Object.assign(new Call, {
        room: map(as_str(value?.room), to_owned),
        name: as_str(value?.name) ?? "",
        people
      });
    }
  }

  class Narrator {
    host = new Host;
    call = new Call;
    names = Object.create(null);
    waiting = [];
    $speak(line) {
      let payload = { text: line }, voice = this.host.string("voice");
      if (!is_empty(voice.trim()))
        payload.voice = voice.trim();
      payload.rate = clamp(this.host.integer("rate"), 50, 200), payload.volume = clamp(this.host.integer("volume"), 0, 100), post("audio.speak", payload);
    }
    $say(setting, person) {
      let template = this.host.string(setting);
      if (is_empty(template.trim()))
        return;
      let own = is_empty(person) || is_some_and(get(this.call.people, person), (p) => p.own), nameless = (() => {
        let value7 = setting;
        if (value7 === "mute" || value7 === "unmute" || value7 === "deafen" || value7 === "undeafen")
          return !0;
        else
          return !1;
      })(), latin = this.host.boolean("latin"), name8;
      if (own)
        if (this.host.boolean("say_own_name") && !nameless) {
          let id = map(find(iter(this.call.people), (arg10) => arg10[1].own), (arg9) => {
            let id = arg9[0];
            return as_str(id);
          }) ?? person;
          name8 = map(get(this.names, id), (name) => sayable(name, latin)) ?? "";
        } else
          name8 = "";
      else
        name8 = otherwise(filter(map(get(this.names, person), (name) => sayable(name, latin)), (name) => !is_empty(name)), () => this.host.string("unknown"));
      let channel = sayable(this.call.name, latin), channel11;
      if (is_empty(channel))
        channel11 = "channel";
      else
        channel11 = channel;
      this.$speak(expand(template, name8, channel11));
    }
    $voice(payload) {
      for (let item12 of items(iter(as_array(payload?.people)))) {
        let person = item12;
        {
          let value13, id, name;
          if ((value13 = [as_str(person?.id), as_str(person?.name)], value13[0] != null && value13[1] != null) && (id = value13[0], !0) && (name = value13[1], !0) && !is_empty(name))
            insert(this.names, id, name);
        }
      }
      let after = Call.read(payload), lines = changes(this.call, after);
      this.call = after;
      let narrate_self = this.host.boolean("self");
      retain(lines, (arg14) => {
        let what = arg14[0], id = arg14[1];
        return is_empty(id) || narrate_self || (() => {
          let value15 = what;
          if (value15 === "mute" || value15 === "unmute" || value15 === "deafen" || value15 === "undeafen")
            return !0;
          else
            return !1;
        })() || !is_some_and(get(this.call.people, id), (p) => p.own);
      });
      let most = integer(clamp(this.host.integer("most"), 1, 20));
      if (len(lines) > most) {
        let joined = filter(iter(lines), (arg16) => {
          let what = arg16[0];
          return equal(what, "join");
        }).count(), left = filter(iter(lines), (arg17) => {
          let what = arg17[0];
          return equal(what, "leave");
        }).count(), line18;
        {
          let value19 = [joined, left];
          if (value19[0] === 0 && value19[1] === 0)
            line18 = `${len(lines)} changes in the call`;
          else if (value19[1] === 0)
            line18 = `${value19[0]} people joined`;
          else if (value19[0] === 0)
            line18 = `${value19[1]} people left`;
          else {
            let j = value19[0], l = value19[1];
            line18 = `${j} people joined and ${l} left`;
          }
        }
        this.$speak(line18);
        return;
      }
      for (let item20 of items(lines)) {
        let what = item20[0], id = item20[1], own = is_some_and(get(this.call.people, id), (p) => p.own);
        if (is_empty(id) || own || contains_key(this.names, id))
          this.$say(what, id);
        else
          this.waiting = append(this.waiting, [what, clone(id)]), this.$ask("people.get", { person: id }, `name:${id}`);
      }
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      let value22 = strip_prefix(tag, "name:");
      if (value22 == null)
        return;
      let id = value22;
      {
        let value23, value;
        if ((value23 = answer, has(value23, "ok")) && (value = value23.ok, !0)) {
          let name = as_str(value?.display_name) ?? as_str(value?.name) ?? "";
          if (!is_empty(name))
            insert(this.names, id, name);
        }
      }
      let value25 = iter(take(this.waiting, (next) => this.waiting = next)).partition((arg24) => {
        let who = arg24[1];
        return equal(who, id);
      }), ready = value25[0], rest = value25[1];
      this.waiting = rest;
      for (let item26 of items(ready)) {
        let what = item26[0], who = item26[1];
        this.$say(what, who);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item27 of items(answers.replies)) {
        let tag = item27[0], answer = item27[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "voice_state")) {
        let payload = clone(event.payload);
        this.$voice(payload);
      }
      return;
    }
    $command(_ctx, _command) {
      let line = expand(this.host.string("join"), "Ada", "General");
      return this.$speak(line), toast(`Said “${line}”`), "none";
    }
    $input(_ctx, input) {
      let value28 = input;
      if (value28?.kind !== "widget")
        return;
      let { slot, id } = value28;
      if (!equal(slot, "settings.page"))
        return;
      if (equal(id, "#opened"))
        draw_page();
      else {
        let value29, key, value30, key32;
        if ((value29 = strip_prefix(id, "sample."), value29 != null) && (key = value29, !0) && (value30 = find(iter(SAMPLES), (arg31) => {
          let k = arg31[0];
          return equal(k, key);
        }), value30 != null) && (key32 = value30[0], !0)) {
          let own = clone(and_then(find(iter(this.call.people), (arg35) => arg35[1].own), (arg33) => {
            let id34 = arg33[0];
            return get(this.names, id34);
          })), line = expand(this.host.string(key32), own ?? "you", "general");
          if (!is_empty(line.trim()))
            this.$speak(line);
        }
      }
    }
  }
  var plugin = new Narrator;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
