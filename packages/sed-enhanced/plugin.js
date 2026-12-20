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

  // packages/sed-enhanced/main.js
  var exports_main = {};
  __export(exports_main, {
    KEPT: () => KEPT,
    Own: () => Own,
    Sed: () => Sed,
    SedEnhanced: () => SedEnhanced,
    apply: () => apply,
    parse: () => parse,
    replacement: () => replacement,
    unescape_plain: () => unescape_plain
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/sed-enhanced/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.sed-enhanced",
    name: "Sed Enhanced",
    version: "1.0.1",
    description: "Send s/find/replace/ to edit your last message, or the one you are replying to: with a choice of separators (/ | $ # @ !), the flags g i m s, and r to switch between plain text and regular expressions. A replacement that leaves nothing deletes the message. /sed does the same from a command. Heads up: editing as you type a message goes through the permission that lets a plugin act without a click. A port of Equicord's SedEnhanced.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/sed-enhanced",
    source: "https://github.com/yapfast/plugins/tree/main/packages/sed-enhanced",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    on_failure: "block",
    activation: { on: ["startup", "command", "event:room_selected", "event:message_create", "event:message_update", "event:message_delete"] },
    permissions: { capabilities: ["messages.intercept", "messages.read", "messages.send", "messages.send.background", "servers.read"] },
    commands: [
      {
        name: "sed",
        description: "Edit your last message with s/find/replace/flags",
        options: [{ name: "expression", type: "string", required: !0, description: "s/find/replace/g" }]
      }
    ],
    settings: [
      { key: "regex_by_default", type: "bool", label: "Regular expressions by default", description: "Turns the r flag round: with this on, r means plain text and leaving it out means a regular expression.", default: !1 }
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
  var ok_or = (x, why) => x ?? error(why), ok_or_else = (x, fn) => x ?? error(fn()), map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x;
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
  var get_mut = get;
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var checked_sub = (a, b) => a < b ? void 0 : a - b;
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
  }
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var replacen = (x, p, v, n) => [...splitn(x, n + 1, p)].join(v);
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var last_mut = last;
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

  // packages/sed-enhanced/main.js
  var KEPT = 30;
  function parse(text) {
    try {
      let text1 = text.trim(), chars2 = chars(text1);
      if (!equal(requireValue(chars2.next()), "s"))
        return;
      let sep = requireValue(filter(chars2.next(), (c) => contains("/|$#@!", c))), rest = collect(chars2), parts = [""], i = 0;
      while (i < len(rest)) {
        let c = rest[i];
        if (equal(c, "\\") && i + 1 < len(rest)) {
          let last = requireValue(last_mut(parts));
          last = append(last, c), parts[parts.length - 1] = last + rest[i + 1], i += 2;
          continue;
        }
        if (equal(c, sep) && len(parts) < 3) {
          if (parts = append(parts, ""), equal(len(parts), 3)) {
            let flags = joinText(iter(rest.slice(i + 1, void 0)));
            if (chars(flags).all((f) => contains("rgmisudyv", f)))
              return Object.assign(new Sed, {
                find: clone(parts[0]),
                replace: clone(parts[1]),
                flags
              });
            return;
          }
        } else
          parts[parts.length - 1] += c;
        i += 1;
      }
      if (equal(len(parts), 2))
        return Object.assign(new Sed, { find: clone(parts[0]), replace: clone(parts[1]), flags: "" });
      return;
    } catch (error) {
      return propagate(error);
    }
  }
  function unescape_plain(text) {
    let out = "", chars2 = chars(text);
    {
      let value2, c;
      while ((value2 = chars2.next(), value2 != null) && (c = value2, !0))
        if (equal(c, "\\") && is_some_and(chars2.peek(), (n) => contains("*?+/", n)))
          out = append(out, chars2.next());
        else
          out = append(out, c);
    }
    return out;
  }
  function replacement(text) {
    let out = "", chars2 = collect(chars(text)), i = 0;
    while (i < len(chars2)) {
      if (equal(chars2[i], "$") && i + 1 < len(chars2)) {
        let value3 = chars2[i + 1];
        if (value3 === "&") {
          out += "${0}", i += 2;
          continue;
        } else if (value3 === "$") {
          out += "$$", i += 2;
          continue;
        } else if ((() => is_ascii_digit(value3))()) {
          let d = value3;
          {
            let n = "", j = i + 1;
            while (j < len(chars2) && is_ascii_digit(chars2[j]) && len(n) < 2)
              n = append(n, chars2[j]), j += 1;
            out += "${{n}}", i = j;
            continue;
          }
        }
      }
      out = append(out, chars2[i]), i += 1;
    }
    return out;
  }
  function apply(sed, body, regex_by_default) {
    try {
      let regex = !equal(contains(sed.flags, "r"), regex_by_default), all = contains(sed.flags, "g");
      if (!regex) {
        let value4 = [unescape_plain(sed.find), unescape_plain(sed.replace)], find = value4[0], replace2 = value4[1];
        if (is_empty(find))
          return body;
        return (() => {
          if (all)
            return replace(body, find, replace2);
          else
            return replacen(body, find, replace2, 1);
        })();
      }
      let re = requireValue(map_err(new Pattern(sed.find).$case_insensitive(contains(sed.flags, "i")).$multi_line(contains(sed.flags, "m")).$dot_matches_new_line(contains(sed.flags, "s")).$build(), (why) => `that regular expression doesn't compile: ${why}`)), with_ = replacement(sed.replace);
      return (() => {
        if (all)
          return re.$replace_all(body, as_str(with_));
        else
          return replace(re, body, as_str(with_));
      })();
    } catch (error) {
      return propagate(error);
    }
  }

  class Sed {
    find = "";
    replace = "";
    flags = "";
  }

  class Own {
    id = "";
    body = "";
    files = !1;
  }

  class SedEnhanced {
    host = new Host;
    rooms = Object.create(null);
    room = "";
    loaded = [];
    $load(room) {
      if (is_empty(room) || !insert(this.loaded, room))
        return;
      let tag = `history:${room}`;
      {
        let answer = this.host.ask("messages.history", { room, limit: 50 }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $remember(message) {
      if (!message.author.own || message.deleted)
        return;
      let list = entry(this.rooms, clone(message.room)).$or_default(), text6;
      if (is_empty(message.body_raw))
        text6 = clone(message.body);
      else
        text6 = clone(message.body_raw);
      let own = Object.assign(new Own, {
        id: clone(message.id),
        body: text6,
        files: !is_empty(message.attachments)
      });
      {
        let value7 = find(iter(list), (m) => equal(m.id, own.id));
        if (value7 != null) {
          let known = value7;
          known = own;
        } else if (value7 == null) {
          if (list = append(list, own), len(list) > KEPT)
            remove(list, 0);
        }
      }
    }
    $run(room, reply_to, text) {
      try {
        let sed = requireValue(ok_or_else(parse(text), () => "that isn't s/find/replace/")), list = entry(this.rooms, room).$or_default(), target8;
        {
          let value9 = reply_to;
          if (value9 != null) {
            let id = value9;
            target8 = requireValue(ok_or(iter(list).position((m) => equal(m.id, id)), "you can only edit your own messages"));
          } else if (value9 == null)
            target8 = requireValue(ok_or(checked_sub(len(list), 1), "no recent message of yours to edit"));
        }
        let own = clone(list[target8]), after = requireValue(apply(sed, own.body, this.host.boolean("regex_by_default")));
        if (equal(after, own.body))
          return "Nothing to change";
        if (is_empty(after.trim()) && !own.files)
          return post("messages.delete", { room, message: own.id }), remove(list, target8), "Deleted your message";
        return post("messages.edit", { room, message: own.id, body: after }), list[target8].body = after, "Edited your message";
      } catch (error) {
        return propagate(error);
      }
    }
    $reply(tag, answer) {
      let value10 = [answer, strip_prefix(tag, "history:")];
      if (!(has(value10[0], "ok") && Array.isArray(value10[0].ok) && value10[1] != null))
        return;
      let messages = value10[0].ok, messages11 = collect(iter(messages).filter_map((message) => ok(message)));
      sort_by_key(messages11, (message) => message.at);
      for (let item12 of items(messages11)) {
        let message = item12;
        this.$remember(message);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      for (let item13 of items(this.host.absorb(ctx).replies)) {
        let tag = item13[0], answer = item13[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value14 = event;
        if (value14?.kind === "room_selected") {
          this.room = event.room ?? "";
          let room = clone(this.room);
          remove(this.loaded, room), this.$load(room);
        } else if (value14?.kind === "message_create" || value14?.kind === "message_update") {
          let value15, message2;
          if ((value15 = message(event), value15 != null) && (message2 = value15, !0))
            this.$remember(message2);
        } else if (value14?.kind === "message_delete") {
          let id = as_str(event.payload?.id) ?? "";
          {
            let value16, room, value17, list;
            if ((value16 = event.room, value16 != null) && (room = value16, !0) && (value17 = get_mut(this.rooms, room), value17 != null) && (list = value17, !0))
              retain(list, (m) => !equal(m.id, id) && !ends_with(id, m.id));
          }
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value19 = filter(hook.subject.draft, (arg18) => equal(hook.hook, "message_pre_send"));
      if (value19 == null)
        return "unchanged";
      let draft = value19;
      if (parse(draft.body) == null)
        return "unchanged";
      let value20 = [clone(draft.room), clone(draft.reply_to), clone(draft.body)], room = value20[0], reply_to = value20[1], body = value20[2];
      return (() => {
        let value21 = this.$run(room, reply_to, body);
        if (!failed(value21))
          return { block: { reason: value21 } };
        else if (failed(value21))
          return { block: { reason: value21.failure } };
      })();
    }
    $command(_ctx, command) {
      try {
        let room = otherwise(filter(clone(command.room), (r) => !is_empty(r)), () => clone(this.room)), text = requireValue(command.options.expression);
        return (() => {
          let value22 = this.$run(room, void 0, text);
          if (!failed(value22))
            return { notice: { text: value22 } };
          else if (failed(value22))
            return { failed: { message: value22.failure } };
        })();
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new SedEnhanced;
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
