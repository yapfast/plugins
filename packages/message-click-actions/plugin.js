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

  // packages/message-click-actions/main.js
  var exports_main = {};
  __export(exports_main, {
    Action: () => Action,
    INTRO: () => INTRO,
    Keys: () => Keys,
    MOST_EXTRA_EMOJI: () => MOST_EXTRA_EMOJI,
    MessageClickActions: () => MessageClickActions,
    REACT_GAP_MS: () => REACT_GAP_MS,
    Rule: () => Rule,
    SECTIONS: () => SECTIONS,
    Whose: () => Whose,
    after_draft: () => after_draft,
    bare: () => bare,
    emoji: () => emoji,
    is_dm: () => is_dm,
    link: () => link,
    pick: () => pick,
    quote: () => quote,
    reactions: () => reactions,
    rules: () => rules,
    second_of_two: () => second_of_two,
    waits: () => waits
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/message-click-actions/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.message-click-actions",
    name: "Message Click Actions",
    version: "1.0.1",
    description: "Click and double-click a message, with the keys you choose held, to reply, edit, react, pin, delete, quote or copy its text, raw text, link or IDs. Double-click edits your message and replies to others' by default; every other click needs keys held. Yapfast's own message keys (R, E, Delete, C, F, P, Up to edit your last) already cover the keyboard half of MessageUtilities, so this adds only the clicks. A port of Vencord's and Equicord's MessageClickActions and BetterDiscord's MessageUtilities.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/message-click-actions",
    source: "https://github.com/yapfast/plugins/tree/main/packages/message-click-actions",
    script: "plugin.js",
    activation: {
      on: [
        "startup",
        "event:message_click",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "clipboard.write",
        "keybinds",
        "messages.read",
        "messages.send",
        "servers.read"
      ]
    },
    settings: [
      {
        key: "double_click_action",
        type: "select",
        label: "On double-click (your messages)",
        description: "Vencord and Equicord: double-click edits your own message. Reveal All Spoilers' 'double' switch uses the same double-click. Copy raw text keeps <@id> mentions.",
        default: "edit",
        options: [
          {
            value: "none",
            label: "None"
          },
          {
            value: "reply",
            label: "Reply"
          },
          {
            value: "edit",
            label: "Edit (your own messages)"
          },
          {
            value: "edit_reply",
            label: "Edit yours, reply to others'"
          },
          {
            value: "react",
            label: "React with your emoji"
          },
          {
            value: "pin",
            label: "Pin or unpin"
          },
          {
            value: "delete",
            label: "Delete (no question asked)"
          },
          {
            value: "copy_text",
            label: "Copy text"
          },
          {
            value: "copy_raw",
            label: "Copy raw text"
          },
          {
            value: "copy_link",
            label: "Copy link"
          },
          {
            value: "copy_id",
            label: "Copy message ID"
          },
          {
            value: "copy_user_id",
            label: "Copy author's user ID"
          },
          {
            value: "quote",
            label: "Quote into the message box"
          }
        ]
      },
      {
        key: "double_click_others_action",
        type: "select",
        label: "On double-click (others' messages)",
        description: "Vencord and Equicord: double-click replies to theirs. Delete removes the message at once, with no question and no undo, so pick its key with care. Copy raw text keeps <@id> mentions.",
        default: "reply",
        options: [
          {
            value: "none",
            label: "None"
          },
          {
            value: "reply",
            label: "Reply"
          },
          {
            value: "edit",
            label: "Edit (your own messages)"
          },
          {
            value: "edit_reply",
            label: "Edit yours, reply to others'"
          },
          {
            value: "react",
            label: "React with your emoji"
          },
          {
            value: "pin",
            label: "Pin or unpin"
          },
          {
            value: "delete",
            label: "Delete (no question asked)"
          },
          {
            value: "copy_text",
            label: "Copy text"
          },
          {
            value: "copy_raw",
            label: "Copy raw text"
          },
          {
            value: "copy_link",
            label: "Copy link"
          },
          {
            value: "copy_id",
            label: "Copy message ID"
          },
          {
            value: "copy_user_id",
            label: "Copy author's user ID"
          },
          {
            value: "quote",
            label: "Quote into the message box"
          }
        ]
      },
      {
        key: "double_click_modifier",
        type: "select",
        label: "Keys held for a double-click",
        description: "Exactly these keys, no others. Reveal All Spoilers uses Ctrl-click, and a double-click selects a word as it does anywhere, so a key here keeps that apart.",
        default: "none",
        options: [
          {
            value: "none",
            label: "No key held"
          },
          {
            value: "shift",
            label: "Shift"
          },
          {
            value: "ctrl",
            label: "Ctrl"
          },
          {
            value: "alt",
            label: "Alt"
          },
          {
            value: "meta",
            label: "Super / Cmd"
          },
          {
            value: "ctrl+shift",
            label: "Ctrl + Shift"
          },
          {
            value: "alt+shift",
            label: "Alt + Shift"
          },
          {
            value: "ctrl+alt",
            label: "Ctrl + Alt"
          }
        ]
      },
      {
        key: "single_click_action",
        type: "select",
        label: "On a click with keys held (your messages)",
        description: "Off by default. The originals delete on Backspace-click; Yapfast can't see a held Backspace or Delete, so a modifier key stands in for it. Delete removes the message at once, with no question and no undo, so pick its key with care. Raw text keeps <@id>.",
        default: "none",
        options: [
          {
            value: "none",
            label: "None"
          },
          {
            value: "reply",
            label: "Reply"
          },
          {
            value: "edit",
            label: "Edit (your own messages)"
          },
          {
            value: "edit_reply",
            label: "Edit yours, reply to others'"
          },
          {
            value: "react",
            label: "React with your emoji"
          },
          {
            value: "pin",
            label: "Pin or unpin"
          },
          {
            value: "delete",
            label: "Delete (no question asked)"
          },
          {
            value: "copy_text",
            label: "Copy text"
          },
          {
            value: "copy_raw",
            label: "Copy raw text"
          },
          {
            value: "copy_link",
            label: "Copy link"
          },
          {
            value: "copy_id",
            label: "Copy message ID"
          },
          {
            value: "copy_user_id",
            label: "Copy author's user ID"
          },
          {
            value: "quote",
            label: "Quote into the message box"
          }
        ]
      },
      {
        key: "single_click_modifier",
        type: "select",
        label: "Keys held for that click (your messages)",
        description: "With 'No key held' every plain click on a message does the action: only pick that knowing it.",
        default: "alt",
        options: [
          {
            value: "none",
            label: "No key held"
          },
          {
            value: "shift",
            label: "Shift"
          },
          {
            value: "ctrl",
            label: "Ctrl"
          },
          {
            value: "alt",
            label: "Alt"
          },
          {
            value: "meta",
            label: "Super / Cmd"
          },
          {
            value: "ctrl+shift",
            label: "Ctrl + Shift"
          },
          {
            value: "alt+shift",
            label: "Alt + Shift"
          },
          {
            value: "ctrl+alt",
            label: "Ctrl + Alt"
          }
        ]
      },
      {
        key: "single_click_others_action",
        type: "select",
        label: "On a click with keys held (others' messages)",
        description: "Delete removes the message at once, with no question and no undo, so pick its key with care. Copy raw text keeps <@id> mentions.",
        default: "none",
        options: [
          {
            value: "none",
            label: "None"
          },
          {
            value: "reply",
            label: "Reply"
          },
          {
            value: "edit",
            label: "Edit (your own messages)"
          },
          {
            value: "edit_reply",
            label: "Edit yours, reply to others'"
          },
          {
            value: "react",
            label: "React with your emoji"
          },
          {
            value: "pin",
            label: "Pin or unpin"
          },
          {
            value: "delete",
            label: "Delete (no question asked)"
          },
          {
            value: "copy_text",
            label: "Copy text"
          },
          {
            value: "copy_raw",
            label: "Copy raw text"
          },
          {
            value: "copy_link",
            label: "Copy link"
          },
          {
            value: "copy_id",
            label: "Copy message ID"
          },
          {
            value: "copy_user_id",
            label: "Copy author's user ID"
          },
          {
            value: "quote",
            label: "Quote into the message box"
          }
        ]
      },
      {
        key: "single_click_others_modifier",
        type: "select",
        label: "Keys held for that click (others' messages)",
        description: "With 'No key held' every plain click on a message does the action.",
        default: "alt",
        options: [
          {
            value: "none",
            label: "No key held"
          },
          {
            value: "shift",
            label: "Shift"
          },
          {
            value: "ctrl",
            label: "Ctrl"
          },
          {
            value: "alt",
            label: "Alt"
          },
          {
            value: "meta",
            label: "Super / Cmd"
          },
          {
            value: "ctrl+shift",
            label: "Ctrl + Shift"
          },
          {
            value: "alt+shift",
            label: "Alt + Shift"
          },
          {
            value: "ctrl+alt",
            label: "Ctrl + Alt"
          }
        ]
      },
      {
        key: "click_timeout",
        type: "integer",
        label: "Wait to tell a click from a double-click (ms)",
        description: "Only used when a click action and a double-click action use the same keys: the click waits this long for a second one.",
        default: 300,
        min: 100,
        max: 1000
      },
      {
        key: "extra",
        type: "list",
        label: "More click actions",
        description: "Each row maps one click and keys to an action on messages of yours, of others, or both. The first row that fits wins, before the settings above. Copy raw text keeps <@id> mentions.",
        max_rows: 32,
        fields: [
          {
            key: "clicks",
            type: "select",
            label: "Click",
            default: "double",
            options: [
              {
                value: "single",
                label: "Click"
              },
              {
                value: "double",
                label: "Double-click"
              }
            ]
          },
          {
            key: "keys",
            type: "select",
            label: "Keys held",
            default: "ctrl+alt",
            options: [
              {
                value: "none",
                label: "No key held"
              },
              {
                value: "shift",
                label: "Shift"
              },
              {
                value: "ctrl",
                label: "Ctrl"
              },
              {
                value: "alt",
                label: "Alt"
              },
              {
                value: "meta",
                label: "Super / Cmd"
              },
              {
                value: "ctrl+shift",
                label: "Ctrl + Shift"
              },
              {
                value: "alt+shift",
                label: "Alt + Shift"
              },
              {
                value: "ctrl+alt",
                label: "Ctrl + Alt"
              }
            ]
          },
          {
            key: "whose",
            type: "select",
            label: "On messages",
            default: "any",
            options: [
              {
                value: "any",
                label: "Anyone's"
              },
              {
                value: "own",
                label: "Yours"
              },
              {
                value: "others",
                label: "Others'"
              }
            ]
          },
          {
            key: "action",
            type: "select",
            label: "Action",
            default: "copy_text",
            options: [
              {
                value: "none",
                label: "None"
              },
              {
                value: "reply",
                label: "Reply"
              },
              {
                value: "edit",
                label: "Edit (your own messages)"
              },
              {
                value: "edit_reply",
                label: "Edit yours, reply to others'"
              },
              {
                value: "react",
                label: "React with your emoji"
              },
              {
                value: "pin",
                label: "Pin or unpin"
              },
              {
                value: "delete",
                label: "Delete (no question asked)"
              },
              {
                value: "copy_text",
                label: "Copy text"
              },
              {
                value: "copy_raw",
                label: "Copy raw text"
              },
              {
                value: "copy_link",
                label: "Copy link"
              },
              {
                value: "copy_id",
                label: "Copy message ID"
              },
              {
                value: "copy_user_id",
                label: "Copy author's user ID"
              },
              {
                value: "quote",
                label: "Quote into the message box"
              }
            ]
          },
          {
            key: "on",
            type: "bool",
            label: "On",
            default: !0
          }
        ]
      },
      {
        key: "react_emoji",
        type: "string",
        label: "Emoji for React",
        description: "A character, or a custom emoji as name:id. Reacting again takes yours back, as Discord's own click does.",
        default: "💀",
        max_length: 64
      },
      {
        key: "add_additional_reacts",
        type: "bool",
        label: "Also add more emoji",
        default: !1
      },
      {
        key: "additional_react_emojis",
        type: "string",
        label: "More emoji",
        description: "Separated by spaces or commas. At most 4 land: Yapfast lets a plugin react five times in ten seconds, so the rest are left out. They are only added, never taken back.",
        default: "",
        max_length: 400,
        when: {
          show: {
            setting: "add_additional_reacts",
            is: !0
          }
        }
      },
      {
        key: "quote_with_reply",
        type: "bool",
        label: "Quote also replies",
        description: "Quote writes the message into the message box with > before each line and starts a reply to it, without a ping.",
        default: !0
      },
      {
        key: "disable_in_dms",
        type: "bool",
        label: "Not in direct messages",
        default: !1
      },
      {
        key: "toasts",
        type: "bool",
        label: "Say what was done",
        description: "A short toast after a copy, a pin or unpin and a delete. Reply, edit, react and quote show for themselves.",
        default: !0
      }
    ],
    keybinds: [
      {
        action: "clear_draft",
        label: "Clear the message box"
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
  var iter_once = (x) => new Sequence([x]), collect = (x) => [...x];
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
  var map = (x, fn) => x instanceof Sequence ? iter([...x].map((v) => fn(v))) : x == null || failed(x) ? x : fn(x), and_then = map, filter = (x, fn) => x instanceof Sequence ? iter([...x].filter(fn)) : x != null && fn(x) ? x : void 0;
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
  var push_back = append;
  var pop_front = (x) => x.shift();
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x)), is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x));
  var is_ascii_digit = (x) => /^\d$/.test(char(x));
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
  var starts_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i] === v) : typeof p === "string" ? x.startsWith(p) : test(p, x[0]), ends_with = (x, p) => typeof x !== "string" && typeof p !== "function" ? p.every((v, i) => x[i + x.length - p.length] === v) : typeof p === "string" ? x.endsWith(p) : test(p, x.at(-1)), strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
  function trim_start_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.startsWith(p))
        x = x.slice(p.length);
      return x;
    }
    let i = 0;
    while (i < x.length && test(p, x[i]))
      i++;
    return x.slice(i);
  }
  function trim_end_matches(x, p) {
    if (typeof p === "string" && p.length > 1) {
      while (x.endsWith(p))
        x = x.slice(0, -p.length);
      return x;
    }
    let i = x.length;
    while (i && test(p, x[i - 1]))
      i--;
    return x.slice(0, i);
  }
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
  var rsplit = (x, p) => split(x, p).rev();
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  var timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag });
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
  function field(row, key) {
    return String(row[key] ?? "");
  }
  function flag(row, key, fallback) {
    return typeof row[key] === "boolean" ? row[key] : fallback;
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
  function text(text2) {
    return cell("text", text2);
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
  function icon_text(icon, words) {
    return with_icon(text(words), icon);
  }
  function toned(cell45, tone) {
    return cell45.tone = cell_tone(tone), cell45;
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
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

  // kit/message.js
  class MessageClick {
    message = "";
    clicks = 0;
    own = !1;
    ctrl = !1;
    shift = !1;
    alt = !1;
    meta = !1;
    static read(payload) {
      return filter(Object.assign(new MessageClick, payload), (click) => !is_empty(click.message));
    }
    $double() {
      return this.clicks >= 2;
    }
    $plain() {
      return !(this.ctrl || this.shift || this.alt || this.meta);
    }
  }

  // packages/message-click-actions/main.js
  var MOST_EXTRA_EMOJI = 4, REACT_GAP_MS = 300, INTRO = `Yapfast already has keys for a message: Alt+Up steps onto one, then R replies, E edits, Delete deletes, C copies, F forwards, P pins, and Up in an empty message box edits your last. This adds the clicks. Bind a key for "Clear the message box" in Settings > Keybinds (BetterDiscord's Escape does it).`, SECTIONS = [
    ["Double-click", ["double_click_action", "double_click_others_action", "double_click_modifier"]],
    [
      "Click with keys held",
      [
        "single_click_action",
        "single_click_modifier",
        "single_click_others_action",
        "single_click_others_modifier",
        "click_timeout"
      ]
    ],
    ["More click actions", ["extra"]],
    [
      "React and quote",
      ["react_emoji", "add_additional_reacts", "additional_react_emojis", "quote_with_reply"]
    ],
    ["Where and feedback", ["disable_in_dms", "toasts"]]
  ];
  function rules(host) {
    let out = [];
    for (let item1 of items(host.rows("extra"))) {
      let row = item1;
      if (!flag(row, "on", !0))
        continue;
      {
        let value2, action;
        if ((value2 = Action.parse(field(row, "action")), value2 != null) && (action = value2, !0))
          out = append(out, Object.assign(new Rule, {
            clicks: (() => {
              if (equal(field(row, "clicks"), "single"))
                return 1;
              else
                return 2;
            })(),
            keys: Keys.parse(field(row, "keys")),
            whose: Whose.parse(field(row, "whose")),
            action
          }));
      }
    }
    let both = (out3, clicks, own, others, own_keys, others_keys) => {
      for (let item4 of items([
        [own, own_keys, "Own"],
        [others, others_keys, "Others"]
      ])) {
        let action = item4[0], keys = item4[1], whose = item4[2];
        {
          let action6 = Action.parse(host.string(action));
          if (action6 != null)
            out3 = append(out3, Object.assign(new Rule, {
              clicks,
              keys: Keys.parse(host.string(keys)),
              whose,
              action: action6
            }));
        }
      }
    };
    return both(out, 2, "double_click_action", "double_click_others_action", "double_click_modifier", "double_click_modifier"), both(out, 1, "single_click_action", "single_click_others_action", "single_click_modifier", "single_click_others_modifier"), out;
  }
  function pick(rules7, click) {
    return map(find(iter(rules7), (rule) => rule.$fits(click)), (rule) => rule.action);
  }
  function waits(rules8, click) {
    return click.clicks < 2 && iter(rules8).any((rule) => equal(rule.clicks, 2) && equal(rule.keys, Keys.of(click)) && Whose.prototype.$fits.call(rule.whose, click.own));
  }
  function second_of_two(last, click, now, window) {
    return is_some_and(last, (arg9) => {
      let message = arg9[0], at = arg9[1], keys = arg9[2];
      return equal(message, click.message) && equal(keys, Keys.of(click)) && saturating_sub(now, at) <= window;
    });
  }
  function bare(message) {
    return strip_prefix(message, "d:") ?? message;
  }
  function link(room, message) {
    try {
      let rest = requireValue(strip_prefix(room, "discord:")), value10 = requireValue(split_once(rest, ":")), guild = value10[0], channel = value10[1];
      if (is_empty(guild) || is_empty(channel))
        return;
      return `https://discord.com/channels/${guild}/${channel}/${bare(message)}`;
    } catch (error) {
      return propagate(error);
    }
  }
  function is_dm(room) {
    return starts_with(room, "discord:@me:");
  }
  function emoji(text) {
    let text11 = text.trim();
    if (is_empty(text11))
      return;
    let inner = trim_end_matches(trim_start_matches(text11, "<"), ">"), inner12 = strip_prefix(inner, ":") ?? inner, inner13;
    {
      let value14 = strip_prefix(inner12, "a:");
      if (value14 != null && (() => contains(value14, ":"))())
        inner13 = value14;
      else
        inner13 = inner12;
    }
    {
      let value15, name, id;
      if ((value15 = split_once(inner13, ":"), value15 != null) && (name = value15[0], !0) && (id = value15[1], !0) && !is_empty(name) && chars(name).all((c) => is_alphanumeric(c) || equal(c, "_") || equal(c, "-")) && !is_empty(id) && chars(id).all((c) => is_ascii_digit(c)))
        return `${name}:${id}`;
    }
    return text11;
  }
  function reactions(primary, more, extra) {
    let extra16;
    if (more)
      extra16 = extra;
    else
      extra16 = "";
    let out = [];
    for (let item17 of items(iter_once(primary).chain(split(extra16, (c) => is_whitespace(c) || equal(c, ","))))) {
      let one = item17;
      {
        let value18, one19;
        if ((value18 = emoji(one), value18 != null) && (one19 = value18, !0) && !contains(out, one19) && len(out) <= MOST_EXTRA_EMOJI)
          out = append(out, one19);
      }
    }
    return out;
  }
  function quote(body) {
    return joinText(map(lines(body), (line) => `> ${line}
`));
  }
  function after_draft(draft, text) {
    if (is_empty(draft) || ends_with(draft, `
`))
      return text;
    else
      return `
${text}`;
  }

  class Keys {
    ctrl = !1;
    shift = !1;
    alt = !1;
    meta = !1;
    static parse(word) {
      let keys = new Keys;
      for (let item20 of items(split(word, "+"))) {
        let part = item20;
        {
          let value21 = part.trim();
          if (value21 === "ctrl")
            keys.ctrl = !0;
          else if (value21 === "shift")
            keys.shift = !0;
          else if (value21 === "alt")
            keys.alt = !0;
          else if (value21 === "meta")
            keys.meta = !0;
        }
      }
      return keys;
    }
    static of(click) {
      return Object.assign(new Keys, {
        ctrl: click.ctrl,
        shift: click.shift,
        alt: click.alt,
        meta: click.meta
      });
    }
  }

  class Rule {
    clicks = 0;
    keys = new Keys;
    whose = "Any";
    action = "Reply";
    $fits(click) {
      return equal(this.clicks, Math.min(click.clicks, 2)) && equal(this.keys, Keys.of(click)) && Whose.prototype.$fits.call(this.whose, click.own);
    }
  }

  class MessageClickActions {
    host = new Host;
    room = "";
    jobs = Object.create(null);
    count = 0;
    waiting = void 0;
    doubled = void 0;
    last_click = void 0;
    reacting = [];
    $page() {
      let rows = [];
      if (iter(rules(this.host)).any((rule) => equal(rule.action, "Delete")))
        rows = append(rows, row([
          toned(icon_text("trash", "A click is set to Delete: the message goes at once, with no question and no undo."), "warning")
        ]));
      rows = append(rows, row([muted(INTRO)])), rows = extended(rows, sections(SECTIONS)), set_slot("settings.page", tree(rows));
    }
    $tag() {
      return this.count += 1, `job:${this.count}`;
    }
    $call(method, payload, job) {
      let tag = this.$tag();
      insert(this.jobs, clone(tag), job);
      {
        let answer = this.host.ask(method, payload, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $say(words, icon) {
      if (this.host.boolean("toasts"))
        toast_icon(words, icon);
    }
    $copy(text, words) {
      this.$call("clipboard.write", { text }, { variant: "Say", data: [words, "copy"] });
    }
    $reply(tag, answer) {
      let value23 = remove(this.jobs, tag);
      if (value23 == null)
        return;
      let job = value23;
      {
        let value24 = [job, answer];
        if (value24[0]?.variant === "Say" && has(value24[1], "ok")) {
          let words = value24[0].data[0], icon = value24[0].data[1];
          this.$say(words, icon);
        } else if (value24[0]?.variant === "Get" && has(value24[1], "ok")) {
          let room = value24[0].room, message = value24[0].message, action = value24[0].action, own = value24[0].own, found = value24[1].ok;
          this.$with_message(room, message, action, own, found);
        } else if (value24[0]?.variant === "Draft") {
          let room = value24[0].room, text = value24[0].text, answer25 = value24[1];
          {
            let draft26;
            {
              let value27 = answer25;
              if (has(value27, "ok") && typeof value27.ok === "string")
                draft26 = value27.ok;
              else
                draft26 = "";
            }
            post("composer.insert", { room, text: after_draft(draft26, text) });
          }
        }
      }
    }
    $click(event) {
      let value28 = MessageClick.read(event.payload);
      if (value28 == null)
        return;
      let click = value28, value29 = map(filter(event.room, (room) => !is_empty(room)), to_owned);
      if (value29 == null)
        return;
      let room = value29;
      if (this.host.boolean("disable_in_dms") && is_dm(room))
        return;
      let rules30 = rules(this.host), now = event.at, window = integer(Math.max(this.host.integer("click_timeout"), 100)) + 200;
      if (click.$double()) {
        this.waiting = void 0, this.last_click = void 0, this.doubled = [clone(click.message), now];
        {
          let action = pick(rules30, click);
          if (action != null)
            this.$run(room, click, action);
        }
        return;
      }
      if (is_some_and(this.doubled, (arg32) => {
        let message = arg32[0], at = arg32[1];
        return equal(message, click.message) && saturating_sub(now, at) < window;
      }))
        return;
      let second = second_of_two(this.last_click, click, now, window);
      if (this.last_click = !second ? (() => [clone(click.message), now, Keys.of(click)])() : void 0, second) {
        let twice = Object.assign(clone(click), { clicks: 2 });
        {
          let action = pick(rules30, twice);
          if (action != null) {
            this.waiting = void 0, this.doubled = [clone(click.message), now], this.$run(room, twice, action);
            return;
          }
        }
        this.last_click = [clone(click.message), now, Keys.of(click)];
      }
      let value34 = pick(rules30, click);
      if (value34 == null)
        return;
      let action = value34;
      if (waits(rules30, click)) {
        this.count += 1;
        let id = this.count;
        this.waiting = [id, room, click, action], timers_after(integer(clamp(this.host.integer("click_timeout"), 100, 1000)), `click:${id}`);
      } else
        this.$run(room, click, action);
    }
    $run(room, click, action) {
      let message = as_str(click.message);
      {
        let value35 = action;
        if (value35 === "Reply")
          post("discord.start_reply", { room, message });
        else if (value35 === "Edit") {
          if (click.own)
            post("discord.start_edit", { room, message });
        } else if (value35 === "EditReply") {
          let method36;
          if (click.own)
            method36 = "discord.start_edit";
          else
            method36 = "discord.start_reply";
          post(method36, { room, message });
        } else if (value35 === "React")
          this.$react(room, message);
        else if (value35 === "Delete")
          this.$call("messages.delete", { room, message }, { variant: "Say", data: ["Message deleted", "trash"] });
        else if (value35 === "CopyLink") {
          let link38 = link(room, message);
          if (link38 != null)
            this.$copy(link38, "Link copied");
        } else if (value35 === "CopyId")
          this.$copy(bare(message), "Message ID copied");
        else if (value35 === "Pin" || value35 === "CopyText" || value35 === "CopyRaw" || value35 === "CopyUserId" || value35 === "Quote") {
          let job = { variant: "Get", ...{ room, message, action, own: click.own } };
          this.$call("messages.get", { room, message }, job);
        }
      }
    }
    $react(room, message) {
      let list = reactions(this.host.string("react_emoji"), this.host.boolean("add_additional_reacts"), this.host.string("additional_react_emojis")), list39 = iter(list), value40 = list39.next();
      if (value40 == null)
        return;
      post("messages.react", { room, message, emoji: value40 });
      let had = is_empty(this.reacting);
      for (let item41 of items(list39)) {
        let more = item41;
        push_back(this.reacting, [room, message, more]);
      }
      if (had && !is_empty(this.reacting))
        timers_after(REACT_GAP_MS, "react");
    }
    $with_message(room, message, action, _own, found) {
      let text = (key) => as_str(found[key]) ?? "";
      {
        let value42 = action;
        if (value42 === "Pin") {
          let pinned = as_bool(found?.pinned) ?? !1, value43 = (() => {
            if (pinned)
              return ["Message unpinned", "pin-off"];
            else
              return ["Message pinned", "pin"];
          })(), words = value43[0], icon = value43[1];
          this.$call("messages.pin", { room, message, pinned: !pinned }, { variant: "Say", data: [words, icon] });
        } else if (value42 === "CopyText") {
          let body = text("body");
          if (!is_empty(body))
            this.$copy(body, "Text copied");
        } else if (value42 === "CopyRaw") {
          let raw = text("body_raw"), raw44;
          if (is_empty(raw))
            raw44 = text("body");
          else
            raw44 = raw;
          if (!is_empty(raw44))
            this.$copy(raw44, "Raw text copied");
        } else if (value42 === "CopyUserId") {
          let id = as_str(found?.author?.id) ?? "", id45 = rsplit(id, ":").next() ?? id;
          if (!is_empty(id45))
            this.$copy(id45, "User ID copied");
        } else if (value42 === "Quote") {
          let body = text("body"), quoted = quote(body);
          if (is_empty(quoted))
            return;
          if (this.host.boolean("quote_with_reply"))
            post("discord.start_reply", { room, message });
          this.$call("composer.get_draft", { room }, { variant: "Draft", ...{ room, text: quoted } });
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      if (answers.touched())
        this.$page();
      for (let item46 of items(answers.replies)) {
        let tag = item46[0], answer = item46[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value47 = as_str(event.kind);
        if (value47 === "message_click")
          this.$click(event);
        else if (value47 === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $timer(_ctx, tag) {
      if (equal(tag, "react")) {
        {
          let value48, room, message, emoji49;
          if ((value48 = pop_front(this.reacting), value48 != null) && (room = value48[0], !0) && (message = value48[1], !0) && (emoji49 = value48[2], !0))
            post("messages.react", { room, message, emoji: emoji49, add: !0 });
        }
        if (!is_empty(this.reacting))
          timers_after(REACT_GAP_MS, "react");
      } else {
        let value50, id, value52, room, click, action;
        if ((value50 = and_then(strip_prefix(tag, "click:"), (id) => ok(parse(id))), value50 != null) && (id = value50, !0) && is_some_and(this.waiting, (arg51) => {
          let waiting = arg51[0];
          return equal(waiting, id);
        }) && (value52 = take(this.waiting, (v) => this.waiting = void 0), value52 != null) && (room = value52[1], !0) && (click = value52[2], !0) && (action = value52[3], !0))
          this.$run(room, click, action);
      }
      return;
    }
    $input(_ctx, input) {
      let value53 = input;
      if (value53?.kind === "keybind" && (() => {
        let action = value53.action;
        return equal(action, "clear_draft") && !is_empty(this.room);
      })()) {
        let action = value53.action;
        post("composer.set_draft", { room: this.room, body: "" });
      }
    }
  }

  class Action {
    static parse(word) {
      return (() => {
        let value54 = word;
        if (value54 === "reply")
          return "Reply";
        else if (value54 === "edit")
          return "Edit";
        else if (value54 === "edit_reply")
          return "EditReply";
        else if (value54 === "react")
          return "React";
        else if (value54 === "pin")
          return "Pin";
        else if (value54 === "delete")
          return "Delete";
        else if (value54 === "copy_text")
          return "CopyText";
        else if (value54 === "copy_raw")
          return "CopyRaw";
        else if (value54 === "copy_link")
          return "CopyLink";
        else if (value54 === "copy_id")
          return "CopyId";
        else if (value54 === "copy_user_id")
          return "CopyUserId";
        else if (value54 === "quote")
          return "Quote";
        else
          return;
      })();
    }
  }

  class Whose {
    static parse(word) {
      let value55 = word;
      if (value55 === "own")
        return "Own";
      else if (value55 === "others")
        return "Others";
      else
        return "Any";
    }
    $fits(own) {
      let value56 = this;
      if (value56 === "Any")
        return !0;
      else if (value56 === "Own")
        return own;
      else if (value56 === "Others")
        return !own;
    }
  }
  var plugin = new MessageClickActions;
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
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
