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

  // packages/write-uppercase/main.js
  var exports_main = {};
  __export(exports_main, {
    Options: () => Options,
    SECTIONS: () => SECTIONS,
    WriteUppercase: () => WriteUppercase,
    capitalise: () => capitalise,
    code_ranges: () => code_ranges,
    in_ranges: () => in_ranges,
    starts: () => starts
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/write-uppercase/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.write-uppercase",
    name: "Write Uppercase",
    version: "1.0.1",
    description: "Capitalises the first letter of every sentence in what you send, with a list of words to leave alone, and code and links untouched. A port of Equicord's WriteUpperCase and BetterDiscord's WriteUppercase.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/write-uppercase",
    source: "https://github.com/yapfast/plugins/tree/main/packages/write-uppercase",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected"] },
    permissions: { capabilities: ["messages.intercept", "servers.read", "storage"] },
    settings: [
      { key: "blocked", type: "string", label: "Words to leave alone", description: "Separated by commas. A sentence that starts with one of them keeps its first letter as you typed it.", default: "http, https, ok", max_length: 500 },
      { key: "quick_toggle", type: "bool", label: "Add a quick toggle to the message input", description: "A button beside the composer turns it off or on in that conversation.", default: !1 },
      { key: "normal", type: "bool", label: "Normal messages", description: "Capitalise what you send from the message box.", default: !0 },
      { key: "edits", type: "bool", label: "Edited messages", default: !0, description: "Capitalise a message you edit too." },
      { key: "lines", type: "bool", label: "Also capitalise after a line break", default: !1 },
      { key: "skip_code", type: "bool", label: "Leave code alone", description: "Inline code and code blocks are sent as you wrote them.", default: !0 }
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_lowercase = (x) => /^\p{Ll}$/u.test(char(x));
  var len_utf8 = (x) => String(x).length;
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var repeat = (x, n) => x.repeat(n);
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

  // packages/write-uppercase/main.js
  var SECTIONS = [
    ["Where", ["quick_toggle", "normal", "edits"]],
    ["Text", ["blocked", "lines", "skip_code"]]
  ];
  function code_ranges(text) {
    let out = [], at = 0;
    {
      let value1, open;
      while ((value1 = find(text.slice(at, void 0), "`"), value1 != null) && (open = value1, !0)) {
        let start = at + open, ticks = chars(text.slice(start, void 0)).take_while((c) => equal(c, "`")).count(), fence = repeat("`", ticks), after = start + ticks;
        {
          let value2 = find(text.slice(after, void 0), fence);
          if (value2 != null) {
            let close = value2;
            {
              let end = after + close + ticks;
              out = append(out, [start, end]), at = end;
            }
          } else if (value2 == null) {
            out = append(out, [start, len(text)]);
            break;
          }
        }
      }
    }
    return out;
  }
  function in_ranges(ranges, at) {
    return iter(ranges).any((arg3) => {
      let start = arg3[0], end = arg3[1];
      return at >= start && at < end;
    });
  }
  function starts(text, lines) {
    let chars = collect(char_indices(text)), out = [0], i = 0;
    while (i < len(chars))
      if ((() => {
        let value4 = chars[i][1];
        if (value4 === "." || value4 === "!" || value4 === "?")
          return !0;
        else
          return !1;
      })()) {
        let j = i;
        while (j < len(chars) && (() => {
          let value5 = chars[j][1];
          if (value5 === "." || value5 === "!" || value5 === "?")
            return !0;
          else
            return !1;
        })())
          j += 1;
        while (j < len(chars) && (() => {
          let value6 = chars[j][1];
          if (value6 === "'" || value6 === '"' || value6 === ")" || value6 === "]")
            return !0;
          else
            return !1;
        })())
          j += 1;
        let space = j;
        while (j < len(chars) && is_whitespace(chars[j][1]))
          j += 1;
        if (j > space && j < len(chars))
          out = append(out, chars[j][0]);
        i = Math.max(j, i + 1);
      } else if (lines && equal(chars[i][1], `
`)) {
        let j = i + 1;
        while (j < len(chars) && is_whitespace(chars[j][1]))
          j += 1;
        if (j < len(chars))
          out = append(out, chars[j][0]);
        i = Math.max(j, i + 1);
      } else
        i += 1;
    return out;
  }
  function capitalise(text, options) {
    let ranges7;
    if (options.skip_code)
      ranges7 = code_ranges(text);
    else
      ranges7 = [];
    let out = "", last = 0;
    for (let item8 of items(starts(text, options.lines))) {
      let start = item8;
      if (start < last || in_ranges(ranges7, start))
        continue;
      let rest = text.slice(start, void 0), value9 = chars(rest).next();
      if (value9 == null)
        continue;
      let first = value9, lower = rest.toLowerCase();
      if (iter(options.blocked).any((word) => !is_empty(word) && starts_with(lower, as_str(word))))
        continue;
      if (!is_lowercase(first))
        continue;
      out += text.slice(last, start), out = extended(out, first.toUpperCase()), last = start + len_utf8(first);
    }
    return out += text.slice(last, void 0), out;
  }

  class WriteUppercase {
    host = new Host;
    room = "";
    off = [];
    $options() {
      return Object.assign(new Options, {
        blocked: collect(filter(map(split(this.host.string("blocked"), ","), (word) => word.trim().toLowerCase()), (word) => !is_empty(word))),
        lines: this.host.boolean("lines"),
        skip_code: this.host.boolean("skip_code")
      });
    }
    $draw() {
      if (!this.host.boolean("quick_toggle")) {
        clear_slot("composer");
        return;
      }
      let on = !contains(this.off, this.room), tip10;
      if (on)
        tip10 = "Write Uppercase is on here";
      else
        tip10 = "Write Uppercase is off here";
      let button = icon_button("toggle", "text-case", tip10);
      if (on)
        button.selected = !0;
      set_slot("composer", tree([row([button])]));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), this.host.read_all(), this.off = this.host.get("off") ?? [], this.$draw();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$draw();
    }
    $event(_ctx, event) {
      {
        let value11;
        if (value11 = event, value11?.kind === "room_selected")
          this.room = event.room ?? "", this.$draw();
      }
      return;
    }
    $input(_ctx, input) {
      let value12 = input;
      if (value12?.kind !== "widget")
        return;
      let { slot, id, subject } = value12;
      if (!equal(slot, "composer") || !equal(id, "toggle"))
        return;
      let room13;
      if (is_empty(subject))
        room13 = clone(this.room);
      else
        room13 = subject;
      if (!remove(this.off, room13))
        insert(this.off, room13);
      let off = clone(this.off);
      this.host.put("off", off), this.$draw();
    }
    $hook(_ctx, hook) {
      let wanted14;
      {
        let value15 = hook.hook;
        if (value15 === "message_pre_send")
          wanted14 = this.host.boolean("normal");
        else if (value15 === "message_pre_edit")
          wanted14 = this.host.boolean("edits");
        else
          wanted14 = !1;
      }
      let wanted16 = wanted14 && !(this.host.boolean("quick_toggle") && is_some_and(hook.subject.draft, (draft) => contains(this.off, draft.room))), value18 = filter(hook.subject.draft, (arg17) => wanted16);
      if (value18 == null)
        return "unchanged";
      let draft = value18, body = capitalise(draft.body, this.$options());
      if (equal(body, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
  }

  class Options {
    blocked = [];
    lines = !1;
    skip_code = !1;
  }
  var plugin = new WriteUppercase;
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
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
