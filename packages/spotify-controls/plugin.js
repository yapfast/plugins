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

  // packages/spotify-controls/main.js
  var exports_main = {};
  __export(exports_main, {
    Controls: () => Controls,
    IDLE_MS: () => IDLE_MS,
    NOW_RETRIES: () => NOW_RETRIES,
    Playing: () => Playing,
    Shown: () => Shown,
    clock: () => clock,
    player: () => player,
    player_button: () => player_button,
    toggled: () => toggled,
    transport: () => transport
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/spotify-controls/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.spotify-controls",
    name: "Spotify Controls",
    version: "1.0.2",
    description: "Adds a Spotify player above the account panel: the song's cover, title, artists and album, a seek bar, and shuffle, previous, play, next and repeat, as Vencord's SpotifyControls. Control needs Spotify Premium.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/spotify-controls",
    source: "https://github.com/yapfast/plugins/tree/main/packages/spotify-controls",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup",
        "event:spotify_state"
      ]
    },
    permissions: {
      capabilities: [
        "spotify.control",
        "keybinds",
        "window.title",
        "images.web",
        "open.app",
        "clipboard.write"
      ],
      network: [
        "i.scdn.co"
      ],
      schemes: [
        "spotify"
      ]
    },
    keybinds: [
      {
        action: "toggle",
        label: "Play or pause"
      },
      {
        action: "next",
        label: "Next song"
      },
      {
        action: "previous",
        label: "Previous song"
      },
      {
        action: "louder",
        label: "Spotify louder"
      },
      {
        action: "quieter",
        label: "Spotify quieter"
      },
      {
        action: "shuffle",
        label: "Shuffle on or off"
      },
      {
        action: "repeat",
        label: "Change repeat"
      }
    ],
    settings: [
      {
        key: "use_spotify_uris",
        type: "bool",
        label: "Use Spotify URIs",
        description: "Open Spotify URIs instead of Spotify URLs. Will only work if you have Spotify installed and might not work on all platforms",
        default: !1
      },
      {
        key: "previous_button_restarts_track",
        type: "bool",
        label: "Previous restarts track",
        description: "Restart currently playing track when pressing the previous button if playtime is >3s",
        default: !0
      },
      {
        key: "step",
        type: "integer",
        label: "Volume step",
        description: "How much the volume keybinds change it, in percent.",
        default: 10,
        min: 1,
        max: 50
      },
      {
        key: "art",
        type: "bool",
        label: "Show the album cover",
        description: "Hover it to see it larger.",
        default: !0
      },
      {
        key: "album",
        type: "bool",
        label: "Show the album name",
        default: !0
      },
      {
        key: "add_by",
        type: "bool",
        label: 'Add "by" and "on"',
        description: `Puts "by" in front of the artists and "on" in front of the album. Off, as Vencord's player hides them.`,
        default: !1
      },
      {
        key: "seek",
        type: "bool",
        label: "Show the seek bar",
        description: "With the time played and the song's length under it.",
        default: !0
      },
      {
        key: "share",
        type: "bool",
        label: "Share button",
        description: "Copies the song's link. Off by default, as BD's small player and Vencord's.",
        default: !1
      },
      {
        key: "shuffle",
        type: "bool",
        label: "Shuffle button",
        default: !0
      },
      {
        key: "previous_button",
        type: "bool",
        label: "Previous button",
        default: !0
      },
      {
        key: "play_button",
        type: "bool",
        label: "Pause/Play button",
        default: !0
      },
      {
        key: "next_button",
        type: "bool",
        label: "Next button",
        default: !0
      },
      {
        key: "repeat",
        type: "bool",
        label: "Repeat button",
        description: "Off, then the album or playlist, then the one song.",
        default: !0
      },
      {
        key: "volume",
        type: "bool",
        label: "Volume button",
        description: "Shows a volume bar under the buttons.",
        default: !0
      },
      {
        key: "hide_disabled",
        type: "bool",
        label: "Hide disabled buttons",
        description: "Hides buttons which are unclickable, such as Volume on a phone or a speaker Spotify can't set the volume of.",
        default: !1
      },
      {
        key: "panel",
        type: "bool",
        label: "Controls in the voice panel",
        description: "Previous, play and next beside Yapfast's call buttons while you're in a call.",
        default: !1
      },
      {
        key: "composer",
        type: "bool",
        label: "Play and next beside the message box",
        default: !1
      },
      {
        key: "title",
        type: "bool",
        label: "Show the song in the window title",
        default: !1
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
  var map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0, as_i64 = (x) => Number.isInteger(x) ? x : void 0;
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
  var decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  var fract = (x) => x - Math.trunc(x);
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
  function muted(text3) {
    return cell("muted", text3);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function progress(text13, value, min, max, tone) {
    return {
      kind: "progress",
      text: clip(text13, 200),
      value: number_text(value),
      min,
      max,
      tone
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/spotify-controls/main.js
  var IDLE_MS = 300000, NOW_RETRIES = 4;
  function clock(ms) {
    let seconds = Math.trunc(ms / 1000);
    return `${Math.trunc(seconds / 60)}:${format(seconds % 60, "02")}`;
  }
  function player_button(id, icon, label) {
    let button = icon_button(id, icon, label);
    return button.width = 32, button;
  }
  function toggled(button, on) {
    if (on)
      button.selected = !0, button.tone = "success";
    return button;
  }
  function player(now, shown) {
    let rows = [], lines = [], value1 = (() => {
      if (shown.add_by)
        return ["by ", "on "];
      else
        return ["", ""];
    })(), by = value1[0], on = value1[1];
    if (!is_empty(now.artists))
      lines = append(lines, `${by}${now.artists.join(", ")}`);
    if (shown.album && !is_empty(now.album))
      lines = append(lines, `${on}${now.album}`);
    let art2;
    if (shown.art && starts_with(now.art, "https://"))
      art2 = as_str(now.art);
    else
      art2 = "";
    let info = list_choice("song", art2, now.track, lines.join(`
`), !1, !1);
    if (info.small = !0, info.width = 40, !is_empty(art2))
      info.hover_src = art2;
    if (info.tooltip = clip(`Open ${now.track} in Spotify`, 256), rows = append(rows, row([info])), shown.seek && now.duration > 0) {
      let bar = progress("", Math.min(now.position, now.duration), 0, now.duration, "normal");
      bar.id = "seek", bar.fill = !0, bar.small = !0, rows = append(rows, row([bar])), rows = append(rows, row([
        muted(clock(Math.min(now.position, now.duration))),
        at_end(muted(clock(now.duration)))
      ]));
    }
    let buttons = [], can_share = starts_with(now.uri, "spotify:track:");
    if (shown.share && (can_share || !shown.hide_disabled))
      buttons = append(buttons, player_button("share", "link", "Share"));
    if (shown.shuffle)
      buttons = append(buttons, toggled(player_button("shuffle", "shuffle", (() => {
        if (now.shuffle)
          return "Disable shuffle";
        else
          return "Enable shuffle";
      })()), now.shuffle));
    if (shown.previous)
      buttons = append(buttons, player_button("previous", "previous", "Previous"));
    if (shown.play)
      buttons = append(buttons, (() => {
        if (now.playing)
          return player_button("toggle", "pause", "Pause");
        else
          return player_button("toggle", "play", "Play");
      })());
    if (shown.next)
      buttons = append(buttons, player_button("next", "next", "Next"));
    if (shown.repeat) {
      let value4 = (() => {
        let value3 = as_str(now.repeat);
        if (value3 === "context")
          return ["repeat", "Repeat song", !0];
        else if (value3 === "track")
          return ["repeat-one", "Disable repeat", !0];
        else
          return ["repeat", "Enable repeat", !1];
      })(), icon = value4[0], label = value4[1], on5 = value4[2];
      buttons = append(buttons, toggled(player_button("repeat", icon, label), on5));
    }
    let volume = shown.volume && (now.volume >= 0 || !shown.hide_disabled);
    if (volume)
      buttons = append(buttons, toggled(player_button("volume", (() => {
        if (equal(now.volume, 0))
          return "volume-off";
        else
          return "volume";
      })(), "Volume"), shown.volume_open));
    let controls = row(buttons);
    if (controls.center = !0, rows = append(rows, controls), volume && shown.volume_open) {
      let bar = progress("", clamp(now.volume, 0, 100), 0, 100, "normal");
      bar.id = "volume.set", bar.fill = !0, bar.small = !0, bar.tooltip = `Volume ${clamp(now.volume, 0, 100)}%`, rows = append(rows, row([bar]));
    }
    return tree(rows);
  }
  function transport(playing) {
    return [
      icon_button("previous", "previous", "Previous"),
      (() => {
        if (playing)
          return icon_button("toggle", "pause", "Pause");
        else
          return icon_button("toggle", "play", "Play");
      })(),
      icon_button("next", "next", "Next")
    ];
  }

  class Playing {
    playing = !1;
    track = "";
    artists = [];
    album = "";
    duration = 0;
    position = 0;
    shuffle = !1;
    repeat = "";
    volume = 0;
    art = "";
    uri = "";
    static read(value) {
      let artists6;
      {
        let value7 = value?.artists;
        if (Array.isArray(value7))
          artists6 = collect(map(iter(value7).filter_map(as_str), to_owned));
        else if (typeof value7 === "string" && (() => !is_empty(value7))())
          artists6 = [clone(value7)];
        else
          artists6 = [];
      }
      return Object.assign(new Playing, {
        playing: as_bool(value?.playing) ?? !1,
        track: as_str(value?.track) ?? "",
        artists: artists6,
        album: as_str(value?.album) ?? "",
        duration: as_u64(value?.duration_ms) ?? 0,
        position: as_u64(value?.position_ms) ?? 0,
        shuffle: as_bool(value?.shuffle) ?? !1,
        repeat: as_str(value?.repeat) ?? "off",
        volume: as_i64(value?.volume) ?? -1,
        art: as_str(value?.album_art) ?? "",
        uri: as_str(value?.uri) ?? ""
      });
    }
    $link(uri) {
      try {
        let id = requireValue(strip_prefix(this.uri, "spotify:track:"));
        return (() => {
          if (uri)
            return clone(this.uri);
          else
            return `https://open.spotify.com/track/${id}`;
        })();
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Shown {
    art = !1;
    album = !1;
    seek = !1;
    shuffle = !1;
    repeat = !1;
    volume = !1;
    volume_open = !1;
    add_by = !1;
    share = !1;
    previous = !1;
    play = !1;
    next = !1;
    hide_disabled = !1;
    static default_() {
      return Object.assign(new Shown, {
        art: !0,
        album: !0,
        seek: !0,
        shuffle: !0,
        repeat: !0,
        volume: !0,
        volume_open: !1,
        add_by: !1,
        share: !1,
        previous: !0,
        play: !0,
        next: !0,
        hide_disabled: !1
      });
    }
  }

  class Controls {
    host = new Host;
    now = new Playing;
    read_at = 0;
    paused_at = void 0;
    ticking = void 0;
    volume_open = !1;
    now_retries = 0;
    $shown() {
      return Object.assign(new Shown, {
        art: this.host.boolean("art"),
        album: this.host.boolean("album"),
        seek: this.host.boolean("seek"),
        shuffle: this.host.boolean("shuffle"),
        repeat: this.host.boolean("repeat"),
        volume: this.host.boolean("volume"),
        volume_open: this.volume_open,
        add_by: this.host.boolean("add_by"),
        share: this.host.boolean("share"),
        previous: this.host.boolean("previous_button"),
        play: this.host.boolean("play_button"),
        next: this.host.boolean("next_button"),
        hide_disabled: this.host.boolean("hide_disabled")
      });
    }
    $ask_now() {
      let answer = this.host.ask("spotify.now", {}, "now");
      if (answer != null)
        this.$took_now(answer), this.$draw();
    }
    $took_now(answer) {
      let value9 = answer;
      if (has(value9, "ok")) {
        let value = value9.ok;
        this.now_retries = 0, this.$took(Playing.read(value));
      } else if ((() => this.now_retries < NOW_RETRIES)()) {
        this.now_retries += 1;
        let wait = 2000 << this.now_retries;
        post("timers.after", { interval_ms: wait, tag: "now" });
      }
    }
    $took(now) {
      let at = now_ms();
      if (now.playing)
        this.paused_at = void 0;
      else if (this.now.playing || this.paused_at == null)
        this.paused_at = at;
      this.now = now, this.read_at = at;
    }
    $position(at) {
      if (this.now.playing)
        return this.now.position + saturating_sub(at, this.read_at);
      else
        return this.now.position;
    }
    $draw() {
      let at = now_ms(), now = clone(this.now);
      now.position = Math.min(this.$position(at), Math.max(now.duration, now.position));
      let idle = is_some_and(this.paused_at, (paused) => saturating_sub(at, paused) >= IDLE_MS);
      if (is_empty(now.track) || idle)
        clear_slot("account.panel");
      else
        set_slot("account.panel", player(now, this.$shown()));
      if (this.host.boolean("panel") && !is_empty(now.track))
        set_slot("voice.panel", tree([row(transport(now.playing))]));
      else
        clear_slot("voice.panel");
      if (this.host.boolean("composer") && !is_empty(now.track)) {
        let buttons = collect(iter(transport(now.playing)).skip(1));
        set_slot("composer", tree([row(buttons)]));
      } else
        clear_slot("composer");
      if (this.host.boolean("title") && now.playing && !is_empty(now.track))
        post("window.set_title", { suffix: clip(`♪ ${now.track}`, 32) });
      else
        post("window.set_title", {});
      let tick = !is_empty(now.track) && (now.playing || !idle), every10;
      if (now.playing && this.host.boolean("seek"))
        every10 = 1000;
      else
        every10 = 60000;
      let wanted = tick ? every10 : void 0;
      if (!equal(wanted, this.ticking)) {
        if (this.ticking != null)
          post("timers.cancel", { tag: "tick" });
        {
          let every12 = wanted;
          if (every12 != null)
            post("timers.every", { interval_ms: every12, tag: "tick" });
        }
        this.ticking = wanted;
      }
    }
    $act(what, value) {
      let step = clamp(this.host.integer("step"), 1, 50), at = now_ms(), value21 = (() => {
        let value13 = what;
        if (value13 === "toggle" && (() => this.now.playing)())
          return ["spotify.pause", {}];
        else if (value13 === "toggle")
          return ["spotify.play", {}];
        else if (value13 === "next")
          return ["spotify.next", {}];
        else if (value13 === "previous" && (() => this.host.boolean("previous_button_restarts_track") && this.$position(at) > 3000)())
          return this.now.position = 0, this.read_at = at, ["spotify.seek", { position_ms: 0 }];
        else if (value13 === "previous")
          return ["spotify.previous", {}];
        else if (value13 === "shuffle")
          return ["spotify.shuffle", { on: !this.now.shuffle }];
        else if (value13 === "repeat") {
          let next14;
          {
            let value15 = as_str(this.now.repeat);
            if (value15 === "off")
              next14 = "context";
            else if (value15 === "context")
              next14 = "track";
            else
              next14 = "off";
          }
          return this.now.repeat = next14, ["spotify.repeat", { mode: next14 }];
        } else if (value13 === "seek") {
          let value16 = decimal(value);
          if (failed(value16))
            return;
          let position = value16;
          return this.now.position = integer(Math.max(position, 0)), this.read_at = at, ["spotify.seek", { position_ms: this.now.position }];
        } else if (value13 === "volume") {
          this.volume_open = !this.volume_open, this.$draw();
          return;
        } else if (value13 === "volume.set" || value13 === "louder" || value13 === "quieter") {
          let base17;
          if (this.now.volume < 0)
            base17 = 50;
          else
            base17 = this.now.volume;
          let percent = clamp((() => {
            let value18 = what;
            if (value18 === "louder")
              return base17 + step;
            else if (value18 === "quieter")
              return base17 - step;
            else
              return map_or(decimal(value), base17, (v) => integer(Math.round(v)));
          })(), 0, 100);
          return this.now.volume = percent, ["spotify.volume", { percent }];
        } else if (value13 === "share") {
          {
            let value19 = this.now.$link(!1);
            if (value19 != null)
              post("clipboard.write", { text: value19 }), toast("Song URL was copied to clipboard");
            else if (value19 == null)
              toast("Song URL could not be copied to clipboard");
          }
          return;
        } else if (value13 === "song") {
          {
            let value20, link;
            if ((value20 = this.now.$link(this.host.boolean("use_spotify_uris")), value20 != null) && (link = value20, !0))
              this.host.ask("open.url", { url: link }, "open");
          }
          return;
        } else
          return;
      })();
      if (!value21)
        return;
      let call = value21[0], payload = value21[1];
      if (equal(what, "toggle"))
        this.now.position = this.$position(at), this.read_at = at, this.now.playing = !this.now.playing;
      if (equal(what, "shuffle"))
        this.now.shuffle = !this.now.shuffle;
      this.host.ask(call, payload, "control"), this.$draw();
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Controls", [
        form(["use_spotify_uris", "previous_button_restarts_track", "step"])
      ]);
      rows = extended(rows, group("Player", [form(["art", "album", "add_by", "seek"])])), rows = extended(rows, group("Buttons", [
        form([
          "share",
          "shuffle",
          "previous_button",
          "play_button",
          "next_button",
          "repeat",
          "volume",
          "hide_disabled"
        ])
      ])), rows = extended(rows, group("Elsewhere", [form(["panel", "composer", "title"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page(), this.$ask_now();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = answers.touched();
      for (let item22 of items(answers.replies)) {
        let tag = item22[0], answer = item22[1];
        {
          let value23 = [as_str(tag), answer];
          if (value23[0] === "now") {
            let answer24 = value23[1];
            this.$took_now(answer24), redraw = !0;
          } else if ((value23[0] === "control" || value23[0] === "open") && has(value23[1], "ok"))
            ;
          else if (has(value23[1], "error") || has(value23[1], "denied")) {
            let message = value23[1].error?.message ?? value23[1].denied?.reason;
            toast(`Couldn't control Spotify: ${message}`);
          }
        }
      }
      if (redraw)
        this.$draw();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "tick"))
        this.$draw();
      else if (equal(tag, "now"))
        this.$ask_now();
      return;
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "spotify_state")) {
        let heard = Playing.read(event.payload);
        if (is_empty(heard.track) && !is_empty(this.now.track)) {
          let paused = clone(this.now);
          paused.position = Math.min(this.$position(now_ms()), Math.max(paused.duration, paused.position)), paused.playing = !1, this.$took(paused), this.$draw(), this.$ask_now();
        } else
          this.$took(heard), this.$draw();
      }
      return;
    }
    $input(_ctx, input) {
      let value25 = input;
      if (value25?.kind === "widget" && (() => {
        let { slot, id } = value25;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value25;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value25?.kind === "widget") {
        let { id, value } = value25;
        this.$act(id, value);
      } else if (value25?.kind === "keybind") {
        let action = value25.action;
        this.$act(action, "");
      }
    }
  }
  var plugin = new Controls;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
