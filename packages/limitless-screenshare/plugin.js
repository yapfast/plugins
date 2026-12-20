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

  // packages/limitless-screenshare/main.js
  var exports_main = {};
  __export(exports_main, {
    Limitless: () => Limitless,
    RESOLUTIONS: () => RESOLUTIONS,
    presets: () => presets,
    streaming: () => streaming,
    typed_fps: () => typed_fps
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/limitless-screenshare/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.limitless-screenshare",
    name: "Limitless Screenshare",
    version: "1.0.4",
    description: "Go Live at any frame rate from 1 to 120 and at any of Yapfast's resolutions, from one dialog in the voice panel: pick a resolution, type a frame rate or press one of your presets, then Go live. Yapfast's own share menu stops at 60 fps; this adds the rest. Sharing at a high rate needs a fast connection and a strong computer. A port of Equicord's LimitlessScreenshare.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/limitless-screenshare",
    source: "https://github.com/yapfast/plugins/tree/main/packages/limitless-screenshare",
    script: "plugin.js",
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "voice.read",
        "voice.control",
        "voice.screen",
        "storage"
      ]
    },
    settings: [
      {
        key: "max_fps",
        type: "integer",
        label: "Max FPS for the range",
        description: "The most the frame rate field takes. Yapfast's encoder allows up to 120.",
        default: 120,
        min: 1,
        max: 120
      },
      {
        key: "fps_presets",
        type: "string",
        label: "Frame rate presets",
        description: "Numbers separated by commas; each is a button in the dialog. Numbers above the max are left out.",
        default: "15, 30, 60",
        max_length: 64,
        pattern: "^[0-9 ,]*$"
      },
      {
        key: "show_480",
        type: "bool",
        label: "Offer 480p",
        description: "Whether the dialog lists 480p as a resolution.",
        default: !0
      },
      {
        key: "show_720",
        type: "bool",
        label: "Offer 720p",
        description: "Whether the dialog lists 720p as a resolution.",
        default: !0
      },
      {
        key: "show_1080",
        type: "bool",
        label: "Offer 1080p",
        description: "Whether the dialog lists 1080p as a resolution.",
        default: !0
      },
      {
        key: "show_1440",
        type: "bool",
        label: "Offer 1440p",
        description: "Whether the dialog lists 1440p as a resolution.",
        default: !0
      },
      {
        key: "show_source",
        type: "bool",
        label: "Offer Source",
        description: "Whether the dialog lists Source as a resolution.",
        default: !0
      },
      {
        key: "default_resolution",
        type: "select",
        label: "Starting resolution",
        description: "What the dialog starts on when there's no pick to remember.",
        default: "1080",
        options: [
          {
            value: "480",
            label: "480p"
          },
          {
            value: "720",
            label: "720p"
          },
          {
            value: "1080",
            label: "1080p"
          },
          {
            value: "1440",
            label: "1440p"
          },
          {
            value: "source",
            label: "Source"
          }
        ]
      },
      {
        key: "default_fps",
        type: "integer",
        label: "Starting frame rate",
        default: 60,
        min: 1,
        max: 120
      },
      {
        key: "remember",
        type: "bool",
        label: "Remember my last pick",
        description: "The dialog opens on what Go live last used.",
        default: !0
      },
      {
        key: "button",
        type: "select",
        label: "Stream quality button",
        description: "Where the button that opens the dialog sits.",
        default: "panel",
        options: [
          {
            value: "panel",
            label: "In the voice panel"
          },
          {
            value: "call",
            label: "In the call's controls"
          },
          {
            value: "off",
            label: "No button"
          }
        ]
      }
    ],
    limits: {
      memory_pages: 48
    }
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_unstable = (x) => x.sort(cmp);
  function dedup(x) {
    let i = 0;
    for (let v of x)
      if (!i || !equal(x[i - 1], v))
        x[i++] = v;
    x.length = i;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var is_finite = Number.isFinite, chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []);
  var call_send = call;
  var from = to_owned;
  var fract = (x) => x - Math.trunc(x);
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function dropdown(id, label, options, value) {
    return { kind: "dropdown", id, text: clip(label, 64), options, value };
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function segmented(id, options, value) {
    return { kind: "segmented", id, options, value };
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // kit/voice.js
  function go_live(resolution, fps) {
    let payload = Object.create(null);
    {
      let resolution2 = resolution;
      if (resolution2 != null)
        insert(payload, "resolution", from(enumName(resolution2)));
    }
    {
      let fps4 = fps;
      if (fps4 != null)
        insert(payload, "fps", from(clamp(fps4, 1, 120)));
    }
    return Request.new_("voice.go_live", payload);
  }
  function stop_live() {
    return Request.new_("voice.stop_live", {});
  }
  class Resolution {
    $name() {
      let value9 = this;
      if (value9 === "480")
        return "480";
      else if (value9 === "720")
        return "720";
      else if (value9 === "1080")
        return "1080";
      else if (value9 === "1440")
        return "1440";
      else if (value9 === "Source")
        return "source";
    }
    static parse(word) {
      let value10 = as_str(trim_end_matches(word.trim(), ["p", "P"]).toLowerCase());
      if (value10 === "480")
        return "480";
      else if (value10 === "720")
        return "720";
      else if (value10 === "1080")
        return "1080";
      else if (value10 === "1440")
        return "1440";
      else if (value10 === "source")
        return "Source";
      else
        return;
    }
  }

  // packages/limitless-screenshare/main.js
  var RESOLUTIONS = [
    ["480", "480p"],
    ["720", "720p"],
    ["1080", "1080p"],
    ["1440", "1440p"],
    ["source", "Source"]
  ];
  function presets(text, max) {
    let found = collect(filter(split(text, (c) => equal(c, ",") || is_whitespace(c)).filter_map((word) => ok(parse(word))), (fps) => contains(range(1, clamp(max, 1, 120) + 1), fps)));
    return sort_unstable(found), dedup(found), found;
  }
  function typed_fps(text, max) {
    try {
      let value = requireValue(ok(parse(text.trim())));
      if (!is_finite(value))
        return;
      return integer(clamp(integer(Math.round(value)), 1, integer(clamp(max, 1, 120))));
    } catch (error) {
      return propagate(error);
    }
  }
  function streaming() {
    let call = answer(Request.new_("voice.state", null).$call());
    return is_some_and(call, (call1) => as_bool(call1?.streaming) ?? !1);
  }

  class Limitless {
    host = new Host;
    dialog = !1;
    resolution = "";
    fps = 0;
    starting = !1;
    $max_fps() {
      return integer(clamp(this.host.integer("max_fps"), 1, 120));
    }
    $offered() {
      let shown = collect(filter(iter(RESOLUTIONS), (arg2) => {
        let value = arg2[0];
        return this.host.boolean(`show_${value}`);
      }));
      if (is_empty(shown))
        return clone(RESOLUTIONS);
      else
        return shown;
    }
    $start_pick() {
      let remembered3;
      if (this.host.boolean("remember"))
        remembered3 = this.host.get("last");
      else
        remembered3 = void 0;
      let value4 = otherwise(remembered3, () => [
        this.host.string("default_resolution"),
        integer(clamp(this.host.integer("default_fps"), 1, 120))
      ]), resolution = value4[0], fps = value4[1];
      if (this.fps = clamp(fps, 1, this.$max_fps()), this.resolution = (() => {
        if (Resolution.parse(resolution) != null)
          return resolution;
        else
          return "1080";
      })(), !iter(this.$offered()).any((arg5) => {
        let value = arg5[0];
        return equal(value, this.resolution);
      }))
        this.resolution = this.$offered()[0][0];
    }
    $draw() {
      let button = tree([row([icon_button("open", "sparkles", "Stream quality")])]);
      {
        let value6 = as_str(this.host.string("button"));
        if (value6 === "panel")
          set_slot("voice.panel", button), clear_slot("call.actions");
        else if (value6 === "call")
          set_slot("call.actions", button), clear_slot("voice.panel");
        else
          clear_slot("voice.panel"), clear_slot("call.actions");
      }
      if (this.dialog)
        this.$draw_dialog();
    }
    $draw_dialog() {
      let offered = this.$offered(), labels = collect(map(iter(offered), (arg7) => arg7[1])), current = map(find(iter(offered), (arg9) => {
        let value = arg9[0];
        return equal(value, this.resolution);
      }), (arg8) => arg8[1]) ?? "", max = this.$max_fps(), rows = [
        row([title("Stream quality")]),
        row([
          setting("Resolution", "Yapfast's own sizes; Source is the screen's.", dropdown("resolution", "", labels, current))
        ]),
        row([
          setting("Frame rate", `1 to ${max} frames a second.`, number("fps", "", Number(this.fps), 1, Number(max), 1))
        ])
      ], presets10 = presets(this.host.string("fps_presets"), max);
      if (!is_empty(presets10)) {
        let labels11 = collect(map(iter(presets10), (fps) => `${fps} fps`)), shown = collect(map(iter(labels11), as_str)), current12 = map(iter(presets10).position((fps) => equal(fps, this.fps)), (at) => as_str(labels11[at])) ?? "";
        rows = append(rows, row([segmented("preset", shown, current12)]));
      }
      let streaming13 = streaming();
      if (rows = append(rows, row([
        muted("Shares the screen or window you picked last (on Wayland, what the system's dialog picks). A high frame rate takes a fast connection and a strong computer.")
      ])), streaming13)
        rows = append(rows, row([
          muted("Restarting a share briefly stops it; on Wayland the system asks again what to share.")
        ]));
      rows = append(rows, end_buttons([
        primary("golive", (() => {
          if (streaming13)
            return "Restart live";
          else
            return "Go live";
        })())
      ])), dialog(tree(rows));
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Frame rate", [form(["max_fps", "fps_presets"])]);
      rows = extended(rows, group("Resolutions", [form(["show_480", "show_720", "show_1080", "show_1440", "show_source"])])), rows = extended(rows, group("Starting pick", [form(["default_resolution", "default_fps", "remember"])])), rows = extended(rows, group("Button", [form(["button"])])), set_slot("settings.page", tree(rows));
    }
    $live() {
      if (this.starting || Resolution.parse(this.resolution) == null)
        return;
      if (streaming()) {
        this.starting = !0;
        {
          let answer = stop_live().$ask(this.host, "stop");
          if (answer != null)
            this.$stopped(answer);
        }
        return;
      }
      this.$start();
    }
    $start() {
      let value15 = Resolution.parse(this.resolution);
      if (value15 == null) {
        this.starting = !1;
        return;
      }
      let resolution = value15;
      this.starting = !0;
      {
        let answer = go_live(resolution, this.fps).$ask(this.host, "golive");
        if (answer != null)
          this.$went_live(answer);
      }
    }
    $stopped(answer) {
      let value17 = answer;
      if (has(value17, "denied") || has(value17, "error")) {
        let reason = value17.error?.message ?? value17.denied?.reason;
        this.starting = !1, toast(`Couldn't restart: ${reason}`);
      } else
        this.$start();
    }
    $went_live(answer) {
      this.starting = !1;
      {
        let value18 = answer;
        if (has(value18, "ok")) {
          if (this.host.boolean("remember"))
            this.host.put("last", [clone(this.resolution), this.fps]);
          this.dialog = !1, clear_slot("dialog");
        } else if (has(value18, "denied") || has(value18, "error")) {
          let reason = value18.error?.message ?? value18.denied?.reason;
          toast(`Couldn't go live: ${reason}`);
        }
      }
    }
    $widget(id, value) {
      let value19 = id;
      if (value19 === "open")
        this.$start_pick(), this.dialog = !0, this.$draw_dialog();
      else if (value19 === "resolution") {
        let value20, value22;
        if ((value20 = find(iter(this.$offered()), (arg21) => {
          let label = arg21[1];
          return equal(label, value);
        }), value20 != null) && (value22 = value20[0], !0))
          this.resolution = value22;
      } else if (value19 === "fps") {
        let fps = typed_fps(value, this.$max_fps());
        if (fps != null)
          this.fps = fps, this.$draw_dialog();
      } else if (value19 === "golive")
        this.$live();
      else if (value19 === "preset") {
        let value24, fps;
        if ((value24 = and_then(split_whitespace(value).next(), (n) => ok(parse(n))), value24 != null) && (fps = value24, !0))
          this.fps = clamp(fps, 1, this.$max_fps()), this.$draw_dialog();
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item25 of items(answers.replies)) {
        let tag = item25[0], answer = item25[1];
        {
          let value26 = as_str(tag);
          if (value26 === "stop")
            this.$stopped(answer);
          else if (value26 === "golive")
            this.$went_live(answer);
        }
      }
      if (answers.touched())
        this.$draw();
    }
    $input(_ctx, input) {
      let value27 = input;
      if (value27?.kind === "widget" && (() => {
        let { slot, id, value } = value27;
        return (() => {
          let value28 = as_str(slot);
          if (value28 === "voice.panel" || value28 === "call.actions" || value28 === "dialog")
            return !0;
          else
            return !1;
        })();
      })()) {
        let { slot, id, value } = value27;
        this.$widget(id, value);
      } else if (value27?.kind === "widget" && (() => {
        let { slot, id } = value27;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id } = value27;
        this.$draw_page();
      } else if (value27?.kind === "dismissed" && (() => {
        let slot = value27.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value27.slot;
        this.dialog = !1;
      }
    }
  }
  var plugin = new Limitless;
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
