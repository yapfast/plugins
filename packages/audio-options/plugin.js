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

  // packages/audio-options/main.js
  var exports_main = {};
  __export(exports_main, {
    AudioOptions: () => AudioOptions,
    options: () => options
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/audio-options/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.audio-options",
    name: "Audio Options",
    version: "1.0.1",
    description: "Download a voice message or copy its address from its menu, play voice messages at a speed you choose (0.5 to 2 times, pitch kept) and start them, sounds and videos in the timeline again when they end. A port of BetterDiscord's AudioOptions, which adds an options button to voice messages.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/audio-options",
    source: "https://github.com/yapfast/plugins/tree/main/packages/audio-options",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "clipboard.write",
        "files.save",
        "media.read",
        "messages.read",
        "servers.read",
        "ui.modify"
      ]
    },
    menus: [
      {
        target: "voice_message",
        icon: "download",
        label: "Download Audio",
        action: "download"
      },
      {
        target: "voice_message",
        icon: "copy",
        label: "Copy Audio URL",
        action: "copy_url"
      }
    ],
    settings: [
      {
        key: "set_speed",
        type: "bool",
        label: "Choose the voice message speed",
        description: "Each voice message starts at the speed below. Yapfast's own speed button still shows and changes its own speed for the message playing; the next one starts at this speed again. Off leaves the speed as Yapfast has it.",
        default: !1
      },
      {
        key: "voice_speed",
        type: "slider",
        label: "Voice message speed",
        description: "0.5 to 2 times as fast; the pitch is kept.",
        default: 1,
        min: 0.5,
        max: 2,
        step: 0.05,
        when: {
          enable: {
            setting: "set_speed",
            is: !0
          }
        }
      },
      {
        key: "loop_sounds",
        type: "bool",
        label: "Play again when it ends",
        description: "Voice messages, and sound files and videos in the timeline, start again when they end. Off leaves it as Yapfast has it.",
        default: !1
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
  function items(x) {
    return x == null ? [] : x[Symbol.iterator] ? x : Object.entries(x);
  }
  function iter(x) {
    return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
  }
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
      if (test(p, x[i]))
        return i;
  }
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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

  // kit/ui.js
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/audio-options/main.js
  function options(set_speed, speed, loop_sounds) {
    let options1 = MediaOptions.new_();
    if (set_speed)
      options1 = options1.$voice_speed(speed);
    if (loop_sounds)
      options1 = options1.$video_loop(!0).$voice_loop(!0);
    return options1;
  }

  class AudioOptions {
    host = new Host;
    $apply() {
      options(this.host.boolean("set_speed"), this.host.number("voice_speed"), this.host.boolean("loop_sounds")).$send();
    }
    $row(want, target) {
      let value2 = rsplit_once(target, ":");
      if (value2 == null)
        return;
      let message = value2[0], index = value2[1], room3;
      {
        let value4 = this.host.ask("rooms.selected", {}, "room");
        if (value4 != null && has(value4, "ok")) {
          let room = value4.ok;
          room3 = as_str(room?.id) ?? "";
        } else
          room3 = "";
      }
      let tag = `${(() => {
        if (equal(want, "Copy"))
          return "copy";
        else
          return "save";
      })()}:${index}`;
      {
        let answer = this.host.ask("messages.get", { room: room3, message }, tag);
        if (answer != null)
          this.$found(tag, answer);
      }
    }
    $found(tag, answer) {
      let value6 = split_once(tag, ":") ?? [tag, "0"], want = value6[0], index = value6[1], index7 = parse(index) ?? 0, value8 = answer;
      if (!has(value8, "ok"))
        return toast("Couldn't read that voice message");
      let message = value8.ok, value9 = and_then(as_array(message?.attachments), (files) => get(files, index7));
      if (value9 == null)
        return toast("That voice message has no file");
      let file = value9, value10 = [as_str(file?.name) ?? "voice-message.ogg", as_str(file?.media) ?? ""], name = value10[0], media = value10[1];
      if (is_empty(media))
        return toast("That voice message has no address");
      if (equal(want, "copy")) {
        let value11 = this.host.ask("clipboard.write", { text: media }, "copied");
        if (value11 != null && has(value11, "denied") || value11 != null && has(value11, "error")) {
          let reason = value11.error?.message ?? value11.denied?.reason;
          toast(`Couldn't copy the address: ${reason}`);
        } else
          toast("Copied audio URL");
      } else {
        let answer13 = this.host.ask("media.get", { url: media }, `bytes:${name}`);
        if (answer13 != null)
          this.$bytes(name, answer13);
      }
    }
    $bytes(name, answer) {
      let value14 = answer;
      if (has(value14, "ok")) {
        let value = value14.ok;
        {
          let value15 = as_str(value?.bytes_base64);
          if (value15 != null) {
            let bytes = value15;
            this.host.ask("files.save", { name, bytes_base64: bytes }, "saved");
          } else if (value15 == null)
            toast("Couldn't read the recording");
        }
      } else if (has(value14, "denied") || has(value14, "error")) {
        let reason = value14.error?.message ?? value14.denied?.reason;
        toast(`Couldn't download ${name}: ${reason}`);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$apply();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$apply();
      for (let item16 of items(answers.replies)) {
        let tag = item16[0], answer = item16[1];
        if (starts_with(tag, "copy:") || starts_with(tag, "save:"))
          this.$found(tag, answer);
        else {
          let name = strip_prefix(tag, "bytes:");
          if (name != null)
            this.$bytes(name, answer);
        }
      }
    }
    $input(_ctx, input) {
      let value18, action, target;
      if ((value18 = input, value18?.kind === "menu") && (action = value18.action, !0) && (target = value18.target, !0)) {
        let value19 = as_str(action);
        if (value19 === "download")
          this.$row("Save", target);
        else if (value19 === "copy_url")
          this.$row("Copy", target);
      }
    }
  }
  var plugin = new AudioOptions;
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
