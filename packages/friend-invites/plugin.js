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

  // packages/friend-invites/main.js
  var exports_main = {};
  __export(exports_main, {
    FriendInvites: () => FriendInvites,
    Invite: () => Invite,
    MONTHS: () => MONTHS,
    REFRESH_GAP: () => REFRESH_GAP,
    SECTIONS: () => SECTIONS,
    civil_from_days: () => civil_from_days,
    clean_code: () => clean_code,
    days_from_civil: () => days_from_civil,
    exact: () => exact,
    link: () => link,
    parse_iso: () => parse_iso,
    read_invite: () => read_invite,
    read_invites: () => read_invites,
    until: () => until
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/friend-invites/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.friend-invites",
    name: "Friend Invites",
    version: "1.0.1",
    description: "Make and manage your friend invite links: a list of your codes with Copy, Create and Revoke all on the plugin's page, and /create-friend-invite, /view-friend-invites and /revoke-friend-invites as the original's slash commands. A port of Vencord's FriendInvites and Equicord's FriendCodes. Anyone who opens a friend invite can send you a friend request, so share the link with care.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/friend-invites",
    source: "https://github.com/yapfast/plugins/tree/main/packages/friend-invites",
    script: "plugin.js",
    activation: { on: ["startup", "command"] },
    permissions: { capabilities: ["relationships.write", "clipboard.write"] },
    commands: [
      { name: "create-friend-invite", description: "Generates a friend invite link." },
      { name: "view-friend-invites", description: "View a list of all generated friend invites." },
      { name: "revoke-friend-invites", description: "Revokes all generated friend invites." }
    ],
    settings: [
      { key: "copy_new", type: "bool", label: "Copy a new code", description: "Put the link of a code you just made on the clipboard.", default: !0 },
      {
        key: "link_form",
        type: "select",
        label: "Link form",
        description: "How a code is written when it is shown and when it is copied.",
        default: "https",
        options: [{ value: "https", label: "https://discord.gg/code" }, { value: "short", label: "discord.gg/code" }, { value: "code", label: "Just the code" }]
      },
      { key: "show_uses", type: "bool", label: "Show how often a code was used", description: "The uses so far and the most it takes, as Discord counts them.", default: !0 },
      {
        key: "time_style",
        type: "select",
        label: "Expires",
        description: "How a code's expiry is written; the other form shows when you point at it.",
        default: "both",
        options: [{ value: "both", label: "Time left, exact on hover" }, { value: "exact", label: "Exact time" }, { value: "relative", label: "Time left" }]
      },
      {
        key: "clock",
        type: "select",
        label: "Clock",
        description: "The exact time as a 24-hour or a 12-hour clock.",
        default: "24h",
        options: [{ value: "24h", label: "24-hour" }, { value: "12h", label: "12-hour" }]
      },
      { key: "confirm_revoke", type: "bool", label: "Ask before revoking all", description: "Revoke all and /revoke-friend-invites ask first, since every link stops working.", default: !0 }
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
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
  var call_send = call;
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function badge(text6, tone) {
    return { kind: "badge", text: clip(text6, 64), tone };
  }
  function spinner(text16) {
    return { kind: "spinner", text: clip(text16, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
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
  function dialog_buttons(cancel, confirm, kind) {
    let cells = [];
    {
      let value41, id, text42;
      if ((value41 = cancel, value41 != null) && (id = value41[0], !0) && (text42 = value41[1], !0))
        cells = append(cells, at_end(ghost(id, text42)));
    }
    return cells = append(cells, at_end(button_kind(confirm[0], confirm[1], kind))), row(cells);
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
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function glyph(icon, tone) {
    return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function solid_badge(words, tone) {
    return button_face(badge(words, tone), "primary");
  }
  function button_face(cell47, variant) {
    return cell47.variant = variant, cell47;
  }
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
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

  // kit/request.js
  function refusal(answer3) {
    let value4 = answer3;
    if (has(value4, "ok"))
      return;
    else if (has(value4, "error")) {
      let message = value4.error?.message ?? value4.denied?.reason;
      return clone(message);
    } else if (has(value4, "denied")) {
      let reason = value4.error?.message ?? value4.denied?.reason;
      return clone(reason);
    } else
      return `${format(value4, "?")}`;
  }

  class Request {
    method = "";
    payload = void 0;
    static new_(method, payload) {
      return Object.assign(new Request, { method, payload: payload ?? null });
    }
    $ask(host, tag) {
      return host.ask(this.method, this.payload, tag);
    }
    $call() {
      return otherwise(call_send(this.method, this.payload), (error) => ({
        error: { message: to_string(error) }
      }));
    }
    $done() {
      return (() => {
        let value5 = this.$call();
        if (has(value5, "ok") && (() => {
          let value = value5.ok;
          return !equal(value, !1);
        })()) {
          let value = value5.ok;
          return !0;
        } else
          return !1;
      })();
    }
    $post() {
      post(this.method, this.payload);
    }
  }

  // kit/friends.js
  function invites() {
    return Request.new_("friends.invites", {});
  }
  function create_invite() {
    return Request.new_("friends.invite_create", {});
  }
  function revoke_invites() {
    return Request.new_("friends.invites_revoke", {});
  }

  // packages/friend-invites/main.js
  var SECTIONS = [
    ["Links", ["copy_new", "link_form", "confirm_revoke"]],
    ["List", ["show_uses", "time_style", "clock"]]
  ], REFRESH_GAP = 10;
  function days_from_civil(y, m, d) {
    let y1;
    if (m <= 2)
      y1 = y - 1;
    else
      y1 = y;
    let era = div_euclid(y1, 400), yoe = y1 - era * 400, doy = Math.trunc((153 * (() => {
      if (m > 2)
        return m - 3;
      else
        return m + 9;
    })() + 2) / 5) + d - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function civil_from_days(z) {
    let z2 = z + 719468, era = div_euclid(z2, 146097), doe = z2 - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), d = doy - Math.trunc((153 * mp + 2) / 5) + 1, m3;
    if (mp < 10)
      m3 = mp + 3;
    else
      m3 = mp - 9;
    return [yoe + era * 400 + Number(m3 <= 2), m3, d];
  }
  function parse_iso(text) {
    try {
      let text4 = text.trim(), value5 = requireValue(split_once(text4, ["T", " "])), date = value5[0], rest = value5[1], d = split(date, "-"), value6 = [
        requireValue(ok(parse(requireValue(d.next())))),
        requireValue(ok(parse(requireValue(d.next())))),
        requireValue(ok(parse(requireValue(d.next()))))
      ], y = value6[0], m = value6[1], day = value6[2], value8 = (() => {
        let value7 = otherwise(find(rest, ["Z", "z", "+"]), () => rfind(rest, "-"));
        if (value7 != null) {
          let at = value7;
          return [rest.slice(0, at), rest.slice(at, void 0)];
        } else if (value7 == null)
          return [rest, "Z"];
      })(), clock = value8[0], zone = value8[1], t = split(clock, ":"), h9 = requireValue(ok(parse(requireValue(t.next())))), min = requireValue(ok(parse(t.next() ?? "0"))), sec_text = t.next() ?? "0", value10 = split_once(sec_text, ".") ?? [sec_text, ""], whole = value10[0], frac = value10[1], sec = requireValue(ok(parse(whole))), millis = requireValue(ok(parse(`${format(frac, "0<3")}`.slice(0, 3)))), zone_minutes11;
      {
        let value12 = first(as_bytes(zone));
        if (value12 != null && value12 === 43 || value12 != null && value12 === 45) {
          let sign13;
          if (starts_with(zone, "-"))
            sign13 = -1;
          else
            sign13 = 1;
          let body = replace(zone.slice(1, void 0), ":", "");
          if (len(body) < 4)
            return;
          let value14 = [
            requireValue(ok(parse(body.slice(0, 2)))),
            requireValue(ok(parse(body.slice(2, 4))))
          ], zh = value14[0], zm = value14[1];
          zone_minutes11 = sign13 * (zh * 60 + zm);
        } else
          zone_minutes11 = 0;
      }
      let seconds = days_from_civil(y, m, day) * 86400 + h9 * 3600 + (min - zone_minutes11) * 60 + sec;
      return ok(Number(seconds * 1000 + millis));
    } catch (error) {
      return propagate(error);
    }
  }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function exact(at, offset_minutes, twelve) {
    let seconds = integer(Math.trunc(at / 1000)) + offset_minutes * 60, value15 = civil_from_days(div_euclid(seconds, 86400)), y = value15[0], m = value15[1], d = value15[2], day = rem_euclid(seconds, 86400), value16 = [Math.trunc(day / 3600), Math.trunc(day % 3600 / 60), day % 60], h17 = value16[0], min = value16[1], s = value16[2], date = `${MONTHS[integer(m - 1)]} ${d}, ${y}`;
    if (twelve) {
      let value19 = (() => {
        let value18 = h17;
        if (value18 === 0)
          return [12, "AM"];
        else if (value18 >= 1 && value18 <= 11)
          return [h17, "AM"];
        else if (value18 === 12)
          return [12, "PM"];
        else
          return [h17 - 12, "PM"];
      })(), h12 = value19[0], ampm = value19[1];
      return `${date}, ${h12}:${format(min, "02")}:${format(s, "02")} ${ampm}`;
    } else
      return `${date}, ${format(h17, "02")}:${format(min, "02")}:${format(s, "02")}`;
  }
  function until(at, now) {
    if (at <= now)
      return "Expired";
    let secs = Math.trunc((at - now) / 1000), plural = (n, unit) => {
      if (equal(n, 1))
        return `Expires in 1 ${unit}`;
      else
        return `Expires in ${n} ${unit}s`;
    };
    {
      let value20 = secs;
      if (value20 >= 0 && value20 <= 59)
        return "Expires in under a minute";
      else if (value20 >= 60 && value20 <= 3599)
        return plural(Math.trunc(secs / 60), "minute");
      else if (value20 >= 3600 && value20 <= 86399)
        return plural(Math.trunc(secs / 3600), "hour");
      else
        return plural(Math.trunc(secs / 86400), "day");
    }
  }
  function clean_code(code) {
    return !is_empty(code) && len(code) <= 64 && chars(code).all((c) => is_ascii_alphanumeric(c) || equal(c, "-") || equal(c, "_"));
  }
  function read_invite(value) {
    try {
      let code = requireValue(filter(as_str(value?.code), (code) => clean_code(code)));
      return Object.assign(new Invite, {
        code,
        expires: and_then(as_str(value?.expires_at), parse_iso),
        uses: as_u64(value?.uses) ?? 0,
        max_uses: as_u64(value?.max_uses) ?? 0
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function read_invites(value) {
    return map(as_array(value), (list) => collect(iter(list).filter_map(read_invite))) ?? [];
  }
  function link(form, code) {
    let value21 = form;
    if (value21 === "code")
      return code;
    else if (value21 === "short")
      return `discord.gg/${code}`;
    else
      return `https://discord.gg/${code}`;
  }

  class Invite {
    code = "";
    expires = void 0;
    uses = 0;
    max_uses = 0;
  }

  class FriendInvites {
    host = new Host;
    list = [];
    loaded = !1;
    waiting = !1;
    failed = void 0;
    fetched_at = 0;
    fresh = [];
    offset = 0;
    dialog_open = !1;
    confirming = !1;
    $show(invite, now) {
      let form_of = this.host.string("link_form"), head = [glyph("link", "accent"), heading(link(form_of, invite.code))];
      if (contains(this.fresh, invite.code))
        head = append(head, solid_badge("NEW", "success"));
      let copy = small(secondary(`copy.${invite.code}`, "Copy"));
      copy.icon = "copy", head = append(head, at_end(copy));
      let rows = [row(head)], line = [];
      {
        let value22 = invite.expires;
        if (value22 != null) {
          let at = value22;
          {
            let relative = until(at, now), full = exact(at, this.offset, equal(this.host.string("clock"), "12h")), value24 = (() => {
              let value23 = as_str(this.host.string("time_style"));
              if (value23 === "exact")
                return [
                  (() => {
                    if (at <= now)
                      return `Expired ${full}`;
                    else
                      return `Expires ${full}`;
                  })(),
                  void 0
                ];
              else if (value23 === "relative")
                return [relative, void 0];
              else
                return [relative, full];
            })(), shown = value24[0], tip2 = value24[1], cell = muted(shown);
            line = append(line, (() => {
              let value25 = tip2;
              if (value25 != null)
                return tip(cell, value25);
              else if (value25 == null)
                return cell;
            })());
          }
        } else if (value22 == null)
          line = append(line, muted("Never expires"));
      }
      if (this.host.boolean("show_uses")) {
        let used27;
        if (equal(invite.max_uses, 0))
          used27 = `Used ${invite.uses}`;
        else
          used27 = `Used ${invite.uses}/${invite.max_uses}`;
        line = append(line, muted(`· ${used27}`));
      }
      let row2 = row(line);
      return row2.indent = 1, rows = append(rows, row2), rows;
    }
    $toolbar(lead) {
      let refresh = small(secondary("refresh", "Refresh"));
      refresh.icon = "refresh";
      let create = small(primary("create", "Create"));
      create.icon = "plus";
      let revoke = small(danger("revoke", "Revoke all"));
      revoke.icon = "trash";
      let revoke28 = enabled(revoke, !is_empty(this.list)), cells = [];
      return cells = extended(cells, lead), cells = extended(cells, [at_end(refresh), at_end(revoke28), at_end(create)]), row(cells);
    }
    $rows(lead) {
      let rows = [this.$toolbar(lead)];
      {
        let why = this.failed;
        if (why != null)
          rows = append(rows, row([muted(why)]));
      }
      if (!this.loaded && this.failed == null)
        rows = append(rows, row([spinner("Loading your friend codes")]));
      else if (is_empty(this.list) && this.failed == null)
        rows = append(rows, row([muted("You don't have any friend codes yet.")]));
      let now = now_ms();
      for (let item30 of items(this.list)) {
        let invite = item30;
        rows = extended(rows, this.$show(invite, now));
      }
      return rows;
    }
    $friends_add() {
      let title2 = title("Friend Codes"), rows = [];
      if (this.loaded || this.failed != null || this.waiting)
        rows = extended(rows, this.$rows(title2));
      else
        rows = extended(rows, [
          this.$toolbar(title2),
          row([muted("Press Refresh to read your friend codes.")])
        ]);
      return tree(rows);
    }
    $page() {
      let rows = [
        row([
          muted("Friend codes are links that let anyone who opens one send you a friend request. They expire, and Revoke all ends every one.")
        ])
      ];
      return rows = extended(rows, this.$rows(caption(`Friend codes · ${len(this.list)}`))), rows = extended(rows, sections(SECTIONS)), tree(rows);
    }
    $list_dialog() {
      let title31;
      if (this.loaded)
        title31 = `Friend codes · ${len(this.list)}`;
      else
        title31 = "Friend codes";
      let rows = [row([title(title31)])];
      rows = extended(rows, this.$rows(void 0)), dialog(tree(rows));
    }
    $confirm_dialog() {
      dialog(tree([
        row([title("Revoke all friend codes?")]),
        row([muted(`Every one of your ${len(this.list)} friend codes stops working.`)]),
        dialog_buttons(["keep", "Cancel"], ["revoke_yes", "Revoke all"], "danger")
      ]));
    }
    $draw() {
      if (set_slot("settings.page", this.$page()), set_slot("friends.add", this.$friends_add()), this.confirming)
        this.$confirm_dialog();
      else if (this.dialog_open)
        this.$list_dialog();
    }
    $look(force) {
      if (this.waiting)
        return;
      let now = now_ms();
      if (force && !equal(this.fetched_at, 0) && saturating_sub(now, this.fetched_at) < REFRESH_GAP * 1000)
        return;
      this.waiting = !0;
      {
        let answer = invites().$ask(this.host, "list");
        if (answer != null)
          this.$reply("list", answer);
      }
    }
    $create() {
      let answer = create_invite().$ask(this.host, "create");
      if (answer != null)
        this.$reply("create", answer);
    }
    $revoke() {
      let answer = revoke_invites().$ask(this.host, "revoke");
      if (answer != null)
        this.$reply("revoke", answer);
    }
    $copy(code, tag) {
      let text = link(this.host.string("link_form"), code);
      {
        let answer = this.host.ask("clipboard.write", { text }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      let value36 = tag;
      if (value36 === "locale") {
        let value37, value;
        if ((value37 = answer, has(value37, "ok")) && (value = value37.ok, !0))
          this.offset = as_i64(value?.utc_offset_minutes) ?? 0;
      } else if (value36 === "list") {
        this.waiting = !1;
        {
          let value38 = answer;
          if (has(value38, "ok")) {
            let value = value38.ok;
            this.failed = void 0, this.loaded = !0, this.fetched_at = now_ms(), this.list = read_invites(value), retain(this.fresh, (code) => iter(this.list).any((invite) => equal(invite.code, code)));
          } else {
            let other = value38;
            this.failed = (() => {
              if (has(other, "denied"))
                return "Yapfast hasn't been allowed to read your friend codes.";
              else
                return "Couldn't read your friend codes; try Refresh in a moment.";
            })();
          }
        }
        this.$draw();
      } else if (value36 === "create") {
        let value40 = answer;
        if (has(value40, "ok")) {
          let value = value40.ok;
          {
            let value41 = read_invite(value);
            if (value41 == null) {
              toast_icon("Discord made no friend code.", "close");
              return;
            }
            let invite = value41, words = link(this.host.string("link_form"), invite.code);
            if (retain(this.list, (have) => !equal(have.code, invite.code)), this.fresh = append(this.fresh, clone(invite.code)), this.list = append(this.list, clone(invite)), this.failed = void 0, this.loaded = !0, toast_full(`Friend code made: ${words}`, "link", void 0, ""), this.host.boolean("copy_new"))
              this.$copy(invite.code, "copied_new");
            this.$draw();
          }
        } else
          toast_icon(`Couldn't make a friend code: ${refusal(value40) ?? ""}`, "close");
      } else if (value36 === "revoke") {
        let value42 = answer;
        if (has(value42, "ok"))
          this.list = clear(this.list), this.fresh = clear(this.fresh), this.failed = void 0, this.loaded = !0, toast_icon("All friend invites have been revoked.", "check"), this.$draw();
        else
          toast_icon(`Couldn't revoke the friend codes: ${refusal(value42) ?? ""}`, "close");
      } else if (value36 === "copy")
        if ((() => {
          if (has(answer, "ok"))
            return !0;
          else
            return !1;
        })())
          toast_icon("Friend code copied", "copy");
        else
          toast_icon("Couldn't copy: press Copy again.", "close");
    }
    $close_confirm() {
      if (this.confirming = !1, this.dialog_open)
        this.$list_dialog();
      else
        clear_slot("dialog");
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      {
        let answer = this.host.ask("app.locale", {}, "locale");
        if (answer != null)
          this.$reply("locale", answer);
      }
      set_slot("settings.page", this.$page()), set_slot("friends.add", this.$friends_add());
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item45 of items(answers.replies)) {
        let tag = item45[0], answer = item45[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$draw();
    }
    $input(_ctx, input) {
      let value46 = input;
      if (value46?.kind === "dismissed" && (() => {
        let slot = value46.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value46.slot;
        if (this.confirming) {
          if (this.confirming = !1, this.dialog_open)
            this.$list_dialog();
        } else
          this.dialog_open = !1;
      } else if (value46?.kind === "widget" && (() => {
        let { slot, id } = value46;
        return (equal(slot, "settings.page") || equal(slot, "friends.add")) && equal(id, "#opened");
      })()) {
        let { slot, id } = value46;
        this.$look(!1), this.$draw();
      } else if (value46?.kind === "widget") {
        let id = value46.id;
        {
          let value47 = as_str(id);
          if (value47 === "refresh")
            this.$look(!0), this.$draw();
          else if (value47 === "create")
            this.$create();
          else if (value47 === "revoke") {
            if (is_empty(this.list))
              return;
            if (this.host.boolean("confirm_revoke"))
              this.confirming = !0, this.$confirm_dialog();
            else
              this.$revoke();
          } else if (value47 === "revoke_yes")
            this.$revoke(), this.$close_confirm();
          else if (value47 === "keep")
            this.$close_confirm();
          else {
            let other = value47, value48, code;
            if ((value48 = filter(strip_prefix(other, "copy."), (code) => clean_code(code)), value48 != null) && (code = value48, !0)) {
              let code49 = code;
              this.$copy(code49, "copy");
            }
          }
        }
      }
    }
    $command(_ctx, command) {
      {
        let value50 = as_str(command.name);
        if (value50 === "create-friend-invite")
          this.$create();
        else if (value50 === "view-friend-invites")
          this.dialog_open = !0, this.$list_dialog(), this.$look(!1);
        else if (value50 === "revoke-friend-invites")
          if (this.host.boolean("confirm_revoke") && !(this.loaded && is_empty(this.list)))
            this.confirming = !0, this.$confirm_dialog();
          else
            this.$revoke();
      }
      return "none";
    }
  }
  var plugin = new FriendInvites;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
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
