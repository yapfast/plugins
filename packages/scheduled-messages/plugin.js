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

  // packages/scheduled-messages/main.js
  var exports_main = {};
  __export(exports_main, {
    Item: () => Item,
    LONGEST_MS: () => LONGEST_MS,
    RETRY_MS: () => RETRY_MS,
    SPACING_MS: () => SPACING_MS,
    Scheduled: () => Scheduled,
    TRIES: () => TRIES,
    clock: () => clock,
    days_from_civil: () => days_from_civil,
    next_allowed: () => next_allowed,
    parse_when: () => parse_when,
    plural: () => plural,
    room_words: () => room_words,
    when_words: () => when_words
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/scheduled-messages/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.scheduled-messages",
    name: "Scheduled Messages",
    version: "1.0.2",
    description: "Schedule a message with /schedule: after a delay (10m, 1h30m) or at a time, in the conversation you typed it in. Yapfast must be running when it is due. It sends as you without you being at the keyboard, which Discord can treat as automation: read the README before using it. A port of Equicord's ScheduledMessages.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/scheduled-messages",
    source: "https://github.com/yapfast/plugins/tree/main/packages/scheduled-messages",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "command"] },
    permissions: { capabilities: ["messages.send", "messages.send.background", "storage"] },
    commands: [
      { name: "schedule", description: "Send a message later", options: [{ name: "when", type: "string", required: !0, description: "10m, 1h30m, 2d, 18:30 (the next one) or 2026-12-24 09:00 " }, { name: "text", type: "string", required: !0, description: "What to send" }] },
      { name: "scheduled", description: "List the messages waiting to be sent" },
      { name: "unschedule", description: "Cancel a scheduled message", options: [{ name: "number", type: "integer", required: !0, description: "Its number in /scheduled" }] }
    ],
    settings: [
      { key: "button", type: "bool", label: "Show the calendar button beside the message box", description: "Opens a small form to schedule the message with.", default: !0 },
      { key: "per_minute", type: "slider", label: "Most per conversation in the same minute", description: "Max scheduled messages per channel that can fire in the same minute. The rest wait for the next minute.", default: 3, min: 1, max: 5, step: 1 },
      { key: "toast", type: "bool", label: "Show toast notifications when messages are sent", default: !0 },
      { key: "grace", type: "integer", label: "Send late messages up to, in minutes", description: "If Yapfast was closed when a message was due, it is still sent up to this many minutes late. Later than that, it is dropped, and you are told.", default: 10, min: 0, max: 1440 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_i64 = (x) => Number.isInteger(x) ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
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
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);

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

  // kit/text.js
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
  }
  function card(cells) {
    return { framed: !0, cells: [grid(1, cells)] };
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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

  // packages/scheduled-messages/main.js
  var LONGEST_MS = 3600000, SPACING_MS = 2000, RETRY_MS = 30000, TRIES = 3;
  function next_allowed(queue, fired, now, most) {
    let minute = Math.trunc(now / 60000);
    return iter(queue).position((item) => item.at <= now && filter(iter(fired), (arg1) => {
      let at = arg1[0], room = arg1[1];
      return equal(at, minute) && equal(room, item.room);
    }).count() < most);
  }
  function days_from_civil(y, m, d) {
    let y2 = y - Number(m <= 2), era = div_euclid(y2, 400), yoe = rem_euclid(y2, 400), doy = Math.trunc((153 * (() => {
      if (m > 2)
        return m - 3;
      else
        return m + 9;
    })() + 2) / 5) + d - 1, doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function parse_when(text, now, offset_minutes) {
    try {
      let shift = offset_minutes * 60000, text3 = text.trim().toLowerCase();
      if (is_empty(text3))
        return;
      {
        let value4, date, time;
        if ((value4 = filter(split_once(text3, " "), (arg5) => {
          let date = arg5[0];
          return contains(date, "-");
        }), value4 != null) && (date = value4[0], !0) && (time = value4[1], !0)) {
          let d = map(split(date, "-"), (p) => ok(parse(p))), value6 = [
            requireValue(requireValue(d.next())),
            requireValue(requireValue(d.next())),
            requireValue(requireValue(d.next()))
          ], y = value6[0], m = value6[1], day = value6[2], value7 = requireValue(clock(time)), h8 = value7[0], min = value7[1];
          if (!contains(range(1, 13), m) || !contains(range(1, 32), day))
            return;
          let secs = days_from_civil(y, m, day) * 86400 + h8 * 3600 + min * 60;
          return ok(Number(secs * 1000 - shift));
        }
      }
      if (contains(text3, ":")) {
        let value9 = requireValue(clock(text3)), h10 = value9[0], min = value9[1], local_now = integer(now) + shift, at = div_euclid(local_now, 86400000) * 86400000 + (h10 * 3600 + min * 60) * 1000 - shift;
        if (at <= integer(now))
          at += 86400000;
        return ok(Number(at));
      }
      let total = 0, number = "";
      for (let item11 of items(chars(text3))) {
        let c = item11;
        if (is_ascii_digit(c))
          number = append(number, c);
        else {
          let n = requireValue(ok(parse(number)));
          number = clear(number), total += n * (() => {
            let value12 = c;
            if (value12 === "s")
              return 1;
            else if (value12 === "m")
              return 60;
            else if (value12 === "h")
              return 3600;
            else if (value12 === "d")
              return 86400;
            else
              return;
          })();
        }
      }
      if (!is_empty(number) || equal(total, 0))
        return;
      return now + total * 1000;
    } catch (error) {
      return propagate(error);
    }
  }
  function clock(text) {
    try {
      let value13 = requireValue(split_once(text.trim(), ":")), h14 = value13[0], m = value13[1], value15 = [requireValue(ok(parse(h14))), requireValue(ok(parse(m)))], h16 = value15[0], m17 = value15[1];
      return contains(range(0, 24), h16) && contains(range(0, 60), m17) ? [h16, m17] : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function room_words(room) {
    if (is_dm(room))
      return "In a direct message";
    else
      return "In a channel";
  }
  function plural(n, unit) {
    if (equal(n, 1))
      return `1 ${unit}`;
    else
      return `${n} ${unit}s`;
  }
  function when_words(at, now) {
    let secs = Math.trunc(saturating_sub(at, now) / 1000);
    {
      let value18 = secs;
      if (value18 >= 0 && value18 <= 59)
        return `in ${plural(secs, "second")}`;
      else if (value18 >= 60 && value18 <= 3599)
        return `in ${plural(Math.trunc(secs / 60), "minute")}`;
      else if (value18 >= 3600 && value18 <= 86399)
        return `in ${plural(Math.trunc(secs / 3600), "hour")} ${plural(Math.trunc(secs % 3600 / 60), "minute")}`;
      else
        return `in ${plural(Math.trunc(secs / 86400), "day")} ${plural(Math.trunc(secs % 86400 / 3600), "hour")}`;
    }
  }

  class Item {
    n = 0;
    room = "";
    text = "";
    at = 0;
    tries = 0;
  }

  class Scheduled {
    host = new Host;
    sending = Object.create(null);
    fired = [];
    dialog = "None";
    $queue() {
      return this.host.get("queue") ?? [];
    }
    $keep(queue) {
      sort_by_key(queue, (item) => [item.at, item.n]), this.host.put("queue", queue), this.$arm(queue);
    }
    $arm(queue) {
      let value19 = first(queue);
      if (value19 == null) {
        post("timers.cancel", { tag: "due" });
        return;
      }
      let wait = clamp(saturating_sub(value19.at, now_ms()), 1000, LONGEST_MS);
      post("timers.after", { interval_ms: wait, tag: "due" });
    }
    $send_due() {
      let now = now_ms(), grace = integer(Math.max(this.host.integer("grace"), 0)) * 60000, queue = this.$queue(), dropped = 0;
      if (retain(queue, (item) => {
        let late = item.at + grace < now;
        return dropped += Number(late), !late;
      }), dropped > 0)
        toast(`${dropped} scheduled message${(() => {
          if (equal(dropped, 1))
            return "";
          else
            return "s";
        })()} came due while Yapfast was closed and ${(() => {
          if (equal(dropped, 1))
            return "was";
          else
            return "were";
        })()} dropped`);
      let most = integer(clamp(this.host.integer("per_minute"), 1, 5)), minute = Math.trunc(now / 60000);
      retain(this.fired, (arg20) => {
        let at = arg20[0];
        return equal(at, minute);
      });
      let allowed = next_allowed(queue, this.fired, now, most);
      if (allowed == null && is_some_and(first(queue), (item) => item.at <= now)) {
        this.host.put("queue", queue), post("timers.after", { interval_ms: 60000 - now % 60000 + 50, tag: "due" });
        return;
      }
      {
        let index = allowed;
        if (index != null) {
          let item = remove(queue, index);
          this.fired = append(this.fired, [minute, clone(item.room)]), this.host.put("queue", queue);
          let tag = `sent:${item.n}`;
          {
            let value22 = this.host.ask("messages.send", { room: item.room, body: item.text }, tag);
            if (value22 != null) {
              let answer = value22;
              this.$sent(item, answer);
            } else if (value22 == null)
              insert(this.sending, tag, item);
          }
          let queue23 = this.$queue();
          {
            let value24 = first(queue23);
            if (value24 != null && (() => value24.at <= now)()) {
              let next = value24;
              post("timers.after", { interval_ms: SPACING_MS, tag: "due" });
            } else if ((() => iter(queue23).any((item25) => item25.at <= now))())
              post("timers.after", { interval_ms: SPACING_MS, tag: "due" });
            else
              this.$arm(queue23);
          }
        } else
          this.$keep(queue);
      }
    }
    $draw() {
      if (this.host.boolean("button"))
        set_slot("composer", tree([row([icon_button("schedule", "calendar", "Schedule a message")])]));
      else
        clear_slot("composer");
    }
    $offset_minutes() {
      let value26 = this.host.ask("app.locale", {}, "locale");
      if (value26 != null && has(value26, "ok")) {
        let locale = value26.ok;
        return as_i64(locale?.utc_offset_minutes) ?? 0;
      } else
        return 0;
    }
    $add(room, when, text) {
      let now = now_ms(), value27 = parse_when(when, now, this.$offset_minutes());
      if (value27 == null)
        return error("I couldn't read that time. Try 10m, 1h30m, 18:30 or 2026-12-24 09:00.");
      let at = value27;
      if (at <= now)
        return error("That time has passed.");
      let queue = this.$queue(), n = (map(iter(queue), (item) => item.n).max() ?? 0) + 1;
      return queue = append(queue, Object.assign(new Item, { n, room, text, at, tries: 0 })), this.$keep(queue), `Scheduled ${when_words(at, now)}.`;
    }
    $show_list() {
      let now = now_ms(), queue = this.$queue(), rows = [row([title("Scheduled Messages")])];
      if (is_empty(queue))
        rows = append(rows, row([
          empty_state("calendar", "No scheduled messages", "Schedule one with /schedule or the calendar button beside the message box.")
        ]));
      for (let item28 of items(queue)) {
        let item = item28, sub = `${room_words(item.room)} · ${when_words(item.at, now)}`;
        rows = append(rows, row([
          list_row("", clip(item.text, 80), sub, !1, [
            small(danger(`cancel.${item.n}`, "Remove"))
          ])
        ]));
      }
      let buttons = [];
      if (!is_empty(queue))
        buttons = append(buttons, danger("clear", "Clear all"));
      buttons = append(buttons, primary("close", "Close")), rows = append(rows, end_buttons(buttons)), this.dialog = "List", dialog(tree(rows));
    }
    $show_form(room) {
      let value30 = (() => {
        let value29 = take(this.dialog, (next) => this.dialog = next);
        if (value29?.variant === "Form") {
          let { specific, when, text } = value29;
          return [specific, when, text];
        } else
          return [!1, "", ""];
      })(), specific = value30[0], when = value30[1], text = value30[2];
      this.$draw_form(room, specific, when, text, "");
    }
    $draw_form(room, specific, when, text2, error) {
      let place31;
      if (is_dm(room))
        place31 = "a direct message";
      else
        place31 = "this channel";
      let rows = [
        row([title("Schedule Message")]),
        card([text(`Scheduling for: **${place31}**`)]),
        row([caption("Schedule type")]),
        row([
          segmented("mode", ["Delay", "Specific Time"], (() => {
            if (specific)
              return "Specific Time";
            else
              return "Delay";
          })())
        ]),
        row([
          caption((() => {
            if (specific)
              return "Time";
            else
              return "Delay (minutes)";
          })())
        ]),
        row([
          input("when", (() => {
            if (specific)
              return "18:30 or 2026-12-24 09:00";
            else
              return "5";
          })(), when)
        ]),
        row([caption("Message")]),
        row([input("text", "What to send", text2)])
      ];
      if (!is_empty(error))
        rows = append(rows, row([toned(text(error), "danger")]));
      rows = append(rows, end_buttons([secondary("cancel", "Cancel"), primary("schedule", "Schedule")])), dialog(tree(rows)), this.dialog = { variant: "Form", ...{ room, specific, when, text: text2 } };
    }
    $dialog_input(id, value) {
      let value32 = this.dialog;
      if (value32?.variant === "Form") {
        let { room, specific, when, text } = value32;
        {
          let value33 = id;
          if (value33 === "when")
            value32.when = value;
          else if (value33 === "text")
            value32.text = value;
          else if (value33 === "mode") {
            let value34 = [clone(room), clone(text)], room35 = value34[0], text36 = value34[1];
            this.$draw_form(room35, equal(value, "Specific Time"), "", text36, "");
          } else if (value33 === "schedule") {
            let value37 = [clone(room), specific, clone(when), clone(text)], room38 = value37[0], specific39 = value37[1], when40 = value37[2], text41 = value37[3], said42;
            if (!specific39 && chars(when40.trim()).all((c) => is_ascii_digit(c)) && !is_empty(when40.trim()))
              said42 = `${when40.trim()}m`;
            else
              said42 = clone(when40);
            let error43;
            if (is_empty(text41.trim()))
              error43 = "Please type the message to schedule.";
            else {
              let value44 = this.$add(clone(room38), said42, clone(text41));
              if (!failed(value44)) {
                let done = value44;
                this.dialog = "None", clear_slot("dialog"), toast(done), error43 = void 0;
              } else if (failed(value44) && (() => {
                let why = value44.failure;
                return specific39;
              })())
                error43 = value44.failure;
              else if (failed(value44))
                error43 = "Please enter a valid delay (minimum 1 minute).";
            }
            {
              let error46 = error43;
              if (error46 != null)
                this.$draw_form(room38, specific39, when40, text41, error46);
            }
          } else if (value33 === "cancel")
            this.dialog = "None", clear_slot("dialog");
        }
      } else if (value32 === "List") {
        let queue = this.$queue();
        if (equal(id, "close")) {
          this.dialog = "None", clear_slot("dialog");
          return;
        }
        if (equal(id, "clear"))
          queue = clear(queue);
        else {
          let value47, n;
          if ((value47 = and_then(strip_prefix(id, "cancel."), (n) => ok(parse(n))), value47 != null) && (n = value47, !0))
            retain(queue, (item) => !equal(item.n, n));
          else
            return;
        }
        this.$keep(queue), this.$show_list();
      }
    }
    $sent(item, answer) {
      let why48;
      {
        let value49 = answer;
        if (has(value49, "ok")) {
          if (this.host.boolean("toast"))
            toast(`Sent a scheduled message: ${clip(item.text, 60)}`);
          return;
        } else if (has(value49, "denied"))
          why48 = value49.error?.message ?? value49.denied?.reason;
        else if (has(value49, "error"))
          why48 = value49.error?.message ?? value49.denied?.reason;
        else if (value49 === "unsupported")
          why48 = "this Yapfast can't send for plugins";
        else if (has(value49, "pending"))
          return;
      }
      if (item.tries += 1, item.tries >= TRIES) {
        toast(`Failed to send scheduled message “${clip(item.text, 120)}” after ${TRIES} tries: ${why48}`);
        return;
      }
      toast(`Failed to send scheduled message, trying again in 30 seconds: ${why48}`), item.at = now_ms() + RETRY_MS;
      let queue = this.$queue();
      queue = append(queue, item), this.$keep(queue);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw(), this.$send_due();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw();
      for (let item50 of items(answers.replies)) {
        let tag = item50[0], answer = item50[1];
        {
          let item = remove(this.sending, tag);
          if (item != null)
            this.$sent(item, answer);
        }
      }
    }
    $input(_ctx, input) {
      let value52 = input;
      if (value52?.kind === "widget" && (() => {
        let { slot, id, subject } = value52;
        return equal(slot, "composer") && equal(id, "schedule");
      })()) {
        let { slot, id, subject } = value52;
        if (is_empty(subject))
          toast("Open a conversation first.");
        else
          this.$show_form(subject);
      } else if (value52?.kind === "widget" && (() => {
        let { slot, id, value } = value52;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value52;
        this.$dialog_input(id, value);
      } else if (value52?.kind === "dismissed" && (() => {
        let slot = value52.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value52.slot;
        this.dialog = "None";
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "due"))
        this.$send_due();
      return;
    }
    $command(_ctx, command) {
      try {
        let value53 = as_str(command.name);
        if (value53 === "schedule") {
          let text = requireValue(command.options.text), value54 = clone(command.room);
          if (value54 == null)
            return { failed: { message: "Open a conversation first." } };
          let room = value54, when = requireValue(command.options.when);
          return (() => {
            let value55 = this.$add(room, when, text);
            if (!failed(value55))
              return { notice: { text: value55 } };
            else if (failed(value55))
              return { failed: { message: value55.failure } };
          })();
        } else if (value53 === "scheduled")
          return this.$show_list(), "none";
        else if (value53 === "unschedule") {
          let queue = this.$queue(), number = command.options.number ?? 0;
          if (number < 1 || integer(number) > len(queue))
            return { failed: { message: "There is no message with that number in /scheduled." } };
          return remove(queue, integer(number) - 1), this.$keep(queue), { notice: { text: "Cancelled." } };
        } else
          return "none";
      } catch (error) {
        return propagate(error);
      }
    }
  }
  var plugin = new Scheduled;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
