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

  // packages/custom-timestamps/main.js
  var exports_main = {};
  __export(exports_main, {
    AGO: () => AGO,
    CustomTimestamps: () => CustomTimestamps,
    DAYS: () => DAYS2,
    SECTIONS: () => SECTIONS,
    preset: () => preset
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/custom-timestamps/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.custom-timestamps",
    name: "Custom Timestamps",
    version: "1.0.1",
    description: "Show each message's time in a pattern of your own, different for today, yesterday, this week and older days. A port of Equicord's CustomTimestamps and BetterDiscord's CompleteTimestamps; the 12/24-hour clock, seconds and date order are already in Settings > Messages.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/custom-timestamps",
    source: "https://github.com/yapfast/plugins/tree/main/packages/custom-timestamps",
    script: "plugin.js",
    activation: { on: ["startup"] },
    permissions: { capabilities: ["ui.modify"] },
    settings: [
      {
        key: "preset",
        type: "select",
        label: "Start from",
        description: "A ready-made set of patterns. The patterns below, when filled in, win over it.",
        default: "yapfast",
        options: [
          { value: "yapfast", label: "Yapfast's own times" },
          { value: "equicord", label: "Equicord's default" },
          { value: "calendar12", label: "Today at 2:30 PM" },
          { value: "calendar24", label: "Today at 14:30" },
          { value: "iso", label: "2026-11-29 14:30 on every day" },
          { value: "weekday", label: "Short, by age" }
        ]
      },
      { key: "every_day", type: "string", label: "One pattern for every day", description: "Used for any day below that is left empty. Words go in [brackets]. Tokens: YYYY YY MMMM MMM MM M Do DD D dddd ddd HH H hh h mm m ss s A a (moment.js).", default: "", max_length: 64 },
      { key: "same_day", type: "string", label: "Today", description: "Messages sent today, for example [Today at] h:mm A", default: "", max_length: 64 },
      { key: "last_day", type: "string", label: "Yesterday", description: "For example [Yesterday at] h:mm A", default: "", max_length: 64 },
      { key: "last_week", type: "string", label: "The six days before", description: "For example dddd [at] HH:mm", default: "", max_length: 64 },
      { key: "other", type: "string", label: "Older days", description: "For example YYYY-MM-DD HH:mm:ss", default: "", max_length: 64 }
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
  var failed = (x) => has(x, "failure");
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  var call_send = call;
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // kit/request.js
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

  // kit/media.js
  function pattern(words) {
    let line = (lines(words).next() ?? "").trim();
    return !is_empty(line) ? (() => joinText(chars(line).take(TimeOptions.PATTERN_CHARS)))() : void 0;
  }
  class TimeOptions {
    toJSON() {
      let result = { ...this };
      if (this.same_day == null)
        delete result.same_day;
      if (this.last_day == null)
        delete result.last_day;
      if (this.last_week == null)
        delete result.last_week;
      if (this.other == null)
        delete result.other;
      return result;
    }
    same_day = void 0;
    last_day = void 0;
    last_week = void 0;
    other = void 0;
    static PATTERN_CHARS = 64;
    static new_() {
      return new TimeOptions;
    }
    $same_day(pattern_words) {
      return this.same_day = pattern(pattern_words), this;
    }
    $last_day(pattern_words) {
      return this.last_day = pattern(pattern_words), this;
    }
    $last_week(pattern_words) {
      return this.last_week = pattern(pattern_words), this;
    }
    $other(pattern_words) {
      return this.other = pattern(pattern_words), this;
    }
    static every_day(pattern_words) {
      return TimeOptions.new_().$same_day(pattern_words).$last_day(pattern_words).$last_week(pattern_words).$other(pattern_words);
    }
    $request() {
      return Request.new_("ui.time_options", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/custom-timestamps/moment.js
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
  ], DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], TOKENS = [
    "YYYY",
    "MMMM",
    "dddd",
    "MMM",
    "ddd",
    "YY",
    "MM",
    "Do",
    "DD",
    "HH",
    "hh",
    "mm",
    "ss",
    "M",
    "D",
    "H",
    "h",
    "m",
    "s",
    "A",
    "a"
  ];
  function civil(days) {
    let weekday = integer(rem_euclid(days + 4, 7)), z = days + 719468, era = div_euclid(z, 146097), day_of_era = rem_euclid(z, 146097), year_of_era = Math.trunc((day_of_era - Math.trunc(day_of_era / 1460) + Math.trunc(day_of_era / 36524) - Math.trunc(day_of_era / 146096)) / 365), day_of_year = day_of_era - (365 * year_of_era + Math.trunc(year_of_era / 4) - Math.trunc(year_of_era / 100)), mp = Math.trunc((5 * day_of_year + 2) / 153), day = day_of_year - Math.trunc((153 * mp + 2) / 5) + 1, month1;
    if (mp < 10)
      month1 = mp + 3;
    else
      month1 = mp - 9;
    return [year_of_era + era * 400 + Number(month1 <= 2), integer(month1), day, weekday];
  }
  function ordinal(day) {
    let suffix2;
    {
      let value3 = [day % 10, day % 100];
      if (value3[1] >= 11 && value3[1] <= 13)
        suffix2 = "th";
      else if (value3[0] === 1)
        suffix2 = "st";
      else if (value3[0] === 2)
        suffix2 = "nd";
      else if (value3[0] === 3)
        suffix2 = "rd";
      else
        suffix2 = "th";
    }
    return `${day}${suffix2}`;
  }
  function format2(local_secs, pattern) {
    let value4 = civil(div_euclid(local_secs, 86400)), year = value4[0], month = value4[1], day = value4[2], weekday = value4[3], in_day = rem_euclid(local_secs, 86400), value5 = [Math.trunc(in_day / 3600), Math.trunc(in_day % 3600 / 60), in_day % 60], hour = value5[0], minute = value5[1], second = value5[2], twelve6;
    if (equal(hour % 12, 0))
      twelve6 = 12;
    else
      twelve6 = hour % 12;
    let out = "", rest = pattern;
    while (!is_empty(rest)) {
      {
        let inner = strip_prefix(rest, "[");
        if (inner != null) {
          let end = find(inner, "]") ?? len(inner);
          out += inner.slice(0, end), rest = get(inner, range(end + 1, void 0)) ?? "";
          continue;
        }
      }
      let value8 = find(iter(TOKENS), (token) => starts_with(rest, token));
      if (value8 == null) {
        let chars2 = chars(rest);
        out = extended(out, chars2.next()), rest = as_str(chars2);
        continue;
      }
      let token = value8;
      {
        let value9 = token;
        if (value9 === "YYYY")
          out += `${format(year, "04")}`;
        else if (value9 === "YY")
          out += `${format(rem_euclid(year, 100), "02")}`;
        else if (value9 === "MMMM")
          out += MONTHS[month - 1];
        else if (value9 === "MMM")
          out += MONTHS[month - 1].slice(0, 3);
        else if (value9 === "MM")
          out += `${format(month, "02")}`;
        else if (value9 === "M")
          out += to_string(month);
        else if (value9 === "Do")
          out += ordinal(day);
        else if (value9 === "DD")
          out += `${format(day, "02")}`;
        else if (value9 === "D")
          out += to_string(day);
        else if (value9 === "dddd")
          out += DAYS[weekday];
        else if (value9 === "ddd")
          out += DAYS[weekday].slice(0, 3);
        else if (value9 === "HH")
          out += `${format(hour, "02")}`;
        else if (value9 === "H")
          out += to_string(hour);
        else if (value9 === "hh")
          out += `${format(twelve6, "02")}`;
        else if (value9 === "h")
          out += to_string(twelve6);
        else if (value9 === "mm")
          out += `${format(minute, "02")}`;
        else if (value9 === "m")
          out += to_string(minute);
        else if (value9 === "ss")
          out += `${format(second, "02")}`;
        else if (value9 === "s")
          out += to_string(second);
        else if (value9 === "A")
          out += (() => {
            if (hour < 12)
              return "AM";
            else
              return "PM";
          })();
        else
          out += (() => {
            if (hour < 12)
              return "am";
            else
              return "pm";
          })();
      }
      rest = rest.slice(len(token), void 0);
    }
    return out;
  }

  // packages/custom-timestamps/main.js
  var SECTIONS = [["Patterns", ["preset", "every_day", "same_day", "last_day", "last_week", "other"]]], DAYS2 = [
    ["same_day", "Today"],
    ["last_day", "Yesterday"],
    ["last_week", "Three days ago"],
    ["other", "A year ago"]
  ], AGO = [0, 86400, 259200, 31536000];
  function preset(name) {
    let value1 = name;
    if (value1 === "calendar12")
      return ["[Today at] h:mm A", "[Yesterday at] h:mm A", "[Last] dddd [at] h:mm A", "MM/DD/YYYY"];
    else if (value1 === "calendar24")
      return ["[Today at] HH:mm", "[Yesterday at] HH:mm", "[Last] dddd [at] HH:mm", "DD/MM/YYYY"];
    else if (value1 === "equicord")
      return [
        "[Today at] HH:mm:ss",
        "[Yesterday at] HH:mm:ss",
        "ddd DD.MM.YYYY HH:mm:ss",
        "ddd DD.MM.YYYY HH:mm:ss"
      ];
    else if (value1 === "iso")
      return Array.from({ length: 4 }, () => "YYYY-MM-DD HH:mm");
    else if (value1 === "weekday")
      return ["HH:mm", "[Yesterday] HH:mm", "ddd HH:mm", "D MMM YYYY HH:mm"];
    else
      return Array.from({ length: 4 }, () => {
        return;
      });
  }

  class CustomTimestamps {
    host = new Host;
    offset_minutes = 0;
    $patterns() {
      let every = this.$line("every_day"), chosen = this.host.string("preset"), base = preset(chosen), out = [];
      for (let item2 of items(iter(DAYS2).enumerate())) {
        let index = item2[0], key = item2[1][0];
        out[index] = otherwise(otherwise(this.$line(key), () => clone(every)), () => map(base[index], to_owned));
      }
      return out;
    }
    $line(key) {
      let text = this.host.string(key), first = (lines(text).next() ?? "").trim();
      return !is_empty(first) ? (() => first)() : void 0;
    }
    $apply() {
      let value3 = this.$patterns(), same_day = value3[0], last_day = value3[1], last_week = value3[2], other = value3[3], options = TimeOptions.new_();
      {
        let text = same_day;
        if (text != null)
          options = options.$same_day(text);
      }
      {
        let text = last_day;
        if (text != null)
          options = options.$last_day(text);
      }
      {
        let text = last_week;
        if (text != null)
          options = options.$last_week(text);
      }
      {
        let text = other;
        if (text != null)
          options = options.$other(text);
      }
      options.$send();
    }
    $page() {
      let now = integer(Math.trunc(now_ms() / 1000)) + this.offset_minutes * 60, patterns = this.$patterns(), rows = group("Preview", []);
      for (let item8 of items(iter(DAYS2).enumerate())) {
        let index = item8[0], label = item8[1][1], text9;
        {
          let value10 = patterns[index];
          if (value10 != null) {
            let pattern = value10;
            text9 = format2(now - AGO[index], pattern);
          } else if (value10 == null)
            text9 = "Yapfast's own";
        }
        rows = append(rows, row([list_row("", label, text9, !1, [])]));
      }
      rows = extended(rows, sections(SECTIONS)), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all();
      {
        let value11, locale;
        if ((value11 = this.host.ask("app.locale", {}, "locale"), value11 != null && has(value11, "ok")) && (locale = value11.ok, !0))
          this.offset_minutes = as_i64(locale?.utc_offset_minutes) ?? 0;
      }
      this.$apply(), this.$page();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$apply(), this.$page();
    }
    $input(_ctx, input) {
      let value12, slot, id;
      if ((value12 = input, value12?.kind === "widget") && (slot = value12.slot, !0) && (id = value12.id, !0)) {
        if (equal(slot, "settings.page") && equal(id, "#opened"))
          this.$page();
      }
    }
  }
  var plugin = new CustomTimestamps;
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
