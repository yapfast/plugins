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

  // packages/more-commands/main.js
  var exports_main = {};
  __export(exports_main, {
    FACES: () => FACES,
    MORSE: () => MORSE,
    More: () => More,
    freaky: () => freaky,
    morse: () => morse,
    options: () => options,
    spongebob: () => spongebob,
    time: () => time,
    uwuify: () => uwuify
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/more-commands/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.more-commands",
    name: "More Commands",
    version: "1.0.1",
    description: "Slash commands for dice, coins, choices, a magic 8-ball, random numbers, cat and dog pictures, text transforms, mock, uwu, Morse code, script letters, kaomoji faces, word counts and the time. A port of Equicord's MoreCommands.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/more-commands",
    source: "https://github.com/yapfast/plugins/tree/main/packages/more-commands",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: [
        "command"
      ]
    },
    permissions: {
      capabilities: [
        "messages.intercept",
        "messages.send",
        "network"
      ],
      network: [
        "api.thecatapi.com",
        "api.thedogapi.com"
      ]
    },
    commands: [
      {
        name: "choose",
        description: "Pick one of several options at random",
        options: [
          {
            name: "choices",
            type: "string",
            required: !0,
            description: "Options separated by commas"
          }
        ]
      },
      {
        name: "rolldice",
        description: "Roll one or more dice",
        options: [
          {
            name: "sides",
            type: "integer",
            description: "Sides on each die, 6 if left out"
          },
          {
            name: "count",
            type: "integer",
            description: "How many dice, 1 if left out"
          }
        ]
      },
      {
        name: "flipcoin",
        description: "Flip a coin"
      },
      {
        name: "ask",
        description: "Ask a yes or no question and get an answer",
        options: [
          {
            name: "question",
            type: "string",
            required: !0
          }
        ]
      },
      {
        name: "randomanimal",
        description: "Send a random animal picture",
        options: [
          {
            name: "animal",
            type: "choice",
            required: !0,
            choices: [
              "cat",
              "dog"
            ]
          }
        ]
      },
      {
        name: "randomnumber",
        description: "A random whole number between two values",
        options: [
          {
            name: "min",
            type: "integer",
            required: !0
          },
          {
            name: "max",
            type: "integer",
            required: !0
          }
        ]
      },
      {
        name: "transform",
        description: "Change the case of some text, repeat it or reverse it",
        options: [
          {
            name: "text",
            type: "string",
            required: !0
          },
          {
            name: "how",
            type: "choice",
            description: "What to do to it",
            choices: [
              "lowercase",
              "uppercase",
              "reverse",
              "spongebob",
              "same"
            ]
          },
          {
            name: "repeat",
            type: "integer",
            description: "How many times to say it"
          }
        ]
      },
      {
        name: "wordcount",
        description: "Count the words and letters in some text",
        options: [
          {
            name: "text",
            type: "string",
            required: !0
          }
        ]
      },
      {
        name: "gettime",
        description: "What time it is in UTC",
        options: [
          {
            name: "hours",
            type: "integer",
            description: "Hours from UTC to show it in"
          }
        ]
      },
      {
        name: "ping",
        description: "Answers Pong!, only to you"
      },
      {
        name: "echo",
        description: "Shows a line only to you",
        options: [
          {
            name: "message",
            type: "string",
            required: !1,
            description: "What to show"
          }
        ]
      },
      {
        name: "lenny",
        description: "Sends a message with a lenny face",
        options: [
          {
            name: "message",
            type: "string",
            required: !1,
            description: "Said before the face"
          }
        ]
      },
      {
        name: "mock",
        description: "Sends text in mOcKiNg case",
        options: [
          {
            name: "message",
            type: "string",
            required: !0,
            description: "The text to mock"
          }
        ]
      },
      {
        name: "slap",
        description: "Slaps someone or something with a large trout",
        options: [
          {
            name: "victim",
            type: "string",
            required: !0,
            description: "Who or what to slap"
          }
        ]
      },
      {
        name: "freaky",
        description: "Sends text in flowing script letters",
        options: [
          {
            name: "message",
            type: "string",
            required: !1,
            description: "The text, freaky when empty"
          }
        ]
      },
      {
        name: "morse",
        description: "Turns text into Morse code, or Morse code back into text",
        options: [
          {
            name: "text",
            type: "string",
            required: !0,
            description: "Text, or dots and dashes with / between words"
          }
        ]
      },
      {
        name: "uwuify",
        description: "Sends text the uwu way",
        options: [
          {
            name: "message",
            type: "string",
            required: !0,
            description: "The text to uwuify"
          }
        ]
      },
      {
        name: "face",
        description: "Sends a kaomoji face",
        options: [
          {
            name: "face",
            type: "string",
            required: !0,
            description: "Which face",
            choices: [
              "dissatisfaction",
              "smug",
              "happy",
              "crying",
              "angry",
              "anger",
              "joy",
              "blush",
              "confused",
              "sleeping",
              "laughing",
              "giving",
              "peace",
              "ending",
              "uwu",
              "comfy",
              "lovehappy",
              "loveee",
              "give",
              "lovegive",
              "music",
              "stars",
              "lovegiving",
              "lenny"
            ]
          },
          {
            name: "message",
            type: "string",
            required: !1,
            description: "Said before the face"
          }
        ]
      }
    ],
    settings: [
      {
        key: "freaky_ending",
        type: "bool",
        label: "Add Freaky Ending",
        description: "Add 👅 or ❤️ at the end",
        default: !1
      },
      {
        key: "uwu_every",
        type: "bool",
        label: "Uwu Every Message",
        description: "Make every single message uwuified (messages with code blocks are left alone)",
        default: !1
      },
      {
        key: "send",
        type: "bool",
        label: "Send Answers",
        description: "Send the answer to the conversation. Off shows it only to you.",
        default: !0
      },
      {
        key: "ball",
        type: "list",
        label: "Ask answers",
        description: "Answers for /ask: one is picked at random.",
        max_rows: 256,
        fields: [{ key: "answer", type: "string", label: "Answer", max_length: 256, placeholder: "Ask again later." }],
        default: [
          { answer: "Yes." },
          { answer: "No." },
          { answer: "Maybe." },
          { answer: "Definitely." },
          { answer: "Not a chance." },
          { answer: "Ask again later." },
          { answer: "It looks that way." },
          { answer: "Doubtful." }
        ]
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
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
  var rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)), is_alphabetic = (x) => /^\p{L}$/u.test(char(x)), is_uppercase = (x) => /^\p{Lu}$/u.test(char(x));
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
  var http_HttpRequest_get = (url) => new HttpRequest("GET", url);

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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }
  function notice(text69) {
    post("ui.notice", { text: clip(text69, 2000) });
  }

  // packages/more-commands/main.js
  function spongebob(text) {
    let upper = !1;
    return joinText(map(chars(text), (c) => {
      if (is_alphabetic(c))
        if (upper = !upper, upper)
          return c.toLowerCase()[0] ?? c;
        else
          return c.toUpperCase()[0] ?? c;
      else
        return c;
    }));
  }
  function freaky(text) {
    return joinText(map(chars(text), (c) => {
      let value1 = c;
      if (value1 >= "a" && value1 <= "z")
        return from_u32(120042 + (integer(c) - integer("a"))) ?? c;
      else if (value1 >= "A" && value1 <= "Z")
        return from_u32(120016 + (integer(c) - integer("A"))) ?? c;
      else
        return c;
    }));
  }
  var MORSE = [
    ["a", ".-"],
    ["b", "-..."],
    ["c", "-.-."],
    ["d", "-.."],
    ["e", "."],
    ["f", "..-."],
    ["g", "--."],
    ["h", "...."],
    ["i", ".."],
    ["j", ".---"],
    ["k", "-.-"],
    ["l", ".-.."],
    ["m", "--"],
    ["n", "-."],
    ["o", "---"],
    ["p", ".--."],
    ["q", "--.-"],
    ["r", ".-."],
    ["s", "..."],
    ["t", "-"],
    ["u", "..-"],
    ["v", "...-"],
    ["w", ".--"],
    ["x", "-..-"],
    ["y", "-.--"],
    ["z", "--.."],
    ["0", "-----"],
    ["1", ".----"],
    ["2", "..---"],
    ["3", "...--"],
    ["4", "....-"],
    ["5", "....."],
    ["6", "-...."],
    ["7", "--..."],
    ["8", "---.."],
    ["9", "----."]
  ];
  function morse(text) {
    if (chars(text).all((c) => (() => {
      let value2 = c;
      if (value2 === "." || value2 === "-" || value2 === " " || value2 === "/")
        return !0;
      else
        return !1;
    })()) && contains(text, [".", "-"]))
      return collect(map(split(text, "/"), (word) => joinText(map(split_whitespace(word), (code) => map_or(find(iter(MORSE), (arg4) => {
        let known = arg4[1];
        return equal(known, code);
      }), "?", (arg3) => arg3[0]))))).join(" ").trim();
    else
      return collect(filter(map(split_whitespace(text), (word) => collect(chars(word).filter_map((c) => map(find(iter(MORSE), (arg6) => {
        let known = arg6[0];
        return equal(known, c.toLowerCase());
      }), (arg5) => arg5[1]))).join(" ")), (word) => !is_empty(word))).join(" / ");
  }
  function uwuify(text, face) {
    let said = collect(map(split(text, " "), (word) => {
      if (starts_with(word, "http") || starts_with(word, "<") || starts_with(word, ":") || starts_with(word, "@"))
        return word;
      let chars2 = collect(chars(word)), out = "";
      for (let item7 of items(iter(chars2).enumerate())) {
        let at = item7[0], c = item7[1];
        {
          let value8 = c;
          if (value8 === "r" || value8 === "l")
            out = append(out, "w");
          else if (value8 === "R" || value8 === "L")
            out = append(out, "W");
          else if ((value8 === "n" || value8 === "N") && (() => is_some_and(get(chars2, at + 1), (next) => contains("aeoAEO", next)))())
            out = append(out, c), out = append(out, (() => {
              if (is_uppercase(c))
                return "Y";
              else
                return "y";
            })());
          else
            out = append(out, c);
        }
      }
      return out;
    })).join(" ");
    if (is_empty(said.trim()))
      return said;
    else
      return `${said} ${face}`;
  }
  var FACES = [
    ["dissatisfaction", "＞﹏＜"],
    ["smug", "ಠ_ಠ"],
    ["happy", "ヽ(´▽`)/"],
    ["crying", "ಥ_ಥ"],
    ["angry", "ヽ(｀Д´)ﾉ"],
    ["anger", "ヽ(ｏ`皿′ｏ)ﾉ"],
    ["joy", "<(￣︶￣)>"],
    ["blush", "૮ ˶ᵔ ᵕ ᵔ˶ ა"],
    ["confused", "(•ิ_•ิ)?"],
    ["sleeping", "(ᴗ_ᴗ)"],
    ["laughing", "o(≧▽≦)o"],
    ["giving", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧"],
    ["peace", "✌(◕‿-)✌"],
    ["ending", "Ꮺ ָ࣪ ۰ ͙⊹"],
    ["uwu", "(>⩊<)"],
    ["comfy", "(─‿‿─)♡"],
    ["lovehappy", "(*≧ω≦*)"],
    ["loveee", "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)"],
    ["give", "(ノ= ⩊ = )ノ"],
    ["lovegive", "ღゝ◡╹)ノ♡"],
    ["music", "(￣▽￣)/♫•¨•.¸¸♪"],
    ["stars", ".\uD81A\uDD54 ݁ ˖๋ ࣭ ⭑"],
    ["lovegiving", "⸜(｡˃ ᵕ ˂ )⸝♡"],
    ["lenny", "( ͡° ͜ʖ ͡°)"]
  ];
  function options(list) {
    return collect(filter(map(split(list, ","), (part) => part.trim()), (part) => !is_empty(part)));
  }
  function time(ms, offset) {
    let secs = integer(Math.trunc(ms / 1000)) + offset * 3600, day = rem_euclid(secs, 86400), zone9;
    if (equal(offset, 0))
      zone9 = "UTC";
    else
      zone9 = `UTC${format(offset, "+")}`;
    return `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc(day % 3600 / 60), "02")}:${format(day % 60, "02")} ${zone9}`;
  }

  class More {
    host = new Host;
    state = 0;
    asked = 0;
    $face() {
      let ENDINGS = ["uwu", "owo", ":3", "(>⩊<)", "x3", "rawr"];
      return ENDINGS[integer(this.$random(integer(len(ENDINGS))))];
    }
    $random(below) {
      if (equal(this.state, 0))
        this.state = now_ms() | 1;
      return this.state ^= this.state << 13, this.state ^= this.state >> 7, this.state ^= this.state << 17, (this.state >>> 0) % Math.max(below, 1);
    }
    $answer(room, text) {
      if (this.host.boolean("send") && !is_empty(room))
        return post("messages.send", { room, body: text }), "none";
      else
        return { notice: { text } };
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      return;
    }
    $hook(_ctx, hook) {
      let value11 = filter(hook.subject.draft, (arg10) => equal(hook.hook, "message_pre_send") && this.host.boolean("uwu_every"));
      if (value11 == null)
        return "unchanged";
      let draft = value11;
      if (is_empty(draft.body.trim()) || contains(draft.body, "```"))
        return "unchanged";
      let face = this.$face();
      return { changed: { draft: Object.assign(clone(draft), { body: uwuify(draft.body, face) }) } };
    }
    $answered(ctx) {
      for (let item12 of items(this.host.absorb(ctx).replies)) {
        let tag = item12[0], answer = item12[1], value13 = strip_prefix(tag, "animal:");
        if (value13 == null)
          continue;
        let room = value13, found14;
        {
          let value15 = body_text(answer);
          if (!failed(value15) && value15[0] === 200) {
            let body = value15[1];
            found14 = and_then(ok(json(body)), (v) => map(as_str(v[0]?.url), to_owned));
          } else
            found14 = void 0;
        }
        {
          let value16 = found14;
          if (value16 != null && (() => {
            let url = value16;
            return saturating_sub(now_ms(), this.asked) > 4500;
          })())
            notice(`The picture came too late to send for you; here it is to paste: ${value16}`);
          else if (value16 != null) {
            let url = value16;
            {
              let reply = this.$answer(room, url);
              {
                let value17, text;
                if ((value17 = reply, value17?.variant === "Notice") && (text = value17.data, !0))
                  notice(text);
              }
            }
          } else if (value16 == null)
            toast("Couldn't get a picture: the service didn't answer");
        }
      }
    }
    $command(_ctx, command) {
      try {
        let room = clone(command.room) ?? "", text18;
        {
          let value19 = as_str(command.name);
          if (value19 === "choose") {
            let choices = options(requireValue(command.options.choices));
            if (len(choices) < 2)
              return { failed: { message: "Give at least two options, separated by commas" } };
            let pick = integer(this.$random(integer(len(choices))));
            text18 = `I choose: ${choices[pick]}`;
          } else if (value19 === "rolldice") {
            let sides = integer(clamp(command.options.sides ?? 6, 2, 1e6)), count = Math.min(integer(Math.max(command.options.count ?? 1, 1)), 400), rolls = collect(map(range(0, count), (arg20) => this.$random(sides) + 1));
            if (equal(count, 1))
              text18 = `\uD83C\uDFB2 Rolled a d${sides}: ${rolls[0]}`;
            else
              text18 = `\uD83C\uDFB2 Rolled ${count}d${sides}: ${collect(map(iter(rolls), to_string)).join(", ")} (total ${iter(rolls).sum()})`;
          } else if (value19 === "flipcoin")
            text18 = (() => {
              if (equal(this.$random(2), 0))
                return "\uD83E\uDE99 Heads";
              else
                return "\uD83E\uDE99 Tails";
            })();
          else if (value19 === "ask") {
            let question = requireValue(command.options.question), answers = collect(filter(map(iter(this.host.rows("ball")), (row) => field(row, "answer").trim()), (a) => !is_empty(a)));
            if (is_empty(answers))
              return { failed: { message: "There are no answers in the settings" } };
            let pick = integer(this.$random(integer(len(answers))));
            text18 = `\uD83C\uDFB1 ${question}
${answers[pick]}`;
          } else if (value19 === "randomnumber") {
            let value21 = [command.options.min ?? 0, command.options.max ?? 100], a = value21[0], b = value21[1], value22 = [Math.min(a, b), Math.max(a, b)], low = value22[0], high = value22[1], span = integer(high - low + 1);
            text18 = `\uD83D\uDD22 ${low + integer(this.$random(span))}`;
          } else if (value19 === "transform") {
            let text = requireValue(command.options.text), one23;
            {
              let value24 = command.options.how ?? "same";
              if (value24 === "lowercase")
                one23 = text.toLowerCase();
              else if (value24 === "uppercase")
                one23 = text.toUpperCase();
              else if (value24 === "reverse")
                one23 = joinText(chars(text).rev());
              else if (value24 === "spongebob")
                one23 = spongebob(text);
              else
                one23 = text;
            }
            let times = Math.min(integer(Math.max(command.options.repeat ?? 1, 1)), 2000), out = Array.from({ length: times }, () => as_str(one23)).join(" ");
            if (chars(out).count() > 1900)
              out = joinText(chars(out).take(1900));
            text18 = out;
          } else if (value19 === "ping")
            return { notice: { text: "Pong!" } };
          else if (value19 === "echo")
            return { notice: { text: command.options.message ?? "" } };
          else if (value19 === "lenny")
            text18 = `${command.options.message ?? ""} ( ͡° ͜ʖ ͡°)`.trim();
          else if (value19 === "mock")
            text18 = spongebob(requireValue(command.options.message));
          else if (value19 === "slap")
            text18 = `*slaps ${requireValue(command.options.victim)} around a bit with a large trout*`;
          else if (value19 === "freaky") {
            let said = filter(map(command.options.message, trim), (m) => !is_empty(m)) ?? "freaky", out = freaky(said);
            if (this.host.boolean("freaky_ending"))
              out += (() => {
                if (equal(this.$random(4), 0))
                  return " \uD83D\uDC45";
                else
                  return " ❤️";
              })();
            text18 = out;
          } else if (value19 === "morse") {
            let out = morse(requireValue(command.options.text));
            if (is_empty(out))
              return { failed: { message: "Nothing in that has a Morse code" } };
            text18 = out;
          } else if (value19 === "uwuify") {
            let face = this.$face();
            text18 = uwuify(requireValue(command.options.message), face);
          } else if (value19 === "face") {
            let name = command.options.face ?? "happy", face = map_or(find(iter(FACES), (arg26) => {
              let known = arg26[0];
              return equal(known, name);
            }), "ヽ(´▽`)/", (arg25) => arg25[1]);
            text18 = `${command.options.message ?? ""} ${face}`.trim();
          } else if (value19 === "wordcount") {
            let text = requireValue(command.options.text);
            text18 = `${split_whitespace(text).count()} words, ${filter(chars(text), (c) => is_alphanumeric(c)).count()} letters`;
          } else if (value19 === "gettime")
            text18 = time(now_ms(), clamp(command.options.hours ?? 0, -12, 14));
          else if (value19 === "randomanimal") {
            let host27;
            if (equal(command.options.animal, "dog"))
              host27 = "api.thedogapi.com";
            else
              host27 = "api.thecatapi.com";
            let request = http_HttpRequest_get(`https://${host27}/v1/images/search`);
            this.asked = now_ms();
            {
              let answer = this.host.ask("http.fetch", request, `animal:${room}`);
              if (answer != null)
                this.$answered_now(`animal:${room}`, answer);
            }
            return "none";
          } else
            return { failed: { message: `Unknown command ${value19}` } };
        }
        return this.$answer(room, text18);
      } catch (error) {
        return propagate(error);
      }
    }
    $answered_now(tag, answer) {
      let value29 = strip_prefix(tag, "animal:");
      if (value29 == null)
        return;
      let room = value29;
      {
        let value30, body, value31, url, value32, text;
        if ((value30 = body_text(answer), !failed(value30) && value30[0] === 200) && (body = value30[1], !0) && (value31 = and_then(ok(json(body)), (v) => map(as_str(v[0]?.url), to_owned)), value31 != null) && (url = value31, !0) && (value32 = this.$answer(room, url), value32?.variant === "Notice") && (text = value32.data, !0))
          notice(text);
      }
    }
  }
  var plugin = new More;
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
    }
  });
})();
