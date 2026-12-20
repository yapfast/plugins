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

  // packages/better-mutual-servers/main.js
  var exports_main = {};
  __export(exports_main, {
    Look: () => Look,
    MutualServers: () => MutualServers,
    Options: () => Options,
    PAGE: () => PAGE,
    SECTIONS: () => SECTIONS,
    Shared: () => Shared,
    date: () => date,
    draw_page: () => draw_page,
    icon_src: () => icon_src,
    order: () => order,
    server_rows: () => server_rows
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-mutual-servers/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-mutual-servers",
    name: "Better Mutual Servers",
    version: "1.0.1",
    description: "Yapfast already lists the mutual servers on a profile, with each server's icon and their nickname there. This adds what that list lacks: when they joined each server, their roles in it (with a round dot in each role's colour) and an order, in a dialog from their menu. Each server is one profile lookup to Discord, made one at a time. A port of Equicord's BetterMutualServers.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-mutual-servers",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-mutual-servers",
    script: "plugin.js",
    limits: { memory_pages: 96 },
    activation: { on: ["startup", "menu"] },
    permissions: { capabilities: ["people.read", "servers.read"] },
    menus: [
      { target: "user", icon: "users", label: "Mutual servers and roles", action: "mutual" }
    ],
    settings: [
      { key: "icons", type: "bool", label: "Each server's icon", default: !0 },
      { key: "joined", type: "bool", label: "When they joined each server", default: !0 },
      { key: "max_roles", type: "integer", label: "Roles shown before +N", description: "The rest are named when the pointer rests on +N.", default: 2, min: 0, max: 250 },
      { key: "dots", type: "bool", label: "A coloured dot for each role", default: !0 },
      {
        key: "sort",
        type: "select",
        label: "Order",
        default: "discord",
        options: [{ value: "discord", label: "As Discord lists them" }, { value: "name", label: "By name" }, { value: "joined", label: "Joined earliest first" }, { value: "roles", label: "Most roles first" }]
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure");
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
  var contains_key = has;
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var pop_front = (x) => x.shift();
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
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
  var div_euclid = (a, b) => Math.floor(a / b);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var saturating_add_signed = (x, n) => Math.max(0, x + n);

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
  function muted(text3) {
    return cell("muted", text3);
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function swatch(colour, text22) {
    return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text22, 200) };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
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

  // packages/better-mutual-servers/main.js
  var PAGE = 18;
  function date(ms, offset_minutes) {
    let MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], z = div_euclid(Math.trunc(integer(ms) / 1000) + offset_minutes * 60, 86400) + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month1;
    if (mp < 10)
      month1 = mp + 3;
    else
      month1 = mp - 9;
    let year = yoe + era * 400 + Number(month1 <= 2);
    return `${day} ${MONTHS[integer(month1 - 1)]} ${year}`;
  }
  function icon_src(address) {
    let lower = address.toLowerCase();
    if (!(starts_with(lower, "https://cdn.discordapp.com/") || starts_with(lower, "https://media.discordapp.net/")) || len(address) > 2000)
      return;
    return `${split(address, ["?", "#"]).next() ?? address}?size=64`;
  }
  function server_rows(shared, options, colours) {
    let icon2;
    if (options.icons)
      icon2 = and_then(shared.icon, icon_src) ?? "";
    else
      icon2 = "";
    let server = list_row(icon2, shared.name, "", !1, []);
    if (options.icons)
      server.width = 32;
    let rows = [row([server])], line = [], role_line = [];
    {
      let value3 = shared.member;
      if (value3 == null)
        ;
      else if (value3 != null && failed(value3)) {
        let why = value3.failure;
        line = append(line, tip(muted("Couldn't be read"), why));
      } else if (value3 != null && !failed(value3)) {
        let joined = value3[0], roles = value3[1];
        {
          {
            let value4, joined5;
            if (options.joined && (value4 = joined, value4 != null) && (joined5 = value4, !0))
              line = append(line, muted(`Joined ${date(joined5, options.offset_minutes)}`));
          }
          let shown = Math.min(len(roles), options.max_roles), hidden = roles.slice(shown, void 0);
          for (let item6 of items(iter(roles).take(shown).enumerate())) {
            let index = item6[0], role = item6[1], colour = filter(and_then(colours, (colours7) => get(colours7, role)), (colour) => !equal(colour, 0)), last = equal(index + 1, shown) && !is_empty(hidden), label8;
            if (last)
              label8 = `${role} +${len(hidden)}`;
            else
              label8 = clone(role);
            let cell9;
            if (options.dots)
              cell9 = swatch(map(colour, (colour10) => `#${format(colour10, "06x")}`) ?? "", label8);
            else
              cell9 = muted(label8);
            role_line = append(role_line, (() => {
              if (last)
                return tip(cell9, hidden.join(", "));
              else
                return cell9;
            })());
          }
          if (equal(shown, 0) && !is_empty(hidden))
            role_line = append(role_line, tip(muted(`+${len(hidden)}`), hidden.join(", ")));
        }
      }
    }
    let lines11;
    if (len(role_line) >= 2)
      lines11 = [line, role_line];
    else
      line = extended(line, role_line), lines11 = [line];
    for (let item13 of items(filter(iter(lines11), (line12) => !is_empty(line12)))) {
      let line15 = row(item13);
      if (options.icons)
        line15.indent = 3;
      rows = append(rows, line15);
    }
    return rows;
  }
  function order(servers, how) {
    let value16 = how;
    if (value16 === "name")
      sort_by_key(servers, (shared) => shared.name.toLowerCase());
    else if (value16 === "joined")
      sort_by_key(servers, (shared) => {
        let value17 = shared.member;
        if (value17 != null && !failed(value17) && value17[0] != null)
          return value17[0];
        else
          return MAX;
      });
    else if (value16 === "roles")
      sort_by_key(servers, (shared) => {
        let value18 = shared.member;
        if (value18 != null && !failed(value18)) {
          let roles = value18[1];
          return MAX - len(roles);
        } else
          return MAX;
      });
  }
  var SECTIONS = [
    ["The list", ["sort", "icons"]],
    ["Join dates and roles", ["joined", "dots", "max_roles"]]
  ];
  function draw_page() {
    show(void 0, SECTIONS);
  }

  class Shared {
    id = "";
    name = "";
    icon = void 0;
    member = void 0;
  }

  class Options {
    max_roles = 0;
    joined = !1;
    dots = !1;
    icons = !1;
    offset_minutes = 0;
  }

  class Look {
    person = "";
    name = "";
    problem = void 0;
    servers = void 0;
    page = 0;
    queue = [];
    asking = !1;
  }

  class MutualServers {
    host = new Host;
    started = !1;
    look = void 0;
    server_names = Object.create(null);
    server_icons = Object.create(null);
    colours = Object.create(null);
    offset_minutes = 0;
    $options() {
      return Object.assign(new Options, {
        max_roles: integer(clamp(this.host.integer("max_roles"), 0, 250)),
        joined: this.host.boolean("joined"),
        dots: this.host.boolean("dots"),
        icons: this.host.boolean("icons"),
        offset_minutes: this.offset_minutes
      });
    }
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default);
      {
        let value19, locale;
        if ((value19 = this.host.ask("app.locale", {}, "locale"), value19 != null && has(value19, "ok")) && (locale = value19.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      draw_page();
    }
    $show(person) {
      let name20;
      {
        let value21 = this.host.ask("people.get", { person }, "name");
        if (value21 != null && has(value21, "ok")) {
          let found = value21.ok;
          name20 = as_str(found?.display_name) ?? as_str(found?.name) ?? "them";
        } else
          name20 = "them";
      }
      this.look = Object.assign(new Look, { person, name: name20 });
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null)
          this.$reply("servers", answer);
      }
      this.$draw();
      let tag = `profile:${person}`;
      {
        let answer = this.host.ask("people.profile", { person }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $next() {
      let value24 = this.look;
      if (value24 == null)
        return;
      let look = value24;
      if (look.asking)
        return;
      let value25 = pop_front(look.queue);
      if (value25 == null)
        return;
      let server = value25;
      look.asking = !0;
      let tag = `member:${look.person}:${server}`, payload = { person: look.person, server };
      if (this.host.boolean("dots") && !contains_key(this.colours, server)) {
        let details = `details:${server}`;
        {
          let answer = this.host.ask("servers.details", { server }, details);
          if (answer != null)
            this.$reply(details, answer);
        }
      }
      {
        let answer = this.host.ask("people.profile", payload, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $queue_page() {
      let order_by = this.host.string("sort"), value28 = this.look;
      if (value28 == null)
        return;
      let look = value28, value29 = look.servers;
      if (value29 == null)
        return;
      let servers = value29;
      order(servers, order_by), look.queue = collect(map(filter(iter(servers).skip(look.page * PAGE).take(PAGE), (shared) => shared.member == null), (shared) => clone(shared.id))), this.$next();
    }
    $reply(tag, answer) {
      try {
        let words = (answer30) => {
          let value31 = answer30;
          if (value31 === "unsupported")
            return "This Yapfast can't read profiles yet (people.profile).";
          else if (has(value31, "error")) {
            let message = value31.error?.message ?? value31.denied?.reason;
            return clone(message);
          } else if (has(value31, "denied")) {
            let reason = value31.error?.message ?? value31.denied?.reason;
            return clone(reason);
          } else
            return `${format(value31, "?")}`;
        };
        if (equal(tag, "servers")) {
          {
            let value32, servers;
            if ((value32 = answer, has(value32, "ok") && Array.isArray(value32.ok)) && (servers = value32.ok, !0))
              for (let item33 of items(servers)) {
                let server = item33;
                {
                  let value34, id, name;
                  if ((value34 = [as_str(server?.id), as_str(server?.name)], value34[0] != null && value34[1] != null) && (id = value34[0], !0) && (name = value34[1], !0)) {
                    insert(this.server_names, id, name);
                    {
                      let value35, icon;
                      if ((value35 = filter(as_str(server?.icon), (icon) => !is_empty(icon)), value35 != null) && (icon = value35, !0))
                        insert(this.server_icons, id, icon);
                    }
                  }
                }
              }
          }
          let renamed = !1;
          {
            let value36, servers;
            if ((value36 = and_then(this.look, (look) => look.servers), value36 != null) && (servers = value36, !0))
              for (let item37 of items(iter(servers))) {
                let shared = item37;
                {
                  let value38, name;
                  if ((value38 = get(this.server_names, shared.id), value38 != null) && (name = value38, !0) && !equal(name, shared.name))
                    shared.name = clone(name), renamed = !0;
                }
                if (shared.icon == null && contains_key(this.server_icons, shared.id))
                  shared.icon = clone(get(this.server_icons, shared.id)), renamed = !0;
              }
          }
          if (renamed)
            this.$draw();
          return;
        }
        {
          let server = strip_prefix(tag, "details:");
          if (server != null) {
            let colours = Object.create(null);
            {
              let value40, details;
              if ((value40 = answer, has(value40, "ok")) && (details = value40.ok, !0))
                for (let item41 of items(iter(as_array(details?.roles)))) {
                  let role = item41;
                  {
                    let value42, name, colour;
                    if ((value42 = [as_str(role?.name), as_u64(role?.colour)], value42[0] != null && value42[1] != null) && (name = value42[0], !0) && (colour = value42[1], !0))
                      entry(colours, name).$or_insert(integer(colour));
                  }
                }
            }
            insert(this.colours, server, colours), this.$draw();
            return;
          }
        }
        let value43 = this.look;
        if (value43 == null)
          return;
        let look = value43;
        {
          let person = strip_prefix(tag, "profile:");
          if (person != null) {
            if (!equal(person, look.person))
              return;
            {
              let value45 = answer;
              if (has(value45, "ok")) {
                let profile = value45.ok;
                {
                  let servers = collect(iter(as_array(profile?.mutual_servers)).filter_map((server) => {
                    try {
                      let id = requireValue(as_str(server?.id));
                      return Object.assign(new Shared, {
                        name: otherwise(clone(get(this.server_names, id)), () => `Server ${id}`),
                        icon: clone(get(this.server_icons, id)),
                        id,
                        member: void 0
                      });
                    } catch (error) {
                      return propagate(error);
                    }
                  }));
                  look.servers = servers, this.$queue_page();
                }
              } else {
                let other = value45;
                look.problem = words(other);
              }
            }
            this.$draw();
            return;
          }
        }
        {
          let value46, rest, value47, person, server;
          if ((value46 = strip_prefix(tag, "member:"), value46 != null) && (rest = value46, !0) && (value47 = rsplit_once(rest, ":"), value47 != null) && (person = value47[0], !0) && (server = value47[1], !0)) {
            if (!equal(person, look.person))
              return;
            look.asking = !1;
            let member48;
            {
              let value49 = answer;
              if (has(value49, "ok")) {
                let profile = value49.ok;
                member48 = [
                  as_u64(profile?.joined_ms),
                  collect(iter(as_array(profile?.role_names)).filter_map((role) => map(as_str(role), to_owned)))
                ];
              } else
                member48 = error(words(value49));
            }
            {
              let value50, shared;
              if ((value50 = find(iter(look.servers).flatten(), (shared) => equal(shared.id, server)), value50 != null) && (shared = value50, !0))
                shared.member = member48;
            }
            this.$next(), this.$draw();
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $draw() {
      let value51 = this.look;
      if (value51 == null)
        return;
      let look = value51, options = this.$options(), rows = [row([title(`Mutual Servers with ${look.name}`)])];
      {
        let value52, problem;
        if ((value52 = look.problem, value52 != null) && (problem = value52, !0))
          rows = append(rows, row([muted(problem)]));
        else {
          let value53 = look.servers;
          if (value53 == null)
            rows = append(rows, row([{ kind: "spinner", text: "Reading their profile" }]));
          else if (value53 != null && (() => is_empty(value53))()) {
            let servers = value53;
            rows = append(rows, row([
              empty_state("users", "No servers in common", "You and they aren't in any of the same servers.")
            ]));
          } else if (value53 != null) {
            let servers = value53;
            {
              let servers54 = clone(servers);
              order(servers54, this.host.string("sort"));
              let pages = div_ceil(len(servers54), PAGE), page = Math.min(look.page, pages - 1);
              for (let item55 of items(iter(servers54).skip(page * PAGE).take(PAGE))) {
                let shared = item55;
                rows = extended(rows, server_rows(shared, options, get(this.colours, shared.id)));
              }
              let done = filter(iter(servers54), (shared) => shared.member != null).count(), foot = [muted(`${len(servers54)} servers`)];
              if (!is_empty(look.queue) || look.asking)
                foot = append(foot, { kind: "spinner", text: `Asking Discord, ${done} read` });
              if (page > 0)
                foot = append(foot, at_end(small(secondary("previous", "Previous"))));
              if (page + 1 < pages)
                foot = append(foot, at_end(small(secondary("more", `Next ${Math.min(len(servers54) - (page + 1) * PAGE, PAGE)}`))));
              if (!is_empty(foot))
                rows = append(rows, row(foot));
            }
          }
        }
      }
      dialog_about(look.person, tree(rows));
    }
    $turn(by) {
      {
        let value56, look;
        if ((value56 = this.look, value56 != null) && (look = value56, !0))
          look.page = saturating_add_signed(look.page, by);
      }
      this.$queue_page(), this.$draw();
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw();
      for (let item57 of items(answers.replies)) {
        let tag = item57[0], answer = item57[1];
        this.$reply(tag, answer);
      }
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value58 = input;
        if (value58?.kind === "menu" && (() => {
          let { action, target } = value58;
          return equal(action, "mutual");
        })()) {
          let { action, target } = value58;
          {
            let person = discord_id(target) ?? target;
            this.$show(person);
          }
        } else if (value58?.kind === "widget" && (() => {
          let { slot, id } = value58;
          return equal(slot, "dialog");
        })()) {
          let { slot, id } = value58;
          {
            let value59 = as_str(id);
            if (value59 === "more")
              this.$turn(1);
            else if (value59 === "previous")
              this.$turn(-1);
          }
        } else if (value58?.kind === "widget" && (() => {
          let { slot, id } = value58;
          return equal(slot, "settings.page") && equal(id, "#opened");
        })()) {
          let { slot, id } = value58;
          draw_page();
        } else if (value58?.kind === "dismissed" && (() => {
          let slot = value58.slot;
          return equal(slot, "dialog");
        })()) {
          let slot = value58.slot;
          this.look = void 0;
        }
      }
    }
  }
  var plugin = new MutualServers;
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
