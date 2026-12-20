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

  // packages/split-messages/main.js
  var exports_main = {};
  __export(exports_main, {
    Rules: () => Rules,
    SECTIONS: () => SECTIONS,
    Split: () => Split,
    cut_at: () => cut_at,
    split: () => split
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/split-messages/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.split-messages",
    name: "Split Large Messages",
    version: "1.0.1",
    description: "Sends a message that is over Discord's length limit as several, split at lines, then words, keeping code blocks fenced in every part, paced so Discord's rate limit isn't hit. A port of Equicord's and BetterDiscord's SplitLargeMessages.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/split-messages",
    source: "https://github.com/yapfast/plugins/tree/main/packages/split-messages",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    on_failure: "block",
    activation: { on: ["startup"] },
    permissions: { capabilities: ["messages.intercept", "messages.send", "messages.send.background", "messages.attach"] },
    settings: [
      { key: "limit", type: "integer", label: "Characters per message", description: "2000 for most accounts, 4000 with Nitro.", default: 2000, min: 100, max: 4000 },
      { key: "split_at", type: "select", label: "Split at", default: "lines", options: [{ value: "lines", label: "Newlines" }, { value: "words", label: "Spaces" }, { value: "anywhere", label: "Strict character limit" }], description: "Prefer this boundary when splitting a message." },
      { key: "leave_gaps", type: "bool", label: "Leave gaps when splitting on an empty line", description: "A part that starts or ends on an empty line keeps it (as ** **).", default: !1, when: { enable: { setting: "split_at", is: "lines" } } },
      { key: "fences", type: "bool", label: "Close and reopen code blocks across parts", default: !0 },
      { key: "numbered", type: "bool", label: "Number the parts (1/3)", default: !1 },
      { key: "delay", type: "slider", label: "Seconds between parts", description: "Minimum delay between each chunk. Discord takes five messages in five seconds.", default: 1, min: 0.5, max: 10, step: 0.5 },
      { key: "most", type: "integer", label: "Most parts", description: "0 for no limit, as the original.", default: 0, min: 0, max: 50 },
      { key: "over_most", type: "select", label: "A message that needs more parts", description: "Sent whole, and Yapfast says it is too long; or the first parts are sent and the rest is dropped.", default: "whole", options: [{ value: "whole", label: "Send it whole" }, { value: "drop", label: "Send the first parts" }], when: { enable: { setting: "most", not: 0 } } },
      { key: "txt_after", type: "integer", label: "Send as a .txt file after this many characters", description: "0 for never. A longer message goes as one message.txt file instead of parts.", default: 0, min: 0, max: 1e6 }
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var pop_front = (x) => x.shift();
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x)), char_indices = (x) => {
    let i = 0;
    return iter(Array.from(x, (c) => {
      let pair = [i, c];
      return i += c.length, pair;
    }));
  }, char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_at = (x, n) => [x.slice(0, n), x.slice(n)];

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

  // packages/split-messages/main.js
  var SECTIONS = [
    ["Splitting", ["limit", "split_at", "leave_gaps", "fences", "numbered"]],
    ["Sending", ["delay", "most", "over_most", "txt_after"]]
  ];
  function cut_at(text, room, rules) {
    let chars = collect(char_indices(text));
    if (len(chars) <= room)
      return len(text);
    let hard = chars[room][0], window = text.slice(0, hard);
    if (rules.lines) {
      let value1, at;
      if ((value1 = filter(rfind(window, `
`), (at) => at > Math.trunc(hard / 3)), value1 != null) && (at = value1, !0))
        return at + 1;
    }
    if (rules.lines || rules.words) {
      let value2, at;
      if ((value2 = filter(rfind(window, is_whitespace), (at) => at > Math.trunc(hard / 3)), value2 != null) && (at = value2, !0))
        return at + 1;
    }
    return hard;
  }
  function split(text, rules) {
    if (chars(text).count() <= rules.limit)
      return [text];
    let reserve = (() => {
      if (rules.numbered)
        return 10;
      else
        return 0;
    })() + (() => {
      if (rules.fences)
        return 24;
      else
        return 0;
    })() + (() => {
      if (rules.gaps)
        return 12;
      else
        return 0;
    })(), room = Math.max(saturating_sub(rules.limit, reserve), 1), parts = [], rest = text, open_fence = void 0;
    while (!is_empty(rest)) {
      let at = cut_at(rest, room, rules), value3 = split_at(rest, at), piece = value3[0], after = value3[1], part = "";
      {
        let fence = open_fence;
        if (fence != null)
          part += fence, part = append(part, `
`);
      }
      if (rules.gaps && rules.lines && starts_with(piece, `
`))
        part += "** **";
      if (part += trim_end_matches(piece, `
`), rules.gaps && rules.lines && ends_with(piece, `

`) && !is_empty(after))
        part += `
** **`;
      if (rules.fences) {
        let fence = clone(open_fence);
        for (let item5 of items(lines(piece))) {
          let line6 = item5.trimStart();
          {
            let language = strip_prefix(line6, "```");
            if (language != null)
              fence = (() => {
                let value8 = fence;
                if (value8 != null)
                  return;
                else if (value8 == null)
                  return `\`\`\`${language.trim()}`;
              })();
          }
        }
        if (fence != null && !is_empty(after))
          part += "\n```";
        open_fence = fence;
      }
      parts = append(parts, part), rest = after;
    }
    if (rules.numbered) {
      let total = len(parts);
      for (let item9 of items(iter(parts).enumerate())) {
        let index = item9[0], part = item9[1];
        part = trim_end_matches(part, " "), part += ` (${index + 1}/${total})`;
      }
    }
    return parts;
  }

  class Split {
    host = new Host;
    queue = [];
    $rules() {
      let at = this.host.string("split_at");
      return Object.assign(new Rules, {
        limit: integer(clamp(this.host.integer("limit"), 100, 4000)),
        lines: equal(at, "lines"),
        words: equal(at, "words"),
        fences: this.host.boolean("fences"),
        numbered: this.host.boolean("numbered"),
        gaps: this.host.boolean("leave_gaps")
      });
    }
    $send_next() {
      {
        let value10, room, body;
        if ((value10 = pop_front(this.queue), value10 != null) && (room = value10[0], !0) && (body = value10[1], !0))
          post("messages.send", { room, body });
      }
      if (!is_empty(this.queue))
        this.$schedule();
    }
    $schedule() {
      let seconds = clamp(this.host.number("delay"), 0.5, 30);
      post("timers.after", { interval_ms: integer(Math.round(seconds * 1000)), tag: "next-part" });
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS);
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $timer(_ctx, tag) {
      if (equal(tag, "next-part") && !is_empty(this.queue))
        this.$send_next();
      return;
    }
    $hook(_ctx, hook) {
      let value12 = filter(hook.subject.draft, (arg11) => equal(hook.hook, "message_pre_send"));
      if (value12 == null)
        return "unchanged";
      let draft = value12, txt_after = integer(Math.max(this.host.integer("txt_after"), 0));
      if (txt_after > 0 && chars(draft.body).count() > txt_after)
        return post("messages.send", {
          room: draft.room,
          body: "",
          attachments: [{ name: "message.txt", bytes_base64: base64_encode(as_bytes(draft.body)) }]
        }), { block: { reason: "Sent as a .txt file" } };
      let trimmed = draft.body.trimStart(), silent = filter(strip_prefix(trimmed, "@silent"), (rest) => is_empty(rest) || starts_with(rest, is_whitespace)), rules = this.$rules(), text13;
      {
        let value14 = silent;
        if (value14 != null) {
          let rest = value14;
          rules.limit = Math.max(saturating_sub(rules.limit, len("@silent ")), 1), text13 = rest.trimStart();
        } else if (value14 == null)
          text13 = as_str(draft.body);
      }
      let parts = split(text13, rules);
      if (silent != null)
        for (let item15 of items(parts)) {
          let part = item15;
          part = `@silent ${part}`;
        }
      let most = integer(Math.max(this.host.integer("most"), 0));
      if (len(parts) < 2)
        return "unchanged";
      if (most > 0 && len(parts) > most) {
        if (!equal(this.host.string("over_most"), "drop"))
          return "unchanged";
        truncate(parts, most);
      }
      let parts16 = iter(parts), first = parts16.next() ?? "", was_empty = is_empty(this.queue);
      if (this.queue = extended(this.queue, map(parts16, (part) => [clone(draft.room), part])), was_empty)
        this.$schedule();
      return { changed: { draft: Object.assign(clone(draft), { body: first }) } };
    }
  }

  class Rules {
    limit = 0;
    lines = !1;
    words = !1;
    fences = !1;
    numbered = !1;
    gaps = !1;
  }
  var plugin = new Split;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
