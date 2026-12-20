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

  // packages/jump-to/main.js
  var exports_main = {};
  __export(exports_main, {
    JumpTo: () => JumpTo,
    pick: () => pick,
    pick_hit: () => pick_hit
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/jump-to/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.jump-to",
    name: "Jump To",
    version: "1.0.1",
    description: "Jump to the first message of a conversation from a button in its header, and to the first or last message of a channel, thread, DM or group chat from its menu. A message's menu also jumps to the first or last message that person wrote in the conversation. A port of Vencord's JumpToTop and Equicord's JumpTo.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/jump-to",
    source: "https://github.com/yapfast/plugins/tree/main/packages/jump-to",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "messages.search",
        "servers.read",
        "keybinds"
      ]
    },
    menus: [
      {
        target: "channel",
        label: "Jump to first message",
        action: "first",
        icon: "previous",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "channel",
        label: "Jump to last message",
        action: "last",
        icon: "next",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "thread",
        label: "Jump to first message",
        action: "first",
        icon: "previous",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "thread",
        label: "Jump to last message",
        action: "last",
        icon: "next",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "group_dm",
        label: "Jump to first message",
        action: "first",
        icon: "previous",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "group_dm",
        label: "Jump to last message",
        action: "last",
        icon: "next",
        when: {
          setting: {
            setting: "menu_channels",
            is: !0
          }
        }
      },
      {
        target: "user",
        label: "Jump to first message",
        action: "first",
        icon: "previous",
        when: {
          setting: {
            setting: "menu_dms",
            is: !0
          },
          dm: !0
        }
      },
      {
        target: "user",
        label: "Jump to last message",
        action: "last",
        icon: "next",
        when: {
          setting: {
            setting: "menu_dms",
            is: !0
          },
          dm: !0
        }
      },
      {
        target: "message",
        label: "Jump to their first message",
        action: "first-user",
        icon: "previous",
        when: {
          setting: {
            setting: "menu_messages",
            is: !0
          }
        }
      },
      {
        target: "message",
        label: "Jump to their last message",
        action: "last-user",
        icon: "next",
        when: {
          setting: {
            setting: "menu_messages",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "h_where",
        type: "heading",
        label: "Where it shows"
      },
      {
        key: "menu_channels",
        type: "bool",
        label: "In channel, thread and group chat menus",
        description: "Jump to first message and Jump to last message under a right click.",
        default: !0
      },
      {
        key: "menu_dms",
        type: "bool",
        label: "In a DM person's menu",
        description: "The same two rows in the menu of the person you are chatting with, for the DM that is open.",
        default: !0
      },
      {
        key: "menu_messages",
        type: "bool",
        label: "In a message's menu",
        description: "Jump to the first or last message that person wrote in the conversation. Uses Discord's search, so it can be slow in a big conversation and finds nothing in one Discord hasn't indexed yet.",
        default: !0
      }
    ],
    header_buttons: [
      {
        label: "Jump to first message",
        action: "first",
        icon: "previous"
      }
    ],
    keybinds: [
      {
        action: "first",
        label: "Jump to the first message"
      },
      {
        action: "last",
        label: "Jump to the last message"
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var first = (x) => x?.[0], last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]);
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
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
  }
  var call_send = call;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");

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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/jump-to/main.js
  function pick(page, which) {
    try {
      let list = requireValue(as_array(page)), message = requireValue((() => {
        let value1 = which;
        if (value1 === "First")
          return first(list);
        else if (value1 === "Last")
          return last(list);
      })());
      return map(filter(as_str(message?.id), (id) => !is_empty(id)), to_owned);
    } catch (error) {
      return propagate(error);
    }
  }
  function pick_hit(answer, which) {
    try {
      let hits = requireValue(as_array(answer?.hits)), hit = requireValue((() => {
        let value2 = which;
        if (value2 === "First")
          return last(hits);
        else if (value2 === "Last")
          return first(hits);
      })());
      return map(filter(as_str(hit?.message), (id) => !is_empty(id)), to_owned);
    } catch (error) {
      return propagate(error);
    }
  }

  class JumpTo {
    host = new Host;
    $jump(room, message) {
      post("messages.jump_to", { room, message });
    }
    $room_of(ctx, target) {
      if (starts_with(target, "discord:"))
        return target;
      return otherwise(map(ctx.room, to_owned), () => {
        let value3 = call_send("rooms.selected", {});
        if (!failed(value3) && has(value3, "ok")) {
          let view = value3.ok;
          return map(otherwise(as_str(view?.id), () => as_str(view?.room)), to_owned);
        } else
          return;
      });
    }
    $go(room, which) {
      let payload4;
      {
        let value5 = which;
        if (value5 === "First")
          payload4 = { room, after: "0", limit: 1 };
        else if (value5 === "Last")
          payload4 = { room, limit: 1 };
      }
      let tag = `${(() => {
        if (equal(which, "First"))
          return "first";
        else
          return "last";
      })()}:${room}`;
      {
        let answer = this.host.ask("messages.history", payload4, tag);
        if (answer != null)
          this.$arrived(tag, answer);
      }
    }
    $go_person(room, message, which) {
      let author7;
      {
        let value8 = call_send("messages.get", { room, message });
        if (!failed(value8) && has(value8, "ok")) {
          let view = value8.ok;
          author7 = map(as_str(view?.author?.id), (id) => person_id(id));
        } else
          author7 = void 0;
      }
      let value9 = filter(author7, (id) => !is_empty(id));
      if (value9 == null)
        return toast("Couldn't tell who wrote that message");
      let author10 = value9, tag = `person:${(() => {
        if (equal(which, "First"))
          return "first";
        else
          return "last";
      })()}:${author10}:${room}`;
      {
        let answer = this.host.ask("messages.search", { place: room, query: `from:${author10}` }, tag);
        if (answer != null)
          this.$arrived(tag, answer);
      }
    }
    $arrived(tag, answer) {
      let value12 = split_once(tag, ":") ?? [tag, ""], kind = value12[0], rest = value12[1], value13 = answer;
      if (!has(value13, "ok"))
        return toast("Couldn't reach Discord for that message");
      let value = value13.ok;
      {
        let value14 = kind;
        if (value14 === "first" || value14 === "last") {
          let which15;
          if (equal(kind, "first"))
            which15 = "First";
          else
            which15 = "Last";
          {
            let value16 = pick(value, which15);
            if (value16 != null) {
              let message = value16;
              this.$jump(rest, message);
            } else if (value16 == null)
              toast("There are no messages here");
          }
        } else if (value14 === "person") {
          let parts = splitn(rest, 3, ":"), which17;
          if (equal(parts.next(), "first"))
            which17 = "First";
          else
            which17 = "Last";
          let _author = parts.next(), room = parts.next() ?? "", total = as_u64(value?.total) ?? 0;
          if (equal(total, 0))
            return toast("No messages found from this person in this conversation");
          if (equal(which17, "First") && total > map_or(as_array(value?.hits), 0, (hits) => integer(len(hits)))) {
            let author = split(tag, ":").nth(2) ?? "", again = `personend:${author}:${room}`;
            {
              let answer19 = this.host.ask("messages.search", { place: room, query: `from:${author}`, offset: total - 1 }, again);
              if (answer19 != null)
                this.$arrived(again, answer19);
            }
            return;
          }
          {
            let value20 = pick_hit(value, which17);
            if (value20 != null) {
              let message = value20;
              this.$jump(room, message);
            } else if (value20 == null)
              toast("No messages found from this person in this conversation");
          }
        } else if (value14 === "personend") {
          let room = map(split_once(rest, ":"), (arg21) => arg21[1]) ?? "";
          {
            let value22 = pick_hit(value, "First");
            if (value22 != null) {
              let message = value22;
              this.$jump(room, message);
            } else if (value22 == null)
              toast("No messages found from this person in this conversation");
          }
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item23 of items(answers.replies)) {
        let tag = item23[0], answer = item23[1];
        this.$arrived(tag, answer);
      }
    }
    $input(ctx, input) {
      let value24 = input;
      if (value24?.kind === "menu") {
        let { action, target } = value24;
        {
          let value25 = as_str(action);
          if (value25 === "first" || value25 === "last") {
            let room = this.$room_of(ctx, target);
            if (room != null)
              this.$go(room, (() => {
                if (equal(action, "first"))
                  return "First";
                else
                  return "Last";
              })());
          } else if (value25 === "first-user" || value25 === "last-user") {
            let room = this.$room_of(ctx, "");
            if (room != null)
              this.$go_person(room, target, (() => {
                if (equal(action, "first-user"))
                  return "First";
                else
                  return "Last";
              })());
          }
        }
      } else if (value24?.kind === "keybind" && (() => {
        let action = value24.action;
        return equal(action, "first") || equal(action, "last");
      })()) {
        let action = value24.action, room = this.$room_of(ctx, "");
        if (room != null)
          this.$go(room, (() => {
            if (equal(action, "first"))
              return "First";
            else
              return "Last";
          })());
      }
    }
  }
  var plugin = new JumpTo;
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
