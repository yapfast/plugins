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

  // packages/polish-wording/main.js
  var exports_main = {};
  __export(exports_main, {
    CONTRACTIONS: () => CONTRACTIONS,
    NOT_GUESSED: () => NOT_GUESSED,
    Options: () => Options,
    Polish: () => Polish,
    SECTIONS: () => SECTIONS,
    ends_sentence: () => ends_sentence,
    fix_word: () => fix_word,
    like: () => like,
    polish: () => polish,
    put_back: () => put_back,
    set_aside: () => set_aside,
    straight: () => straight,
    without_apostrophe: () => without_apostrophe,
    word_core: () => word_core
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/polish-wording/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.polish-wording",
    name: "Polish Wording",
    version: "1.0.1",
    description: "Tidies your messages as you send them: puts the apostrophes back in dont and youre, optionally expands contractions, capitalises sentences, and adds full stops. Code, links and the words you list are left alone. Heads up: it changes what you send, and the full-stop switch can annoy people. A port of Equicord's PolishWording.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/polish-wording",
    source: "https://github.com/yapfast/plugins/tree/main/packages/polish-wording",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup"] },
    permissions: { capabilities: ["messages.intercept"] },
    settings: [
      { key: "off", type: "bool", label: "Quick disable", description: "Turns off message modifying without turning the plugin off.", default: !1 },
      { key: "blocked", type: "string", label: "Words that will not be capitalised", description: "Comma separated.", default: "", max_length: 2000 },
      { key: "apostrophes", type: "bool", label: "Ensure contractions contain apostrophes", description: "dont becomes don't, youre becomes you're. Words that are also words without the apostrophe (ill, shed, wed) are left alone.", default: !0 },
      { key: "expand", type: "bool", label: "Expand contractions", description: "don't becomes do not.", default: !1 },
      { key: "capitals", type: "bool", label: "Capitalise sentences", default: !1 },
      { key: "punctuate", type: "bool", label: "Punctuate sentences", description: "Adds a full stop at the end of each line that ends in a letter or number.", default: !1 },
      { key: "frequency", type: "slider", label: "How often a full stop is added (%)", default: 100, min: 0, max: 100, step: 10, when: { show: { setting: "punctuate", is: !0 } }, description: "Percent period frequency (this majorly annoys some people)." }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0], last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x)), is_uppercase = (x) => /^\p{Lu}$/u.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1));
  var strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var repeat = (x, n) => x.repeat(n);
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
  function muted(text3) {
    return cell("muted", text3);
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

  // packages/polish-wording/main.js
  var SECTIONS = [
    ["Words", ["off", "blocked", "apostrophes", "expand"]],
    ["Sentences", ["capitals", "punctuate", "frequency"]]
  ], CONTRACTIONS = [
    ["wasn't", "was not"],
    ["can't", "cannot"],
    ["don't", "do not"],
    ["won't", "will not"],
    ["isn't", "is not"],
    ["aren't", "are not"],
    ["haven't", "have not"],
    ["hasn't", "has not"],
    ["hadn't", "had not"],
    ["doesn't", "does not"],
    ["didn't", "did not"],
    ["shouldn't", "should not"],
    ["wouldn't", "would not"],
    ["couldn't", "could not"],
    ["weren't", "were not"],
    ["mustn't", "must not"],
    ["that's", "that is"],
    ["what's", "what is"],
    ["there's", "there is"],
    ["how's", "how is"],
    ["where's", "where is"],
    ["when's", "when is"],
    ["who's", "who is"],
    ["why's", "why is"],
    ["here's", "here is"],
    ["let's", "let us"],
    ["you'll", "you will"],
    ["they'll", "they will"],
    ["it'll", "it will"],
    ["we'll", "we will"],
    ["i'll", "I will"],
    ["i'm", "I am"],
    ["you're", "you are"],
    ["they're", "they are"],
    ["we're", "we are"],
    ["he's", "he is"],
    ["she's", "she is"],
    ["it's", "it is"],
    ["i've", "I have"],
    ["you've", "you have"],
    ["we've", "we have"],
    ["they've", "they have"],
    ["i'd", "I would"],
    ["you'd", "you would"],
    ["he'd", "he would"],
    ["she'd", "she would"],
    ["it'd", "it would"],
    ["we'd", "we would"],
    ["they'd", "they would"],
    ["y'all", "you all"]
  ], NOT_GUESSED = ["ill", "shed", "wed", "its", "hed", "hes", "lets", "were", "id"];
  function straight(word) {
    return replace(word, "’", "'");
  }
  function without_apostrophe(word) {
    return joinText(filter(chars(word), (c) => !equal(c, "'")));
  }
  function like(word, shape) {
    let letters = collect(filter(chars(shape), (c) => is_alphabetic(c)));
    if (len(letters) > 1 && iter(letters).all((c) => is_uppercase(c)))
      return word.toUpperCase();
    if (is_some_and(first(letters), (c) => is_uppercase(c))) {
      let chars2 = chars(word);
      return map(chars2.next(), (c) => joinText(chars(c.toUpperCase()).chain(chars2))) ?? [];
    }
    return word;
  }
  function fix_word(core, options) {
    let lower = straight(core).toLowerCase();
    if (options.expand || options.apostrophes) {
      let spelled = clone(lower);
      {
        let value1, with_;
        if (!contains(lower, "'") && !contains(NOT_GUESSED, as_str(lower)) && (value1 = find(iter(CONTRACTIONS), (arg2) => {
          let with_ = arg2[0];
          return equal(without_apostrophe(with_), lower);
        }), value1 != null) && (with_ = value1[0], !0))
          spelled = with_;
      }
      {
        let value3, long;
        if (options.expand && (value3 = find(iter(CONTRACTIONS), (arg4) => {
          let with_ = arg4[0];
          return equal(with_, spelled);
        }), value3 != null) && (long = value3[1], !0))
          return like(long, core);
      }
      if (options.apostrophes && !equal(spelled, lower))
        return like(spelled, core);
    }
    return core;
  }
  function set_aside(text) {
    let out = "", spans = [], rest = text;
    {
      let value5, at;
      while ((value5 = find(rest, "`"), value5 != null) && (at = value5, !0)) {
        out += rest.slice(0, at);
        let ticks = chars(rest.slice(at, void 0)).take_while((c) => equal(c, "`")).count(), fence = repeat("`", (() => {
          if (ticks >= 3)
            return 3;
          else
            return 1;
        })()), after = rest.slice(at + len(fence), void 0);
        {
          let value6 = find(after, fence);
          if (value6 != null) {
            let end = value6;
            {
              let span = rest.slice(at, at + len(fence) + end + len(fence));
              out += `\x01${len(spans)}\x01`, spans = append(spans, span), rest = rest.slice(at + len(span), void 0);
            }
          } else if (value6 == null)
            out += rest.slice(at, void 0), rest = "";
        }
      }
    }
    return out += rest, [out, spans];
  }
  function put_back(text, spans) {
    let out = "", pieces = split(text, "\x01");
    out += pieces.next() ?? "";
    {
      let value7, index;
      while ((value7 = pieces.next(), value7 != null) && (index = value7, !0)) {
        {
          let value8 = and_then(ok(parse(index)), (i) => get(spans, i));
          if (value8 != null)
            out += value8;
          else if (value8 == null)
            out += index;
        }
        out += pieces.next() ?? "";
      }
    }
    return out;
  }
  function word_core(word) {
    let start = find(word, (c) => is_alphanumeric(c)) ?? len(word), end = map(rfind(word, (c) => is_alphanumeric(c)), (i) => i + map_or(chars(word.slice(i, void 0)).next(), 1, len_utf8)) ?? start;
    if (start >= end)
      return [word, "", ""];
    return [word.slice(0, start), word.slice(start, end), word.slice(end, void 0)];
  }
  function ends_sentence(word) {
    let trimmed = trim_end_matches(word, ['"', "'", ")", "*", "_", "~", "|"]);
    if (ends_with(trimmed, "..") || ends_with(trimmed, "…"))
      return !1;
    if (ends_with(trimmed, "?") || ends_with(trimmed, "!"))
      return !0;
    {
      let stem = strip_suffix(trimmed, ".");
      if (stem != null) {
        let letters = joinText(chars(stem).rev().take_while((c) => is_alphanumeric(c) || equal(c, ".")));
        return !(equal(chars(letters).count(), 1) && chars(letters).all((c) => is_alphabetic(c)) || contains(letters, "."));
      }
    }
    return !1;
  }
  function polish(text, options, period) {
    let value10 = set_aside(text), plain = value10[0], spans = value10[1], out = "", start = !0, pending = !1, word = "", flush = () => {
      if (is_empty(word))
        return;
      let whole = take(word, (next) => word = next);
      if (contains(whole, "\x01") || contains(whole, "://") || starts_with(whole, "www.") || starts_with(whole, "<") || starts_with(whole, ":") || starts_with(whole, "@")) {
        out += whole, start = !1, pending = !1;
        return;
      }
      let value15 = word_core(whole), lead = value15[0], core = value15[1], tail = value15[2], core16 = fix_word(core, options);
      if (options.capitals) {
        let lower = straight(core16).toLowerCase();
        if (equal(lower, "i") || starts_with(lower, "i'"))
          core16 = like(core16, "I"), core16 = `I${core16.slice(1, void 0)}`;
        if (start && !iter(options.blocked).any((b) => equal(b, lower)) && !starts_with(core16, "http")) {
          let chars2 = chars(core16);
          {
            let first = chars2.next();
            if (first != null)
              core16 = joinText(chars(first.toUpperCase()).chain(chars2));
          }
        }
      }
      out += lead, out += core16, out += tail, start = !1, pending = ends_sentence(whole);
    };
    for (let item18 of items(chars(plain))) {
      let c = item18;
      if (is_whitespace(c)) {
        if (flush(), equal(c, `
`) || pending)
          start = !0, pending = !1;
        out = append(out, c);
      } else
        word = append(word, c);
    }
    if (flush(), options.punctuate && period)
      out = collect(map(split(out, `
`), (line) => {
        let kept = line.trimEnd(), last2 = last(chars(kept)), link = is_some_and(rsplit(kept, " ").next(), (w) => contains(w, "://") || starts_with(w, "www.") || starts_with(w, "@"));
        if (is_some_and(last2, (c) => is_alphanumeric(c)) && !link)
          return `${kept}.`;
        else
          return line;
      })).join(`
`);
    return put_back(out, spans);
  }

  class Options {
    apostrophes = !1;
    expand = !1;
    capitals = !1;
    punctuate = !1;
    blocked = [];
  }

  class Polish {
    host = new Host;
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), this.host.read_all();
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $hook(_ctx, hook) {
      let value20 = filter(hook.subject.draft, (arg19) => equal(hook.hook, "message_pre_send"));
      if (value20 == null)
        return "unchanged";
      let draft = value20;
      if (this.host.boolean("off"))
        return "unchanged";
      let options = Object.assign(new Options, {
        apostrophes: this.host.boolean("apostrophes"),
        expand: this.host.boolean("expand"),
        capitals: this.host.boolean("capitals"),
        punctuate: this.host.boolean("punctuate"),
        blocked: collect(filter(map(split(this.host.string("blocked"), ","), (w) => w.trim().toLowerCase()), (w) => !is_empty(w)))
      }), chance = integer(clamp(this.host.integer("frequency"), 0, 100)), body = polish(draft.body, options, now_ms() % 100 < chance || equal(chance, 100));
      if (equal(body, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
  }
  var plugin = new Polish;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
