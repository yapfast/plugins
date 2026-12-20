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

  // packages/voice-messages/main.js
  var exports_main = {};
  __export(exports_main, {
    State: () => State,
    Voice: () => Voice,
    clock: () => clock
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-messages/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-messages",
    name: "Voice Messages",
    version: "1.0.1",
    description: "A Record button beside the composer, and a keybind, that record your microphone and send it as a real Discord voice message with its waveform and length, straight away or after you confirm. A port of Vencord's and BetterDiscord's VoiceMessages.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-messages",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-messages",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "microphone",
        "messages.send",
        "keybinds",
        "servers.read"
      ]
    },
    keybinds: [
      {
        action: "record",
        label: "Start or stop a voice message"
      }
    ],
    settings: [
      {
        key: "longest",
        type: "integer",
        label: "Longest recording, in seconds",
        default: 120,
        min: 1,
        max: 1200
      },
      {
        key: "confirm",
        type: "bool",
        label: "Ask before sending",
        description: "Off: a recording is sent the moment it stops.",
        default: !0
      },
      {
        key: "button",
        type: "bool",
        label: "Show the Record button beside the composer",
        default: !0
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x);
  var failed = (x) => has(x, "failure");
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_ceil = (a, b) => Math.ceil(a / b), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var from_u32 = String.fromCodePoint;
  function index(i) {
    return i < 0 ? void 0 : i;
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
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

  // packages/voice-messages/main.js
  function clock(ms) {
    let seconds = div_ceil(ms, 1000);
    return `${Math.trunc(seconds / 60)}:${format(seconds % 60, "02")}`;
  }

  class Voice {
    host = new Host;
    state = "Idle";
    room = "";
    $open_room() {
      return clone(this.room);
    }
    $draw() {
      if (!this.host.boolean("button")) {
        clear_slot("composer");
        return;
      }
      let button1;
      if (this.state?.variant === "Recording")
        button1 = icon_button("record", "stop", "Stop recording");
      else
        button1 = icon_button("record", "mic", "Record a voice message");
      set_slot("composer", tree([row([button1])]));
    }
    $toggle(room) {
      {
        let value3 = this.state;
        if (value3 === "Idle" || value3?.variant === "Ready") {
          let longest = clamp(this.host.integer("longest"), 1, 1200);
          this.state = { variant: "Recording", ...{ room } };
          let answer = this.host.ask("microphone.start", { format: "opus", max_seconds: longest }, "recorded");
          {
            let answer5 = answer;
            if (answer5 != null)
              this.$recorded(answer5);
          }
        } else if (value3?.variant === "Recording")
          post("microphone.stop", null);
      }
      this.$draw();
    }
    $recorded(answer) {
      let value6 = take(this.state, (next) => this.state = next);
      if (value6?.variant !== "Recording")
        return;
      let room = value6.room, value7;
      {
        let value8 = answer;
        if (has(value8, "ok"))
          value7 = value8.ok;
        else if (has(value8, "error") || has(value8, "denied")) {
          let message = value8.error?.message ?? value8.denied?.reason;
          toast(`Couldn't record: ${message}`), this.$draw();
          return;
        } else
          return;
      }
      let recording = as_u64(value7?.recording) ?? 0, duration_ms = as_u64(value7?.duration_ms) ?? 0;
      if (duration_ms < 300) {
        toast("That recording was too short to send"), this.$draw();
        return;
      }
      if (this.host.boolean("confirm")) {
        this.state = { variant: "Ready", ...{ room, recording, duration_ms } };
        let preview = [
          enabled(icon_button("heard", "mic", "Your recording"), !1),
          text(clock(duration_ms)),
          at_end(muted("Ready to send"))
        ];
        if (equal(value7?.stopped_by, "length"))
          preview = append(preview, muted("It stopped at the longest length you set."));
        dialog(tree([
          row([title("Record Voice Message")]),
          row([secondary("again", "Start recording")]),
          row([caption("Preview")]),
          { framed: !0, cells: preview },
          end_buttons([primary("send", "Send")])
        ]));
      } else
        this.$send(room, recording);
      this.$draw();
    }
    $send(room, recording) {
      let answer = this.host.ask("messages.voice", { room, recording }, "sent");
      if (answer != null)
        this.$sent(answer);
    }
    $sent(answer) {
      let value10 = answer;
      if (has(value10, "ok"))
        toast("Voice message sent");
      else if (has(value10, "error") || has(value10, "denied")) {
        let message = value10.error?.message ?? value10.denied?.reason;
        toast(`Failed to upload voice message: ${message}`);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$draw();
      for (let item11 of items(answers.replies)) {
        let tag = item11[0], answer = item11[1];
        {
          let value12 = as_str(tag);
          if (value12 === "recorded")
            this.$recorded(answer);
          else if (value12 === "sent")
            this.$sent(answer);
        }
      }
    }
    $event(_ctx, event) {
      {
        let value13;
        if (value13 = event, value13?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value14 = input;
      if (value14?.kind === "widget" && (() => {
        let { slot, id, subject } = value14;
        return equal(slot, "composer") && equal(id, "record");
      })()) {
        let { slot, id, subject } = value14;
        {
          let room15;
          if (is_empty(subject))
            room15 = this.$open_room();
          else
            room15 = subject;
          this.$toggle(room15);
        }
      } else if (value14?.kind === "keybind" && (() => {
        let action = value14.action;
        return equal(action, "record");
      })()) {
        let action = value14.action;
        {
          let room16;
          {
            let value17 = this.state;
            if (value17?.variant === "Recording" || value17?.variant === "Ready") {
              let room = value17.room;
              room16 = clone(room);
            } else if (value17 === "Idle")
              room16 = this.$open_room();
          }
          if (is_empty(room16)) {
            toast("Open a conversation to record a voice message in");
            return;
          }
          this.$toggle(room16);
        }
      } else if (value14?.kind === "widget" && (() => {
        let { slot, id } = value14;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value14;
        {
          let value18 = take(this.state, (next) => this.state = next);
          if (value18?.variant !== "Ready")
            return;
          let { room, recording } = value18;
          clear_slot("dialog");
          {
            let value19 = as_str(id);
            if (value19 === "send")
              this.$send(room, recording);
            else if (value19 === "again")
              this.$toggle(room);
          }
          this.$draw();
        }
      } else if (value14?.kind === "dismissed" && (() => {
        let slot = value14.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value14.slot;
        if ((() => {
          if (this.state?.variant === "Ready")
            return !0;
          else
            return !1;
        })())
          this.state = "Idle";
      }
    }
  }

  class State {
    static default_() {
      return "Idle";
    }
  }
  var plugin = new Voice;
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
