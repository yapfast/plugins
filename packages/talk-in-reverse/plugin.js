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

  // packages/talk-in-reverse/main.js
  var exports_main = {};
  __export(exports_main, {
    Reverse: () => Reverse,
    flip: () => flip,
    plain: () => plain,
    reversed: () => reversed,
    runs: () => runs,
    untouchable: () => untouchable
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/talk-in-reverse/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.talk-in-reverse",
    name: "Talk In Reverse",
    version: "1.0.2",
    description: "A composer switch that sends what you write backwards, by letter or by word, leaving code and links as written if you like. A port of Equicord's TalkInReverse.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/talk-in-reverse",
    source: "https://github.com/yapfast/plugins/tree/main/packages/talk-in-reverse",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup"] },
    permissions: { capabilities: ["messages.intercept", "keybinds"] },
    keybinds: [{ action: "toggle", label: "Turn sending backwards on or off" }],
    settings: [
      {
        key: "mode",
        type: "select",
        label: "Mode",
        description: "What gets reversed",
        default: "letters",
        options: [{ value: "letters", label: "Every letter" }, { value: "words", label: "The order of the words" }, { value: "each_word", label: "Each word on its own" }]
      },
      { key: "keep", type: "bool", label: "Keep Code And Links", description: "Leave code, links and mentions as written", default: !1 },
      { key: "show_button", type: "bool", label: "Show Icon", description: "Show a button in the chat bar to toggle reversing", default: !0 }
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var concat = (x) => x.some(Array.isArray) ? x.flat() : x.join("");
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1));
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
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];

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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/talk-in-reverse/main.js
  function flip(text) {
    return joinText(chars(text).rev());
  }
  function untouchable(word) {
    let named = trim_end_matches(word, [".", ",", "!", "?", ")", ";"]), shortcode = len(named) >= 3 && starts_with(named, ":") && ends_with(named, ":") && chars(named.slice(1, len(named) - 1)).all((c) => is_ascii_alphanumeric(c) || equal(c, "_"));
    return starts_with(word, "http://") || starts_with(word, "https://") || starts_with(word, "<@") || starts_with(word, "<#") || starts_with(word, "<:") || starts_with(word, "<a:") || starts_with(word, "<t:") || starts_with(word, "@") && len(word) > 1 || shortcode;
  }
  function runs(text) {
    let out = [], rest = text;
    {
      let value1, at;
      while ((value1 = find(rest, "`"), value1 != null) && (at = value1, !0)) {
        if (at > 0)
          out = append(out, [!1, rest.slice(0, at)]);
        let from = rest.slice(at, void 0), ticks = chars(from).take_while((c) => equal(c, "`")).count(), fence = from.slice(0, ticks), end = map_or(find(from.slice(ticks, void 0), fence), len(from), (close) => ticks + close + ticks);
        out = append(out, [!0, from.slice(0, end)]), rest = from.slice(end, void 0);
      }
    }
    if (!is_empty(rest))
      out = append(out, [!1, rest]);
    return out;
  }
  function plain(text, mode, keep) {
    if (equal(mode, "letters") && !keep)
      return flip(text);
    let pieces = [], word = "", space = "";
    for (let item2 of items(chars(text))) {
      let c = item2;
      if (is_whitespace(c)) {
        if (!is_empty(word))
          pieces = append(pieces, [!0, take(word, (next) => word = next)]);
        space = append(space, c);
      } else {
        if (!is_empty(space))
          pieces = append(pieces, [!1, take(space, (next) => space = next)]);
        word = append(word, c);
      }
    }
    if (!is_empty(word))
      pieces = append(pieces, [!0, word]);
    if (!is_empty(space))
      pieces = append(pieces, [!1, space]);
    let words = collect(map(filter(iter(pieces).enumerate(), (arg4) => arg4[1][0]), (arg3) => arg3[0]));
    if (equal(mode, "letters")) {
      let originals = collect(map(iter(pieces), (p) => clone(p[1]))), n = len(originals), out = Array.from({ length: n }, () => "");
      for (let item5 of items(iter(originals).enumerate())) {
        let i = item5[0], piece = item5[1], target = n - 1 - i;
        out[target] = (() => {
          if (is_empty(piece) || pieces[i][0] && untouchable(piece))
            return clone(piece);
          else
            return flip(piece);
        })();
      }
      return concat(out);
    }
    let kept = collect(map(iter(pieces), (p) => keep && p[0] && untouchable(p[1]))), keepable = (i) => kept[i];
    if (equal(mode, "words")) {
      let movable = collect(filter(iter(words), (i) => !keepable(i))), values = collect(map(iter(movable), (i) => clone(pieces[i][1])));
      for (let item6 of items(zip(iter(movable), iter(values).rev()))) {
        let slot = item6[0], value = item6[1];
        pieces[slot][1] = value;
      }
    } else
      for (let item7 of items(drain(words, range(0, void 0)))) {
        let i = item7;
        if (!keepable(i))
          pieces[i][1] = flip(pieces[i][1]);
      }
    return joinText(map(iter(pieces), (p) => p[1]));
  }
  function reversed(text, mode, keep) {
    if (!keep)
      return plain(text, mode, !1);
    let parts = runs(text);
    if (equal(mode, "letters")) {
      let n = len(parts), out = Array.from({ length: n }, () => "");
      for (let item8 of items(iter(parts).enumerate())) {
        let i = item8[0], code = item8[1][0], piece = item8[1][1];
        out[n - 1 - i] = (() => {
          if (code)
            return piece;
          else
            return plain(piece, mode, !0);
        })();
      }
      return concat(out);
    }
    return joinText(map(iter(parts), (arg9) => {
      let code = arg9[0], piece = arg9[1];
      if (code)
        return piece;
      else
        return plain(piece, mode, !0);
    }));
  }

  class Reverse {
    host = new Host;
    on = !1;
    $draw() {
      if (!this.host.boolean("show_button")) {
        clear_slot("composer");
        return;
      }
      let words10;
      if (this.on)
        words10 = "Disable Reverse Message";
      else
        words10 = "Enable Reverse Message";
      let button = icon_button("toggle", "refresh", words10);
      if (this.on)
        button.selected = !0, button.tone = "success";
      set_slot("composer", tree([row([button])]));
    }
    $flip_switch() {
      if (this.on = !this.on, !this.host.boolean("show_button"))
        toast((() => {
          if (this.on)
            return "Sending backwards";
          else
            return "Sending normally";
        })());
      this.$draw();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.on = !1, this.$draw();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$draw();
    }
    $hook(_ctx, hook) {
      let value12 = filter(hook.subject.draft, (arg11) => equal(hook.hook, "message_pre_send"));
      if (value12 == null)
        return "unchanged";
      let draft = value12;
      if (!this.on || is_empty(draft.body.trim()))
        return "unchanged";
      let body = reversed(draft.body, this.host.string("mode"), this.host.boolean("keep"));
      return { changed: { draft: Object.assign(clone(draft), { body }) } };
    }
    $input(_ctx, input) {
      let value13 = input;
      if (value13?.kind === "widget" && (() => {
        let id = value13.id;
        return equal(id, "toggle");
      })()) {
        let id = value13.id;
        this.$flip_switch();
      } else if (value13?.kind === "keybind" && (() => {
        let action = value13.action;
        return equal(action, "toggle");
      })()) {
        let action = value13.action;
        this.$flip_switch();
      }
    }
  }
  var plugin = new Reverse;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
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
