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

  // packages/url-highlighter/main.js
  var exports_main = {};
  __export(exports_main, {
    Highlighter: () => Highlighter,
    Named: () => Named,
    Scope: () => Scope,
    answer: () => answer,
    clean: () => clean,
    escape: () => escape,
    narrow: () => narrow,
    short: () => short,
    unique_labels: () => unique_labels
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/url-highlighter/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.url-highlighter",
    name: "URL Highlighter",
    version: "1.0.1",
    description: "Points out the links in messages that match your patterns (wildcards, a domain, some text or a regular expression), each with its own label and colour: a line over the link on hover, and a line or a card under the message naming them in that colour. The link itself is recoloured in its pattern's colour. Everywhere, or only in the servers and channels you pick. A port of Equicord's UrlHighlighter.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/url-highlighter",
    source: "https://github.com/yapfast/plugins/tree/main/packages/url-highlighter",
    script: "plugin.js",
    limits: { memory_pages: 128 },
    activation: { on: ["startup", "decorate", "menu"] },
    permissions: { capabilities: ["messages.read", "servers.read", "storage"] },
    menus: [
      { target: "server", label: "Highlight URLs here", icon: "link", action: "allow-server" },
      { target: "server", label: "Don't highlight URLs here", icon: "eye-off", action: "block-server" },
      { target: "channel", label: "Highlight URLs here", icon: "link", action: "allow-channel" },
      { target: "channel", label: "Don't highlight URLs here", icon: "eye-off", action: "block-channel" }
    ],
    settings: [
      {
        key: "patterns",
        type: "list",
        label: "Patterns",
        max_rows: 64,
        description: "The first pattern a link matches names it. Wildcards: * is any run of characters and ? one, as *.example.com/*.",
        fields: [
          {
            key: "kind",
            type: "select",
            label: "Kind",
            default: "glob",
            options: [{ value: "glob", label: "Wildcards" }, { value: "domain", label: "Domain and its subdomains" }, { value: "contains", label: "Contains" }, { value: "regex", label: "Regular expression" }]
          },
          { key: "pattern", type: "string", label: "Pattern", placeholder: "*.example.com", max_length: 512 },
          { key: "label", type: "string", label: "Label", placeholder: "Work", max_length: 40 },
          { key: "colour", type: "color", label: "Colour", default: "#eb7396" },
          { key: "on", type: "bool", label: "On", default: !0 }
        ]
      },
      { key: "case", type: "bool", label: "Patterns match case", description: "Off, Example.COM matches example.com, as the original's patterns do.", default: !1 },
      { key: "tooltip", type: "bool", label: "A line over each matching link, on hover", default: !0 },
      {
        key: "list",
        type: "select",
        label: "Under a message with matching links",
        description: "One line naming them in the first one's colour, or a card with each link and its label in its colour.",
        default: "none",
        options: [{ value: "none", label: "Nothing" }, { value: "line", label: "One line" }, { value: "card", label: "A card" }]
      },
      { key: "masked", type: "bool", label: "Highlight embeds", description: "Also highlight URLs in embed content, and masked links whose words aren't their address, such as [docs](https://…).", default: !1 },
      { key: "plain", type: "bool", label: "Highlight addresses written without http(s)://", description: "Such as example.com/page, which neither Discord nor Yapfast makes a link: their words are coloured as a matching link would be.", default: !1 },
      { key: "bold", type: "bool", label: "Bold URLs", description: "Make highlighted URLs bold.", default: !1 },
      { key: "own", type: "bool", label: "In your own messages too", default: !0 },
      {
        key: "scope",
        type: "select",
        label: "Where",
        description: "Everywhere except listed skips the servers and channels listed; Only listed highlights just those.",
        default: "block",
        options: [{ value: "block", label: "Everywhere except listed" }, { value: "allow", label: "Only listed" }]
      },
      { key: "dms", type: "bool", label: "In DMs and group DMs", default: !0 }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x), map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b))), sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)), is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x)), is_ascii_alphabetic = (x) => /^[a-zA-Z]$/.test(char(x));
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  var trim_matches = (x, p) => trim_start_matches(trim_end_matches(x, p), p);
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  var split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function match_indices(x, p) {
    let a = [];
    for (let i = 0;i < x.length; ) {
      let j = find(x.slice(i), p);
      if (j == null)
        break;
      let s = typeof p === "string" ? p : x[i + j];
      a.push([i + j, s]), i += j + Math.max(s.length, 1);
    }
    return iter(a);
  }
  var matches = (x, p) => map(match_indices(x, p), (pair) => pair[1]);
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  var is_control = (c) => /^\p{Cc}$/u.test(c);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_inclusive = (x, p) => {
    let a = [], i = 0;
    for (let [at, s] of match_indices(x, p))
      a.push(x.slice(i, at + s.length)), i = at + s.length;
    if (i < x.length)
      a.push(x.slice(i));
    return iter(a);
  };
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
  var server_id = discord_server_id;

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
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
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
  function switch_(id, label, description, on) {
    return { kind: "toggle", id, text: clip(label, 200), description: clip(description, 600), checked: on };
  }
  function picker_with_icons(id, label, options, value) {
    let names = collect(map(iter(options), (arg36) => {
      let name = arg36[0];
      return as_str(name);
    })), icons = collect(map(iter(options), (arg37) => {
      let icon = arg37[1];
      return as_str(icon);
    }));
    return { kind: "dropdown", id, text: clip(label, 64), options: names, icons, value };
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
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

  // kit/look.js
  function own_colour(code) {
    try {
      let hex = requireValue(strip_prefix(code.trim(), "#"));
      if (!bytes(hex).all((byte) => is_ascii_hexdigit(byte)))
        return;
      let rgb1;
      {
        let value2 = len(hex);
        if (value2 === 3)
          rgb1 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value2 === 6)
          rgb1 = hex;
        else if (value2 === 8)
          rgb1 = hex.slice(0, 6);
        else
          return;
      }
      return `#${rgb1.toLowerCase()}`;
    } catch (error) {
      return propagate(error);
    }
  }

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  function tone_or(tone, fallback) {
    if (contains(TONES, tone))
      return tone;
    else
      return fallback;
  }
  function none_if_blank(text, most) {
    let text1 = text.trim();
    return !is_empty(text1) ? (() => clip(text1, most))() : void 0;
  }
  function redecorate() {
    post("ui.redecorate", {});
  }
  class DecorateRequest {
    room = "";
    message = "";
    author = "";
    author_name = "";
    body = "";
    body_raw = "";
    own = !1;
    pinned = !1;
    stickers = [];
    previous_message = "";
    previous_author = "";
    first_of_group = !1;
    $grouping_known() {
      return this.first_of_group || !is_empty(this.previous_message);
    }
  }
  class Mark {
    toJSON() {
      let result = { ...this };
      if (this.url == null)
        delete result.url;
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.background == null)
        delete result.background;
      return result;
    }
    text = "";
    style = "";
    url = void 0;
    tooltip = void 0;
    colour = void 0;
    background = void 0;
    static MAX = 16;
    static MAX_CHARS = 200;
    static new_(text, style) {
      return Object.assign(new Mark, { text, style });
    }
    static link(text, url) {
      return Object.assign(Mark.new_(text, "link"), { url });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    static coloured(text, colour) {
      return Mark.new_(text, "colour").$colour(colour);
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $background(colour) {
      return this.background = own_colour(colour), this;
    }
    $usable() {
      return !equal(this.style, "colour") || this.colour != null || this.background != null;
    }
  }

  class AuthorBadge {
    toJSON() {
      let result = { ...this };
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      return result;
    }
    text = "";
    tone = "";
    tooltip = void 0;
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    static pictures(images) {
      return Object.assign(new AuthorBadge, {
        tone: "accent",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    static MAX = 3;
    static MAX_CHARS = 24;
    static new_(text, tone) {
      return Object.assign(new AuthorBadge, {
        text: clip(text.trim(), AuthorBadge.MAX_CHARS),
        tone: tone === "danger" ? tone : tone_or(tone, "accent")
      });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    static icon_only(icon, tooltip, tone) {
      return is_icon(icon) ? (() => Object.assign(new AuthorBadge, {
        text: "",
        tone: tone === "danger" ? tone : tone_or(tone, "accent"),
        icon
      }).$tip(tooltip))() : void 0;
    }
    $usable() {
      return !is_empty(this.text) || !is_empty(this.icon) || !is_empty(this.images);
    }
  }

  class BadgeImage {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    tooltip = "";
    static MAX = 24;
    static new_(src, tooltip) {
      return Object.assign(new BadgeImage, { src, tooltip: clip(tooltip.trim(), 120) });
    }
  }

  class Picture {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.mention))
        delete result.mention;
      if (!this.after)
        delete result.after;
      if (!this.round)
        delete result.round;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    text = "";
    mention = "";
    after = !1;
    round = !1;
    tooltip = "";
    static MAX = 16;
    static at_text(src, words) {
      return Object.assign(new Picture, { src, text: words });
    }
    static at_mention(src, person) {
      return Object.assign(new Picture, { src, mention: person });
    }
    $after(after) {
      return this.after = after, this;
    }
    $round(round) {
      return this.round = round, this;
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280) ?? "", this;
    }
  }

  class Tooltip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.link))
        delete result.link;
      if (is_empty(this.mention))
        delete result.mention;
      return result;
    }
    link = "";
    mention = "";
    text = "";
    static MAX = 16;
    static link(link, text) {
      return Object.assign(new Tooltip, { link, text: clip(text.trim(), 280) });
    }
    static mention(person, text) {
      return Object.assign(new Tooltip, { mention: person, text: clip(text.trim(), 280) });
    }
  }

  class EmojiSwap {
    toJSON() {
      let result = { ...this };
      if (this.with == null)
        delete result.with;
      if (this.with_emoji == null)
        delete result.with_emoji;
      return result;
    }
    emoji = "";
    with = void 0;
    with_emoji = void 0;
    static MAX = 64;
    static hide(emoji) {
      return Object.assign(new EmojiSwap, { emoji });
    }
    static text(emoji, with_) {
      return Object.assign(new EmojiSwap, {
        emoji,
        with: clip(with_, 32),
        with_emoji: void 0
      });
    }
    static picture(emoji, with_emoji) {
      return Object.assign(new EmojiSwap, { emoji, with: void 0, with_emoji });
    }
  }

  class Decoration {
    toJSON() {
      let result = { ...this };
      if (this.tree == null)
        delete result.tree;
      if (this.annotation == null)
        delete result.annotation;
      if (is_empty(this.marks))
        delete result.marks;
      if (is_empty(this.author))
        delete result.author;
      if (is_empty(this.pictures))
        delete result.pictures;
      if (is_empty(this.tooltips))
        delete result.tooltips;
      if (is_empty(this.emoji))
        delete result.emoji;
      if (!this.hide)
        delete result.hide;
      if (!this.hide_media)
        delete result.hide_media;
      if (!this.blur_media)
        delete result.blur_media;
      if (is_empty(this.blur_label))
        delete result.blur_label;
      if (!this.collapse)
        delete result.collapse;
      if (!this.hide_embeds)
        delete result.hide_embeds;
      if (is_empty(this.replace))
        delete result.replace;
      if (is_empty(this.reactions))
        delete result.reactions;
      return result;
    }
    tree = void 0;
    annotation = void 0;
    marks = [];
    author = [];
    pictures = [];
    tooltips = [];
    emoji = [];
    hide = !1;
    hide_media = !1;
    blur_media = !1;
    blur_label = "";
    collapse = !1;
    hide_embeds = !1;
    replace = [];
    reactions = [];
    static BLUR_LABEL_CHARS = 24;
    static blurred(label) {
      return Object.assign(new Decoration, { blur_media: !0, blur_label: label });
    }
    static hidden_with_placeholder() {
      return Object.assign(new Decoration, { hide: !0, collapse: !0 });
    }
    static annotation(text, tone) {
      return Object.assign(new Decoration, { annotation: { text: clip(text, 280), tone } });
    }
    static annotated(annotation) {
      return Object.assign(new Decoration, { annotation: annotation.$into_value() });
    }
    $annotation_colour(colour) {
      {
        let value3, line, code;
        if ((value3 = [this.annotation, own_colour(colour)], value3[0] != null && value3[1] != null) && (line = value3[0], !0) && (code = value3[1], !0))
          line.colour = code;
      }
      return this;
    }
    static card(tree) {
      return Object.assign(new Decoration, { tree });
    }
    static author(badges) {
      return Object.assign(new Decoration, { author: collect(iter(badges)) });
    }
    $is_empty() {
      return this.tree == null && this.annotation == null && is_empty(this.marks) && is_empty(this.author) && is_empty(this.pictures) && is_empty(this.tooltips) && is_empty(this.emoji) && !this.hide && !this.hide_media && !this.blur_media && !this.collapse && !this.hide_embeds && is_empty(this.replace) && is_empty(this.reactions);
    }
    $into_answer() {
      retain(this.marks, (item) => item.$usable()), truncate(this.marks, Mark.MAX), retain(this.author, (item) => item.$usable()), truncate(this.author, AuthorBadge.MAX), truncate(this.pictures, Picture.MAX), truncate(this.tooltips, Tooltip.MAX), truncate(this.emoji, EmojiSwap.MAX), this.blur_label = (() => {
        if (this.blur_media)
          return clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS);
        else
          return "";
      })(), this.collapse &&= this.hide, retain(this.replace, (item) => item.$usable()), truncate(this.replace, TextSwap.MAX);
      for (let item4 of items(this.replace)) {
        let swap = item4;
        swap.to = clip(swap.to, TextSwap.TO_CHARS);
      }
      if (retain(this.reactions, (item) => item.$usable()), truncate(this.reactions, ReactionChip.MAX), this.$is_empty())
        return;
      else
        return ok(this);
    }
  }

  class ReactionChip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatars))
        delete result.avatars;
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    key = "";
    avatars = [];
    text = "";
    tooltip = "";
    static MAX = 20;
    static AVATARS = 8;
    static TEXT_CHARS = 24;
    static new_(key) {
      return Object.assign(new ReactionChip, { key });
    }
    $avatar(address) {
      let address5 = address.trim();
      if (len(this.avatars) < ReactionChip.AVATARS && (starts_with(address5, "https://cdn.discordapp.com/") || starts_with(address5, "https://media.discordapp.net/") || starts_with(address5, "emoji:")))
        this.avatars = append(this.avatars, address5);
      return this;
    }
    $text(text) {
      return this.text = clip(text.trim(), ReactionChip.TEXT_CHARS), this;
    }
    $tooltip(tooltip) {
      return this.tooltip = (lines(tooltip).next() ?? "").trim(), this;
    }
    $usable() {
      return !is_empty(this.key) && !(is_empty(this.avatars) && is_empty(this.text));
    }
  }

  class TextSwap {
    from = "";
    to = "";
    static MAX = 32;
    static FROM_CHARS = 500;
    static TO_CHARS = 4000;
    static new_(from, to) {
      return Object.assign(new TextSwap, { from, to });
    }
    $usable() {
      return !is_empty(this.from) && chars(this.from).count() <= TextSwap.FROM_CHARS;
    }
  }

  // packages/url-highlighter/matching.js
  var DEFAULT_COLOUR = "#eb7396";
  function first_line(text) {
    let line = (find(lines(text), (line) => !is_empty(line.trim())) ?? text).trim();
    return clip(line, 120);
  }
  function host(url) {
    let rest = map_or(split_once(url, "://"), url, (arg1) => arg1[1]), authority = split(rest, ["/", "?", "#"]).next() ?? rest, authority4 = map_or(rsplit_once(authority, "@"), authority, (arg2) => arg2[1]), host5;
    if (starts_with(authority4, "["))
      host5 = split_inclusive(authority4, "]").next() ?? authority4;
    else
      host5 = split(authority4, ":").next() ?? authority4;
    return trim_end_matches(host5, ".").toLowerCase();
  }
  function glob(pattern, text) {
    let pattern6 = collect(chars(pattern)), text7 = collect(chars(text)), value8 = [0, 0], p = value8[0], t = value8[1], star = void 0;
    while (t < len(text7))
      if (p < len(pattern6) && (equal(pattern6[p], "?") || equal(pattern6[p], text7[t])))
        p += 1, t += 1;
      else if (p < len(pattern6) && equal(pattern6[p], "*"))
        star = [p, t], p += 1;
      else {
        let value9, sp, st;
        if ((value9 = star, value9 != null) && (sp = value9[0], !0) && (st = value9[1], !0))
          p = sp + 1, t = st + 1, star = [sp, st + 1];
        else
          return !1;
      }
    while (p < len(pattern6) && equal(pattern6[p], "*"))
      p += 1;
    return equal(p, len(pattern6));
  }
  function masked_links(text) {
    let found = [];
    for (let item10 of items(match_indices(text, "]("))) {
      let middle = item10[0], value11 = rfind(text.slice(0, middle), "[");
      if (value11 == null)
        continue;
      let open = value11;
      if (contains(text.slice(open + 1, middle), "]"))
        continue;
      let after = text.slice(middle + 2, void 0), value15 = (() => {
        let inner = strip_prefix(after, "<");
        if (inner != null) {
          let value13 = find(inner, ">)");
          if (value13 != null) {
            let close = value13;
            return [inner.slice(0, close), close + 3];
          } else if (value13 == null)
            return;
        } else {
          let value14 = find(after, (c) => equal(c, ")") || is_whitespace(c));
          if (value14 != null && (() => {
            let close = value14;
            return starts_with(after.slice(close, void 0), ")");
          })()) {
            let close = value14;
            return [after.slice(0, close), close + 1];
          } else
            return;
        }
      })();
      if (!value15)
        continue;
      let dest = value15[0], length = value15[1], lower = dest.toLowerCase();
      if (starts_with(lower, "https://") || starts_with(lower, "http://"))
        found = append(found, [range(open, middle + 2 + length), text.slice(open + 1, middle), dest]);
    }
    return found;
  }
  function links(text) {
    let masked = masked_links(text), found = collect(map(iter(masked), (arg16) => {
      let range = arg16[0], words = arg16[1], dest = arg16[2];
      return [range.start, Object.assign(new Found, { url: dest, masked: !shows(words, dest) })];
    })), lower = text.toLowerCase(), from = 0;
    {
      let value17, offset;
      while ((value17 = find(lower.slice(from, void 0), "http"), value17 != null) && (offset = value17, !0)) {
        let start = from + offset, scheme = find(iter(["https://", "http://"]), (scheme) => starts_with(lower.slice(start, void 0), scheme)), in_word = is_some_and(chars(text.slice(0, start)).next_back(), is_alphanumeric), value19 = filter(scheme, (arg18) => !in_word);
        if (value19 == null) {
          from = start + 4;
          continue;
        }
        let scheme20 = value19;
        {
          let value21, range;
          if ((value21 = find(iter(masked), (arg22) => {
            let range = arg22[0];
            return contains(range, start);
          }), value21 != null) && (range = value21[0], !0)) {
            from = range.end;
            continue;
          }
        }
        let length = find(text.slice(start, void 0), (c) => is_whitespace(c) || is_control(c) || (() => {
          let value23 = c;
          if (value23 === "<" || value23 === ">" || value23 === '"')
            return !0;
          else
            return !1;
        })()) ?? len(text) - start, end = start + length;
        {
          let value24, last;
          while ((value24 = chars(text.slice(start, end)).next_back(), value24 != null) && (last = value24, !0)) {
            let slice = text.slice(start, end);
            if ((() => {
              let value25 = last;
              if (value25 === "." || value25 === "," || value25 === ":" || value25 === ";" || value25 === "!" || value25 === "?" || value25 === "'" || value25 === "*" || value25 === "~" || value25 === "|")
                return !0;
              else
                return !1;
            })() || equal(last, ")") && matches(slice, "(").count() < matches(slice, ")").count() || equal(last, "]") && matches(slice, "[").count() < matches(slice, "]").count())
              end -= len_utf8(last);
            else
              break;
          }
        }
        if (end > start + len(scheme20))
          found = append(found, [
            start,
            Object.assign(new Found, { url: text.slice(start, end), masked: !1 })
          ]);
        from = Math.max(end, start + len(scheme20));
      }
    }
    sort_by_key(found, (arg26) => arg26[0]);
    let out = [];
    for (let item27 of items(found)) {
      let link = item27[1];
      if (!iter(out).any((known) => equal(known.url, link.url)))
        out = append(out, link);
    }
    return out;
  }
  function shows(words, url) {
    let bare = (link) => {
      let link28 = trim_end_matches(link.trim(), "/").toLowerCase();
      return map(otherwise(strip_prefix(link28, "https://"), () => strip_prefix(link28, "http://")), to_owned) ?? link28;
    };
    return equal(bare(words), bare(url));
  }
  function plain_addresses(text) {
    let found = [];
    for (let item30 of items(split(text, (c) => is_whitespace(c) || (() => {
      let value29 = c;
      if (value29 === "<" || value29 === ">" || value29 === '"' || value29 === "(" || value29 === ")" || value29 === "[" || value29 === "]" || value29 === "`" || value29 === "*" || value29 === "|" || value29 === "~")
        return !0;
      else
        return !1;
    })()))) {
      let word31 = trim_start_matches(trim_end_matches(item30, [".", ",", ":", ";", "!", "?", "'"]), "'");
      if (len(word31) < 4 || len(word31) > 200 || contains(word31, "://") || contains(word31, "@") || starts_with(word31, "."))
        continue;
      let host32 = split(word31, ["/", "?", "#"]).next() ?? word31, host33 = split(host32, ":").next() ?? host32, labels = collect(split(host33, "."));
      if (len(labels) < 2 || iter(labels).any((label) => is_empty(label) || len(label) > 63 || !chars(label).all((c) => is_ascii_alphanumeric(c) || equal(c, "-"))))
        continue;
      let tld = labels[len(labels) - 1];
      if (len(tld) < 2 || !chars(tld).all((c) => is_ascii_alphabetic(c)))
        continue;
      if (contains([
        "txt",
        "png",
        "jpg",
        "jpeg",
        "gif",
        "mp4",
        "mp3",
        "exe",
        "zip",
        "rs",
        "js",
        "ts",
        "py",
        "md",
        "json",
        "toml",
        "lock",
        "webp",
        "pdf"
      ], as_str(tld.toLowerCase())) && !starts_with(host33.toLowerCase(), "www."))
        continue;
      if (!iter(found).any((known) => equal(known, word31)))
        found = append(found, word31);
    }
    return found;
  }

  class Pattern2 {
    kind = "";
    pattern = "";
    label = "";
    colour = "";
    regex = void 0;
    static new_(kind, pattern, label, colour, case_) {
      try {
        let pattern34 = pattern.trim();
        if (is_empty(pattern34))
          return error("it's empty");
        let kind35;
        {
          let value36 = kind;
          if (value36 === "domain" || value36 === "contains" || value36 === "regex")
            kind35 = kind;
          else
            kind35 = "glob";
        }
        let regex37;
        if (equal(kind35, "regex"))
          regex37 = requireValue(map_err(new Pattern(pattern34).$case_insensitive(!case_).$size_limit(1048576).$build(), (error) => first_line(to_string(error))));
        else
          regex37 = void 0;
        let colour38 = otherwise(own_colour(colour), () => DEFAULT_COLOUR), value39 = [pattern34, label.trim()], pattern40 = value39[0], label41 = value39[1];
        return Object.assign(new Pattern2, {
          kind: kind35,
          pattern: (() => {
            if (case_ || equal(kind35, "regex"))
              return pattern40;
            else
              return pattern40.toLowerCase();
          })(),
          label: label41,
          colour: colour38,
          regex: regex37
        });
      } catch (error) {
        return propagate(error);
      }
    }
    $name() {
      if (is_empty(this.label))
        return clone(this.pattern);
      else
        return clone(this.label);
    }
    $shown() {
      if (is_empty(this.label) && equal(this.kind, "glob")) {
        let bare = joinText(filter(chars(this.pattern), (c) => !(() => {
          let value42 = c;
          if (value42 === "*" || value42 === "?")
            return !0;
          else
            return !1;
        })())), bare43 = trim_matches(bare, (c) => equal(c, ".") || equal(c, "/") || is_whitespace(c));
        if (!is_empty(bare43))
          return bare43;
      }
      return this.$name();
    }
    $matches(url, case_) {
      let folded = void 0, url44;
      if (case_ || equal(this.kind, "regex"))
        url44 = url;
      else
        folded = url.toLowerCase(), url44 = folded;
      {
        let value45 = as_str(this.kind);
        if (value45 === "regex")
          return is_some_and(this.regex, (regex) => regex.$is_match(url44));
        else if (value45 === "contains")
          return contains(url44, this.pattern);
        else if (value45 === "domain") {
          let host46 = host(url44), domain = this.pattern.toLowerCase(), domain47 = trim_start_matches(trim_start_matches(domain, "*."), ".");
          return equal(host46, domain47) || ends_with(host46, `.${domain47}`);
        } else
          return glob(`*${this.pattern}*`, url44);
      }
    }
  }

  class Found {
    url = "";
    masked = !1;
  }

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these";

  // packages/url-highlighter/main.js
  function answer(matched, words, tooltip, list, bold) {
    if (is_empty(matched) && is_empty(words))
      return;
    let out = new Decoration, says = (pattern) => clean(`Matches “${pattern.$shown()}”`);
    if (tooltip)
      out.tooltips = collect(map(iter(matched), (arg1) => {
        let url = arg1[0], pattern = arg1[1];
        return Tooltip.link(as_str(url), says(pattern));
      }));
    let style2;
    if (bold)
      style2 = "bold";
    else
      style2 = "colour";
    out.marks = collect(map(filter(iter(words).chain(iter(matched)), (arg4) => {
      let word = arg4[0];
      return contains(range(1, Mark.MAX_CHARS + 1), chars(word).count());
    }), (arg3) => {
      let word = arg3[0], pattern = arg3[1];
      return Mark.new_(as_str(word), style2).$colour(pattern.colour).$tip(says(pattern));
    }));
    let all = collect(iter(matched).chain(iter(words)));
    {
      let value5 = list;
      if (value5 === "line") {
        let named = collect(map(iter(all), (arg6) => {
          let url = arg6[0];
          return `${arg6[1].$shown()}: ${short(url)}`;
        })), text = clean(named.join(" · "));
        out.annotation = Decoration.annotation(text, "normal").$annotation_colour(all[0][1].colour).annotation;
      } else if (value5 === "card") {
        let rows = collect(map(iter(all).take(20), (arg7) => {
          let url = arg7[0], pattern = arg7[1];
          return row([
            { ...badge(clean(pattern.$shown()), "normal"), colour: pattern.colour },
            tip(text(escape(short(url))), url)
          ]);
        }));
        out.tree = tree(rows);
      }
    }
    return out.$into_answer();
  }
  function short(url) {
    let bare = otherwise(strip_prefix(url, "https://"), () => strip_prefix(url, "http://")) ?? url;
    return clip(trim_end_matches(bare, "/"), 60);
  }
  function escape(text) {
    let out = "";
    for (let item8 of items(chars(text))) {
      let c = item8;
      if ((() => {
        let value9 = c;
        if (value9 === "\\" || value9 === "*" || value9 === "_" || value9 === "~" || value9 === "`" || value9 === "|" || value9 === "[" || value9 === "]" || value9 === "<" || value9 === ">" || value9 === "#" || value9 === ":")
          return !0;
        else
          return !1;
      })())
        out = append(out, "\\");
      out = append(out, c);
    }
    return out;
  }
  function clean(text) {
    let out = joinText(filter(map(chars(text), (c) => {
      if (is_control(c) || (() => {
        let value12 = c;
        if (value12 === "\u2028" || value12 === "\u2029")
          return !0;
        else
          return !1;
      })())
        return " ";
      else
        return c;
    }), (arg10) => {
      let c = arg10;
      return !(() => {
        let value11 = c;
        if (value11 === "­" || value11 === "͏" || value11 === "؜" || value11 === "ᅟ" || value11 === "ᅠ" || value11 === "឴" || value11 === "឵" || value11 === "᠎" || value11 >= "​" && value11 <= "‏" || value11 >= "‪" && value11 <= "‮" || value11 >= "⁠" && value11 <= "⁤" || value11 >= "⁦" && value11 <= "⁯" || value11 === "ㅤ" || value11 === "\uFEFF" || value11 === "ﾠ" || value11 >= "￹" && value11 <= "￻" || value11 >= "\uDB40\uDC00" && value11 <= "\uDB40\uDC7F")
          return !0;
        else
          return !1;
      })();
    }));
    return collect(split_whitespace(out)).join(" ");
  }
  function narrow(entries, find) {
    let find14 = map(find, (find13) => find13.trim().toLowerCase()) ?? "";
    if (!is_empty(find14))
      retain(entries, (arg15) => {
        let label = arg15[0];
        return contains(label.toLowerCase(), find14);
      });
  }
  function unique_labels(entries) {
    let seen = Object.create(null);
    for (let item16 of items(iter(entries))) {
      let label = item16[0], count = entry(seen, clone(label)).$or_insert(0);
      if (count += 1, count > 1)
        label = `${label} (${count})`;
    }
  }

  class Named {
    id = "";
    name = "";
  }

  class Scope {
    servers = [];
    channels = [];
    $covers(room, allow, dms) {
      let value17 = room_parts(room);
      if (value17 == null)
        return !0;
      let server = value17[0];
      if (equal(server, "@me"))
        return dms;
      let listed = iter(this.servers).any((entry) => equal(server_id(entry.id), server)) || iter(this.channels).any((entry) => equal(entry.id, room));
      return equal(listed, allow);
    }
    $list_mut(list) {
      let value18 = list;
      if (value18 === "servers")
        return this.servers;
      else if (value18 === "channels")
        return this.channels;
      else
        return;
    }
  }

  class Highlighter {
    host = new Host;
    patterns = [];
    refused = [];
    scope = new Scope;
    rooms = [];
    server_names = Object.create(null);
    server_icons = Object.create(null);
    choosing = Object.create(null);
    candidates = Object.create(null);
    finding = Object.create(null);
    found = Object.create(null);
    probe = "";
    $rebuild() {
      let case_ = this.host.boolean("case");
      this.patterns = clear(this.patterns), this.refused = clear(this.refused);
      for (let item19 of items(iter(this.host.rows("patterns")).enumerate())) {
        let index = item19[0], row = item19[1];
        if (!flag(row, "on", !0))
          continue;
        let pattern = field(row, "pattern");
        if (is_empty(pattern.trim()))
          continue;
        {
          let value20 = Pattern2.new_(field(row, "kind"), pattern, field(row, "label"), field(row, "colour"), case_);
          if (!failed(value20)) {
            let pattern21 = value20;
            this.patterns = append(this.patterns, pattern21);
          } else if (failed(value20)) {
            let why = value20.failure;
            this.refused = append(this.refused, [index + 1, pattern, why]);
          }
        }
      }
    }
    $first_match(url) {
      let case_ = this.host.boolean("case");
      return find(iter(this.patterns), (pattern) => pattern.$matches(url, case_));
    }
    $ask(method, payload, tag) {
      let answer23 = this.host.ask(method, payload, tag);
      if (answer23 != null)
        this.$reply(tag, answer23);
    }
    $reply(tag, answer24) {
      let value25 = answer24;
      if (!has(value25, "ok"))
        return;
      let value = value25.ok;
      {
        let value26 = tag;
        if (value26 === "rooms")
          this.rooms = clone(as_array(value)) ?? [];
        else if (value26 === "servers")
          for (let item27 of items(iter(as_array(value)))) {
            let server = item27;
            {
              let value28, id, name;
              if ((value28 = [as_str(server?.id), as_str(server?.name)], value28[0] != null && value28[1] != null) && (id = value28[0], !0) && (name = value28[1], !0)) {
                insert(this.server_names, id, name);
                {
                  let value29, icon;
                  if ((value29 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value29 != null) && (icon = value29, !0))
                    insert(this.server_icons, id, icon);
                }
              }
            }
          }
      }
    }
    $server_name(server) {
      {
        let name = get(this.server_names, server);
        if (name != null)
          return clone(name);
      }
      let channels = collect(filter(iter(this.rooms), (room) => equal(room?.server, server)).filter_map((room) => as_str(room?.name)).take(2));
      if (is_empty(channels))
        return `Server ${server}`;
      else
        return `Server with #${channels.join(", #")}`;
    }
    $save_scope() {
      let scope = clone(this.scope);
      this.host.put("scope", scope), redecorate();
    }
    $scope_edit(list, entry, add) {
      {
        let items = this.scope.$list_mut(list);
        if (items != null) {
          if (retain(items, (item) => !equal(item.id, entry.id)), add)
            items = append(items, entry);
        }
      }
      this.$save_scope();
    }
    $refresh_candidates() {
      try {
        let servers = [];
        for (let item32 of items(this.rooms)) {
          let room = item32;
          if (equal(room?.dm, !0))
            continue;
          let value33 = as_str(room?.server);
          if (value33 == null)
            continue;
          let server = value33;
          if (!iter(servers).any((arg34) => {
            let entry = arg34[1];
            return equal(entry.id, server);
          })) {
            let name = this.$server_name(server);
            servers = append(servers, [
              clone(name),
              Object.assign(new Named, { id: server, name })
            ]);
          }
        }
        for (let item35 of items(this.server_names)) {
          let id = item35[0], name = item35[1];
          if (!iter(servers).any((arg36) => {
            let entry = arg36[1];
            return equal(entry.id, id);
          }))
            servers = append(servers, [
              clone(name),
              Object.assign(new Named, { id: clone(id), name: clone(name) })
            ]);
        }
        sort_by(servers, (a, b) => cmp(a[0].toLowerCase(), b[0].toLowerCase())), unique_labels(servers), narrow(servers, get(this.finding, "servers")), insert(this.found, "servers", len(servers)), truncate(servers, 64);
        let chosen_server = map(otherwise(and_then(get(this.choosing, "pick.channel_server"), (label) => find(iter(servers), (arg38) => {
          let l = arg38[0];
          return equal(l, label);
        })), () => first(servers)), (arg37) => {
          let entry = arg37[1];
          return clone(entry.id);
        }) ?? "", channels = collect(filter(iter(this.rooms), (room) => equal(room?.server, as_str(chosen_server)) && !equal(room?.dm, !0)).filter_map((room) => {
          try {
            let id = requireValue(as_str(room?.id)), label = `#${as_str(room?.name) ?? "channel"}`, server = this.$server_name(chosen_server);
            return [clone(label), Object.assign(new Named, { id, name: `${label} in ${server}` })];
          } catch (error) {
            return propagate(error);
          }
        }));
        unique_labels(channels), narrow(channels, get(this.finding, "channels")), insert(this.found, "channels", len(channels)), truncate(channels, 64), this.candidates = std_collections_HashMap_from([
          ["servers", clone(servers)],
          ["channel_server", servers],
          ["channels", channels]
        ]);
      } catch (error) {
        return propagate(error);
      }
    }
    $icon_of(list, id) {
      let server39;
      if (equal(list, "servers"))
        server39 = id;
      else
        server39 = map(room_parts(id), (arg40) => arg40[0]);
      return clone(and_then(server39, (server41) => get(this.server_icons, server41))) ?? "";
    }
    $draw_page() {
      this.$refresh_candidates();
      let form = (keys) => row([settings_form(keys)]), rows = [
        row([
          muted("URL Highlighter points out the links in messages that match your patterns. The first pattern a link matches names it, in that pattern's colour. The link itself is recoloured in its pattern's colour (bold with Bold URLs), as the original does, and a line over it on hover says which pattern it matched. Addresses written without http(s):// are coloured the same way. A line or card under the message naming them is there if you want it.")
        ])
      ], patterns = [form(["patterns", "case"])];
      for (let item42 of items(this.refused)) {
        let row2 = item42[0], pattern = item42[1], why = item42[2];
        patterns = append(patterns, row([
          list_row("", `Row ${row2}: ${clip(pattern, 80)}`, why, !1, [
            badge("Never matches", "danger")
          ])
        ]));
      }
      rows = extended(rows, group("URL Patterns", patterns));
      let probe_rows = [
        row([input("probe", "Try an address, such as https://docs.example.com/a", this.probe)])
      ], probe = this.probe.trim();
      if (!is_empty(probe)) {
        let url43;
        if (contains(probe, "://"))
          url43 = clone(probe);
        else
          url43 = `https://${probe}`;
        {
          let value44 = this.$first_match(url43);
          if (value44 != null) {
            let pattern = value44;
            probe_rows = append(probe_rows, row([
              muted("It matches"),
              { ...badge(clean(pattern.$shown()), "normal"), colour: pattern.colour }
            ]));
          } else if (value44 == null)
            probe_rows = append(probe_rows, row([muted("No pattern matches it.")]));
        }
      }
      rows = extended(rows, group("Try a link", probe_rows)), rows = extended(rows, group("How matches show", [form(["tooltip", "list", "masked", "plain", "bold", "own"])]));
      let allow = equal(this.host.string("scope"), "allow"), modes = [EXCEPT, ONLY];
      rows = extended(rows, group("Where it works", [
        row([setting("Where", "", segmented("where", modes, modes[Number(allow)]))]),
        row([switch_("where.dms", "In DMs and group DMs", "", this.host.boolean("dms"))])
      ]));
      for (let item45 of items([
        ["servers", "Servers", "a server"],
        ["channels", "Channels", "a channel"]
      ])) {
        let list = item45[0], title = item45[1], singular = item45[2], entries46;
        if (equal(list, "servers"))
          entries46 = clone(this.scope.servers);
        else
          entries46 = clone(this.scope.channels);
        let caption47;
        if (is_empty(entries46))
          caption47 = title;
        else
          caption47 = `${title} · ${len(entries46)}`;
        if (rows = append(rows, row([caption(caption47)])), is_empty(entries46))
          rows = append(rows, row([
            muted((() => {
              if (allow)
                return "None yet. Links are pointed out nowhere until you add one.";
              else
                return "None yet, so links are pointed out in all of them.";
            })())
          ]));
        for (let item48 of items(iter(entries46).enumerate())) {
          let index = item48[0], entry = item48[1];
          rows = append(rows, row([
            tip(list_row(this.$icon_of(list, entry.id), entry.name, "", !1, [
              ghost(`remove.${list}.${index}`, "Remove")
            ]), (() => {
              if (equal(list, "channels"))
                return map_or(room_parts(entry.id), as_str(entry.id), (arg49) => arg49[1]);
              else
                return entry.id;
            })())
          ]));
        }
        if (equal(list, "channels")) {
          let servers = map(get(this.candidates, "channel_server"), (all) => collect(map(iter(all), (arg50) => {
            let label = arg50[0], entry = arg50[1];
            return [clone(label), this.$icon_of("servers", entry.id)];
          }))) ?? [];
          if (!is_empty(servers)) {
            let chosen = otherwise(clone(get(this.choosing, "pick.channel_server")), () => clone(servers[0][0]));
            rows = append(rows, row([
              setting("From the server", "", picker_with_icons("pick.channel_server", "", servers, chosen))
            ]));
          }
        }
        let finding = clone(get(this.finding, list)) ?? "", found = get(this.found, list) ?? 0;
        if (found > 64 || !is_empty(finding))
          rows = append(rows, row([input(`find.${list}`, `Search for ${singular}`, finding)]));
        if (found > 64)
          rows = append(rows, row([muted(`${found - 64} more: search to find them.`)]));
        let options = map(get(this.candidates, list), (all) => collect(map(iter(all), (arg51) => {
          let label = arg51[0], entry = arg51[1];
          return [clone(label), this.$icon_of(list, entry.id)];
        }))) ?? [];
        if (is_empty(options) && !is_empty(finding))
          rows = append(rows, row([muted("Nothing matches the search.")]));
        else if (is_empty(options))
          rows = append(rows, row([muted("Nothing to add yet: the sidebar hasn't listed any.")]));
        else {
          let key = `pick.${list}`, chosen = otherwise(clone(filter(get(this.choosing, key), (label) => iter(options).any((arg52) => {
            let option = arg52[0];
            return equal(option, label);
          }))), () => clone(options[0][0]));
          rows = append(rows, row([
            setting_with(`Add ${singular}`, "", [
              picker_with_icons(key, "", options, chosen),
              small(secondary(`add.${list}`, "Add"))
            ])
          ]));
        }
      }
      rows = append(rows, row([
        muted("Right-click a server or a channel for Highlight URLs here or Don't highlight URLs here.")
      ])), set_slot("settings.page", tree(rows));
    }
    $page_input(id, value) {
      {
        let value53 = id;
        if (value53 === "#opened")
          ;
        else if (value53 === "probe")
          this.probe = value;
        else if (value53 === "where")
          this.host.set("scope", (() => {
            if (equal(value, ONLY))
              return "allow";
            else
              return "block";
          })());
        else if (value53 === "where.dms")
          this.host.set("dms", equal(value, "true"));
        else if ((() => starts_with(id, "find."))())
          insert(this.finding, id.slice(len("find."), void 0), value);
        else if ((() => starts_with(id, "pick."))()) {
          if (insert(this.choosing, id, value), !equal(id, "pick.channel_server"))
            return;
          remove(this.choosing, "pick.channels");
        } else if ((() => starts_with(id, "add."))()) {
          let list = id.slice(len("add."), void 0), value54 = clone(get(this.candidates, list));
          if (value54 == null)
            return;
          let candidates = value54, label = clone(get(this.choosing, `pick.${list}`)), entry = map(otherwise(find(iter(candidates), (arg56) => {
            let l = arg56[0];
            return equal(l, label);
          }), () => first(candidates)), (arg55) => {
            let entry = arg55[1];
            return clone(entry);
          });
          {
            let entry58 = entry;
            if (entry58 != null)
              this.$scope_edit(list, entry58, !0);
          }
        } else if ((() => starts_with(id, "remove."))()) {
          let value59 = split_once(id.slice(len("remove."), void 0), ".");
          if (value59 == null)
            return;
          let list = value59[0], index = value59[1], value60 = parse(index);
          if (failed(value60))
            return;
          let index61 = value60;
          {
            let value62, items;
            if ((value62 = this.scope.$list_mut(list), value62 != null) && (items = value62, !0) && index61 < len(items))
              remove(items, index61), this.$save_scope();
          }
        } else
          return;
      }
      this.$draw_page();
    }
    $menu(action, target) {
      let value64 = (() => {
        let value63 = action;
        if (value63 === "allow-server")
          return [!0, "servers"];
        else if (value63 === "block-server")
          return [!1, "servers"];
        else if (value63 === "allow-channel")
          return [!0, "channels"];
        else if (value63 === "block-channel")
          return [!1, "channels"];
        else
          return;
      })(), highlight = value64[0], list = value64[1];
      if (is_empty(this.rooms))
        this.$ask("rooms.list", { limit: 1000 }, "rooms");
      let target65;
      if (equal(list, "servers"))
        target65 = server_id(target);
      else
        target65 = target;
      let name66;
      if (equal(list, "servers"))
        name66 = this.$server_name(target65);
      else {
        let room = find(iter(this.rooms), (room) => equal(room?.id, target65)), channel = map_or_else(and_then(room, (room67) => as_str(room67?.name)), () => "a channel", (name) => `#${name}`);
        {
          let value68 = and_then(room, (room69) => as_str(room69?.server));
          if (value68 != null) {
            let server = value68;
            name66 = `${channel} in ${this.$server_name(server)}`;
          } else if (value68 == null)
            name66 = channel;
        }
      }
      let allow = equal(this.host.string("scope"), "allow");
      this.$scope_edit(list, Object.assign(new Named, { id: target65, name: clone(name66) }), equal(highlight, allow)), toast((() => {
        if (highlight)
          return `Links in ${name66} are pointed out now`;
        else
          return `Links in ${name66} are left alone now`;
      })()), this.$draw_page();
    }
    $decorate(request) {
      if (is_empty(this.patterns) || is_empty(request.body))
        return;
      if (request.own && !this.host.boolean("own"))
        return;
      if (!this.scope.$covers(request.room, equal(this.host.string("scope"), "allow"), this.host.boolean("dms")))
        return;
      let masked = this.host.boolean("masked"), matched = collect(filter(iter(links(request.body)), (found) => masked || !found.masked).filter_map((found) => map(this.$first_match(found.url), (pattern) => [found.url, pattern])).take(16)), words70;
      if (this.host.boolean("plain"))
        words70 = collect(iter(plain_addresses(request.body)).filter_map((word) => map(this.$first_match(`https://${word}`), (pattern) => [word, pattern])).take(16));
      else
        words70 = [];
      return answer(matched, words70, this.host.boolean("tooltip"), this.host.string("list"), this.host.boolean("bold"));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.scope = this.host.get("scope") ?? new Scope, this.$rebuild(), this.$ask("rooms.list", { limit: 1000 }, "rooms"), this.$ask("servers.list", {}, "servers"), this.$draw_page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched(), redraw = !1;
      for (let item71 of items(answers.replies)) {
        let tag = item71[0], answer72 = item71[1];
        this.$reply(tag, answer72), redraw = !0;
      }
      if (touched)
        this.$rebuild(), redecorate(), redraw = !0;
      if (redraw)
        this.$draw_page();
    }
    $input(_ctx, input) {
      let value73 = input;
      if (value73?.kind === "widget" && (() => {
        let { slot, id, value } = value73;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value73;
        if (equal(id, "#opened"))
          this.$ask("rooms.list", { limit: 1000 }, "rooms");
        this.$page_input(id, value);
      } else if (value73?.kind === "menu") {
        let { action, target } = value73;
        this.$menu(action, target);
      }
    }
  }
  var plugin = new Highlighter;
  register({
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
    activate(data) {
      plugin.$activate({}, data);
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
