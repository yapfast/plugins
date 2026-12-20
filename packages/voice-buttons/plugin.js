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

  // packages/voice-buttons/main.js
  var exports_main = {};
  __export(exports_main, {
    Buttons: () => Buttons,
    Known: () => Known,
    Person: () => Person,
    dm_for: () => dm_for,
    people: () => people,
    shown_name: () => shown_name
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/voice-buttons/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.voice-buttons",
    name: "Voice Buttons",
    version: "1.0.2",
    description: "Lists the people in your voice call over your account, each with a Message button that opens your DM with them; a People button in the voice panel opens the same list. Yapfast already shows who is muted, deafened, live or on camera (on the call's tiles and in the sidebar's list of the call), so this doesn't repeat it. Yapfast doesn't let plugins mute or deafen people, so those two buttons of the original aren't here: use the person's menu. A port of Equicord's VoiceButtons.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/voice-buttons",
    source: "https://github.com/yapfast/plugins/tree/main/packages/voice-buttons",
    script: "plugin.js",
    limits: {
      memory_pages: 48
    },
    activation: {
      on: ["startup", "event:voice_state"]
    },
    permissions: {
      capabilities: ["voice.read", "servers.read", "people.read"]
    },
    settings: [
      {
        key: "show_chat_button",
        type: "bool",
        label: "Show Chat Button",
        description: "Whether you want to display the chat button",
        default: !0
      },
      {
        key: "self",
        type: "select",
        label: "Show Buttons Self",
        description: "Whether you want to display buttons for your own user. Your row never has a chat button here: Yapfast doesn't let a plugin open your DM list, so Display and Disable are the same.",
        default: "display",
        options: [
          { value: "display", label: "Display" },
          { value: "hide", label: "Hide" },
          { value: "disable", label: "Disable" }
        ]
      },
      {
        key: "names",
        type: "select",
        label: "Which Name To Show",
        description: "Choose whether to show nickname or username in tooltip.",
        default: "both",
        options: [
          { value: "both", label: "Both" },
          { value: "global", label: "Global Name" },
          { value: "username", label: "Username" }
        ]
      },
      {
        key: "list",
        type: "bool",
        label: "Show the call's people over your account",
        description: "Yapfast's sidebar already lists the call. On adds Message buttons over your account, each with a chat button, while you're in a call.",
        default: !0
      },
      {
        key: "most",
        type: "integer",
        label: "Most people shown there",
        default: 8,
        min: 1,
        max: 14,
        when: { show: { setting: "list", is: !0 } }
      },
      {
        key: "button",
        type: "select",
        label: "People button",
        description: "Opens everyone in the call in a dialog.",
        default: "panel",
        options: [
          { value: "panel", label: "In the voice panel" },
          { value: "call", label: "In the call's controls" },
          { value: "off", label: "No button" }
        ]
      },
      { key: "close", type: "bool", label: "Close the dialog once a DM opens", default: !0 }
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
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function link_button(id, text31) {
    return button_kind(id, text31, "link");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/voice-buttons/main.js
  function people(call) {
    try {
      return collect(iter(as_array(call?.people)).filter_map((person) => {
        try {
          return Object.assign(new Person, {
            id: requireValue(as_str(person?.id)),
            name: as_str(person?.name) ?? "",
            own: as_bool(person?.own) ?? !1
          });
        } catch (error) {
          return propagate(error);
        }
      }));
    } catch (error) {
      return propagate(error);
    }
  }
  function shown_name(person, known, style) {
    let name1;
    if (is_empty(person.name.trim()))
      name1 = otherwise(map(known, (known2) => clone(known2.name)), () => "Someone");
    else
      name1 = person.name.trim();
    let username = map(filter(and_then(known, (known3) => clone(known3.username)), (u) => !is_empty(u)), (u) => `@${u}`);
    {
      let value4 = [style, username];
      if (value4[0] === "username" && value4[1] != null)
        return value4[1];
      else if (value4[0] === "both" && value4[1] != null && (() => {
        let username6 = value4[1];
        return !eq_ignore_ascii_case(username6.slice(1, void 0), name1);
      })()) {
        let username6 = value4[1];
        return `${name1} / ${username6}`;
      } else
        return name1;
    }
  }
  function dm_for(rooms, names) {
    let wanted = collect(filter(map(iter(names), (n) => n.trim().toLowerCase()), (n) => !is_empty(n)));
    if (is_empty(wanted))
      return;
    return and_then(find(filter(iter(rooms), (room) => equal(room?.dm, !0)), (room) => is_some_and(as_str(room?.name), (name) => contains(wanted, name.trim().toLowerCase()))), (room) => map(as_str(room?.id), to_owned));
  }

  class Person {
    id = "";
    name = "";
    own = !1;
  }

  class Known {
    name = "";
    username = void 0;
    avatar = "";
  }

  class Buttons {
    host = new Host;
    call = [];
    room = void 0;
    friends = Object.create(null);
    dialog = !1;
    wanted = void 0;
    $style() {
      return this.host.string("names");
    }
    $visible() {
      let hide_self = equal(this.host.string("self"), "hide");
      return collect(filter(iter(this.call), (person) => !(hide_self && person.own)));
    }
    $row(person, index) {
      let known = get(this.friends, person.id), name = shown_name(person, known, this.$style()), shown = shown_name(person, known, "global"), avatar = map(known, (known7) => as_str(known7.avatar)) ?? "", actions = [];
      if (!person.own && this.host.boolean("show_chat_button")) {
        let chat = icon_button(`dm.${index}`, "message", `Open DMs with ${name}`);
        chat.variant = "secondary", actions = append(actions, small(chat));
      }
      let item = list_row(avatar, shown, "", !0, actions);
      return item.width = 20, item.small = !0, row([item]);
    }
    $draw() {
      let in_call = this.room != null, shown = this.$visible();
      if (in_call && this.host.boolean("list") && !is_empty(shown)) {
        let most = integer(clamp(this.host.integer("most"), 1, 14)), rows = collect(map(iter(shown).take(most), (person) => {
          let index = iter(this.call).position((p) => equal(p.id, person.id)) ?? 0;
          return this.$row(person, index);
        }));
        if (len(shown) > most)
          rows = append(rows, row([small(link_button("more", `${len(shown) - most} more…`))]));
        set_slot("account.panel", tree(rows));
      } else
        clear_slot("account.panel");
      let button = tree([row([icon_button("people", "users", "People in this call")])]);
      {
        let value8 = as_str(this.host.string("button"));
        if (value8 === "panel")
          set_slot("voice.panel", button), clear_slot("call.actions");
        else if (value8 === "call")
          set_slot("call.actions", button), clear_slot("voice.panel");
        else
          clear_slot("voice.panel"), clear_slot("call.actions");
      }
      if (this.dialog)
        this.$draw_dialog();
    }
    $draw_dialog() {
      let rows = [row([title("In the call")])];
      if (this.room == null)
        rows = append(rows, row([
          empty_state("users", "You're not in a call", "Join a voice channel to see who's in it.")
        ]));
      else {
        let count = len(this.call);
        rows = append(rows, row([
          muted(`${count} ${(() => {
            if (equal(count, 1))
              return "person";
            else
              return "people";
          })()}. To mute or deafen someone, right-click them in the call.`)
        ]));
      }
      for (let item9 of items(iter(this.$visible()).take(40))) {
        let person = item9, index = iter(this.call).position((p) => equal(p.id, person.id)) ?? 0;
        rows = append(rows, this.$row(person, index));
      }
      dialog(tree(rows));
    }
    $draw_page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Buttons", [form(["show_chat_button", "self", "names"])]);
      rows = extended(rows, group("Over your account", [form(["list", "most"])])), rows = extended(rows, group("People dialog", [form(["button", "close"])])), set_slot("settings.page", tree(rows));
    }
    $take_call(call) {
      if (this.room = map(as_str(call?.room), to_owned), this.call = people(call), this.room == null)
        this.call = clear(this.call);
    }
    $read_friends() {
      let answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null)
        this.$reply("friends", answer);
    }
    $message(index) {
      let value11 = clone(get(this.call, index));
      if (value11 == null)
        return;
      let person = value11;
      this.wanted = person.id;
      {
        let answer = this.host.ask("rooms.list", { limit: 200 }, "rooms");
        if (answer != null)
          this.$reply("rooms", answer);
      }
    }
    $reply(tag, answer) {
      let value13 = [tag, answer];
      if (value13[0] === "call" && has(value13[1], "ok")) {
        let call = value13[1].ok;
        this.$take_call(call), this.$draw();
      } else if (value13[0] === "friends" && has(value13[1], "ok") && Array.isArray(value13[1].ok)) {
        let friends = value13[1].ok;
        for (let item14 of items(friends)) {
          let friend = item14;
          {
            let value15, id;
            if ((value15 = as_str(friend?.id), value15 != null) && (id = value15, !0))
              insert(this.friends, id, Object.assign(Object.create(null), {
                name: as_str(friend?.name) ?? "",
                username: map(as_str(friend?.username), to_owned),
                avatar: filter(as_str(friend?.avatar), (a) => starts_with(a, "https://")) ?? ""
              }));
          }
        }
        this.$draw();
      } else if (value13[0] === "rooms" && has(value13[1], "ok") && Array.isArray(value13[1].ok)) {
        let rooms = value13[1].ok;
        {
          let value16 = take(this.wanted, (v) => this.wanted = void 0);
          if (value16 == null)
            return;
          let id = value16, value17 = clone(find(iter(this.call), (p) => equal(p.id, id)));
          if (value17 == null)
            return;
          let person = value17, names = [clone(person.name)];
          {
            let known = get(this.friends, id);
            if (known != null)
              names = append(names, clone(known.name)), names = extended(names, clone(known.username));
          }
          let shown = shown_name(person, get(this.friends, id), "global");
          {
            let value19 = dm_for(rooms, names);
            if (value19 != null) {
              if (post("discord.open_room", { room: value19 }), this.dialog && this.host.boolean("close"))
                this.dialog = !1, clear_slot("dialog");
            } else if (value19 == null)
              toast(`Couldn't open a DM with ${shown}: there isn't one yet, so right-click them and pick Message`);
          }
        }
      } else if (value13[0] === "rooms" && (has(value13[1], "denied") || has(value13[1], "error"))) {
        let reason = value13[1].error?.message ?? value13[1].denied?.reason;
        this.wanted = void 0, toast(`Couldn't read your DMs: ${reason}`);
      }
    }
    $widget(id) {
      let value20 = id;
      if (value20 === "people" || value20 === "more")
        this.dialog = !0, this.$draw_dialog();
      else {
        let value21, index;
        if ((value21 = and_then(strip_prefix(id, "dm."), (n) => ok(parse(n))), value21 != null) && (index = value21, !0))
          this.$message(index);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$read_friends();
      {
        let answer = this.host.ask("voice.state", {}, "call");
        if (answer != null)
          this.$reply("call", answer);
      }
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item23 of items(answers.replies)) {
        let tag = item23[0], answer = item23[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$draw();
    }
    $event(_ctx, event) {
      if (equal(to_string(event.kind), "voice_state")) {
        let joined = this.room == null;
        if (this.$take_call(event.payload), joined && this.room != null)
          this.$read_friends();
        this.$draw();
      }
      return;
    }
    $input(_ctx, input) {
      let value24 = input;
      if (value24?.kind === "widget" && (() => {
        let { slot, id } = value24;
        return (() => {
          let value25 = as_str(slot);
          if (value25 === "account.panel" || value25 === "voice.panel" || value25 === "call.actions" || value25 === "dialog")
            return !0;
          else
            return !1;
        })();
      })()) {
        let { slot, id } = value24;
        this.$widget(id);
      } else if (value24?.kind === "widget" && (() => {
        let { slot, id } = value24;
        return equal(slot, "settings.page") && equal(id, "#opened");
      })()) {
        let { slot, id } = value24;
        this.$draw_page();
      } else if (value24?.kind === "dismissed" && (() => {
        let slot = value24.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value24.slot;
        this.dialog = !1;
      }
    }
  }
  var plugin = new Buttons;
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
