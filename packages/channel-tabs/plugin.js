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

  // packages/channel-tabs/main.js
  var exports_main = {};
  __export(exports_main, {
    BOOKMARK: () => BOOKMARK,
    BOOKMARKS: () => BOOKMARKS,
    Bookmark: () => Bookmark,
    CLOSED_KEPT: () => CLOSED_KEPT,
    ChannelTabs: () => ChannelTabs,
    OPEN_INDEX: () => OPEN_INDEX,
    OPEN_TABS: () => OPEN_TABS,
    RoomInfo: () => RoomInfo,
    TAB: () => TAB,
    TAB_SET: () => TAB_SET,
    TabState: () => TabState,
    bookmark_at: () => bookmark_at,
    mark_read: () => mark_read,
    now_ms: () => now_ms2,
    open_room: () => open_room,
    room_of_target: () => room_of_target,
    tab_id: () => tab_id
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/channel-tabs/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.channel-tabs",
    name: "Channel Tabs",
    version: "1.0.1",
    description: "Group the channels you visit in tabs over the conversation, like a browser: open a channel or DM in a new tab from its menu or the plus button, switch with a click or Ctrl+1 to 9, close with the X, a middle click or Ctrl+W, drag tabs into order, and keep a bookmark bar under them. Tabs come back at start as you left them, or as a set you saved. A port of ChannelTabs (Equicord, BetterDiscord).",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/channel-tabs",
    source: "https://github.com/yapfast/plugins/tree/main/packages/channel-tabs",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:room_selected",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "servers.read",
        "messages.read",
        "ui.modify",
        "keybinds",
        "storage"
      ]
    },
    menus: [
      {
        target: "channel",
        label: "Open in new tab",
        action: "open_tab",
        icon: "link"
      },
      {
        target: "thread",
        label: "Open in new tab",
        action: "open_tab",
        icon: "link"
      },
      {
        target: "group_dm",
        label: "Open in new tab",
        action: "open_tab",
        icon: "link"
      },
      {
        target: "user",
        label: "Open DM in new tab",
        action: "open_dm_tab",
        icon: "link"
      },
      {
        target: "tab",
        label: "Mark as read",
        action: "tab_read",
        icon: "check"
      },
      {
        target: "tab",
        label: "Compact",
        action: "tab_compact"
      },
      {
        target: "tab",
        label: "Bookmark",
        action: "tab_bookmark",
        icon: "star"
      },
      {
        target: "tab",
        label: "Close tab",
        action: "tab_close",
        icon: "x"
      },
      {
        target: "tab",
        label: "Close other tabs",
        action: "tab_close_others"
      },
      {
        target: "tab",
        label: "Close tabs to the right",
        action: "tab_close_right"
      },
      {
        target: "tab",
        label: "Close tabs to the left",
        action: "tab_close_left"
      },
      {
        target: "tab",
        label: "Reopen closed tab",
        action: "tab_reopen",
        icon: "history"
      },
      {
        target: "tab",
        label: "Save open tabs as the start set",
        action: "tab_save_set",
        icon: "pin"
      }
    ],
    keybinds: [
      {
        action: "close_tab",
        label: "Close the current tab",
        default: "Ctrl+W"
      },
      {
        action: "new_tab",
        label: "Open a new tab",
        default: "Ctrl+T"
      },
      {
        action: "next_tab",
        label: "Next tab",
        default: "Ctrl+Tab"
      },
      {
        action: "previous_tab",
        label: "Previous tab",
        default: "Ctrl+Shift+Tab"
      },
      {
        action: "reopen_tab",
        label: "Reopen the last closed tab",
        default: "Ctrl+Shift+T"
      },
      {
        action: "tab_1",
        label: "Switch to tab 1",
        default: "Ctrl+1"
      },
      {
        action: "tab_2",
        label: "Switch to tab 2",
        default: "Ctrl+2"
      },
      {
        action: "tab_3",
        label: "Switch to tab 3",
        default: "Ctrl+3"
      },
      {
        action: "tab_4",
        label: "Switch to tab 4",
        default: "Ctrl+4"
      },
      {
        action: "tab_5",
        label: "Switch to tab 5",
        default: "Ctrl+5"
      },
      {
        action: "tab_6",
        label: "Switch to tab 6",
        default: "Ctrl+6"
      },
      {
        action: "tab_7",
        label: "Switch to tab 7",
        default: "Ctrl+7"
      },
      {
        action: "tab_8",
        label: "Switch to tab 8",
        default: "Ctrl+8"
      },
      {
        action: "tab_9",
        label: "Switch to tab 9",
        default: "Ctrl+9"
      }
    ],
    settings: [
      {
        key: "h_startup",
        type: "heading",
        label: "At start"
      },
      {
        key: "on_startup",
        type: "select",
        label: "On startup",
        description: "Which tabs open when Yapfast starts: one tab with the open conversation, the tabs of the last session, or the start set saved from a tab's menu (Save open tabs as the start set).",
        default: "nothing",
        options: [
          {
            value: "nothing",
            label: "The open conversation"
          },
          {
            value: "remember",
            label: "Last session's tabs"
          },
          {
            value: "preset",
            label: "The saved start set"
          }
        ]
      },
      {
        key: "h_look",
        type: "heading",
        label: "Look"
      },
      {
        key: "tab_bar_position",
        type: "select",
        label: "Where to show the tab bar",
        default: "top",
        options: [
          {
            value: "top",
            label: "Top"
          },
          {
            value: "bottom",
            label: "Bottom"
          }
        ]
      },
      {
        key: "show_tab_bar",
        type: "bool",
        label: "Show the tab bar",
        description: "Off, the tabs are kept but not drawn; the keybinds still work.",
        default: !0
      },
      {
        key: "show_bookmark_bar",
        type: "bool",
        label: "Show the bookmark bar",
        default: !0
      },
      {
        key: "wider_tabs_and_bookmarks",
        type: "bool",
        label: "Wider tabs and bookmarks",
        description: "Extend the length of tabs and bookmarks for larger monitors.",
        default: !1
      },
      {
        key: "tab_width_scale",
        type: "slider",
        label: "Tab width",
        description: "In percent of the usual width.",
        default: 100,
        min: 50,
        max: 200,
        step: 5
      },
      {
        key: "open_new_tabs_in_compact_mode",
        type: "bool",
        label: "Open new tabs in compact mode",
        description: "A compact tab is its icon alone; Compact in a tab's menu switches one.",
        default: !1
      },
      {
        key: "compact_auto_expand_selected",
        type: "bool",
        label: "Expand a compact tab while it is selected",
        description: "The selected tab shows its full channel name even when compact.",
        default: !0
      },
      {
        key: "show_tab_numbers",
        type: "bool",
        label: "Show tab numbers",
        description: "Numbered badges on the first nine tabs, for the Ctrl+1 to 9 keybinds.",
        default: !1
      },
      {
        key: "tab_number_position",
        type: "select",
        label: "Where the number goes",
        default: "left",
        options: [
          {
            value: "left",
            label: "Left, before the icon"
          },
          {
            value: "right",
            label: "Right, after the name"
          }
        ],
        when: {
          show: {
            setting: "show_tab_numbers",
            is: !0
          }
        }
      },
      {
        key: "h_badges",
        type: "heading",
        label: "Badges"
      },
      {
        key: "show_tab_unread_badges",
        type: "bool",
        label: "Unread dot on tabs",
        default: !0
      },
      {
        key: "show_tab_mention_badges",
        type: "bool",
        label: "Mention count on tabs",
        default: !0
      },
      {
        key: "show_active_tab_unread_badges",
        type: "bool",
        label: "Unread dot on the selected tab",
        default: !0
      },
      {
        key: "show_active_tab_mention_badges",
        type: "bool",
        label: "Mention count on the selected tab",
        default: !0
      },
      {
        key: "bookmark_notification_dot",
        type: "bool",
        label: "Unread dot on bookmarks",
        default: !0
      },
      {
        key: "show_fav_mention_badges",
        type: "bool",
        label: "Mention count on bookmarks",
        default: !0
      },
      {
        key: "h_behaviour",
        type: "heading",
        label: "Behaviour"
      },
      {
        key: "switch_to_existing_tab",
        type: "bool",
        label: "Switch to an existing tab",
        description: "Switch to the tab if one already shows the channel you open from the sidebar.",
        default: !1
      },
      {
        key: "create_new_tab_if_not_exists",
        type: "bool",
        label: "Open a new tab for each channel",
        description: "Create a new tab if none shows the channel you open; off, the current tab follows you.",
        default: !1
      },
      {
        key: "enable_rapid_navigation",
        type: "bool",
        label: "Rapid navigation",
        description: "Quickly moving between channels replaces the current tab instead of opening new ones.",
        default: !1,
        when: {
          show: {
            setting: "create_new_tab_if_not_exists",
            is: !0
          }
        }
      },
      {
        key: "rapid_navigation_threshold",
        type: "slider",
        label: "Rapid navigation window",
        description: "Seconds within which a new channel replaces the current tab.",
        default: 3,
        min: 1,
        max: 60,
        step: 1,
        when: {
          show: {
            setting: "enable_rapid_navigation",
            is: !0
          }
        }
      },
      {
        key: "one_tab_per_server",
        type: "bool",
        label: "One tab per server",
        description: "Opening another channel of a server reuses that server's tab.",
        default: !1
      },
      {
        key: "max_open_tabs",
        type: "slider",
        label: "Most open tabs",
        description: "0 is no limit; past the limit a new tab replaces the current one.",
        default: 0,
        min: 0,
        max: 20,
        step: 1
      },
      {
        key: "open_in_new_tab_auto_switch",
        type: "bool",
        label: "Switch to a tab opened from a menu",
        description: "Open in new tab switches to the new tab at once.",
        default: !0
      },
      {
        key: "always_focus_new_tabs",
        type: "bool",
        label: "Switch to a tab opened with the plus button or the new tab key",
        default: !0
      },
      {
        key: "bookmarks_independent_from_tabs",
        type: "bool",
        label: "Bookmarks open apart from the tabs",
        description: "A bookmark opens its channel without changing the tabs; off, it opens in the current tab.",
        default: !0
      },
      {
        key: "h_keys",
        type: "heading",
        label: "Keys",
        description: "The keys themselves are in Settings, Keybinds."
      },
      {
        key: "enable_number_key_switching",
        type: "bool",
        label: "Ctrl+1 to 9 switch tabs",
        default: !0
      },
      {
        key: "number_key_switch_count",
        type: "slider",
        label: "How many tabs the number keys reach",
        default: 3,
        min: 1,
        max: 9,
        step: 1,
        when: {
          show: {
            setting: "enable_number_key_switching",
            is: !0
          }
        }
      },
      {
        key: "enable_close_tab_shortcut",
        type: "bool",
        label: "Ctrl+W closes the tab",
        default: !0
      },
      {
        key: "enable_new_tab_shortcut",
        type: "bool",
        label: "Ctrl+T opens a tab",
        default: !0
      },
      {
        key: "enable_tab_cycle_shortcut",
        type: "bool",
        label: "Ctrl+Tab cycles tabs",
        default: !0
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
  var get_mut = get;
  var first = (x) => x?.[0], last = (x) => x instanceof Sequence ? x.values.at(-1) : x?.$last ? x.$last() : x?.at(-1);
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
  function drain(x, r) {
    let a = r.values ?? [];
    return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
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
  function match_indices(x, p) {
    let a = [];
    for (let i = 0;i < x.length; ) {
      let j = find(x.slice(i), p);
      if (j == null)
        break;
      let s = typeof p === "string" ? p : x[i + j];
      a.push([i + j, s]), i += j + Math.max(s.length, 1);
    }
    return iter(a);
  }
  var matches = (x, p) => map(match_indices(x, p), (pair) => pair[1]);
  var io_set_tabs = (strip) => call("ui.set_tabs", strip), io_clear_tabs = () => call("ui.clear_tabs", {});
  var io_open_room = (room) => call("discord.open_room", { room }), io_mark_read = (room) => call("discord.mark_read", { room });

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
  function cell(kind, text1) {
    return { kind, text: clip(text1, 4000) };
  }
  function muted(text3) {
    return cell("muted", text3);
  }
  function button(id, text7) {
    return { kind: "button", id, text: clip(text7, 64) };
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function button_kind(id, text26, kind) {
    return { kind: "button", id, text: clip(text26, 64), variant: kind };
  }
  function primary(id, text27) {
    return button_kind(id, text27, "primary");
  }
  function secondary(id, text28) {
    return button_kind(id, text28, "secondary");
  }
  function danger(id, text29) {
    return button_kind(id, text29, "danger");
  }
  function ghost(id, text30) {
    return button_kind(id, text30, "ghost");
  }
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function title(text35) {
    return cell("title", text35);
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
  function clear_slot(slot) {
    post("ui.clear_slot", { slot });
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/channel-tabs/main.js
  var OPEN_TABS = "open_tabs", OPEN_INDEX = "open_index", TAB_SET = "tab_set", BOOKMARKS = "bookmarks", CLOSED_KEPT = 32, TAB = "t", BOOKMARK = "b";
  function now_ms2() {
    return now_ms();
  }
  function room_of_target(target) {
    return starts_with(target, "discord:") && matches(target, ":").count() >= 2 ? (() => target)() : void 0;
  }
  function tab_id(strip_id) {
    try {
      return ok(parse(requireValue(strip_prefix(strip_id, TAB))));
    } catch (error) {
      return propagate(error);
    }
  }
  function bookmark_at(strip_id) {
    try {
      let rest = requireValue(strip_prefix(strip_id, BOOKMARK)), parts = split(rest, "."), index = requireValue(ok(parse(requireValue(parts.next())))), inner = and_then(parts.next(), (part) => ok(parse(part)));
      return [index, inner];
    } catch (error) {
      return propagate(error);
    }
  }
  function open_room(room) {
    io_open_room(room);
  }
  function mark_read(room) {
    io_mark_read(room);
  }

  class TabState {
    id = 0;
    room = "";
    compact = !1;
  }

  class Bookmark {
    toJSON() {
      let result = { ...this };
      if (this.colour == null)
        delete result.colour;
      if (is_empty(this.items))
        delete result.items;
      return result;
    }
    room = "";
    name = "";
    colour = void 0;
    items = [];
    $is_folder() {
      return is_empty(this.room);
    }
  }

  class RoomInfo {
    name = "";
    dm = !1;
    server = void 0;
  }

  class ChannelTabs {
    host = new Host;
    tabs = [];
    open = void 0;
    history = [];
    closed = [];
    bookmarks = [];
    rooms = Object.create(null);
    next_id = 0;
    current = "";
    navigating = void 0;
    viewing_bookmark = !1;
    last_switch_ms = 0;
    restored = !1;
    folder_open = void 0;
    editing = void 0;
    edit_name = "";
    $setting_on(key) {
      return this.host.boolean(key);
    }
    $startup() {
      return this.host.string("on_startup");
    }
    $max_tabs() {
      return integer(Math.max(this.host.integer("max_open_tabs"), 0));
    }
    $info(room) {
      return clone(get(this.rooms, room)) ?? "";
    }
    $label(room) {
      let info = this.$info(room);
      if (is_empty(info.name))
        return "Unknown channel";
      else
        return info.name;
    }
    $server_of(room) {
      return and_then(get(this.rooms, room), (info) => clone(info.server));
    }
    $read_rooms(answer) {
      let value1 = answer;
      if (!(has(value1, "ok") && Array.isArray(value1.ok)))
        return;
      let rooms = value1.ok;
      for (let item2 of items(rooms)) {
        let room = item2, value3 = as_str(room?.id);
        if (value3 == null)
          continue;
        let id = value3;
        insert(this.rooms, id, Object.assign(new RoomInfo, {
          name: as_str(room?.name) ?? "",
          dm: as_bool(room?.dm) ?? !1,
          server: map(as_str(room?.server), to_owned)
        }));
      }
    }
    $read_room_view(room) {
      let value4, id;
      if ((value4 = as_str(room?.id), value4 != null) && (id = value4, !0))
        insert(this.rooms, id, Object.assign(new RoomInfo, {
          name: as_str(room?.name) ?? "",
          dm: as_bool(room?.dm) ?? !1,
          server: map(as_str(room?.server), to_owned)
        }));
    }
    $ask_rooms() {
      let answer = this.host.ask("rooms.list", { limit: 400 }, "rooms");
      if (answer != null)
        this.$read_rooms(answer);
    }
    $tab_index(id) {
      return iter(this.tabs).position((tab) => equal(tab.id, id));
    }
    $open_tab() {
      return and_then(this.open, (id) => find(iter(this.tabs), (tab) => equal(tab.id, id)));
    }
    $gen_id() {
      return this.next_id += 1, this.next_id;
    }
    $create_tab(room, switch_, compact, bypass_one) {
      let compact6 = otherwise(compact, () => this.$setting_on("open_new_tabs_in_compact_mode")), server = this.$server_of(room);
      {
        let value7, server8, value9, existing;
        if (!bypass_one && this.$setting_on("one_tab_per_server") && (value7 = server, value7 != null) && (server8 = value7, !0) && (value9 = iter(this.tabs).position((tab) => equal(this.$server_of(tab.room), as_str(server8))), value9 != null) && (existing = value9, !0)) {
          this.tabs[existing].room = room, this.tabs[existing].compact = compact6;
          let id = this.tabs[existing].id;
          if (switch_)
            this.$move_to_tab(id);
          this.$save();
          return;
        }
      }
      let most = this.$max_tabs();
      if (most > 0 && len(this.tabs) >= most) {
        {
          let value10, index;
          if ((value10 = and_then(this.open, (id) => this.$tab_index(id)), value10 != null) && (index = value10, !0)) {
            this.tabs[index].room = room, this.tabs[index].compact = compact6;
            let id = this.tabs[index].id;
            if (!switch_)
              this.$move_to_tab(id);
          }
        }
        this.$save();
        return;
      }
      let id = this.$gen_id();
      if (this.tabs = append(this.tabs, Object.assign(new TabState, { id, room, compact: compact6 })), switch_)
        this.$move_to_tab(id);
      this.$save();
    }
    $move_to_tab(id) {
      let value11 = clone(find(iter(this.tabs), (tab) => equal(tab.id, id)));
      if (value11 == null)
        return;
      let tab = value11;
      if (this.viewing_bookmark = !1, this.open = id, retain(this.history, (held) => !equal(held, id)), this.history = append(this.history, id), !equal(tab.room, this.current))
        this.navigating = clone(tab.room), open_room(tab.room);
      this.$draw();
    }
    $close_tab(id) {
      if (len(this.tabs) <= 1)
        return;
      let value12 = this.$tab_index(id);
      if (value12 == null)
        return;
      let index = value12, closed = remove(this.tabs, index);
      if (this.$remember_closed(closed), retain(this.history, (held) => !equal(held, id)), equal(this.open, id)) {
        let next = otherwise(find(iter(this.history).rev(), (held) => this.$tab_index(held) != null), () => {
          let fallback13;
          if (index < len(this.tabs))
            fallback13 = index;
          else
            fallback13 = 0;
          return this.tabs[fallback13].id;
        });
        this.$move_to_tab(next);
      }
      this.$save();
    }
    $remember_closed(tab) {
      if (this.closed = append(this.closed, tab), len(this.closed) > CLOSED_KEPT)
        remove(this.closed, 0);
    }
    $close_others(id) {
      let value14 = clone(find(iter(this.tabs), (tab) => equal(tab.id, id)));
      if (value14 == null)
        return;
      let kept = value14, removed = collect(filter(drain(this.tabs, range(0, void 0)), (tab) => !equal(tab.id, id)));
      for (let item15 of items(iter(removed).rev())) {
        let tab = item15;
        this.$remember_closed(tab);
      }
      this.tabs = append(this.tabs, kept), this.history = clear(this.history), this.$move_to_tab(id), this.$save();
    }
    $close_right(id) {
      let value16 = this.$tab_index(id);
      if (value16 == null)
        return;
      let index = value16, removed = collect(drain(this.tabs, range(index + 1, void 0)));
      for (let item17 of items(iter(removed).rev())) {
        let tab = item17;
        this.$remember_closed(tab);
      }
      if (!is_some_and(this.open, (open) => this.$tab_index(open) != null)) {
        let last2 = map(last(this.tabs), (tab) => tab.id);
        {
          let last19 = last2;
          if (last19 != null)
            this.$move_to_tab(last19);
        }
      }
      this.$save();
    }
    $close_left(id) {
      let value20 = this.$tab_index(id);
      if (value20 == null)
        return;
      let index = value20, removed = collect(drain(this.tabs, range(0, index)));
      for (let item21 of items(iter(removed).rev())) {
        let tab = item21;
        this.$remember_closed(tab);
      }
      if (!is_some_and(this.open, (open) => this.$tab_index(open) != null)) {
        let first2 = map(first(this.tabs), (tab) => tab.id);
        {
          let first23 = first2;
          if (first23 != null)
            this.$move_to_tab(first23);
        }
      }
      this.$save();
    }
    $reopen_closed() {
      let value24 = this.closed.pop();
      if (value24 == null) {
        toast("No closed tab to reopen");
        return;
      }
      let tab = value24;
      this.$create_tab(tab.room, !0, tab.compact, !1);
    }
    $toggle_compact(id) {
      let index = this.$tab_index(id);
      if (index != null)
        this.tabs[index].compact = !this.tabs[index].compact, this.$save();
    }
    $reorder(id, to) {
      let value26 = this.$tab_index(id);
      if (value26 == null)
        return;
      let from = value26, tab = remove(this.tabs, from), to27 = Math.min(to, len(this.tabs));
      insert(this.tabs, to27, tab), this.$save();
    }
    $cycle(forward) {
      if (is_empty(this.tabs))
        return;
      let at = and_then(this.open, (id) => this.$tab_index(id)) ?? 0, next28;
      if (forward)
        next28 = (at + 1) % len(this.tabs);
      else
        next28 = (at + len(this.tabs) - 1) % len(this.tabs);
      let id = this.tabs[next28].id;
      this.$move_to_tab(id);
    }
    $channel_switched(room) {
      if (this.viewing_bookmark && this.$setting_on("bookmarks_independent_from_tabs"))
        return;
      this.viewing_bookmark = !1;
      let existing = map(find(iter(this.tabs), (tab) => equal(tab.room, room)), (tab) => tab.id);
      {
        let value29, id;
        if (this.$setting_on("switch_to_existing_tab") && (value29 = existing, value29 != null) && (id = value29, !0)) {
          this.open = id, retain(this.history, (held) => !equal(held, id)), this.history = append(this.history, id), this.$save();
          return;
        }
      }
      if (this.$setting_on("create_new_tab_if_not_exists")) {
        let now = now_ms2(), window_ms = integer(Math.max(this.host.number("rapid_navigation_threshold"), 1) * 1000), rapid = saturating_sub(now, this.last_switch_ms) < window_ms;
        this.last_switch_ms = now;
        {
          let value30, index;
          if (rapid && this.$setting_on("enable_rapid_navigation") && (value30 = and_then(this.open, (id) => this.$tab_index(id)), value30 != null) && (index = value30, !0) && !equal(this.tabs[index].room, room)) {
            this.tabs[index].room = room, this.$save();
            return;
          }
        }
        if (existing == null)
          this.$create_tab(room, !0, void 0, !1);
        else {
          let id = existing;
          if (id != null)
            this.open = id, this.$save();
        }
        return;
      }
      {
        let value32, index;
        if ((value32 = and_then(this.open, (id) => this.$tab_index(id)), value32 != null) && (index = value32, !0)) {
          if (!equal(this.tabs[index].room, room))
            this.tabs[index].room = room, this.$save();
        } else
          this.$create_tab(room, !0, void 0, !1);
      }
    }
    $restore() {
      if (this.restored || is_empty(this.current))
        return;
      this.restored = !0, this.closed = clear(this.closed), this.history = clear(this.history);
      {
        let value33 = as_str(this.$startup());
        if (value33 === "remember") {
          let saved = this.host.get(OPEN_TABS) ?? [], index = this.host.get(OPEN_INDEX) ?? 0;
          if (is_empty(saved))
            toast("Channel Tabs: no saved tabs to restore");
          else {
            for (let item34 of items(saved)) {
              let tab = item34;
              this.$create_tab(tab.room, !1, tab.compact, !0);
            }
            this.open = map(get(this.tabs, index) ?? first(this.tabs), (tab) => tab.id);
          }
        } else if (value33 === "preset") {
          let set = this.host.get(TAB_SET) ?? [];
          for (let item35 of items(set)) {
            let tab = item35;
            this.$create_tab(tab.room, !1, tab.compact, !0);
          }
          this.open = map(first(this.tabs), (tab) => tab.id);
        }
      }
      if (is_empty(this.tabs)) {
        let current = clone(this.current);
        this.$create_tab(current, !1, void 0, !0), this.open = map(first(this.tabs), (tab) => tab.id);
      }
      {
        let id = this.open;
        if (id != null)
          this.$move_to_tab(id);
      }
      this.$save();
    }
    $save() {
      let tabs = clone(this.tabs), index = and_then(this.open, (id) => this.$tab_index(id)) ?? 0;
      this.host.put(OPEN_TABS, tabs), this.host.put(OPEN_INDEX, index), this.$draw();
    }
    $save_set() {
      let tabs = clone(this.tabs);
      this.host.put(TAB_SET, tabs), toast(`Saved ${len(tabs)} tab(s) as the start set`);
    }
    $save_bookmarks() {
      let bookmarks = clone(this.bookmarks);
      this.host.put(BOOKMARKS, bookmarks), this.$draw();
    }
    $add_bookmark(room) {
      let name = this.$label(room);
      this.bookmarks = append(this.bookmarks, Object.assign(new Bookmark, { room, name })), toast("Bookmarked"), this.$save_bookmarks();
    }
    $bookmark_mut(at) {
      try {
        let value37 = at, index = value37[0], inner = value37[1], bookmark = requireValue(get_mut(this.bookmarks, index));
        {
          let value38 = inner;
          if (value38 != null) {
            let inner39 = value38;
            return get_mut(bookmark.items, inner39);
          } else if (value38 == null)
            return bookmark;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $bookmark(at) {
      try {
        let value40 = at, index = value40[0], inner = value40[1], bookmark = requireValue(get(this.bookmarks, index));
        {
          let value41 = inner;
          if (value41 != null) {
            let inner42 = value41;
            return get(bookmark.items, inner42);
          } else if (value41 == null)
            return bookmark;
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $open_bookmark(at) {
      let value43 = clone(this.$bookmark(at));
      if (value43 == null)
        return;
      let bookmark = value43;
      if (bookmark.$is_folder()) {
        this.folder_open = at[0], this.$draw_folder();
        return;
      }
      if (this.$setting_on("bookmarks_independent_from_tabs")) {
        if (this.viewing_bookmark = !0, this.navigating = clone(bookmark.room), !equal(bookmark.room, this.current))
          open_room(bookmark.room);
        this.$draw();
      } else
        this.$channel_switched(clone(bookmark.room));
    }
    $delete_bookmark(at) {
      {
        let value44 = at;
        if (value44[1] != null) {
          let index = value44[0], inner = value44[1], value45, folder;
          if ((value45 = get_mut(this.bookmarks, index), value45 != null) && (folder = value45, !0) && inner < len(folder.items))
            remove(folder.items, inner);
        } else if (value44[1] == null) {
          let index = value44[0];
          if (index < len(this.bookmarks))
            remove(this.bookmarks, index);
        }
      }
      this.$save_bookmarks();
    }
    $draw_edit() {
      let value46 = this.editing;
      if (value46 == null)
        return;
      let at = value46, value47 = this.$bookmark(at);
      if (value47 == null)
        return;
      let bookmark = value47, what48;
      if (bookmark.$is_folder())
        what48 = "folder";
      else
        what48 = "bookmark";
      let rows = [
        row([title(`Edit ${what48}`)]),
        row([input("name", "Name", this.edit_name)])
      ];
      if (!bookmark.$is_folder())
        rows = append(rows, row([muted(`Opens ${this.$label(bookmark.room)}`)]));
      let buttons = [danger("delete", "Delete")];
      if (!bookmark.$is_folder() && at[1] == null)
        buttons = append(buttons, secondary("to_folder", "Put in a new folder"));
      buttons = append(buttons, primary("save", "Save")), rows = append(rows, end_buttons(buttons)), dialog(tree(rows));
    }
    $draw_folder() {
      let value49 = this.folder_open;
      if (value49 == null)
        return;
      let index = value49, value50 = get(this.bookmarks, index);
      if (value50 == null)
        return;
      let folder = value50, rows = [
        row([
          title((() => {
            if (is_empty(folder.name))
              return "Folder";
            else
              return as_str(folder.name);
          })())
        ])
      ];
      if (is_empty(folder.items))
        rows = append(rows, row([
          muted("No bookmarks in this folder yet. Bookmark a tab, then edit the bookmark to move it here.")
        ]));
      for (let item51 of items(iter(folder.items).enumerate())) {
        let inner = item51[0], bookmark = item51[1];
        rows = append(rows, row([button(`open.${inner}`, bookmark.name), ghost(`edit.${inner}`, "Edit")]));
      }
      rows = append(rows, end_buttons([secondary("rename", "Rename folder"), primary("close", "Close")])), dialog(tree(rows));
    }
    $dialog_act(id, value) {
      if (equal(id, "name")) {
        this.edit_name = value;
        return;
      }
      {
        let at = this.editing;
        if (at != null) {
          {
            let value53 = id;
            if (value53 === "save") {
              let name = this.edit_name.trim();
              {
                let bookmark = this.$bookmark_mut(at);
                if (bookmark != null) {
                  if (!is_empty(name))
                    bookmark.name = name;
                }
              }
              this.editing = void 0, clear_slot("dialog"), this.$save_bookmarks();
            } else if (value53 === "delete")
              this.editing = void 0, clear_slot("dialog"), this.$delete_bookmark(at);
            else if (value53 === "to_folder") {
              {
                let value55, index;
                if ((value55 = at, value55[1] == null) && (index = value55[0], !0) && index < len(this.bookmarks)) {
                  let bookmark = remove(this.bookmarks, index), name = this.edit_name.trim();
                  insert(this.bookmarks, index, Object.assign(new Bookmark, {
                    room: "",
                    name: (() => {
                      if (is_empty(name))
                        return "Folder";
                      else
                        return name;
                    })(),
                    colour: void 0,
                    items: [bookmark]
                  }));
                }
              }
              this.editing = void 0, clear_slot("dialog"), this.$save_bookmarks();
            }
          }
          return;
        }
      }
      {
        let index = this.folder_open;
        if (index != null) {
          let value57 = id;
          if (value57 === "close")
            this.folder_open = void 0, clear_slot("dialog");
          else if (value57 === "rename")
            this.folder_open = void 0, this.edit_name = map(get(this.bookmarks, index), (folder) => clone(folder.name)) ?? "", this.editing = [index, void 0], this.$draw_edit();
          else {
            let other = value57, value58, inner;
            if ((value58 = and_then(strip_prefix(other, "open."), (n) => ok(parse(n))), value58 != null) && (inner = value58, !0))
              this.folder_open = void 0, clear_slot("dialog"), this.$open_bookmark([index, inner]);
            else {
              let value59, inner;
              if ((value59 = and_then(strip_prefix(other, "edit."), (n) => ok(parse(n))), value59 != null) && (inner = value59, !0))
                this.folder_open = void 0, this.edit_name = map(this.$bookmark([index, inner]), (bookmark) => clone(bookmark.name)) ?? "", this.editing = [index, inner], this.$draw_edit();
            }
          }
        }
      }
    }
    $draw() {
      if (!this.$setting_on("show_tab_bar")) {
        io_clear_tabs();
        return;
      }
      let unread_tabs = this.$setting_on("show_tab_unread_badges"), mentions_tabs = this.$setting_on("show_tab_mention_badges"), unread_active = this.$setting_on("show_active_tab_unread_badges"), mentions_active = this.$setting_on("show_active_tab_mention_badges"), expand_selected = this.$setting_on("compact_auto_expand_selected"), tabs = collect(map(iter(this.tabs), (tab) => {
        let active = equal(this.open, tab.id) && !this.viewing_bookmark, unread60;
        if (active)
          unread60 = unread_active;
        else
          unread60 = unread_tabs;
        let mentions61;
        if (active)
          mentions61 = mentions_active;
        else
          mentions61 = mentions_tabs;
        return Object.assign({}, {
          id: `${TAB}${tab.id}`,
          label: this.$label(tab.room),
          room: clone(tab.room),
          compact: tab.compact && !(active && expand_selected),
          active,
          unread: !unread60 ? !1 : void 0,
          mentions: !mentions61 ? 0 : void 0
        });
      })), bookmarks62;
      if (this.$setting_on("show_bookmark_bar")) {
        let dot = this.$setting_on("bookmark_notification_dot"), pills = this.$setting_on("show_fav_mention_badges");
        bookmarks62 = collect(map(iter(this.bookmarks).enumerate(), (arg63) => {
          let index = arg63[0], bookmark = arg63[1];
          if (bookmark.$is_folder())
            return Object.assign({}, {
              id: `${BOOKMARK}${index}`,
              label: clone(bookmark.name),
              icon: "folder",
              tooltip: `${len(bookmark.items)} bookmark(s)`,
              colour: clone(bookmark.colour)
            });
          else
            return Object.assign({}, {
              id: `${BOOKMARK}${index}`,
              label: clone(bookmark.name),
              room: clone(bookmark.room),
              unread: !dot ? !1 : void 0,
              mentions: !pills ? 0 : void 0
            });
        }));
      } else
        bookmarks62 = [];
      let width = integer(clamp(this.host.integer("tab_width_scale"), 50, 200));
      if (this.$setting_on("wider_tabs_and_bookmarks"))
        width = integer(Math.min(Math.trunc(Number(width) * 4 / 3), 200));
      let numbers64;
      if (this.$setting_on("show_tab_numbers"))
        numbers64 = this.host.string("tab_number_position");
      else
        numbers64 = "none";
      let strip = {
        tabs,
        bookmarks: bookmarks62,
        position: this.host.string("tab_bar_position"),
        add_button: !0,
        close_buttons: !0,
        numbers: numbers64,
        opens_rooms: !0,
        width_percent: width
      };
      io_set_tabs(strip);
    }
    $tab_menu(action, target) {
      {
        let at = bookmark_at(target);
        if (at != null) {
          {
            let value66 = action;
            if (value66 === "tab_read") {
              let value67, room;
              if ((value67 = filter(map(this.$bookmark(at), (bookmark) => clone(bookmark.room)), (room) => !is_empty(room)), value67 != null) && (room = value67, !0))
                mark_read(room);
            } else if (value66 === "tab_bookmark")
              this.edit_name = map(this.$bookmark(at), (bookmark) => clone(bookmark.name)) ?? "", this.editing = at, this.$draw_edit();
            else if (value66 === "tab_close")
              this.$delete_bookmark(at);
            else if (value66 === "tab_reopen")
              this.$reopen_closed();
            else if (value66 === "tab_save_set")
              this.$save_set();
            else
              toast("That is a bookmark: edit or remove it from its menu");
          }
          return;
        }
      }
      let value68 = tab_id(target);
      if (value68 == null)
        return;
      let id = value68;
      {
        let value69 = action;
        if (value69 === "tab_read") {
          let value70, room;
          if ((value70 = map(find(iter(this.tabs), (tab) => equal(tab.id, id)), (tab) => clone(tab.room)), value70 != null) && (room = value70, !0))
            mark_read(room);
        } else if (value69 === "tab_compact")
          this.$toggle_compact(id);
        else if (value69 === "tab_bookmark") {
          let value71, room;
          if ((value71 = map(find(iter(this.tabs), (tab) => equal(tab.id, id)), (tab) => clone(tab.room)), value71 != null) && (room = value71, !0))
            this.$add_bookmark(room);
        } else if (value69 === "tab_close")
          this.$close_tab(id);
        else if (value69 === "tab_close_others")
          this.$close_others(id);
        else if (value69 === "tab_close_right")
          this.$close_right(id);
        else if (value69 === "tab_close_left")
          this.$close_left(id);
        else if (value69 === "tab_reopen")
          this.$reopen_closed();
        else if (value69 === "tab_save_set")
          this.$save_set();
      }
    }
    $keybind(action) {
      let value72 = action;
      if (value72 === "close_tab" && (() => this.$setting_on("enable_close_tab_shortcut"))()) {
        let id = this.open;
        if (id != null)
          this.$close_tab(id);
      } else if (value72 === "new_tab" && (() => this.$setting_on("enable_new_tab_shortcut"))()) {
        let current = clone(this.current), switch_ = this.$setting_on("always_focus_new_tabs");
        this.$create_tab(current, switch_, void 0, !1);
      } else if (value72 === "next_tab" && (() => this.$setting_on("enable_tab_cycle_shortcut"))())
        this.$cycle(!0);
      else if (value72 === "previous_tab" && (() => this.$setting_on("enable_tab_cycle_shortcut"))())
        this.$cycle(!1);
      else if (value72 === "reopen_tab")
        this.$reopen_closed();
      else {
        let other = value72, value74, number, value75, tab;
        if ((value74 = and_then(strip_prefix(other, "tab_"), (n) => ok(parse(n))), value74 != null) && (number = value74, !0) && this.$setting_on("enable_number_key_switching") && number >= 1 && number <= integer(clamp(this.host.integer("number_key_switch_count"), 1, 9)) && (value75 = get(this.tabs, number - 1), value75 != null) && (tab = value75, !0)) {
          let id = tab.id;
          this.$move_to_tab(id);
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.bookmarks = this.host.get(BOOKMARKS) ?? [];
      let saved = this.host.get(OPEN_TABS) ?? [], set = this.host.get(TAB_SET) ?? [];
      this.next_id = map(iter(saved).chain(iter(set)), (tab) => tab.id).max() ?? 0, this.$ask_rooms();
      {
        let value76, room;
        if ((value76 = this.host.ask("rooms.selected", {}, "selected"), value76 != null && has(value76, "ok")) && (room = value76.ok, !0))
          this.$read_room_view(room), this.current = as_str(room?.id) ?? "";
      }
      this.$restore(), this.$draw();
      return;
    }
    $deactivate(_ctx) {
      io_clear_tabs();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item77 of items(answers.replies)) {
        let tag = item77[0], reply = item77[1];
        {
          let value78 = as_str(tag);
          if (value78 === "rooms")
            this.$read_rooms(reply), this.$draw();
          else if (value78 === "selected") {
            let value79, room;
            if ((value79 = reply, has(value79, "ok")) && (room = value79.ok, !0))
              this.$read_room_view(room), this.current = as_str(room?.id) ?? "", this.$restore();
          }
        }
      }
      if (answers.touched())
        this.$draw();
    }
    $event(_ctx, event) {
      {
        let value80;
        if (value80 = event, value80?.kind === "room_selected") {
          let payload = clone(event.payload);
          this.$read_room_view(payload);
          let room = as_str(payload?.id) ?? "";
          if (is_empty(room))
            return;
          let first = is_empty(this.current);
          if (this.current = clone(room), first || !this.restored) {
            this.$restore();
            return;
          }
          if (equal(take(this.navigating, (v) => this.navigating = void 0), as_str(room))) {
            this.$draw();
            return;
          }
          this.$channel_switched(room), this.$draw();
        }
      }
      return;
    }
    $input(_ctx, input) {
      let value81 = input;
      if (value81?.kind === "tab_select") {
        let id = value81.id;
        if (value81.bookmark) {
          let at = bookmark_at(id);
          if (at != null)
            this.$open_bookmark(at);
        } else {
          let tab = tab_id(id);
          if (tab != null) {
            {
              let value84, room;
              if ((value84 = map(find(iter(this.tabs), (held) => equal(held.id, tab)), (held) => clone(held.room)), value84 != null) && (room = value84, !0))
                this.navigating = room;
            }
            this.$move_to_tab(tab), this.$save();
          }
        }
      } else if (value81?.kind === "tab_close") {
        let id = value81.id, tab = tab_id(id);
        if (tab != null)
          this.$close_tab(tab);
        else {
          let at = bookmark_at(id);
          if (at != null)
            this.$delete_bookmark(at);
        }
      } else if (value81?.kind === "tab_reorder") {
        let { id, to } = value81, tab = tab_id(id);
        if (tab != null)
          this.$reorder(tab, to);
      } else if (value81?.kind === "tab_add") {
        let current = clone(this.current), switch_ = this.$setting_on("always_focus_new_tabs");
        this.$create_tab(current, switch_, void 0, !1);
      } else if (value81?.kind === "menu" && (() => {
        let { action, target } = value81;
        return equal(action, "open_tab");
      })()) {
        let { action, target } = value81, room = room_of_target(target);
        if (room != null) {
          let switch_ = this.$setting_on("open_in_new_tab_auto_switch");
          this.$create_tab(room, switch_, void 0, !0);
        }
      } else if (value81?.kind === "menu" && (() => {
        let { action, target } = value81;
        return starts_with(action, "tab_");
      })()) {
        let { action, target } = value81;
        this.$tab_menu(action, target);
      } else if (value81?.kind === "keybind") {
        let action = value81.action;
        this.$keybind(action);
      } else if (value81?.kind === "widget" && (() => {
        let { slot, id, value } = value81;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value81;
        this.$dialog_act(id, value);
      } else if (value81?.kind === "dismissed" && (() => {
        let slot = value81.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value81.slot;
        this.editing = void 0, this.folder_open = void 0;
      }
    }
  }
  var plugin = new ChannelTabs;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    deactivate() {
      return { state: plugin.$deactivate({}) };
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
