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

  // packages/open-in-app/main.js
  var exports_main = {};
  __export(exports_main, {
    OpenInApp: () => OpenInApp,
    app_link: () => app_link,
    page: () => page
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/open-in-app/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.open-in-app",
    name: "Open In App",
    version: "1.0.1",
    description: "When you click a Spotify, Steam, Epic Games, Tidal, Apple Music, VRChat, Telegram or Roblox link, the leaving dialog offers to open it in the app. Each service can be turned off. A port of Vencord's OpenInApp, with Equicord's VRCX and Telegram.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/open-in-app",
    source: "https://github.com/yapfast/plugins/tree/main/packages/open-in-app",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup"] },
    permissions: {
      capabilities: ["links.offer"],
      "link-hosts": [
        "open.spotify.com",
        "steamcommunity.com",
        "store.steampowered.com",
        "help.steampowered.com",
        "store.epicgames.com",
        "tidal.com",
        "listen.tidal.com",
        "music.apple.com",
        "geo.music.apple.com",
        "www.roblox.com",
        "roblox.com",
        "vrchat.com",
        "t.me"
      ],
      schemes: ["spotify", "steam", "com.epicgames.launcher", "tidal", "itunes", "roblox", "vrcx", "tg"]
    },
    settings: [
      { key: "spotify", type: "bool", label: "Spotify", description: "Open Spotify links in the Spotify app", default: !0 },
      { key: "steam", type: "bool", label: "Steam", description: "Open Steam links in the Steam app", default: !0 },
      { key: "epic", type: "bool", label: "Epic", description: "Open Epic Games links in the Epic Games Launcher", default: !0 },
      { key: "tidal", type: "bool", label: "Tidal", description: "Open Tidal links in the Tidal app", default: !0 },
      { key: "apple", type: "bool", label: "iTunes", description: "Open Apple Music links in the iTunes app", default: !0 },
      { key: "vrcx", type: "bool", label: "VRCX", description: "Open VRChat links in the VRCX app", default: !0 },
      { key: "telegram", type: "bool", label: "Telegram", description: "Open Telegram links in the Telegram app", default: !0 },
      { key: "roblox", type: "bool", label: "Roblox", description: "Open Roblox game links in Roblox", default: !0 }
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
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function caption(text34) {
    return cell("caption", text34);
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

  // packages/open-in-app/main.js
  function app_link(url) {
    let path = (split_once(url, ["?", "#"]) ?? [url, ""])[0], parts = (rest) => collect(map(filter(split(rest, "/"), (part) => !is_empty(part)), to_owned));
    {
      let rest = strip_prefix(path, "https://open.spotify.com/");
      if (rest != null) {
        let parts3 = parts(rest);
        if (is_some_and(first(parts3), (first) => starts_with(first, "intl-")))
          remove(parts3, 0);
        let kinds = ["track", "album", "artist", "playlist", "user", "episode", "show", "prerelease"];
        if (len(parts3) >= 2 && contains(kinds, as_str(parts3[0])) && bytes(parts3[1]).all((b) => is_ascii_alphanumeric(b)))
          return ["spotify", "Open in Spotify", `spotify:${parts3[0]}:${parts3[1]}`];
        return;
      }
    }
    for (let item4 of items([
      "https://steamcommunity.com/",
      "https://store.steampowered.com/",
      "https://help.steampowered.com/"
    ])) {
      let host = item4;
      if (starts_with(path, host) && len(path) > len(host))
        return ["steam", "Open in Steam", `steam://openurl/${url}`];
    }
    {
      let rest = strip_prefix(path, "https://store.epicgames.com/");
      if (rest != null)
        return !is_empty(rest) ? (() => ["epic", "Open in Epic Games", `com.epicgames.launcher://store/${rest}`])() : void 0;
    }
    for (let item6 of items(["https://tidal.com/", "https://listen.tidal.com/"])) {
      let host = item6;
      {
        let rest = strip_prefix(path, host);
        if (rest != null) {
          let parts8 = parts(rest);
          if (is_some_and(first(parts8), (first) => equal(first, "browse")))
            remove(parts8, 0);
          let kinds = ["track", "album", "artist", "playlist", "user", "video", "mix"];
          if (len(parts8) >= 2 && contains(kinds, as_str(parts8[0])))
            return ["tidal", "Open in Tidal", `tidal://${parts8[0]}/${parts8[1]}`];
        }
      }
    }
    for (let item9 of items(["https://music.apple.com/", "https://geo.music.apple.com/"])) {
      let host = item9;
      {
        let rest = strip_prefix(path, host);
        if (rest != null) {
          let parts11 = parts(rest);
          if (is_some_and(first(parts11), (first) => equal(len(first), 2)))
            remove(parts11, 0);
          let kinds = ["album", "artist", "playlist", "song", "curator"];
          if (len(parts11) >= 2 && contains(kinds, as_str(parts11[0])))
            return ["apple", "Open in Apple Music", `itunes://music.apple.com/us/${parts11.join("/")}`];
        }
      }
    }
    for (let item12 of items(["https://www.roblox.com/games/", "https://roblox.com/games/"])) {
      let host = item12;
      {
        let rest = strip_prefix(path, host);
        if (rest != null) {
          let id = split(rest, "/").next() ?? "";
          if (!is_empty(id) && bytes(id).all((b) => is_ascii_digit(b)))
            return ["roblox", "Play in Roblox", `roblox://placeId=${id}`];
        }
      }
    }
    {
      let rest = strip_prefix(path, "https://vrchat.com/home/");
      if (rest != null) {
        let value15 = split_once(rest, "/") ?? [rest, ""], kind = value15[0], id = value15[1];
        if (contains(["user", "avatar", "world", "group"], kind) && !is_empty(id))
          return ["vrcx", "Open in VRCX", `vrcx://${kind}/${id}`];
      }
    }
    {
      let name = strip_prefix(url, "https://t.me/");
      if (name != null) {
        if (!is_empty(name) && bytes(name).all((b) => is_ascii_alphanumeric(b) || equal(b, 95)))
          return ["telegram", "Open in Telegram", `tg://resolve?domain=${name}`];
      }
    }
    return;
  }
  function page() {
    let form = (keys) => row([settings_form(keys)]), rows = group("Music", [form(["spotify", "tidal", "apple"])]);
    rows = extended(rows, group("Games", [form(["steam", "epic", "roblox"])])), rows = extended(rows, group("Other apps", [form(["vrcx", "telegram"])])), set_slot("settings.page", tree(rows));
  }

  class OpenInApp {
    host = new Host;
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), page();
      return;
    }
    $answered(ctx) {
      this.host.absorb(ctx);
    }
    $hook(_ctx, hook) {
      let value17 = hook.subject.link;
      if (value17 == null)
        return "unchanged";
      let link = value17;
      return (() => {
        let value18 = app_link(link.url);
        if (value18 != null && (() => {
          let setting = value18[0], label = value18[1], uri = value18[2];
          return this.host.boolean(setting);
        })()) {
          let setting = value18[0], label = value18[1], uri = value18[2];
          return { changed: { link: { url: link.url, offer: { label, uri } } } };
        } else
          return "unchanged";
      })();
    }
  }
  var plugin = new OpenInApp;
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
    }
  });
})();
