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

  // packages/send-timestamps/main.js
  var exports_main = {};
  __export(exports_main, {
    Picker: () => Picker,
    SECTIONS: () => SECTIONS,
    SendTimestamps: () => SendTimestamps,
    ZONE_FRESH_MS: () => ZONE_FRESH_MS
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/send-timestamps/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.send-timestamps",
    name: "Send Timestamps",
    version: "1.0.1",
    description: "Send Discord timestamps easily: a calendar button beside the composer opens a picker with every format, and a time typed in backticks (`18:30`), or plainly (5pm, 17.11.2003, in 2 hours), is sent as a timestamp each reader sees in their own time zone. A port of Vencord's and Equicord's SendTimestamps and BetterDiscord's InsertTimestamps and ReplaceTimestamps.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/send-timestamps",
    source: "https://github.com/yapfast/plugins/tree/main/packages/send-timestamps",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: { capabilities: ["messages.intercept", "clipboard.write", "keybinds", "servers.read"] },
    keybinds: [{ action: "picker", label: "Open the timestamp picker" }],
    menus: [
      {
        target: "composer",
        label: "Insert timestamp",
        action: "picker",
        icon: "calendar",
        when: { setting: { setting: "composer_menu", is: !0 } }
      }
    ],
    settings: [
      {
        key: "replace_message_contents",
        type: "bool",
        label: "Replace times in backticks (`18:30`)",
        default: !0,
        description: "A time in backticks, like `18:30` or `6:30 pm` (the backticks included), is sent as a timestamp that shows in each reader's own time zone. A time that isn't real, like `25:00`, is sent as written."
      },
      {
        key: "roll_backtick",
        type: "bool",
        label: "A time that has passed means tomorrow",
        default: !0,
        description: "At 20:00, `18:30` becomes tomorrow's 18:30, as Vencord does it. Off keeps it today.",
        when: { enable: { setting: "replace_message_contents", is: !0 } }
      },
      {
        key: "plain_shortcuts",
        type: "bool",
        label: "Replace times and dates written without backticks",
        default: !1,
        description: `BetterDiscord's ReplaceTimestamps: 5pm, 17:30, 2003-11-17 and in 2 hours become timestamps. Code, links and mentions are left alone; a backslash (\\17:30) keeps one as typed. Off by default: "v1.2 17:30 build" would be converted too.`
      },
      {
        key: "plain_times",
        type: "bool",
        label: "Times (5pm, 5:30 pm, 17:30)",
        default: !0,
        when: { enable: { setting: "plain_shortcuts", is: !0 } }
      },
      {
        key: "plain_dates",
        type: "bool",
        label: "Dates (2003-11-17, 17.11.2003, 17.11.03)",
        default: !0,
        description: "A date and a time next to each other become one timestamp.",
        when: { enable: { setting: "plain_shortcuts", is: !0 } }
      },
      {
        key: "plain_relative",
        type: "bool",
        label: "Relative times (in 5 min, 2 days ago)",
        default: !0,
        description: "Units can combine (in 1h 30m, 2 days, 3 hours ago) and are counted from now.",
        when: { enable: { setting: "plain_shortcuts", is: !0 } }
      },
      {
        key: "roll_plain",
        type: "bool",
        label: "A plain time that has passed means tomorrow",
        default: !1,
        description: "BetterDiscord keeps a time that has passed on today's date; turn this on to move it to tomorrow.",
        when: { enable: { setting: "plain_shortcuts", is: !0 } }
      },
      {
        key: "apply_to_edits",
        type: "bool",
        label: "Apply to message edits",
        default: !0,
        description: "Also convert what you write when you edit a message."
      },
      {
        key: "date_order",
        type: "select",
        label: "Date order",
        default: "day",
        description: "Whether the day or the month comes first in the dates you type. Dates starting with the year always work, and . / - all work as separators. Also read by the picker's date field.",
        options: [{ value: "day", label: "Day first (17.11.2003)" }, { value: "month", label: "Month first (11/17/2003)" }]
      },
      {
        key: "yearless_dates",
        type: "bool",
        label: "Dates without a year (17.11.)",
        default: !0,
        description: "Converts dates like 17.11. to this year. Turn it off if prices or versions like 12.05. get converted by mistake."
      },
      {
        key: "style",
        type: "select",
        label: "How converted times show",
        default: "short",
        description: "Relative times like in 5 min are always shown relative.",
        options: [
          { value: "short", label: "Short (05:30, 17/11/2003)" },
          { value: "long", label: "Long (17 November 2003)" },
          { value: "relative", label: "Relative (in 2 hours)" }
        ]
      },
      { key: "show_button", type: "bool", label: "Show the Insert timestamp button beside the composer", default: !0 },
      { key: "composer_menu", type: "bool", label: "Add Insert timestamp to the composer's menu", default: !0 },
      {
        key: "start_at",
        type: "select",
        label: "The picker starts at",
        default: "now",
        options: [
          { value: "now", label: "Now" },
          { value: "hour", label: "The next full hour" },
          { value: "tomorrow", label: "Tomorrow, at this time" }
        ]
      },
      {
        key: "extra_formats",
        type: "bool",
        label: "Offer the short date and time formats (s and S)",
        default: !0,
        description: "Vencord's picker offers nine formats; Discord's own documentation lists seven (R t T d D f F)."
      },
      {
        key: "default_format",
        type: "select",
        label: "The format the picker starts with",
        default: "f",
        options: [
          { value: "R", label: "R: relative (in 2 hours)" },
          { value: "t", label: "t: short time" },
          { value: "T", label: "T: long time" },
          { value: "d", label: "d: short date" },
          { value: "s", label: "s: short date and time" },
          { value: "S", label: "S: short date, long time" },
          { value: "D", label: "D: long date" },
          { value: "f", label: "f: long date, short time" },
          { value: "F", label: "F: full date and time" }
        ]
      },
      { key: "show_raw", type: "bool", label: "Show the raw Markdown in the picker", default: !0 },
      { key: "add_space", type: "bool", label: "Put a space after an inserted timestamp", default: !0 }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
  var is_ascii_uppercase = (x) => /^[A-Z]$/.test(char(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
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
  function text(text2) {
    return cell("text", text2);
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function code(text5) {
    return cell("code", text5);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function table(header, rows) {
    return { kind: "table", header, table: rows };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
  }
  function toned(cell45, tone) {
    return cell45.tone = cell_tone(tone), cell45;
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/send-timestamps/when.js
  function days_from_civil(year, month, day) {
    let year1;
    if (month <= 2)
      year1 = year - 1;
    else
      year1 = year;
    let era = div_euclid(year1, 400), yoe = year1 - era * 400, doy = Math.trunc((153 * ((month + 9) % 12) + 2) / 5) + day - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function civil_from_days(days) {
    let z = days + 719468, era = div_euclid(z, 146097), doe = z - era * 146097, yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    return [yoe + era * 400 + Number(month2 <= 2), integer(month2), integer(day)];
  }
  function days_in_month(year, month) {
    let value3 = month;
    if (value3 === 1 || value3 === 3 || value3 === 5 || value3 === 7 || value3 === 8 || value3 === 10 || value3 === 12)
      return 31;
    else if (value3 === 4 || value3 === 6 || value3 === 9 || value3 === 11)
      return 30;
    else if ((() => equal(year % 4, 0) && !equal(year % 100, 0) || equal(year % 400, 0))())
      return 29;
    else
      return 28;
  }
  function valid_date(year, month, day) {
    return contains(range(1, 13), month) && day >= 1 && day <= Number(days_in_month(year, integer(month))) && contains(range(1, 1e4), year);
  }
  function civil(unix, offset) {
    let local = unix + offset * 60, days = div_euclid(local, 86400), secs = rem_euclid(local, 86400), value4 = civil_from_days(days), year = value4[0], month = value4[1], day = value4[2];
    return Object.assign(new Civil, {
      year,
      month,
      day,
      hour: integer(Math.trunc(secs / 3600)),
      minute: integer(Math.trunc(secs % 3600 / 60)),
      second: integer(secs % 60),
      weekday: integer(rem_euclid(days + 4, 7))
    });
  }
  function at(year, month, day, hour, minute, second, offset) {
    return days_from_civil(year, month, day) * 86400 + hour * 3600 + minute * 60 + second - offset * 60;
  }
  var MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ], DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], FORMATS = ["R", "t", "T", "d", "s", "S", "D", "f", "F"];
  function markdown(unix, format) {
    if (is_empty(format))
      return `<t:${unix}>`;
    else
      return `<t:${unix}:${format}>`;
  }
  function format_name(format) {
    let value5 = format;
    if (value5 === "R")
      return "Relative time";
    else if (value5 === "t")
      return "Short time";
    else if (value5 === "T")
      return "Long time";
    else if (value5 === "d")
      return "Short date";
    else if (value5 === "s")
      return "Short date and time";
    else if (value5 === "S")
      return "Short date, long time";
    else if (value5 === "D")
      return "Long date";
    else if (value5 === "f")
      return "Long date, short time";
    else if (value5 === "F")
      return "Full date and time";
    else
      return "Timestamp";
  }
  function example(unix, format2, offset, now, us) {
    let c = civil(unix, offset), clock = (seconds) => {
      let s6;
      if (seconds)
        s6 = `:${format(c.second, "02")}`;
      else
        s6 = "";
      if (us) {
        let hour7;
        if (equal(c.hour % 12, 0))
          hour7 = 12;
        else
          hour7 = c.hour % 12;
        return `${hour7}:${format(c.minute, "02")}${s6} ${(() => {
          if (c.hour < 12)
            return "AM";
          else
            return "PM";
        })()}`;
      } else
        return `${format(c.hour, "02")}:${format(c.minute, "02")}${s6}`;
    }, short_date8;
    if (us)
      short_date8 = `${format(c.month, "02")}/${format(c.day, "02")}/${c.year}`;
    else
      short_date8 = `${format(c.day, "02")}/${format(c.month, "02")}/${c.year}`;
    let long_date9;
    if (us)
      long_date9 = `${MONTHS[integer(c.month) - 1]} ${c.day}, ${c.year}`;
    else
      long_date9 = `${c.day} ${MONTHS[integer(c.month) - 1]} ${c.year}`;
    {
      let value10 = format2;
      if (value10 === "t")
        return clock(!1);
      else if (value10 === "T")
        return clock(!0);
      else if (value10 === "d")
        return short_date8;
      else if (value10 === "s")
        return `${short_date8}, ${clock(!1)}`;
      else if (value10 === "S")
        return `${short_date8}, ${clock(!0)}`;
      else if (value10 === "D")
        return long_date9;
      else if (value10 === "F")
        return `${DAYS[integer(c.weekday)]}, ${long_date9} ${clock(!1)}`;
      else if (value10 === "R")
        return relative(unix - now);
      else
        return `${long_date9} ${clock(!1)}`;
    }
  }
  function relative(seconds) {
    let future = seconds > 0, s = Math.abs(seconds);
    if (s < 45)
      return future ? "in a few seconds" : "a few seconds ago";
    let value11 = (() => {
      if (s < 90)
        return [1, "minute"];
      else if (s < 2700)
        return [Math.trunc((s + 30) / 60), "minute"];
      else if (s < 5400)
        return [1, "hour"];
      else if (s < 79200)
        return [Math.trunc((s + 1800) / 3600), "hour"];
      else if (s < 129600)
        return [1, "day"];
      else if (s < 2246400)
        return [Math.trunc((s + 43200) / 86400), "day"];
      else if (s < 3888000)
        return [1, "month"];
      else if (s < 27648000)
        return [Math.trunc((s + 1296000) / 2592000), "month"];
      else
        return [Math.trunc((s + 15724800) / 31536000), "year"];
    })(), n = value11[0], unit = value11[1], words12;
    if (equal(n, 1)) {
      let value13 = unit;
      if (value13 === "hour")
        words12 = "an hour";
      else
        words12 = `a ${value13}`;
    } else
      words12 = `${n} ${unit}s`;
    if (future)
      return `in ${words12}`;
    else
      return `${words12} ago`;
  }
  function ws(c) {
    return equal(c, " ") || equal(c, "\t");
  }
  function word(c) {
    return is_ascii_alphanumeric(c) || equal(c, "_");
  }
  function at_char(s, i) {
    return get(s, i);
  }
  function digit(c) {
    return is_some_and(c, (c14) => is_ascii_digit(c14));
  }
  function digits(s, i, min, max) {
    let n = 0;
    while (n < max && digit(at_char(s, i + n)))
      n += 1;
    return n >= min ? n : void 0;
  }
  function number(s, i, n) {
    return parse(joinText(iter(s.slice(i, i + n)))) ?? 0;
  }
  function time_at(s, i, prev) {
    try {
      if (is_some_and(prev, (p) => word(p) || equal(p, ".") || equal(p, ":")))
        return;
      let h15 = requireValue(digits(s, i, 1, 2)), hours = number(s, i, h15), k = i + h15, minutes = void 0;
      if (equal(at_char(s, k), ":") && digits(s, k + 1, 2, 2) != null) {
        let after = at_char(s, k + 3), seconds_follow = equal(after, ":") && digit(at_char(s, k + 4));
        if (!digit(after) && !seconds_follow)
          minutes = number(s, k + 1, 2), k += 3;
      }
      let meridiem = void 0, end = k, q = k, spaced = is_some_and(at_char(s, q), ws);
      if (spaced)
        q += 1;
      {
        let value16, a, m;
        if ((value16 = [at_char(s, q), at_char(s, q + 1)], value16[0] != null && value16[1] != null) && (a = value16[0], !0) && (m = value16[1], !0) && (() => {
          let value17 = a;
          if (value17 === "a" || value17 === "A" || value17 === "p" || value17 === "P")
            return !0;
          else
            return !1;
        })() && (() => {
          let value18 = m;
          if (value18 === "m" || value18 === "M")
            return !0;
          else
            return !1;
        })() && !is_some_and(at_char(s, q + 2), word)) {
          let r = q + 2;
          if (!(spaced && equal(a, "a") && equal(m, "m") && is_some_and(at_char(s, r), ws) && (() => {
            while (is_some_and(at_char(s, r), ws))
              r += 1;
            return is_some_and(at_char(s, r), (c) => is_ascii_uppercase(c) || (() => {
              let value19 = c;
              if (value19 === "Ä" || value19 === "Ö" || value19 === "Ü")
                return !0;
              else
                return !1;
            })());
          })()))
            meridiem = (() => {
              let value20 = a;
              if (value20 === "p" || value20 === "P")
                return !0;
              else
                return !1;
            })(), end = q + 2;
        }
      }
      if (minutes == null && meridiem == null)
        return;
      return [end, Object.assign(new Clock, { hours, minutes: minutes ?? 0, meridiem })];
    } catch (error) {
      return propagate(error);
    }
  }
  function sep(c) {
    return (() => {
      let value21 = c;
      if (value21 != null && value21 === "." || value21 != null && value21 === "/" || value21 != null && value21 === "-")
        return !0;
      else
        return !1;
    })();
  }
  function date_at(s, i, prev) {
    if (is_some_and(prev, (p) => word(p) || equal(p, ".")))
      return;
    let SHAPES = [
      [
        [
          [4, 4],
          [1, 2],
          [1, 2]
        ],
        !1
      ],
      [
        [
          [1, 2],
          [1, 2],
          [4, 4]
        ],
        !1
      ],
      [
        [
          [2, 2],
          [2, 2],
          [2, 2]
        ],
        !1
      ],
      [
        [
          [2, 2],
          [2, 2]
        ],
        !0
      ]
    ];
    for (let item22 of items(SHAPES)) {
      let groups = item22[0], trailing_dot = item22[1], at23 = i, parts = [], ok = !0;
      for (let item24 of items(iter(groups).enumerate())) {
        let index = item24[0], min = item24[1][0], max = item24[1][1];
        if (index > 0) {
          let want_dot = trailing_dot, c = at_char(s, at23);
          if (!(() => {
            if (want_dot)
              return equal(c, ".");
            else
              return sep(c);
          })()) {
            ok = !1;
            break;
          }
          at23 += 1;
        }
        let value25 = digits(s, at23, min, max);
        if (value25 == null) {
          ok = !1;
          break;
        }
        let n = value25;
        parts = append(parts, joinText(iter(s.slice(at23, at23 + n)))), at23 += n;
      }
      if (!ok)
        continue;
      if (trailing_dot) {
        if (!equal(at_char(s, at23), "."))
          continue;
        at23 += 1;
      }
      let next = at_char(s, at23);
      if (is_some_and(next, word) || sep(next) && !equal(next, "-") && digit(at_char(s, at23 + 1)))
        continue;
      let third = clone(get(parts, 2));
      return [
        at23,
        Object.assign(new Written, { first: clone(parts[0]), second: clone(parts[1]), third })
      ];
    }
    return;
  }
  var WORDS = [
    ["seconds", "Second"],
    ["second", "Second"],
    ["secs", "Second"],
    ["sec", "Second"],
    ["minutes", "Minute"],
    ["minute", "Minute"],
    ["mins", "Minute"],
    ["min", "Minute"],
    ["hours", "Hour"],
    ["hour", "Hour"],
    ["hrs", "Hour"],
    ["hr", "Hour"],
    ["days", "Day"],
    ["day", "Day"],
    ["weeks", "Week"],
    ["week", "Week"],
    ["wks", "Week"],
    ["wk", "Week"],
    ["months", "Month"],
    ["month", "Month"],
    ["mos", "Month"],
    ["mo", "Month"],
    ["years", "Year"],
    ["year", "Year"],
    ["yrs", "Year"],
    ["yr", "Year"]
  ];
  function matches_word(s, i, word_text) {
    let w = collect(chars(word_text));
    return !is_empty(w) && len(s) >= i + len(w) && zip(iter(s.slice(i, i + len(w))), w).all((arg26) => {
      let a = arg26[0], b = arg26[1];
      return equal(a.toLowerCase(), b);
    });
  }
  function part_at(s, i) {
    try {
      let n = requireValue(digits(s, i, 1, 12)), amount = number(s, i, n), k = i + n, spaces = k;
      while (is_some_and(at_char(s, spaces), ws))
        spaces += 1;
      for (let item27 of items(WORDS)) {
        let w = item27[0], unit = item27[1];
        if (matches_word(s, spaces, w) && !is_some_and(at_char(s, spaces + len(w)), word))
          return [spaces + len(w), amount, unit];
      }
      let unit28;
      {
        let value29 = at_char(s, k);
        if (value29 != null && value29 === "s")
          unit28 = "Second";
        else if (value29 != null && value29 === "m")
          unit28 = "Minute";
        else if (value29 != null && value29 === "h")
          unit28 = "Hour";
        else if (value29 != null && value29 === "d")
          unit28 = "Day";
        else if (value29 != null && value29 === "w")
          unit28 = "Week";
        else if (value29 != null && value29 === "y")
          unit28 = "Year";
        else
          return;
      }
      return k += 1, !is_some_and(at_char(s, k), word) ? [k, amount, unit28] : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function between(s, i) {
    let k = i;
    while (is_some_and(at_char(s, k), ws))
      k += 1;
    if (equal(at_char(s, k), ",")) {
      k += 1;
      while (is_some_and(at_char(s, k), ws))
        k += 1;
      return k;
    }
    if (k > i) {
      let a = k;
      if (matches_word(s, a, "and") && is_some_and(at_char(s, a + 3), ws)) {
        a += 3;
        while (is_some_and(at_char(s, a), ws))
          a += 1;
        return a;
      }
      return k;
    }
    return;
  }
  function duration_at(s, i) {
    try {
      let value30 = requireValue(part_at(s, i)), end = value30[0], amount = value30[1], unit = value30[2], parts = [[amount, unit]];
      {
        let value31, next;
        while ((value31 = between(s, end), value31 != null) && (next = value31, !0)) {
          let value32 = part_at(s, next);
          if (value32 == null)
            break;
          let after = value32[0], amount33 = value32[1], unit34 = value32[2];
          parts = append(parts, [amount33, unit34]), end = after;
        }
      }
      return [end, parts];
    } catch (error) {
      return propagate(error);
    }
  }
  function ago_at(s, i) {
    let k = i;
    if (!is_some_and(at_char(s, k), ws))
      return;
    while (is_some_and(at_char(s, k), ws))
      k += 1;
    return matches_word(s, k, "ago") && !is_some_and(at_char(s, k + 3), word) ? k + 3 : void 0;
  }
  function add_parts(now, offset, parts, sign) {
    let unix = now;
    for (let item35 of items(parts)) {
      let amount = item35[0], unit = item35[1], amount36 = amount * sign;
      {
        let value37 = unit;
        if (value37 === "Second")
          unix += amount36;
        else if (value37 === "Minute")
          unix += amount36 * 60;
        else if (value37 === "Hour")
          unix += amount36 * 3600;
        else if (value37 === "Day")
          unix += amount36 * 86400;
        else if (value37 === "Week")
          unix += amount36 * 7 * 86400;
        else if (value37 === "Month" || value37 === "Year") {
          let c = civil(unix, offset), months = c.year * 12 + Number(c.month) - 1 + amount36 * (() => {
            if (equal(unit, "Year"))
              return 12;
            else
              return 1;
          })(), value38 = [div_euclid(months, 12), integer(rem_euclid(months, 12)) + 1], year = value38[0], month = value38[1], day = Math.min(c.day, days_in_month(year, month));
          unix = at(year, Number(month), Number(day), Number(c.hour), Number(c.minute), Number(c.second), offset);
        }
      }
    }
    return unix;
  }
  function code2(config, kind) {
    let value39 = [config.style, kind];
    if (value39[0] === "Short" && value39[1] === "Time")
      return "t";
    else if (value39[0] === "Short" && value39[1] === "Date")
      return "d";
    else if (value39[0] === "Short" && value39[1] === "DateTime")
      return "s";
    else if (value39[0] === "Long" && value39[1] === "Time")
      return "T";
    else if (value39[0] === "Long" && value39[1] === "Date")
      return "D";
    else if (value39[0] === "Long" && value39[1] === "DateTime")
      return "F";
    else if (value39[0] === "Relative")
      return "R";
  }
  function time_unix(clock, config, date, roll) {
    let hours = clock.hours;
    {
      let pm = clock.meridiem;
      if (pm != null) {
        if (!contains(range(1, 13), hours))
          return;
        hours = hours % 12 + (() => {
          if (pm)
            return 12;
          else
            return 0;
        })();
      } else if (hours > 24 || equal(hours, 24) && clock.minutes > 0)
        return;
    }
    if (clock.minutes > 59)
      return;
    let value43 = (() => {
      let value41 = date;
      if (value41 != null)
        return value41;
      else if (value41 == null) {
        let c = civil(config.now, config.offset);
        return [c.year, Number(c.month), Number(c.day)];
      }
    })(), y = value43[0], m = value43[1], d = value43[2], unix = at(y, m, d, hours, clock.minutes, 0, config.offset);
    if (roll && date == null && unix < config.now)
      unix += 86400;
    return unix;
  }
  function date_ymd(written, config) {
    try {
      let this_year = civil(config.now, config.offset).year, value44 = [
        requireValue(ok(parse(written.first))),
        requireValue(ok(parse(written.second)))
      ], a = value44[0], b = value44[1], value45 = written.third;
      if (value45 == null) {
        if (!config.yearless)
          return;
        let value46 = (() => {
          if (config.month_first)
            return [b, a];
          else
            return [a, b];
        })(), day = value46[0], month = value46[1];
        return valid_date(this_year, month, day) ? [this_year, month, day] : void 0;
      }
      let third = value45, c = requireValue(ok(parse(third))), value49 = (() => {
        if (equal(len(written.first), 4))
          return [a, b, c];
        else {
          let value47 = (() => {
            if (config.month_first)
              return [b, a];
            else
              return [a, b];
          })(), day = value47[0], month = value47[1], year48;
          if (equal(len(third), 2))
            year48 = c + (() => {
              if (c + 2000 > this_year + 20)
                return 1900;
              else
                return 2000;
            })();
          else
            year48 = c;
          return [year48, month, day];
        }
      })(), year = value49[0], month = value49[1], day = value49[2];
      return valid_date(year, month, day) ? [year, month, day] : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function backticked(text, config) {
    let s = collect(chars(text)), out = "", i = 0;
    while (i < len(s)) {
      {
        let value50, end, replacement;
        if (equal(s[i], "`") && (value50 = backtick_at(s, i, config), value50 != null) && (end = value50[0], !0) && (replacement = value50[1], !0)) {
          out += replacement, i = end;
          continue;
        }
      }
      out = append(out, s[i]), i += 1;
    }
    return out;
  }
  function backtick_at(s, i, config) {
    try {
      let h51 = requireValue(digits(s, i + 1, 1, 2)), k = i + 1 + h51;
      if (!equal(at_char(s, k), ":") || digits(s, k + 1, 2, 2) == null)
        return;
      let hours = number(s, i + 1, h51), minutes = number(s, k + 1, 2);
      if (k += 3, equal(at_char(s, k), " "))
        k += 1;
      let meridiem = void 0;
      {
        let value52, a;
        if ((value52 = [at_char(s, k), at_char(s, k + 1)], value52[0] != null && value52[1] != null && (value52[1] === "m" || value52[1] === "M")) && (a = value52[0], !0) && (() => {
          let value53 = a;
          if (value53 === "a" || value53 === "A" || value53 === "p" || value53 === "P")
            return !0;
          else
            return !1;
        })())
          meridiem = (() => {
            let value54 = a;
            if (value54 === "p" || value54 === "P")
              return !0;
            else
              return !1;
          })(), k += 2;
      }
      if (!equal(at_char(s, k), "`"))
        return;
      let end = k + 1, clock = Object.assign(new Clock, { hours, minutes, meridiem }), unix = requireValue(time_unix(clock, config, void 0, config.roll));
      return [end, markdown(unix, code2(config, "Time"))];
    } catch (error) {
      return propagate(error);
    }
  }
  function skipped(s, i) {
    try {
      let c = s[i], find = (from, stop, want) => {
        let k = from;
        while (k < len(s)) {
          if (equal(s[k], want))
            return k;
          if (stop(s[k]))
            return;
          k += 1;
        }
        return;
      };
      {
        let value55 = c;
        if (value55 === "`") {
          if (equal(get(s, i + 1), "`") && equal(get(s, i + 2), "`")) {
            let k = i + 3;
            while (k + 2 < len(s)) {
              if (equal(s[k], "`") && equal(s[k + 1], "`") && equal(s[k + 2], "`"))
                return k + 3;
              k += 1;
            }
          }
          return map(find(i + 1, (c56) => equal(c56, `
`), "`"), (k) => k + 1);
        } else if (value55 === "[") {
          let close = requireValue(find(i + 1, (c57) => equal(c57, `
`), "]"));
          if (!equal(get(s, close + 1), "("))
            return;
          let k = close + 2;
          while (k < len(s) && !equal(s[k], ")") && !is_whitespace(s[k]))
            k += 1;
          return equal(get(s, k), ")") ? k + 1 : void 0;
        } else if (value55 === "<") {
          let k = i + 1;
          while (k < len(s) && !is_whitespace(s[k]) && !equal(s[k], "<") && !equal(s[k], ">"))
            k += 1;
          return k > i + 1 && equal(get(s, k), ">") ? k + 1 : void 0;
        } else if (value55 === "h" || value55 === "H") {
          let rest = joinText(iter(s.slice(i, Math.min(len(s), i + 8)))).toLowerCase();
          if (starts_with(rest, "http://") || starts_with(rest, "https://")) {
            let k = i;
            while (k < len(s) && !is_whitespace(s[k]))
              k += 1;
            return k;
          } else
            return;
        } else
          return;
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function shorthand_at(s, i, prev, config) {
    if (config.times && config.dates) {
      {
        let value58, t_end, clock;
        if ((value58 = time_at(s, i, prev), value58 != null) && (t_end = value58[0], !0) && (clock = value58[1], !0) && is_some_and(at_char(s, t_end), ws)) {
          let d = t_end;
          while (is_some_and(at_char(s, d), ws))
            d += 1;
          {
            let value59, end, written;
            if ((value59 = date_at(s, d, " "), value59 != null) && (end = value59[0], !0) && (written = value59[1], !0))
              return [end - i, convert_both(clock, written, config, s, i, end)];
          }
        }
      }
      {
        let value60, d_end, written;
        if ((value60 = date_at(s, i, prev), value60 != null) && (d_end = value60[0], !0) && (written = value60[1], !0) && is_some_and(at_char(s, d_end), ws)) {
          let t = d_end;
          while (is_some_and(at_char(s, t), ws))
            t += 1;
          {
            let value61, end, clock;
            if ((value61 = time_at(s, t, " "), value61 != null) && (end = value61[0], !0) && (clock = value61[1], !0))
              return [end - i, convert_both(clock, written, config, s, i, end)];
          }
        }
      }
    }
    {
      let value62, end, clock;
      if (config.times && (value62 = time_at(s, i, prev), value62 != null) && (end = value62[0], !0) && (clock = value62[1], !0)) {
        let text = joinText(iter(s.slice(i, end))), replaced = map(time_unix(clock, config, void 0, config.roll), (unix) => markdown(unix, code2(config, "Time"))) ?? text;
        return [end - i, replaced];
      }
    }
    {
      let value63, end, written;
      if (config.dates && (value63 = date_at(s, i, prev), value63 != null) && (end = value63[0], !0) && (written = value63[1], !0)) {
        let text = joinText(iter(s.slice(i, end))), replaced = map(date_ymd(written, config), (arg64) => {
          let y = arg64[0], m = arg64[1], d = arg64[2];
          return markdown(at(y, m, d, 0, 0, 0, config.offset), code2(config, "Date"));
        }) ?? text;
        return [end - i, replaced];
      }
    }
    if (config.relative && !is_some_and(prev, word))
      if (matches_word(s, i, "in") && is_some_and(at_char(s, i + 2), ws)) {
        let k = i + 2;
        while (is_some_and(at_char(s, k), ws))
          k += 1;
        {
          let value65, end, parts;
          if ((value65 = duration_at(s, k), value65 != null) && (end = value65[0], !0) && (parts = value65[1], !0)) {
            if (ago_at(s, end) != null) {
              let stop = ago_at(s, end) ?? end;
              return [stop - i, joinText(iter(s.slice(i, stop)))];
            }
            let unix = add_parts(config.now, config.offset, parts, 1);
            return [end - i, markdown(unix, "R")];
          }
        }
      } else {
        let value66, end, parts, value67, stop;
        if (digit(at_char(s, i)) && (value66 = duration_at(s, i), value66 != null) && (end = value66[0], !0) && (parts = value66[1], !0) && (value67 = ago_at(s, end), value67 != null) && (stop = value67, !0)) {
          let unix = add_parts(config.now, config.offset, parts, -1);
          return [stop - i, markdown(unix, "R")];
        }
      }
    return;
  }
  function convert_both(clock, written, config, s, from, to) {
    let text = joinText(iter(s.slice(from, to))), value68 = date_ymd(written, config);
    if (value68 == null)
      return text;
    let day = value68;
    {
      let value69 = time_unix(clock, config, day, !1);
      if (value69 != null)
        return markdown(value69, code2(config, "DateTime"));
      else if (value69 == null)
        return text;
    }
  }
  function plain(text, config) {
    let s = collect(chars(text)), out = "", i = 0;
    while (i < len(s)) {
      {
        let end = skipped(s, i);
        if (end != null) {
          out = extended(out, s.slice(i, end)), i = end;
          continue;
        }
      }
      {
        let value71, len;
        if (equal(s[i], "\\") && (value71 = shorthand_at(s, i + 1, "\\", config), value71 != null) && (len = value71[0], !0)) {
          out = extended(out, s.slice(i + 1, i + 1 + len)), i += 1 + len;
          continue;
        }
      }
      let prev72;
      if (equal(i, 0))
        prev72 = void 0;
      else
        prev72 = s[i - 1];
      {
        let value73, len, replacement;
        if ((value73 = shorthand_at(s, i, prev72, config), value73 != null) && (len = value73[0], !0) && (replacement = value73[1], !0)) {
          out += replacement, i += Math.max(len, 1);
          continue;
        }
      }
      out = append(out, s[i]), i += 1;
    }
    return out;
  }
  function spelled_out(text, offset, now, us) {
    let out = "", rest = text;
    {
      let value74, start;
      while ((value74 = find(rest, "<t:"), value74 != null) && (start = value74, !0)) {
        out += rest.slice(0, start);
        let after = rest.slice(start + 3, void 0), value75 = find(after, ">");
        if (value75 == null)
          return out += rest.slice(start, void 0), out;
        let close = value75, value76 = split_once(after.slice(0, close), ":") ?? [after.slice(0, close), "f"], number77 = value76[0], format = value76[1];
        {
          let value78 = parse(number77);
          if (!failed(value78))
            out += example(value78, format, offset, now, us);
          else if (failed(value78))
            out += rest.slice(start, start + 3 + close + 1);
        }
        rest = after.slice(close + 1, void 0);
      }
    }
    return out += rest, out;
  }
  function parse_clock(text) {
    try {
      let s = collect(chars(text.trim())), h79 = requireValue(digits(s, 0, 1, 2)), hours = number(s, 0, h79), k = h79, value80 = [0, 0], minutes = value80[0], seconds = value80[1], has_minutes = equal(at_char(s, k), ":");
      if (has_minutes) {
        if (requireValue(digits(s, k + 1, 2, 2)), minutes = number(s, k + 1, 2), k += 3, equal(at_char(s, k), ":"))
          requireValue(digits(s, k + 1, 2, 2)), seconds = number(s, k + 1, 2), k += 3;
      }
      while (is_some_and(at_char(s, k), ws))
        k += 1;
      let rest = joinText(iter(s.slice(k, void 0))).toLowerCase(), pm81;
      {
        let value82 = as_str(rest);
        if (value82 === "")
          pm81 = void 0;
        else if (value82 === "am")
          pm81 = !1;
        else if (value82 === "pm")
          pm81 = !0;
        else
          return;
      }
      if (minutes > 59 || seconds > 59)
        return;
      let hours83;
      {
        let value84 = pm81;
        if (value84 != null) {
          let pm85 = value84;
          if (!contains(range(1, 13), hours))
            return;
          hours83 = hours % 12 + (() => {
            if (pm85)
              return 12;
            else
              return 0;
          })();
        } else if (value84 == null && (() => !has_minutes || hours > 23)())
          return;
        else if (value84 == null)
          hours83 = hours;
      }
      return [hours83, minutes, seconds];
    } catch (error) {
      return propagate(error);
    }
  }
  function parse_day(text, month_first) {
    try {
      let s = collect(chars(text.trim())), value86 = requireValue(date_at(s, 0, void 0)), end = value86[0], written = value86[1];
      if (!equal(end, len(s)))
        return;
      let third = requireValue(written.third), value87 = [
        requireValue(ok(parse(written.first))),
        requireValue(ok(parse(written.second))),
        requireValue(ok(parse(third)))
      ], a = value87[0], b = value87[1], c = value87[2], value88 = (() => {
        if (equal(len(written.first), 4))
          return [a, b, c];
        else if (month_first)
          return [c, a, b];
        else
          return [c, b, a];
      })(), year = value88[0], month = value88[1], day = value88[2], year89;
      if (equal(len(third), 2) && !equal(len(written.first), 4))
        year89 = year + 2000;
      else
        year89 = year;
      return valid_date(year89, month, day) ? [year89, month, day] : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function day_text(c) {
    return `${format(c.year, "04")}-${format(c.month, "02")}-${format(c.day, "02")}`;
  }
  function clock_text(c) {
    return `${format(c.hour, "02")}:${format(c.minute, "02")}`;
  }
  class Civil {
    year = 0;
    month = 0;
    day = 0;
    hour = 0;
    minute = 0;
    second = 0;
    weekday = 0;
  }

  class Clock {
    hours = 0;
    minutes = 0;
    meridiem = void 0;
  }

  class Written {
    first = "";
    second = "";
    third = void 0;
  }

  class Style {
    static parse(text) {
      let value90 = text;
      if (value90 === "long")
        return "Long";
      else if (value90 === "relative")
        return "Relative";
      else
        return "Short";
    }
  }

  // packages/send-timestamps/main.js
  var ZONE_FRESH_MS = 1800000, SECTIONS = [
    [
      "Typed shortcuts",
      [
        "replace_message_contents",
        "roll_backtick",
        "plain_shortcuts",
        "plain_times",
        "plain_dates",
        "plain_relative",
        "roll_plain",
        "apply_to_edits"
      ]
    ],
    ["Reading dates", ["date_order", "yearless_dates", "style"]],
    [
      "Timestamp picker",
      ["show_button", "composer_menu", "start_at", "extra_formats", "default_format", "show_raw", "add_space"]
    ]
  ];

  class Picker {
    room = "";
    date = "";
    time = "";
    format = "";
  }

  class SendTimestamps {
    host = new Host;
    room = "";
    offset = 0;
    us = !1;
    zone_at = 0;
    picker = void 0;
    test = "";
    $refresh_zone(now) {
      if (!equal(this.zone_at, 0) && saturating_sub(now, this.zone_at) < ZONE_FRESH_MS)
        return;
      {
        let value1, locale;
        if ((value1 = this.host.ask("app.locale", {}, "locale"), value1 != null && has(value1, "ok")) && (locale = value1.ok, !0))
          this.zone_at = now, this.offset = as_i64(locale?.utc_offset_minutes) ?? 0, this.us = is_some_and(as_str(locale?.locale), (l) => eq_ignore_ascii_case(l, "en-us"));
      }
    }
    $config() {
      let now = now_ms();
      if (equal(now, 0))
        return;
      return this.$refresh_zone(now), {
        offset: this.offset,
        now: integer(Math.trunc(now / 1000)),
        month_first: equal(this.host.string("date_order"), "month"),
        style: Style.parse(this.host.string("style")),
        yearless: this.host.boolean("yearless_dates"),
        roll: !1,
        times: this.host.boolean("plain_times"),
        dates: this.host.boolean("plain_dates"),
        relative: this.host.boolean("plain_relative")
      };
    }
    $rewrite(text) {
      let backticks = this.host.boolean("replace_message_contents"), plain2 = this.host.boolean("plain_shortcuts");
      if (!backticks && !plain2)
        return text;
      let value2 = this.$config();
      if (value2 == null)
        return text;
      let config = value2, out = text;
      if (backticks)
        config.roll = this.host.boolean("roll_backtick"), out = backticked(out, config);
      if (plain2)
        config.roll = this.host.boolean("roll_plain"), out = plain(out, config);
      return out;
    }
    $draw_button() {
      if (this.host.boolean("show_button"))
        set_slot("composer", tree([row([icon_button("open", "calendar", "Insert timestamp")])]));
      else
        clear_slot("composer");
    }
    $formats() {
      let extra = this.host.boolean("extra_formats");
      return collect(filter(iter(FORMATS), (f) => extra || !(() => {
        let value3 = f;
        if (value3 === "s" || value3 === "S")
          return !0;
        else
          return !1;
      })()));
    }
    $open_picker(room) {
      let value4 = this.$config();
      if (value4 == null) {
        toast("Yapfast couldn't read the time");
        return;
      }
      let config = value4, start5;
      {
        let value6 = as_str(this.host.string("start_at"));
        if (value6 === "hour")
          start5 = (Math.trunc(config.now / 3600) + 1) * 3600;
        else if (value6 === "tomorrow")
          start5 = config.now + 86400;
        else
          start5 = config.now;
      }
      let c = civil(start5, this.offset), wanted = this.host.string("default_format"), format7;
      if (contains(this.$formats(), as_str(wanted)))
        format7 = wanted;
      else
        format7 = "f";
      let room8;
      if (is_empty(room))
        room8 = clone(this.room);
      else
        room8 = room;
      this.picker = Object.assign(new Picker, {
        room: room8,
        date: day_text(c),
        time: clock_text(c),
        format: format7
      }), this.$draw_picker();
    }
    $picked(picker, now) {
      let here = civil(now, this.offset), problems = [], month_first = equal(this.host.string("date_order"), "month"), day9;
      {
        let value10 = parse_day(picker.date, month_first);
        if (value10 != null)
          day9 = value10;
        else if (value10 == null) {
          if (!is_empty(picker.date.trim()))
            problems = append(problems, "The date isn't one Yapfast can read (try 2026-12-24), so today stands in for it.");
          day9 = [here.year, Number(here.month), Number(here.day)];
        }
      }
      let clock11;
      {
        let value12 = parse_clock(picker.time);
        if (value12 != null)
          clock11 = value12;
        else if (value12 == null) {
          if (!is_empty(picker.time.trim()))
            problems = append(problems, "The time isn't one Yapfast can read (try 18:30 or 6:30 pm), so the time now stands in for it.");
          clock11 = [Number(here.hour), Number(here.minute), 0];
        }
      }
      return [at(day9[0], day9[1], day9[2], clock11[0], clock11[1], clock11[2], this.offset), problems];
    }
    $draw_picker() {
      let value13 = clone(this.picker);
      if (value13 == null)
        return;
      let picker = value13, now = map(this.$config(), (c) => c.now) ?? 0, value14 = this.$picked(picker, now), unix = value14[0], problems = value14[1], formatted = markdown(unix, picker.format), rows = [
        row([title("Timestamp Picker")]),
        row([
          setting("Date", "Year, month, day: 2026-12-24", input("date", "YYYY-MM-DD", picker.date))
        ]),
        row([
          setting("Time", "Hours and minutes: 18:30 or 6:30 pm", input("time", "HH:MM", picker.time))
        ]),
        row([
          small(secondary("q.now", "Now")),
          small(secondary("q.hour", "+1 hour")),
          small(secondary("q.day", "+1 day")),
          small(secondary("q.week", "+1 week"))
        ])
      ];
      for (let item15 of items(problems))
        rows = append(rows, row([toned(icon_text("calendar", item15), "warning")]));
      rows = append(rows, row([caption("Format")]));
      let buttons = map(iter(this.$formats()), (code) => {
        let words = example(unix, code, this.offset, now, this.us), id = `fmt.${code}`, button16;
        if (equal(code, picker.format))
          button16 = primary(id, words);
        else
          button16 = secondary(id, words);
        return tip(button16, `${format_name(code)}: ${code}`);
      });
      if (rows = append(rows, row([grid(2, buttons)])), this.host.boolean("show_raw"))
        rows = append(rows, row([muted("Raw Markdown"), code(formatted)]));
      rows = append(rows, end_buttons([secondary("copy", "Copy"), primary("insert", "Insert")])), dialog(tree(rows));
    }
    $picker_input(id, value) {
      let value17 = clone(this.picker);
      if (value17 == null)
        return;
      let picker = value17, now = map(this.$config(), (c) => c.now) ?? 0;
      {
        let value18 = id;
        if (value18 === "date")
          picker.date = value;
        else if (value18 === "time")
          picker.time = value;
        else if (value18 === "q.now" || value18 === "q.hour" || value18 === "q.day" || value18 === "q.week") {
          let unix = this.$picked(picker, now)[0], moved20;
          {
            let value21 = id;
            if (value21 === "q.now")
              moved20 = now;
            else if (value21 === "q.hour")
              moved20 = unix + 3600;
            else if (value21 === "q.day")
              moved20 = unix + 86400;
            else
              moved20 = unix + 604800;
          }
          let c = civil(moved20, this.offset);
          picker.date = day_text(c), picker.time = clock_text(c);
        } else if (value18 === "copy" || value18 === "insert") {
          let unix = this.$picked(picker, now)[0], text = markdown(unix, picker.format);
          if (equal(id, "copy"))
            post("clipboard.write", { text }), toast_icon("Copied", "check");
          else if (is_empty(picker.room))
            toast("Open a conversation to insert it into");
          else {
            let space23;
            if (this.host.boolean("add_space"))
              space23 = " ";
            else
              space23 = "";
            post("composer.insert", { room: picker.room, text: `${text}${space23}` }), this.picker = void 0, clear_slot("dialog");
          }
          return;
        } else {
          let code = strip_prefix(id, "fmt.");
          if (code != null) {
            let value25, code26;
            if ((value25 = find(iter(FORMATS), (f) => equal(f, code)), value25 != null) && (code26 = value25, !0))
              picker.format = code26;
          } else
            return;
        }
      }
      this.picker = picker, this.$draw_picker();
    }
    $page() {
      let rows = [
        row([
          muted("Write a time in backticks, like `18:30`, and it is sent as a timestamp that shows in each reader's own time zone. The calendar button beside the composer picks any date and format.")
        ])
      ];
      rows = extended(rows, sections(SECTIONS.slice(0, 1))), rows = extended(rows, this.$try_it()), rows = extended(rows, sections(SECTIONS.slice(1, void 0))), set_slot("settings.page", tree(rows));
    }
    $try_it() {
      let rows = [row([input("try", "Type a message to try the shortcuts on", this.test)])], samples27;
      if (is_empty(this.test))
        samples27 = collect(map(iter(["`12:00`", "`3:51`", "`17:59`", "`24:00`", "`12:00 AM`", "`0:13PM`"]), (s) => s));
      else
        samples27 = [clone(this.test)];
      let table2 = [];
      for (let item28 of items(samples27)) {
        let sample = item28, sent = this.$rewrite(sample), now = Math.trunc(integer(now_ms()) / 1000), reads = spelled_out(sent, this.offset, now, this.us);
        table2 = append(table2, [
          `\`${sample}\``,
          (() => {
            if (equal(sent, sample))
              return "sent as written";
            else
              return reads;
          })()
        ]);
      }
      return rows = append(rows, row([table(["You write", "Readers see"], table2)])), group("Try it", rows);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw_button(), this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched()) {
        if (this.$draw_button(), this.$page(), this.picker != null)
          this.$draw_picker();
      }
    }
    $event(_ctx, event) {
      {
        let value29;
        if (value29 = event, value29?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value30 = input;
      if (value30?.kind === "widget") {
        let { slot, id, value, subject } = value30;
        {
          let value31 = as_str(slot);
          if (value31 === "composer" && (() => equal(id, "open"))())
            this.$open_picker(subject);
          else if (value31 === "dialog")
            this.$picker_input(id, value);
          else if (value31 === "settings.page") {
            let value32 = as_str(id);
            if (value32 === "#opened")
              this.$page();
            else if (value32 === "try")
              this.test = value, this.$page();
          }
        }
      } else if (value30?.kind === "menu" && (() => {
        let { action, target } = value30;
        return equal(action, "picker");
      })()) {
        let { action, target } = value30;
        this.$open_picker(target);
      } else if (value30?.kind === "keybind" && (() => {
        let action = value30.action;
        return equal(action, "picker");
      })()) {
        let action = value30.action;
        this.$open_picker("");
      }
    }
    $hook(_ctx, hook) {
      let wanted33;
      {
        let value34 = hook.hook;
        if (value34 === "message_pre_send")
          wanted33 = !0;
        else if (value34 === "message_pre_edit")
          wanted33 = this.host.boolean("apply_to_edits");
        else
          wanted33 = !1;
      }
      let value36 = filter(hook.subject.draft, (arg35) => wanted33);
      if (value36 == null)
        return "unchanged";
      let draft = value36, rewritten = this.$rewrite(draft.body);
      if (equal(rewritten, draft.body))
        return "unchanged";
      return { changed: { draft: Object.assign(clone(draft), { body: rewritten }) } };
    }
  }
  var plugin = new SendTimestamps;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
