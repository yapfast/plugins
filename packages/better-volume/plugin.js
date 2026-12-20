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

  // packages/better-volume/main.js
  var exports_main = {};
  __export(exports_main, {
    BetterVolume: () => BetterVolume,
    Dialog: () => Dialog,
    NORMAL: () => NORMAL,
    STREAM_NORMAL: () => STREAM_NORMAL,
    Saved: () => Saved,
    bare: () => bare,
    key: () => key,
    normal: () => normal,
    parse: () => parse2,
    same: () => same
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/better-volume/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.better-volume",
    name: "Better Volume",
    version: "1.0.1",
    description: "Type an exact volume for someone in your call, or for their stream, from their menu. Yapfast's own sliders (up to 400 percent) stay as they are; this adds the number field and keeps your values for the next call. A port of BetterDiscord's BetterVolume.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/better-volume",
    source: "https://github.com/yapfast/plugins/tree/main/packages/better-volume",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:voice_state"
      ]
    },
    permissions: {
      capabilities: [
        "storage",
        "voice.read",
        "voice.control"
      ]
    },
    settings: [
      {
        key: "reapply",
        type: "bool",
        label: "Set saved volumes again",
        description: "Yapfast doesn't keep volumes a plugin sets. On sets the numbers you typed again when they are in your call, unless you moved that person's slider in Yapfast since (then the slider wins and the number is forgotten).",
        default: !0
      }
    ],
    menus: [
      {
        target: "user",
        icon: "volume",
        label: "Set user volume",
        action: "user"
      },
      {
        target: "user",
        icon: "headphones",
        label: "Set stream volume",
        action: "stream"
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has;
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var abs_diff = (a, b) => Math.abs(a - b);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var is_finite = Number.isFinite, chars = (x) => iter(Array.from(x));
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
  var call_send = call;
  var fract = (x) => x - Math.trunc(x);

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

  // kit/request.js
  function answer(answer1) {
    let value2 = answer1;
    if (has(value2, "ok")) {
      let value = value2.ok;
      return ok(clone(value));
    } else
      return;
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
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function number(id, text15, value, min, max, step) {
    return {
      kind: "number",
      id,
      text: clip(text15, 64),
      value: number_text(value),
      min,
      max,
      step
    };
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function title(text35) {
    return cell("title", text35);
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
  function dialog_about(subject, tree64) {
    post("ui.open_dialog", { tree: tree64, subject });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // kit/voice.js
  var MAX_PERCENT = 400;
  function set_volume(person, stream, percent) {
    return Request.new_("voice.set_person_volume", {
      person,
      stream,
      percent: Math.min(percent, MAX_PERCENT)
    });
  }
  function volume_request(person, stream) {
    return Request.new_("voice.person_volume", { person, stream });
  }
  function volume(person, stream) {
    return answer(volume_request(person, stream).$call());
  }

  // packages/better-volume/main.js
  var NORMAL = 100, STREAM_NORMAL = 54;
  function normal(stream) {
    if (stream)
      return STREAM_NORMAL;
    else
      return NORMAL;
  }
  function same(a, b) {
    return abs_diff(a, b) <= 1;
  }
  function bare(id) {
    return rsplit(id, ":").next() ?? id;
  }
  function parse2(text) {
    try {
      let n = requireValue(ok(parse(trim_end_matches(text.trim(), "%").trim())));
      return is_finite(n) ? (() => integer(clamp(Math.round(n), 0, Number(MAX_PERCENT))))() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function key(person, stream) {
    if (stream)
      return `${person}/stream`;
    else
      return person;
  }

  class Saved {
    toJSON() {
      let result = { ...this };
      if (this.user == null)
        delete result.user;
      if (this.stream == null)
        delete result.stream;
      return result;
    }
    user = void 0;
    stream = void 0;
  }

  class Dialog {
    person = "";
    name = "";
    stream = !1;
    percent = 0;
  }

  class BetterVolume {
    host = new Host;
    saved = Object.create(null);
    applied = Object.create(null);
    room = void 0;
    dialog = void 0;
    $open(person, stream) {
      let person1 = bare(person), value2 = volume(person1, stream);
      if (value2 == null) {
        toast("Volume can only be set for someone in your call.");
        return;
      }
      let now = value2, name = this.$name_of(person1);
      this.dialog = Object.assign(new Dialog, {
        person: clone(person1),
        name,
        stream,
        percent: now.percent
      }), this.$draw();
    }
    $name_of(person) {
      let call = answer(Request.new_("voice.state", null).$call());
      return and_then(and_then(and_then(call, (call3) => as_array(call3?.people)), (people) => find(iter(people), (p) => equal(map(as_str(p?.id), bare), person))), (p) => as_str(p?.name)) ?? "This person";
    }
    $draw() {
      let value4 = this.dialog;
      if (value4 == null)
        return;
      let dialog = value4, title5;
      if (dialog.stream)
        title5 = "Stream Volume";
      else
        title5 = "User Volume";
      let rows = [
        row([title(title5)]),
        row([
          muted(`${dialog.name}: type a number from 0 to 400, ${normal(dialog.stream)} is as they come.`)
        ]),
        row([
          number("percent", "Volume (%)", Number(dialog.percent), 0, Number(MAX_PERCENT), 1)
        ]),
        row([at_end(button("reset", "Reset")), at_end(primary("done", "Done"))])
      ];
      dialog_about(dialog.person, tree(rows));
    }
    $apply(person, stream, percent) {
      set_volume(person, stream, percent).$done();
      let entry2 = entry(this.saved, person).$or_insert_with(() => new Saved), slot6;
      if (stream)
        slot6 = entry2.stream;
      else
        slot6 = entry2.user;
      if (entry2[stream ? "stream" : "user"] = percent === normal(stream) ? void 0 : percent, equal(entry2, new Saved))
        remove(this.saved, person);
      insert(this.applied, key(person, stream), percent), this.host.put("saved", this.saved);
    }
    $dialog_input(id, value) {
      let value7 = clone(this.dialog);
      if (value7 == null)
        return;
      let dialog = value7;
      {
        let value8 = id;
        if (value8 === "percent") {
          let percent = parse2(value);
          if (percent != null) {
            this.$apply(dialog.person, dialog.stream, percent);
            {
              let open = this.dialog;
              if (open != null)
                open.percent = percent;
            }
          }
        } else if (value8 === "reset") {
          let normal11 = normal(dialog.stream);
          this.$apply(dialog.person, dialog.stream, normal11);
          {
            let open = this.dialog;
            if (open != null)
              open.percent = normal11;
          }
          this.$draw();
        } else if (value8 === "done")
          this.dialog = void 0, clear_slot("dialog");
      }
    }
    $call(call) {
      try {
        let room = map(as_str(call?.room), to_owned);
        if (!equal(room, this.room))
          this.applied = clear(this.applied);
        if (this.room = room, this.room == null || !this.host.boolean("reapply"))
          return;
        let people = collect(filter(iter(as_array(call?.people)), (p) => !(as_bool(p?.own) ?? !1)).filter_map((p) => {
          try {
            return [bare(requireValue(as_str(p?.id))), as_bool(p?.streaming) ?? !1];
          } catch (error) {
            return propagate(error);
          }
        }));
        retain(this.applied, (k, arg13) => iter(people).any((arg14) => {
          let id = arg14[0];
          return equal(bare(split(k, "/").next() ?? k), id);
        }));
        for (let item15 of items(people)) {
          let id = item15[0], streaming = item15[1];
          for (let item16 of items([!1, !0])) {
            let stream = item16;
            if (stream && !streaming)
              continue;
            let k = key(id, stream), value17 = get(this.saved, id);
            if (value17 == null)
              break;
            let entry = value17, value18 = (() => {
              if (stream)
                return entry.stream;
              else
                return entry.user;
            })();
            if (value18 == null)
              continue;
            let percent = value18;
            if (contains_key(this.applied, k))
              continue;
            let now = map(volume(id, stream), (v) => v.percent);
            if (is_some_and(now, (now19) => !same(now19, normal(stream)) && !same(now19, percent))) {
              this.$forget(id, stream);
              continue;
            }
            set_volume(id, stream, percent).$done(), insert(this.applied, k, percent);
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $forget(person, stream) {
      {
        let entry = get_mut(this.saved, person);
        if (entry != null) {
          if (stream)
            entry.stream = void 0;
          else
            entry.user = void 0;
          if (equal(entry, new Saved))
            remove(this.saved, person);
        }
      }
      this.host.put("saved", this.saved);
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.saved = this.host.get("saved") ?? Object.create(null);
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $event(_ctx, event) {
      if (equal(as_str(event.kind), "voice_state"))
        this.$call(event.payload);
      return;
    }
    $input(_ctx, input) {
      let value21 = input;
      if (value21?.kind === "menu" && (() => {
        let { action, target } = value21;
        return equal(action, "user") || equal(action, "stream");
      })()) {
        let { action, target } = value21;
        this.$open(target, equal(action, "stream"));
      } else if (value21?.kind === "widget" && (() => {
        let { slot, id, value } = value21;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value21;
        this.$dialog_input(id, value);
      } else if (value21?.kind === "dismissed" && (() => {
        let slot = value21.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value21.slot;
        this.dialog = void 0;
      }
    }
  }
  var plugin = new BetterVolume;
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
