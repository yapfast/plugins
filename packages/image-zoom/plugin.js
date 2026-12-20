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

  // packages/image-zoom/main.js
  var exports_main = {};
  __export(exports_main, {
    ImageZoom: () => ImageZoom,
    options: () => options
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/image-zoom/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.image-zoom",
    name: "Image Zoom",
    version: "1.0.1",
    description: "Zoom pictures in Yapfast's viewer with the mouse wheel, the point under the pointer staying put, a drag to pan, a zoom speed, a most zoom and the wheel's direction. Another plugin that also sets one of these wins that one. A port of Vencord's ImageZoom (and Equicord's copy).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/image-zoom",
    source: "https://github.com/yapfast/plugins/tree/main/packages/image-zoom",
    script: "plugin.js",
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "ui.modify"
      ]
    },
    settings: [
      {
        key: "wheel_zoom",
        type: "bool",
        label: "Zoom with the wheel",
        description: "The wheel zooms the picture in Yapfast's viewer about the point under the pointer, and a drag pans it. Yapfast's own Zoom button (click to zoom 2.5 times) stays.",
        default: !0
      },
      {
        key: "invert_scroll",
        type: "bool",
        label: "Invert scroll",
        description: "On, the wheel zooms in when you scroll up (the original's default). Off, it zooms out.",
        default: !0,
        when: {
          enable: {
            setting: "wheel_zoom",
            is: !0
          }
        }
      },
      {
        key: "zoom_speed",
        type: "slider",
        label: "How fast the zoom changes",
        description: "How much one notch of the wheel zooms. 0.5 is Yapfast's own.",
        default: 0.5,
        min: 0.1,
        max: 5,
        step: 0.1,
        when: {
          enable: {
            setting: "wheel_zoom",
            is: !0
          }
        }
      },
      {
        key: "max_zoom",
        type: "slider",
        label: "Most the picture zooms in",
        description: "1 to 50 times. Yapfast's own is 10.",
        default: 10,
        min: 1,
        max: 50,
        step: 1,
        when: {
          enable: {
            setting: "wheel_zoom",
            is: !0
          }
        }
      }
    ],
    limits: {
      memory_pages: 32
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
  function iter(x) {
    return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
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
  var failed = (x) => has(x, "failure");
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var is_finite = Number.isFinite;
  var from_u32 = String.fromCodePoint;
  function index(i) {
    return i < 0 ? void 0 : i;
  }
  var call_send = call;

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
  function within(value, low, high) {
    return is_finite(value) ? (() => clamp(value, low, high))() : void 0;
  }
  class MediaOptions {
    toJSON() {
      let result = { ...this };
      if (this.viewer_zoom == null)
        delete result.viewer_zoom;
      if (this.zoom_speed == null)
        delete result.zoom_speed;
      if (this.max_zoom == null)
        delete result.max_zoom;
      if (this.invert_scroll == null)
        delete result.invert_scroll;
      if (this.video_loop == null)
        delete result.video_loop;
      if (this.voice_loop == null)
        delete result.voice_loop;
      if (this.voice_speed == null)
        delete result.voice_speed;
      return result;
    }
    viewer_zoom = void 0;
    zoom_speed = void 0;
    max_zoom = void 0;
    invert_scroll = void 0;
    video_loop = void 0;
    voice_loop = void 0;
    voice_speed = void 0;
    static new_() {
      return new MediaOptions;
    }
    $viewer_zoom(on) {
      return this.viewer_zoom = on, this;
    }
    $zoom_speed(speed) {
      return this.zoom_speed = within(speed, 0.1, 5), this;
    }
    $max_zoom(most) {
      return this.max_zoom = within(most, 1, 50), this;
    }
    $invert_scroll(invert) {
      return this.invert_scroll = invert, this;
    }
    $video_loop(on) {
      return this.video_loop = on, this;
    }
    $voice_loop(on) {
      return this.voice_loop = on, this;
    }
    $voice_speed(speed) {
      return this.voice_speed = within(speed, 0.5, 2), this;
    }
    $request() {
      return Request.new_("ui.media_options", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/image-zoom/main.js
  function options(wheel, invert, speed, most) {
    if (!wheel)
      return MediaOptions.new_();
    return MediaOptions.new_().$viewer_zoom(!0).$invert_scroll(!invert).$zoom_speed(speed).$max_zoom(most);
  }

  class ImageZoom {
    host = new Host;
    $apply() {
      options(this.host.boolean("wheel_zoom"), this.host.boolean("invert_scroll"), this.host.number("zoom_speed"), this.host.number("max_zoom")).$send();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$apply();
      return;
    }
    $answered(ctx) {
      if (this.host.absorb(ctx).touched())
        this.$apply();
    }
  }
  var plugin = new ImageZoom;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
    }
  });
})();
