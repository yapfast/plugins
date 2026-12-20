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

  // packages/show-badges-in-chat/main.js
  var exports_main = {};
  __export(exports_main, {
    Cached: () => Cached,
    DMS_ASKED: () => DMS_ASKED,
    Discord: () => Discord,
    Donor: () => Donor,
    EQUICORD_FAVICON: () => EQUICORD_FAVICON,
    FAMILIES: () => FAMILIES,
    GAP_MS: () => GAP_MS,
    GIVE_UP_MS: () => GIVE_UP_MS,
    Item: () => Item,
    KEEP_MS: () => KEEP_MS,
    KEPT: () => KEPT,
    Kind: () => Kind,
    LISTS_MS: () => LISTS_MS,
    Place: () => Place,
    RETRY_MS: () => RETRY_MS,
    Rules: () => Rules,
    ShowBadges: () => ShowBadges,
    VENCORD_CONTRIBUTOR: () => VENCORD_CONTRIBUTOR,
    allows: () => allows,
    family: () => family,
    layout: () => layout
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/show-badges-in-chat/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.show-badges-in-chat",
    name: "Show Badges In Chat",
    version: "2.0.2",
    description: "Shows a person's badges beside their name in chat, the member list and the DM list: Discord's profile badges (Nitro, HypeSquad, Early Supporter and the rest) and the Vencord and Equicord donor and contributor badges, each kind shown or hidden and put in order. A port of Equicord's and BetterDiscord's ShowBadgesInChat.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/show-badges-in-chat",
    source: "https://github.com/yapfast/plugins/tree/main/packages/show-badges-in-chat",
    script: "plugin.js",
    limits: {
      memory_pages: 256
    },
    activation: {
      on: [
        "startup",
        "decorate",
        "member.decorate"
      ]
    },
    permissions: {
      capabilities: [
        "people.read",
        "servers.read",
        "channels.decorate",
        "storage",
        "network",
        "images.web"
      ],
      network: [
        "badges.vencord.dev",
        "badge.equicord.org",
        "equicord.org"
      ]
    },
    settings: [
      {
        key: "places",
        type: "heading",
        label: "Show badges in",
        description: "Where the badges are drawn: beside the name in chat, in the member list and in the DM list."
      },
      {
        key: "in_chat",
        type: "bool",
        label: "Chat",
        description: "Beside the author's name on a message.",
        default: !0
      },
      {
        key: "in_members",
        type: "bool",
        label: "Member list",
        description: "Beside a person's name in the server's member list.",
        default: !0
      },
      {
        key: "in_dms",
        type: "bool",
        label: "DM list",
        description: "Beside the name of a one-to-one DM in the sidebar.",
        default: !0
      },
      {
        key: "layout",
        type: "heading",
        label: "Badge layout",
        description: "Which kinds of badge show, and in what order: the lowest position comes first, equal ones keep the order listed here."
      },
      {
        key: "show_equicord_donor",
        type: "bool",
        label: "Show equicord donor badges",
        description: "Equicord donor badges (HypeSquad-style pictures from badge.equicord.org) beside the name.",
        default: !0
      },
      {
        key: "pos_equicord_donor",
        type: "integer",
        label: "Equicord donor badges: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 0,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_equicord_donor",
            is: !0
          }
        }
      },
      {
        key: "show_equicord_contributor",
        type: "bool",
        label: "Show equicord contributor badge",
        description: "The Equicord favicon beside people who wrote an Equicord plugin.",
        default: !0
      },
      {
        key: "pos_equicord_contributor",
        type: "integer",
        label: "Equicord contributor badge: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 1,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_equicord_contributor",
            is: !0
          }
        }
      },
      {
        key: "show_vencord_donor",
        type: "bool",
        label: "Show vencord donor badges",
        description: "Vencord donor badges (from badges.vencord.dev) beside the name.",
        default: !0
      },
      {
        key: "pos_vencord_donor",
        type: "integer",
        label: "Vencord donor badges: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 4,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_vencord_donor",
            is: !0
          }
        }
      },
      {
        key: "show_vencord_contributor",
        type: "bool",
        label: "Show vencord contributor badge",
        description: "Vencord's contributor badge beside people who wrote a Vencord plugin.",
        default: !0
      },
      {
        key: "pos_vencord_contributor",
        type: "integer",
        label: "Vencord contributor badge: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 5,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_vencord_contributor",
            is: !0
          }
        }
      },
      {
        key: "show_discord_profile",
        type: "bool",
        label: "Show discord profile badges",
        description: "Discord profile badges: HypeSquad, Discord Staff, Early Supporter, Bug Hunter and the rest. Which ones is under Discord badges below.",
        default: !0
      },
      {
        key: "pos_discord_profile",
        type: "integer",
        label: "Discord profile badges: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 6,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_discord_profile",
            is: !0
          }
        }
      },
      {
        key: "show_discord_nitro",
        type: "bool",
        label: "Show nitro badge",
        description: "The Nitro badge Discord's profile shows (with the months subscribed).",
        default: !0
      },
      {
        key: "pos_discord_nitro",
        type: "integer",
        label: "Nitro badge: position",
        description: "Where these badges stand in the row, lowest first.",
        default: 7,
        min: 0,
        max: 20,
        step: 1,
        when: {
          show: {
            setting: "show_discord_nitro",
            is: !0
          }
        }
      },
      {
        key: "discord",
        type: "heading",
        label: "Discord badges",
        description: "Which of Discord's profile badges show, and where: everywhere, only in chat, only in the member list, only in the DM list, a pair of them, or nowhere."
      },
      {
        key: "where_staff",
        type: "select",
        label: "Discord staff",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_partner",
        type: "select",
        label: "Partnered server owner",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_certified_moderator",
        type: "select",
        label: "Moderator programs alumni",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_hypesquad_events",
        type: "select",
        label: "HypeSquad events",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_hypesquad_bravery",
        type: "select",
        label: "HypeSquad bravery",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_hypesquad_brilliance",
        type: "select",
        label: "HypeSquad brilliance",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_hypesquad_balance",
        type: "select",
        label: "HypeSquad balance",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_bug_hunter",
        type: "select",
        label: "Discord bug hunter",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_early_bot_developer",
        type: "select",
        label: "Early verified bot developer",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_early_supporter",
        type: "select",
        label: "Early supporter",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_active_developer",
        type: "select",
        label: "Active developer",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_server_booster",
        type: "select",
        label: "Server booster",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_quest",
        type: "select",
        label: "Quest badges",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_legacy_username",
        type: "select",
        label: "Originally known as",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_app_commands",
        type: "select",
        label: "Supports commands",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "where_other",
        type: "select",
        label: "Other Discord badges",
        default: "all",
        options: [
          {
            value: "all",
            label: "Everywhere"
          },
          {
            value: "chat",
            label: "Chat only"
          },
          {
            value: "members",
            label: "Member list only"
          },
          {
            value: "dms",
            label: "DM list only"
          },
          {
            value: "chat_members",
            label: "Chat and member list"
          },
          {
            value: "chat_dms",
            label: "Chat and DM list"
          },
          {
            value: "members_dms",
            label: "Member list and DM list"
          },
          {
            value: "none",
            label: "Nowhere"
          }
        ]
      },
      {
        key: "cache",
        type: "heading",
        label: "Badge cache",
        description: "Each person's Discord badges are asked of Discord once and kept for 30 days."
      },
      {
        key: "reset_cache",
        type: "bool",
        label: "Reset the cached badge data",
        description: "Turn on to forget every kept badge and ask again; it turns itself off.",
        default: !1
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
  var is_ok = (x) => !failed(x);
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
  var otherwise = (x, fn) => x == null || failed(x) ? fn(x?.failure) : x, map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0, map_or = (x, d, fn) => x == null || failed(x) ? d : fn(x);
  var is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has, first = (x) => x?.[0];
  var front = first;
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
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  function extend(x, more) {
    for (let v of array(more))
      Array.isArray(x) ? x.push(v) : insert(x, ...v);
  }
  var push_back = append, push_front = (x, v) => x.unshift(v), pop_front = (x) => x.shift();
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
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_from_slice = (x) => json(from_utf8(x));
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
  var { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x;
  var is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x));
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
  function hydrate(target, fields) {
    for (let [key, value] of Object.entries(fields ?? {}))
      if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor")
        insert(target, key, value);
    return target;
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
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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
  var http_HttpResponse_is_success = (x) => x.status >= 200 && x.status < 300;
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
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
  function enumName(name) {
    return String(name).replace(/^P(\d+)$/, "$1").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  }
  var partition_point = (x, fn) => index(x.findIndex((v) => !fn(v))) ?? x.length;
  function binary_search_by_key(x, k, fn) {
    let i = partition_point(x, (v) => fn(v) < k);
    return i < x.length && fn(x[i]) === k ? i : error(i);
  }
  var binary_search = (x, k) => binary_search_by_key(x, k, to_owned);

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

  // packages/show-badges-in-chat/ids.js
  var VENCORD_DEVS = [
    72791153467990020,
    96269247411400700,
    99914384989519870,
    118437263754395650,
    119705748346241020,
    123435354958200830,
    132819036282159100,
    138616536502894600,
    142007603549962240,
    143117463788191740,
    145224646868860930,
    150745989836308480,
    157917665162297340,
    158567567487795200,
    160068695383736320,
    201052085641281540,
    209830981060788220,
    213656926414831600,
    221288171013406720,
    222069018507345920,
    222369866529636350,
    222800179697287170,
    224617799434108930,
    228548952687902720,
    235834946571337730,
    236588665420251140,
    242305263313485820,
    250322741406859260,
    252390917665718270,
    254866377087778800,
    257109471589957630,
    259558259491340300,
    260371016348336130,
    269567451199569920,
    282541644484575230,
    285475344817848320,
    287555395151593470,
    289556910426816500,
    291089948709486600,
    295190422244950000,
    296776625432035300,
    297410829589020700,
    302872992097108000,
    304239816466235400,
    305288513941667840,
    306158896630988800,
    310702108997320700,
    312974985876471800,
    317728561106518000,
    319460781567639550,
    324622488644616200,
    335055032204656640,
    336678828233588740,
    341377368075796500,
    342564015974907900,
    343383572805058560,
    344871509677965300,
    347366054806159360,
    347884694408265700,
    354191516979429400,
    354427199023218700,
    368475654662127600,
    372148345894076400,
    373657230530052100,
    379304073515499500,
    383365021415243800,
    390884143749136400,
    393694671383167000,
    400482410279469060,
    406028027768733700,
    409745838898937860,
    420043923822608400,
    421405303951851500,
    423165393901715460,
    423915768191647740,
    427146305651998700,
    434135504792059900,
    440990343899643970,
    454072114492866560,
    455128749071925250,
    455856406420258800,
    457579346282938400,
    460478012794863600,
    469441552251355140,
    487443883127472100,
    492949202121261060,
    495683688474869760,
    499400512559382500,
    506101469787717600,
    506482395269169150,
    507955112027750400,
    516750892372852740,
    521819891141967900,
    545581357812678660,
    549244932213309440,
    549599621056561150,
    554994003318276100,
    585278686291427300,
    586239091520176100,
    586808226058862600,
    593436735380127700,
    594406131670188000,
    603229858612510700,
    609329952180928500,
    610945092504780800,
    635250116688871400,
    658968552606400500,
    674710789138939900,
    678007540608532500,
    683171006717755400,
    683954422241427500,
    691413039156691000,
    696392247205298200,
    702973430449832100,
    706152404072267800,
    708275751816003600,
    712653921692155900,
    714583473804935300,
    715746190813298800,
    721717126523781200,
    721853658941227100,
    722647978577363100,
    761777382041714700,
    799319081723232300,
    818323528755314700,
    821472922140803100,
    837425748435796100,
    841509053422633000,
    841939724306088000,
    848339671629299700,
    852892297661907000,
    861631850681729000,
    890228870559699000,
    892128204150685800,
    903418691268513900,
    921605971577548800,
    952185386350829700,
    952235800110694500,
    958158495302176800,
    958505257288208400,
    976176454511509500,
    984392761929257000,
    1001086404203389000,
    1004904120056029300,
    1016388460929626100,
    1022189106614243300,
    1024588272623681700,
    1038466644353233000,
    1063237286818488300,
    1081551899397992400,
    1083437693347827700,
    1084592643784331300,
    1088882977985003600,
    1090310844283363300,
    1098234477626544100,
    1176270221628153900,
    1279957227612147700,
    1280505961546649600,
    1375697625864601600,
    1395533040914141200,
    1398136199503282200,
    1409130527973441500,
    1409995768395464700,
    1492642701320126500
  ], EQUICORD_DEVS = [
    72791153467990020,
    94597845868355580,
    97153209843335170,
    99914384989519870,
    105170831130234880,
    108153734541942780,
    108698087769260030,
    112222963276750850,
    117126234588184580,
    118437263754395650,
    119386840624005120,
    130388483494641660,
    130964561900732420,
    131602100332396540,
    145224646868860930,
    150298098516754430,
    150745989836308480,
    156481332652802050,
    165098921071345660,
    175411535357673470,
    201052085641281540,
    206309860038410240,
    209830981060788220,
    211461918127292400,
    218675193592283140,
    219363409097916400,
    221757857836564480,
    224617799434108930,
    235834946571337730,
    236588665420251140,
    239414094799699970,
    246128594756173820,
    255004979637649400,
    257900031351193600,
    259558259491340300,
    273797150880563200,
    274178934143451140,
    279266228151779330,
    279448683672502270,
    280411966126948350,
    281162701303185400,
    290162449213292540,
    297075664530440200,
    297410829589020700,
    298842558610800640,
    301494563514613760,
    302872992097108000,
    305317288775778300,
    309275452231385100,
    310525496771346400,
    319460781567639550,
    329671025312923650,
    341377368075796500,
    343383572805058560,
    347096063569559550,
    353229259482857500,
    354191516979429400,
    354996937868705800,
    364105797162237950,
    368475654662127600,
    372148345894076400,
    376079696489742340,
    376414446840578100,
    377450600797044740,
    379304073515499500,
    385266832136863740,
    387790666484285440,
    390884143749136400,
    393694671383167000,
    405090676771127300,
    406028027768733700,
    406084422308331500,
    420043923822608400,
    421405303951851500,
    427146305651998700,
    428188716641812500,
    442033332952498200,
    442626774841557000,
    455856406420258800,
    456577284464443400,
    457579346282938400,
    463702169443368960,
    469588398110146560,
    477497542205243400,
    479403382994632700,
    495683688474869760,
    497966466617049100,
    501000986735673340,
    516750892372852740,
    521819891141967900,
    523338295644782600,
    545581357812678660,
    549244932213309440,
    551023598203043840,
    553499669226061800,
    582170007505731600,
    587701169103700000,
    593436735380127700,
    594864203102158800,
    603229858612510700,
    604653220341743600,
    605894319408283600,
    609329952180928500,
    619203349954166800,
    624091967625625600,
    635250116688871400,
    644298972420374500,
    652699312631054300,
    658209494609821700,
    665120188047556600,
    674710789138939900,
    678007540608532500,
    683171006717755400,
    691413039156691000,
    691517398523576300,
    702973430449832100,
    703634705152606300,
    706152404072267800,
    707309693449535600,
    711604934201704400,
    712653921692155900,
    720842469024989200,
    721717126523781200,
    722647978577363100,
    722832640360841300,
    724416180097384400,
    738592270617542700,
    740966310875365400,
    745203026335236200,
    747192967311261700,
    761777382041714700,
    769939285792653300,
    772601756776923100,
    783087994419675300,
    789872551731527700,
    790562534503612400,
    799319081723232300,
    806442568564604900,
    808802000224518300,
    819191621676695600,
    821835831844012200,
    840854894881538000,
    841509053422633000,
    843448897737064400,
    848339671629299700,
    851222385528275000,
    852558183087472600,
    853550207039832000,
    854886148455399400,
    861631850681729000,
    889150838658977900,
    892246841016590300,
    901016640253227000,
    903418691268513900,
    913205935319691400,
    921403577539387400,
    921605971577548800,
    926788037785047000,
    929208515883569200,
    950033410229944300,
    952235800110694500,
    965933914092888000,
    976176454511509500,
    984015688807100400,
    984392761929257000,
    1012095822957134000,
    1016895892055396500,
    1021210809164111900,
    1025245410224263300,
    1037526188039618600,
    1043599230247374800,
    1065604516399026200,
    1083437693347827700,
    1093131781043126300,
    1101508982570504200,
    1116836557396119600,
    1119938236245094500,
    1120045713867423900,
    1123725368004726800,
    1135547862533550100,
    1140716160560677000,
    1155026301791514600,
    1165286199628419000,
    1183482753375809500,
    1189527130611138600,
    1189903210564038700,
    1196220620376121300,
    1201415921802170400,
    1230319937155760000,
    1231342375465390000,
    1262793452236570600,
    1271128098301022200,
    1273353654644117500,
    1273447359417942000,
    1280505961546649600,
    1282734265955520500,
    1284113557201621000,
    1312185484159484000,
    1318383159645311000,
    1325431712406179800,
    1344190786476183600,
    1374803023506702600,
    1395533040914141200,
    1412164910443663600
  ];

  // kit/text.js
  var person_id = discord_person_id;

  // kit/ui.js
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
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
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

  // kit/request.js
  class Request {
    method = "";
    payload = void 0;
    static new_(method, payload) {
      return Object.assign(new Request, { method, payload: payload ?? null });
    }
    $ask(host, tag) {
      return host.ask(this.method, this.payload, tag);
    }
    $call() {
      return otherwise(call_send(this.method, this.payload), (error) => ({
        error: { message: to_string(error) }
      }));
    }
    $done() {
      return (() => {
        let value5 = this.$call();
        if (has(value5, "ok") && (() => {
          let value = value5.ok;
          return !equal(value, !1);
        })()) {
          let value = value5.ok;
          return !0;
        } else
          return !1;
      })();
    }
    $post() {
      post(this.method, this.payload);
    }
  }

  // kit/rows.js
  function clear2(room) {
    let value1 = room;
    if (value1 != null) {
      let room2 = value1;
      return Request.new_("ui.clear_rows", { room: room2 });
    } else if (value1 == null)
      return Request.new_("ui.clear_rows", {});
  }
  class Button {
    toJSON() {
      let result = { ...this };
      if (is_empty(this.icon))
        delete result.icon;
      if (is_empty(this.label))
        delete result.label;
      return result;
    }
    id = "";
    icon = "";
    label = "";
  }

  class RowMark {
    toJSON() {
      let result = { ...this };
      if (this.person == null)
        delete result.person;
      if (is_empty(this.badges))
        delete result.badges;
      if (this.tooltip == null)
        delete result.tooltip;
      if (!this.hidden)
        delete result.hidden;
      if (is_empty(this.buttons))
        delete result.buttons;
      if (this.order == null)
        delete result.order;
      if (this.name == null)
        delete result.name;
      if (this.line == null)
        delete result.line;
      if (this.colour == null)
        delete result.colour;
      if (!this.muted)
        delete result.muted;
      if (this.section == null)
        delete result.section;
      if (this.section_colour == null)
        delete result.section_colour;
      return result;
    }
    room = "";
    person = void 0;
    badges = [];
    tooltip = void 0;
    hidden = !1;
    buttons = [];
    order = void 0;
    name = void 0;
    line = void 0;
    colour = void 0;
    muted = !1;
    section = void 0;
    section_colour = void 0;
    static BADGES = 3;
    static BUTTONS = 3;
    static TOOLTIP_CHARS = 200;
    static TOOLTIP_LINES = 4;
    static NAME_CHARS = 100;
    static LINE_CHARS = 128;
    static SECTION_CHARS = 32;
    static room(room) {
      return Object.assign(new RowMark, { room: room.trim() });
    }
    static person(room, person) {
      return Object.assign(new RowMark, { room: room.trim(), person: person.trim() });
    }
    $badge(badge) {
      {
        let value3, value;
        if (len(this.badges) < RowMark.BADGES && (value3 = badge.$into_answer(), value3 != null) && (value = value3, !0))
          this.badges = append(this.badges, value);
      }
      return this;
    }
    $tooltip(words) {
      let lines2 = collect(lines(words.trim()).take(RowMark.TOOLTIP_LINES)), words4 = clip(lines2.join(`
`), RowMark.TOOLTIP_CHARS);
      return this.tooltip = !is_empty(words4) ? words4 : void 0, this;
    }
    $hidden(hidden) {
      return this.hidden = hidden, this;
    }
    $button(id, icon, label) {
      let id5 = id.trim();
      if (!is_empty(id5) && len(this.buttons) < RowMark.BUTTONS)
        this.buttons = append(this.buttons, Object.assign(new Button, { id: id5, icon: icon.trim(), label: clip(label.trim(), 60) }));
      return this;
    }
    $order(order) {
      return this.order = order, this;
    }
    $name(name) {
      let name6 = clip(name.trim(), RowMark.NAME_CHARS);
      return this.name = !is_empty(name6) ? name6 : void 0, this;
    }
    $line(line) {
      let line7 = clip((lines(line).next() ?? "").trim(), RowMark.LINE_CHARS);
      return this.line = !is_empty(line7) ? line7 : void 0, this;
    }
    $colour(colour) {
      return this.colour = own_colour(colour), this;
    }
    $muted(muted) {
      return this.muted = muted, this;
    }
    $section(section) {
      let section8 = clip((lines(section).next() ?? "").trim(), RowMark.SECTION_CHARS);
      return this.section = !is_empty(section8) ? section8 : void 0, this;
    }
    $section_colour(colour) {
      return this.section_colour = own_colour(colour), this;
    }
    $request() {
      return Request.new_("ui.mark_row", this);
    }
    $send() {
      return this.$request().$done();
    }
  }

  // packages/show-badges-in-chat/main.js
  var KEEP_MS = 2592000000, RETRY_MS = 3600000, LISTS_MS = 21600000, KEPT = 800, GAP_MS = 1000, GIVE_UP_MS = 30000, DMS_ASKED = 20, EQUICORD_FAVICON = "https://equicord.org/assets/favicon.png", VENCORD_CONTRIBUTOR = "https://cdn.discordapp.com/emojis/1092089799109775453.png";
  function allows(choice, place) {
    let value1 = choice;
    if (value1 === "none")
      return !1;
    else if (value1 === "chat")
      return equal(place, "Chat");
    else if (value1 === "members")
      return equal(place, "Members");
    else if (value1 === "dms")
      return equal(place, "Dms");
    else if (value1 === "chat_members")
      return !equal(place, "Dms");
    else if (value1 === "chat_dms")
      return !equal(place, "Members");
    else if (value1 === "members_dms")
      return !equal(place, "Chat");
    else
      return !0;
  }
  function family(id) {
    let value2 = id;
    if (value2 === "staff")
      return ["staff", !1];
    else if (value2 === "partner")
      return ["partner", !1];
    else if (value2 === "certified_moderator")
      return ["certified_moderator", !1];
    else if (value2 === "hypesquad")
      return ["hypesquad_events", !1];
    else if (value2 === "hypesquad_house_1")
      return ["hypesquad_bravery", !1];
    else if (value2 === "hypesquad_house_2")
      return ["hypesquad_brilliance", !1];
    else if (value2 === "hypesquad_house_3")
      return ["hypesquad_balance", !1];
    else if (value2 === "bug_hunter_level_1" || value2 === "bug_hunter_level_2")
      return ["bug_hunter", !1];
    else if (value2 === "verified_developer")
      return ["early_bot_developer", !1];
    else if (value2 === "early_supporter")
      return ["early_supporter", !1];
    else if (value2 === "active_developer")
      return ["active_developer", !1];
    else if (value2 === "legacy_username")
      return ["legacy_username", !1];
    else if (value2 === "bot_commands")
      return ["app_commands", !1];
    else if ((() => starts_with(value2, "premium"))()) {
      let id3 = value2;
      return ["nitro", !0];
    } else if ((() => starts_with(value2, "guild_booster"))()) {
      let id4 = value2;
      return ["server_booster", !1];
    } else if ((() => contains(value2, "quest"))()) {
      let id5 = value2;
      return ["quest", !1];
    } else
      return ["other", !1];
  }
  var FAMILIES = [
    "staff",
    "partner",
    "certified_moderator",
    "hypesquad_events",
    "hypesquad_bravery",
    "hypesquad_brilliance",
    "hypesquad_balance",
    "bug_hunter",
    "early_bot_developer",
    "early_supporter",
    "active_developer",
    "server_booster",
    "quest",
    "legacy_username",
    "app_commands",
    "other",
    "nitro"
  ];
  function layout(rules, place, equicord, vencord, contributor, discord) {
    let groups = [];
    if (!rules.$place(place))
      return [];
    for (let item6 of items(iter(Kind.ALL).enumerate())) {
      let slot = item6[0], kind = item6[1], value7 = rules.kinds[slot], shown = value7[0], position = value7[1];
      if (!shown)
        continue;
      let items8;
      {
        let value9 = kind;
        if (value9 === "EquicordDonor")
          items8 = collect(map(iter(equicord), (d) => Object.assign(new Item, { src: clone(d[1]), tip: clone(d[0]) })));
        else if (value9 === "VencordDonor")
          items8 = collect(map(iter(vencord), (d) => Object.assign(new Item, { src: clone(d[1]), tip: clone(d[0]) })));
        else if (value9 === "EquicordContributor" && (() => contributor[0])())
          items8 = [Object.assign(new Item, { src: EQUICORD_FAVICON, tip: "Equicord Contributor" })];
        else if (value9 === "VencordContributor" && (() => contributor[1])())
          items8 = [Object.assign(new Item, { src: VENCORD_CONTRIBUTOR, tip: "Vencord Contributor" })];
        else if (value9 === "DiscordProfile" || value9 === "DiscordNitro")
          items8 = collect(map(filter(iter(discord), (badge) => {
            let value10 = family(badge.id), family11 = value10[0], nitro = value10[1];
            return equal(nitro, equal(kind, "DiscordNitro")) && !is_empty(badge.icon) && allows(map_or(get(rules.wheres, family11), "all", as_str), place);
          }), (badge) => Object.assign(new Item, { src: clone(badge.icon), tip: clone(badge.description) })));
        else
          items8 = [];
      }
      if (!is_empty(items8))
        groups = append(groups, [position, slot, items8]);
    }
    return sort_by_key(groups, (arg12) => {
      let position = arg12[0], slot = arg12[1];
      return [position, slot];
    }), collect(iter(groups).flat_map((arg13) => arg13[2]));
  }

  class Item {
    src = "";
    tip = "";
  }

  class Discord {
    id = "";
    description = "";
    icon = "";
  }

  class Cached {
    at = 0;
    ok = !1;
    badges = [];
  }

  class Donor {
    tooltip = "";
    badge = "";
  }

  class Rules {
    places = [];
    kinds = [];
    wheres = Object.create(null);
    static read(host) {
      let rules = new Rules;
      for (let item14 of items(iter(["Chat", "Members", "Dms"]).enumerate())) {
        let slot = item14[0], place = item14[1];
        rules.places[slot] = host.boolean(Place.prototype.$setting.call(place));
      }
      for (let item15 of items(iter(Kind.ALL).enumerate())) {
        let slot = item15[0], kind = item15[1];
        rules.kinds[slot] = [
          host.boolean(`show_${Kind.prototype.$key.call(kind)}`),
          host.integer(`pos_${Kind.prototype.$key.call(kind)}`)
        ];
      }
      for (let item16 of items(FAMILIES)) {
        let key = item16;
        insert(rules.wheres, key, host.string(`where_${key}`));
      }
      return rules;
    }
    $place(place) {
      return this.places[(() => {
        let value17 = place;
        if (value17 === "Chat")
          return 0;
        else if (value17 === "Members")
          return 1;
        else if (value17 === "Dms")
          return 2;
      })()];
    }
    $wants_discord() {
      return (this.kinds[4][0] || this.kinds[5][0]) && iter(this.places).any((on) => on);
    }
  }

  class ShowBadges {
    host = new Host;
    rules = new Rules;
    equicord = Object.create(null);
    vencord = Object.create(null);
    lists_at = 0;
    discord = Object.create(null);
    queue = [];
    queued = [];
    asking = void 0;
    next_at = 0;
    timer_set = !1;
    dirty = !1;
    marked = Object.create(null);
    clock = new Clock;
    $now() {
      return this.clock.$last();
    }
    $load() {
      this.host.read_all(), this.rules = Rules.read(this.host);
      {
        let value18, kept;
        if (is_empty(this.discord) && (value18 = this.host.get("badges"), value18 != null) && (kept = value18, !0)) {
          let now = this.$now();
          this.discord = dictionary(filter(iter(kept), (arg19) => {
            let cached = arg19[1];
            return saturating_sub(now, cached.at) < KEEP_MS;
          }));
        }
      }
    }
    static donors_of(map, person) {
      return clone(get(map, person)) ?? [];
    }
    $items(person, place) {
      let id = parse(person) ?? 0, contributor = [
        is_ok(binary_search(EQUICORD_DEVS, id)),
        is_ok(binary_search(VENCORD_DEVS, id))
      ], discord = map(get(this.discord, person), (cached) => cached.badges) ?? [];
      return layout(this.rules, place, ShowBadges.donors_of(this.equicord, person), ShowBadges.donors_of(this.vencord, person), contributor, discord);
    }
    $need(person, first) {
      if (is_empty(person) || !this.rules.$wants_discord())
        return;
      if (is_some_and(this.asking, (arg20) => {
        let asked = arg20[0];
        return equal(asked, person);
      }))
        return;
      let now = this.$now();
      if (is_some_and(get(this.discord, person), (cached) => saturating_sub(now, cached.at) < (() => {
        if (cached.ok)
          return KEEP_MS;
        else
          return RETRY_MS;
      })()))
        return;
      if (contains(this.queued, person)) {
        if (first && is_none_or(front(this.queue), (front) => !equal(front, person)))
          retain(this.queue, (queued) => !equal(queued, person)), push_front(this.queue, person);
        return;
      }
      if (insert(this.queued, person), first)
        push_front(this.queue, person);
      else
        push_back(this.queue, person);
      this.$pump();
    }
    $pump() {
      let now = this.$now();
      {
        let value21, person, at;
        if ((value21 = clone(this.asking), value21 != null) && (person = value21[0], !0) && (at = value21[1], !0) && saturating_sub(now, at) >= GIVE_UP_MS)
          this.asking = void 0, remove(this.queued, person), this.next_at = now;
      }
      {
        let value22, person;
        if (this.asking == null && now >= this.next_at && (value22 = pop_front(this.queue), value22 != null) && (person = value22, !0)) {
          this.asking = [clone(person), now];
          {
            let answer = this.host.ask("people.badges", { person }, `b:${person}`);
            if (answer != null)
              this.$keep(person, answer);
          }
        }
      }
      if ((!is_empty(this.queue) || this.asking != null || this.dirty) && !this.timer_set) {
        let wait24;
        if (this.asking != null)
          wait24 = GAP_MS;
        else
          wait24 = clamp(saturating_sub(this.next_at, this.$now()), 50, GAP_MS);
        if (is_ok(timers_after(wait24, "pump")))
          this.timer_set = !0;
      }
    }
    $keep(person, answer) {
      try {
        if (is_some_and(this.asking, (arg25) => {
          let asked = arg25[0];
          return equal(asked, person);
        }))
          this.asking = void 0, this.next_at = this.$now() + GAP_MS;
        remove(this.queued, person);
        let cached26;
        {
          let value27 = answer;
          if (has(value27, "ok") && Array.isArray(value27.ok)) {
            let list = value27.ok;
            cached26 = Object.assign(new Cached, {
              at: this.$now(),
              ok: !0,
              badges: collect(iter(list).filter_map((badge) => {
                try {
                  return Object.assign(new Discord, {
                    id: requireValue(as_str(badge?.id)),
                    description: as_str(badge?.description) ?? "",
                    icon: as_str(badge?.icon) ?? ""
                  });
                } catch (error) {
                  return propagate(error);
                }
              }))
            });
          } else
            cached26 = Object.assign(new Cached, { at: this.$now(), ok: !1, badges: [] });
        }
        if (insert(this.discord, person, cached26), len(this.discord) > KEPT) {
          let by_age = collect(map(iter(this.discord), (arg28) => {
            let id = arg28[0];
            return [arg28[1].at, clone(id)];
          }));
          by_age.sort();
          for (let item30 of items(iter(by_age).take(len(this.discord) - KEPT))) {
            let id = item30[1];
            remove(this.discord, id);
          }
        }
        this.dirty = !0;
      } catch (error) {
        return propagate(error);
      }
    }
    $fetch_lists() {
      let now = this.$now();
      if (!equal(this.lists_at, 0) && saturating_sub(now, this.lists_at) < LISTS_MS)
        return;
      this.lists_at = now;
      for (let item31 of items([
        ["list:vencord", "https://badges.vencord.dev/badges.json"],
        ["list:equicord", "https://badge.equicord.org/badges.json"]
      ])) {
        let tag = item31[0], url = item31[1];
        {
          let answer = this.host.ask("http.fetch", http_HttpRequest_get(url), tag);
          if (answer != null)
            this.$take_list(tag, answer);
        }
      }
    }
    $take_list(tag, answer) {
      let value33 = call_value("http.fetch", answer);
      if (failed(value33))
        return;
      let value34 = value33;
      if (failed(value34))
        return;
      let response = value34;
      if (!http_HttpResponse_is_success(response))
        return;
      let value35 = http_body(response);
      if (failed(value35))
        return;
      let value36 = json_from_slice(value35);
      if (failed(value36))
        return;
      let map2 = dictionary(map(iter(value36), (arg37) => {
        let person = arg37[0], list = arg37[1];
        return [
          person,
          collect(map(filter(iter(list), (donor) => starts_with(donor.badge, "https://")), (donor) => [donor.tooltip, donor.badge]))
        ];
      }));
      if (equal(tag, "list:vencord"))
        this.vencord = map2;
      else
        this.equicord = map2;
      this.dirty = !0;
    }
    $redraw() {
      if (take(this.dirty, (next) => this.dirty = next))
        this.$save();
      redecorate(), redecorate_members(), this.$mark_dms();
    }
    $save() {
      this.host.put("badges", this.discord);
    }
    $mark_dms() {
      let want = this.rules.$place("Dms"), now = Object.create(null), list_order = [];
      {
        let value38, list;
        if (want && (value38 = Request.new_("rooms.list", {}).$call(), has(value38, "ok") && Array.isArray(value38.ok)) && (list = value38.ok, !0))
          for (let item39 of items(list)) {
            let room = item39;
            if (!(as_bool(room?.dm) ?? !1) || (as_bool(room?.group) ?? !1))
              continue;
            let value40 = [
              as_str(room?.id),
              and_then(and_then(as_array(room?.members), (members) => first(members)), as_str)
            ];
            if (!(value40[0] != null && value40[1] != null))
              continue;
            let id = value40[0], person = value40[1];
            insert(now, id, person_id(person)), list_order = append(list_order, id);
          }
      }
      let asked = collect(iter(list_order).filter_map((room) => get(now, room)));
      truncate(asked, DMS_ASKED);
      for (let item41 of items(collect(clone(iter(asked))))) {
        let person = item41;
        this.$need(person, !1);
      }
      let shown = Object.create(null);
      for (let item42 of items(now)) {
        let room = item42[0], person = item42[1], items = this.$items(person, "Dms");
        if (is_empty(items)) {
          if (contains_key(this.marked, room))
            clear2(room).$done();
          continue;
        }
        if (!equal(get(this.marked, room), items)) {
          let images = collect(map(iter(items), (item) => BadgeImage.new_(item.src, item.tip)));
          RowMark.room(room).$badge(MemberBadge.pictures(images)).$send();
        }
        insert(shown, clone(room), items);
      }
      for (let item43 of items(keys(this.marked))) {
        let room = item43;
        if (!contains_key(now, room))
          clear2(room).$done();
      }
      this.marked = shown;
    }
    $member(request) {
      if (!this.rules.$place("Members"))
        return;
      let person = person_id(request.member);
      this.$need(person, !0);
      let images = collect(map(iter(this.$items(person, "Members")), (item) => BadgeImage.new_(item.src, item.tip)));
      if (is_empty(images))
        return;
      return MemberBadge.pictures(images).$into_answer();
    }
    $decorate(request) {
      if (!this.rules.$place("Chat"))
        return;
      let author = person_id(request.author);
      this.$need(author, !0);
      let images = collect(map(iter(this.$items(author, "Chat")), (item) => BadgeImage.new_(item.src, item.tip)));
      if (is_empty(images))
        return;
      return Decoration.author([AuthorBadge.pictures(images)]).$into_answer();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.clock.$read(), this.$load(), this.$fetch_lists(), this.$mark_dms();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      this.clock.$read();
      let changed = !1;
      if (answers.touched()) {
        if (this.rules = Rules.read(this.host), iter(answers.settings).any((key) => equal(key, "reset_cache")) && this.host.boolean("reset_cache"))
          this.discord = clear(this.discord), this.queue = clear(this.queue), this.queued = clear(this.queued), this.asking = void 0, this.host.remove("badges"), this.host.set("reset_cache", !1);
        changed = !0;
      }
      for (let item44 of items(answers.replies)) {
        let tag = item44[0], answer = item44[1];
        {
          let person = strip_prefix(tag, "b:");
          if (person != null)
            this.$keep(person, answer), changed = !0;
          else if (starts_with(tag, "list:"))
            this.$take_list(tag, answer), changed = !0;
        }
      }
      if (changed || this.dirty)
        this.$redraw();
      this.$pump();
    }
    $timer(_ctx, tag) {
      if (equal(tag, "pump")) {
        if (this.clock.$read(), this.timer_set = !1, this.$pump(), this.dirty)
          this.$redraw();
      }
      return;
    }
  }

  class Kind {
    static ALL = [
      "EquicordDonor",
      "EquicordContributor",
      "VencordDonor",
      "VencordContributor",
      "DiscordProfile",
      "DiscordNitro"
    ];
    $key() {
      let value46 = this;
      if (value46 === "EquicordDonor")
        return "equicord_donor";
      else if (value46 === "EquicordContributor")
        return "equicord_contributor";
      else if (value46 === "VencordDonor")
        return "vencord_donor";
      else if (value46 === "VencordContributor")
        return "vencord_contributor";
      else if (value46 === "DiscordProfile")
        return "discord_profile";
      else if (value46 === "DiscordNitro")
        return "discord_nitro";
    }
  }

  class Place {
    $setting() {
      let value47 = this;
      if (value47 === "Chat")
        return "in_chat";
      else if (value47 === "Members")
        return "in_members";
      else if (value47 === "Dms")
        return "in_dms";
    }
  }
  var plugin = new ShowBadges;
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
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
    }
  });
})();
