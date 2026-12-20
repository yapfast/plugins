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

  // packages/universal-mention/main.js
  var exports_main = {};
  __export(exports_main, {
    Universal: () => Universal,
    find: () => find2,
    mentions: () => mentions
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/universal-mention/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.universal-mention",
    name: "Universal Mention",
    version: "1.0.1",
    description: "Mention anyone you have seen on Yapfast, whether or not they can read the channel: a /mention command that finds people by name or id, and @id turned into a real mention. A port of Equicord's UniversalMention.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/universal-mention",
    source: "https://github.com/yapfast/plugins/tree/main/packages/universal-mention",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["event:message_create", "command"] },
    permissions: { capabilities: ["messages.intercept", "messages.read", "storage"] },
    commands: [
      { name: "mention", description: "Put a mention of anyone you have seen into the message box", options: [{ name: "who", type: "string", required: !0, description: "A name or an id" }] }
    ],
    settings: [
      { key: "raw_ids", type: "bool", label: "Turn @123456789012345678 into a mention when you send", default: !0 },
      { key: "remember", type: "bool", label: "Remember people from messages you see", description: "Equicord's Mention users from any server: /mention searches everyone this plugin has seen write, not just this server. Names and ids only, kept on this computer. Off like Equicord's.", default: !1 },
      { key: "dm_only", type: "bool", label: "Only remember people who wrote to you in DMs", default: !1, description: "Equicord's Only show users you've had DMs with." },
      { key: "most", type: "integer", label: "People remembered", description: "Past this many, the earliest by id are forgotten to make room.", default: 2000, min: 100, max: 1e4 }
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
  function iter(x) {
    return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
  }
  var collect = (x) => [...x];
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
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
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  function trim_start_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.startsWith(p))
        x = x.slice(p.length);
      return x;
    }
    let i = 0;
    while (i < x.length && test(p, x[i]))
      i++;
    return x.slice(i);
  }
  function trim_end_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.endsWith(p))
        x = x.slice(0, -p.length);
      return x;
    }
    let i = x.length;
    while (i && test(p, x[i - 1]))
      i--;
    return x.slice(0, i);
  }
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_is_snowflake = (id) => /^\d{1,20}$/.test(id), discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);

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
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
  }
  function discord_id(id) {
    try {
      let tail = requireValue(find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)));
      return is_snowflake(tail) ? tail : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var room_parts = discord_room_parts, person_id = discord_person_id;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";
  function user_mention(who) {
    let id = person_id(who);
    if (discord_is_snowflake(id))
      return "<@" + id + ">";
    if (/^@.+:/.test(id))
      return id;
  }

  // packages/universal-mention/main.js
  function mentions(body) {
    let out = "", chars2 = collect(char_indices(body)), i = 0, changed = !1, last = 0;
    while (i < len(chars2)) {
      let value1 = chars2[i], at = value1[0], c = value1[1], before_ok = equal(at, 0) || is_whitespace(chars2[i - 1][1]) || (() => {
        let value2 = chars2[i - 1][1];
        if (value2 === "(" || value2 === "[")
          return !0;
        else
          return !1;
      })();
      if (equal(c, "@") && before_ok) {
        let digits = joinText(map(iter(chars2.slice(i + 1, void 0)), (arg3) => arg3[1]).take_while(is_ascii_digit));
        if (is_snowflake(digits)) {
          let end = at + 1 + len(digits);
          if (is_none_or(chars(body.slice(end, void 0)).next(), (c5) => !is_alphanumeric(c5))) {
            out += body.slice(last, at), out += otherwise(user_mention(digits), () => `<@${digits}>`), last = end, changed = !0, i += 1 + len(digits);
            continue;
          }
        }
      }
      i += 1;
    }
    return out += body.slice(last, void 0), changed ? out : void 0;
  }
  function find2(people, query) {
    let query6 = trim_start_matches(query.trim(), "@").toLowerCase();
    if (is_empty(query6))
      return [];
    let found = collect(iter(people).filter_map((arg7) => {
      let id = arg7[0], name = arg7[1], lower = name.toLowerCase(), rank8;
      if (equal(id, query6) || equal(lower, query6))
        rank8 = 0;
      else if (starts_with(lower, query6))
        rank8 = 1;
      else if (contains(lower, query6))
        rank8 = 2;
      else
        return;
      return [rank8, clone(id), clone(name)];
    }));
    return found.sort(), collect(map(iter(found), (arg9) => {
      let id = arg9[1], name = arg9[2];
      return [id, name];
    }));
  }

  class Universal {
    host = new Host;
    people = void 0;
    dirty = 0;
    $people() {
      if (this.people == null)
        this.people = this.host.get("people") ?? Object.create(null);
      return this.people;
    }
    $remember(id, name) {
      let most = integer(Math.max(this.host.integer("most"), 100)), people = this.$people();
      if (is_some_and(get(people, id), (known) => equal(known, name)))
        return;
      insert(people, id, name);
      while (len(people) > most) {
        let first = clone(keys(people).next());
        {
          let first11 = first;
          if (first11 != null)
            remove(people, first11);
        }
      }
      if (this.dirty += 1, this.dirty >= 5)
        this.$save();
    }
    $save() {
      this.dirty = 0;
      let people = clone(this.$people());
      this.host.put("people", people);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $deactivate(_ctx) {
      if (this.dirty > 0)
        this.$save();
      return;
    }
    $event(_ctx, event) {
      if (!this.host.boolean("remember"))
        return;
      {
        let value12, message2;
        if ((value12 = [event, message(event)], value12[0]?.kind === "message_create" && value12[1] != null) && (message2 = value12[1], !0)) {
          if (this.host.boolean("dm_only") && !is_dm(message2.room))
            return;
          let name = clone(message2.author.display_name) ?? clone(message2.author.name), id = discord_id(message2.author.id) ?? message2.author.id;
          this.$remember(id, name);
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value14 = filter(hook.subject.draft, (arg13) => this.host.boolean("raw_ids"));
      if (value14 == null)
        return "unchanged";
      let draft = value14;
      {
        let value15 = mentions(draft.body);
        if (value15 != null) {
          let body = value15;
          return { changed: { draft: Object.assign(clone(draft), { body }) } };
        } else if (value15 == null)
          return "unchanged";
      }
    }
    $command(_ctx, command) {
      try {
        let who = requireValue(command.options.who).trim(), id = trim_start_matches(trim_end_matches(trim_start_matches(who, "<@"), ">"), ["@", "!"]), value19 = (() => {
          if (is_snowflake(id)) {
            let name = otherwise(clone(get(this.$people(), id)), () => id);
            return [id, name];
          } else {
            let found = find2(this.$people(), who);
            {
              let value16 = len(found);
              if (value16 === 0)
                return { failed: { message: `Nobody called ${who} has been seen yet` } };
              else if (value16 === 1)
                return clone(found[0]);
              else
                return { notice: { text: `More than one: ${collect(map(iter(found).take(5), (arg17) => {
                  let id18 = arg17[0];
                  return `${arg17[1]} (${id18})`;
                })).join(", ")}. Run it again with an id.` } };
            }
          }
        })();
        if (!Array.isArray(value19))
          return value19;
        let id20 = value19[0], name = value19[1], room = clone(command.room) ?? "";
        return post("composer.insert", {
          room,
          text: `${otherwise(user_mention(id20), () => `<@${id20}>`)} `
        }), { notice: { text: `Mentioning ${name}` } };
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new Universal;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    deactivate() {
      return { state: plugin.$deactivate({}) };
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
