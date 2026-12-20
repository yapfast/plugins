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

  // packages/user-voice-show/main.js
  var exports_main = {};
  __export(exports_main, {
    Joins: () => Joins,
    Look: () => Look,
    Mark: () => Mark2,
    OPENED: () => OPENED,
    Seen: () => Seen,
    Show: () => Show,
    Sidebar: () => Sidebar,
    Voice: () => Voice,
    icon_for: () => icon_for,
    in_voice: () => in_voice,
    lasted: () => lasted,
    mark: () => mark,
    naming: () => naming,
    place: () => place,
    read_rooms: () => read_rooms,
    states: () => states,
    view_id: () => view_id,
    view_room: () => view_room
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/user-voice-show/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.user-voice-show",
    name: "User Voice Show",
    version: "1.0.1",
    description: "Shows an indicator when someone is in a voice channel or a call: beside their name in the member list and in chat, and a section on their profile with the channel, the server and who else is there. The icon follows muted, deafened, camera and streaming, and turns green when they are in your channel. It can also say how long they have been there (counted from when the plugin saw them arrive: Discord sends no join time). Servers and channels can be left out or picked. Yapfast already shows where someone is in voice on the DM list, the friends list, Active Now and the server list, so this draws nothing there and adds only the member list, messages and profile. A port of Vencord's and Equicord's UserVoiceShow and BetterDiscord's VoiceActivity.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/user-voice-show",
    source: "https://github.com/yapfast/plugins/tree/main/packages/user-voice-show",
    script: "plugin.js",
    limits: { memory_pages: 64, storage_bytes: 262144 },
    activation: { on: ["startup", "member.decorate", "decorate", "menu", "event:voice_state", "event:profile_open", "event:room_selected"] },
    permissions: { capabilities: ["servers.read", "voice.read", "people.read", "messages.read", "storage"] },
    menus: [
      { target: "user", label: "Go to their voice channel", icon: "volume", action: "goto" },
      {
        target: "channel",
        label: "Ignore in User Voice Show",
        icon: "eye-off",
        action: "ignore_channel",
        when: { voice: !0, setting: { setting: "ignore_menus", is: !0 } }
      },
      {
        target: "server",
        label: "Ignore in User Voice Show",
        icon: "eye-off",
        action: "ignore_server",
        when: { setting: { setting: "ignore_menus", is: !0 } }
      }
    ],
    settings: [
      { key: "profile", type: "bool", label: "Profile section", description: "Shows the voice channel someone is in on their profile and on the profile beside a DM.", default: !0 },
      { key: "members", type: "bool", label: "Member list", description: "Shows an icon beside the names of people who are in a voice channel.", default: !0 },
      { key: "messages", type: "bool", label: "Messages", description: "Shows an icon after the author's name on their messages.", default: !0 },
      { key: "private_calls", type: "bool", label: "DM and group calls", description: "Also shows people who are in a call with you or in a group, not only those in a server's voice channel.", default: !0 },
      { key: "own", type: "bool", label: "Your own icon", description: "Shows the icon for yourself too while you are in a voice channel.", default: !0 },
      {
        key: "words",
        type: "select",
        label: "Words beside the icon",
        description: "The icon alone, or the channel's name (or the server and the channel) after it. The tooltip on a message's icon says it all either way.",
        default: "icon",
        options: [{ value: "icon", label: "Icon only" }, { value: "channel", label: "Channel name" }, { value: "server", label: "Server and channel" }]
      },
      { key: "status_icons", type: "bool", label: "Show status icons", description: "Changes the icon when they are muted, deafened or have their camera on; yellow when a server did it.", default: !0 },
      { key: "live", type: "bool", label: "Show LIVE while streaming", description: "Replaces the icon with LIVE while they share their screen.", default: !0 },
      {
        key: "tone",
        type: "select",
        label: "Icon colour",
        default: "muted",
        options: [{ value: "muted", label: "Grey" }, { value: "normal", label: "Plain" }, { value: "accent", label: "Accent" }]
      },
      { key: "current_channel_colour", type: "bool", label: "Current channel colour", description: "Colours the icon when they are in the voice channel you are in.", default: !0 },
      {
        key: "tone_here",
        type: "select",
        label: "Colour in your channel",
        default: "success",
        options: [{ value: "success", label: "Green" }, { value: "accent", label: "Accent" }, { value: "warning", label: "Yellow" }],
        when: { show: { setting: "current_channel_colour", is: !0 } }
      },
      {
        key: "badge_look",
        type: "select",
        label: "Icon style",
        description: "How the icon is drawn after a name: words and icon alone, on a faint ground, or on a solid one.",
        default: "plain",
        options: [{ value: "plain", label: "Plain" }, { value: "tint", label: "Faint ground" }, { value: "solid", label: "Solid ground" }]
      },
      {
        key: "profile_people",
        type: "integer",
        label: "Others named on the profile",
        description: "How many of the people already in the channel the profile section names; 0 names none.",
        default: 5,
        min: 0,
        max: 20,
        when: { show: { setting: "profile", is: !0 } }
      },
      { key: "show_time", type: "bool", label: "Time in voice", description: "Says how long someone has been in their voice channel, from when this plugin saw them arrive (Discord sends no join time).", default: !0 },
      {
        key: "time_profile",
        type: "bool",
        label: "Time on the profile",
        description: 'Adds "In voice for 12m" to the profile section.',
        default: !0,
        when: { show: { setting: "show_time", is: !0 } }
      },
      {
        key: "time_messages",
        type: "bool",
        label: "Time in the message tooltip",
        description: `Adds "In voice for 12m" to the tooltip of the icon after an author's name.`,
        default: !0,
        when: { show: { setting: "show_time", is: !0 } }
      },
      {
        key: "time_members",
        type: "bool",
        label: "Time in the member list",
        description: "Writes the time after the icon in the member list (for example 12m). It is off by default since the list's marks have no tooltip and the time makes each row longer.",
        default: !1,
        when: { show: { setting: "show_time", is: !0 } }
      },
      {
        key: "time_format",
        type: "select",
        label: "Time format",
        description: "Yapfast's own wording, in words, or as hours and minutes. Times are to the minute.",
        default: "yapfast",
        options: [{ value: "yapfast", label: "12m, 1h 05m, 2d 3h" }, { value: "words", label: "12 minutes, 1 hour 5 minutes" }, { value: "clock", label: "0:12, 1:05, 2d 3:07" }],
        when: { show: { setting: "show_time", is: !0 } }
      },
      {
        key: "time_unknown",
        type: "bool",
        label: "Count people who were already there",
        description: 'People already in a channel when the plugin first looked have no join time. This counts them from that first look and says "at least".',
        default: !1,
        when: { show: { setting: "show_time", is: !0 } }
      },
      { key: "ignore_menus", type: "bool", label: "Ignore options on menus", description: "Adds Ignore in User Voice Show to the menus of voice channels and servers. It adds or takes off the list below.", default: !1 },
      {
        key: "refresh",
        type: "select",
        label: "How often to look",
        description: "Yapfast has no event for other people joining or leaving a voice channel, so the sidebar's voice lists are read again at this pace, and when a call or a conversation changes.",
        default: "20",
        options: [{ value: "10", label: "Every 10 seconds" }, { value: "20", label: "Every 20 seconds" }, { value: "30", label: "Every 30 seconds" }, { value: "60", label: "Every minute" }, { value: "120", label: "Every 2 minutes" }]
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
  var collect = (x) => [...x], dictionary = (x) => Object.fromEntries(x);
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
  var contains_key = has, first = (x) => x?.[0];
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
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
  function truncate(x, n) {
    if (x.length > n)
      x.length = n;
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by = (x, fn) => x.sort(fn);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x)), is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  var rsplit = (x, p) => split(x, p).rev();
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  function bytesArray(text) {
    if (typeof text !== "string")
      return [...text];
    let out = [];
    for (let c of text) {
      let n = c.codePointAt(0);
      if (n <= 127)
        out.push(n);
      else if (n < 2048)
        out.push(192 | n >> 6, 128 | n & 63);
      else if (n < 65536)
        out.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
      else
        out.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
    }
    return out;
  }
  var bytes = (x) => iter(bytesArray(x));
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }), timers_cancel = (tag) => call("timers.cancel", { tag });
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var std_collections_HashMap_from = Object.fromEntries;
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  class Pattern {
    constructor(source) {
      this.source = source, this.flags = "";
    }
    $case_insensitive(yes) {
      if (yes)
        this.flags += "i";
      return this;
    }
    $multi_line(yes) {
      if (yes)
        this.flags += "m";
      return this;
    }
    $dot_matches_new_line(yes) {
      if (yes)
        this.flags += "s";
      return this;
    }
    $size_limit(limit) {
      return this.limit = limit, this;
    }
    $build() {
      if (this.source.length > (this.limit ?? 65536))
        return error("Pattern too long");
      try {
        return this.re = new RegExp(this.source.replace(/^\(\?i\)/, ""), this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g"), this;
      } catch (e) {
        return error(String(e));
      }
    }
    $is_match(text) {
      return this.re.lastIndex = 0, this.re.test(text);
    }
    $replace_all(text, replacement) {
      return text.replace(this.re, replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n));
    }
    $find_iter(text) {
      return iter([...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        $start: () => m.index,
        $end: () => m.index + m[0].length
      })));
    }
    $captures(text) {
      return this.re.lastIndex = 0, this.re.exec(text) ?? void 0;
    }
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

  class Clock {
    at = 0;
    $read() {
      return this.at = now_ms() || this.at, this.at;
    }
    $see(at) {
      this.at = Math.max(this.at, at);
    }
    $last() {
      return this.at || this.$read();
    }
  }

  // kit/text.js
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
  }
  function discord_id(id) {
    try {
      let tail = requireValue(find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)));
      return is_snowflake(tail) ? tail : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var room_parts = discord_room_parts, person_id = discord_person_id;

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
  function heading(text4) {
    return cell("heading", text4);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function divider() {
    return { kind: "divider" };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function picker_with_icons(id, label, options, value) {
    let names = collect(map(iter(options), (arg36) => {
      let name = arg36[0];
      return as_str(name);
    })), icons = collect(map(iter(options), (arg37) => {
      let icon = arg37[1];
      return as_str(icon);
    }));
    return { kind: "dropdown", id, text: clip(label, 64), options: names, icons, value };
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
  function group(caption_text, rows) {
    let all = [row([caption(caption_text)])];
    return all = extended(all, rows), all;
  }
  var ICONS = [
    "previous",
    "play",
    "shuffle",
    "repeat",
    "repeat-one",
    "pause",
    "next",
    "stop",
    "volume",
    "volume-off",
    "music",
    "star",
    "bell",
    "pin",
    "link",
    "download",
    "refresh",
    "search",
    "settings",
    "inbox",
    "users",
    "user",
    "message",
    "image",
    "clock",
    "eye",
    "eye-off",
    "shield",
    "file",
    "sticker",
    "gif",
    "trash",
    "copy",
    "pencil",
    "plus",
    "check",
    "close",
    "mic",
    "hash",
    "palette",
    "history",
    "ban",
    "at",
    "calendar",
    "globe",
    "smile",
    "forward",
    "bell-off",
    "pin-off",
    "folder",
    "headphones",
    "mic-off",
    "crown",
    "gamepad",
    "lock",
    "reply",
    "translate",
    "bold",
    "italic",
    "strikethrough",
    "code",
    "pencil-off",
    "text-case",
    "bot",
    "sparkles",
    "chevron-left",
    "chevron-right",
    "id",
    "external",
    "chain"
  ];
  function is_icon(name) {
    return contains(ICONS, name);
  }
  function with_icon(cell43, icon) {
    if (is_icon(icon))
      cell43.icon = icon;
    return cell43;
  }
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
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
  function toast_icon(words, icon) {
    toast_full(words, icon, void 0, "");
  }
  function toast_full(words, icon, room, id) {
    post("ui.toast", toast_payload(words, icon, room, id));
  }
  function toast_payload(words, icon, room, id) {
    let payload = { text: clip(words, 400) };
    if (is_icon(icon))
      payload.icon = icon;
    if (!is_empty(id))
      payload.id = id;
    {
      let value53, room55;
      if ((value53 = filter(room, (room54) => !is_empty(room54)), value53 != null) && (room55 = value53, !0))
        payload.room = room55;
    }
    return payload;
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
  function set_slot_for(slot, person, tree59) {
    post("ui.set_slot", { slot, person, tree: tree59 });
  }
  function clear_slot_for(slot, person) {
    post("ui.clear_slot", { slot, person });
  }

  // kit/look.js
  function own_colour(code) {
    try {
      let hex = requireValue(strip_prefix(code.trim(), "#"));
      if (!bytes(hex).all((byte) => is_ascii_hexdigit(byte)))
        return;
      let rgb1;
      {
        let value2 = len(hex);
        if (value2 === 3)
          rgb1 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value2 === 6)
          rgb1 = hex;
        else if (value2 === 8)
          rgb1 = hex.slice(0, 6);
        else
          return;
      }
      return `#${rgb1.toLowerCase()}`;
    } catch (error) {
      return propagate(error);
    }
  }
  class MemberBadge {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    text = "";
    tone = "";
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    tooltip = "";
    static MAX_CHARS = 16;
    static new_(text, tone) {
      let tone4;
      if (contains(TONES, tone) || equal(tone, "danger"))
        tone4 = tone;
      else
        tone4 = "normal";
      return Object.assign(new MemberBadge, {
        text: clip(text.trim(), MemberBadge.MAX_CHARS),
        tone: tone4
      });
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    $tooltip(words) {
      return this.tooltip = clip((lines(words).next() ?? "").trim(), 120), this;
    }
    static pictures(images) {
      return Object.assign(new MemberBadge, {
        tone: "normal",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    $into_answer() {
      if (is_empty(this.text) && is_empty(this.icon) && is_empty(this.images))
        return;
      else
        return ok(this);
    }
  }
  class BadgeLook {
    $name() {
      let value7 = this;
      if (value7 === "Solid")
        return "solid";
      else if (value7 === "Tint")
        return "tint";
      else if (value7 === "Plain")
        return "plain";
    }
    static parse(word) {
      let value8 = as_str(word.trim().toLowerCase());
      if (value8 === "solid")
        return "Solid";
      else if (value8 === "tint")
        return "Tint";
      else if (value8 === "plain")
        return "Plain";
      else
        return;
    }
  }

  // kit/index.js
  var TONES = ["normal", "muted", "accent", "success", "warning"];
  function tone_or(tone, fallback) {
    if (contains(TONES, tone))
      return tone;
    else
      return fallback;
  }
  function none_if_blank(text, most) {
    let text1 = text.trim();
    return !is_empty(text1) ? (() => clip(text1, most))() : void 0;
  }
  function redecorate() {
    post("ui.redecorate", {});
  }
  function redecorate_members() {
    post("ui.redecorate_members", {});
  }
  class DecorateRequest {
    room = "";
    message = "";
    author = "";
    author_name = "";
    body = "";
    body_raw = "";
    own = !1;
    pinned = !1;
    stickers = [];
    previous_message = "";
    previous_author = "";
    first_of_group = !1;
    $grouping_known() {
      return this.first_of_group || !is_empty(this.previous_message);
    }
  }
  class MemberRequest {
    server = "";
    room = "";
    member = "";
    name = "";
    own = !1;
    bot = !1;
    roles = [];
    role_names = [];
    owner = !1;
    permissions = void 0;
    $permission_bits() {
      let value2 = this.permissions;
      if (typeof value2 === "string")
        return parse(value2) ?? 0;
      else if (typeof value2 === "number")
        return as_u64(value2) ?? 0;
      else
        return 0;
    }
  }

  class Mark {
    toJSON() {
      let result = { ...this };
      if (this.url == null)
        delete result.url;
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.background == null)
        delete result.background;
      return result;
    }
    text = "";
    style = "";
    url = void 0;
    tooltip = void 0;
    colour = void 0;
    background = void 0;
    static MAX = 16;
    static MAX_CHARS = 200;
    static new_(text, style) {
      return Object.assign(new Mark, { text, style });
    }
    static link(text, url) {
      return Object.assign(Mark.new_(text, "link"), { url });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    static coloured(text, colour) {
      return Mark.new_(text, "colour").$colour(colour);
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $background(colour) {
      return this.background = own_colour(colour), this;
    }
    $usable() {
      return !equal(this.style, "colour") || this.colour != null || this.background != null;
    }
  }

  class AuthorBadge {
    toJSON() {
      let result = { ...this };
      if (this.tooltip == null)
        delete result.tooltip;
      if (this.colour == null)
        delete result.colour;
      if (this.text_colour == null)
        delete result.text_colour;
      if (is_empty(this.look))
        delete result.look;
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.images))
        delete result.images;
      return result;
    }
    text = "";
    tone = "";
    tooltip = void 0;
    colour = void 0;
    text_colour = void 0;
    look = "";
    icon = "";
    images = [];
    static pictures(images) {
      return Object.assign(new AuthorBadge, {
        tone: "accent",
        images: collect(iter(images).take(BadgeImage.MAX))
      });
    }
    static MAX = 3;
    static MAX_CHARS = 24;
    static new_(text, tone) {
      return Object.assign(new AuthorBadge, {
        text: clip(text.trim(), AuthorBadge.MAX_CHARS),
        tone: tone === "danger" ? tone : tone_or(tone, "accent")
      });
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280), this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $text_colour(colour) {
      return this.text_colour = own_colour(colour), this;
    }
    $look(look) {
      return this.look = enumName(look), this;
    }
    $icon(icon) {
      if (is_icon(icon))
        this.icon = icon;
      return this;
    }
    static icon_only(icon, tooltip, tone) {
      return is_icon(icon) ? (() => Object.assign(new AuthorBadge, {
        text: "",
        tone: tone === "danger" ? tone : tone_or(tone, "accent"),
        icon
      }).$tip(tooltip))() : void 0;
    }
    $usable() {
      return !is_empty(this.text) || !is_empty(this.icon) || !is_empty(this.images);
    }
  }

  class BadgeImage {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    tooltip = "";
    static MAX = 24;
    static new_(src, tooltip) {
      return Object.assign(new BadgeImage, { src, tooltip: clip(tooltip.trim(), 120) });
    }
  }

  class Picture {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.mention))
        delete result.mention;
      if (!this.after)
        delete result.after;
      if (!this.round)
        delete result.round;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    src = "";
    text = "";
    mention = "";
    after = !1;
    round = !1;
    tooltip = "";
    static MAX = 16;
    static at_text(src, words) {
      return Object.assign(new Picture, { src, text: words });
    }
    static at_mention(src, person) {
      return Object.assign(new Picture, { src, mention: person });
    }
    $after(after) {
      return this.after = after, this;
    }
    $round(round) {
      return this.round = round, this;
    }
    $tip(tooltip) {
      return this.tooltip = none_if_blank(tooltip, 280) ?? "", this;
    }
  }

  class Tooltip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.link))
        delete result.link;
      if (is_empty(this.mention))
        delete result.mention;
      return result;
    }
    link = "";
    mention = "";
    text = "";
    static MAX = 16;
    static link(link, text) {
      return Object.assign(new Tooltip, { link, text: clip(text.trim(), 280) });
    }
    static mention(person, text) {
      return Object.assign(new Tooltip, { mention: person, text: clip(text.trim(), 280) });
    }
  }

  class EmojiSwap {
    toJSON() {
      let result = { ...this };
      if (this.with == null)
        delete result.with;
      if (this.with_emoji == null)
        delete result.with_emoji;
      return result;
    }
    emoji = "";
    with = void 0;
    with_emoji = void 0;
    static MAX = 64;
    static hide(emoji) {
      return Object.assign(new EmojiSwap, { emoji });
    }
    static text(emoji, with_) {
      return Object.assign(new EmojiSwap, {
        emoji,
        with: clip(with_, 32),
        with_emoji: void 0
      });
    }
    static picture(emoji, with_emoji) {
      return Object.assign(new EmojiSwap, { emoji, with: void 0, with_emoji });
    }
  }

  class Decoration {
    toJSON() {
      let result = { ...this };
      if (this.tree == null)
        delete result.tree;
      if (this.annotation == null)
        delete result.annotation;
      if (is_empty(this.marks))
        delete result.marks;
      if (is_empty(this.author))
        delete result.author;
      if (is_empty(this.pictures))
        delete result.pictures;
      if (is_empty(this.tooltips))
        delete result.tooltips;
      if (is_empty(this.emoji))
        delete result.emoji;
      if (!this.hide)
        delete result.hide;
      if (!this.hide_media)
        delete result.hide_media;
      if (!this.blur_media)
        delete result.blur_media;
      if (is_empty(this.blur_label))
        delete result.blur_label;
      if (!this.collapse)
        delete result.collapse;
      if (!this.hide_embeds)
        delete result.hide_embeds;
      if (is_empty(this.replace))
        delete result.replace;
      if (is_empty(this.reactions))
        delete result.reactions;
      return result;
    }
    tree = void 0;
    annotation = void 0;
    marks = [];
    author = [];
    pictures = [];
    tooltips = [];
    emoji = [];
    hide = !1;
    hide_media = !1;
    blur_media = !1;
    blur_label = "";
    collapse = !1;
    hide_embeds = !1;
    replace = [];
    reactions = [];
    static BLUR_LABEL_CHARS = 24;
    static blurred(label) {
      return Object.assign(new Decoration, { blur_media: !0, blur_label: label });
    }
    static hidden_with_placeholder() {
      return Object.assign(new Decoration, { hide: !0, collapse: !0 });
    }
    static annotation(text, tone) {
      return Object.assign(new Decoration, { annotation: { text: clip(text, 280), tone } });
    }
    static annotated(annotation) {
      return Object.assign(new Decoration, { annotation: annotation.$into_value() });
    }
    $annotation_colour(colour) {
      {
        let value3, line, code;
        if ((value3 = [this.annotation, own_colour(colour)], value3[0] != null && value3[1] != null) && (line = value3[0], !0) && (code = value3[1], !0))
          line.colour = code;
      }
      return this;
    }
    static card(tree) {
      return Object.assign(new Decoration, { tree });
    }
    static author(badges) {
      return Object.assign(new Decoration, { author: collect(iter(badges)) });
    }
    $is_empty() {
      return this.tree == null && this.annotation == null && is_empty(this.marks) && is_empty(this.author) && is_empty(this.pictures) && is_empty(this.tooltips) && is_empty(this.emoji) && !this.hide && !this.hide_media && !this.blur_media && !this.collapse && !this.hide_embeds && is_empty(this.replace) && is_empty(this.reactions);
    }
    $into_answer() {
      retain(this.marks, (item) => item.$usable()), truncate(this.marks, Mark.MAX), retain(this.author, (item) => item.$usable()), truncate(this.author, AuthorBadge.MAX), truncate(this.pictures, Picture.MAX), truncate(this.tooltips, Tooltip.MAX), truncate(this.emoji, EmojiSwap.MAX), this.blur_label = (() => {
        if (this.blur_media)
          return clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS);
        else
          return "";
      })(), this.collapse &&= this.hide, retain(this.replace, (item) => item.$usable()), truncate(this.replace, TextSwap.MAX);
      for (let item4 of items(this.replace)) {
        let swap = item4;
        swap.to = clip(swap.to, TextSwap.TO_CHARS);
      }
      if (retain(this.reactions, (item) => item.$usable()), truncate(this.reactions, ReactionChip.MAX), this.$is_empty())
        return;
      else
        return ok(this);
    }
  }

  class ReactionChip {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.avatars))
        delete result.avatars;
      if (is_empty(this.text))
        delete result.text;
      if (is_empty(this.tooltip))
        delete result.tooltip;
      return result;
    }
    key = "";
    avatars = [];
    text = "";
    tooltip = "";
    static MAX = 20;
    static AVATARS = 8;
    static TEXT_CHARS = 24;
    static new_(key) {
      return Object.assign(new ReactionChip, { key });
    }
    $avatar(address) {
      let address5 = address.trim();
      if (len(this.avatars) < ReactionChip.AVATARS && (starts_with(address5, "https://cdn.discordapp.com/") || starts_with(address5, "https://media.discordapp.net/") || starts_with(address5, "emoji:")))
        this.avatars = append(this.avatars, address5);
      return this;
    }
    $text(text) {
      return this.text = clip(text.trim(), ReactionChip.TEXT_CHARS), this;
    }
    $tooltip(tooltip) {
      return this.tooltip = (lines(tooltip).next() ?? "").trim(), this;
    }
    $usable() {
      return !is_empty(this.key) && !(is_empty(this.avatars) && is_empty(this.text));
    }
  }

  class TextSwap {
    from = "";
    to = "";
    static MAX = 32;
    static FROM_CHARS = 500;
    static TO_CHARS = 4000;
    static new_(from, to) {
      return Object.assign(new TextSwap, { from, to });
    }
    $usable() {
      return !is_empty(this.from) && chars(this.from).count() <= TextSwap.FROM_CHARS;
    }
  }

  class ProfileOpen {
    person = "";
    server = void 0;
    large = !1;
    beside_dm = !1;
    static of(event) {
      try {
        if (!equal(to_string(event.kind), "profile_open"))
          return;
        let payload = event.payload;
        return Object.assign(new ProfileOpen, {
          person: requireValue(filter(as_str(payload?.person), (person) => !is_empty(person))),
          server: map(filter(as_str(payload?.server), (server) => !is_empty(server)), to_owned),
          large: as_bool(payload?.large) ?? !1,
          beside_dm: as_bool(payload?.beside_dm) ?? !1
        });
      } catch (error) {
        return propagate(error);
      }
    }
  }

  // kit/scope.js
  var EXCEPT = "Everywhere except these", ONLY = "Only in these", OPTIONS = 64;
  class Named {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      return result;
    }
    id = "";
    name = "";
    icon = "";
  }

  class Scope {
    allow = !1;
    servers = [];
    channels = [];
    $covers(room) {
      let server = filter(map(room_parts(room), (arg1) => arg1[0]), (server) => !equal(server, "@me")), listed = iter(this.channels).any((channel) => equal(channel.id, room)) || is_some_and(server, (server2) => iter(this.servers).any((listed) => equal(listed.id, server2)));
      if (this.allow)
        return listed;
      else
        return !listed;
    }
    $list_mut(list) {
      let value3 = list;
      if (value3 === "servers")
        return this.servers;
      else if (value3 === "channels")
        return this.channels;
      else
        return;
    }
    $list(list) {
      if (list === "servers")
        return this.servers;
      else
        return this.channels;
    }
  }

  class Labels {
    mode = "";
    except = "";
    only = "";
    servers = "";
    channels = "";
    empty_except = "";
    empty_only = "";
    static default_() {
      return Object.assign(new Labels, {
        mode: "Where it works",
        except: EXCEPT,
        only: ONLY,
        servers: "Servers",
        channels: "Channels and DMs",
        empty_except: "None yet, so it works in all of them.",
        empty_only: "None yet. It works nowhere until you add one."
      });
    }
  }

  class Picker {
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = Object.create(null);
    rooms = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    scope = new Scope;
    loaded = !1;
    redraw = !1;
    name = "";
    labels = Labels.default_();
    fixed = void 0;
    static default_() {
      return Picker.named("scope");
    }
    static named(name) {
      return Object.assign(new Picker, {
        server_names: Object.create(null),
        server_icons: Object.create(null),
        candidates: Object.create(null),
        rooms: [],
        choosing: Object.create(null),
        finding: Object.create(null),
        scope: new Scope,
        loaded: !1,
        redraw: !1,
        name,
        labels: Labels.default_(),
        fixed: void 0
      });
    }
    $labels(labels) {
      return this.labels = labels, this;
    }
    $fixed(allow) {
      return this.fixed = allow, this.scope.allow = allow, this;
    }
    $name() {
      return this.name;
    }
    $servers_tag() {
      return `${this.name}.servers`;
    }
    $answered(tag, answer) {
      return equal(tag, this.$servers_tag()) && this.$servers_answered(answer);
    }
    $load(host) {
      if (!this.loaded) {
        this.loaded = !0, this.scope = Object.assign(new Scope, host.get(this.name));
        {
          let allow = this.fixed;
          if (allow != null)
            this.scope.allow = allow;
        }
      }
    }
    $refresh(host) {
      this.rooms = (() => {
        let value6 = host.ask("rooms.list", { limit: 400 }, `${this.name}.rooms`);
        if (value6 != null && has(value6, "ok") && Array.isArray(value6.ok))
          return value6.ok;
        else
          return [];
      })();
      {
        let answer = host.ask("servers.list", {}, this.$servers_tag());
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $build() {
      let rooms = this.rooms, servers = [], channels = [], dms = [];
      for (let item8 of items(rooms)) {
        let room = item8, id = as_str(room?.id) ?? "", name = as_str(room?.name) ?? "";
        if (is_empty(id))
          continue;
        if (equal(room?.dm, !0))
          dms = append(dms, Object.assign(new Named, { id, name, icon: "" }));
        else {
          let value9, server;
          if ((value9 = as_str(room?.server), value9 != null) && (server = value9, !0)) {
            if (!iter(servers).any((known) => equal(known.id, server)))
              servers = append(servers, Object.assign(new Named, { id: server }));
            let server_name = clone(get(this.server_names, server)) ?? "", label10;
            if (is_empty(server_name))
              label10 = `#${name}`;
            else
              label10 = `#${name} · ${server_name}`;
            let icon = clone(get(this.server_icons, server)) ?? "";
            channels = append(channels, Object.assign(new Named, { id, name: label10, icon }));
          }
        }
      }
      let named = collect(map(iter(this.server_names), (arg11) => {
        let id = arg11[0], name = arg11[1];
        return Object.assign(new Named, {
          id: clone(id),
          name: clone(name),
          icon: clone(get(this.server_icons, id)) ?? ""
        });
      }));
      sort_by(named, (a, b) => cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (let item12 of items(servers)) {
        let server = item12;
        if (!iter(named).any((known) => equal(known.id, server.id))) {
          let first = and_then(find(iter(rooms), (room) => equal(room?.server, as_str(server.id))), (room) => as_str(room?.name)) ?? "";
          named = append(named, Object.assign(server, { name: `Server with #${first}` }));
        }
      }
      channels = extended(channels, dms), this.candidates = std_collections_HashMap_from([
        ["servers", named],
        ["channels", channels]
      ]);
    }
    $servers_answered(answer) {
      let value13 = answer;
      if (!(has(value13, "ok") && Array.isArray(value13.ok)))
        return !1;
      let servers = value13.ok;
      for (let item14 of items(servers)) {
        let server = item14;
        {
          let value15, id, name;
          if ((value15 = [as_str(server?.id), as_str(server?.name)], value15[0] != null && value15[1] != null) && (id = value15[0], !0) && (name = value15[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value16, icon;
              if ((value16 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value16 != null) && (icon = value16, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $candidate(list, id) {
      try {
        return clone(find(iter(requireValue(get(this.candidates, list))), (candidate) => equal(candidate.id, id)));
      } catch (error) {
        return propagate(error);
      }
    }
    $offered(list) {
      let taken = this.scope.$list(list), find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = map(get(this.candidates, list), (all) => collect(filter(filter(iter(all), (c) => !iter(taken).any((t) => equal(t.id, c.id))), (c) => is_empty(find) || contains(c.name.toLowerCase(), find)))) ?? [], more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
    $rows(what) {
      let scope = this.scope, labels = this.labels, name = this.name, mode17;
      if (scope.allow)
        mode17 = labels.only;
      else
        mode17 = labels.except;
      let rows = [];
      if (this.fixed == null)
        rows = append(rows, row([
          setting(labels.mode, what, segmented(`${name}.mode`, [as_str(labels.except), as_str(labels.only)], mode17))
        ]));
      for (let item18 of items([
        ["servers", as_str(labels.servers), "a server"],
        ["channels", as_str(labels.channels), "a channel or DM"]
      ])) {
        let list = item18[0], title = item18[1], singular = item18[2], entries = scope.$list(list);
        if (!is_empty(rows))
          rows = append(rows, row([divider()]));
        let count19;
        if (is_empty(entries))
          count19 = title;
        else
          count19 = `${title} · ${len(entries)}`;
        if (rows = append(rows, row([caption(count19)])), is_empty(entries))
          rows = append(rows, row([
            muted((() => {
              if (scope.allow)
                return labels.empty_only;
              else
                return labels.empty_except;
            })())
          ]));
        else
          for (let item20 of items(iter(entries).enumerate())) {
            let index = item20[0], entry = item20[1];
            rows = append(rows, row([
              list_row(entry.icon, entry.name, "", equal(list, "servers"), [
                ghost(`${name}.remove.${list}.${index}`, "Remove")
              ])
            ]));
          }
        let value21 = this.$offered(list), free = value21[0], more = value21[1], finding = clone(get(this.finding, list)) ?? "";
        if (is_some_and(get(this.candidates, list), (all) => len(all) > 12))
          rows = append(rows, row([input(`${name}.find.${list}`, `Search for ${singular}`, finding)]));
        if (is_empty(free))
          rows = append(rows, row([
            muted((() => {
              if (is_empty(finding))
                return "Nothing more to add.";
              else
                return "Nothing matches the search.";
            })())
          ]));
        else {
          let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name)), label = `Add ${singular}`;
          if (rows = append(rows, row([
            setting_with(label, "", [
              picker_with_icons(`${name}.pick.${list}`, "", options, chosen),
              small(secondary(`${name}.add.${list}`, "Add"))
            ])
          ])), more > 0)
            rows = append(rows, row([muted(`${more} more: search to find them.`)]));
        }
      }
      return rows;
    }
    $input(host, id, value) {
      let value22 = and_then(strip_prefix(id, as_str(this.name)), (rest) => strip_prefix(rest, "."));
      if (value22 == null)
        return !1;
      let rest = value22;
      {
        let value23 = rest;
        if ((value23 === "mode" || value23 === "mode.block" || value23 === "mode.allow") && (() => this.fixed != null)())
          return !1;
        else if (value23 === "mode")
          this.scope.allow = equal(value, this.labels.only);
        else if (value23 === "mode.block")
          this.scope.allow = !1;
        else if (value23 === "mode.allow")
          this.scope.allow = !0;
        else {
          {
            let list = strip_prefix(rest, "pick.");
            if (list != null)
              return insert(this.choosing, list, value), !1;
          }
          {
            let list = strip_prefix(rest, "find.");
            if (list != null)
              return insert(this.finding, list, value), this.redraw = !0, !1;
          }
          {
            let list = strip_prefix(rest, "add.");
            if (list != null) {
              let chosen = clone(get(this.choosing, list)), free = this.$offered(list)[0], value28 = map(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free), (c) => clone(c));
              if (value28 == null)
                return !1;
              let pick29 = value28;
              {
                let items = this.scope.$list_mut(list);
                if (items != null)
                  items = append(items, pick29);
              }
            } else {
              let rest32 = strip_prefix(rest, "remove.");
              if (rest32 != null) {
                let value33 = split_once(rest32, ".");
                if (value33 == null)
                  return !1;
                let list = value33[0], index = value33[1], value34 = parse(index);
                if (failed(value34))
                  return !1;
                let index35 = value34;
                {
                  let value36 = this.scope.$list_mut(list);
                  if (value36 != null && (() => index35 < len(value36))())
                    remove(value36, index35);
                  else
                    return !1;
                }
              } else
                return !1;
            }
          }
        }
      }
      return host.put(this.name, this.scope), !0;
    }
  }

  // packages/user-voice-show/main.js
  var OPENED = 16;
  function read_rooms(rooms) {
    let sidebar = new Sidebar;
    for (let item1 of items(iter(as_array(rooms)))) {
      let room = item1, value2 = [filter(as_array(room?.voice), (people) => !is_empty(people)), as_str(room?.id)];
      if (!(value2[0] != null && value2[1] != null))
        continue;
      let people3 = value2[0], id = value2[1], dm = equal(room?.dm, !0), channel = as_str(room?.name) ?? "", server = map(filter(as_str(room?.server), (server) => !is_empty(server) && !dm), to_owned);
      for (let item4 of items(people3)) {
        let person = item4, value5 = map(as_str(person?.id), (who) => discord_id(who) ?? who);
        if (value5 == null)
          continue;
        let who = value5;
        if (equal(person?.own, !0))
          sidebar.mine = id;
        let others = collect(filter(iter(people3), (other) => !equal(other?.id, person?.id)).filter_map((other) => map(filter(as_str(other?.name), (name) => !is_empty(name)), to_owned)));
        insert(sidebar.voices, who, Object.assign(new Voice, {
          room: id,
          channel: clone(channel),
          server: clone(server),
          dm,
          muted: equal(person?.muted, !0),
          deafened: equal(person?.deafened, !0),
          by_server: equal(person?.server_muted, !0),
          streaming: equal(person?.streaming, !0),
          video: equal(person?.video, !0),
          others
        }));
      }
    }
    return sidebar;
  }
  function lasted(ms, style) {
    let minutes = Math.trunc(ms / 60000), value6 = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60], days = value6[0], hours = value6[1], minutes7 = value6[2], plural = (n, unit) => {
      if (equal(n, 1))
        return `${n} ${unit}`;
      else
        return `${n} ${unit}s`;
    };
    {
      let value8 = style;
      if (value8 === "words") {
        let value9 = [days, hours, minutes7];
        if (value9[0] === 0 && value9[1] === 0 && value9[2] === 0)
          return "less than a minute";
        else if (value9[0] === 0 && value9[1] === 0) {
          let m = value9[2];
          return plural(m, "minute");
        } else if (value9[0] === 0 && value9[2] === 0) {
          let h10 = value9[1];
          return plural(h10, "hour");
        } else if (value9[0] === 0) {
          let h11 = value9[1], m = value9[2];
          return `${plural(h11, "hour")} ${plural(m, "minute")}`;
        } else if (value9[1] === 0) {
          let d = value9[0];
          return plural(d, "day");
        } else {
          let d = value9[0], h12 = value9[1];
          return `${plural(d, "day")} ${plural(h12, "hour")}`;
        }
      } else if (value8 === "clock") {
        let value13 = days;
        if (value13 === 0)
          return `${hours}:${format(minutes7, "02")}`;
        else
          return `${value13}d ${hours}:${format(minutes7, "02")}`;
      } else {
        let value14 = [days, hours, minutes7];
        if (value14[0] === 0 && value14[1] === 0 && value14[2] === 0)
          return "<1m";
        else if (value14[0] === 0 && value14[1] === 0)
          return `${value14[2]}m`;
        else if (value14[0] === 0) {
          let h15 = value14[1], m = value14[2];
          return `${h15}h ${format(m, "02")}m`;
        } else {
          let d = value14[0], h16 = value14[1];
          return `${d}d ${h16}h`;
        }
      }
    }
  }
  function in_voice(ms, approx, style) {
    return `In voice for ${(() => {
      if (approx)
        return "at least ";
      else
        return "";
    })()}${lasted(ms, style)}`;
  }
  function states(voice) {
    let words = [];
    if (voice.deafened)
      words = append(words, (() => {
        if (voice.by_server)
          return "Deafened by the server";
        else
          return "Deafened";
      })());
    else if (voice.muted)
      words = append(words, (() => {
        if (voice.by_server)
          return "Muted by the server";
        else
          return "Muted";
      })());
    if (voice.video)
      words = append(words, "Camera on");
    if (voice.streaming)
      words = append(words, "Streaming");
    return words;
  }
  function place(voice, server) {
    let value17 = [voice.server, is_empty(server)];
    if (value17[0] != null && value17[1] === !1)
      return `${server} · ${voice.channel}`;
    else
      return clone(voice.channel);
  }
  function view_id(room) {
    return `view.${replace(strip_prefix(room, "discord:") ?? room, "@", "")}`;
  }
  function view_room(id) {
    try {
      let rest = requireValue(strip_prefix(id, "view.")), value18 = requireValue(split_once(rest, ":")), server = value18[0], channel = value18[1], server19;
      if (equal(server, "me"))
        server19 = "@me";
      else
        server19 = server;
      return !is_empty(channel) ? (() => `discord:${server19}:${channel}`)() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function naming(names, most) {
    if (equal(most, 0) || is_empty(names))
      return "";
    let shown = collect(map(iter(names).take(most), as_str)), rest = saturating_sub(len(names), len(shown));
    {
      let value20 = [shown, rest];
      if (value20[0].length === 1 && value20[1] === 0)
        return value20[0][0];
      else if (value20[1] === 0)
        return `${shown.slice(0, len(shown) - 1).join(", ")} and ${shown[len(shown) - 1]}`;
      else
        return `${shown.join(", ")} and ${rest} more`;
    }
  }
  function icon_for(voice, status_icons) {
    if (!status_icons)
      return "volume";
    else if (voice.video)
      return "eye";
    else if (voice.deafened)
      return "volume-off";
    else if (voice.muted)
      return "mic-off";
    else
      return "volume";
  }
  function mark(voice, here, server, look, time) {
    let streaming = voice.streaming && look.live, tone21;
    if (here && look.here_colour)
      tone21 = clone(look.tone_here);
    else
      tone21 = clone(look.tone);
    if (look.status_icons && voice.by_server && (voice.muted || voice.deafened))
      tone21 = "warning";
    let text22;
    if (streaming)
      text22 = "LIVE";
    else {
      let value23 = as_str(look.words);
      if (value23 === "channel")
        text22 = clone(voice.channel);
      else if (value23 === "server")
        text22 = place(voice, server);
      else
        text22 = "";
    }
    let style24;
    if (streaming)
      style24 = "Solid";
    else
      style24 = BadgeLook.parse(look.style);
    if (streaming)
      tone21 = "danger";
    let header25;
    if (voice.server != null)
      header25 = "In a Voice Channel";
    else
      header25 = "In a Call";
    let tooltip = `${header25}: ${place(voice, server)}`, state = states(voice);
    if (!is_empty(state))
      tooltip += ` (${state.join(", ").toLowerCase()})`;
    let with_ = naming(voice.others, 4);
    if (!is_empty(with_))
      tooltip += `. With ${with_}`;
    {
      let time27 = time;
      if (time27 != null)
        tooltip += `. ${time27}`;
    }
    return Object.assign(new Mark2, {
      icon: (() => {
        if (streaming)
          return "";
        else
          return icon_for(voice, look.status_icons);
      })(),
      text: text22,
      tone: tone21,
      look: style24,
      tooltip
    });
  }

  class Voice {
    room = "";
    channel = "";
    server = void 0;
    dm = !1;
    muted = !1;
    deafened = !1;
    by_server = !1;
    streaming = !1;
    video = !1;
    others = [];
  }

  class Sidebar {
    voices = Object.create(null);
    mine = void 0;
  }

  class Seen {
    room = "";
    since = void 0;
    met = 0;
  }

  class Joins {
    seen = Object.create(null);
    based = !1;
    reads = 0;
    $update(side, now) {
      if (!this.based) {
        if (this.reads += 1, is_empty(side.voices) && this.reads < 3)
          return;
        this.based = !0, this.seen = dictionary(map(iter(side.voices), (arg28) => {
          let id = arg28[0], voice = arg28[1];
          return [
            clone(id),
            Object.assign(new Seen, { room: clone(voice.room), since: void 0, met: now })
          ];
        }));
        return;
      }
      retain(this.seen, (id, arg29) => contains_key(side.voices, id));
      for (let item30 of items(side.voices)) {
        let id = item30[0], voice = item30[1];
        if (is_some_and(get(this.seen, id), (seen) => equal(seen.room, voice.room)))
          continue;
        insert(this.seen, clone(id), Object.assign(new Seen, { room: clone(voice.room), since: now, met: now }));
      }
    }
    $elapsed(person, now, count_existing) {
      try {
        let seen = requireValue(get(this.seen, person));
        {
          let value31 = seen.since;
          if (value31 != null)
            return [saturating_sub(now, value31), !1];
          else if (value31 == null)
            return count_existing ? (() => [saturating_sub(now, seen.met), !0])() : void 0;
        }
      } catch (error) {
        return propagate(error);
      }
    }
  }

  class Look {
    words = "";
    status_icons = !1;
    live = !1;
    tone = "";
    here_colour = !1;
    tone_here = "";
    style = "";
  }

  class Mark2 {
    icon = "";
    text = "";
    tone = "";
    look = void 0;
    tooltip = "";
  }

  class Show {
    host = new Host;
    picker = Picker.default_();
    side = new Sidebar;
    call = void 0;
    servers = Object.create(null);
    rooms = Object.create(null);
    rooms_out = !1;
    opened = [];
    started = !1;
    armed = "";
    joins = new Joins;
    clock = new Clock;
    minute = 0;
    $look() {
      return Object.assign(new Look, {
        words: this.host.string("words"),
        status_icons: this.host.boolean("status_icons"),
        live: this.host.boolean("live"),
        tone: this.host.string("tone"),
        here_colour: this.host.boolean("current_channel_colour"),
        tone_here: this.host.string("tone_here"),
        style: this.host.string("badge_look")
      });
    }
    $time_for(person, now) {
      try {
        if (!this.host.boolean("show_time"))
          return;
        let value32 = requireValue(this.joins.$elapsed(person, now, this.host.boolean("time_unknown"))), ms = value32[0], approx = value32[1];
        return [lasted(ms, this.host.string("time_format")), approx];
      } catch (error) {
        return propagate(error);
      }
    }
    $time_sentence(person, now) {
      try {
        let value34 = requireValue(filter(this.joins.$elapsed(person, now, this.host.boolean("time_unknown")), (arg33) => this.host.boolean("show_time"))), ms = value34[0], approx = value34[1];
        return in_voice(ms, approx, this.host.string("time_format"));
      } catch (error) {
        return propagate(error);
      }
    }
    $timed() {
      return this.host.boolean("show_time") && (this.host.boolean("time_profile") || this.host.boolean("time_messages") || this.host.boolean("time_members"));
    }
    $mine() {
      let value35 = this.call;
      if (value35 != null)
        return value35;
      else if (value35 == null)
        return this.side.mine;
    }
    $server_name(voice) {
      return clone(and_then(voice.server, (server) => get(this.servers, server))) ?? "";
    }
    $shown(person, own) {
      try {
        let voice = requireValue(get(this.side.voices, person));
        if (own && !this.host.boolean("own") || voice.dm && !this.host.boolean("private_calls") || !this.picker.scope.$covers(voice.room))
          return;
        return voice;
      } catch (error) {
        return propagate(error);
      }
    }
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), this.host.read_all(), this.picker.$load(this.host), clear_slot("profile.section");
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null)
          this.$reply("servers", answer);
      }
      this.$arm(), this.$look_again(), this.$page();
    }
    $arm() {
      let every = this.host.string("refresh");
      if (equal(every, this.armed))
        return;
      let seconds = clamp(parse(every) ?? 20, 5, 600);
      timers_cancel("poll"), timers_every(seconds * 1000, "poll"), this.armed = every;
    }
    $look_again() {
      if (this.rooms_out)
        return;
      {
        let value37 = this.host.ask("rooms.list", {}, "rooms");
        if (value37 != null) {
          let answer = value37;
          this.$reply("rooms", answer);
        } else if (value37 == null)
          this.rooms_out = !0;
      }
    }
    $reply(tag, answer) {
      try {
        let value38 = answer;
        if (!has(value38, "ok")) {
          if (equal(tag, "rooms"))
            this.rooms_out = !1;
          return;
        }
        let value = value38.ok;
        {
          let value39 = tag;
          if (value39 === "rooms") {
            this.rooms_out = !1, this.rooms = dictionary(iter(as_array(value)).filter_map((room) => {
              try {
                return [requireValue(as_str(room?.id)), requireValue(as_str(room?.name))];
              } catch (error) {
                return propagate(error);
              }
            }));
            let side = read_rooms(value), now = this.clock.$read();
            this.joins.$update(side, now);
            let minute = Math.trunc(now / 60000), turned = this.$timed() && !equal(minute, this.minute) && !is_empty(this.joins.seen), changed = !equal(side, this.side);
            if (this.side = side, changed || turned)
              this.minute = minute, this.$redraw_all();
          } else if (value39 === "servers") {
            for (let item40 of items(iter(as_array(value)))) {
              let server = item40;
              {
                let value41, id, name;
                if ((value41 = [as_str(server?.id), as_str(server?.name)], value41[0] != null && value41[1] != null) && (id = value41[0], !0) && (name = value41[1], !0))
                  insert(this.servers, id, name);
              }
            }
            this.$redraw_all();
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $redraw_all() {
      if (this.host.boolean("members"))
        redecorate_members();
      if (this.host.boolean("messages"))
        redecorate();
      for (let item42 of items(clone(this.opened))) {
        let person = item42;
        this.$profile(person);
      }
    }
    $profile(person) {
      let id = discord_id(person) ?? person, drawn43;
      if (this.host.boolean("profile"))
        drawn43 = clone(this.$shown(id, !1));
      else
        drawn43 = void 0;
      let value44 = drawn43;
      if (value44 == null) {
        clear_slot_for("profile.section", person);
        return;
      }
      let voice = value44, look = this.$look(), server = this.$server_name(voice), here = equal(this.$mine(), as_str(voice.room)), header45;
      if (voice.server != null)
        header45 = "In a Voice Channel";
      else
        header45 = "In a Call";
      let tone46;
      if (here && look.here_colour)
        tone46 = as_str(look.tone_here);
      else
        tone46 = "normal";
      let rows = [row([heading(header45)])];
      if (rows = append(rows, row([toned(icon_text(icon_for(voice, look.status_icons), voice.channel), tone46)])), voice.server != null && !is_empty(server))
        rows = append(rows, row([muted(server)]));
      let state = states(voice);
      if (look.status_icons && !is_empty(state))
        rows = append(rows, row([muted(state.join(" · "))]));
      if (this.host.boolean("time_profile")) {
        let now = this.clock.$read();
        {
          let sentence = this.$time_sentence(id, now);
          if (sentence != null)
            rows = append(rows, row([toned(icon_text("clock", sentence), "muted")]));
        }
      }
      let with_ = naming(voice.others, integer(clamp(this.host.integer("profile_people"), 0, 20)));
      if (!is_empty(with_))
        rows = append(rows, row([muted(`With ${with_}`)]));
      let label48;
      if (voice.server != null)
        label48 = "View Channel";
      else
        label48 = "View Call";
      if (rows = append(rows, row([small(secondary(view_id(voice.room), label48))])), set_slot_for("profile.section", person, tree(rows)), !iter(this.opened).any((known) => equal(known, person))) {
        if (len(this.opened) >= OPENED)
          remove(this.opened, 0);
        this.opened = append(this.opened, person);
      }
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = [];
      rows = extended(rows, group("Where to show it", [form(["profile", "members", "messages", "private_calls", "own"])])), rows = extended(rows, group("How it looks", [
        form(["words", "status_icons", "live", "tone", "current_channel_colour", "tone_here", "badge_look"])
      ])), rows = extended(rows, group("Time in voice", [
        form(["show_time", "time_profile", "time_messages", "time_members", "time_format", "time_unknown"])
      ])), rows = extended(rows, group("Profile", [form(["profile_people"])])), rows = extended(rows, group("Looking", [form(["ignore_menus", "refresh"])])), rows = extended(rows, this.picker.$rows("Show the voice icon")), set_slot("settings.page", tree(rows));
    }
    $refresh_page() {
      this.picker.$refresh(this.host), this.$page();
    }
    $ignore(what, target) {
      let value49 = (() => {
        if (equal(what, "server")) {
          let id = discord_id(target) ?? target, name = otherwise(clone(get(this.servers, id)), () => `Server ${id}`);
          return [id, name];
        } else {
          let name = otherwise(map(get(this.rooms, target), (channel) => `#${channel}`), () => target);
          return [target, name];
        }
      })(), id = value49[0], name = value49[1], scope = this.picker.scope, list50;
      if (equal(what, "server"))
        list50 = scope.servers;
      else
        list50 = scope.channels;
      {
        let value51 = iter(list50).position((named) => equal(named.id, id));
        if (value51 != null)
          remove(list50, value51);
        else if (value51 == null)
          list50 = append(list50, Object.assign(new Named, { id, name, icon: "" }));
      }
      let kept = clone(this.picker.scope);
      this.host.put(this.picker.$name(), kept);
      let room52;
      if (equal(what, "server"))
        room52 = `discord:${discord_id(target) ?? target}:`;
      else
        room52 = target;
      let shown53;
      if (equal(what, "server"))
        shown53 = this.picker.scope.$covers(`${room52}x`);
      else
        shown53 = this.picker.scope.$covers(room52);
      let where_54;
      if (equal(what, "server"))
        where_54 = "this server";
      else
        where_54 = "this channel";
      toast_icon((() => {
        if (shown53)
          return `The voice icon shows for ${where_54}`;
        else
          return `The voice icon is ignored for ${where_54}`;
      })(), (() => {
        if (shown53)
          return "eye";
        else
          return "eye-off";
      })()), this.$redraw_all(), this.$page();
    }
    $member(request) {
      try {
        if (!this.host.boolean("members"))
          return;
        let id = discord_id(request.member) ?? request.member, voice = clone(requireValue(this.$shown(id, request.own))), look = this.$look(), here = equal(this.$mine(), as_str(voice.room)), mark55 = mark(voice, here, this.$server_name(voice), look, void 0), text = clone(mark55.text);
        if (this.host.boolean("time_members") && !equal(text, "LIVE")) {
          let now = this.clock.$last();
          {
            let value56, time, approx;
            if ((value56 = this.$time_for(id, now), value56 != null) && (time = value56[0], !0) && (approx = value56[1], !0)) {
              let time57;
              if (approx)
                time57 = `${time}+`;
              else
                time57 = time;
              text = (() => {
                if (is_empty(text))
                  return time57;
                else
                  return `${text} · ${time57}`;
              })();
            }
          }
        }
        let badge = MemberBadge.new_(text, mark55.tone).$icon(mark55.icon);
        {
          let style = mark55.look;
          if (style != null)
            badge = badge.$look(style);
        }
        return badge.$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $decorate(row) {
      try {
        if (!this.host.boolean("messages"))
          return;
        let id = person_id(row.author), voice = clone(requireValue(this.$shown(id, row.own))), look = this.$look(), here = equal(this.$mine(), as_str(voice.room)), time59;
        if (this.host.boolean("time_messages"))
          time59 = this.$time_sentence(id, this.clock.$last());
        else
          time59 = void 0;
        let mark60 = mark(voice, here, this.$server_name(voice), look, time59), badge = AuthorBadge.new_(mark60.text, mark60.tone === "danger" ? "accent" : mark60.tone).$icon(mark60.icon).$tip(mark60.tooltip);
        {
          let style = mark60.look;
          if (style != null)
            badge = badge.$look(style);
        }
        return Decoration.author([badge]).$into_answer();
      } catch (error) {
        return propagate(error);
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), page = !1;
      for (let item62 of items(answers.replies)) {
        let tag = item62[0], answer = item62[1];
        if (this.picker.$answered(tag, answer))
          page = !0;
        this.$reply(tag, answer);
      }
      if (iter(answers.settings).any((key) => equal(key, "refresh")))
        this.$arm();
      if (!is_empty(answers.settings))
        this.$redraw_all(), page = !0;
      if (page)
        this.$page();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "poll"))
        this.$look_again();
      return;
    }
    $event(_ctx, event) {
      {
        let value63 = as_str(to_string(event.kind));
        if (value63 === "voice_state") {
          let before = clone(this.call);
          if (this.call = map(as_str(event.payload?.room), to_owned), this.$look_again(), !equal(this.call, before))
            this.$redraw_all();
        } else if (value63 === "room_selected")
          this.$look_again();
        else {
          let opened = ProfileOpen.of(event);
          if (opened != null)
            this.$profile(opened.person);
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value65 = input;
      if (value65?.kind === "menu") {
        let { action, target } = value65;
        {
          let value66 = as_str(action);
          if (value66 === "goto") {
            let id = discord_id(target) ?? target;
            {
              let value67 = get(this.side.voices, id);
              if (value67 != null)
                post("discord.open_room", { room: value67.room });
              else if (value67 == null)
                toast_icon("They aren't in a voice channel", "volume-off");
            }
          } else if (value66 === "ignore_channel")
            this.$ignore("channel", target);
          else if (value66 === "ignore_server")
            this.$ignore("server", target);
        }
      } else if (value65?.kind === "widget" && (() => {
        let { slot, id, value } = value65;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value65;
        if (equal(id, "#opened"))
          this.$refresh_page();
        else if (this.picker.$input(this.host, id, value))
          this.$redraw_all(), this.$page();
        else if (this.picker.$take_redraw())
          this.$page();
      } else if (value65?.kind === "widget" && (() => {
        let { slot, id } = value65;
        return equal(slot, "profile.section");
      })()) {
        let { slot, id } = value65, room = view_room(id);
        if (room != null)
          post("discord.open_room", { room });
      }
    }
  }
  var plugin = new Show;
  register({
    member_decorate(request) {
      return plugin.$member(hydrate(new MemberRequest, request));
    },
    decorate(request) {
      return plugin.$decorate(hydrate(new DecorateRequest, request));
    },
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
