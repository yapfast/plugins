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

  // packages/blur-nsfw/main.js
  var exports_main = {};
  __export(exports_main, {
    Blur: () => Blur
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/blur-nsfw/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.blur-nsfw",
    name: "Blur NSFW",
    version: "1.0.1",
    description: "Covers the pictures and videos in age-restricted channels until you click them, as a spoiler is covered. Also any channel you list, every channel, or DMs, as you choose. A port of Vencord's and BetterDiscord's BlurNSFW.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/blur-nsfw",
    source: "https://github.com/yapfast/plugins/tree/main/packages/blur-nsfw",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["decorate", "menu"] },
    menus: [{ target: "channel", label: "Blur or unblur media here", icon: "eye-off", action: "channel" }],
    permissions: { capabilities: ["messages.filter", "servers.read"] },
    settings: [
      { key: "ignored", type: "string", label: "Ignored Channels", description: "List of channel IDs to not blur attachments in, separated by a space or comma", default: "", max_length: 4000 },
      {
        key: "where",
        type: "select",
        label: "Cover pictures in",
        description: "Age-restricted + listed covers age-restricted channels and the channels listed below.",
        default: "nsfw",
        options: [{ value: "nsfw", label: "Age-restricted channels" }, { value: "listed", label: "Age-restricted + listed" }, { value: "all", label: "Every channel" }]
      },
      { key: "channels", type: "string", label: "Also these channels", description: "Channel IDs, separated by commas.", default: "", max_length: 4000 },
      { key: "dms", type: "bool", label: "In DMs too", default: !1 },
      { key: "own", type: "bool", label: "Your own pictures too", default: !1 }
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var first = (x) => x?.[0];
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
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
  function split(x, p) {
    if (typeof p === "string")
      return iter(x.split(p));
    let out = [], start = 0;
    for (let i = 0;i < x.length; i++)
      if (test(p, x[i]))
        out.push(x.slice(start, i)), start = i + 1;
    return out.push(x.slice(start)), iter(out);
  }
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
  }
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }

  // kit/text.js
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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

  // kit/index.js
  function redecorate() {
    post("ui.redecorate", {});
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
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function set_slot(slot, tree57) {
    post("ui.set_slot", { slot, tree: tree57 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/blur-nsfw/channels.js
  var SERVERS_TAG = "channels.servers", OPTIONS = 64;
  function ids(value) {
    let out = [];
    for (let item1 of items(filter(map(split(value, [",", " ", `
`]), trim), (id) => !is_empty(id)))) {
      let id = item1;
      if (!iter(out).any((known) => equal(known, id)))
        out = append(out, id);
    }
    return out;
  }
  function channel_of(room) {
    return map(room_parts(room), (arg2) => arg2[1]) ?? room;
  }
  function store(host, key, ids3) {
    host.ask("settings.set", { key, value: ids3.join(", ") }, "channels.set");
  }

  class Channel {
    id = "";
    name = "";
    icon = "";
  }

  class Channels {
    rooms = [];
    server_names = Object.create(null);
    server_icons = Object.create(null);
    candidates = [];
    choosing = Object.create(null);
    finding = Object.create(null);
    redraw = !1;
    $refresh(host) {
      {
        let value4, rooms;
        if ((value4 = host.ask("rooms.list", { limit: 400 }, "channels.rooms"), value4 != null && has(value4, "ok") && Array.isArray(value4.ok)) && (rooms = value4.ok, !0))
          this.rooms = rooms;
      }
      {
        let answer = host.ask("servers.list", {}, SERVERS_TAG);
        if (answer != null)
          this.$servers_answered(answer);
      }
      this.$build();
    }
    $servers_answered(answer) {
      let value6 = answer;
      if (!(has(value6, "ok") && Array.isArray(value6.ok)))
        return !1;
      let servers = value6.ok;
      for (let item7 of items(servers)) {
        let server = item7;
        {
          let value8, id, name;
          if ((value8 = [as_str(server?.id), as_str(server?.name)], value8[0] != null && value8[1] != null) && (id = value8[0], !0) && (name = value8[1], !0)) {
            insert(this.server_names, id, name);
            {
              let value9, icon;
              if ((value9 = filter(as_str(server?.icon), (icon) => starts_with(icon, "https://")), value9 != null) && (icon = value9, !0))
                insert(this.server_icons, id, icon);
            }
          }
        }
      }
      return this.$build(), !0;
    }
    $build() {
      try {
        this.candidates = collect(filter(iter(this.rooms), (room) => !equal(room?.dm, !0)).filter_map((room) => {
          try {
            let id = requireValue(as_str(room?.id)), server = requireValue(as_str(room?.server)), name = as_str(room?.name) ?? "", server_name = clone(get(this.server_names, server)) ?? "";
            return Object.assign(new Channel, {
              id: channel_of(id),
              name: (() => {
                if (is_empty(server_name))
                  return `#${name}`;
                else
                  return `#${name} · ${server_name}`;
              })(),
              icon: clone(get(this.server_icons, server)) ?? ""
            });
          } catch (error) {
            return propagate(error);
          }
        }));
      } catch (error) {
        return propagate(error);
      }
    }
    $named(id) {
      return clone(find(iter(this.candidates), (c) => equal(c.id, id))) ?? Object.assign(new Channel, { id, name: id, icon: "" });
    }
    $offered(list, taken) {
      let find = map(get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "", matching = collect(filter(filter(iter(this.candidates), (c) => !contains(taken, c.id)), (c) => is_empty(find) || contains(c.name.toLowerCase(), find))), more = saturating_sub(len(matching), OPTIONS);
      return [collect(iter(matching).take(OPTIONS)), more];
    }
    $rows(list, caption2, description, empty, taken) {
      let title10;
      if (is_empty(taken))
        title10 = caption2;
      else
        title10 = `${caption2} · ${len(taken)}`;
      let rows = [row([caption(title10)])];
      if (!is_empty(description))
        rows = append(rows, row([muted(description)]));
      if (is_empty(taken))
        rows = append(rows, row([muted(empty)]));
      for (let item11 of items(iter(taken).enumerate())) {
        let index = item11[0], id = item11[1], channel = this.$named(id);
        rows = append(rows, row([
          list_row(channel.icon, channel.name, "", !1, [
            ghost(`${list}.remove.${index}`, "Remove")
          ])
        ]));
      }
      let value12 = this.$offered(list, taken), free = value12[0], more = value12[1], finding = clone(get(this.finding, list)) ?? "";
      if (len(this.candidates) > 12)
        rows = append(rows, row([input(`${list}.find`, "Search for a channel", finding)]));
      if (is_empty(free))
        rows = append(rows, row([
          muted((() => {
            if (!is_empty(finding))
              return "Nothing matches the search.";
            else if (is_empty(this.candidates))
              return "Your channels load here.";
            else
              return "Nothing more to add.";
          })())
        ]));
      else {
        let options = collect(map(iter(free), (c) => [clone(c.name), clone(c.icon)])), chosen = otherwise(clone(filter(get(this.choosing, list), (chosen) => iter(free).any((c) => equal(c.name, chosen)))), () => clone(free[0].name));
        if (rows = append(rows, row([
          setting_with("Add a channel", "", [
            picker_with_icons(`${list}.pick`, "", options, chosen),
            small(secondary(`${list}.add`, "Add"))
          ])
        ])), more > 0)
          rows = append(rows, row([muted(`${more} more: search to find them.`)]));
      }
      return rows;
    }
    $input(list, id, value, taken) {
      try {
        let rest = requireValue(strip_prefix(requireValue(strip_prefix(id, list)), "."));
        {
          let value13 = rest;
          if (value13 === "pick") {
            insert(this.choosing, list, value);
            return;
          } else if (value13 === "find") {
            insert(this.finding, list, value), this.redraw = !0;
            return;
          } else if (value13 === "add") {
            let chosen = clone(get(this.choosing, list)), free = this.$offered(list, taken)[0], pick = clone(requireValue(find(iter(free), (c) => equal(c.name, chosen)) ?? first(free)).id), out = clone(taken);
            return out = append(out, pick), out;
          } else {
            let index = requireValue(ok(parse(requireValue(strip_prefix(rest, "remove.")))));
            return index < len(taken) ? (() => {
              let out = clone(taken);
              return remove(out, index), out;
            })() : void 0;
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $take_redraw() {
      return take(this.redraw, (next) => this.redraw = next);
    }
  }

  // packages/blur-nsfw/main.js
  class Blur {
    host = new Host;
    nsfw = Object.create(null);
    ignored = [];
    listed = [];
    channels = new Channels;
    $is_nsfw(room) {
      {
        let known = get(this.nsfw, room);
        if (known != null)
          return known;
      }
      let answer2;
      {
        let value3 = this.host.ask("rooms.get", { room }, "room");
        if (value3 != null && has(value3, "ok")) {
          let room4 = value3.ok;
          answer2 = as_bool(room4?.nsfw);
        } else
          answer2 = void 0;
      }
      {
        let nsfw = answer2;
        if (nsfw != null)
          insert(this.nsfw, room, nsfw);
      }
      return answer2 ?? !1;
    }
    $covers(room, own) {
      if (own && !this.host.boolean("own"))
        return !1;
      if (is_dm(room))
        return this.host.boolean("dms");
      let channel = channel_of(room);
      if (iter(this.ignored).any((id) => equal(id, channel)))
        return !1;
      {
        let value6 = as_str(this.host.string("where"));
        if (value6 === "all")
          return !0;
        else if (value6 === "listed")
          return iter(this.listed).any((id) => equal(id, channel)) || this.$is_nsfw(room);
        else
          return this.$is_nsfw(room);
      }
    }
    $read_lists() {
      this.ignored = ids(this.host.string("ignored")), this.listed = ids(this.host.string("channels"));
    }
    $toggle_channel(room) {
      let channel = channel_of(room);
      if (is_empty(channel))
        return;
      if (this.$covers(room, !1)) {
        if (contains(this.listed, channel))
          retain(this.listed, (id) => !equal(id, channel)), store(this.host, "channels", this.listed);
        if (this.$covers(room, !1))
          this.ignored = append(this.ignored, channel), store(this.host, "ignored", this.ignored);
        toast("Media here shows without a cover now");
      } else {
        if (contains(this.ignored, channel))
          retain(this.ignored, (id) => !equal(id, channel)), store(this.host, "ignored", this.ignored);
        if (!this.$covers(room, !1)) {
          if (equal(this.host.string("where"), "nsfw"))
            this.host.set("where", "listed");
          this.listed = append(this.listed, channel), store(this.host, "channels", this.listed);
        }
        toast("Media here is blurred now");
      }
      redecorate(), this.$page();
    }
    $page() {
      let rows = [row([settings_form(["where"])])];
      if (equal(this.host.string("where"), "listed"))
        rows = extended(rows, this.channels.$rows("channels", "Also these channels", "", "None yet: only age-restricted channels are covered.", this.listed));
      rows = append(rows, row([settings_form(["dms", "own"])])), rows = extended(rows, this.channels.$rows("ignored", "Ignored Channels", "Channels to not blur attachments in, whatever else says.", "None yet.", this.ignored)), set_slot("settings.page", tree(rows));
    }
    $decorate(request) {
      return this.$covers(request.room, request.own) ? (() => ({ blur_media: !0 }))() : void 0;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$read_lists(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), redraw = !1;
      for (let item7 of items(answers.replies)) {
        let tag = item7[0], answer = item7[1];
        if (equal(tag, SERVERS_TAG) && this.channels.$servers_answered(answer))
          redraw = !0;
      }
      if (answers.touched())
        this.$read_lists(), redecorate(), redraw = !0;
      if (redraw)
        this.$page();
    }
    $input(_ctx, input) {
      {
        let value8, action, target;
        if ((value8 = input, value8?.kind === "menu") && (action = value8.action, !0) && (target = value8.target, !0)) {
          if (equal(action, "channel"))
            this.$toggle_channel(target);
          return;
        }
      }
      let value9 = input;
      if (value9?.kind !== "widget")
        return;
      let { slot, id, value } = value9;
      if (!equal(slot, "settings.page"))
        return;
      if (equal(id, "#opened")) {
        this.channels.$refresh(this.host), this.$page();
        return;
      }
      for (let item10 of items([
        ["ignored", "ignored"],
        ["channels", "channels"]
      ])) {
        let list = item10[0], key = item10[1], taken11;
        if (equal(list, "ignored"))
          taken11 = clone(this.ignored);
        else
          taken11 = clone(this.listed);
        {
          let changed = this.channels.$input(list, id, value, taken11);
          if (changed != null) {
            if (store(this.host, key, changed), equal(list, "ignored"))
              this.ignored = changed;
            else
              this.listed = changed;
            redecorate(), this.$page();
            return;
          }
        }
      }
      if (this.channels.$take_redraw())
        this.$page();
    }
  }
  var plugin = new Blur;
  register({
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
    }
  });
})();
