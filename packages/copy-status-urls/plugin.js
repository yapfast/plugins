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

  // packages/copy-status-urls/main.js
  var exports_main = {};
  __export(exports_main, {
    CopyLinks: () => CopyLinks,
    Link: () => Link,
    Sources: () => Sources,
    gather: () => gather,
    links_in: () => links_in,
    service: () => service
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/copy-status-urls/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copy-status-urls",
    name: "Copy Status URLs",
    version: "1.0.1",
    description: "A row in a person's menu that copies the links of what they're doing: their stream's address and the links in their custom status and activity, and, when you turn them on, their connected accounts' pages and the links in their bio. One link is copied at once; several are listed to copy one or all. A port of Equicord's CopyStatusUrls.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copy-status-urls",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copy-status-urls",
    script: "plugin.js",
    limits: { memory_pages: 32 },
    activation: { on: ["menu"] },
    permissions: { capabilities: ["clipboard.write", "people.read"] },
    menus: [{ target: "user", label: "Copy status links", icon: "copy", action: "copy" }],
    settings: [
      { key: "streams", type: "bool", label: "A stream's address", description: "Twitch or YouTube, when they're streaming.", default: !0 },
      { key: "status_text", type: "bool", label: "Links in their custom status and activity", default: !0 },
      { key: "connections", type: "bool", label: "Their connected accounts' pages", default: !1 },
      { key: "bio", type: "bool", label: "Links in their bio", default: !1 },
      { key: "one_copy", type: "bool", label: "Copy a single link at once", description: "Off, even one link is shown in a list first.", default: !0 },
      { key: "toast", type: "bool", label: "Say what was copied", default: !0 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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

  // packages/copy-status-urls/main.js
  function links_in(text) {
    let out = [];
    for (let item2 of items(split(text, (c) => is_whitespace(c) || (() => {
      let value1 = c;
      if (value1 === "<" || value1 === ">" || value1 === '"' || value1 === "`" || value1 === "|")
        return !0;
      else
        return !1;
    })()))) {
      let word = item2, value3 = iter(["https://", "http://", "www."]).filter_map((p) => find(word, p)).min();
      if (value3 == null)
        continue;
      let start4 = value3, link = word.slice(start4, void 0);
      while (!0) {
        let before = link;
        link = trim_end_matches(link, [".", ",", ";", ":", "!", "?", "*", "_", "~", "'"]);
        for (let item5 of items([
          ["(", ")"],
          ["[", "]"],
          ["{", "}"]
        ])) {
          let open = item5[0], close = item5[1];
          if (ends_with(link, close) && matches(link, close).count() > matches(link, open).count())
            link = link.slice(0, len(link) - 1);
        }
        if (equal(link, before))
          break;
      }
      let host = trim_start_matches(trim_start_matches(link, "https://"), "http://");
      if (len(host) < 3 || !contains(host, "."))
        continue;
      let url6;
      if (starts_with(link, "www."))
        url6 = `https://${link}`;
      else
        url6 = link;
      if (!contains(out, url6))
        out = append(out, url6);
    }
    return out;
  }
  function gather(profile, status, sources) {
    let out = [], add = (url, from) => {
      if (!iter(out).any((link) => equal(link.url, url)))
        out = append(out, Object.assign(new Link, { url, from }));
    };
    {
      let value7, status8;
      if (sources.status && (value7 = status, value7 != null) && (status8 = value7, !0))
        for (let item9 of items(links_in(status8)))
          add(item9, "Custom status");
    }
    for (let item10 of items(iter(as_array(profile?.activities)))) {
      let activity = item10, name = as_str(activity?.name) ?? "Activity";
      {
        let value11, url;
        if (sources.streams && (value11 = filter(as_str(activity?.url), (url) => starts_with(url, "https://") || starts_with(url, "http://")), value11 != null) && (url = value11, !0))
          add(url, `${name} stream`);
      }
      if (sources.status)
        for (let item12 of items(["details", "state"])) {
          let key = item12;
          for (let item13 of items(links_in(as_str(activity[key]) ?? "")))
            add(item13, clone(name));
        }
    }
    if (sources.connections)
      for (let item14 of items(iter(as_array(profile?.connections)))) {
        let connection = item14;
        {
          let value15, url;
          if ((value15 = filter(as_str(connection?.url), (url) => starts_with(url, "https://") || starts_with(url, "http://")), value15 != null) && (url = value15, !0))
            add(url, service(as_str(connection?.kind) ?? ""));
        }
      }
    if (sources.bio)
      for (let item16 of items(links_in(as_str(profile?.bio) ?? "")))
        add(item16, "Bio link");
    return out;
  }
  function service(kind) {
    let value17 = as_str(kind.toLowerCase());
    if (value17 === "")
      return "Connected account";
    else if (value17 === "github")
      return "GitHub";
    else if (value17 === "youtube")
      return "YouTube";
    else if (value17 === "twitch")
      return "Twitch";
    else if (value17 === "tiktok")
      return "TikTok";
    else if (value17 === "xbox")
      return "Xbox";
    else if (value17 === "playstation" || value17 === "playstation-stg")
      return "PlayStation";
    else if (value17 === "leagueoflegends")
      return "League of Legends";
    else {
      let other = value17;
      {
        let letters = chars(other);
        return map(letters.next(), (first) => joinText(chars(first.toUpperCase()).chain(letters))) ?? "";
      }
    }
  }

  class Link {
    url = "";
    from = "";
  }

  class Sources {
    streams = !1;
    status = !1;
    connections = !1;
    bio = !1;
  }

  class CopyLinks {
    host = new Host;
    person = "";
    status = void 0;
    offered = [];
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("What to copy", [form(["streams", "status_text", "connections", "bio"])]);
      rows = extended(rows, group("Copying", [form(["one_copy", "toast"])])), set_slot("settings.page", tree(rows));
    }
    $sources() {
      return Object.assign(new Sources, {
        streams: this.host.boolean("streams"),
        status: this.host.boolean("status_text"),
        connections: this.host.boolean("connections"),
        bio: this.host.boolean("bio")
      });
    }
    $start(person) {
      this.person = person, this.status = void 0;
      {
        let answer = this.host.ask("people.members", {}, "members");
        if (answer != null)
          this.$reply("members", answer);
      }
      {
        let answer = this.host.ask("people.profile", { person }, "profile");
        if (answer != null)
          this.$reply("profile", answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value20 = tag;
        if (value20 === "members") {
          let wanted = discord_id(this.person) ?? this.person;
          {
            let value21, members;
            if ((value21 = answer, has(value21, "ok") && Array.isArray(value21.ok)) && (members = value21.ok, !0))
              this.status = iter(members).find_map((member) => {
                try {
                  let id = requireValue(otherwise(as_str(member?.id), () => as_str(member?.person)));
                  return requireValue(equal(discord_id(id) ?? id, wanted) ? (() => map(as_str(member?.activity), to_owned))() : void 0);
                } catch (error) {
                  return propagate(error);
                }
              });
          }
        } else if (value20 === "profile") {
          let profile22;
          {
            let value23 = answer;
            if (has(value23, "ok"))
              profile22 = value23.ok;
            else
              profile22 = null;
          }
          let name = filter(as_str(profile22?.name), (n) => !is_empty(n)) ?? "They", links = gather(profile22, this.status, this.$sources());
          this.$found(name, links);
        } else if (value20 === "copy") {
          let value24, reason;
          if ((value24 = answer, has(value24, "denied") || has(value24, "error")) && (reason = value24.error?.message ?? value24.denied?.reason, !0))
            toast(`Error copying URL: ${reason}`);
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $found(name, links) {
      let value25 = len(links);
      if (value25 === 0)
        toast(`${name} has no links in their status`);
      else if (value25 === 1 && (() => this.host.boolean("one_copy"))()) {
        let link = clone(links[0]);
        if (!this.$copy(link.url, link.from))
          this.$offer(name, links);
      } else
        this.$offer(name, links);
    }
    $copy(text, what) {
      let value26 = this.host.ask("clipboard.write", { text }, "copy");
      if (value26 != null && has(value26, "denied"))
        return !1;
      else if (value26 != null && has(value26, "error")) {
        let message = value26.error?.message ?? value26.denied?.reason;
        return toast(`Error copying URL: ${message}`), !0;
      } else {
        if (this.host.boolean("toast"))
          toast((() => {
            if (ends_with(what, " links"))
              return `Copied ${replace(what, " links", " URLs")}`;
            else
              return "Copied URL";
          })());
        return !0;
      }
    }
    $offer(name, links) {
      let rows = [row([title(`${name}'s links`)])];
      for (let item27 of items(iter(links).enumerate())) {
        let index = item27[0], link = item27[1];
        rows = append(rows, row([
          list_row("", clip(link.url, 200), clip(link.from, 64), !1, [
            ghost(`copy.${index}`, "Copy")
          ])
        ]));
      }
      if (len(links) > 1)
        rows = append(rows, end_buttons([primary("copy.all", "Copy all")]));
      this.offered = links, dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      for (let item28 of items(this.host.absorb(ctx).replies)) {
        let tag = item28[0], answer = item28[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      let value29 = input;
      if (value29?.kind === "widget" && (() => {
        let { slot, id } = value29;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value29;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value29?.kind === "menu" && (() => {
        let { action, target } = value29;
        return equal(action, "copy");
      })()) {
        let { action, target } = value29;
        this.$start(target);
      } else if (value29?.kind === "widget" && (() => {
        let { slot, id } = value29;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value29;
        if (equal(id, "copy.all")) {
          let all = collect(map(iter(this.offered), (link) => clone(link.url))), count = len(all);
          this.$copy(all.join(`
`), `${count} links`);
        } else {
          let value30, link;
          if ((value30 = and_then(and_then(strip_prefix(id, "copy."), (n) => ok(parse(n))), (n) => clone(get(this.offered, n))), value30 != null) && (link = value30, !0))
            this.$copy(link.url, link.from);
        }
      }
    }
  }
  var plugin = new CopyLinks;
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
    }
  });
})();
