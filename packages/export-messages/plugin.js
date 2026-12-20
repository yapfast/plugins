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

  // packages/export-messages/main.js
  var exports_main = {};
  __export(exports_main, {
    Export: () => Export,
    author: () => author,
    author_id: () => author_id,
    contacts_json: () => contacts_json,
    extension: () => extension,
    message_id: () => message_id,
    render: () => render,
    stamp: () => stamp,
    usernames: () => usernames
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }
  // packages/export-messages/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.export-messages",
    name: "Export Messages",
    version: "1.0.1",
    description: "A message's menu row that saves the message to a file you choose, and /export-messages that saves the last messages of the conversation on screen, as plain text, Markdown or JSON. A port of Equicord's ExportMessages. Similar: Copier (copies message details to the clipboard).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/export-messages",
    source: "https://github.com/yapfast/plugins/tree/main/packages/export-messages",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup",
        "menu",
        "command",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "servers.read",
        "files.save",
        "people.read"
      ]
    },
    menus: [
      {
        target: "message",
        label: "Export message",
        icon: "download",
        action: "export"
      }
    ],
    commands: [
      {
        name: "export-messages",
        description: "Save the last messages of this conversation to a file",
        options: [
          {
            name: "count",
            type: "integer",
            description: "How many (default 100, at most 500)"
          }
        ]
      }
    ],
    settings: [
      {
        key: "format",
        type: "select",
        label: "File format",
        default: "text",
        options: [
          {
            value: "text",
            label: "Plain text (.txt)"
          },
          {
            value: "markdown",
            label: "Markdown (.md)"
          },
          {
            value: "json",
            label: "JSON (.json)"
          }
        ]
      },
      {
        key: "ids",
        type: "bool",
        label: "Include message and author IDs",
        default: !1
      },
      {
        key: "attachments",
        type: "bool",
        label: "List attachments",
        default: !0
      },
      {
        key: "export_contacts",
        type: "bool",
        label: "Export Contacts",
        default: !1,
        description: "Export a list of friends to a file. Adds an Export button under these settings, as Yapfast's friends tab has no place for a plugin's button."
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x);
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var json_to_string_pretty = (x) => JSON.stringify(x, null, 2);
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
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var div_euclid = (a, b) => Math.floor(a / b), rem_euclid = (a, b) => (a % b + b) % b;
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var from_u32 = String.fromCodePoint;
  function index(i) {
    return i < 0 ? void 0 : i;
  }
  var log_warn = (x) => log(x, "warn");
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"), discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1];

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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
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

  // packages/export-messages/main.js
  function stamp(ms) {
    let secs = Math.trunc(ms / 1000), value1 = [Math.trunc(secs / 86400), secs % 86400], days = value1[0], rest = value1[1], z = integer(days) + 719468, era = div_euclid(z, 146097), doe = rem_euclid(z, 146097), yoe = Math.trunc((doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36524) - Math.trunc(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100)), mp = Math.trunc((5 * doy + 2) / 153), day = doy - Math.trunc((153 * mp + 2) / 5) + 1, month2;
    if (mp < 10)
      month2 = mp + 3;
    else
      month2 = mp - 9;
    let year = yoe + era * 400 + Number(month2 <= 2);
    return `${format(year, "04")}-${format(month2, "02")}-${format(day, "02")} ${format(Math.trunc(rest / 3600), "02")}:${format(Math.trunc(rest % 3600 / 60), "02")}:${format(rest % 60, "02")}`;
  }
  function author(message) {
    return message.author.display_name ?? message.author.name;
  }
  function message_id(id) {
    return discord_message_id(id);
  }
  function author_id(message) {
    return discord_person_id(message.author.id);
  }
  function render(messages, format, ids, attachments) {
    if (equal(format, "json")) {
      let items = collect(map(iter(messages), (m) => {
        let item = { time: stamp(m.at), author: author(m), content: m.body };
        if (ids) {
          {
            let value3, id;
            if ((value3 = message_id(m.id), value3 != null) && (id = value3, !0))
              item.id = id;
          }
          item.author_id = author_id(m);
        }
        if (attachments && !is_empty(m.attachments))
          item.attachments = collect(map(iter(m.attachments), (a) => a.name));
        if (m.edited)
          item.edited = !0;
        return item;
      }));
      return json_to_string_pretty(items) ?? "";
    }
    let out = "";
    for (let item4 of items(messages)) {
      let m = item4, who = author(m), tag5;
      {
        let value6 = [ids, message_id(m.id)];
        if (value6[0] === !1)
          tag5 = "";
        else if (value6[0] === !0 && value6[1] != null) {
          let id = value6[1];
          tag5 = ` [${author_id(m)} / ${id}]`;
        } else if (value6[0] === !0 && value6[1] == null)
          tag5 = ` [${author_id(m)}]`;
      }
      if (equal(format, "markdown"))
        out += `**${who}** · ${stamp(m.at)}${tag5}

${m.body}
`;
      else
        out += `[${stamp(m.at)}] ${who}${tag5}: ${m.body}
`;
      if (attachments)
        for (let item7 of items(m.attachments)) {
          let a = item7;
          out += (() => {
            if (equal(format, "markdown"))
              return `
- attachment: ${a.name}
`;
            else
              return `    attachment: ${a.name}
`;
          })();
        }
      if (equal(format, "markdown"))
        out += `
---

`;
    }
    return out;
  }
  function extension(format) {
    let value8 = format;
    if (value8 === "markdown")
      return "md";
    else if (value8 === "json")
      return "json";
    else
      return "txt";
  }
  function usernames(answer) {
    let value9 = answer;
    if (!(has(value9, "ok") && Array.isArray(value9.ok)))
      return [];
    let people = value9.ok;
    return collect(iter(people).filter_map((person) => map(as_str(person?.name), to_owned)));
  }
  function contacts_json(friends, blocked) {
    return json_to_string_pretty({
      friendsAdded: friends,
      blockedUsers: blocked,
      incomingFriendRequests: [],
      outgoingFriendRequests: []
    }) ?? "";
  }

  class Export {
    host = new Host;
    room = "";
    target = "";
    saving = [];
    contacts = [];
    $page() {
      let rows = [row([settings_form([])])];
      if (this.host.boolean("export_contacts"))
        rows = append(rows, row([
          setting("Contacts", "Your friends and the people you blocked, as a JSON file.", primary("contacts", "Export"))
        ]));
      set_slot("settings.page", tree(rows));
    }
    $export_contacts() {
      this.contacts = [void 0, void 0];
      for (let item10 of items([
        ["people.friends", "contacts.friends"],
        ["people.blocked", "contacts.blocked"]
      ])) {
        let method = item10[0], tag = item10[1];
        {
          let answer = this.host.ask(method, {}, tag);
          if (answer != null)
            this.$reply(tag, answer);
        }
      }
    }
    $contacts_ready() {
      let value12 = this.contacts;
      if (!(value12[0] != null && value12[1] != null))
        return;
      let friends = value12[0], blocked = value12[1];
      if (is_empty(friends) && is_empty(blocked))
        return this.contacts = [void 0, void 0], toast("Couldn't export contacts: Yapfast hasn't loaded your friends list");
      let text = contacts_json(friends, blocked);
      this.contacts = [void 0, void 0];
      {
        let answer = this.host.ask("files.save", { name: "contacts.json", text }, "contacts.saved");
        if (answer != null)
          this.$reply("contacts.saved", answer);
      }
    }
    $save(messages, name) {
      if (is_empty(messages)) {
        toast("Failed to export message");
        return;
      }
      let format = this.host.string("format"), text = render(messages, format, this.host.boolean("ids"), this.host.boolean("attachments")), file = `${name}.${extension(format)}`;
      this.saving = [clone(file), len(messages)];
      {
        let answer = this.host.ask("files.save", { name: file, text }, "saved");
        if (answer != null)
          this.$reply("saved", answer);
      }
    }
    $reply(tag, answer) {
      let value15 = [as_str(tag), answer];
      if (value15[0] === "selected")
        ;
      else if (value15[0] === "contacts.friends") {
        let answer16 = value15[1];
        this.contacts[0] = usernames(answer16), this.$contacts_ready();
      } else if (value15[0] === "contacts.blocked") {
        let answer17 = value15[1];
        this.contacts[1] = usernames(answer17), this.$contacts_ready();
      } else if (value15[0] === "contacts.saved" && has(value15[1], "ok")) {
        let value = value15[1].ok;
        if (as_bool(value?.saved) ?? !0)
          toast("Contacts exported successfully as contacts.json");
      } else if (value15[0] === "contacts.saved" && (has(value15[1], "error") || has(value15[1], "denied"))) {
        let why = value15[1].error?.message ?? value15[1].denied?.reason;
        toast(`Couldn't export contacts: ${why}`);
      } else if (value15[0] === "saved" && has(value15[1], "ok")) {
        let value = value15[1].ok;
        if (as_bool(value?.saved) ?? !0) {
          let value18 = this.saving, file = value18[0], count = value18[1], what19;
          if (equal(count, 1))
            what19 = "Message";
          else
            what19 = "Messages";
          toast(`${what19} exported successfully as ${file}`);
        }
      } else if (value15[0] === "saved" && (has(value15[1], "error") || has(value15[1], "denied")))
        toast("Failed to export message");
      else if (value15[0] === "get" && has(value15[1], "ok")) {
        let value = value15[1].ok, value20, message;
        if ((value20 = value, !failed(value20)) && (message = value20, !0)) {
          let now = now_ms(), day = stamp((() => {
            if (now > 0)
              return now;
            else
              return message.at;
          })()), name = `message-${otherwise(message_id(this.target), () => message_id(message.id)) ?? "export"}-${day.slice(0, 10)}`;
          this.$save([message], name);
        }
      } else if (value15[0] === "history" && has(value15[1], "ok")) {
        let value = value15[1].ok;
        {
          let messages = clone(get(value, "messages")) ?? value ?? [];
          sort_by_key(messages, (m) => m.at), this.$save(messages, "messages");
        }
      } else {
        let tag21 = value15[0], other = value15[1];
        log_warn(`${tag21}: ${format(other, "?")}`);
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item22 of items(answers.replies)) {
        let tag = item22[0], answer = item22[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$page();
    }
    $event(_ctx, event) {
      {
        let value23;
        if (value23 = event, value23?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      {
        let value24, slot, id;
        if ((value24 = input, value24?.kind === "widget") && (slot = value24.slot, !0) && (id = value24.id, !0) && equal(slot, "settings.page")) {
          {
            let value25 = as_str(id);
            if (value25 === "contacts")
              this.$export_contacts();
            else if (value25 === "#opened")
              this.$page();
          }
          return;
        }
      }
      let value26 = input;
      if (value26?.kind !== "menu")
        return;
      let { action, target } = value26;
      if (!equal(action, "export"))
        return;
      if (is_empty(this.room))
        return;
      this.target = clone(target);
      let room = clone(this.room);
      {
        let answer = this.host.ask("messages.get", { room, message: target }, "get");
        if (answer != null)
          this.$reply("get", answer);
      }
    }
    $command(_ctx, command) {
      let room = otherwise(clone(command.room), () => clone(this.room));
      if (is_empty(room))
        return { failed: { message: "Open a conversation first." } };
      let count = clamp(command.options.count ?? 100, 1, 500);
      {
        let answer = this.host.ask("messages.history", { room, limit: count }, "history");
        if (answer != null)
          this.$reply("history", answer);
      }
      return "none";
    }
  }
  var plugin = new Export;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
