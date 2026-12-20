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

  // packages/show-connections/main.js
  var exports_main = {};
  __export(exports_main, {
    Conn: () => Conn,
    KNOWN: () => KNOWN,
    KeptOrgs: () => KeptOrgs,
    Loaded: () => Loaded,
    MAX_KEPT_ORGS: () => MAX_KEPT_ORGS,
    NAMED: () => NAMED,
    SECTIONS: () => SECTIONS,
    ShowConnections: () => ShowConnections,
    Target: () => Target,
    allowed: () => allowed,
    arrange: () => arrange,
    button_tree: () => button_tree,
    keep_orgs: () => keep_orgs,
    logo: () => logo,
    names_of: () => names_of,
    open_target: () => open_target,
    service_key: () => service_key,
    service_name: () => service_name,
    spacers: () => spacers,
    surface_on: () => surface_on,
    tooltip: () => tooltip,
    valid_login: () => valid_login,
    variant: () => variant
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-connections/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-connections",
    name: "Show Connections",
    version: "1.0.1",
    description: "Shows the accounts someone has linked to their Discord (Steam, Spotify, GitHub and the rest) as their service's logo on their profile card and beside a DM, which Yapfast doesn't draw as logos (its own Connections list is a chain icon, on the full profile and, if you turn it on, on cards). Each logo names the account on hover and opens it, or copies its name. Choose which services show, the size and the layout, and see a GitHub account's organisations. Cards and the DM panel read the accounts with the profile Yapfast already fetched. A port of Vencord's ShowConnections, with Equicord's GitHub organisations and BetterDiscord's per-service choices.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-connections",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-connections",
    script: "plugin.js",
    assets: {
      "battlenet-dark": "assets/services/battlenet-dark.png",
      "battlenet-light": "assets/services/battlenet-light.png",
      "bluesky-dark": "assets/services/bluesky-dark.png",
      "bluesky-light": "assets/services/bluesky-light.png",
      "bungie-dark": "assets/services/bungie-dark.png",
      "bungie-light": "assets/services/bungie-light.png",
      "crunchyroll-dark": "assets/services/crunchyroll-dark.png",
      "crunchyroll-light": "assets/services/crunchyroll-light.png",
      "ebay-dark": "assets/services/ebay-dark.png",
      "ebay-light": "assets/services/ebay-light.png",
      "epicgames-dark": "assets/services/epicgames-dark.png",
      "epicgames-light": "assets/services/epicgames-light.png",
      "facebook-dark": "assets/services/facebook-dark.png",
      "facebook-light": "assets/services/facebook-light.png",
      "github-dark": "assets/services/github-dark.png",
      "github-light": "assets/services/github-light.png",
      "instagram-dark": "assets/services/instagram-dark.png",
      "instagram-light": "assets/services/instagram-light.png",
      "leagueoflegends-dark": "assets/services/leagueoflegends-dark.png",
      "leagueoflegends-light": "assets/services/leagueoflegends-light.png",
      "paypal-dark": "assets/services/paypal-dark.png",
      "paypal-light": "assets/services/paypal-light.png",
      "playstation-dark": "assets/services/playstation-dark.png",
      "playstation-light": "assets/services/playstation-light.png",
      "reddit-dark": "assets/services/reddit-dark.png",
      "reddit-light": "assets/services/reddit-light.png",
      "riotgames-dark": "assets/services/riotgames-dark.png",
      "riotgames-light": "assets/services/riotgames-light.png",
      "roblox-dark": "assets/services/roblox-dark.png",
      "roblox-light": "assets/services/roblox-light.png",
      "spotify-dark": "assets/services/spotify-dark.png",
      "spotify-light": "assets/services/spotify-light.png",
      "steam-dark": "assets/services/steam-dark.png",
      "steam-light": "assets/services/steam-light.png",
      "tiktok-dark": "assets/services/tiktok-dark.png",
      "tiktok-light": "assets/services/tiktok-light.png",
      "twitch-dark": "assets/services/twitch-dark.png",
      "twitch-light": "assets/services/twitch-light.png",
      "twitter-dark": "assets/services/twitter-dark.png",
      "twitter-light": "assets/services/twitter-light.png",
      "xbox-dark": "assets/services/xbox-dark.png",
      "xbox-light": "assets/services/xbox-light.png",
      "youtube-dark": "assets/services/youtube-dark.png",
      "youtube-light": "assets/services/youtube-light.png"
    },
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup",
        "event:profile_open"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "network",
        "storage",
        "open.app",
        "clipboard.write"
      ],
      network: [
        "api.github.com"
      ]
    },
    settings: [
      {
        key: "section",
        type: "bool",
        label: "Connections on profiles",
        description: "Their linked accounts as service logos, on profile cards and beside a DM, for that person. Yapfast already lists accounts on the full profile (name, tick, link), so nothing is drawn there. The logos follow the light or dark theme.",
        default: !0
      },
      {
        key: "show_popout",
        type: "bool",
        label: "On profile cards",
        default: !0,
        when: {
          show: {
            setting: "section",
            is: !0
          }
        },
        description: "Yapfast can list accounts on a card itself (Appearance > Show connections on profile cards, off by default, a chain icon for every service). Leave that off, or a card shows both lists."
      },
      {
        key: "show_sidebar",
        type: "bool",
        label: "Beside a DM",
        description: "The profile panel next to a direct message.",
        default: !0,
        when: {
          show: {
            setting: "section",
            is: !0
          }
        }
      },
      {
        key: "load",
        type: "select",
        label: "Read their accounts",
        description: "Cards and the DM panel read with the profile Yapfast already fetched, so this costs no extra request; Only on the button waits for a press. Answers are kept for the time below.",
        default: "always",
        options: [
          {
            value: "always",
            label: "On any profile"
          },
          {
            value: "button",
            label: "Only on the button"
          }
        ],
        when: {
          show: {
            setting: "section",
            is: !0
          }
        }
      },
      {
        key: "cache_minutes",
        type: "integer",
        label: "Keep a profile's accounts for (minutes)",
        description: "A kept answer costs no request.",
        default: 10,
        min: 0,
        max: 1440
      },
      {
        key: "layout",
        type: "select",
        label: "Layout",
        description: "Logos in a row, as the original draws them, or one row for each account with its name and service.",
        default: "icons",
        options: [
          {
            value: "icons",
            label: "Logos in a row"
          },
          {
            value: "list",
            label: "A list"
          }
        ]
      },
      {
        key: "icon_size",
        type: "integer",
        label: "Logo size (pixels)",
        default: 32,
        min: 8,
        max: 128,
        when: {
          show: {
            setting: "layout",
            is: "icons"
          }
        }
      },
      {
        key: "icon_spacing",
        type: "select",
        label: "Space between logos",
        default: "compact",
        options: [
          {
            value: "compact",
            label: "Compact"
          },
          {
            value: "cozy",
            label: "Cozy"
          },
          {
            value: "roomy",
            label: "Roomy"
          }
        ],
        when: {
          show: {
            setting: "layout",
            is: "icons"
          }
        }
      },
      {
        key: "max_shown",
        type: "integer",
        label: "Most accounts shown",
        description: "0 shows them all; the rest are named on a +N mark.",
        default: 0,
        min: 0,
        max: 50
      },
      {
        key: "order",
        type: "select",
        label: "Order",
        default: "profile",
        options: [
          {
            value: "profile",
            label: "As their profile lists them"
          },
          {
            value: "service",
            label: "By service"
          },
          {
            value: "name",
            label: "By account name"
          }
        ]
      },
      {
        key: "tooltip_service",
        type: "bool",
        label: "Name the service on hover",
        description: "Steam: ada instead of ada.",
        default: !0
      },
      {
        key: "show_verified",
        type: "bool",
        label: "Mark verified accounts",
        description: 'A ring round the logo, or a check in the list, and "verified" on hover.',
        default: !0
      },
      {
        key: "click",
        type: "select",
        label: "Pressing a logo",
        description: "An account with no web address is always copied.",
        default: "open",
        options: [
          {
            value: "open",
            label: "Opens the account"
          },
          {
            value: "copy",
            label: "Copies its name"
          }
        ]
      },
      {
        key: "show_github_orgs",
        type: "bool",
        label: "A GitHub account's organisations",
        description: "Each organisation as a GitHub logo that opens it. One request to GitHub (60 an hour, unsigned) per GitHub account, kept for the time above.",
        default: !0
      },
      {
        key: "service_mode",
        type: "select",
        label: "Services",
        description: "Show every service, only the ones listed below, or all but them.",
        default: "all",
        options: [
          {
            value: "all",
            label: "All of them"
          },
          {
            value: "only",
            label: "Only the listed"
          },
          {
            value: "hide",
            label: "All but the listed"
          }
        ]
      },
      {
        key: "services",
        type: "list",
        label: "Listed services",
        max_rows: 32,
        fields: [
          {
            key: "service",
            type: "select",
            label: "Service",
            default: "steam",
            options: [
              {
                value: "amazon-music",
                label: "Amazon Music"
              },
              {
                value: "other",
                label: "Any other service"
              },
              {
                value: "battlenet",
                label: "Battle.net"
              },
              {
                value: "bluesky",
                label: "Bluesky"
              },
              {
                value: "bungie",
                label: "Bungie.net"
              },
              {
                value: "crunchyroll",
                label: "Crunchyroll"
              },
              {
                value: "ebay",
                label: "eBay"
              },
              {
                value: "epicgames",
                label: "Epic Games"
              },
              {
                value: "facebook",
                label: "Facebook"
              },
              {
                value: "github",
                label: "GitHub"
              },
              {
                value: "instagram",
                label: "Instagram"
              },
              {
                value: "leagueoflegends",
                label: "League of Legends"
              },
              {
                value: "mastodon",
                label: "Mastodon"
              },
              {
                value: "paypal",
                label: "PayPal"
              },
              {
                value: "playstation",
                label: "PlayStation Network"
              },
              {
                value: "reddit",
                label: "Reddit"
              },
              {
                value: "riotgames",
                label: "Riot Games"
              },
              {
                value: "roblox",
                label: "Roblox"
              },
              {
                value: "skype",
                label: "Skype"
              },
              {
                value: "spotify",
                label: "Spotify"
              },
              {
                value: "steam",
                label: "Steam"
              },
              {
                value: "tiktok",
                label: "TikTok"
              },
              {
                value: "twitch",
                label: "Twitch"
              },
              {
                value: "domain",
                label: "Website"
              },
              {
                value: "twitter",
                label: "X (Twitter)"
              },
              {
                value: "xbox",
                label: "Xbox"
              },
              {
                value: "youtube",
                label: "YouTube"
              }
            ]
          }
        ],
        when: {
          show: {
            setting: "service_mode",
            not: "all"
          }
        }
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
  var get_mut = get;
  var keys = (x) => iter(Object.keys(x));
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_from_slice = (x) => json(from_utf8(x));
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x), trim = (x) => x?.trim() ?? "";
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
  var is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1));
  var strip_suffix = (x, p) => ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : void 0;
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p));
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
  function decodeUtf8(a, lossy) {
    if (!a)
      return;
    let s = "";
    for (let i = 0;i < a.length; ) {
      let first = a[i++];
      if (first <= 127) {
        s += String.fromCharCode(first);
        continue;
      }
      let count = first < 194 || first > 244 ? 0 : first < 224 ? 1 : first < 240 ? 2 : 3, code = first & 127 >> count + 1, j = 0;
      while (j < count && i < a.length) {
        let b = a[i];
        if (b < 128 || b > 191)
          break;
        if (!j && (first === 224 && b < 160 || first === 237 && b > 159 || first === 240 && b < 144 || first === 244 && b > 143))
          break;
        i++, j++, code = code * 64 + (b & 63);
      }
      if (!count || j !== count) {
        if (!lossy)
          return error("invalid UTF-8");
        code = 65533;
      }
      s += String.fromCodePoint(code);
    }
    return s;
  }
  var from_utf8 = (a) => decodeUtf8(a, !1);
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function base64_encode(data) {
    let bytes = typeof data === "string" ? bytesArray(data) : data, s = "";
    for (let i = 0;i < bytes.length; i += 3) {
      let n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      s += alphabet[n >>> 18] + alphabet[n >>> 12 & 63] + (i + 1 < bytes.length ? alphabet[n >>> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[n & 63] : "=");
    }
    return s;
  }
  function base64_decode(s) {
    if (typeof s !== "string" || s.length % 4 === 1)
      return;
    let last = s.length;
    while (last && s[last - 1] === "=")
      last--;
    if (s.length - last > 2 || last % 4 === 1)
      return;
    let bits = 0, n = 0, i = 0, out = new Uint8Array(Math.floor(last * 3 / 4));
    for (let j = 0;j < last; j++) {
      let v = alphabet.indexOf(s[j]);
      if (v < 0)
        return;
      if (n = n << 6 | v, bits += 6, bits >= 8)
        bits -= 8, out[i++] = n >> bits & 255;
    }
    return out;
  }
  var call_send = call, call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
  class HttpRequest {
    constructor(method, url) {
      this.method = method, this.url = url, this.headers = [];
    }
    $with_header(name, value) {
      return this.headers.push([name, value]), this;
    }
    $with_body(value) {
      return this.body_base64 = base64_encode(value), this;
    }
    $with_upload(upload, form) {
      return this.body_upload = { upload, replacement: !1, form }, this;
    }
    $with_tag(tag) {
      return this.tag = tag, this;
    }
  }
  var http_HttpRequest_get = (url) => new HttpRequest("GET", url);
  var clipboard_write = (text) => call("clipboard.write", { text });
  function http_body(response) {
    if (response.body_base64 != null)
      return base64_decode(response.body_base64) ?? error("invalid base64");
    let out = [], body = response.body_id;
    if (body == null)
      return out;
    try {
      while (out.length <= response.bytes) {
        let r = call("http.read", { body, offset: out.length });
        if (!has(r, "ok"))
          return call_value("", r);
        let bytes = base64_decode(r.ok.data_base64);
        if (!bytes)
          return error("invalid base64");
        if (extend(out, bytes), !bytes.length || r.ok.eof)
          return out;
      }
      return error("invalid response size");
    } finally {
      post("http.release", { body });
    }
  }
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var split_at = (x, n) => [x.slice(0, n), x.slice(n)];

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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function now_ms() {
    let r = call("app.now");
    return r !== "unsupported" && "ok" in r ? r.ok : 0;
  }

  // kit/index.js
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

  // kit/text.js
  function url_encode(text) {
    let out = "";
    for (let item1 of items(bytes(text))) {
      let byte = item1;
      {
        let value2 = byte;
        if (value2 >= 65 && value2 <= 90 || value2 >= 97 && value2 <= 122 || value2 >= 48 && value2 <= 57 || value2 === 45 || value2 === 95 || value2 === 46 || value2 === 126)
          out = append(out, String.fromCodePoint(byte));
        else
          out += `%${format(byte, "02X")}`;
      }
    }
    return out;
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function spacer() {
    return { kind: "spacer" };
  }
  function tip(cell21, tooltip) {
    return cell21.tooltip = clip(tooltip, 256), cell21;
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function small(cell32) {
    return cell32.small = !0, cell32;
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
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function icon_badge(icon, tooltip, tone) {
    let cell46 = with_icon({ kind: "badge", text: "", tone: cell_tone(tone) }, icon);
    if (is_empty(tooltip.trim()))
      return cell46;
    else
      return tip(cell46, tooltip);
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

  // packages/show-connections/main.js
  var SECTIONS = [
    ["Where", ["section", "show_popout", "show_sidebar", "load", "cache_minutes"]],
    ["Look", ["layout", "icon_size", "icon_spacing", "max_shown", "order"]],
    ["Each account", ["tooltip_service", "show_verified", "click", "show_github_orgs"]],
    ["Services", ["service_mode", "services"]]
  ], KNOWN = [
    ["battlenet", "Battle.net"],
    ["bluesky", "Bluesky"],
    ["bungie", "Bungie.net"],
    ["crunchyroll", "Crunchyroll"],
    ["ebay", "eBay"],
    ["epicgames", "Epic Games"],
    ["facebook", "Facebook"],
    ["github", "GitHub"],
    ["instagram", "Instagram"],
    ["leagueoflegends", "League of Legends"],
    ["paypal", "PayPal"],
    ["playstation", "PlayStation Network"],
    ["reddit", "Reddit"],
    ["riotgames", "Riot Games"],
    ["roblox", "Roblox"],
    ["spotify", "Spotify"],
    ["steam", "Steam"],
    ["tiktok", "TikTok"],
    ["twitch", "Twitch"],
    ["twitter", "X (Twitter)"],
    ["xbox", "Xbox"],
    ["youtube", "YouTube"]
  ], NAMED = [
    ["amazon-music", "Amazon Music"],
    ["domain", "Website"],
    ["mastodon", "Mastodon"],
    ["skype", "Skype"]
  ];
  function service_key(kind) {
    let kind1 = kind.trim().toLowerCase(), kind2 = otherwise(strip_suffix(kind1, "_legacy"), () => strip_suffix(kind1, "-stg")) ?? kind1;
    if (iter(KNOWN).chain(NAMED).any((arg3) => {
      let key = arg3[0];
      return equal(key, kind2);
    }))
      return kind2;
    else
      return "other";
  }
  function service_name(kind) {
    let key = service_key(kind);
    {
      let value4, name;
      if ((value4 = find(iter(KNOWN).chain(NAMED), (arg5) => {
        let known = arg5[0];
        return equal(known, key);
      }), value4 != null) && (name = value4[1], !0))
        return name;
    }
    let chars2 = chars(kind.trim());
    {
      let value6 = chars2.next();
      if (value6 != null)
        return joinText(chars(value6.toUpperCase()).chain(chars2));
      else if (value6 == null)
        return "Account";
    }
  }
  function variant(theme) {
    if (eq_ignore_ascii_case(theme, "light"))
      return "light";
    else
      return "dark";
  }
  function logo(kind, theme) {
    let key = service_key(kind);
    return iter(KNOWN).any((arg7) => {
      let known = arg7[0];
      return equal(known, key);
    }) ? (() => `asset:assets/services/${key}-${variant(theme)}.png`)() : void 0;
  }
  function open_target(kind, name, url) {
    let value8 = url;
    if (value8 != null)
      return value8;
    else if (value8 == null && (() => equal(service_key(kind), "xbox"))())
      return `https://www.xbox.com/en-US/play/user/${url_encode(name)}`;
    else if (value8 == null)
      return;
  }
  var MAX_KEPT_ORGS = 64;
  function keep_orgs(kept, login, entry) {
    insert(kept, login.toLowerCase(), entry);
    while (len(kept) > MAX_KEPT_ORGS) {
      let value14 = map(iter(kept).min_by_key((arg12) => arg12[1].at), (arg10) => {
        let login11 = arg10[0];
        return clone(login11);
      });
      if (value14 == null)
        break;
      remove(kept, value14);
    }
  }
  function allowed(mode, listed, kind) {
    let key = service_key(kind);
    {
      let value15 = mode;
      if (value15 === "only")
        return contains(listed, key);
      else if (value15 === "hide")
        return !contains(listed, key);
      else
        return !0;
    }
  }
  function arrange(conns, order) {
    {
      let value16 = order;
      if (value16 === "service")
        sort_by_key(conns, (conn) => service_name(conn.kind).toLowerCase());
      else if (value16 === "name")
        sort_by_key(conns, (conn) => conn.name.toLowerCase());
    }
    return conns;
  }
  function valid_login(login) {
    return !is_empty(login) && len(login) <= 39 && bytes(login).all((byte) => is_ascii_alphanumeric(byte) || equal(byte, 45));
  }
  function tooltip(conn, service, verified, copies) {
    let words17;
    if (service)
      words17 = `${service_name(conn.kind)}: ${conn.name}`;
    else
      words17 = clone(conn.name);
    if (verified && conn.verified)
      words17 += " (verified)";
    return words17 += (() => {
      if (copies)
        return " · Click to copy";
      else
        return " · Click to open";
    })(), words17;
  }
  function surface_on(large, beside_dm, popout, sidebar) {
    if (large)
      return !1;
    else if (beside_dm)
      return sidebar;
    else
      return popout;
  }
  function spacers(spacing) {
    let value18 = spacing;
    if (value18 === "compact")
      return 0;
    else if (value18 === "roomy")
      return 2;
    else
      return 1;
  }
  function names_of(rest) {
    return collect(map(iter(rest), (conn) => `${service_name(conn.kind)}: ${conn.name}`)).join(", ");
  }
  function button_tree() {
    return tree([
      row([heading("Connections")]),
      row([small(secondary("show", "Show connections"))])
    ]);
  }

  class Conn {
    kind = "";
    name = "";
    verified = !1;
    url = void 0;
  }

  class KeptOrgs {
    at = 0;
    orgs = [];
  }

  class Loaded {
    at = 0;
    conns = [];
    orgs = [];
    beside_dm = !1;
    server = void 0;
    manual = !1;
    problem = void 0;
  }

  class Target {
    url = void 0;
    name = "";
  }

  class ShowConnections {
    host = new Host;
    started = !1;
    theme = "";
    loaded = Object.create(null);
    targets = Object.create(null);
    $start() {
      if (this.started)
        return;
      this.started = !0, this.host.load(yapfast_plugin_default), clear_slot("profile.section"), show(void 0, SECTIONS), this.$read_theme();
    }
    $read_theme() {
      let value19, value;
      if ((value19 = this.host.ask("app.theme_mode", {}, "theme:now"), value19 != null && has(value19, "ok")) && (value = value19.ok, !0))
        this.$set_theme(value);
    }
    $set_theme(value) {
      let value20, mode;
      if ((value20 = otherwise(as_str(value?.theme_mode), () => as_str(value)), value20 != null) && (mode = value20, !0))
        this.theme = variant(mode);
    }
    $listed() {
      return collect(filter(map(iter(this.host.rows("services")), (row) => field(row, "service")), (key) => !is_empty(key)));
    }
    $profile_opened(person, server, large, beside_dm) {
      if (this.$read_theme(), !(this.host.boolean("section") && surface_on(large, beside_dm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar")))) {
        clear_slot_for("profile.section", person), remove(this.loaded, person);
        return;
      }
      let entry = Object.assign(new Loaded, { beside_dm, server });
      if (!equal(this.host.string("load"), "button"))
        this.$read(person, entry);
      else
        insert(this.loaded, person, entry), set_slot_for("profile.section", person, button_tree());
    }
    $read(person, entry) {
      let minutes = integer(Math.max(this.host.integer("cache_minutes"), 0)), now = now_ms();
      {
        let value21, kept;
        if ((value21 = filter(get(this.loaded, person), (kept) => kept.problem == null && !equal(kept.at, 0) && saturating_sub(now, kept.at) < minutes * 60000), value21 != null) && (kept = value21, !0)) {
          entry.at = kept.at, entry.conns = clone(kept.conns), entry.orgs = clone(kept.orgs), insert(this.loaded, person, entry), this.$finish(person);
          return;
        }
      }
      if (len(this.loaded) > 64)
        this.loaded = clear(this.loaded);
      let payload = { person };
      {
        let value22, server;
        if ((value22 = entry.server, value22 != null) && (server = value22, !0))
          payload.server = server;
      }
      insert(this.loaded, person, entry);
      let tag = `profile:${person}`;
      {
        let answer = this.host.ask("people.profile", payload, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      try {
        let value24 = split_once(tag, ":");
        if (value24 == null)
          return;
        let kind = value24[0], rest = value24[1];
        {
          let value25 = kind;
          if (value25 === "theme") {
            let value26, value;
            if ((value26 = answer, has(value26, "ok")) && (value = value26.ok, !0))
              this.$set_theme(value);
          } else if (value25 === "profile") {
            let person = rest, value27 = get_mut(this.loaded, person);
            if (value27 == null)
              return;
            let entry = value27;
            {
              let value28 = answer;
              if (has(value28, "ok")) {
                let profile = value28.ok;
                entry.conns = collect(iter(as_array(profile?.connections)).filter_map((c) => {
                  try {
                    let name = requireValue(as_str(c?.name)).trim();
                    return !is_empty(name) ? (() => Object.assign(new Conn, {
                      kind: as_str(c?.kind) ?? "",
                      name,
                      verified: as_bool(c?.verified) ?? !1,
                      url: map(filter(as_str(c?.url), (url) => starts_with(url, "http")), to_owned)
                    }))() : void 0;
                  } catch (error) {
                    return propagate(error);
                  }
                })), entry.at = now_ms();
              } else if (value28 === "unsupported")
                entry.problem = "This Yapfast can't read profiles yet.";
              else if (has(value28, "error")) {
                let message = value28.error?.message ?? value28.denied?.reason;
                entry.problem = `Their profile couldn't be read: ${message}`;
              } else if (has(value28, "denied")) {
                let reason = value28.error?.message ?? value28.denied?.reason;
                entry.problem = reason;
              } else
                entry.problem = "Yapfast gave an answer this plugin didn't expect.";
            }
            this.$finish(person);
          } else if (value25 === "orgs") {
            let value29 = split_once(rest, "|");
            if (value29 == null)
              return;
            let person = value29[0], login = value29[1], orgs = this.$orgs_of(answer);
            {
              let orgs31 = orgs;
              if (orgs31 != null) {
                let kept = this.host.get("orgs") ?? Object.create(null);
                keep_orgs(kept, login, Object.assign(new KeptOrgs, { at: now_ms(), orgs: clone(orgs31) })), this.host.put("orgs", kept);
                {
                  let entry = get_mut(this.loaded, person);
                  if (entry != null)
                    entry.orgs = orgs31;
                }
                this.$draw(person);
              }
            }
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $orgs_of(answer) {
      try {
        let value33 = answer;
        if (!has(value33, "ok"))
          return;
        let value = value33.ok, response = requireValue(ok(value));
        if (!equal(response.status, 200))
          return;
        let body = requireValue(ok(http_body(response))), list = requireValue(ok(json_from_slice(body)));
        return collect(map(filter(iter(list).filter_map((org) => as_str(org?.login)), (login) => valid_login(login)), to_owned));
      } catch (error) {
        return propagate(error);
      }
    }
    $finish(person) {
      if (this.$draw(person), !this.host.boolean("show_github_orgs"))
        return;
      let value34 = get(this.loaded, person);
      if (value34 == null)
        return;
      let entry = value34;
      if (!is_empty(entry.orgs))
        return;
      let listed = this.$listed(), mode = this.host.string("service_mode"), value35 = filter(map(find(iter(entry.conns), (conn) => equal(service_key(conn.kind), "github") && allowed(mode, listed, conn.kind)), (conn) => clone(conn.name)), (login) => valid_login(login));
      if (value35 == null)
        return;
      let login = value35, minutes = integer(Math.max(this.host.integer("cache_minutes"), 0)), now = now_ms(), kept = and_then(this.host.get("orgs"), (arg36) => remove(arg36, login.toLowerCase()));
      {
        let value37, kept39;
        if ((value37 = filter(kept, (kept38) => saturating_sub(now, kept38.at) < minutes * 60000), value37 != null) && (kept39 = value37, !0)) {
          {
            let entry41 = get_mut(this.loaded, person);
            if (entry41 != null)
              entry41.orgs = kept39.orgs;
          }
          this.$draw(person);
          return;
        }
      }
      let request = http_HttpRequest_get(`https://api.github.com/users/${login}/orgs`).$with_header("Accept", "application/vnd.github+json"), tag = `orgs:${person}|${login}`;
      {
        let answer = this.host.ask("http.fetch", request, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $draw(person) {
      let value43 = get(this.loaded, person);
      if (value43 == null)
        return;
      let entry = value43;
      {
        let value44, problem;
        if ((value44 = entry.problem, value44 != null) && (problem = value44, !0)) {
          if (entry.manual)
            set_slot_for("profile.section", person, tree([row([heading("Connections")]), row([muted(problem)])]));
          else
            clear_slot_for("profile.section", person);
          return;
        }
      }
      let listed = this.$listed(), mode = this.host.string("service_mode"), shown = arrange(collect(clone(filter(iter(entry.conns), (conn) => allowed(mode, listed, conn.kind)))), this.host.string("order"));
      if (is_empty(shown)) {
        if (entry.manual) {
          let words45;
          if (is_empty(entry.conns))
            words45 = "No linked accounts.";
          else
            words45 = "None of their linked accounts are shown by your service choice.";
          set_slot_for("profile.section", person, tree([row([heading("Connections")]), row([muted(words45)])]));
        } else
          clear_slot_for("profile.section", person);
        return;
      }
      let orgs46;
      if (this.host.boolean("show_github_orgs"))
        orgs46 = entry.orgs;
      else
        orgs46 = [];
      let value47 = this.$tree(shown, orgs46), tree2 = value47[0], targets = value47[1];
      insert(this.targets, person, targets), set_slot_for("profile.section", person, tree2);
    }
    $tree(shown, orgs) {
      let verified = this.host.boolean("show_verified"), service = this.host.boolean("tooltip_service"), copy_all = equal(this.host.string("click"), "copy"), max = integer(Math.max(this.host.integer("max_shown"), 0)), value48 = (() => {
        if (max > 0 && len(shown) > max)
          return split_at(shown, max);
        else
          return [shown, [].slice(0, void 0)];
      })(), visible = value48[0], rest = value48[1], targets = [], rows = [row([heading("Connections")])], theme = as_str(this.theme);
      if (equal(this.host.string("layout"), "list")) {
        for (let item49 of items(visible)) {
          let conn = item49, copies = copy_all || open_target(conn.kind, conn.name, conn.url) == null, sub = service_name(conn.kind), actions = [];
          if (verified && conn.verified)
            actions = append(actions, icon_badge("check", "Verified", "success"));
          if (actions = append(actions, icon_button(`copy.${len(targets)}`, "copy", "Copy name")), conn.url != null)
            actions = append(actions, icon_button(`link.${len(targets)}`, "chain", "Copy link"));
          let row2 = list_row(logo(conn.kind, theme) ?? "", conn.name, sub, !1, actions);
          row2.id = `c.${len(targets)}`, row2.width = 32, row2.tooltip = clip(tooltip(conn, !1, !1, copies), 256), targets = append(targets, Object.assign(new Target, {
            url: open_target(conn.kind, conn.name, conn.url),
            name: clone(conn.name)
          })), rows = append(rows, row([row2]));
        }
        for (let item50 of items(orgs)) {
          let org = item50, row2 = list_row(logo("github", theme) ?? "", org, "GitHub organisation", !1, []);
          row2.id = `c.${len(targets)}`, row2.width = 32, targets = append(targets, Object.assign(new Target, { url: `https://github.com/${org}`, name: clone(org) })), rows = append(rows, row([row2]));
        }
        if (!is_empty(rest))
          rows = append(rows, row([tip(muted(`+${len(rest)} more`), names_of(rest))]));
      } else {
        let size = clamp(this.host.integer("icon_size"), 8, 128), between = spacers(this.host.string("icon_spacing")), cells = [], logo_cell = (src, alt, id, hover, ring) => {
          let cell51;
          {
            let value52 = src;
            if (value52 != null) {
              let src53 = value52;
              {
                let image2 = tip(image(src53, alt), hover);
                image2.width = size, image2.height = size, cell51 = image2;
              }
            } else if (value52 == null)
              cell51 = tip(icon_button(id, "chain", alt), hover);
          }
          if (cell51.id = id, ring)
            cell51.selected = !0;
          return cell51;
        };
        for (let item54 of items(visible)) {
          let conn = item54, copies = copy_all || open_target(conn.kind, conn.name, conn.url) == null, hover = tooltip(conn, service, verified, copies);
          cells = append(cells, logo_cell(logo(conn.kind, theme), conn.name, `c.${len(targets)}`, hover, verified && conn.verified)), targets = append(targets, Object.assign(new Target, {
            url: open_target(conn.kind, conn.name, conn.url),
            name: clone(conn.name)
          }));
        }
        for (let item55 of items(orgs)) {
          let org = item55;
          cells = append(cells, logo_cell(logo("github", theme), org, `c.${len(targets)}`, `GitHub organisation: ${org}`, !1)), targets = append(targets, Object.assign(new Target, { url: `https://github.com/${org}`, name: clone(org) }));
        }
        let row2 = [];
        for (let item56 of items(iter(cells).enumerate())) {
          let index = item56[0], cell = item56[1];
          if (index > 0)
            row2 = extended(row2, map(range(0, between), (arg57) => spacer()));
          row2 = append(row2, clone(cell));
        }
        if (!is_empty(row2))
          rows = append(rows, row(row2));
        if (!is_empty(rest))
          rows = append(rows, row([tip(muted(`+${len(rest)} more`), names_of(rest))]));
      }
      return [tree(rows), targets];
    }
    $open_url(url) {
      let value58, reason;
      if ((value58 = call_send("open.url", { url }), !failed(value58) && (has(value58, "denied") || has(value58, "error"))) && (reason = value58.error?.message ?? value58.denied?.reason, !0))
        toast(`Couldn't open the link: ${reason}`);
    }
    $copy(text, what) {
      let value59 = clipboard_write(text);
      if (!failed(value59))
        toast_icon(`Copied ${what}`, "check");
      else if (failed(value59)) {
        let error = value59.failure;
        toast(`Couldn't copy ${what}: ${error}`);
      }
    }
    $pressed(person, id) {
      if (equal(id, "show")) {
        let entry = clone(get(this.loaded, person)) ?? "";
        this.$read(person, Object.assign(entry, { manual: !0 }));
        return;
      }
      let value60 = split_once(id, ".");
      if (value60 == null)
        return;
      let kind = value60[0], index = value60[1], value61 = parse(index);
      if (failed(value61))
        return;
      let index62 = value61, value63 = clone(and_then(get(this.targets, person), (list) => get(list, index62)));
      if (value63 == null)
        return;
      let target64 = value63;
      {
        let value65 = kind;
        if (value65 === "copy")
          this.$copy(target64.name, target64.name);
        else if (value65 === "link") {
          let value66, url;
          if ((value66 = target64.url, value66 != null) && (url = value66, !0))
            this.$copy(url, "the link");
        } else {
          let value67 = target64.url;
          if (value67 != null && (() => {
            let url = value67;
            return !equal(this.host.string("click"), "copy");
          })()) {
            let url = value67;
            this.$open_url(url);
          } else
            this.$copy(target64.name, target64.name);
        }
      }
    }
    $redraw_all() {
      let people = collect(clone(keys(this.loaded)));
      for (let item68 of items(people)) {
        let person = item68;
        if (!(this.host.boolean("section") && is_some_and(get(this.loaded, person), (e) => surface_on(!1, e.beside_dm, this.host.boolean("show_popout"), this.host.boolean("show_sidebar"))))) {
          clear_slot_for("profile.section", person);
          continue;
        }
        if (is_some_and(get(this.loaded, person), (e) => !equal(e.at, 0) || e.problem != null))
          this.$finish(person);
      }
    }
    $activate(_ctx, _activation) {
      this.$start();
      return;
    }
    $event(_ctx, event) {
      this.$start();
      {
        let opened = ProfileOpen.of(event);
        if (opened != null)
          this.$profile_opened(opened.person, opened.server, opened.large, opened.beside_dm);
      }
      return;
    }
    $answered(ctx) {
      this.$start();
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item70 of items(answers.replies)) {
        let tag = item70[0], answer = item70[1];
        this.$reply(tag, answer);
      }
      if (touched)
        this.$redraw_all();
    }
    $input(_ctx, input) {
      this.$start();
      {
        let value71, slot, id, subject;
        if ((value71 = input, value71?.kind === "widget") && (slot = value71.slot, !0) && (id = value71.id, !0) && (subject = value71.subject, !0) && equal(slot, "profile.section"))
          this.$pressed(subject, id);
      }
    }
  }
  var plugin = new ShowConnections;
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
