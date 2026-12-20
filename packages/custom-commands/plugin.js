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

  // packages/custom-commands/main.js
  var exports_main = {};
  __export(exports_main, {
    Tag: () => Tag,
    Tags: () => Tags,
    arguments_: () => arguments_,
    expand: () => expand,
    fill: () => fill
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/custom-commands/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.custom-commands",
    name: "Custom Commands",
    version: "1.0.1",
    description: "Your own tags: saved replies sent with /tag, with {{arguments=defaults}} filled from the command, private answers only you see, tags made and removed with commands or in settings, and an optional inline prefix that expands ;;name as you send. A port of Vencord's CustomCommands.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/custom-commands",
    source: "https://github.com/yapfast/plugins/tree/main/packages/custom-commands",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "command", "event:room_selected"] },
    permissions: { capabilities: ["messages.send", "messages.intercept", "storage", "servers.read"] },
    commands: [
      { name: "tag", description: "Send one of your tags", options: [{ name: "name", type: "string", required: !0, description: "The tag's name" }, { name: "args", type: "string", description: "Its arguments: name=value; other=value" }, { name: "private", type: "bool", description: "Show it only to you" }] },
      { name: "tag-add", description: "Make or replace a tag", options: [{ name: "name", type: "string", required: !0, description: "The tag's name" }, { name: "text", type: "string", required: !0, description: "What it sends; {{name=default}} is an argument, \\n a new line" }] },
      { name: "tag-delete", description: "Remove a tag you made with /tag-add", options: [{ name: "name", type: "string", required: !0, description: "The tag's name" }] },
      { name: "tags", description: "List your tags" }
    ],
    settings: [
      { key: "tags", type: "list", label: "Tags", max_rows: 256, fields: [{ key: "name", type: "string", label: "Name", max_length: 64, pattern: "[A-Za-z0-9_-]+", pattern_message: "Letters, digits, - and _." }, { key: "text", type: "string", label: "Sends", max_length: 4000 }, { key: "private", type: "bool", label: "Only to me" }], description: "Send one with /tag name. A tag's text can take arguments like {{who}} or {{mood=ok}}, filled with args:who=Ada." },
      { key: "inline", type: "string", label: "Inline prefix", description: "With a prefix such as ;; a message's ;;name is replaced by the tag as you send. Empty turns it off.", default: "", max_length: 8 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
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
  function remove(x, k) {
    if (Array.isArray(x)) {
      let i = typeof k === "number" ? k : x.findIndex((v) => equal(v, k));
      return i >= 0 ? x.splice(i, 1)[0] : void 0;
    }
    let v = get(x, k);
    return delete x[k], v;
  }
  function entry(x, key) {
    let put = (make) => {
      if (!has(x, key))
        insert(x, key, make());
      return x[key];
    };
    return {
      $or_insert: (v) => put(() => v),
      $or_default: () => put(() => []),
      $or_insert_with: put,
      $and_modify(fn) {
        if (has(x, key))
          fn(x[key]);
        return this;
      }
    };
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
  }

  // packages/custom-commands/main.js
  function arguments_(text) {
    try {
      return collect(split(text, ";").filter_map((pair) => {
        try {
          let value1 = requireValue(split_once(pair, "=")), name = value1[0], value = value1[1];
          return [name.trim().toLowerCase(), value.trim()];
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function fill(text, given) {
    let out = "", rest = text;
    {
      let value2, open;
      while ((value2 = find(rest, "{{"), value2 != null) && (open = value2, !0)) {
        out += rest.slice(0, open);
        let value3 = find(rest.slice(open, void 0), "}}");
        if (value3 == null) {
          out += rest.slice(open, void 0), rest = "";
          break;
        }
        let close = value3, inside = rest.slice(open + 2, open + close), value5 = (() => {
          let value4 = split_once(inside, "=");
          if (value4 != null) {
            let name = value4[0], default_ = value4[1];
            return [name.trim().toLowerCase(), default_.trim()];
          } else if (value4 == null)
            return [inside.trim().toLowerCase(), void 0];
        })(), name = value5[0], default_ = value5[1];
        {
          let value6 = find(iter(given), (arg7) => {
            let key = arg7[0];
            return equal(key, name);
          });
          if (value6 != null) {
            let value = value6[1];
            out += value;
          } else if (value6 == null) {
            let value8 = default_;
            if (value8 != null)
              out += value8;
            else if (value8 == null)
              return error(`this tag needs \`${name}\`: /tag args:${name}=…`);
          }
        }
        rest = rest.slice(open + close + 2, void 0);
      }
    }
    return out += rest, replace(out, "\\n", `
`);
  }
  function expand(body, prefix, tags) {
    if (is_empty(prefix) || !contains(body, prefix))
      return body;
    let out = "", rest = body;
    {
      let value10, at;
      while ((value10 = find(rest, prefix), value10 != null) && (at = value10, !0)) {
        out += rest.slice(0, at);
        let after = rest.slice(at + len(prefix), void 0), length = find(after, (c) => !(is_ascii_alphanumeric(c) || equal(c, "-") || equal(c, "_"))) ?? len(after), name = after.slice(0, length).toLowerCase();
        {
          let value11 = and_then(get(tags, name), (tag) => ok(fill(tag.text, [])));
          if (value11 != null)
            out += value11;
          else if (value11 == null)
            out += prefix, out += after.slice(0, length);
        }
        rest = after.slice(length, void 0);
      }
    }
    return out += rest, out;
  }

  class Tags {
    host = new Host;
    room = "";
    $open_room() {
      return clone(this.room);
    }
    $all() {
      let all = Object.create(null);
      for (let item12 of items(this.host.rows("tags"))) {
        let row = item12, name = field(row, "name").toLowerCase();
        if (!is_empty(name))
          insert(all, name, Object.assign(new Tag, {
            text: field(row, "text"),
            private: flag(row, "private", !1)
          }));
      }
      let made = this.host.get("made") ?? Object.create(null);
      for (let item13 of items(made)) {
        let name = item13[0], text = item13[1][0], private_ = item13[1][1];
        entry(all, name).$or_insert(Object.assign(new Tag, { text, private: private_ }));
      }
      return all;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $event(_ctx, event) {
      {
        let value14;
        if (value14 = event, value14?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $hook(_ctx, hook) {
      let value16 = filter(hook.subject.draft, (arg15) => equal(hook.hook, "message_pre_send"));
      if (value16 == null)
        return "unchanged";
      let draft = value16, body = expand(draft.body, this.host.string("inline"), this.$all());
      if (equal(body, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
    $command(_ctx, command) {
      try {
        let name = (command.options.name ?? "").trim().toLowerCase();
        {
          let value17 = as_str(command.name);
          if (value17 === "tag") {
            let value18 = remove(this.$all(), name);
            if (value18 == null)
              return { failed: { message: `No tag called \`${name}\`. /tags lists them.` } };
            let tag = value18, text19;
            {
              let value20 = fill(tag.text, arguments_(command.options.args ?? ""));
              if (!failed(value20))
                text19 = value20;
              else if (failed(value20))
                return { failed: { message: value20.failure } };
            }
            if (command.options.private ?? tag.private)
              return { notice: { text: text19 } };
            let room = otherwise(filter(clone(command.room), (room) => !is_empty(room)), () => this.$open_room());
            if (is_empty(room))
              return { failed: { message: "Open a conversation first." } };
            return post("messages.send", { room, body: text19 }), "none";
          } else if (value17 === "tag-add") {
            if (is_empty(name) || !chars(name).all((c) => is_ascii_alphanumeric(c) || equal(c, "-") || equal(c, "_")))
              return { failed: { message: "A tag's name is letters, digits, - and _." } };
            let text = requireValue(command.options.text), made = this.host.get("made") ?? Object.create(null);
            return insert(made, clone(name), [text, !1]), this.host.put("made", made), { notice: { text: `Saved the tag \`${name}\`.` } };
          } else if (value17 === "tag-delete") {
            let made = this.host.get("made") ?? Object.create(null);
            if (remove(made, name) == null)
              return {
                failed: {
                  message: `No tag \`${name}\` made with /tag-add; tags in settings are removed there.`
                }
              };
            return this.host.put("made", made), { notice: { text: `Removed the tag \`${name}\`.` } };
          } else {
            let all = this.$all();
            if (is_empty(all))
              return { notice: { text: "No tags yet: /tag-add makes one." } };
            return { notice: { text: `Your tags: ${collect(map(keys(all), (name21) => `\`${name21}\``)).join(", ")}` } };
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Tag {
    text = "";
    private = !1;
  }
  var plugin = new Tags;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
