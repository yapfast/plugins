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

  // packages/text-replace/main.js
  var exports_main = {};
  __export(exports_main, {
    Loose: () => Loose,
    Options: () => Options,
    Rule: () => Rule,
    TextReplace: () => TextReplace,
    apply: () => apply,
    export_: () => export_,
    pieces: () => pieces,
    token: () => token
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/text-replace/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.text-replace",
    name: "Text Replace",
    version: "1.0.1",
    description: "Find-and-replace rules on what you send: plain words or regular expressions, case and whole-word switches, rules that apply only when a message says something, and code and links left alone. A port of Vencord's TextReplace.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/text-replace",
    source: "https://github.com/yapfast/plugins/tree/main/packages/text-replace",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "command"] },
    permissions: { capabilities: ["messages.intercept", "files.save"] },
    commands: [
      { name: "replace-test", description: "Show what your rules would make of some text, without sending it", options: [{ name: "text", type: "string", required: !0 }] }
    ],
    settings: [
      { key: "rules", type: "list", label: "Rules", description: "Applied top to bottom; each rule sees what the one above it made. For example, find brb and replace it with be right back.", max_rows: 256, fields: [{ key: "name", type: "string", label: "Name", max_length: 64, placeholder: "Name" }, { key: "find", type: "string", label: "Find", max_length: 1024, placeholder: "Find" }, { key: "replace", type: "string", label: "Replace with", max_length: 2048, placeholder: "Replace" }, { key: "regex", type: "bool", label: "Regular expression" }, { key: "case", type: "bool", label: "Match case" }, { key: "word", type: "bool", label: "Whole words only" }, { key: "only_if", type: "string", label: "Only if the message includes", max_length: 256, placeholder: "Only if includes" }, { key: "on", type: "bool", label: "On", default: !0 }] },
      { key: "edits", type: "bool", label: "Apply to edits too", default: !0 },
      { key: "skip_code", type: "bool", label: "Leave code alone", description: "Inline code and code blocks are sent as you wrote them.", default: !0 },
      { key: "skip_links", type: "bool", label: "Leave links alone", default: !0 },
      { key: "skip_dms", type: "bool", label: "Don't replace in DMs", default: !1 }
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x));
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var escapePattern = (text) => text.replace(/[.*+?^$@{}()|[\]\\]/g, "\\$&");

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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }

  // kit/text.js
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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

  // packages/text-replace/main.js
  function token(text, loose) {
    try {
      let bytes = as_bytes(text);
      {
        let value1 = requireValue(first(bytes));
        if (value1 === 60) {
          let end = requireValue(find(text, ">")), inner = text.slice(1, end);
          return (starts_with(inner, "@") || starts_with(inner, "#") || starts_with(inner, ":") || starts_with(inner, "a:") || starts_with(inner, "t:")) && !contains(inner, is_whitespace) ? end + 1 : void 0;
        } else if (value1 === 64 && (() => !loose.at)()) {
          let end = find(text, is_whitespace) ?? len(text);
          return end > 1 ? end : void 0;
        } else if (value1 === 58 && (() => !loose.colon)()) {
          let end = 1 + requireValue(find(text.slice(1, void 0), ":")), name = text.slice(1, end);
          return len(name) >= 2 && chars(name).all((c) => is_alphanumeric(c) || equal(c, "_")) && chars(name).any(is_alphabetic) ? end + 1 : void 0;
        } else
          return;
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function pieces(text, options, loose) {
    let out = [], rest = text;
    while (!is_empty(rest)) {
      let fence = options.skip_code ? (() => find(rest, "```"))() : void 0, tick = options.skip_code ? (() => find(rest, "`"))() : void 0, link = options.skip_links ? (() => iter(["https://", "http://"]).filter_map((scheme) => find(rest, scheme)).min())() : void 0, tag = char_indices(rest).find_map((arg2) => {
        let at = arg2[0], c = arg2[1];
        return (() => {
          let value3 = c;
          if (value3 === "<" || value3 === "@" || value3 === ":")
            return !0;
          else
            return !1;
        })() ? (() => map(token(rest.slice(at, void 0), loose), (len) => [at, len]))() : void 0;
      }), value5 = iter([
        fence,
        tick,
        link,
        map(tag, (arg4) => arg4[0])
      ]).flatten().min();
      if (value5 == null) {
        out = append(out, [!0, rest]);
        break;
      }
      let at = value5;
      if (at > 0)
        out = append(out, [!0, rest.slice(0, at)]);
      let from = rest.slice(at, void 0), length6;
      if (!equal(at, fence) && !equal(at, tick) && !equal(at, link) && is_some_and(tag, (arg7) => {
        let t = arg7[0];
        return equal(t, at);
      }))
        length6 = map_or(tag, 1, (arg8) => arg8[1]);
      else if (equal(at, fence))
        length6 = map_or(find(from.slice(3, void 0), "```"), len(from), (end) => end + 6);
      else if (equal(at, tick))
        length6 = map_or(find(from.slice(1, void 0), "`"), len(from), (end) => end + 2);
      else
        length6 = find(from, is_whitespace) ?? len(from);
      out = append(out, [!1, from.slice(0, length6)]), rest = from.slice(length6, void 0);
    }
    return out;
  }
  function apply(text, rules, options) {
    let current = text;
    for (let item9 of items(filter(iter(rules), (rule) => rule.on))) {
      let rule = item9;
      if (!rule.$applies_to(current))
        continue;
      let value10 = rule.$pattern();
      if (value10 == null)
        continue;
      let pattern = value10, next = "", loose = Object.assign(new Loose, {
        at: contains(rule.find, "@"),
        colon: contains(rule.find, ":")
      });
      for (let item11 of items(pieces(current, options, loose))) {
        let open = item11[0], piece = item11[1];
        if (open)
          next += pattern.$replace_all(piece, as_str(rule.replace));
        else
          next += piece;
      }
      current = next;
    }
    return current;
  }
  function export_(rules) {
    let one = (rule) => ({
      name: rule.name,
      find: rule.find,
      replace: rule.replace,
      onlyIfIncludes: rule.only_if,
      matchCase: rule.case,
      wholeWords: rule.word,
      enabled: rule.on
    }), plain = collect(map(filter(iter(rules), (rule) => !rule.regex), one)), regex = collect(map(filter(iter(rules), (rule) => rule.regex), one));
    return json_to_string_pretty({ stringRules: plain, regexRules: regex }) ?? "";
  }

  class TextReplace {
    host = new Host;
    test = "";
    $rules() {
      return collect(map(iter(this.host.rows("rules")), (row) => Object.assign(new Rule, {
        name: field(row, "name"),
        find: field(row, "find"),
        replace: field(row, "replace"),
        regex: flag(row, "regex", !1),
        case: flag(row, "case", !1),
        word: flag(row, "word", !1),
        only_if: field(row, "only_if"),
        on: flag(row, "on", !0)
      })));
    }
    $options() {
      return Object.assign(new Options, {
        skip_code: this.host.boolean("skip_code"),
        skip_links: this.host.boolean("skip_links")
      });
    }
    $page() {
      let rows = [row([settings_form([])])], result12;
      if (is_empty(this.test))
        result12 = "";
      else
        result12 = apply(this.test, this.$rules(), this.$options());
      let test = [row([input("test", "Type a message to test rules on", this.test)])];
      if (!is_empty(result12))
        test = append(test, row([muted("Result")])), test = append(test, row([text(result12)]));
      rows = extended(rows, group("Test rules", test)), rows = append(rows, row([
        setting("Export JSON", "Export your rules as a JSON file, in Equicord's TextReplace format.", small(secondary("export", "Export JSON")))
      ])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$page();
      for (let item13 of items(answers.replies)) {
        let tag = item13[0], answer = item13[1];
        if (equal(tag, "save")) {
          let value14 = answer;
          if (has(value14, "ok") && (() => {
            let saved = value14.ok;
            return equal(saved?.saved, !0);
          })()) {
            let saved = value14.ok;
            toast("Exported your rules");
          } else if (has(value14, "ok"))
            ;
          else
            toast("Couldn't save the file");
        }
      }
    }
    $input(_ctx, input) {
      let value15 = input;
      if (value15?.kind !== "widget")
        return;
      let { slot, id, value } = value15;
      if (!equal(slot, "settings.page"))
        return;
      {
        let value16 = as_str(id);
        if (value16 === "#opened")
          this.$page();
        else if (value16 === "test")
          this.test = value, this.$page();
        else if (value16 === "export") {
          let text = export_(this.$rules());
          {
            let value17, saved;
            if ((value17 = this.host.ask("files.save", { name: "textreplace-rules.json", text }, "save"), value17 != null && has(value17, "ok")) && (saved = value17.ok, !0) && equal(saved?.saved, !0))
              toast("Exported your rules");
          }
        }
      }
    }
    $hook(_ctx, hook) {
      let wanted18;
      {
        let value19 = hook.hook;
        if (value19 === "message_pre_send")
          wanted18 = !0;
        else if (value19 === "message_pre_edit")
          wanted18 = this.host.boolean("edits");
        else
          wanted18 = !1;
      }
      let value21 = filter(hook.subject.draft, (arg20) => wanted18);
      if (value21 == null)
        return "unchanged";
      let draft = value21;
      if (this.host.boolean("skip_dms") && is_dm(draft.room))
        return "unchanged";
      let replaced = apply(draft.body, this.$rules(), this.$options());
      if (equal(replaced, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body: replaced }) } };
    }
    $command(_ctx, command) {
      try {
        let text = requireValue(command.options.text), replaced = apply(text, this.$rules(), this.$options());
        return {
          notice: {
            text: (() => {
              if (equal(replaced, text))
                return `No rule changes that: ${text}`;
              else
                return `Would send: ${replaced}`;
            })()
          }
        };
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Rule {
    name = "";
    find = "";
    replace = "";
    regex = !1;
    case = !1;
    word = !1;
    only_if = "";
    on = !1;
    $pattern() {
      if (is_empty(this.find))
        return;
      let source22;
      if (this.regex)
        source22 = clone(this.find);
      else
        source22 = escapePattern(this.find);
      if (this.word)
        source22 = `\\b(?:${source22})\\b`;
      return ok(new Pattern(source22).$case_insensitive(!this.case).$build());
    }
    $applies_to(whole) {
      if (is_empty(this.only_if))
        return !0;
      if (this.case)
        return contains(whole, this.only_if);
      else
        return contains(whole.toLowerCase(), this.only_if.toLowerCase());
    }
  }

  class Options {
    skip_code = !1;
    skip_links = !1;
  }

  class Loose {
    at = !1;
    colon = !1;
  }
  var plugin = new TextReplace;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
