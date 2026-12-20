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

  // packages/reaction-timestamps/main.js
  var exports_main = {};
  __export(exports_main, {
    ReactionTimestamps: () => ReactionTimestamps,
    Stamp: () => Stamp,
    bare: () => bare,
    stamp: () => stamp
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/reaction-timestamps/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.reaction-timestamps",
    name: "Reaction Timestamps",
    version: "1.0.2",
    description: `Remembers when each reaction was added while Yapfast is open and shows it: a Reaction times row on a message's menu opens a list of each person's reaction, their name, username and the time ("ada at 29 Nov 2026, 01:02:03"). Only reactions added while Yapfast was open have a time, as in the original. A port of Equicord's ReactionTimestamps.`,
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/reaction-timestamps",
    source: "https://github.com/yapfast/plugins/tree/main/packages/reaction-timestamps",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu",
        "event:reaction_add",
        "event:reaction_remove"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "people.read",
        "storage"
      ]
    },
    settings: [
      {
        key: "show_date",
        type: "bool",
        label: "Show the date",
        description: "The original shows the date and the time; off shows only the time.",
        default: !0
      },
      {
        key: "show_seconds",
        type: "bool",
        label: "Show seconds",
        default: !0
      },
      {
        key: "clock",
        type: "select",
        label: "Clock",
        description: "Follow the language is what the original does: 12 hours in US English, 24 hours elsewhere.",
        default: "auto",
        options: [
          {
            value: "auto",
            label: "Follow the language"
          },
          {
            value: "24",
            label: "24 hours"
          },
          {
            value: "12",
            label: "12 hours"
          }
        ]
      },
      {
        key: "date_order",
        type: "select",
        label: "Date order",
        description: "Follow the language is what the original does: Nov 29, 2026 in US English, 29 Nov 2026 elsewhere.",
        default: "auto",
        options: [
          {
            value: "auto",
            label: "Follow the language"
          },
          {
            value: "mdy",
            label: "Nov 29, 2026"
          },
          {
            value: "dmy",
            label: "29 Nov 2026"
          }
        ]
      },
      {
        key: "keep",
        type: "slider",
        label: "Reactions remembered",
        description: "The original remembers 2000; the oldest are forgotten first.",
        default: 2000,
        min: 100,
        max: 20000,
        step: 100
      },
      {
        key: "remember_across_restarts",
        type: "bool",
        label: "Keep times after Yapfast closes",
        description: "Stores the times on this computer; off forgets them when the plugin stops, as the original does.",
        default: !1
      }
    ],
    menus: [
      {
        target: "message",
        label: "Reaction times",
        action: "times",
        icon: "clock"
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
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
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }

  // kit/message.js
  class MessageClick {
    message = "";
    clicks = 0;
    own = !1;
    ctrl = !1;
    shift = !1;
    alt = !1;
    meta = !1;
    static read(payload) {
      return filter(Object.assign(new MessageClick, payload), (click) => !is_empty(click.message));
    }
    $double() {
      return this.clicks >= 2;
    }
    $plain() {
      return !(this.ctrl || this.shift || this.alt || this.meta);
    }
  }
  class Reaction {
    message = "";
    key = "";
    emoji = "";
    person = "";
    static read(payload) {
      return filter(Object.assign(new MessageClick, payload), (reaction) => !is_empty(reaction.message));
    }
  }

  // packages/reaction-timestamps/main.js
  function bare(id) {
    return rsplit(id, ":").next() ?? id;
  }
  function stamp(at, offset_minutes, date, seconds, twelve, month_first) {
    let total = integer(Math.trunc(at / 1000)) + offset_minutes * 60, value1 = [div_euclid(total, 86400), rem_euclid(total, 86400)], days = value1[0], day = value1[1], z = days + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), d = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    let year = yoe + era * 400 + Number(month2 <= 2), name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][integer(month2 - 1)], value3 = [Math.trunc(day / 3600), Math.trunc(day % 3600 / 60), day % 60], h4 = value3[0], m = value3[1], s = value3[2], clock5;
    if (twelve) {
      let hour6;
      if (equal(h4 % 12, 0))
        hour6 = 12;
      else
        hour6 = h4 % 12;
      let ampm7;
      if (h4 < 12)
        ampm7 = "AM";
      else
        ampm7 = "PM";
      if (seconds)
        clock5 = `${hour6}:${format(m, "02")}:${format(s, "02")} ${ampm7}`;
      else
        clock5 = `${hour6}:${format(m, "02")} ${ampm7}`;
    } else if (seconds)
      clock5 = `${format(h4, "02")}:${format(m, "02")}:${format(s, "02")}`;
    else
      clock5 = `${format(h4, "02")}:${format(m, "02")}`;
    if (!date)
      return clock5;
    else if (month_first)
      return `${name} ${d}, ${year}, ${clock5}`;
    else
      return `${d} ${name} ${year}, ${clock5}`;
  }

  class Stamp {
    message = "";
    key = "";
    person = "";
    at = 0;
  }

  class ReactionTimestamps {
    host = new Host;
    stamps = [];
    names = Object.create(null);
    asked = [];
    offset = 0;
    us = !1;
    open = void 0;
    $keep() {
      return integer(clamp(this.host.integer("keep"), 100, 20000));
    }
    $remember(reaction, add) {
      let same = (s) => equal(bare(s.message), bare(reaction.message)) && equal(s.key, reaction.key) && equal(bare(s.person), bare(reaction.person));
      if (retain(this.stamps, (s) => !same(s)), add) {
        this.stamps = append(this.stamps, Object.assign(new Stamp, {
          message: clone(reaction.message),
          key: clone(reaction.key),
          person: clone(reaction.person),
          at: now_ms()
        }));
        let keep = this.$keep();
        if (len(this.stamps) > keep) {
          let over = len(this.stamps) - keep;
          drain(this.stamps, range(0, over));
        }
      }
      if (this.host.boolean("remember_across_restarts")) {
        let stamps = clone(this.stamps);
        this.host.put("stamps", stamps);
      }
    }
    $lookup(person) {
      if (contains_key(this.names, person) || iter(this.asked).any((one) => equal(one, person)))
        return;
      this.asked = append(this.asked, person);
      {
        let answer = this.host.ask("people.get", { person }, `who|${person}`);
        if (answer != null)
          this.$named(person, answer);
      }
    }
    $named(person, answer) {
      let value9, value;
      if ((value9 = answer, has(value9, "ok")) && (value = value9.ok, !0)) {
        let text = (key) => as_str(value[key]) ?? "", name10;
        if (!is_empty(text("display_name")))
          name10 = text("display_name");
        else
          name10 = text("name");
        insert(this.names, person, [name10, text("username")]);
      }
    }
    $dialog(message) {
      this.open = message;
      let mine = collect(clone(filter(iter(this.stamps), (s) => equal(bare(s.message), bare(message)))));
      for (let item11 of items(mine)) {
        let one = item11;
        this.$lookup(one.person);
      }
      let value12 = [this.host.boolean("show_date"), this.host.boolean("show_seconds")], date = value12[0], seconds = value12[1], twelve13;
      {
        let value14 = as_str(this.host.string("clock"));
        if (value14 === "12")
          twelve13 = !0;
        else if (value14 === "24")
          twelve13 = !1;
        else
          twelve13 = this.us;
      }
      let month_first15;
      {
        let value16 = as_str(this.host.string("date_order"));
        if (value16 === "mdy")
          month_first15 = !0;
        else if (value16 === "dmy")
          month_first15 = !1;
        else
          month_first15 = this.us;
      }
      let rows = [row([title("Reaction times")])];
      if (is_empty(mine))
        rows = append(rows, row([
          empty_state("clock", "No times for this message", "Only reactions added while Yapfast was open have a time; Discord does not say when an older one was added.")
        ]));
      let keys = [];
      for (let item17 of items(mine)) {
        let one = item17;
        if (!contains(keys, as_str(one.key)))
          keys = append(keys, one.key);
      }
      for (let item18 of items(keys)) {
        let key = item18;
        rows = append(rows, row([caption(key)]));
        for (let item19 of items(filter(iter(mine), (s) => equal(s.key, key)))) {
          let one = item19, value20 = clone(get(this.names, one.person)) ?? "", name = value20[0], username = value20[1], name21;
          if (is_empty(name))
            name21 = "Someone";
          else
            name21 = name;
          let who22;
          if (is_empty(username))
            who22 = "";
          else
            who22 = `${username} at `;
          let sub = `${who22}${stamp(one.at, this.offset, date, seconds, twelve13, month_first15)}`;
          rows = append(rows, row([list_row("", name21, sub, !0, [])]));
        }
      }
      rows = append(rows, dialog_buttons(void 0, ["close", "Close"], "primary")), dialog(tree(rows));
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), this.host.read_all(), this.host.boolean("remember_across_restarts"))
        this.stamps = this.host.get("stamps") ?? [];
      {
        let value23, value;
        if ((value23 = this.host.ask("app.locale", {}, "locale"), value23 != null && has(value23, "ok")) && (value = value23.ok, !0))
          this.offset = as_i64(value?.utc_offset_minutes) ?? 0, this.us = is_some_and(as_str(value?.locale), (l) => eq_ignore_ascii_case(l, "en-us"));
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), named = !1;
      for (let item24 of items(answers.replies)) {
        let tag = item24[0], answer = item24[1];
        if (equal(tag, "locale")) {
          let value25, value;
          if ((value25 = answer, has(value25, "ok")) && (value = value25.ok, !0))
            this.offset = as_i64(value?.utc_offset_minutes) ?? 0, this.us = is_some_and(as_str(value?.locale), (l) => eq_ignore_ascii_case(l, "en-us"));
        } else {
          let person = strip_prefix(tag, "who|");
          if (person != null)
            this.$named(person, answer), named = !0;
        }
      }
      {
        let value27, open;
        if (named && (value27 = clone(this.open), value27 != null) && (open = value27, !0))
          this.$dialog(open);
      }
    }
    $event(_ctx, event) {
      let add28;
      {
        let value29 = as_str(event.kind);
        if (value29 === "reaction_add")
          add28 = !0;
        else if (value29 === "reaction_remove")
          add28 = !1;
        else
          return;
      }
      {
        let reaction = Reaction.read(event.payload);
        if (reaction != null)
          this.$remember(reaction, add28);
      }
      return;
    }
    $input(_ctx, input) {
      let value31 = input;
      if (value31?.kind === "menu" && (() => {
        let { action, target } = value31;
        return equal(action, "times");
      })()) {
        let { action, target } = value31;
        this.$dialog(target);
      } else if (value31?.kind === "widget" && (() => {
        let { slot, id } = value31;
        return equal(slot, "dialog") && equal(id, "close");
      })()) {
        let { slot, id } = value31;
        this.open = void 0, clear_slot("dialog");
      }
    }
  }
  var plugin = new ReactionTimestamps;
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
