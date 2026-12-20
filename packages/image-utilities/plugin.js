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

  // packages/image-utilities/main.js
  var exports_main = {};
  __export(exports_main, {
    IMAGE_TYPES: () => IMAGE_TYPES,
    ImageUtilities: () => ImageUtilities,
    LARGEST: () => LARGEST,
    Pic: () => Pic,
    SECTIONS: () => SECTIONS,
    SIGNS: () => SIGNS,
    SMALL: () => SMALL,
    Viewer: () => Viewer,
    attachment_subject: () => attachment_subject,
    be16: () => be16,
    box_size: () => box_size,
    clean_link: () => clean_link,
    dimensions: () => dimensions,
    emoji_pic: () => emoji_pic,
    extension_of: () => extension_of,
    gallery_of: () => gallery_of,
    le16: () => le16,
    pic_of: () => pic_of,
    saved_name: () => saved_name,
    sized: () => sized,
    sniff: () => sniff,
    sticker_pic: () => sticker_pic
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/image-utilities/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.image-utilities",
    name: "Image Utilities",
    version: "1.0.1",
    description: "Adds what Yapfast's picture menu doesn't have: a View row on stickers and Copy link, Open link, View and Save as rows on custom emoji, and an Image details and gallery row on pictures that opens a window with the picture's details, a gallery through the conversation's pictures and a zoom. Yapfast already copies, opens and saves a message's pictures itself. Heads up: saving and viewing read the picture through Yapfast, which hands a plugin 768 KiB at most, so bigger pictures can be copied and opened but not saved here. A port of BetterDiscord's ImageUtilities, trimmed to what Yapfast doesn't do itself.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/image-utilities",
    source: "https://github.com/yapfast/plugins/tree/main/packages/image-utilities",
    script: "plugin.js",
    limits: {
      memory_pages: 128
    },
    activation: {
      on: [
        "startup",
        "menu",
        "decorate",
        "event:room_selected"
      ]
    },
    permissions: {
      capabilities: [
        "messages.read",
        "messages.filter",
        "servers.read",
        "media.read",
        "clipboard.write",
        "open.app",
        "files.save"
      ]
    },
    menus: [
      {
        target: "image",
        icon: "image",
        label: "Image details and gallery",
        action: "image.view",
        when: {
          setting: {
            setting: "show_view",
            is: !0
          }
        }
      },
      {
        target: "sticker",
        icon: "image",
        label: "View sticker",
        action: "sticker.view",
        when: {
          setting: {
            setting: "places_stickers",
            is: !0
          }
        }
      },
      {
        target: "emoji",
        icon: "chain",
        label: "Copy emoji link",
        action: "emoji.copy_link",
        when: {
          setting: {
            setting: "places_emojis",
            is: !0
          }
        }
      },
      {
        target: "emoji",
        icon: "link",
        label: "Open emoji link",
        action: "emoji.open_link",
        when: {
          setting: {
            setting: "places_emojis",
            is: !0
          }
        }
      },
      {
        target: "emoji",
        icon: "image",
        label: "View emoji",
        action: "emoji.view",
        when: {
          setting: {
            setting: "places_emojis",
            is: !0
          }
        }
      },
      {
        target: "emoji",
        icon: "download",
        label: "Save emoji as",
        action: "emoji.save",
        when: {
          setting: {
            setting: "places_emojis",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "nsfw_mode",
        type: "bool",
        label: "Blur NSFW media",
        description: "Covers pictures posted in age-restricted channels until you click them. Blur NSFW does the same with more choices.",
        default: !1
      },
      {
        key: "toast",
        type: "bool",
        label: "Say what happened",
        description: "A short note when a link is copied, a picture is saved or something goes wrong.",
        default: !0
      },
      {
        key: "show_view",
        type: "bool",
        label: "Image details and gallery",
        description: "A row on a picture's menu that opens the picture in a window with its details and a gallery through the conversation's pictures. Clicking a picture still opens Yapfast's own viewer, with its Save, Copy link and Open link.",
        default: !0
      },
      {
        key: "places_stickers",
        type: "bool",
        label: "Stickers",
        description: "View sticker on a sticker's menu. Yapfast's own sticker menu already has Copy link, Open link and Save Image.",
        default: !0
      },
      {
        key: "places_emojis",
        type: "bool",
        label: "Custom Emojis/Emotes",
        description: "Copy emoji link, Open emoji link, View emoji and Save emoji as on a custom emoji's menu (right-click a reaction). Yapfast's reaction menu has no rows for emoji pictures.",
        default: !0
      },
      {
        key: "details",
        type: "bool",
        label: "Image details",
        description: "Under the picture in the window: its name, address, size in pixels and bytes, and which one of the gallery it is.",
        default: !0
      },
      {
        key: "gallery_mode",
        type: "bool",
        label: "Gallery mode",
        description: "Previous and next buttons in the window to go through the pictures of the conversation.",
        default: !0
      },
      {
        key: "gallery_range",
        type: "select",
        label: "Messages the gallery looks through",
        description: "How many of the conversation's latest messages are searched for pictures when the window opens. Outside the open conversation Discord answers at most 100.",
        default: "100",
        options: [
          "25",
          "50",
          "100",
          "200",
          "500"
        ],
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "zoom_mode",
        type: "bool",
        label: "Zoom mode",
        description: "A Zoom slider in the window.",
        default: !0
      },
      {
        key: "zoom_level",
        type: "slider",
        label: "Zoom level",
        description: "The most the Zoom slider zooms in. Yapfast draws a picture 512 px wide at most, so a big picture stops growing at about 2x.",
        default: 2,
        min: 1,
        max: 20,
        step: 0.5,
        when: {
          enable: {
            setting: "zoom_mode",
            is: !0
          }
        }
      },
      {
        key: "pixel_mode",
        type: "bool",
        label: "Pixel zoom",
        description: "Draws the picture with sharp pixels, as ImageUtilities' Pixel Lens does, instead of smoothing it when it grows.",
        default: !1
      },
      {
        key: "viewer_resize",
        type: "select",
        label: "Resize in the image window",
        description: "How big the picture opens: Yapfast's usual small size, its own size, or as big as the window draws pictures.",
        default: "none",
        options: [
          {
            value: "none",
            label: "No Resize"
          },
          {
            value: "original",
            label: "Resize to Original Size"
          },
          {
            value: "window",
            label: "Resize to Window Size"
          }
        ]
      },
      {
        key: "filter_jpeg",
        type: "bool",
        label: "JPEG",
        description: "Include these in the gallery.",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "filter_jpg",
        type: "bool",
        label: "JPG",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "filter_png",
        type: "bool",
        label: "PNG",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "filter_gif",
        type: "bool",
        label: "GIF",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "filter_webp",
        type: "bool",
        label: "WebP",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "filter_svg",
        type: "bool",
        label: "SVG",
        default: !0,
        when: {
          enable: {
            setting: "gallery_mode",
            is: !0
          }
        }
      },
      {
        key: "save_name_length",
        type: "slider",
        label: "Longest saved name",
        description: "A saved file's name is cut to this many characters before its extension, as the original cuts it to 35.",
        default: 35,
        min: 8,
        max: 100,
        step: 1
      },
      {
        key: "fix_extension",
        type: "bool",
        label: "Name the file by what it is",
        description: "Gives the saved file the extension its first bytes say (a .webp that is really a PNG is saved as .png), as the original does.",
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
  var cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  var sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0, as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0, decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0;
  var saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var is_finite = Number.isFinite, chars = (x) => iter(Array.from(x));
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
  function rfind(x, p) {
    if (typeof p === "string")
      return index(x.lastIndexOf(p));
    for (let i = x.length - 1;i >= 0; i--)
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var split_once = (x, p) => halves(x, p, find(x, p)), rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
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
  var from_be_bytes = (a) => a.reduce((n, x) => n * 256 + x, 0), from_le_bytes = (a) => from_be_bytes([...a].reverse());
  var discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
  var discord_emoji_url = (id, animated) => "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png"), discord_Emoji_custom = (name, id, animated) => ({
    name,
    id,
    animated,
    key: name + ":" + id,
    url: discord_emoji_url(id, animated)
  });
  function discord_Emoji_parse(text) {
    let s = text.trim(), match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
    if (match)
      return discord_Emoji_custom(match[2], match[3], !!match[1]);
    if (s && !/^:[^:]+:$/.test(s))
      return { key: s, name: s, animated: !1 };
  }
  var fract = (x) => x - Math.trunc(x);
  var is_control = (c) => /^\p{Cc}$/u.test(c);
  var zip = (x, y) => x instanceof Sequence ? x.zip(y) : x == null || y == null ? void 0 : [x, y];
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  var checked_add_signed = (x, n) => x + n >= 0 ? x + n : void 0;
  function emojiMarkup(e) {
    return e.id ? "<" + (e.animated ? "a" : "") + ":" + e.name + ":" + e.id + ">" : e.key;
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

  // kit/text.js
  function is_snowflake(text) {
    return contains(range(15, 22), len(text)) && bytes(text).all((byte) => is_ascii_digit(byte));
  }
  function discord_id(id) {
    try {
      let tail = requireValue(find(rsplit(id, (c) => !is_ascii_digit(c)), (part) => !is_empty(part)));
      return is_snowflake(tail) ? tail : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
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
  function icon_button(id, icon, text8) {
    return { kind: "button", id, icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
  }
  function image(src, alt) {
    return { kind: "image", src, text: clip(alt, 200) };
  }
  function slider(id, text14, value, min, max) {
    return { kind: "slider", id, text: clip(text14, 64), value: number_text(value), min, max };
  }
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
  }
  function enabled(cell18, enabled19) {
    return cell18.enabled = enabled19, cell18;
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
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
  function at_end(cell33) {
    return cell33.end = !0, cell33;
  }
  function caption(text34) {
    return cell("caption", text34);
  }
  function title(text35) {
    return cell("title", text35);
  }
  function end_buttons(buttons) {
    return row(map(iter(buttons), at_end));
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
  function fill(cell49) {
    return cell49.fill = !0, cell49;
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
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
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

  // packages/image-utilities/main.js
  var IMAGE_TYPES = ["jpeg", "jpg", "png", "gif", "webp", "svg"], SECTIONS = [
    ["General", ["nsfw_mode", "toast"]],
    ["Context Menu Settings", ["show_view", "places_stickers", "places_emojis"]],
    [
      "Image Viewer Settings",
      ["details", "gallery_mode", "gallery_range", "zoom_mode", "zoom_level", "pixel_mode", "viewer_resize"]
    ],
    [
      "Gallery Filter Settings",
      ["filter_jpeg", "filter_jpg", "filter_png", "filter_gif", "filter_webp", "filter_svg"]
    ],
    ["Saving", ["save_name_length", "fix_extension"]]
  ];
  function clean_link(url) {
    let value2 = (() => {
      let value1 = split_once(url, "#");
      if (value1 != null) {
        let rest = value1[0], fragment = value1[1];
        return [rest, fragment];
      } else if (value1 == null)
        return [url, void 0];
    })(), rest = value2[0], fragment = value2[1], value3 = split_once(rest, "?") ?? [rest, ""], path = value3[0], query = value3[1], kept = collect(filter(filter(split(query, "&"), (part) => !is_empty(part)), (part) => {
      let key = split(part, "=").next() ?? "";
      return !(() => {
        let value4 = key;
        if (value4 === "width" || value4 === "height" || value4 === "size" || value4 === "format")
          return !0;
        else
          return !1;
      })();
    })), out = path;
    if (!is_empty(kept))
      out = append(out, "?"), out += kept.join("&");
    {
      let fragment6 = fragment;
      if (fragment6 != null)
        out = append(out, "#"), out += fragment6;
    }
    return out;
  }
  function extension_of(name) {
    try {
      let bare = split(name, ["?", "#"]).next() ?? name, last = rsplit(bare, "/").next() ?? bare, value7 = requireValue(rsplit_once(last, ".")), stem = value7[0], ext = value7[1];
      return !is_empty(stem) && !is_empty(ext) && len(ext) <= 8 && bytes(ext).all((b) => is_ascii_alphanumeric(b)) ? (() => ext.toLowerCase())() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var SIGNS = [
    ["3gp", [[void 0, void 0, void 0, void 0, 102, 116, 121, 112, 51, 103]]],
    ["avi", [[65, 86, 73, 32]]],
    ["flv", [[70, 76, 86]]],
    ["jpeg", [[255, 216, 255, 238]]],
    [
      "jpg",
      [
        [255, 216, 255, 219],
        [255, 216, 255, 224],
        [255, 216, 255, 225],
        [255, 216, 255, 254]
      ]
    ],
    [
      "gif",
      [
        [71, 73, 70, 56, 55, 97],
        [71, 73, 70, 56, 57, 97]
      ]
    ],
    [
      "mov",
      [
        [void 0, void 0, void 0, void 0, 109, 111, 111, 118],
        [void 0, void 0, void 0, void 0, 102, 116, 121, 112, 113, 116, 32, 32]
      ]
    ],
    ["mp4", [[void 0, void 0, void 0, void 0, 102, 116, 121, 112]]],
    ["mpeg-1", [[0, 0, 1, 186]]],
    ["mpeg-2", [[0, 0, 1, 179]]],
    ["ogg", [[79, 103, 103, 83]]],
    ["png", [[137, 80, 78, 71, 13, 10, 26, 10]]],
    ["svg", [[60]]],
    ["webm", [[26, 69, 223, 163]]],
    ["webp", [[82, 73, 70, 70, void 0, void 0, void 0, void 0, 87, 69, 66, 80]]],
    [
      "wmv",
      [
        [48, 38, 178, 117, 142, 102, 207, 17],
        [166, 217, 0, 170, 0, 98, 206, 108]
      ]
    ]
  ];
  function sniff(bytes) {
    return iter(SIGNS).find_map((arg8) => {
      let name = arg8[0], signs = arg8[1];
      return iter(signs).any((sign) => len(sign) <= len(bytes) && zip(iter(sign), bytes).all((arg9) => {
        let want = arg9[0], got = arg9[1];
        return is_none_or(want, (want10) => equal(want10, got));
      })) ? name : void 0;
    });
  }
  function be16(bytes, at) {
    try {
      return Number(from_be_bytes([requireValue(get(bytes, at)), requireValue(get(bytes, at + 1))]));
    } catch (error) {
      return propagate(error);
    }
  }
  function le16(bytes, at) {
    try {
      return Number(from_le_bytes([requireValue(get(bytes, at)), requireValue(get(bytes, at + 1))]));
    } catch (error) {
      return propagate(error);
    }
  }
  function dimensions(bytes) {
    try {
      let found11;
      {
        let value12 = requireValue(sniff(bytes));
        if (value12 === "png") {
          let word = (at) => {
            try {
              return from_be_bytes([
                requireValue(get(bytes, at)),
                requireValue(get(bytes, at + 1)),
                requireValue(get(bytes, at + 2)),
                requireValue(get(bytes, at + 3))
              ]);
            } catch (error) {
              return propagate(error);
            }
          };
          found11 = [requireValue(word(16)), requireValue(word(20))];
        } else if (value12 === "gif")
          found11 = [requireValue(le16(bytes, 6)), requireValue(le16(bytes, 8))];
        else if (value12 === "jpg" || value12 === "jpeg") {
          let at = 2;
          while (!0) {
            while (!equal(requireValue(get(bytes, at)), 255))
              at += 1;
            while (equal(requireValue(get(bytes, at)), 255))
              at += 1;
            let marker = requireValue(get(bytes, at));
            if (at += 1, (() => {
              let value13 = marker;
              if (value13 >= 192 && value13 <= 207)
                return !0;
              else
                return !1;
            })() && !(() => {
              let value14 = marker;
              if (value14 === 196 || value14 === 200 || value14 === 204)
                return !0;
              else
                return !1;
            })()) {
              found11 = [requireValue(be16(bytes, at + 5)), requireValue(be16(bytes, at + 3))];
              break;
            }
            if (equal(marker, 216) || equal(marker, 1) || (() => {
              let value15 = marker;
              if (value15 >= 208 && value15 <= 215)
                return !0;
              else
                return !1;
            })())
              continue;
            let length = requireValue(be16(bytes, at));
            if (length < 2)
              return;
            at += length;
          }
        } else if (value12 === "webp") {
          let value16 = requireValue(get(bytes, range(12, 16)));
          if (equal(value16, bytesArray("VP8 ")))
            found11 = [requireValue(le16(bytes, 26)) & 16383, requireValue(le16(bytes, 28)) & 16383];
          else if (equal(value16, bytesArray("VP8L"))) {
            let bits = from_le_bytes([
              requireValue(get(bytes, 21)),
              requireValue(get(bytes, 22)),
              requireValue(get(bytes, 23)),
              requireValue(get(bytes, 24))
            ]);
            found11 = [(bits & 16383) + 1, (bits >> 14 & 16383) + 1];
          } else if (equal(value16, bytesArray("VP8X"))) {
            let three = (at) => {
              try {
                return from_le_bytes([
                  requireValue(get(bytes, at)),
                  requireValue(get(bytes, at + 1)),
                  requireValue(get(bytes, at + 2)),
                  0
                ]);
              } catch (error) {
                return propagate(error);
              }
            };
            found11 = [requireValue(three(24)) + 1, requireValue(three(27)) + 1];
          } else
            return;
        } else
          return;
      }
      return found11[0] > 0 && found11[1] > 0 ? found11 : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  var LARGEST = 512, SMALL = [240, 135];
  function box_size(dims, resize, zoom) {
    let value19 = map_or(dims, [16, 9], (arg17) => {
      let w = arg17[0], h18 = arg17[1];
      return [Number(w), Number(h18)];
    }), w = value19[0], h20 = value19[1], contain = (limit) => [
      w * Math.min(limit[0] / w, limit[1] / h20),
      h20 * Math.min(limit[0] / w, limit[1] / h20)
    ], base21;
    {
      let value22 = [resize, dims];
      if (value22[0] === "original" && value22[1] != null)
        base21 = [w, h20];
      else if (value22[0] === "window")
        base21 = contain([LARGEST, LARGEST]);
      else
        base21 = contain(SMALL);
    }
    let zoom23;
    if (is_finite(zoom))
      zoom23 = Math.max(zoom, 1);
    else
      zoom23 = 1;
    let value24 = [base21[0] * zoom23, base21[1] * zoom23], width = value24[0], height = value24[1], over = Math.max(width / LARGEST, height / LARGEST);
    if (over > 1)
      width /= over, height /= over;
    return [
      integer(clamp(Math.round(width), 8, LARGEST)),
      integer(clamp(Math.round(height), 8, LARGEST))
    ];
  }
  function sized(bytes) {
    let value25 = bytes;
    if (value25 >= 0 && value25 <= 1023)
      return `${bytes} B`;
    else if (value25 >= 1024 && value25 <= 1048575)
      return `${format(bytes / 1024, ".1")} KB`;
    else
      return `${format(bytes / 1048576, ".1")} MB`;
  }
  function saved_name(name, most, ext) {
    let value27 = (() => {
      let value26 = rsplit_once(name, ".");
      if (value26 != null && (() => {
        let stem = value26[0], own = value26[1];
        return !is_empty(stem) && len(own) <= 8;
      })()) {
        let stem = value26[0], own = value26[1];
        return [stem, own];
      } else
        return [name, ""];
    })(), stem = value27[0], own = value27[1], ext28;
    if (is_empty(ext))
      ext28 = own;
    else
      ext28 = ext;
    let clean = joinText(map(chars(stem), (c) => {
      if (is_control(c) || (() => {
        let value29 = c;
        if (value29 === "/" || value29 === "\\" || value29 === ":")
          return !0;
        else
          return !1;
      })())
        return "_";
      else
        return c;
    }).skip_while((c) => equal(c, ".")).take(clamp(most, 1, 100))), clean30;
    if (is_empty(clean.trim()))
      clean30 = "unknown";
    else
      clean30 = clean;
    if (is_empty(ext28))
      return clean30;
    else
      return `${clean30}.${ext28}`;
  }
  function emoji_pic(key) {
    try {
      let emoji = requireValue(discord_Emoji_parse(key)), id = requireValue(emoji.id), ext31;
      if (emoji.animated)
        ext31 = "gif";
      else
        ext31 = "png";
      let name = filter(as_str(emoji.name), (n) => !is_empty(n) && !equal(n, id)) ?? "emoji";
      return Object.assign(new Pic, {
        id: `emoji:${id}`,
        name: `${name}.${ext31}`,
        bytes: 0,
        url: discord_emoji_url(id, emoji.animated)
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function sticker_pic(id) {
    let id32 = discord_id(id) ?? id;
    return is_snowflake(id32) ? (() => Object.assign(new Pic, {
      id: `sticker:${id32}`,
      name: `sticker-${id32}.png`,
      bytes: 0,
      url: `https://media.discordapp.net/stickers/${id32}.png?size=320`
    }))() : void 0;
  }
  function attachment_subject(subject) {
    try {
      let value33 = requireValue(rsplit_once(subject, ":")), message = value33[0], index = value33[1], index34 = requireValue(ok(parse(index)));
      return !is_empty(message) ? (() => [message, index34])() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function pic_of(file) {
    try {
      let url = requireValue(filter(as_str(file?.media), (url) => starts_with(url, "https://")));
      return Object.assign(new Pic, {
        id: as_str(file?.id) ?? url,
        name: filter(as_str(file?.name), (name) => !is_empty(name)) ?? "image",
        bytes: as_u64(file?.bytes) ?? 0,
        url
      });
    } catch (error) {
      return propagate(error);
    }
  }
  function gallery_of(messages, keeps) {
    let rows = collect(map(iter(as_array(messages)), (message) => {
      let pics = collect(filter(iter(as_array(message?.attachments)).filter_map(pic_of), (pic) => is_some_and(extension_of(pic.name), (ext) => keeps(ext))));
      return [as_u64(message?.at) ?? 0, pics];
    }));
    return sort_by_key(rows, (arg35) => arg35[0]), collect(iter(rows).flat_map((arg36) => arg36[1]));
  }

  class Pic {
    id = "";
    name = "";
    bytes = 0;
    url = "";
  }

  class Viewer {
    gallery = [];
    index = 0;
    dims = void 0;
    zoom = 0;
  }

  class ImageUtilities {
    host = new Host;
    room = "";
    nsfw = Object.create(null);
    viewer = void 0;
    saving = void 0;
    held = void 0;
    $say(text) {
      if (this.host.boolean("toast"))
        toast(text);
    }
    $say_done(text) {
      if (this.host.boolean("toast"))
        toast_icon(text, "check");
    }
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $open_room() {
      return clone(this.room);
    }
    $is_nsfw(room) {
      if (is_dm(room))
        return !1;
      {
        let known = get(this.nsfw, room);
        if (known != null)
          return known;
      }
      let answer39;
      {
        let value40 = this.host.ask("rooms.get", { room }, "room");
        if (value40 != null && has(value40, "ok")) {
          let room41 = value40.ok;
          answer39 = as_bool(room41?.nsfw);
        } else
          answer39 = void 0;
      }
      {
        let nsfw = answer39;
        if (nsfw != null)
          insert(this.nsfw, room, nsfw);
      }
      return answer39 ?? !1;
    }
    $start(action, target) {
      let value43 = split_once(action, ".");
      if (value43 == null)
        return;
      let kind = value43[0], verb = value43[1], pic44;
      {
        let value45 = kind;
        if (value45 === "sticker")
          pic44 = sticker_pic(target);
        else if (value45 === "emoji")
          pic44 = emoji_pic(target);
        else if (value45 === "image") {
          let value46 = attachment_subject(target);
          if (value46 == null)
            return this.$say("That isn't a picture this plugin can read");
          let message = value46[0], room = this.$open_room();
          return this.$ask("messages.get", { room, message }, `get|${verb}|${target}`);
        } else
          return;
      }
      {
        let value47 = pic44;
        if (value47 != null) {
          let pic48 = value47;
          this.$run(verb, pic48, !1);
        } else if (value47 == null)
          this.$say("That one has no picture");
      }
    }
    $run(verb, pic, gallery) {
      let value49 = verb;
      if (value49 === "copy_link") {
        let link = clean_link(pic.url);
        this.$copy(link);
      } else if (value49 === "open_link")
        this.$open(clean_link(pic.url));
      else if (value49 === "view")
        this.$view(pic, gallery);
      else if (value49 === "save")
        this.$save(pic);
    }
    $copy(text) {
      let value50 = this.host.ask("clipboard.write", { text }, "copy");
      if (value50 != null && (has(value50, "denied") || has(value50, "error")))
        this.$say("Yapfast couldn't copy the link");
      else
        this.$say_done("Link copied");
    }
    $open(url) {
      let value51;
      if (value51 = this.host.ask("open.url", { url }, "opened"), value51 != null && (has(value51, "denied") || has(value51, "error")))
        this.$say("Yapfast couldn't open the link; use Copy link");
    }
    $view(pic, gallery) {
      if (this.viewer = Object.assign(new Viewer, {
        gallery: [clone(pic)],
        index: 0,
        dims: void 0,
        zoom: 1
      }), this.$draw(), this.$read_dims(pic), gallery && this.host.boolean("gallery_mode")) {
        let room = this.$open_room(), range = parse(this.host.string("gallery_range")) ?? 100;
        this.$ask("messages.history", { room, limit: clamp(range, 1, 500) }, `history|${pic.id}`);
      }
    }
    $read_dims(pic) {
      this.$ask("media.get", { url: pic.url }, `dims|${pic.id}`);
    }
    $current() {
      try {
        let viewer = requireValue(this.viewer);
        return clone(get(viewer.gallery, viewer.index));
      } catch (error) {
        return propagate(error);
      }
    }
    $draw() {
      let value52 = [this.viewer, this.$current()];
      if (!(value52[0] != null && value52[1] != null))
        return;
      let viewer = value52[0], pic = value52[1], rows = [row([title(pic.name)])], value53 = box_size(viewer.dims, this.host.string("viewer_resize"), viewer.zoom), width = value53[0], height = value53[1], picture = image(pic.url, pic.name);
      if (picture.width = width, picture.height = height, this.host.boolean("pixel_mode"))
        picture.pixelated = !0;
      if (rows = append(rows, row([picture])), len(viewer.gallery) > 1 && this.host.boolean("gallery_mode")) {
        let cells = [
          enabled(icon_button("prev", "chevron-left", "Previous image"), viewer.index > 0),
          enabled(icon_button("next", "chevron-right", "Next image"), viewer.index + 1 < len(viewer.gallery))
        ];
        if (this.host.boolean("details"))
          cells = append(cells, muted(`Image ${viewer.index + 1} of ${len(viewer.gallery)}`));
        rows = append(rows, row(cells));
      }
      let most = this.host.number("zoom_level");
      if (this.host.boolean("zoom_mode") && most > 1)
        rows = append(rows, row([fill(slider("zoom", "Zoom", viewer.zoom, 1, most))]));
      if (this.host.boolean("details")) {
        let size54;
        {
          let value55 = [viewer.dims, pic.bytes];
          if (value55[0] != null && value55[1] === 0) {
            let w = value55[0][0], h56 = value55[0][1];
            size54 = `${w} × ${h56} px`;
          } else if (value55[0] != null) {
            let w = value55[0][0], h57 = value55[0][1], bytes = value55[1];
            size54 = `${w} × ${h57} px · ${sized(bytes)}`;
          } else if (value55[0] == null && value55[1] === 0)
            size54 = "not known";
          else if (value55[0] == null) {
            let bytes = value55[1];
            size54 = sized(bytes);
          }
        }
        rows = append(rows, row([muted(`**Source:** ${clip(clean_link(pic.url), 110)}`)])), rows = append(rows, row([muted(`**Size:** ${size54}`)]));
      }
      rows = append(rows, end_buttons([
        with_icon(secondary("copy", "Copy link"), "chain"),
        with_icon(secondary("open", "Open link"), "external"),
        with_icon(primary("save", "Save as"), "download")
      ])), dialog(tree(rows));
    }
    $step(offset) {
      let value58 = this.viewer;
      if (value58 == null)
        return;
      let viewer = value58, value59 = filter(checked_add_signed(viewer.index, offset), (next) => next < len(viewer.gallery));
      if (value59 == null)
        return;
      let next60 = value59;
      viewer.index = next60, viewer.dims = void 0;
      let pic = clone(viewer.gallery[next60]);
      this.$draw(), this.$read_dims(pic);
    }
    $save(pic) {
      this.saving = clone(pic), this.$ask("media.get", { url: pic.url }, "bytes");
    }
    $hand_over(name, encoded) {
      let payload = { name, bytes_base64: encoded };
      {
        let value61 = this.host.ask("files.save", payload, `saved|${name}`);
        if (value61 != null && has(value61, "denied"))
          this.$offer_held();
        else if (value61 != null && has(value61, "error")) {
          let message = value61.error?.message ?? value61.denied?.reason;
          this.held = void 0, this.$say(`Couldn't save the image: ${message}`);
        }
      }
    }
    $reply(tag, answer) {
      let value62 = split_once(tag, "|") ?? [tag, ""], kind = value62[0], rest = value62[1], value63;
      {
        let value64 = answer;
        if (has(value64, "ok"))
          value63 = value64.ok;
        else if (has(value64, "denied") && (() => equal(kind, "saved") && this.held != null)())
          return this.$offer_held();
        else if (has(value64, "denied") || has(value64, "error")) {
          let reason = value64.error?.message ?? value64.denied?.reason;
          {
            let value65 = kind;
            if (value65 === "bytes")
              this.saving = void 0, this.$say(`Couldn't save the image: ${reason}`);
            else if (value65 === "saved")
              this.held = void 0, this.$say(`Couldn't save the image: ${reason}`);
            else if (value65 === "get" || value65 === "history")
              this.$say(`Couldn't read the picture: ${reason}`);
          }
          return;
        } else
          return;
      }
      {
        let value66 = kind;
        if (value66 === "get") {
          let value67 = split_once(rest, "|") ?? [rest, ""], verb = value67[0], target = value67[1], files = clone(as_array(value63?.attachments)) ?? [], index = map_or(attachment_subject(target), MAX, (arg68) => arg68[1]), file = otherwise(find(iter(files), (file) => equal(as_str(file?.id), target)), () => get(files, index));
          {
            let value69 = and_then(file, pic_of);
            if (value69 != null) {
              let pic = value69;
              this.$run(verb, pic, !0);
            } else if (value69 == null)
              this.$say("That picture has no address to work with");
          }
        } else if (value66 === "dims") {
          if (is_none_or(this.$current(), (pic) => !equal(pic.id, rest)))
            return;
          let bytes = and_then(as_str(value63?.bytes_base64), base64_decode) ?? "";
          {
            let value70, viewer;
            if ((value70 = this.viewer, value70 != null) && (viewer = value70, !0))
              viewer.dims = dimensions(bytes);
          }
          this.$draw();
        } else if (value66 === "history") {
          let value71 = filter(this.$current(), (pic) => equal(pic.id, rest));
          if (value71 == null)
            return;
          let current = value71, gallery = gallery_of(value63, (ext) => {
            let key = `filter_${ext}`;
            return contains(IMAGE_TYPES, ext) && this.host.boolean(key);
          });
          {
            let value72, viewer, value73, index;
            if ((value72 = this.viewer, value72 != null) && (viewer = value72, !0) && (value73 = iter(gallery).position((pic) => equal(pic.id, current.id)), value73 != null) && (index = value73, !0))
              viewer.gallery = gallery, viewer.index = index;
          }
          this.$draw();
        } else if (value66 === "bytes") {
          let value74 = take(this.saving, (v) => this.saving = void 0);
          if (value74 == null)
            return;
          let pic = value74, encoded = as_str(value63?.bytes_base64) ?? "", bytes = base64_decode(encoded) ?? "", ext75;
          if (this.host.boolean("fix_extension"))
            ext75 = sniff(bytes) ?? "";
          else
            ext75 = "";
          let name = saved_name(pic.name, integer(Math.max(this.host.integer("save_name_length"), 1)), ext75);
          this.held = [clone(name), clone(encoded)], this.$hand_over(name, encoded);
        } else if (value66 === "saved") {
          if (this.held = void 0, equal(as_bool(value63?.saved), !0)) {
            let name = as_str(value63?.name) ?? rest;
            this.$say_done(`Image saved as ${name}`);
          }
        }
      }
    }
    $offer_held() {
      let value76, name;
      if ((value76 = this.held, value76 != null) && (name = value76[0], !0))
        dialog(tree([
          row([title("Save Image As")]),
          row([
            muted(`${name} is ready: Yapfast wants a fresh click before it asks where to put it.`)
          ]),
          end_buttons([with_icon(primary("save_held", "Save as"), "download")])
        ]));
    }
    $decorate(request) {
      return this.host.boolean("nsfw_mode") && this.$is_nsfw(request.room) ? (() => ({ blur_media: !0 }))() : void 0;
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.host.read_all(), show("Details and a gallery for a picture, View sticker for a sticker, and Copy link, Open link, View and Save as for a custom emoji. Yapfast's own picture menu already copies, opens and saves a picture. Reverse image search is the Reverse Image Search plugin's Search row, and an avatar or a server icon is View Icons'.", SECTIONS);
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx);
      for (let item77 of items(answers.replies)) {
        let tag = item77[0], answer = item77[1];
        this.$reply(tag, clone(answer));
      }
      if (iter(answers.settings).any((key) => equal(key, "nsfw_mode")))
        redecorate();
      if (answers.touched() && this.viewer != null)
        this.$draw();
    }
    $event(_ctx, event) {
      {
        let value78, envelope;
        if ((value78 = event, value78?.kind === "room_selected") && (envelope = value78, !0)) {
          let room = event.room ?? "";
          {
            let value79, nsfw;
            if ((value79 = as_bool(envelope.payload?.nsfw), value79 != null) && (nsfw = value79, !0))
              insert(this.nsfw, clone(room), nsfw);
          }
          this.room = room;
        }
      }
      return;
    }
    $input(ctx, input) {
      let value80 = input;
      if (value80?.kind === "menu") {
        let { action, target } = value80;
        {
          let target81;
          {
            let value82 = ctx.emoji;
            if (value82 != null && (() => {
              let emoji = value82;
              return starts_with(action, "emoji.");
            })())
              target81 = emojiMarkup(value82);
            else
              target81 = target;
          }
          this.$start(action, target81);
        }
      } else if (value80?.kind === "dismissed" && (() => {
        let slot = value80.slot;
        return equal(slot, "dialog");
      })()) {
        let slot = value80.slot;
        this.viewer = void 0, this.held = void 0;
      } else if (value80?.kind === "widget" && (() => {
        let { slot, id, value } = value80;
        return equal(slot, "dialog");
      })()) {
        let { slot, id, value } = value80;
        {
          let value83 = as_str(id);
          if (value83 === "prev")
            this.$step(-1);
          else if (value83 === "next")
            this.$step(1);
          else if (value83 === "zoom") {
            {
              let value84, viewer;
              if ((value84 = this.viewer, value84 != null) && (viewer = value84, !0))
                viewer.zoom = decimal(value) ?? 1;
            }
            this.$draw();
          } else if (value83 === "copy") {
            let pic = this.$current();
            if (pic != null)
              this.$copy(clean_link(pic.url));
          } else if (value83 === "open") {
            let pic = this.$current();
            if (pic != null)
              this.$open(clean_link(pic.url));
          } else if (value83 === "save") {
            let pic = this.$current();
            if (pic != null)
              this.$save(pic);
          } else if (value83 === "save_held") {
            let value88, name, encoded;
            if ((value88 = clone(this.held), value88 != null) && (name = value88[0], !0) && (encoded = value88[1], !0))
              this.$hand_over(name, encoded);
          }
        }
      }
    }
  }
  var plugin = new ImageUtilities;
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
      for (let event of batch.events)
        plugin.$event(batch, event);
    }
  });
})();
