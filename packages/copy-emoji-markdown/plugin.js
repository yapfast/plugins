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

  // packages/copy-emoji-markdown/main.js
  var exports_main = {};
  __export(exports_main, {
    CopyEmoji: () => CopyEmoji,
    NAMES: () => names_default,
    Names: () => Names,
    Style: () => Style,
    TONES: () => TONES2,
    custom_at: () => custom_at,
    emoji_in: () => emoji_in,
    plain_name: () => plain_name,
    written: () => written
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/copy-emoji-markdown/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copy-emoji-markdown",
    name: "Copy Emoji Markdown",
    version: "1.0.1",
    description: "Copies an emoji as the text Discord writes for it, such as <:blobcatcozy:1026533070955872337>, from a reaction's right-click or a message's menu (which lists every emoji in the message). It can copy the emoji's picture link, ID or :name: instead, and a standard emoji as the character or as its :name:. A port of Vencord's CopyEmojiMarkdown.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copy-emoji-markdown",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copy-emoji-markdown",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["menu", "event:room_selected"] },
    permissions: { capabilities: ["clipboard.write", "servers.read", "messages.read"] },
    menus: [
      { target: "emoji", icon: "copy", label: "Copy Emoji Markdown", action: "reaction" },
      { target: "message", icon: "copy", label: "Copy Emoji Markdown", action: "message" }
    ],
    settings: [
      { key: "copy_unicode", type: "bool", label: "Copy Unicode", description: "Copy the raw unicode character instead of :name: for default emojis", default: !0 },
      {
        key: "format",
        type: "select",
        label: "What to copy for a custom emoji",
        default: "markdown",
        options: [
          { value: "markdown", label: "Markdown, <:name:id>" },
          { value: "url", label: "Its picture's link" },
          { value: "id", label: "Its ID" },
          { value: "name", label: "Its name, :name:" }
        ]
      },
      {
        key: "size",
        type: "select",
        label: "Picture size in the link",
        default: "48",
        options: ["16", "32", "48", "64", "96", "128", "256", "512", "1024", "2048", "4096"],
        when: { show: { setting: "format", is: "url" } }
      },
      { key: "message_standard", type: "bool", label: "List standard emoji from a message too", description: "Off, a message's menu row lists only its custom emoji.", default: !0 },
      {
        key: "several",
        type: "select",
        label: "When a message has several emoji",
        description: "Copy all, one by one copies every emoji after another.",
        default: "pick",
        options: [
          { value: "pick", label: "Show them to pick from" },
          { value: "all", label: "Copy all, one by one" }
        ]
      },
      { key: "toast", type: "bool", label: "Say what was copied", default: !0 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var map_or_else = (x, d, fn) => x == null || failed(x) ? d(x?.failure) : fn(x), is_some_and = (x, fn) => x != null && fn(x);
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_unstable = (x) => x.sort(cmp);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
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
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png"), discord_Emoji_custom = (name, id, animated) => ({
    name,
    id,
    animated,
    key: name + ":" + id,
    url: discord_emoji_url(id, animated)
  });
  function discord_Emoji_parse(text) {
    let s = text.trim(), match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
    if (match)
      return discord_Emoji_custom(match[2], match[3], !!match[1]);
    if (s && !/^:[^:]+:$/.test(s))
      return { key: s, name: s, animated: !1 };
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var partition_point = (x, fn) => index(x.findIndex((v) => !fn(v))) ?? x.length;
  function binary_search_by_key(x, k, fn) {
    let i = partition_point(x, (v) => fn(v) < k);
    return i < x.length && fn(x[i]) === k ? i : error(i);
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

  // kit/text.js
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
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
  function code(text5) {
    return cell("code", text5);
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/copy-emoji-markdown/src/names.tsv
  var names_default = `#⃣	hash
*⃣	asterisk
0⃣	zero
1⃣	one
2⃣	two
3⃣	three
4⃣	four
5⃣	five
6⃣	six
7⃣	seven
8⃣	eight
9⃣	nine
©	copyright
®	registered
‼	bangbang
⁉	interrobang
™	tm
ℹ	information_source
↔	left_right_arrow
↕	arrow_up_down
↖	arrow_upper_left
↗	arrow_upper_right
↘	arrow_lower_right
↙	arrow_lower_left
↩	leftwards_arrow_with_hook
↪	arrow_right_hook
⌚	watch
⌛	hourglass
⌨	keyboard
⏏	eject
⏩	fast_forward
⏪	rewind
⏫	arrow_double_up
⏬	arrow_double_down
⏭	track_next
⏮	track_previous
⏯	play_pause
⏰	alarm_clock
⏱	stopwatch
⏲	timer
⏳	hourglass_flowing_sand
⏸	pause_button
⏹	stop_button
⏺	record_button
Ⓜ	m
▪	black_small_square
▫	white_small_square
▶	arrow_forward
◀	arrow_backward
◻	white_medium_square
◼	black_medium_square
◽	white_medium_small_square
◾	black_medium_small_square
☀	sunny
☁	cloud
☂	umbrella2
☃	snowman2
☄	comet
☎	telephone
☑	ballot_box_with_check
☔	umbrella
☕	coffee
☘	shamrock
☝	point_up
☠	skull_crossbones
☢	radioactive
☣	biohazard
☦	orthodox_cross
☪	star_and_crescent
☮	peace
☯	yin_yang
☸	wheel_of_dharma
☹	frowning2
☺	relaxed
♀	female_sign
♂	male_sign
♈	aries
♉	taurus
♊	gemini
♋	cancer
♌	leo
♍	virgo
♎	libra
♏	scorpius
♐	sagittarius
♑	capricorn
♒	aquarius
♓	pisces
♟	chess_pawn
♠	spades
♣	clubs
♥	hearts
♦	diamonds
♨	hotsprings
♻	recycle
♾	infinity
♿	wheelchair
⚒	hammer_pick
⚓	anchor
⚔	crossed_swords
⚕	medical_symbol
⚖	scales
⚗	alembic
⚙	gear
⚛	atom
⚜	fleur_de_lis
⚠	warning
⚡	zap
⚧	transgender_symbol
⚪	white_circle
⚫	black_circle
⚰	coffin
⚱	urn
⚽	soccer
⚾	baseball
⛄	snowman
⛅	partly_sunny
⛈	thunder_cloud_rain
⛎	ophiuchus
⛏	pick
⛑	helmet_with_cross
⛓	chains
⛔	no_entry
⛩	shinto_shrine
⛪	church
⛰	mountain
⛱	beach_umbrella
⛲	fountain
⛳	golf
⛴	ferry
⛵	sailboat
⛷	skier
⛸	ice_skate
⛹	person_bouncing_ball
⛹‍♀	woman_bouncing_ball
⛹‍♂	man_bouncing_ball
⛺	tent
⛽	fuelpump
✂	scissors
✅	white_check_mark
✈	airplane
✉	envelope
✊	fist_raised
✋	raised_hand
✌	v
✍	writing_hand
✏	pencil2
✒	black_nib
✔	heavy_check_mark
✖	heavy_multiplication_x
✝	cross
✡	star_of_david
✨	sparkles
✳	eight_spoked_asterisk
✴	eight_pointed_black_star
❄	snowflake
❇	sparkle
❌	x
❎	negative_squared_cross_mark
❓	question
❔	grey_question
❕	grey_exclamation
❗	exclamation
❣	heart_exclamation
❤	heart
❤‍🔥	heart_on_fire
❤‍🩹	mending_heart
➕	heavy_plus_sign
➖	heavy_minus_sign
➗	heavy_division_sign
➡	arrow_right
➰	curly_loop
➿	loop
⤴	arrow_heading_up
⤵	arrow_heading_down
⬅	arrow_left
⬆	arrow_up
⬇	arrow_down
⬛	black_large_square
⬜	white_large_square
⭐	star
⭕	o
〰	wavy_dash
〽	part_alternation_mark
㊗	congratulations
㊙	secret
🀄	mahjong
🃏	black_joker
🅰	a
🅱	b
🅾	o2
🅿	parking
🆎	ab
🆑	cl
🆒	cool
🆓	free
🆔	id
🆕	new
🆖	ng
🆗	ok
🆘	sos
🆙	up
🆚	vs
🇦🇨	flag_ac
🇦🇩	flag_ad
🇦🇪	flag_ae
🇦🇫	flag_af
🇦🇬	flag_ag
🇦🇮	flag_ai
🇦🇱	flag_al
🇦🇲	flag_am
🇦🇴	flag_ao
🇦🇶	flag_aq
🇦🇷	flag_ar
🇦🇸	flag_as
🇦🇹	flag_at
🇦🇺	flag_au
🇦🇼	flag_aw
🇦🇽	flag_ax
🇦🇿	flag_az
🇧🇦	flag_ba
🇧🇧	flag_bb
🇧🇩	flag_bd
🇧🇪	flag_be
🇧🇫	flag_bf
🇧🇬	flag_bg
🇧🇭	flag_bh
🇧🇮	flag_bi
🇧🇯	flag_bj
🇧🇱	flag_bl
🇧🇲	flag_bm
🇧🇳	flag_bn
🇧🇴	flag_bo
🇧🇶	flag_bq
🇧🇷	flag_br
🇧🇸	flag_bs
🇧🇹	flag_bt
🇧🇻	flag_bv
🇧🇼	flag_bw
🇧🇾	flag_by
🇧🇿	flag_bz
🇨🇦	flag_ca
🇨🇨	flag_cc
🇨🇩	flag_cd
🇨🇫	flag_cf
🇨🇬	flag_cg
🇨🇭	flag_ch
🇨🇮	flag_ci
🇨🇰	flag_ck
🇨🇱	flag_cl
🇨🇲	flag_cm
🇨🇳	flag_cn
🇨🇴	flag_co
🇨🇵	flag_cp
🇨🇶	flag_cq
🇨🇷	flag_cr
🇨🇺	flag_cu
🇨🇻	flag_cv
🇨🇼	flag_cw
🇨🇽	flag_cx
🇨🇾	flag_cy
🇨🇿	flag_cz
🇩🇪	flag_de
🇩🇬	flag_dg
🇩🇯	flag_dj
🇩🇰	flag_dk
🇩🇲	flag_dm
🇩🇴	flag_do
🇩🇿	flag_dz
🇪🇦	flag_ea
🇪🇨	flag_ec
🇪🇪	flag_ee
🇪🇬	flag_eg
🇪🇭	flag_eh
🇪🇷	flag_er
🇪🇸	flag_es
🇪🇹	flag_et
🇪🇺	flag_eu
🇫🇮	flag_fi
🇫🇯	flag_fj
🇫🇰	flag_fk
🇫🇲	flag_fm
🇫🇴	flag_fo
🇫🇷	flag_fr
🇬🇦	flag_ga
🇬🇧	flag_gb
🇬🇩	flag_gd
🇬🇪	flag_ge
🇬🇫	flag_gf
🇬🇬	flag_gg
🇬🇭	flag_gh
🇬🇮	flag_gi
🇬🇱	flag_gl
🇬🇲	flag_gm
🇬🇳	flag_gn
🇬🇵	flag_gp
🇬🇶	flag_gq
🇬🇷	flag_gr
🇬🇸	flag_gs
🇬🇹	flag_gt
🇬🇺	flag_gu
🇬🇼	flag_gw
🇬🇾	flag_gy
🇭🇰	flag_hk
🇭🇲	flag_hm
🇭🇳	flag_hn
🇭🇷	flag_hr
🇭🇹	flag_ht
🇭🇺	flag_hu
🇮🇨	flag_ic
🇮🇩	flag_id
🇮🇪	flag_ie
🇮🇱	flag_il
🇮🇲	flag_im
🇮🇳	flag_in
🇮🇴	flag_io
🇮🇶	flag_iq
🇮🇷	flag_ir
🇮🇸	flag_is
🇮🇹	flag_it
🇯🇪	flag_je
🇯🇲	flag_jm
🇯🇴	flag_jo
🇯🇵	flag_jp
🇰🇪	flag_ke
🇰🇬	flag_kg
🇰🇭	flag_kh
🇰🇮	flag_ki
🇰🇲	flag_km
🇰🇳	flag_kn
🇰🇵	flag_kp
🇰🇷	flag_kr
🇰🇼	flag_kw
🇰🇾	flag_ky
🇰🇿	flag_kz
🇱🇦	flag_la
🇱🇧	flag_lb
🇱🇨	flag_lc
🇱🇮	flag_li
🇱🇰	flag_lk
🇱🇷	flag_lr
🇱🇸	flag_ls
🇱🇹	flag_lt
🇱🇺	flag_lu
🇱🇻	flag_lv
🇱🇾	flag_ly
🇲🇦	flag_ma
🇲🇨	flag_mc
🇲🇩	flag_md
🇲🇪	flag_me
🇲🇫	flag_mf
🇲🇬	flag_mg
🇲🇭	flag_mh
🇲🇰	flag_mk
🇲🇱	flag_ml
🇲🇲	flag_mm
🇲🇳	flag_mn
🇲🇴	flag_mo
🇲🇵	flag_mp
🇲🇶	flag_mq
🇲🇷	flag_mr
🇲🇸	flag_ms
🇲🇹	flag_mt
🇲🇺	flag_mu
🇲🇻	flag_mv
🇲🇼	flag_mw
🇲🇽	flag_mx
🇲🇾	flag_my
🇲🇿	flag_mz
🇳🇦	flag_na
🇳🇨	flag_nc
🇳🇪	flag_ne
🇳🇫	flag_nf
🇳🇬	flag_ng
🇳🇮	flag_ni
🇳🇱	flag_nl
🇳🇴	flag_no
🇳🇵	flag_np
🇳🇷	flag_nr
🇳🇺	flag_nu
🇳🇿	flag_nz
🇴🇲	flag_om
🇵🇦	flag_pa
🇵🇪	flag_pe
🇵🇫	flag_pf
🇵🇬	flag_pg
🇵🇭	flag_ph
🇵🇰	flag_pk
🇵🇱	flag_pl
🇵🇲	flag_pm
🇵🇳	flag_pn
🇵🇷	flag_pr
🇵🇸	flag_ps
🇵🇹	flag_pt
🇵🇼	flag_pw
🇵🇾	flag_py
🇶🇦	flag_qa
🇷🇪	flag_re
🇷🇴	flag_ro
🇷🇸	flag_rs
🇷🇺	flag_ru
🇷🇼	flag_rw
🇸🇦	flag_sa
🇸🇧	flag_sb
🇸🇨	flag_sc
🇸🇩	flag_sd
🇸🇪	flag_se
🇸🇬	flag_sg
🇸🇭	flag_sh
🇸🇮	flag_si
🇸🇯	flag_sj
🇸🇰	flag_sk
🇸🇱	flag_sl
🇸🇲	flag_sm
🇸🇳	flag_sn
🇸🇴	flag_so
🇸🇷	flag_sr
🇸🇸	flag_ss
🇸🇹	flag_st
🇸🇻	flag_sv
🇸🇽	flag_sx
🇸🇾	flag_sy
🇸🇿	flag_sz
🇹🇦	flag_ta
🇹🇨	flag_tc
🇹🇩	flag_td
🇹🇫	flag_tf
🇹🇬	flag_tg
🇹🇭	flag_th
🇹🇯	flag_tj
🇹🇰	flag_tk
🇹🇱	flag_tl
🇹🇲	flag_tm
🇹🇳	flag_tn
🇹🇴	flag_to
🇹🇷	flag_tr
🇹🇹	flag_tt
🇹🇻	flag_tv
🇹🇼	flag_tw
🇹🇿	flag_tz
🇺🇦	flag_ua
🇺🇬	flag_ug
🇺🇲	flag_um
🇺🇳	united_nations
🇺🇸	flag_us
🇺🇾	flag_uy
🇺🇿	flag_uz
🇻🇦	flag_va
🇻🇨	flag_vc
🇻🇪	flag_ve
🇻🇬	flag_vg
🇻🇮	flag_vi
🇻🇳	flag_vn
🇻🇺	flag_vu
🇼🇫	flag_wf
🇼🇸	flag_ws
🇽🇰	flag_xk
🇾🇪	flag_ye
🇾🇹	flag_yt
🇿🇦	flag_za
🇿🇲	flag_zm
🇿🇼	flag_zw
🈁	koko
🈂	sa
🈚	u7121
🈯	u6307
🈲	u7981
🈳	u7a7a
🈴	u5408
🈵	u6e80
🈶	u6709
🈷	u6708
🈸	u7533
🈹	u5272
🈺	u55b6
🉐	ideograph_advantage
🉑	accept
🌀	cyclone
🌁	foggy
🌂	closed_umbrella
🌃	night_with_stars
🌄	sunrise_over_mountains
🌅	sunrise
🌆	city_dusk
🌇	city_sunset
🌈	rainbow
🌉	bridge_at_night
🌊	ocean
🌋	volcano
🌌	milky_way
🌍	earth_africa
🌎	earth_americas
🌏	earth_asia
🌐	globe_with_meridians
🌑	new_moon
🌒	waxing_crescent_moon
🌓	first_quarter_moon
🌔	waxing_gibbous_moon
🌕	full_moon
🌖	waning_gibbous_moon
🌗	last_quarter_moon
🌘	waning_crescent_moon
🌙	crescent_moon
🌚	new_moon_with_face
🌛	first_quarter_moon_with_face
🌜	last_quarter_moon_with_face
🌝	full_moon_with_face
🌞	sun_with_face
🌟	star2
🌠	stars
🌡	thermometer
🌤	white_sun_small_cloud
🌥	white_sun_cloud
🌦	white_sun_rain_cloud
🌧	cloud_rain
🌨	cloud_snow
🌩	cloud_lightning
🌪	cloud_tornado
🌫	fog
🌬	wind_blowing_face
🌭	hotdog
🌮	taco
🌯	burrito
🌰	chestnut
🌱	seedling
🌲	evergreen_tree
🌳	deciduous_tree
🌴	palm_tree
🌵	cactus
🌶	hot_pepper
🌷	tulip
🌸	cherry_blossom
🌹	rose
🌺	hibiscus
🌻	sunflower
🌼	blossom
🌽	corn
🌾	ear_of_rice
🌿	herb
🍀	four_leaf_clover
🍁	maple_leaf
🍂	fallen_leaf
🍃	leaves
🍄	mushroom
🍅	tomato
🍆	eggplant
🍇	grapes
🍈	melon
🍉	watermelon
🍊	tangerine
🍋	lemon
🍌	banana
🍍	pineapple
🍎	apple
🍏	green_apple
🍐	pear
🍑	peach
🍒	cherries
🍓	strawberry
🍔	hamburger
🍕	pizza
🍖	meat_on_bone
🍗	poultry_leg
🍘	rice_cracker
🍙	rice_ball
🍚	rice
🍛	curry
🍜	ramen
🍝	spaghetti
🍞	bread
🍟	fries
🍠	sweet_potato
🍡	dango
🍢	oden
🍣	sushi
🍤	fried_shrimp
🍥	fish_cake
🍦	icecream
🍧	shaved_ice
🍨	ice_cream
🍩	doughnut
🍪	cookie
🍫	chocolate_bar
🍬	candy
🍭	lollipop
🍮	custard
🍯	honey_pot
🍰	cake
🍱	bento
🍲	stew
🍳	cooking
🍴	fork_and_knife
🍵	tea
🍶	sake
🍷	wine_glass
🍸	cocktail
🍹	tropical_drink
🍺	beer
🍻	beers
🍼	baby_bottle
🍽	fork_knife_plate
🍾	champagne
🍿	popcorn
🎀	ribbon
🎁	gift
🎂	birthday
🎃	jack_o_lantern
🎄	christmas_tree
🎅	santa
🎆	fireworks
🎇	sparkler
🎈	balloon
🎉	tada
🎊	confetti_ball
🎋	tanabata_tree
🎌	crossed_flags
🎍	bamboo
🎎	dolls
🎏	flags
🎐	wind_chime
🎑	rice_scene
🎒	school_satchel
🎓	mortar_board
🎖	military_medal
🎗	reminder_ribbon
🎙	microphone2
🎚	level_slider
🎛	control_knobs
🎞	film_frames
🎟	tickets
🎠	carousel_horse
🎡	ferris_wheel
🎢	roller_coaster
🎣	fishing_pole_and_fish
🎤	microphone
🎥	movie_camera
🎦	cinema
🎧	headphones
🎨	art
🎩	tophat
🎪	circus_tent
🎫	ticket
🎬	clapper
🎭	performing_arts
🎮	video_game
🎯	dart
🎰	slot_machine
🎱	8ball
🎲	game_die
🎳	bowling
🎴	flower_playing_cards
🎵	musical_note
🎶	notes
🎷	saxophone
🎸	guitar
🎹	musical_keyboard
🎺	trumpet
🎻	violin
🎼	musical_score
🎽	running_shirt_with_sash
🎾	tennis
🎿	ski
🏀	basketball
🏁	checkered_flag
🏂	snowboarder
🏃	person_running
🏃‍♀	woman_running
🏃‍♂	man_running
🏄	person_surfing
🏄‍♀	woman_surfing
🏄‍♂	man_surfing
🏅	medal
🏆	trophy
🏇	horse_racing
🏈	football
🏉	rugby_football
🏊	person_swimming
🏊‍♀	woman_swimming
🏊‍♂	man_swimming
🏋	person_lifting_weights
🏋‍♀	woman_lifting_weights
🏋‍♂	man_lifting_weights
🏌	person_golfing
🏌‍♀	woman_golfing
🏌‍♂	man_golfing
🏍	motorcycle
🏎	race_car
🏏	cricket_game
🏐	volleyball
🏑	field_hockey
🏒	hockey
🏓	ping_pong
🏔	mountain_snow
🏕	camping
🏖	beach
🏗	construction_site
🏘	homes
🏙	cityscape
🏚	house_abandoned
🏛	classical_building
🏜	desert
🏝	island
🏞	park
🏟	stadium
🏠	house
🏡	house_with_garden
🏢	office
🏣	post_office
🏤	european_post_office
🏥	hospital
🏦	bank
🏧	atm
🏨	hotel
🏩	love_hotel
🏪	convenience_store
🏫	school
🏬	department_store
🏭	factory
🏮	izakaya_lantern
🏯	japanese_castle
🏰	european_castle
🏳	flag_white
🏳‍⚧	transgender_flag
🏳‍🌈	rainbow_flag
🏴	flag_black
🏴‍☠	pirate_flag
🏴󠁧󠁢󠁥󠁮󠁧󠁿	england
🏴󠁧󠁢󠁳󠁣󠁴󠁿	scotland
🏴󠁧󠁢󠁷󠁬󠁳󠁿	wales
🏵	rosette
🏷	label
🏸	badminton
🏹	bow_and_arrow
🏺	amphora
🐀	rat
🐁	mouse2
🐂	ox
🐃	water_buffalo
🐄	cow2
🐅	tiger2
🐆	leopard
🐇	rabbit2
🐈	cat2
🐈‍⬛	black_cat
🐉	dragon
🐊	crocodile
🐋	whale2
🐌	snail
🐍	snake
🐎	racehorse
🐏	ram
🐐	goat
🐑	sheep
🐒	monkey
🐓	rooster
🐔	chicken
🐕	dog2
🐕‍🦺	service_dog
🐖	pig2
🐗	boar
🐘	elephant
🐙	octopus
🐚	shell
🐛	bug
🐜	ant
🐝	bee
🐞	lady_beetle
🐟	fish
🐠	tropical_fish
🐡	blowfish
🐢	turtle
🐣	hatching_chick
🐤	baby_chick
🐥	hatched_chick
🐦	bird
🐦‍⬛	black_bird
🐧	penguin
🐨	koala
🐩	poodle
🐪	dromedary_camel
🐫	camel
🐬	dolphin
🐭	mouse
🐮	cow
🐯	tiger
🐰	rabbit
🐱	cat
🐲	dragon_face
🐳	whale
🐴	horse
🐵	monkey_face
🐶	dog
🐷	pig
🐸	frog
🐹	hamster
🐺	wolf
🐻	bear
🐻‍❄	polar_bear
🐼	panda_face
🐽	pig_nose
🐾	feet
🐿	chipmunk
👀	eyes
👁	eye
👁‍🗨	eye_in_speech_bubble
👂	ear
👃	nose
👄	lips
👅	tongue
👆	point_up_2
👇	point_down
👈	point_left
👉	point_right
👊	punch
👋	wave
👌	ok_hand
👍	thumbsup
👎	thumbsdown
👏	clap
👐	open_hands
👑	crown
👒	womans_hat
👓	eyeglasses
👔	necktie
👕	shirt
👖	jeans
👗	dress
👘	kimono
👙	bikini
👚	womans_clothes
👛	purse
👜	handbag
👝	pouch
👞	mans_shoe
👟	athletic_shoe
👠	high_heel
👡	sandal
👢	boot
👣	footprints
👤	bust_in_silhouette
👥	busts_in_silhouette
👦	boy
👧	girl
👨	man
👨‍⚕	man_health_worker
👨‍⚖	man_judge
👨‍✈	man_pilot
👨‍❤‍👨	couple_mm
👨‍❤‍💋‍👨	kiss_mm
👨‍🌾	man_farmer
👨‍🍳	man_cook
👨‍🍼	man_feeding_baby
👨‍🎓	man_student
👨‍🎤	man_singer
👨‍🎨	man_artist
👨‍🏫	man_teacher
👨‍🏭	man_factory_worker
👨‍👦	family_man_boy
👨‍👦‍👦	family_man_boy_boy
👨‍👧	family_man_girl
👨‍👧‍👦	family_man_girl_boy
👨‍👧‍👧	family_man_girl_girl
👨‍👨‍👦	family_mmb
👨‍👨‍👦‍👦	family_mmbb
👨‍👨‍👧	family_mmg
👨‍👨‍👧‍👦	family_mmgb
👨‍👨‍👧‍👧	family_mmgg
👨‍👩‍👦	family_man_woman_boy
👨‍👩‍👦‍👦	family_mwbb
👨‍👩‍👧	family_mwg
👨‍👩‍👧‍👦	family_mwgb
👨‍👩‍👧‍👧	family_mwgg
👨‍💻	man_technologist
👨‍💼	man_office_worker
👨‍🔧	man_mechanic
👨‍🔬	man_scientist
👨‍🚀	man_astronaut
👨‍🚒	man_firefighter
👨‍🦯	man_with_probing_cane
👨‍🦰	man_red_haired
👨‍🦱	man_curly_haired
👨‍🦲	man_bald
👨‍🦳	man_white_haired
👨‍🦼	man_in_motorized_wheelchair
👨‍🦽	man_in_manual_wheelchair
👩	woman
👩‍⚕	woman_health_worker
👩‍⚖	woman_judge
👩‍✈	woman_pilot
👩‍❤‍👨	couple_with_heart_woman_man
👩‍❤‍👩	couple_ww
👩‍❤‍💋‍👨	kiss_woman_man
👩‍❤‍💋‍👩	kiss_ww
👩‍🌾	woman_farmer
👩‍🍳	woman_cook
👩‍🍼	woman_feeding_baby
👩‍🎓	woman_student
👩‍🎤	woman_singer
👩‍🎨	woman_artist
👩‍🏫	woman_teacher
👩‍🏭	woman_factory_worker
👩‍👦	family_woman_boy
👩‍👦‍👦	family_woman_boy_boy
👩‍👧	family_woman_girl
👩‍👧‍👦	family_woman_girl_boy
👩‍👧‍👧	family_woman_girl_girl
👩‍👩‍👦	family_wwb
👩‍👩‍👦‍👦	family_wwbb
👩‍👩‍👧	family_wwg
👩‍👩‍👧‍👦	family_wwgb
👩‍👩‍👧‍👧	family_wwgg
👩‍💻	woman_technologist
👩‍💼	woman_office_worker
👩‍🔧	woman_mechanic
👩‍🔬	woman_scientist
👩‍🚀	woman_astronaut
👩‍🚒	woman_firefighter
👩‍🦯	woman_with_probing_cane
👩‍🦰	woman_red_haired
👩‍🦱	woman_curly_haired
👩‍🦲	woman_bald
👩‍🦳	woman_white_haired
👩‍🦼	woman_in_motorized_wheelchair
👩‍🦽	woman_in_manual_wheelchair
👪	family
👫	couple
👬	two_men_holding_hands
👭	two_women_holding_hands
👮	police_officer
👮‍♀	woman_police_officer
👮‍♂	man_police_officer
👯	people_with_bunny_ears_partying
👯‍♀	women_with_bunny_ears_partying
👯‍♂	men_with_bunny_ears_partying
👰	person_with_veil
👰‍♀	woman_with_veil
👰‍♂	man_with_veil
👱	blond_haired_person
👱‍♀	blond_haired_woman
👱‍♂	blond_haired_man
👲	man_with_chinese_cap
👳	person_wearing_turban
👳‍♀	woman_wearing_turban
👳‍♂	man_wearing_turban
👴	older_man
👵	older_woman
👶	baby
👷	construction_worker
👷‍♀	woman_construction_worker
👷‍♂	man_construction_worker
👸	princess
👹	japanese_ogre
👺	japanese_goblin
👻	ghost
👼	angel
👽	alien
👾	space_invader
👿	imp
💀	skull
💁	person_tipping_hand
💁‍♀	woman_tipping_hand
💁‍♂	man_tipping_hand
💂	guard
💂‍♀	woman_guard
💂‍♂	man_guard
💃	woman_dancing
💄	lipstick
💅	nail_care
💆	person_getting_massage
💆‍♀	woman_getting_face_massage
💆‍♂	man_getting_face_massage
💇	person_getting_haircut
💇‍♀	woman_getting_haircut
💇‍♂	man_getting_haircut
💈	barber
💉	syringe
💊	pill
💋	kiss
💌	love_letter
💍	ring
💎	gem
💏	couplekiss
💐	bouquet
💑	couple_with_heart
💒	wedding
💓	heartbeat
💔	broken_heart
💕	two_hearts
💖	sparkling_heart
💗	heartpulse
💘	cupid
💙	blue_heart
💚	green_heart
💛	yellow_heart
💜	purple_heart
💝	gift_heart
💞	revolving_hearts
💟	heart_decoration
💠	diamond_shape_with_a_dot_inside
💡	bulb
💢	anger
💣	bomb
💤	zzz
💥	boom
💦	sweat_drops
💧	droplet
💨	dash
💩	poop
💪	muscle
💫	dizzy
💬	speech_balloon
💭	thought_balloon
💮	white_flower
💯	100
💰	moneybag
💱	currency_exchange
💲	heavy_dollar_sign
💳	credit_card
💴	yen
💵	dollar
💶	euro
💷	pound
💸	money_with_wings
💹	chart
💺	seat
💻	computer
💼	briefcase
💽	minidisc
💾	floppy_disk
💿	cd
📀	dvd
📁	file_folder
📂	open_file_folder
📃	page_with_curl
📄	page_facing_up
📅	date
📆	calendar
📇	card_index
📈	chart_with_upwards_trend
📉	chart_with_downwards_trend
📊	bar_chart
📋	clipboard
📌	pushpin
📍	round_pushpin
📎	paperclip
📏	straight_ruler
📐	triangular_ruler
📑	bookmark_tabs
📒	ledger
📓	notebook
📔	notebook_with_decorative_cover
📕	closed_book
📖	book
📗	green_book
📘	blue_book
📙	orange_book
📚	books
📛	name_badge
📜	scroll
📝	pencil
📞	telephone_receiver
📟	pager
📠	fax
📡	satellite
📢	loudspeaker
📣	mega
📤	outbox_tray
📥	inbox_tray
📦	package
📧	e_mail
📨	incoming_envelope
📩	envelope_with_arrow
📪	mailbox_closed
📫	mailbox
📬	mailbox_with_mail
📭	mailbox_with_no_mail
📮	postbox
📯	postal_horn
📰	newspaper
📱	mobile_phone
📲	calling
📳	vibration_mode
📴	mobile_phone_off
📵	no_mobile_phones
📶	signal_strength
📷	camera
📸	camera_with_flash
📹	video_camera
📺	tv
📻	radio
📼	vhs
📽	projector
📿	prayer_beads
🔀	twisted_rightwards_arrows
🔁	repeat
🔂	repeat_one
🔃	arrows_clockwise
🔄	arrows_counterclockwise
🔅	low_brightness
🔆	high_brightness
🔇	mute
🔈	speaker
🔉	sound
🔊	loud_sound
🔋	battery
🔌	electric_plug
🔍	mag
🔎	mag_right
🔏	lock_with_ink_pen
🔐	closed_lock_with_key
🔑	key
🔒	lock
🔓	unlock
🔔	bell
🔕	no_bell
🔖	bookmark
🔗	link
🔘	radio_button
🔙	back
🔚	end
🔛	on
🔜	soon
🔝	top
🔞	underage
🔟	keycap_ten
🔠	capital_abcd
🔡	abcd
🔢	1234
🔣	symbols
🔤	abc
🔥	fire
🔦	flashlight
🔧	wrench
🔨	hammer
🔩	nut_and_bolt
🔪	knife
🔫	gun
🔬	microscope
🔭	telescope
🔮	crystal_ball
🔯	six_pointed_star
🔰	beginner
🔱	trident
🔲	black_square_button
🔳	white_square_button
🔴	red_circle
🔵	blue_circle
🔶	large_orange_diamond
🔷	large_blue_diamond
🔸	small_orange_diamond
🔹	small_blue_diamond
🔺	small_red_triangle
🔻	small_red_triangle_down
🔼	arrow_up_small
🔽	arrow_down_small
🕉	om_symbol
🕊	dove
🕋	kaaba
🕌	mosque
🕍	synagogue
🕎	menorah
🕐	clock1
🕑	clock2
🕒	clock3
🕓	clock4
🕔	clock5
🕕	clock6
🕖	clock7
🕗	clock8
🕘	clock9
🕙	clock10
🕚	clock11
🕛	clock12
🕜	clock130
🕝	clock230
🕞	clock330
🕟	clock430
🕠	clock530
🕡	clock630
🕢	clock730
🕣	clock830
🕤	clock930
🕥	clock1030
🕦	clock1130
🕧	clock1230
🕯	candle
🕰	clock
🕳	hole
🕴	levitate
🕵	detective
🕵‍♀	woman_detective
🕵‍♂	man_detective
🕶	dark_sunglasses
🕷	spider
🕸	spider_web
🕹	joystick
🕺	man_dancing
🖇	paperclips
🖊	pen_ballpoint
🖋	pen_fountain
🖌	paintbrush
🖍	crayon
🖐	hand_splayed
🖕	middle_finger
🖖	vulcan
🖤	black_heart
🖥	desktop
🖨	printer
🖱	mouse_three_button
🖲	trackball
🖼	frame_photo
🗂	dividers
🗃	card_box
🗄	file_cabinet
🗑	wastebasket
🗒	notepad_spiral
🗓	calendar_spiral
🗜	compression
🗝	key2
🗞	newspaper2
🗡	dagger
🗣	speaking_head
🗨	speech_left
🗯	anger_right
🗳	ballot_box
🗺	map
🗻	mount_fuji
🗼	tokyo_tower
🗽	statue_of_liberty
🗾	japan
🗿	moyai
😀	grinning
😁	grin
😂	joy
😃	smiley
😄	smile
😅	sweat_smile
😆	laughing
😇	innocent
😈	smiling_imp
😉	wink
😊	blush
😋	yum
😌	relieved
😍	heart_eyes
😎	sunglasses
😏	smirk
😐	neutral_face
😑	expressionless
😒	unamused
😓	sweat
😔	pensive
😕	confused
😖	confounded
😗	kissing
😘	kissing_heart
😙	kissing_smiling_eyes
😚	kissing_closed_eyes
😛	stuck_out_tongue
😜	stuck_out_tongue_winking_eye
😝	stuck_out_tongue_closed_eyes
😞	disappointed
😟	worried
😠	angry
😡	rage
😢	cry
😣	persevere
😤	triumph
😥	disappointed_relieved
😦	frowning
😧	anguished
😨	fearful
😩	weary
😪	sleepy
😫	tired_face
😬	grimacing
😭	sob
😮	open_mouth
😮‍💨	face_exhaling
😯	hushed
😰	cold_sweat
😱	scream
😲	astonished
😳	flushed
😴	sleeping
😵	dizzy_face
😵‍💫	face_with_spiral_eyes
😶	no_mouth
😶‍🌫	face_in_clouds
😷	mask
😸	smile_cat
😹	joy_cat
😺	smiley_cat
😻	heart_eyes_cat
😼	smirk_cat
😽	kissing_cat
😾	pouting_cat
😿	crying_cat_face
🙀	scream_cat
🙁	slight_frown
🙂	slight_smile
🙃	upside_down
🙄	rolling_eyes
🙅	person_gesturing_no
🙅‍♀	woman_gesturing_no
🙅‍♂	man_gesturing_no
🙆	person_gesturing_ok
🙆‍♀	woman_gesturing_ok
🙆‍♂	man_gesturing_ok
🙇	person_bowing
🙇‍♀	woman_bowing
🙇‍♂	man_bowing
🙈	see_no_evil
🙉	hear_no_evil
🙊	speak_no_evil
🙋	person_raising_hand
🙋‍♀	woman_raising_hand
🙋‍♂	man_raising_hand
🙌	raised_hands
🙍	person_frowning
🙍‍♀	woman_frowning
🙍‍♂	man_frowning
🙎	person_pouting
🙎‍♀	woman_pouting
🙎‍♂	man_pouting
🙏	pray
🚀	rocket
🚁	helicopter
🚂	steam_locomotive
🚃	railway_car
🚄	bullettrain_side
🚅	bullettrain_front
🚆	train2
🚇	metro
🚈	light_rail
🚉	station
🚊	tram
🚋	train
🚌	bus
🚍	oncoming_bus
🚎	trolleybus
🚏	busstop
🚐	minibus
🚑	ambulance
🚒	fire_engine
🚓	police_car
🚔	oncoming_police_car
🚕	taxi
🚖	oncoming_taxi
🚗	red_car
🚘	oncoming_automobile
🚙	blue_car
🚚	truck
🚛	articulated_lorry
🚜	tractor
🚝	monorail
🚞	mountain_railway
🚟	suspension_railway
🚠	mountain_cableway
🚡	aerial_tramway
🚢	ship
🚣	person_rowing_boat
🚣‍♀	woman_rowing_boat
🚣‍♂	man_rowing_boat
🚤	speedboat
🚥	traffic_light
🚦	vertical_traffic_light
🚧	construction
🚨	rotating_light
🚩	triangular_flag_on_post
🚪	door
🚫	no_entry_sign
🚬	smoking
🚭	no_smoking
🚮	put_litter_in_its_place
🚯	do_not_litter
🚰	potable_water
🚱	non_potable_water
🚲	bike
🚳	no_bicycles
🚴	person_biking
🚴‍♀	woman_biking
🚴‍♂	man_biking
🚵	person_mountain_biking
🚵‍♀	woman_mountain_biking
🚵‍♂	man_mountain_biking
🚶	person_walking
🚶‍♀	woman_walking
🚶‍♂	man_walking
🚷	no_pedestrians
🚸	children_crossing
🚹	mens
🚺	womens
🚻	restroom
🚼	baby_symbol
🚽	toilet
🚾	wc
🚿	shower
🛀	bath
🛁	bathtub
🛂	passport_control
🛃	customs
🛄	baggage_claim
🛅	left_luggage
🛋	couch
🛌	sleeping_accommodation
🛍	shopping_bags
🛎	bellhop
🛏	bed
🛐	place_of_worship
🛑	octagonal_sign
🛒	shopping_cart
🛕	hindu_temple
🛖	hut
🛗	elevator
🛜	wireless
🛝	playground_slide
🛞	wheel
🛟	ring_buoy
🛠	tools
🛡	shield
🛢	oil
🛣	motorway
🛤	railway_track
🛥	motorboat
🛩	airplane_small
🛫	airplane_departure
🛬	airplane_arriving
🛰	satellite_orbital
🛳	cruise_ship
🛴	scooter
🛵	motor_scooter
🛶	canoe
🛷	sled
🛸	flying_saucer
🛹	skateboard
🛺	auto_rickshaw
🛻	pickup_truck
🛼	roller_skate
🟠	orange_circle
🟡	yellow_circle
🟢	green_circle
🟣	purple_circle
🟤	brown_circle
🟥	red_square
🟦	blue_square
🟧	orange_square
🟨	yellow_square
🟩	green_square
🟪	purple_square
🟫	brown_square
🟰	heavy_equals_sign
🤌	pinched_fingers
🤍	white_heart
🤎	brown_heart
🤏	pinching_hand
🤐	zipper_mouth
🤑	money_mouth
🤒	thermometer_face
🤓	nerd
🤔	thinking
🤕	head_bandage
🤖	robot
🤗	hugging
🤘	metal
🤙	call_me
🤚	raised_back_of_hand
🤛	left_facing_fist
🤜	right_facing_fist
🤝	handshake
🤞	fingers_crossed
🤟	love_you_gesture
🤠	cowboy
🤡	clown
🤢	nauseated_face
🤣	rofl
🤤	drooling_face
🤥	lying_face
🤦	person_facepalming
🤦‍♀	woman_facepalming
🤦‍♂	man_facepalming
🤧	sneezing_face
🤨	face_with_raised_eyebrow
🤩	star_struck
🤪	zany_face
🤫	shushing_face
🤬	face_with_symbols_over_mouth
🤭	face_with_hand_over_mouth
🤮	face_vomiting
🤯	exploding_head
🤰	pregnant_woman
🤱	breast_feeding
🤲	palms_up_together
🤳	selfie
🤴	prince
🤵	person_in_tuxedo
🤵‍♀	woman_in_tuxedo
🤵‍♂	man_in_tuxedo
🤶	mrs_claus
🤷	person_shrugging
🤷‍♀	woman_shrugging
🤷‍♂	man_shrugging
🤸	person_doing_cartwheel
🤸‍♀	woman_cartwheeling
🤸‍♂	man_cartwheeling
🤹	person_juggling
🤹‍♀	woman_juggling
🤹‍♂	man_juggling
🤺	person_fencing
🤼	people_wrestling
🤼‍♀	women_wrestling
🤼‍♂	men_wrestling
🤽	person_playing_water_polo
🤽‍♀	woman_playing_water_polo
🤽‍♂	man_playing_water_polo
🤾	person_playing_handball
🤾‍♀	woman_playing_handball
🤾‍♂	man_playing_handball
🤿	diving_mask
🥀	wilted_rose
🥁	drum
🥂	champagne_glass
🥃	tumbler_glass
🥄	spoon
🥅	goal
🥇	first_place
🥈	second_place
🥉	third_place
🥊	boxing_glove
🥋	martial_arts_uniform
🥌	curling_stone
🥍	lacrosse
🥎	softball
🥏	flying_disc
🥐	croissant
🥑	avocado
🥒	cucumber
🥓	bacon
🥔	potato
🥕	carrot
🥖	french_bread
🥗	salad
🥘	shallow_pan_of_food
🥙	stuffed_flatbread
🥚	egg
🥛	milk
🥜	peanuts
🥝	kiwi
🥞	pancakes
🥟	dumpling
🥠	fortune_cookie
🥡	takeout_box
🥢	chopsticks
🥣	bowl_with_spoon
🥤	cup_with_straw
🥥	coconut
🥦	broccoli
🥧	pie
🥨	pretzel
🥩	cut_of_meat
🥪	sandwich
🥫	canned_food
🥬	leafy_green
🥭	mango
🥮	moon_cake
🥯	bagel
🥰	smiling_face_with_3_hearts
🥱	yawning_face
🥲	smiling_face_with_tear
🥳	partying_face
🥴	woozy_face
🥵	hot_face
🥶	cold_face
🥷	ninja
🥸	disguised_face
🥹	face_holding_back_tears
🥺	pleading_face
🥻	sari
🥼	lab_coat
🥽	goggles
🥾	hiking_boot
🥿	womans_flat_shoe
🦀	crab
🦁	lion_face
🦂	scorpion
🦃	turkey
🦄	unicorn
🦅	eagle
🦆	duck
🦇	bat
🦈	shark
🦉	owl
🦊	fox
🦋	butterfly
🦌	deer
🦍	gorilla
🦎	lizard
🦏	rhino
🦐	shrimp
🦑	squid
🦒	giraffe
🦓	zebra
🦔	hedgehog
🦕	sauropod
🦖	t_rex
🦗	cricket
🦘	kangaroo
🦙	llama
🦚	peacock
🦛	hippopotamus
🦜	parrot
🦝	raccoon
🦞	lobster
🦟	mosquito
🦠	microbe
🦡	badger
🦢	swan
🦣	mammoth
🦤	dodo
🦥	sloth
🦦	otter
🦧	orangutan
🦨	skunk
🦩	flamingo
🦪	oyster
🦫	beaver
🦬	bison
🦭	seal
🦮	guide_dog
🦯	probing_cane
🦴	bone
🦵	leg
🦶	foot
🦷	tooth
🦸	superhero
🦸‍♀	woman_superhero
🦸‍♂	man_superhero
🦹	supervillain
🦹‍♀	woman_supervillain
🦹‍♂	man_supervillain
🦺	safety_vest
🦻	ear_with_hearing_aid
🦼	motorized_wheelchair
🦽	manual_wheelchair
🦾	mechanical_arm
🦿	mechanical_leg
🧀	cheese
🧁	cupcake
🧂	salt
🧃	beverage_box
🧄	garlic
🧅	onion
🧆	falafel
🧇	waffle
🧈	butter
🧉	mate
🧊	ice_cube
🧋	bubble_tea
🧌	troll
🧍	person_standing
🧍‍♀	woman_standing
🧍‍♂	man_standing
🧎	person_kneeling
🧎‍♀	woman_kneeling
🧎‍♂	man_kneeling
🧏	deaf_person
🧏‍♀	deaf_woman
🧏‍♂	deaf_man
🧐	face_with_monocle
🧑	adult
🧑‍⚕	health_worker
🧑‍⚖	judge
🧑‍✈	pilot
🧑‍🌾	farmer
🧑‍🍳	cook
🧑‍🍼	person_feeding_baby
🧑‍🎄	mx_claus
🧑‍🎓	student
🧑‍🎤	singer
🧑‍🎨	artist
🧑‍🏫	teacher
🧑‍🏭	factory_worker
🧑‍💻	technologist
🧑‍💼	office_worker
🧑‍🔧	mechanic
🧑‍🔬	scientist
🧑‍🚀	astronaut
🧑‍🚒	firefighter
🧑‍🤝‍🧑	people_holding_hands
🧑‍🦯	person_with_probing_cane
🧑‍🦰	person_red_hair
🧑‍🦱	person_curly_hair
🧑‍🦲	person_bald
🧑‍🦳	person_white_hair
🧑‍🦼	person_in_motorized_wheelchair
🧑‍🦽	person_in_manual_wheelchair
🧒	child
🧓	older_adult
🧔	bearded_person
🧔‍♀	woman_beard
🧔‍♂	man_beard
🧕	woman_with_headscarf
🧖	person_in_steamy_room
🧖‍♀	woman_in_steamy_room
🧖‍♂	man_in_steamy_room
🧗	person_climbing
🧗‍♀	woman_climbing
🧗‍♂	man_climbing
🧘	person_in_lotus_position
🧘‍♀	woman_in_lotus_position
🧘‍♂	man_in_lotus_position
🧙	mage
🧙‍♀	woman_mage
🧙‍♂	man_mage
🧚	fairy
🧚‍♀	woman_fairy
🧚‍♂	man_fairy
🧛	vampire
🧛‍♀	woman_vampire
🧛‍♂	man_vampire
🧜	merperson
🧜‍♀	mermaid
🧜‍♂	merman
🧝	elf
🧝‍♀	woman_elf
🧝‍♂	man_elf
🧞	genie
🧞‍♀	woman_genie
🧞‍♂	man_genie
🧟	zombie
🧟‍♀	woman_zombie
🧟‍♂	man_zombie
🧠	brain
🧡	orange_heart
🧢	billed_cap
🧣	scarf
🧤	gloves
🧥	coat
🧦	socks
🧧	red_envelope
🧨	firecracker
🧩	jigsaw
🧪	test_tube
🧫	petri_dish
🧬	dna
🧭	compass
🧮	abacus
🧯	fire_extinguisher
🧰	toolbox
🧱	bricks
🧲	magnet
🧳	luggage
🧴	squeeze_bottle
🧵	thread
🧶	yarn
🧷	safety_pin
🧸	teddy_bear
🧹	broom
🧺	basket
🧻	roll_of_paper
🧼	soap
🧽	sponge
🧾	receipt
🧿	nazar_amulet
🩰	ballet_shoes
🩱	one_piece_swimsuit
🩲	briefs
🩳	shorts
🩴	thong_sandal
🩵	light_blue_heart
🩶	grey_heart
🩷	pink_heart
🩸	drop_of_blood
🩹	adhesive_bandage
🩺	stethoscope
🩻	x_ray
🩼	crutch
🪀	yo_yo
🪁	kite
🪂	parachute
🪃	boomerang
🪄	magic_wand
🪅	pinata
🪆	nesting_dolls
🪇	maracas
🪈	flute
🪐	ringed_planet
🪑	chair
🪒	razor
🪓	axe
🪔	diya_lamp
🪕	banjo
🪖	military_helmet
🪗	accordion
🪘	long_drum
🪙	coin
🪚	carpentry_saw
🪛	screwdriver
🪜	ladder
🪝	hook
🪞	mirror
🪟	window
🪠	plunger
🪡	sewing_needle
🪢	knot
🪣	bucket
🪤	mouse_trap
🪥	toothbrush
🪦	headstone
🪧	placard
🪨	rock
🪩	mirror_ball
🪪	identification_card
🪫	low_battery
🪬	hamsa
🪭	folding_hand_fan
🪮	hair_pick
🪯	khanda
🪰	fly
🪱	worm
🪲	beetle
🪳	cockroach
🪴	potted_plant
🪵	wood
🪶	feather
🪷	lotus
🪸	coral
🪹	empty_nest
🪺	nest_with_eggs
🪻	hyacinth
🪼	jellyfish
🪽	wing
🪿	goose
🫀	anatomical_heart
🫁	lungs
🫂	people_hugging
🫃	pregnant_man
🫄	pregnant_person
🫅	person_with_crown
🫎	moose
🫏	donkey
🫐	blueberries
🫑	bell_pepper
🫒	olive
🫓	flatbread
🫔	tamale
🫕	fondue
🫖	teapot
🫗	pouring_liquid
🫘	beans
🫙	jar
🫚	ginger_root
🫛	pea_pod
🫠	melting_face
🫡	saluting_face
🫢	face_with_open_eyes_and_hand_over_mouth
🫣	face_with_peeking_eye
🫤	face_with_diagonal_mouth
🫥	dotted_line_face
🫦	biting_lip
🫧	bubbles
🫨	shaking_face
🫰	hand_with_index_finger_and_thumb_crossed
🫱	rightwards_hand
🫲	leftwards_hand
🫳	palm_down_hand
🫴	palm_up_hand
🫵	index_pointing_at_the_viewer
🫶	heart_hands
🫷	leftwards_pushing_hand
🫸	rightwards_pushing_hand
`;

  // packages/copy-emoji-markdown/main.js
  function custom_at(text) {
    try {
      let rest = requireValue(strip_prefix(text, "<")), value3 = (() => {
        let value1 = strip_prefix(rest, "a:");
        if (value1 != null)
          return [!0, value1];
        else if (value1 == null)
          return [!1, requireValue(strip_prefix(rest, ":"))];
      })(), animated = value3[0], rest4 = value3[1], close = requireValue(find(rest4, ">")), value5 = requireValue(split_once(rest4.slice(0, close), ":")), name = value5[0], id = value5[1], fits = !is_empty(name) && len(name) <= 32 && bytes(name).all((b) => is_ascii_alphanumeric(b) || equal(b, 95) || equal(b, 126)) && is_snowflake(id), used = len(text) - len(rest4) + close + 1;
      return fits ? (() => [{ variant: "Custom", ...{ name: plain_name(name), id, animated } }, used])() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function plain_name(name) {
    let value6 = rsplit_once(name, "~");
    if (value6 != null && (() => {
      let base = value6[0], digits = value6[1];
      return !is_empty(base) && !is_empty(digits) && bytes(digits).all((b) => is_ascii_digit(b));
    })()) {
      let base = value6[0], digits = value6[1];
      return base;
    } else
      return name;
  }
  var TONES2 = ["\uD83C\uDFFB", "\uD83C\uDFFC", "\uD83C\uDFFD", "\uD83C\uDFFE", "\uD83C\uDFFF"];
  function written(emoji, style, names) {
    let value7 = emoji;
    if (value7?.variant === "Custom") {
      let { name, id, animated } = value7;
      {
        let value8 = style.format;
        if (value8 === "url")
          return `${discord_emoji_url(id, animated)}?size=${style.size}`;
        else if (value8 === "id")
          return clone(id);
        else if (value8 === "name")
          return `:${name}:`;
        else
          return `<${(() => {
            if (animated)
              return "a";
            else
              return "";
          })()}:${name}:${id}>`;
      }
    } else if (value7?.variant === "Standard") {
      let glyph = value7.data;
      {
        let named = () => map(names.$name_of(glyph), (name) => `:${name}:`);
        if (style.format === "name")
          return otherwise(named(), () => clone(glyph));
        else if ((() => style.unicode)())
          return clone(glyph);
        else
          return otherwise(named(), () => clone(glyph));
      }
    }
  }
  function emoji_in(text, standard, names) {
    let out = [], plain = "", rest = text;
    {
      let value10, open;
      while ((value10 = find(rest, "<"), value10 != null) && (open = value10, !0)) {
        plain += rest.slice(0, open);
        {
          let value11 = custom_at(rest.slice(open, void 0));
          if (value11 != null) {
            let emoji = value11[0], used = value11[1];
            if (!contains(out, emoji))
              out = append(out, emoji);
            plain = append(plain, " "), rest = rest.slice(open + used, void 0);
          } else if (value11 == null)
            plain = append(plain, "<"), rest = rest.slice(open + 1, void 0);
        }
      }
    }
    if (plain += rest, standard)
      for (let item12 of items(names.$standard_in(plain))) {
        let emoji = { variant: "Standard", data: item12 };
        if (!contains(out, emoji))
          out = append(out, emoji);
      }
    return out;
  }

  class Names {
    rows = [];
    longest = 0;
    static load() {
      let rows = collect(lines(names_default).filter_map((line) => split_once(line, "\t")));
      sort_unstable(rows);
      let longest = map(iter(rows), (arg13) => {
        let glyph = arg13[0];
        return chars(glyph).count();
      }).max() ?? 1;
      return Object.assign(new Names, { rows, longest });
    }
    $find(glyph) {
      return map(ok(binary_search_by_key(this.rows, glyph, (arg14) => arg14[0])), (at) => this.rows[at][1]);
    }
    $name_of(emoji) {
      try {
        let plain = joinText(filter(chars(emoji), (c) => !equal(c, "️")));
        {
          let name = this.$find(plain);
          if (name != null)
            return name;
        }
        let tone = requireValue(chars(plain).find_map((c) => iter(TONES2).position((t) => equal(t, c)))), base = joinText(filter(chars(plain), (c) => !contains(TONES2, c)));
        return map(this.$find(base), (name) => `${name}_tone${tone + 1}`);
      } catch (error) {
        return propagate(error);
      }
    }
    $standard_in(text) {
      let chars2 = collect(filter(chars(text), (c) => !equal(c, "️"))), out = [], at = 0;
      while (at < len(chars2)) {
        let matched = 0;
        for (let item16 of items(range(1, Math.min(this.longest, len(chars2) - at) + 1).rev())) {
          let length = item16, piece = joinText(iter(chars2.slice(at, at + length)));
          if (this.$find(piece) != null) {
            matched = length;
            break;
          }
        }
        if (equal(matched, 0)) {
          at += 1;
          continue;
        }
        let end = at + matched;
        if (is_some_and(get(chars2, end), (c) => contains(TONES2, c)))
          end += 1;
        while (equal(get(chars2, end), "‍") && end + 1 < len(chars2))
          if (end += 2, is_some_and(get(chars2, end), (c) => contains(TONES2, c)))
            end += 1;
        out = append(out, joinText(iter(chars2.slice(at, end)))), at = end;
      }
      return out;
    }
  }

  class Style {
    format = "";
    unicode = !1;
    size = 0;
  }

  class CopyEmoji {
    host = new Host;
    names = void 0;
    room = "";
    offered = [];
    again = void 0;
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Emoji", [form(["copy_unicode", "format", "size"])]);
      rows = extended(rows, group("Messages", [form(["message_standard", "several", "toast"])])), set_slot("settings.page", tree(rows));
    }
    $names() {
      return this.names ??= Names.load();
    }
    $style() {
      return [
        this.host.string("format"),
        this.host.boolean("copy_unicode"),
        parse(this.host.string("size")) ?? 48
      ];
    }
    $text_of(emoji) {
      let value17 = this.$style(), format = value17[0], unicode = value17[1], size = value17[2], style = Object.assign(new Style, { format, unicode, size }), names = this.names ??= Names.load();
      return written(emoji, style, names);
    }
    $copy(text, what) {
      let value18 = this.host.ask("clipboard.write", { text }, "copy");
      if (value18 != null && has(value18, "denied"))
        this.again = text, dialog(tree([
          row([title("Ready to copy")]),
          row([code(clip(text, 2000))]),
          end_buttons([primary("copy.again", "Copy")])
        ]));
      else if (value18 != null && has(value18, "error")) {
        let message = value18.error?.message ?? value18.denied?.reason;
        toast(`Couldn't copy: ${message}`);
      } else if (this.host.boolean("toast"))
        if (equal(what, clip(text, 120)) && equal(this.host.string("format"), "markdown"))
          toast("Success! Copied emoji markdown.");
        else
          toast(`Copied ${what}`);
    }
    $copy_emoji(emoji) {
      let text = this.$text_of(emoji), shown = clip(text, 120);
      this.$copy(text, shown);
    }
    $reaction(key, emoji) {
      let key19 = key.trim();
      if (is_empty(key19))
        return;
      let named_a = map(filter(rsplit_once(key19, ":"), (arg21) => {
        let name = arg21[0], id = arg21[1];
        return !is_empty(name) && !contains(name, ":") && is_snowflake(id);
      }), (arg20) => {
        let name = arg20[0], id = arg20[1];
        return Object.assign({}, { name, id, animated: !1, key: key19, url: void 0 });
      }), parsed = filter(otherwise(clone(emoji), () => discord_Emoji_parse(key19)), (found) => found.id != null || named_a == null);
      {
        let value22 = parsed ?? named_a;
        if (value22 != null) {
          let found = value22;
          {
            let value23 = found.id;
            if (value23 != null) {
              let id = value23;
              this.$copy_emoji({
                variant: "Custom",
                ...{ name: plain_name(found.name), id, animated: found.animated }
              });
            } else if (value23 == null)
              this.$copy_emoji({ variant: "Standard", data: found.key });
          }
        } else if (value22 == null) {
          let what = `${key19}: no ID came with this emoji`, toast2 = this.host.boolean("toast");
          if (this.$copy(key19, what), !toast2)
            toast(what);
        }
      }
    }
    $offer(title2, emoji, places) {
      let rows = [row([title(title2)])];
      for (let item24 of items(iter(emoji).enumerate())) {
        let index = item24[0], one = item24[1], text = this.$text_of(one), value26 = (() => {
          let value25 = one;
          if (value25?.variant === "Standard") {
            let glyph = value25.data;
            {
              let names = this.names ??= Names.load();
              return [
                "",
                map_or_else(names.$name_of(glyph), () => clone(glyph), (name) => `:${name}:`)
              ];
            }
          } else if (value25?.variant === "Custom") {
            let { name, id, animated } = value25;
            return [`${discord_emoji_url(id, animated)}?size=48`, `:${name}:`];
          }
        })(), picture = value26[0], shown = value26[1], name = clone(filter(and_then(places, (p) => get(p, index)), (p) => !is_empty(p))) ?? shown, entry = list_row(picture, name, clip(text, 200), !1, [
          ghost(`copy.${index}`, "Copy")
        ]);
        entry.width = 32, rows = append(rows, row([entry]));
      }
      if (len(emoji) > 1 && places == null)
        rows = append(rows, end_buttons([primary("copy.all", "Copy all")]));
      this.offered = emoji, dialog(tree(rows));
    }
    $open_room() {
      return clone(this.room);
    }
    $message(message) {
      let room = this.$open_room();
      {
        let answer = this.host.ask("messages.get", { room, message }, "message");
        if (answer != null)
          this.$reply("message", answer);
      }
    }
    $listed(message) {
      let body = filter(as_str(message?.body_raw), (raw) => !is_empty(raw)) ?? as_str(message?.body) ?? "", standard = this.host.boolean("message_standard"), found = emoji_in(body, standard, this.$names());
      this.$finish_listing(found);
    }
    $finish_listing(found) {
      let value28 = len(found);
      if (value28 === 0)
        toast("No emoji in that message's text");
      else if (value28 === 1)
        this.$copy_emoji(found[0]);
      else if ((() => equal(this.host.string("several"), "all"))())
        this.$copy_all(found);
      else
        this.$offer("Emoji in this message", found, void 0);
    }
    $copy_all(all) {
      let text = collect(map(iter(all), (one) => this.$text_of(one))), separator29;
      if (equal(this.host.string("format"), "url"))
        separator29 = `
`;
      else
        separator29 = " ";
      let joined = text.join(separator29);
      this.$copy(joined, `${len(all)} emoji`);
    }
    $reply(tag, answer) {
      if (equal(tag, "message")) {
        {
          let value30 = answer;
          if (has(value30, "ok")) {
            let message = value30.ok;
            this.$listed(message);
          } else if (has(value30, "error") || has(value30, "denied")) {
            let message = value30.error?.message ?? value30.denied?.reason;
            toast(`Couldn't read that message: ${message}`);
          }
        }
        return;
      }
      if (equal(tag, "copy")) {
        {
          let value31, reason;
          if ((value31 = answer, has(value31, "denied") || has(value31, "error")) && (reason = value31.error?.message ?? value31.denied?.reason, !0))
            toast(`Couldn't copy: ${reason}`);
        }
        return;
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      for (let item32 of items(this.host.absorb(ctx).replies)) {
        let tag = item32[0], answer = item32[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value33;
        if (value33 = event, value33?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(ctx, input) {
      let value34 = input;
      if (value34?.kind === "widget" && (() => {
        let { slot, id } = value34;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id } = value34;
        if (equal(id, "#opened"))
          this.$page();
      } else if (value34?.kind === "menu") {
        let { action, target } = value34;
        {
          let value35 = as_str(action);
          if (value35 === "reaction")
            this.$reaction(target, ctx.emoji);
          else if (value35 === "message")
            this.$message(target);
        }
      } else if (value34?.kind === "widget" && (() => {
        let { slot, id } = value34;
        return equal(slot, "dialog");
      })()) {
        let { slot, id } = value34;
        {
          let offered = clone(this.offered);
          if (equal(id, "copy.again")) {
            let text = take(this.again, (v) => this.again = void 0);
            if (text != null)
              this.$copy(text, "it");
          } else if (equal(id, "copy.all"))
            this.$copy_all(offered);
          else {
            let value37, one;
            if ((value37 = and_then(and_then(strip_prefix(id, "copy."), (n) => ok(parse(n))), (n) => get(offered, n)), value37 != null) && (one = value37, !0))
              this.$copy_emoji(one);
          }
        }
      }
    }
  }
  var plugin = new CopyEmoji;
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
