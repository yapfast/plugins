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

  // packages/trivia-ai/main.js
  var exports_main = {};
  __export(exports_main, {
    Job: () => Job,
    PROMPT: () => PROMPT,
    PROMPT_DEFAULT: () => PROMPT_DEFAULT,
    Trivia: () => Trivia,
    answer_of: () => answer_of,
    body: () => body,
    clock: () => clock,
    endpoint: () => endpoint,
    show: () => show
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/trivia-ai/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.trivia-ai",
    name: "Trivia AI",
    version: "1.0.2",
    description: "A message's menu row, Answer with AI, that sends the message (and as many before it as you choose) to an AI service with your own API key, then puts the answer in your composer, shows it, or sends it. The message text leaves your computer for the service you pick. A port of Equicord's TriviaAI.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/trivia-ai",
    source: "https://github.com/yapfast/plugins/tree/main/packages/trivia-ai",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: {
      capabilities: ["network", "messages.read", "servers.read", "messages.send", "storage"],
      network: ["openrouter.ai", "api.openai.com", "api.groq.com", "generativelanguage.googleapis.com", "api.mistral.ai", "api.deepseek.com", "api.together.xyz"]
    },
    menus: [{ target: "message", icon: "bot", label: "Answer with AI", action: "answer" }],
    settings: [
      { key: "api_key", type: "string", secret: !0, label: "API key", description: "Sent only to the endpoint you choose below.", default: "", max_length: 300, placeholder: "Enter API Key here for your AI endpoint." },
      { key: "model", type: "string", label: "Model", description: "AI Model to use. As the service names it, such as google/gemini-3-flash-preview on OpenRouter.", default: "google/gemini-3-flash-preview", max_length: 120, placeholder: "e.g. google/gemini-3-flash-preview, openai/gpt-5.2-chat" },
      { key: "max_tokens", type: "integer", label: "Max Tokens", description: "Maximum number of tokens in the response.", default: 500, min: 1, max: 1e6 },
      {
        key: "provider",
        type: "select",
        label: "Endpoint",
        description: "OpenAI Compatible AI Endpoint.",
        default: "openrouter",
        options: [
          { value: "openrouter", label: "OpenRouter" },
          { value: "openai", label: "OpenAI" },
          { value: "groq", label: "Groq" },
          { value: "gemini", label: "Google Gemini" },
          { value: "mistral", label: "Mistral" },
          { value: "deepseek", label: "DeepSeek" },
          { value: "together", label: "Together" }
        ]
      },
      { key: "context", type: "integer", label: "Context", description: "Number of previous messages to include as context.", default: 0, min: 0, max: 100 },
      { key: "names", type: "bool", label: "Pass Message Author Name", description: "Prepend the author's name to the message content when passing it to the AI. This can help the AI distinguish between different users in a conversation.", default: !0 },
      { key: "self_assistant", type: "bool", label: "Treat Self As Assistant", description: "When enabled, your own messages will be treated as assistant messages in the context. This causes some models to start generating fanfic.", default: !1 },
      {
        key: "mode",
        type: "select",
        label: "Mode",
        description: "How should answers be handled?",
        default: "draft",
        options: [{ value: "reply", label: "Auto Reply" }, { value: "draft", label: "Replace Chatbar Text" }, { value: "dialog", label: "Show It To Me" }]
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get;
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  function format(x, spec) {
    if (spec === "0<3")
      return String(x).padEnd(3, "0");
    if (spec === "+")
      return (x >= 0 ? "+" : "") + x;
    if (spec === "?")
      return JSON.stringify(x);
    let m = /^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(spec);
    if (!m)
      return String(x);
    let out = m[3] ? Number(x).toString(m[3] === "b" ? 2 : 16) : m[2] ? Number(x).toFixed(Number(m[2])) : String(x);
    return (m[3] === "X" ? out.toUpperCase() : out).padStart(Number(m[1]), spec.startsWith("0") ? "0" : " ");
  }
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  function decodeUtf8(a, lossy) {
    if (!a)
      return;
    let s = "";
    for (let i = 0;i < a.length; ) {
      let first = a[i++];
      if (first <= 127) {
        s += String.fromCharCode(first);
        continue;
      }
      let count = first < 194 || first > 244 ? 0 : first < 224 ? 1 : first < 240 ? 2 : 3, code = first & 127 >> count + 1, j = 0;
      while (j < count && i < a.length) {
        let b = a[i];
        if (b < 128 || b > 191)
          break;
        if (!j && (first === 224 && b < 160 || first === 237 && b > 159 || first === 240 && b < 144 || first === 244 && b > 143))
          break;
        i++, j++, code = code * 64 + (b & 63);
      }
      if (!count || j !== count) {
        if (!lossy)
          return error("invalid UTF-8");
        code = 65533;
      }
      s += String.fromCodePoint(code);
    }
    return s;
  }
  var from_utf8 = (a) => decodeUtf8(a, !1);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
  function base64_decode(s) {
    if (typeof s !== "string" || s.length % 4 === 1)
      return;
    let last = s.length;
    while (last && s[last - 1] === "=")
      last--;
    if (s.length - last > 2 || last % 4 === 1)
      return;
    let bits = 0, n = 0, i = 0, out = new Uint8Array(Math.floor(last * 3 / 4));
    for (let j = 0;j < last; j++) {
      let v = alphabet.indexOf(s[j]);
      if (v < 0)
        return;
      if (n = n << 6 | v, bits += 6, bits >= 8)
        bits -= 8, out[i++] = n >> bits & 255;
    }
    return out;
  }
  var call_send = call;
  class HttpRequest {
    constructor(method, url) {
      this.method = method, this.url = url, this.headers = [];
    }
    $with_header(name, value) {
      return this.headers.push([name, value]), this;
    }
    $with_body(value) {
      return this.body_base64 = base64_encode(value), this;
    }
    $with_upload(upload, form) {
      return this.body_upload = { upload, replacement: !1, form }, this;
    }
    $with_tag(tag) {
      return this.tag = tag, this;
    }
  }
  var http_HttpRequest_post = (url) => new HttpRequest("POST", url);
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
  function status_of(answer) {
    if (answer === "unsupported")
      return error("unsupported");
    if ("ok" in answer)
      return answer.ok.status;
    return error("denied" in answer ? answer.denied.reason : ("error" in answer) ? answer.error.message : "pending");
  }
  function body_text(answer) {
    let status = status_of(answer);
    if (answer === "unsupported" || !("ok" in answer))
      return status;
    let { bytes, body_base64 } = answer.ok;
    if (!body_base64 && bytes)
      return error("the answer was " + bytes + " bytes, more than one answer carries");
    let text = body_base64 ? from_utf8(base64_decode(body_base64)) : "";
    return typeof text === "string" ? [status, text] : error("invalid response text");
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function textarea(id, label, value) {
    return { kind: "textarea", id, text: clip(label, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/trivia-ai/main.js
  var PROMPT = "system_prompt", PROMPT_DEFAULT = `You are a helpful assistant who answers questions for the user in a concise and short way while using the least amount of words and punctuation.
Current user: {current_user}
Current time: {current_time}`;
  function endpoint(provider) {
    let value1 = provider;
    if (value1 === "openai")
      return "https://api.openai.com/v1/chat/completions";
    else if (value1 === "groq")
      return "https://api.groq.com/openai/v1/chat/completions";
    else if (value1 === "gemini")
      return "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
    else if (value1 === "mistral")
      return "https://api.mistral.ai/v1/chat/completions";
    else if (value1 === "deepseek")
      return "https://api.deepseek.com/chat/completions";
    else if (value1 === "together")
      return "https://api.together.xyz/v1/chat/completions";
    else
      return "https://openrouter.ai/api/v1/chat/completions";
  }
  function clock(ms) {
    let secs = Math.trunc(ms / 1000), value2 = [Math.trunc(secs / 86400), secs % 86400], days = value2[0], rest = value2[1], z = integer(days) + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month3;
    if (mp < 10)
      month3 = mp + 3;
    else
      month3 = mp - 9;
    let year = yoe + era * 400 + Number(month3 <= 2);
    return `${format(year, "04")}-${format(month3, "02")}-${format(day, "02")} ${format(Math.trunc(rest / 3600), "02")}:${format(Math.trunc(rest % 3600 / 60), "02")} UTC`;
  }
  function body(model, max_tokens, system, turns) {
    let messages = [{ role: "system", content: system }];
    return messages = extended(messages, map(iter(turns), (arg4) => {
      let role = arg4[0], text = arg4[1];
      return { role, content: text };
    })), { model, max_tokens, messages };
  }
  function answer_of(body5) {
    try {
      let value = requireValue(ok(json(body5))), text = requireValue(as_str(value?.choices[0]?.message?.content)).trim();
      return !is_empty(text) ? text : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function show(text2) {
    dialog(tree([row([title("Answer with AI")]), row([text(text2)])]));
  }

  class Trivia {
    host = new Host;
    room = "";
    jobs = Object.create(null);
    next = 0;
    $open_room() {
      return clone(this.room);
    }
    $start(target) {
      if (is_empty(this.$open_room()))
        return;
      if (is_empty(this.host.string("api_key").trim())) {
        toast("TriviaAI: API settings are incomplete.");
        return;
      }
      this.next += 1;
      let job = `${this.next}`;
      insert(this.jobs, clone(job), Object.assign(new Job, { room: clone(this.room), target: void 0, before: [] }));
      let room = clone(this.room);
      this.$ask("messages.get", { room, message: target }, `get:${job}`);
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $reply(tag, answer) {
      let value7 = split_once(tag, ":");
      if (value7 == null)
        return;
      let step = value7[0], job8 = value7[1];
      {
        let value9 = [step, answer];
        if (value9[0] === "get" && has(value9[1], "ok")) {
          let value = value9[1].ok;
          {
            let value10 = value;
            if (failed(value10))
              return;
            let message = value10, context = clamp(this.host.integer("context"), 0, 100), room = clone(message.room), id = clone(message.id);
            {
              let found = get_mut(this.jobs, job8);
              if (found != null)
                found.target = message;
            }
            if (context > 0)
              this.$ask("messages.history", { room, before: id, limit: context }, `history:${job8}`);
            else
              this.$send(job8);
          }
        } else if (value9[0] === "history" && has(value9[1], "ok")) {
          let value = value9[1].ok;
          {
            let before = clone(get(value, "messages")) ?? value ?? [];
            sort_by_key(before, (message) => message.at);
            {
              let found = get_mut(this.jobs, job8);
              if (found != null)
                found.before = before;
            }
            this.$send(job8);
          }
        } else if (value9[0] === "ai") {
          let answer13 = value9[1];
          this.$respond(job8, answer13);
        } else if (value9[0] === "out" && has(value9[1], "ok"))
          ;
        else if (value9[0] === "out")
          show(job8);
        else
          remove(this.jobs, job8), toast("Error getting response from AI model");
      }
    }
    $send(job) {
      let value14 = get(this.jobs, job);
      if (value14 == null)
        return;
      let found = value14, value15 = clone(found.target);
      if (value15 == null)
        return;
      let target = value15, value16 = [this.host.boolean("names"), this.host.boolean("self_assistant")], names = value16[0], mine = value16[1], turns = [];
      for (let item17 of items(iter(found.before).chain(iter_once(target)))) {
        let message = item17;
        if (is_empty(message.body.trim()))
          continue;
        let assistant = message.author.own && mine && !equal(message.id, target.id), who = message.author.display_name ?? message.author.name, text18;
        if (names && !message.author.own)
          text18 = `${who}: ${message.body}`;
        else
          text18 = clone(message.body);
        turns = append(turns, [
          (() => {
            if (assistant)
              return "assistant";
            else
              return "user";
          })(),
          text18
        ]);
      }
      if (is_empty(turns)) {
        remove(this.jobs, job), toast("Couldn't answer: that message has no text");
        return;
      }
      let me19;
      {
        let value20 = call_send("account.me", {});
        if (!failed(value20) && has(value20, "ok")) {
          let value = value20.ok;
          me19 = as_str(value?.name) ?? "the user";
        } else
          me19 = "the user";
      }
      let system = replace(replace(this.$prompt(), "{current_user}", me19), "{current_time}", clock(now_ms())), payload = body(this.host.string("model"), Math.max(this.host.integer("max_tokens"), 1), system, turns), request = http_HttpRequest_post(endpoint(this.host.string("provider"))).$with_header("Authorization", `Bearer ${this.host.string("api_key").trim()}`).$with_header("Content-Type", "application/json").$with_body(to_string(payload));
      this.$ask("http.fetch", request, `ai:${job}`);
    }
    $respond(job, answer) {
      let value21 = remove(this.jobs, job);
      if (value21 == null)
        return;
      let found = value21, text22;
      {
        let value23 = body_text(answer);
        if (!failed(value23) && (() => {
          let status = value23[0], body24 = value23[1];
          return contains(range(200, 300), status);
        })()) {
          let status = value23[0], body24 = value23[1];
          text22 = answer_of(body24);
        } else if (!failed(value23)) {
          let status = value23[0], body25 = value23[1];
          {
            let said = and_then(ok(json(body25)), (value) => map(as_str(value?.error?.message), to_owned)), said26 = otherwise(said, () => {
              if (is_empty(body25.trim()))
                return "";
              else
                return clip(body25.trim(), 160);
            });
            toast((() => {
              if (is_empty(said26))
                return `Status ${status}`;
              else
                return `Status ${status}: ${said26}`;
            })());
            return;
          }
        } else if (failed(value23)) {
          let why = value23.failure;
          toast(`Error getting response from AI model: ${why}`);
          return;
        }
      }
      let value27 = text22;
      if (value27 == null) {
        toast("No response from AI model");
        return;
      }
      let text28 = value27, room = found.room;
      {
        let value29 = as_str(this.host.string("mode"));
        if (value29 === "dialog")
          show(text28);
        else if (value29 === "reply") {
          let answer30 = this.host.ask("messages.send", { room, body: text28 }, `out:${text28}`);
          this.$delivered(answer30, text28);
        } else {
          let answer31 = this.host.ask("composer.set_draft", { room, body: text28 }, `out:${text28}`);
          this.$delivered(answer31, text28);
        }
      }
    }
    $delivered(answer, text) {
      let value32 = answer;
      if (value32 != null && has(value32, "ok") || value32 == null)
        ;
      else if (value32 != null)
        show(text);
    }
    $prompt() {
      return otherwise(this.host.get(PROMPT), () => PROMPT_DEFAULT);
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Model", [
        form(["api_key", "model"]),
        row([textarea(PROMPT, "System Prompt", this.$prompt())]),
        row([
          muted("System Prompt for the AI. Placeholders: {current_user}, {current_time} (UTC)")
        ]),
        form(["max_tokens", "provider"])
      ]);
      rows = extended(rows, group("Messages", [form(["context", "names", "self_assistant", "mode"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), set_slot("message.actions", tree([row([icon_button("answer", "bot", "Answer with AI")])]));
      return;
    }
    $answered(ctx) {
      for (let item33 of items(this.host.absorb(ctx).replies)) {
        let tag = item33[0], answer = item33[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value34;
        if (value34 = event, value34?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      {
        let value35, slot, id, subject;
        if ((value35 = input, value35?.kind === "widget") && (slot = value35.slot, !0) && (id = value35.id, !0) && (subject = value35.subject, !0) && equal(slot, "message.actions") && equal(id, "answer")) {
          this.$start(subject);
          return;
        }
      }
      {
        let value36, slot, id, value;
        if ((value36 = input, value36?.kind === "widget") && (slot = value36.slot, !0) && (id = value36.id, !0) && (value = value36.value, !0) && equal(slot, "settings.page")) {
          if (equal(id, "#opened"))
            this.$draw_page();
          else if (equal(id, PROMPT))
            this.host.put(PROMPT, value);
          return;
        }
      }
      {
        let value37, action, target;
        if ((value37 = input, value37?.kind === "menu") && (action = value37.action, !0) && (target = value37.target, !0)) {
          if (equal(action, "answer"))
            this.$start(target);
        }
      }
    }
  }

  class Job {
    room = "";
    target = void 0;
    before = [];
  }
  var plugin = new Trivia;
  register({
    activate(data) {
      plugin.$activate({}, data);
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
