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

  // packages/ingtoninator/main.js
  var exports_main = {};
  __export(exports_main, {
    Ington: () => Ington,
    apply: () => apply,
    ingtonise: () => ingtonise,
    legal: () => legal,
    protected_: () => protected_
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/ingtoninator/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.ingtoninator",
    name: "Ingtoninator",
    version: "1.0.1",
    description: "Adds -ington to a random word of each message you send, with a composer switch to turn it on and off. A port of Equicord's Ingtoninator.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/ingtoninator",
    source: "https://github.com/yapfast/plugins/tree/main/packages/ingtoninator",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "messages.intercept",
        "storage"
      ]
    },
    settings: [
      {
        key: "show_button",
        type: "bool",
        label: "Show Icon",
        description: "Show a button to toggle the Ingtoninator plugin",
        default: !0
      },
      {
        key: "is_enabled",
        type: "bool",
        label: "Is Enabled",
        description: "Enable or disable the Ingtoninator",
        default: !0
      },
      {
        key: "start_on",
        type: "bool",
        label: "Start Enabled",
        description: "Moved to Is Enabled.",
        default: !0,
        when: { show: [{ setting: "show_button", is: !0 }, { setting: "show_button", is: !1 }] }
      },
      {
        key: "suffix",
        type: "string",
        label: "Suffix",
        description: "The ending added to the word",
        default: "ington",
        max_length: 32
      },
      {
        key: "words",
        type: "integer",
        label: "Words",
        description: "How many words of each message get the suffix",
        default: 1,
        min: 1,
        max: 50
      },
      {
        key: "skip_code",
        type: "bool",
        label: "Skip Code",
        description: "Leave words in code blocks and inline code alone",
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
  var iter_once = (x) => new Sequence([x]), collect = (x) => [...x];
  var joinText = (x) => [...x].join("");
  function range(start, end) {
    if (end === void 0 || end - start > 1e6)
      return {
        start,
        end,
        [Symbol.iterator]: function* () {
          for (let i = start;i < (end ?? 1 / 0); i++)
            yield i;
        }
      };
    return Object.assign(iter(Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i)), {
      start,
      end
    });
  }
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
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_unstable = (x) => x.sort(cmp);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x));
  var is_lowercase = (x) => /^\p{Ll}$/u.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
  var is_char_boundary = (x, i) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]);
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
  var as_bytes = bytesArray;
  var bytes = (x) => iter(bytesArray(x));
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
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  // kit/settings.js
  function marker(old, new_) {
    return `kit.migrated.${old}.${new_}`;
  }
  function migrate(host, old_key, new_key, convert) {
    let mark = marker(old_key, new_key);
    {
      let value2 = read("storage.get", mark);
      if (value2?.variant === "Value" && value2.data === null)
        ;
      else if (value2?.variant === "Value")
        return "Nothing";
      else if (value2 === "Later")
        return "Later";
    }
    let old3;
    if (host.declares(old_key)) {
      let value4 = read("settings.get", old_key);
      if (value4?.variant === "Value" && (() => {
        let value = value4.data;
        return equal(value, host.default_of(old_key));
      })()) {
        let value = value4.data;
        old3 = null;
      } else if (value4?.variant === "Value")
        old3 = value4.data;
      else if (value4 === "Later")
        return "Later";
    } else {
      let value5 = read("storage.get", old_key);
      if (value5?.variant === "Value")
        old3 = value5.data;
      else if (value5 === "Later")
        return "Later";
    }
    let as_setting = host.declares(new_key) && !(() => {
      let value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget"))
        return !0;
      else
        return !1;
    })(), outcome7;
    {
      let value8 = [old3 == null, convert_value(old3, convert)];
      if (value8[0] === !0 || value8[0] === !1 && value8[1] == null)
        outcome7 = "Nothing";
      else if (value8[0] === !1 && value8[1] != null && (() => {
        let new_ = value8[1];
        return as_setting;
      })()) {
        let new_ = value8[1];
        {
          let value9 = read("settings.get", new_key);
          if (value9?.variant === "Value" && (() => {
            let now = value9.data;
            return now != null && !equal(now, host.default_of(new_key));
          })()) {
            let now = value9.data;
            outcome7 = "Kept";
          } else if (value9?.variant === "Value")
            host.set(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value9 === "Later")
            return "Later";
        }
      } else if (value8[0] === !1 && value8[1] != null) {
        let new_ = value8[1];
        {
          let value10 = read("storage.get", new_key);
          if (value10?.variant === "Value" && value10.data === null)
            host.put(new_key, new_), outcome7 = { variant: "Moved", data: new_ };
          else if (value10?.variant === "Value")
            outcome7 = "Kept";
          else if (value10 === "Later")
            return "Later";
        }
      }
    }
    return host.put(mark, !0), outcome7;
  }
  function convert_value(old, convert) {
    if (old == null)
      return;
    else
      return filter(convert(old), (new_) => new_ != null);
  }
  function read(method, key) {
    let value11 = call_send(method, { key });
    if (!failed(value11) && has(value11, "ok"))
      return { variant: "Value", data: value11.ok };
    else if (!failed(value11) && has(value11, "pending"))
      return "Later";
    else
      return { variant: "Value", data: null };
  }

  // kit/ui.js
  function tree(rows) {
    return { rows: collect(iter(rows)) };
  }
  function row(cells) {
    return { cells: collect(iter(cells)) };
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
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

  // packages/ingtoninator/main.js
  function protected_(text, code) {
    let out = [], bytes = as_bytes(text), at = 0;
    while (at < len(text)) {
      let rest = text.slice(at, void 0), end1;
      if (code && starts_with(rest, "```"))
        end1 = map_or(find(rest.slice(3, void 0), "```"), len(rest), (e) => e + 6);
      else if (code && starts_with(rest, "`"))
        end1 = map_or(find(rest.slice(1, void 0), "`"), len(rest), (e) => e + 2);
      else if (starts_with(rest, "http://") || starts_with(rest, "https://"))
        end1 = find(rest, is_whitespace) ?? len(rest);
      else if (starts_with(rest, "<"))
        end1 = map(find(rest, ">"), (e) => e + 1);
      else if ((starts_with(rest, "@") || starts_with(rest, "#")) && !is_some_and(chars(text.slice(0, at)).next_back(), is_alphanumeric))
        end1 = 1 + (find(rest.slice(1, void 0), (c) => !(is_alphanumeric(c) || (() => {
          let value2 = c;
          if (value2 === "_" || value2 === "-" || value2 === ".")
            return !0;
          else
            return !1;
        })())) ?? len(rest) - 1);
      else if (starts_with(rest, ":") && !is_some_and(chars(text.slice(0, at)).next_back(), is_alphanumeric)) {
        let word = find(rest.slice(1, void 0), (c) => !(is_alphanumeric(c) || equal(c, "_"))) ?? len(rest) - 1;
        end1 = word > 0 && starts_with(rest.slice(1 + word, void 0), ":") ? word + 2 : void 0;
      } else
        end1 = void 0;
      {
        let value3 = end1;
        if (value3 != null && (() => value3 > 0)()) {
          let length = value3;
          out = append(out, [at, at + length]), at += length;
        } else {
          at += 1;
          while (at < len(text) && !is_char_boundary(text, at))
            at += 1;
        }
      }
    }
    return out;
  }
  function legal(word) {
    if (eq_ignore_ascii_case(word, "i"))
      return !1;
    return !(() => {
      let value4 = map(last(chars(word)), (c) => c.toLowerCase());
      if (value4 != null && (value4 === "a" || value4 === "e" || value4 === "o" || value4 === "u" || value4 === "y"))
        return !0;
      else
        return !1;
    })();
  }
  function ingtonise(word, suffix) {
    let lower = word.toLowerCase(), suffix_lower = suffix.toLowerCase(), chars2 = collect(chars(suffix_lower)), overlap = 0;
    for (let item5 of items(range(1, Math.min(len(chars2), chars(lower).count()) + 1).rev())) {
      let k = item5, head = joinText(iter(chars2.slice(0, k)));
      if (ends_with(lower, head)) {
        overlap = k;
        break;
      }
    }
    if (equal(overlap, len(chars2)))
      return;
    let tail = joinText(chars(suffix).skip(overlap)), shout = chars(word).count() > 1 && chars(word).all((c) => !is_lowercase(c));
    return `${word}${(() => {
      if (shout)
        return tail.toUpperCase();
      else
        return tail;
    })()}`;
  }
  function apply(body, suffix, count, code, seed) {
    if (is_empty(suffix))
      return;
    let skip = protected_(body, code), words = [], start = void 0;
    for (let item6 of items(char_indices(body).chain(iter_once([len(body), " "])))) {
      let at = item6[0], c = item6[1], inside = iter(skip).any((arg7) => {
        let a = arg7[0], b = arg7[1];
        return at >= a && at < b;
      });
      if (is_alphabetic(c) && !inside)
        start ??= at;
      else {
        let from = take(start, (v) => start = void 0);
        if (from != null) {
          if (legal(body.slice(from, at)))
            words = append(words, [from, at]);
        }
      }
    }
    if (is_empty(words))
      return;
    let chosen = [], pool = words;
    for (let item9 of items(range(0, Math.min(count, len(pool)))))
      seed ^= seed << 13, seed ^= seed >> 7, seed ^= seed << 17, chosen = append(chosen, remove(pool, integer((seed >>> 0) % integer(len(pool)))));
    sort_unstable(chosen);
    let out = "", last = 0, changed = !1;
    for (let item10 of items(chosen)) {
      let from = item10[0], to = item10[1];
      out += body.slice(last, from);
      {
        let value11 = ingtonise(body.slice(from, to), suffix);
        if (value11 != null)
          out += value11, changed = !0;
        else if (value11 == null)
          out += body.slice(from, to);
      }
      last = to;
    }
    return out += body.slice(last, void 0), changed ? out : void 0;
  }

  class Ington {
    host = new Host;
    on = !1;
    $draw() {
      if (!this.host.boolean("show_button")) {
        clear_slot("composer");
        return;
      }
      let words12;
      if (this.on)
        words12 = "Ingtoninator Enabled";
      else
        words12 = "Ingtoninator Disabled";
      let button = icon_button("toggle", "star", words12);
      if (!this.on)
        button.selected = !0, button.tone = "danger";
      set_slot("composer", tree([row([button])]));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let value13 = migrate(this.host, "on", "is_enabled", to_owned);
        if (value13?.variant === "Moved" || value13 === "Kept")
          this.host.put(marker("start_on", "is_enabled"), !0);
        else if (value13 === "Nothing")
          migrate(this.host, "start_on", "is_enabled", to_owned);
      }
      this.on = this.host.boolean("is_enabled"), this.$draw();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.on = this.host.boolean("is_enabled"), this.$draw();
    }
    $hook(_ctx, hook) {
      let value15 = filter(hook.subject.draft, (arg14) => this.on && equal(hook.hook, "message_pre_send"));
      if (value15 == null)
        return "unchanged";
      let draft = value15, seed = now_ms() ^ bytes(draft.body).fold(14695981039346655000, (h16, b) => wrapping_mul(h16 ^ Number(b), 1099511628211)), count = integer(Math.max(this.host.integer("words"), 1)), suffix = this.host.string("suffix");
      {
        let value17 = apply(draft.body, suffix, count, this.host.boolean("skip_code"), seed | 1);
        if (value17 != null) {
          let body = value17;
          return { changed: { draft: Object.assign(clone(draft), { body }) } };
        } else if (value17 == null)
          return "unchanged";
      }
    }
    $input(_ctx, input) {
      let value18, id;
      if ((value18 = input, value18?.kind === "widget") && (id = value18.id, !0) && equal(id, "toggle"))
        this.on = !this.on, this.host.set("is_enabled", this.on), this.$draw();
    }
  }
  var plugin = new Ington;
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
    }
  });
})();
