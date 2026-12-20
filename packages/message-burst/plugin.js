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

  // packages/message-burst/main.js
  var exports_main = {};
  __export(exports_main, {
    Burst: () => Burst,
    LIMIT: () => LIMIT,
    Last: () => Last,
    Merge: () => Merge,
    SECTIONS: () => SECTIONS,
    joined: () => joined,
    needs_wiring: () => needs_wiring
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-burst/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-burst",
    name: "Message Burst",
    version: "1.0.1",
    description: "Sends a quick follow-up as an edit of your last message, when nobody has spoken in between. Heads up: it edits your messages without a click, so it asks to send on its own, and readers see the message grow. A port of Equicord's MessageBurst.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-burst",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-burst",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    on_failure: "block",
    activation: { on: ["startup", "event:message_create", "event:message_update"] },
    permissions: { capabilities: ["messages.intercept", "messages.read", "messages.send", "messages.send.background", "servers.read"] },
    settings: [
      { key: "window", type: "integer", label: "The duration of bursts, in seconds", default: 3, min: 1, max: 86400, description: "A message sent within this long of your last one is added to it." },
      { key: "separator", type: "select", label: "Join with", default: "newline", options: [{ value: "newline", label: "A new line" }, { value: "space", label: "A space" }, { value: "blank", label: "A blank line" }], description: "What goes between your last message and the one added to it." },
      { key: "replies", type: "bool", label: "Merge replies too", description: "A reply is merged into your last message, and loses its reply.", default: !1 },
      { key: "dms", type: "bool", label: "In DMs", default: !0 },
      { key: "servers", type: "bool", label: "In servers", default: !0 },
      { key: "attachments", type: "bool", label: "Merge when the last message has an attachment", description: "Also add to your last message when it carries a file.", default: !1 },
      { key: "toast", type: "bool", label: "Say when a message was merged", default: !1 }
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
  var filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
  var is_some_and = (x, fn) => x != null && fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var get_mut = get, contains_key = has;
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
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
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
  var message = (event) => event.payload?.id && event.payload?.author ? event.payload : void 0;
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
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

  // kit/text.js
  var room_parts = discord_room_parts;
  var is_dm = (room) => room_parts(room)?.[0] === "@me";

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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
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

  // packages/message-burst/main.js
  var SECTIONS = [
    ["Merging", ["window", "separator", "attachments", "replies", "toast"]],
    ["Where", ["dms", "servers"]]
  ], LIMIT = 2000;
  function joined(old, new_, separator) {
    let glue1;
    {
      let value2 = separator;
      if (value2 === "space")
        glue1 = " ";
      else if (value2 === "blank")
        glue1 = `

`;
      else
        glue1 = `
`;
    }
    let both = `${old}${glue1}${new_}`;
    return chars(both).count() <= LIMIT ? both : void 0;
  }
  function needs_wiring(body) {
    let chars2 = collect(chars(body));
    for (let item3 of items(iter(chars2).enumerate())) {
      let i = item3[0], c = item3[1], start = equal(i, 0) || !(is_alphanumeric(chars2[i - 1]) || equal(chars2[i - 1], "<"));
      if (equal(c, "@") && start) {
        let word = joinText(iter(chars2.slice(i + 1, void 0)).take_while((c4) => is_alphanumeric(c4) || equal(c4, "_")));
        if (!is_empty(word) && !equal(word, "everyone") && !equal(word, "here") && !equal(word, "silent"))
          return !0;
      }
      if (equal(c, ":") && start) {
        let word = joinText(iter(chars2.slice(i + 1, void 0)).take_while((c5) => is_alphanumeric(c5) || equal(c5, "_")));
        if (len(word) >= 2 && equal(get(chars2, i + 1 + chars(word).count()), ":"))
          return !0;
      }
    }
    return !1;
  }

  class Last {
    id = "";
    own = !1;
    body = "";
    at = 0;
    files = !1;
  }

  class Merge {
    room = "";
    text = "";
  }

  class Burst {
    host = new Host;
    last = Object.create(null);
    merges = Object.create(null);
    next = 0;
    $warm() {
      this.host.integer("window"), this.host.string("separator"), this.host.boolean("replies"), this.host.boolean("dms"), this.host.boolean("servers"), this.host.boolean("toast"), this.host.boolean("attachments");
    }
    $remember(message) {
      if (message.author.own)
        this.$warm();
      if (len(this.last) > 200 && !contains_key(this.last, message.room))
        this.last = clear(this.last);
      insert(this.last, clone(message.room), Object.assign(new Last, {
        id: clone(message.id),
        own: message.author.own,
        body: clone(message.body),
        at: message.at,
        files: !is_empty(message.attachments)
      }));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), show(void 0, SECTIONS), this.host.read_all();
      return;
    }
    $answered(ctx) {
      for (let item6 of items(this.host.absorb(ctx).replies)) {
        let tag = item6[0], answer = item6[1], value7 = remove(this.merges, tag);
        if (value7 == null)
          continue;
        let merge = value7;
        {
          let value8;
          if (value8 = answer, has(value8, "ok"))
            continue;
        }
        post("messages.send", { room: merge.room, body: merge.text }), toast("Couldn't add to your last message, so it was sent on its own");
      }
    }
    $event(_ctx, event) {
      {
        let value9 = event;
        if (value9?.kind === "message_create") {
          let value10, message2;
          if ((value10 = message(event), value10 != null) && (message2 = value10, !0))
            this.$remember(message2);
        } else if (value9?.kind === "message_update") {
          let value11, message2;
          if ((value11 = message(event), value11 != null) && (message2 = value11, !0)) {
            let value12, last;
            if ((value12 = filter(get_mut(this.last, message2.room), (last) => equal(last.id, message2.id)), value12 != null) && (last = value12, !0))
              last.body = clone(message2.body);
          }
        }
      }
      return;
    }
    $hook(_ctx, hook) {
      let value14 = filter(hook.subject.draft, (arg13) => equal(hook.hook, "message_pre_send"));
      if (value14 == null)
        return "unchanged";
      let draft = value14;
      if (!is_empty(draft.attachments) || is_empty(draft.body.trim()) || !is_some_and(get(this.last, draft.room), (last) => last.own))
        return "unchanged";
      let dm = is_dm(draft.room);
      if (dm && !this.host.boolean("dms") || !dm && !this.host.boolean("servers") || !is_empty(draft.attachments) || is_empty(draft.body.trim()) || draft.reply_to != null && !this.host.boolean("replies"))
        return "unchanged";
      if (needs_wiring(draft.body))
        return "unchanged";
      let value15 = clone(filter(get(this.last, draft.room), (last) => last.own));
      if (value15 == null)
        return "unchanged";
      let last = value15;
      if (last.files && !this.host.boolean("attachments"))
        return "unchanged";
      let window = integer(Math.max(this.host.integer("window"), 1)) * 1000;
      if (saturating_sub(now_ms(), last.at) > window)
        return "unchanged";
      let value16 = joined(last.body, draft.body, this.host.string("separator"));
      if (value16 == null)
        return "unchanged";
      let body = value16;
      this.next += 1;
      let tag = `merge:${this.next}`;
      {
        let value17 = this.host.ask("messages.edit", { room: draft.room, message: last.id, body }, tag);
        if (value17 != null && (has(value17, "error") || has(value17, "denied")))
          return "unchanged";
        else if (value17 != null)
          ;
        else if (value17 == null)
          insert(this.merges, tag, Object.assign(new Merge, { room: clone(draft.room), text: clone(draft.body) }));
      }
      {
        let kept = get_mut(this.last, draft.room);
        if (kept != null)
          kept.body = body, kept.at = now_ms();
      }
      if (this.host.boolean("toast"))
        toast("Added to your last message");
      return { block: { reason: "Added to your last message" } };
    }
  }
  var plugin = new Burst;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    hook(hook) {
      return plugin.$hook({}, hook);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
