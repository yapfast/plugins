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

  // packages/quick-reply/main.js
  var exports_main = {};
  __export(exports_main, {
    INTRO: () => INTRO,
    KEPT: () => KEPT,
    QuickReply: () => QuickReply,
    SECTIONS: () => SECTIONS,
    step: () => step
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/quick-reply/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.quick-reply",
    name: "Quick Reply",
    version: "1.0.2",
    description: "Step through the open conversation's messages with keys to reply to them or edit your own, one keypress at a time, without the mouse. Bind the four keys in Settings > Keybinds. A port of Vencord's and Equicord's QuickReply.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/quick-reply",
    source: "https://github.com/yapfast/plugins/tree/main/packages/quick-reply",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup", "event:room_selected", "event:message_create", "event:message_update", "event:message_delete"] },
    permissions: { capabilities: ["keybinds", "messages.read", "people.read", "servers.read"] },
    keybinds: [
      { action: "reply_up", label: "Reply to the previous message", default: "Ctrl+Up" },
      { action: "reply_down", label: "Reply to the next message", default: "Ctrl+Down" },
      { action: "edit_up", label: "Edit the previous message of yours" },
      { action: "edit_down", label: "Edit the next message of yours" }
    ],
    settings: [
      { key: "ignore_blocked", type: "bool", label: "Skip messages from blocked people", description: "Stepping passes over people you blocked on Discord.", default: !0 },
      { key: "ignore_bots", type: "bool", label: "Skip messages from bots", default: !1 },
      { key: "reply_own", type: "bool", label: "Reply to your own messages too", default: !0 },
      { key: "at_end", type: "select", label: "At the newest or oldest message", description: "Vencord clears the reply here; Yapfast has no call for that, so the choice is to stay put or to wrap round to the other end.", default: "stay", options: [{ value: "stay", label: "Stay on it" }, { value: "wrap", label: "Wrap round to the other end" }] },
      { key: "jump", type: "bool", label: "Scroll to the message", description: "Vencord scrolls only when the message is off screen; Yapfast can't tell what is on screen, so this scrolls to it every time. Vencord always scrolls, so it is on to start with.", default: !0 }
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
  var unique = (x) => [...new Set(x)], joinText = (x) => [...x].join("");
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var checked_sub = (a, b) => a < b ? void 0 : a - b;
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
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

  // kit/text.js
  var person_id = discord_person_id;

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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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
  function page(intro, parts) {
    let rows = [];
    {
      let value3, intro5;
      if ((value3 = filter(map(intro, trim), (intro4) => !is_empty(intro4)), value3 != null) && (intro5 = value3, !0))
        rows = append(rows, row([muted(intro5)]));
    }
    return rows = extended(rows, sections(parts)), tree(rows);
  }
  function show(intro, parts) {
    set_slot("settings.page", page(intro, parts));
  }

  // packages/quick-reply/main.js
  var SECTIONS = [
    ["Which messages", ["ignore_blocked", "ignore_bots", "reply_own"]],
    ["Stepping", ["at_end", "jump"]]
  ], INTRO = "Bind the four keys in Settings > Keybinds (Vencord uses Ctrl+Up / Ctrl+Down to reply and Ctrl+Shift+Up / Down to edit). A bound key works wherever Yapfast hears it, not only in the composer.", KEPT = 300;
  function step(ids, cursor, up, wrap) {
    try {
      let last = requireValue(checked_sub(len(ids), 1)), value1 = and_then(cursor, (id) => iter(ids).position((one) => equal(one, id)));
      if (value1 == null)
        return clone(ids[last]);
      let at = value1, to2;
      if (up) {
        let value3 = checked_sub(at, 1);
        if (value3 != null)
          to2 = value3;
        else if (value3 == null && (() => wrap)())
          to2 = last;
        else if (value3 == null)
          return;
      } else if (at < last)
        to2 = at + 1;
      else if (wrap)
        to2 = 0;
      else
        return;
      return !equal(to2, at) ? (() => clone(ids[to2]))() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }

  class QuickReply {
    host = new Host;
    room = "";
    messages = [];
    blocked = [];
    reply = void 0;
    edit = void 0;
    $remember(message) {
      if (!is_empty(message.room) && !equal(message.room, this.room))
        return;
      {
        let value4 = iter(this.messages).position((one) => equal(one.id, message.id));
        if (value4 != null) {
          let at = value4;
          this.messages[at] = message;
        } else if (value4 == null) {
          if (this.messages = append(this.messages, message), sort_by_key(this.messages, (one) => one.at), len(this.messages) > KEPT)
            remove(this.messages, 0);
        }
      }
    }
    $candidates(replying) {
      return collect(map(filter(filter(filter(filter(iter(this.messages), (m) => !m.deleted), (m) => {
        if (replying)
          return this.host.boolean("reply_own") || !m.author.own;
        else
          return m.author.own;
      }), (m) => m.author.own || !(this.host.boolean("ignore_blocked") && contains(this.blocked, person_id(m.author.id)))), (m) => m.author.own || !(this.host.boolean("ignore_bots") && m.author.bot)), (m) => clone(m.id)));
    }
    $walk(replying, up) {
      if (is_empty(this.room))
        return;
      let ids = this.$candidates(replying), cursor5;
      if (replying)
        cursor5 = clone(this.reply);
      else
        cursor5 = clone(this.edit);
      let value6 = step(ids, cursor5, up, equal(this.host.string("at_end"), "wrap"));
      if (value6 == null)
        return;
      let to = value6, call7;
      if (replying)
        call7 = "discord.start_reply";
      else
        call7 = "discord.start_edit";
      if (post(call7, { room: this.room, message: to }), this.host.boolean("jump"))
        post("messages.jump_to", { room: this.room, message: to });
      if (replying)
        this.reply = to;
      else
        this.edit = to;
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$answer(tag, answer);
    }
    $answer(tag, answer) {
      let value9 = [split_once(tag, ":"), answer];
      if (value9[0] != null && value9[0][0] === "history" && has(value9[1], "ok") && Array.isArray(value9[1].ok) && (() => {
        let room = value9[0][1], list = value9[1].ok;
        return equal(room, this.room);
      })()) {
        let room = value9[0][1], list = value9[1].ok;
        for (let item10 of items(list)) {
          let one = item10;
          {
            let value11, message;
            if ((value11 = one, !failed(value11)) && (message = value11, !0))
              this.$remember(message);
          }
        }
      } else if (value9[0] == null && has(value9[1], "ok") && Array.isArray(value9[1].ok) && (() => {
        let list = value9[1].ok;
        return equal(tag, "blocked");
      })()) {
        let list = value9[1].ok;
        this.blocked = unique(iter(list).filter_map((one) => map(as_str(one?.id), to_owned)));
      }
    }
    $activate(_ctx, _activation) {
      if (this.host.load(yapfast_plugin_default), show(INTRO, SECTIONS), this.host.boolean("ignore_blocked"))
        this.$ask("people.blocked", {}, "blocked");
      return;
    }
    $answered(ctx) {
      for (let item12 of items(this.host.absorb(ctx).replies)) {
        let tag = item12[0], answer = item12[1];
        this.$answer(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value13 = event;
        if (value13?.kind === "room_selected") {
          this.room = event.room ?? "", this.messages = clear(this.messages), this.reply = void 0, this.edit = void 0;
          let room = clone(this.room);
          if (this.$ask("messages.history", { room, limit: 100 }, `history:${room}`), this.host.boolean("ignore_blocked"))
            this.$ask("people.blocked", {}, "blocked");
        } else if (value13?.kind === "message_create") {
          let value14, message2;
          if ((value14 = message(event), value14 != null) && (message2 = value14, !0)) {
            if (message2.author.own && equal(message2.room, this.room))
              this.reply = void 0, this.edit = void 0;
            this.$remember(message2);
          }
        } else if (value13?.kind === "message_update") {
          let value15, message2;
          if ((value15 = message(event), value15 != null) && (message2 = value15, !0)) {
            if (message2.author.own && equal(this.edit, as_str(message2.id)))
              this.edit = void 0;
            this.$remember(message2);
          }
        } else if (value13?.kind === "message_delete") {
          let id = as_str(event.payload?.id) ?? "";
          retain(this.messages, (one) => !equal(one.id, id));
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value16, action;
      if ((value16 = input, value16?.kind === "keybind") && (action = value16.action, !0)) {
        let value17 = as_str(action);
        if (value17 === "reply_up")
          this.$walk(!0, !0);
        else if (value17 === "reply_down")
          this.$walk(!0, !1);
        else if (value17 === "edit_up")
          this.$walk(!1, !0);
        else if (value17 === "edit_down")
          this.$walk(!1, !1);
      }
    }
  }
  var plugin = new QuickReply;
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
