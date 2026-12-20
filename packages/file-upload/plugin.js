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

  // packages/file-upload/main.js
  var exports_main = {};
  __export(exports_main, {
    FileUpload: () => FileUpload,
    Held: () => Held,
    VIDEO: () => VIDEO,
    allowed: () => allowed,
    answer_link: () => answer_link,
    basic: () => basic,
    bin_name: () => bin_name,
    dress: () => dress,
    extension: () => extension,
    link_in: () => link_in,
    lookup: () => lookup,
    sharex_config: () => sharex_config,
    sharex_template: () => sharex_template
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/file-upload/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.file-upload",
    name: "File Upload",
    version: "1.0.3",
    description: "Sends files you attach to a host of your choosing instead of Discord, and puts the link in your message: Zipline, E-Z Host, Nest, Catbox, Litterbox (files that expire), 0x0.st, GoFile, tmpfiles.org, buzzheavier, temp.sh, filebin, PixelVault, PixelDrain, a ShareX custom uploader, WebDAV (Nextcloud, ownCloud) or your own server. Only files over a size you set, or every file. A port of Equicord's FileUpload.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/file-upload",
    source: "https://github.com/yapfast/plugins/tree/main/packages/file-upload",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "uploads.intercept",
        "network",
        "clipboard.write"
      ],
      network: [
        "catbox.moe",
        "litterbox.catbox.moe",
        "0x0.st",
        "api.e-z.host",
        "nest.rip",
        "upload.gofile.io",
        "tmpfiles.org",
        "w.buzzheavier.com",
        "temp.sh",
        "filebin.net",
        "pixelvault.co",
        "pixeldrain.com"
      ]
    },
    settings: [
      {
        key: "service",
        type: "select",
        label: "Upload service",
        description: "Choose where FileUpload sends new files.",
        default: "zipline",
        options: [
          {
            value: "zipline",
            label: "Zipline"
          },
          {
            value: "ezhost",
            label: "E-Z Host"
          },
          {
            value: "nest",
            label: "Nest"
          },
          {
            value: "catbox",
            label: "Catbox.moe"
          },
          {
            value: "0x0",
            label: "0x0.st"
          },
          {
            value: "litterbox",
            label: "Litterbox"
          },
          {
            value: "gofile",
            label: "GoFile"
          },
          {
            value: "tmpfiles",
            label: "tmpfiles.org"
          },
          {
            value: "buzzheavier",
            label: "buzzheavier.com"
          },
          {
            value: "tempsh",
            label: "temp.sh"
          },
          {
            value: "filebin",
            label: "filebin.net"
          },
          {
            value: "pixelvault",
            label: "PixelVault"
          },
          {
            value: "pixeldrain",
            label: "PixelDrain"
          },
          {
            value: "sharex",
            label: "ShareX Custom Uploader"
          },
          {
            value: "webdav",
            label: "WebDAV (Nextcloud/Owncloud)"
          },
          {
            value: "custom",
            label: "My own server"
          }
        ]
      },
      {
        key: "zipline_url",
        type: "string",
        label: "Service URL",
        description: "The URL of your Zipline instance. The first time, Yapfast asks you to allow its host.",
        default: "",
        max_length: 512,
        placeholder: "https://your-zipline-instance.com",
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: {
          show: {
            setting: "service",
            is: "zipline"
          }
        }
      },
      {
        key: "zipline_token",
        type: "string",
        secret: !0,
        label: "Zipline token",
        description: "Your Zipline API authorization token",
        default: "",
        max_length: 512,
        placeholder: "Your Zipline API token",
        when: {
          show: {
            setting: "service",
            is: "zipline"
          }
        }
      },
      {
        key: "zipline_folder",
        type: "string",
        label: "Folder ID",
        description: "Folder ID for uploads (leave empty for no folder)",
        default: "",
        max_length: 128,
        placeholder: "Leave empty for no folder",
        when: {
          show: {
            setting: "service",
            is: "zipline"
          }
        }
      },
      {
        key: "zipline_strip_extension",
        type: "bool",
        label: "Strip file extension",
        description: "Remove the file extension from the generated URL",
        default: !1,
        when: {
          show: {
            setting: "service",
            is: "zipline"
          }
        }
      },
      {
        key: "zipline_original_name",
        type: "bool",
        label: "Save original file name",
        description: "Whether the file name will be saved on Zipline and restored on download, regardless of the chosen URL format",
        default: !1,
        when: {
          show: {
            setting: "service",
            is: "zipline"
          }
        }
      },
      {
        key: "ezhost_key",
        type: "string",
        secret: !0,
        label: "E-Z Host API key",
        description: "Your E-Z Host API key",
        default: "",
        max_length: 512,
        placeholder: "Your E-Z Host API key",
        when: {
          show: {
            setting: "service",
            is: "ezhost"
          }
        }
      },
      {
        key: "nest_token",
        type: "string",
        secret: !0,
        label: "Nest token",
        description: "Your Nest API authorization token",
        default: "",
        max_length: 512,
        placeholder: "Your Nest API token",
        when: {
          show: {
            setting: "service",
            is: "nest"
          }
        }
      },
      {
        key: "catbox_userhash",
        type: "string",
        secret: !0,
        label: "Catbox userhash",
        description: "Your Catbox userhash for account binding, leave empty for anonymous uploads.",
        default: "",
        max_length: 128,
        placeholder: "Your Catbox userhash",
        when: {
          show: {
            setting: "service",
            is: "catbox"
          }
        }
      },
      {
        key: "expiry",
        type: "select",
        label: "Litterbox expiry",
        description: "How long uploads are retained",
        default: "24h",
        options: [
          {
            value: "1h",
            label: "1 hour"
          },
          {
            value: "12h",
            label: "12 hours"
          },
          {
            value: "24h",
            label: "24 hours"
          },
          {
            value: "72h",
            label: "72 hours"
          }
        ],
        when: {
          show: {
            setting: "service",
            is: "litterbox"
          }
        }
      },
      {
        key: "gofile_token",
        type: "string",
        secret: !0,
        label: "GoFile token",
        description: "Optional GoFile token to upload into your account.",
        default: "",
        max_length: 512,
        placeholder: "Optional GoFile token",
        when: {
          show: {
            setting: "service",
            is: "gofile"
          }
        }
      },
      {
        key: "pixelvault_key",
        type: "string",
        secret: !0,
        label: "PixelVault upload key",
        description: "Your PixelVault authorization key.",
        default: "",
        max_length: 512,
        placeholder: "Your PixelVault upload key",
        when: {
          show: {
            setting: "service",
            is: "pixelvault"
          }
        }
      },
      {
        key: "pixeldrain_key",
        type: "string",
        secret: !0,
        label: "PixelDrain API key",
        description: "Optional PixelDrain API key for authenticated uploads. Leave empty for anonymous uploads.",
        default: "",
        max_length: 512,
        placeholder: "Your PixelDrain API key",
        when: {
          show: {
            setting: "service",
            is: "pixeldrain"
          }
        }
      },
      {
        key: "sharex_config",
        type: "string",
        secret: !0,
        label: "ShareX custom uploader config",
        description: "Paste your ShareX custom uploader JSON (.sxcu/.json). DestinationType must include FileUploader or ImageUploader. The first time, Yapfast asks you to allow its host.",
        default: "",
        max_length: 4096,
        when: {
          show: {
            setting: "service",
            is: "sharex"
          }
        }
      },
      {
        key: "webdav_url",
        type: "string",
        label: "Server URL",
        description: "Base WebDAV URL (e.g. https://nextcloud.example.com/remote.php/dav/files/username). The first time, Yapfast asks you to allow its host.",
        default: "",
        max_length: 512,
        placeholder: "https://nextcloud.example.com/remote.php/dav/files/username",
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: {
          show: {
            setting: "service",
            is: "webdav"
          }
        }
      },
      {
        key: "webdav_username",
        type: "string",
        label: "Username",
        description: "WebDAV username",
        default: "",
        max_length: 128,
        placeholder: "username",
        when: {
          show: {
            setting: "service",
            is: "webdav"
          }
        }
      },
      {
        key: "webdav_password",
        type: "string",
        secret: !0,
        label: "Password or app token",
        description: "WebDAV password or app token",
        default: "",
        max_length: 512,
        placeholder: "password or app token",
        when: {
          show: {
            setting: "service",
            is: "webdav"
          }
        }
      },
      {
        key: "webdav_directory",
        type: "string",
        label: "Upload directory",
        description: "Optional subdirectory on the server to upload into (e.g. uploads)",
        default: "",
        max_length: 512,
        placeholder: "Leave empty for root directory",
        when: {
          show: {
            setting: "service",
            is: "webdav"
          }
        }
      },
      {
        key: "webdav_server",
        type: "select",
        label: "Server type",
        description: "Select your WebDAV server type. Nextcloud and ownCloud will create a public share link. Generic returns the raw file URL.",
        default: "nextcloud",
        options: [
          {
            value: "nextcloud",
            label: "Nextcloud"
          },
          {
            value: "owncloud",
            label: "ownCloud"
          },
          {
            value: "generic",
            label: "Generic WebDAV"
          }
        ],
        when: {
          show: {
            setting: "service",
            is: "webdav"
          }
        }
      },
      {
        key: "webdav_share",
        type: "select",
        label: "Share link format",
        description: "How to return the public share link. Share Page links to a web page; Direct Download links straight to the file; Markdown Link wraps the share page in a clickable filename.",
        default: "share-page",
        options: [
          {
            value: "share-page",
            label: "Share Page"
          },
          {
            value: "direct-download",
            label: "Direct Download"
          },
          {
            value: "markdown",
            label: "Markdown Link"
          }
        ],
        when: {
          show: [
            {
              setting: "service",
              is: "webdav"
            },
            {
              setting: "webdav_server",
              not: "generic"
            }
          ]
        }
      },
      {
        key: "url",
        type: "string",
        label: "Server's upload address",
        description: "The first time, Yapfast asks you to allow its host.",
        default: "",
        max_length: 512,
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: {
          show: {
            setting: "service",
            is: "custom"
          }
        }
      },
      {
        key: "field",
        type: "string",
        label: "The file's form field",
        default: "file",
        max_length: 64,
        when: {
          show: {
            setting: "service",
            is: "custom"
          }
        }
      },
      {
        key: "header",
        type: "string",
        label: "Header name, for a token",
        description: "Such as Authorization. Empty sends none.",
        default: "",
        max_length: 64,
        when: {
          show: {
            setting: "service",
            is: "custom"
          }
        }
      },
      {
        key: "token",
        type: "string",
        secret: !0,
        label: "Header value",
        default: "",
        max_length: 512,
        when: {
          show: {
            setting: "service",
            is: "custom"
          }
        }
      },
      {
        key: "path",
        type: "string",
        label: "Where the link is in the answer",
        description: "Empty: the answer is the link. For JSON, a dotted path such as files.0.url (Zipline).",
        default: "",
        max_length: 128,
        when: {
          show: {
            setting: "service",
            is: "custom"
          }
        }
      },
      {
        key: "strip_query",
        type: "bool",
        label: "Strip query parameters",
        description: "Strip query parameters from the uploaded file URL.",
        default: !1
      },
      {
        key: "embed_proxy",
        type: "bool",
        label: "Use embed proxy",
        description: "Wrap uploaded video links with discord.nfp.is, an embed proxy service, for better Discord previews. The proxy sees every video link it wraps.",
        default: !1
      },
      {
        key: "original_name",
        type: "bool",
        label: "Preserve original filename",
        description: "Use the original filename instead of naming uploads as upload.ext.",
        default: !0
      },
      {
        key: "auto_copy",
        type: "bool",
        label: "Auto copy URL",
        description: "Automatically copy the uploaded file URL to clipboard.",
        default: !0
      },
      {
        key: "insert",
        type: "bool",
        label: "Insert URL into chat input",
        description: "After upload, insert the resulting URL into the current chat input. Off, the file leaves the message and only its link is copied or shown.",
        default: !1
      },
      {
        key: "angle",
        type: "bool",
        label: "Format inserted URL",
        description: "Wrap inserted URLs in angle brackets to avoid Discord preview embedding.",
        default: !1,
        when: {
          enable: {
            setting: "insert",
            is: !0
          }
        }
      },
      {
        key: "spoiler",
        type: "bool",
        label: "Put the link in spoiler bars",
        default: !1,
        when: {
          enable: {
            setting: "insert",
            is: !0
          }
        }
      },
      {
        key: "when",
        type: "select",
        label: "Respect Discord file size limit",
        description: "Use FileUpload only for files larger than your current Discord upload limit.",
        default: "over",
        options: [
          {
            value: "over",
            label: "Files over the size below"
          },
          {
            value: "always",
            label: "Every file"
          }
        ]
      },
      {
        key: "over_mb",
        type: "number",
        label: "Discord limit override (MB)",
        description: "Manual Discord file size limit in MB. 10 is Discord's limit without Nitro.",
        default: 10,
        min: 0,
        max: 1e4,
        when: {
          show: {
            setting: "when",
            is: "over"
          }
        }
      },
      {
        key: "allowed_types",
        type: "string",
        label: "Allowed file types",
        description: "Comma-separated list of extensions (e.g. png,jpg,gif). Leave empty to allow all.",
        default: "",
        max_length: 512,
        placeholder: "png,jpg,gif,mp4,webp"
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
  var ok_or_else = (x, fn) => x ?? error(fn()), map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var is_some_and = (x, fn) => x != null && fn(x), is_none_or = (x, fn) => x == null || fn(x);
  function get(x, k) {
    if (x == null)
      return;
    if (k?.start != null && k[Symbol.iterator])
      return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length ? x.slice(k.start, k.end) : void 0;
    if (has(x, k))
      return x[k];
  }
  var contains_key = has;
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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0, as_bool = (x) => typeof x === "boolean" ? x : void 0;
  var as_object = (x) => object(x) ? x : void 0;
  var is_array = Array.isArray, is_object = object;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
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
  var wrapping_mul = (a, b) => Math.imul(a, b) >>> 0;
  var chars = (x) => iter(Array.from(x));
  var char = (x) => typeof x === "number" ? String.fromCharCode(x) : x, is_whitespace = (x) => /^\s$/u.test(char(x));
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
  var strip_prefix = (x, p) => starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : void 0;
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
  var trim_matches = (x, p) => trim_start_matches(trim_end_matches(x, p), p);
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
  var lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
  function splitn(x, n, p) {
    let a = [];
    while (a.length < n - 1) {
      let pair = split_once(x, p);
      if (!pair)
        break;
      a.push(pair[0]), x = pair[1];
    }
    return iter([...a, x]);
  }
  function replace(x, p, v) {
    if (x instanceof Pattern)
      return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
    return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => test(p, c) ? v : c).join("");
  }
  var replacen = (x, p, v, n) => [...splitn(x, n + 1, p)].join(v);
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
  var as_bytes = bytesArray;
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
  var to_le_bytes = (x, n = 4) => Array.from({ length: n }, (_, i) => x >>> i * 8 & 255);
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
  var http_HttpRequest_post = (url) => new HttpRequest("POST", url);
  function extended(x, more) {
    if (typeof x === "string")
      return x + [...array(more)].join("");
    return extend(x, more), x;
  }
  class Pattern {
    constructor(source) {
      this.source = source, this.flags = "";
    }
    $case_insensitive(yes) {
      if (yes)
        this.flags += "i";
      return this;
    }
    $multi_line(yes) {
      if (yes)
        this.flags += "m";
      return this;
    }
    $dot_matches_new_line(yes) {
      if (yes)
        this.flags += "s";
      return this;
    }
    $size_limit(limit) {
      return this.limit = limit, this;
    }
    $build() {
      if (this.source.length > (this.limit ?? 65536))
        return error("Pattern too long");
      try {
        return this.re = new RegExp(this.source.replace(/^\(\?i\)/, ""), this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g"), this;
      } catch (e) {
        return error(String(e));
      }
    }
    $is_match(text) {
      return this.re.lastIndex = 0, this.re.test(text);
    }
    $replace_all(text, replacement) {
      return text.replace(this.re, replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n));
    }
    $find_iter(text) {
      return iter([...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        $start: () => m.index,
        $end: () => m.index + m[0].length
      })));
    }
    $captures(text) {
      return this.re.lastIndex = 0, this.re.exec(text) ?? void 0;
    }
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
  function status_of(answer) {
    if (answer === "unsupported")
      return error("unsupported");
    if ("ok" in answer)
      return answer.ok.status;
    return error("denied" in answer ? answer.denied.reason : ("error" in answer) ? answer.error.message : "pending");
  }
  function body_text(answer) {
    let status = status_of(answer);
    if (answer === "unsupported" || !("ok" in answer))
      return status;
    let { bytes, body_base64 } = answer.ok;
    if (!body_base64 && bytes)
      return error("the answer was " + bytes + " bytes, more than one answer carries");
    let text = body_base64 ? from_utf8(base64_decode(body_base64)) : "";
    return typeof text === "string" ? [status, text] : error("invalid response text");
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
  function settings_form(keys) {
    return { kind: "settings_form", options: keys };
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
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/file-upload/main.js
  var VIDEO = ["mp4", "webm", "mov", "mkv", "avi", "m4v", "ogv", "wmv", "flv", "3gp", "mpeg", "mpg"];
  function link_in(body, path) {
    try {
      let body1 = body.trim();
      if (is_empty(path.trim()))
        return starts_with(body1, "http") ? (() => (lines(body1).next() ?? body1).trim())() : void 0;
      let value = requireValue(ok(json(body1)));
      return and_then(lookup(value, path), (value2) => map(as_str(value2), to_owned));
    } catch (error) {
      return propagate(error);
    }
  }
  function lookup(value, path) {
    try {
      let path3 = replace(replace(path, "[", "."), "]", ""), at = value;
      for (let item4 of items(filter(split(path3, "."), (part) => !is_empty(part)))) {
        let part = item4;
        at = (() => {
          let value5 = parse(part);
          if (!failed(value5) && (() => {
            let index = value5;
            return is_array(at);
          })())
            return requireValue(get(at, value5));
          else
            return requireValue(get(at, part));
        })();
      }
      return at;
    } catch (error) {
      return propagate(error);
    }
  }
  function extension(name) {
    return map(rsplit_once(name, "."), (arg6) => arg6[1].toLowerCase()) ?? "";
  }
  function allowed(list, name) {
    let wanted = collect(filter(map(split(list, (c) => equal(c, ",") || equal(c, ";") || is_whitespace(c)), (ext) => trim_start_matches(ext.trim(), ".").toLowerCase()), (ext) => !is_empty(ext)));
    return is_empty(wanted) || contains(wanted, extension(name));
  }
  function sharex_template(template, text, value) {
    let out = "", rest = template.trim();
    while (!is_empty(rest)) {
      let value7 = iter([
        find(rest, "$response$"),
        find(rest, "{response}"),
        find(rest, "$json:"),
        find(rest, "{json:")
      ]).flatten().min();
      if (value7 == null) {
        out += rest;
        break;
      }
      let at = value7;
      if (out += rest.slice(0, at), rest = rest.slice(at, void 0), starts_with(rest, "$response$") || starts_with(rest, "{response}")) {
        out += text, rest = rest.slice(10, void 0);
        continue;
      }
      let close8;
      if (starts_with(rest, "$"))
        close8 = "$";
      else
        close8 = "}";
      let value9 = map(find(rest.slice(1, void 0), close8), (end) => end + 1);
      if (value9 == null) {
        out += rest;
        break;
      }
      let end = value9, path = rest.slice(6, end);
      {
        let value10 = lookup(value, path);
        if (value10 != null && typeof value10 === "string")
          out += value10;
        else if (value10 != null && value10 === null || value10 == null)
          ;
        else if (value10 != null)
          out += to_string(value10);
      }
      rest = rest.slice(end + 1, void 0);
    }
    return out;
  }
  function sharex_config(text) {
    try {
      let value = requireValue(map_err(json(trim_start_matches(text, "\uFEFF").trim()), (arg11) => "Invalid ShareX JSON"));
      if (!is_object(value))
        return error("ShareX config must be a JSON object");
      if (is_none_or(as_str(value?.RequestURL), (url) => is_empty(url.trim())))
        return error("ShareX RequestURL is required");
      let kinds = collect(filter(map(split(as_str(value?.DestinationType) ?? "", ","), trim), (kind) => !is_empty(kind)));
      if (!is_empty(kinds) && !iter(kinds).any((kind) => equal(kind, "FileUploader") || equal(kind, "ImageUploader")))
        return error("ShareX DestinationType must include FileUploader or ImageUploader");
      return value;
    } catch (error) {
      return propagate(error);
    }
  }
  function answer_link(held_service, status, body, path, sharex) {
    try {
      let value = json(body.trim()) ?? null, text = body.trim();
      if (!contains(range(200, 300), status)) {
        if (equal(held_service, "sharex")) {
          let said = sharex_template(as_str(sharex?.ErrorMessage) ?? "", text, value);
          if (!is_empty(said.trim()))
            return error(said);
        }
        {
          let value12, message;
          if (equal(held_service, "pixeldrain") && (value12 = as_str(value?.message), value12 != null) && (message = value12, !0))
            return error(message);
        }
        return error(`the host answered ${status}`);
      }
      let none = () => "No URL returned from upload", string = (path13) => filter(map(and_then(lookup(value, path13), as_str), to_owned), (s) => !is_empty(s));
      {
        let value14 = held_service;
        if (value14 === "zipline")
          return ok_or_else(string("files.0.url"), none);
        else if (value14 === "nest")
          return ok_or_else(string("fileURL"), none);
        else if (value14 === "ezhost") {
          if (!equal(as_bool(value?.success), !0))
            return error(otherwise(string("error"), () => "Upload failed"));
          return ok_or_else(otherwise(string("imageUrl"), () => string("rawUrl")), none);
        } else if (value14 === "gofile") {
          if (!equal(as_str(value?.status), "ok"))
            return error(otherwise(string("error"), () => "Upload failed"));
          return ok_or_else(otherwise(string("data.downloadPage"), () => map(string("data.code"), (code) => `https://gofile.io/d/${code}`)), none);
        } else if (value14 === "tmpfiles") {
          let url = requireValue(ok_or_else(filter(string("data.url"), (arg15) => equal(as_str(value?.status), "success")), none));
          return (() => {
            if (contains(url, "tmpfiles.org/") && !contains(url, "/dl/"))
              return replacen(url, "tmpfiles.org/", "tmpfiles.org/dl/", 1);
            else
              return url;
          })();
        } else if (value14 === "buzzheavier") {
          let value16 = [as_u64(value?.code), string("data.id")];
          if (value16[0] != null && value16[0] === 201 && value16[1] != null)
            return `https://buzzheavier.com/${value16[1]}`;
          else if ((() => !is_empty(text))())
            return text;
          else
            return error(none());
        } else if (value14 === "pixelvault")
          return ok_or_else(otherwise(otherwise(string("resource"), () => string("url")), () => !is_empty(text) ? (() => text)() : void 0), none);
        else if (value14 === "pixeldrain")
          return ok_or_else(map(string("id"), (id) => `https://pixeldrain.com/u/${id}`), () => otherwise(string("message"), none));
        else if (value14 === "sharex") {
          let configured = sharex_template(as_str(sharex?.URL) ?? "", text, value), fallback17;
          {
            let value18 = value;
            if (object(value18) && (() => contains_key(value18, "url"))()) {
              let map = value18;
              fallback17 = as_str(value?.url) ?? "";
            } else
              fallback17 = text;
          }
          let url19;
          if (is_empty(configured.trim()))
            url19 = fallback17;
          else
            url19 = configured.trim();
          if (is_empty(url19))
            return error("No URL returned from ShareX uploader");
          else
            return url19;
        } else if (value14 === "custom")
          return ok_or_else(link_in(body, path), none);
        else
          return ok_or_else(!is_empty(text) ? (() => (lines(text).next() ?? text).trim())() : void 0, none);
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function dress(link, strip_query, embed_proxy) {
    let link20 = link.trim();
    {
      let value21, base;
      if (strip_query && (value21 = split_once(link20, "?"), value21 != null) && (base = value21[0], !0))
        link20 = base;
    }
    let path = split(link20, ["?", "#"]).next() ?? link20, video = contains(VIDEO, as_str(extension(rsplit(path, "/").next() ?? path)));
    if (embed_proxy && video)
      link20 = `https://discord.nfp.is/?v=${url_encode(link20)}`;
    return link20;
  }
  function basic(user, password) {
    return `Basic ${base64_encode(as_bytes(`${user}:${password}`))}`;
  }
  function bin_name(now, upload, name) {
    let hash = 14695981039346655000;
    for (let item22 of items(iter(to_le_bytes(now)).chain(iter(to_le_bytes(upload))).chain(as_bytes(name))))
      hash ^= Number(item22), hash = wrapping_mul(hash, 1099511628211);
    return `${format(hash & 281474976710655, "012x")}`;
  }

  class Held {
    name = "";
    sent_as = "";
    service = "";
    known = "";
    webdav_path = "";
  }

  class FileUpload {
    host = new Host;
    held = Object.create(null);
    $s(key) {
      return this.host.string(key).trim();
    }
    $request(upload, held) {
      try {
        let configure = () => "Please configure FileUpload settings first", name = clone(held.sent_as), form = (field, fields) => ({
          field,
          filename: clone(name),
          content_type: void 0,
          fields
        }), raw = (method, url) => {
          let request = http_HttpRequest_post(url).$with_upload(upload, void 0);
          return request.method = method, request;
        }, encoded = url_encode(name);
        return (() => {
          let value23 = as_str(this.host.string("service"));
          if (value23 === "zipline") {
            let value24 = [this.$s("zipline_url"), this.$s("zipline_token")], url = value24[0], token = value24[1];
            if (!starts_with(url, "https://") || is_empty(token))
              return error(configure());
            let request = http_HttpRequest_post(`${trim_end_matches(url, "/")}/api/upload`).$with_upload(upload, form("file", [])).$with_header("Authorization", token), folder = this.$s("zipline_folder");
            if (!is_empty(folder))
              request = request.$with_header("x-zipline-folder", folder);
            if (this.host.boolean("zipline_strip_extension"))
              request = request.$with_header("x-zipline-extensionless", "true");
            if (this.host.boolean("zipline_original_name"))
              request = request.$with_header("x-zipline-original-name", "true");
            return request;
          } else if (value23 === "ezhost") {
            let key = this.$s("ezhost_key");
            if (is_empty(key))
              return error(configure());
            return http_HttpRequest_post("https://api.e-z.host/files").$with_upload(upload, form("file", [])).$with_header("key", key);
          } else if (value23 === "nest") {
            let token = this.$s("nest_token");
            if (is_empty(token))
              return error(configure());
            return http_HttpRequest_post("https://nest.rip/api/files/upload").$with_upload(upload, form("file", [])).$with_header("Authorization", token);
          } else if (value23 === "litterbox")
            return http_HttpRequest_post("https://litterbox.catbox.moe/resources/internals/api.php").$with_upload(upload, form("fileToUpload", [
              ["reqtype", "fileupload"],
              ["time", this.host.string("expiry")]
            ]));
          else if (value23 === "0x0")
            return http_HttpRequest_post("https://0x0.st").$with_upload(upload, form("file", []));
          else if (value23 === "gofile") {
            let token = this.$s("gofile_token"), fields25;
            if (is_empty(token))
              fields25 = [];
            else
              fields25 = [["token", token]];
            return http_HttpRequest_post("https://upload.gofile.io/uploadfile").$with_upload(upload, form("file", fields25));
          } else if (value23 === "tmpfiles")
            return http_HttpRequest_post("https://tmpfiles.org/api/v1/upload").$with_upload(upload, form("file", []));
          else if (value23 === "buzzheavier")
            return raw("PUT", `https://w.buzzheavier.com/${encoded}`);
          else if (value23 === "tempsh")
            return http_HttpRequest_post("https://temp.sh/upload").$with_upload(upload, form("file", []));
          else if (value23 === "filebin") {
            let url = `https://filebin.net/${bin_name(now_ms(), upload, name)}/${encoded}`;
            return held.known = clone(url), http_HttpRequest_post(url).$with_upload(upload, form("file", []));
          } else if (value23 === "pixelvault") {
            let key = this.$s("pixelvault_key");
            if (is_empty(key))
              return error(configure());
            return http_HttpRequest_post("https://pixelvault.co/").$with_upload(upload, form("file", [])).$with_header("Authorization", key);
          } else if (value23 === "pixeldrain") {
            let request = raw("PUT", `https://pixeldrain.com/api/file/${encoded}`), key = this.$s("pixeldrain_key");
            if (!is_empty(key))
              request = request.$with_header("Authorization", basic("", key));
            return request;
          } else if (value23 === "sharex") {
            let config = requireValue(sharex_config(this.host.string("sharex_config"))), url = (as_str(config?.RequestURL) ?? "").trim(), fill = (value) => {
              let text26;
              {
                let value27 = value;
                if (typeof value27 === "string")
                  text26 = clone(value27);
                else
                  text26 = to_string(value27);
              }
              return replace(replace(text26, "$filename$", name), "{filename}", name);
            }, pairs = (key) => map(as_object(config[key]), (map2) => collect(map(iter(map2), (arg28) => {
              let k = arg28[0], v = arg28[1];
              return [clone(k), fill(v)];
            }))) ?? [], method = (as_str(config?.RequestMethod) ?? "POST").toUpperCase(), headers = pairs("Headers"), request29;
            {
              let value30 = as_str((as_str(config?.Body) ?? "MultipartFormData").toLowerCase());
              if (value30 === "multipartformdata" || value30 === "formdata") {
                let field = as_str(config?.FileFormName) ?? "file";
                request29 = http_HttpRequest_post(url).$with_upload(upload, form(field, pairs("Arguments")));
              } else if (value30 === "binary")
                request29 = http_HttpRequest_post(url).$with_upload(upload, void 0);
              else if (value30 === "json") {
                let body = dictionary(map(iter(pairs("Arguments")), (arg31) => {
                  let k = arg31[0], v = arg31[1];
                  return [k, v];
                })), request = http_HttpRequest_post(url).$with_body(to_string(body));
                if (!iter(headers).any((arg32) => {
                  let k = arg32[0];
                  return eq_ignore_ascii_case(k, "content-type");
                }))
                  request = request.$with_header("content-type", "application/json");
                request29 = request;
              } else
                return error(`Unsupported ShareX Body type: ${value30}`);
            }
            request29.method = method;
            for (let item33 of items(headers)) {
              let key = item33[0], value = item33[1];
              if (!(eq_ignore_ascii_case(key, "content-type") && is_some_and(request29.body_upload, (body) => body.form != null)))
                request29 = request29.$with_header(key, value);
            }
            return request29;
          } else if (value23 === "webdav") {
            let base = this.$s("webdav_url");
            if (!starts_with(base, "https://"))
              return error(configure());
            let dir = trim_matches(this.$s("webdav_directory"), "/");
            held.webdav_path = (() => {
              if (is_empty(dir))
                return clone(name);
              else
                return `${dir}/${name}`;
            })();
            let encoded_dir34;
            if (is_empty(dir))
              encoded_dir34 = "";
            else
              encoded_dir34 = collect(map(split(dir, "/"), url_encode)).join("/") + "/";
            let url = `${trim_end_matches(base, "/")}/${encoded_dir34}${encoded}`;
            held.known = clone(url);
            let request = raw("PUT", url).$with_header("Content-Type", "application/octet-stream"), value35 = [this.$s("webdav_username"), this.$s("webdav_password")], user = value35[0], password = value35[1];
            if (!is_empty(user) && !is_empty(password))
              request = request.$with_header("Authorization", basic(user, password));
            return request;
          } else if (value23 === "custom") {
            let url = this.host.string("url");
            if (!starts_with(url, "https://"))
              return error(configure());
            let request = http_HttpRequest_post(url).$with_upload(upload, form(this.host.string("field"), [])), header = this.host.string("header");
            if (!is_empty(header.trim()))
              request = request.$with_header(header.trim(), this.host.string("token"));
            return request;
          } else {
            let fields = [["reqtype", "fileupload"]], hash = this.$s("catbox_userhash");
            if (!is_empty(hash))
              fields = append(fields, ["userhash", hash]);
            return http_HttpRequest_post("https://catbox.moe/user/api.php").$with_upload(upload, form("fileToUpload", fields));
          }
        })();
      } catch (error) {
        return propagate(error);
      }
    }
    $webdav_share(upload, held) {
      let base = this.$s("webdav_url"), origin = collect(splitn(base, 4, "/").take(3)).join("/"), version36;
      if (equal(this.host.string("webdav_server"), "owncloud"))
        version36 = "v1";
      else
        version36 = "v2";
      let body = `path=${url_encode(`/${held.webdav_path}`)}&shareType=3&permissions=1`, request = http_HttpRequest_post(`${origin}/ocs/${version36}.php/apps/files_sharing/api/v1/shares?format=json`).$with_body(body).$with_header("OCS-APIRequest", "true").$with_header("Content-Type", "application/x-www-form-urlencoded"), value37 = [this.$s("webdav_username"), this.$s("webdav_password")], user = value37[0], password = value37[1];
      if (!is_empty(user) && !is_empty(password))
        request = request.$with_header("Authorization", basic(user, password));
      insert(this.held, upload, clone(held));
      {
        let answer = this.host.ask("http.fetch", request, `share:${upload}`);
        if (answer != null)
          this.$shared(upload, answer);
      }
      return !0;
    }
    $shared(upload, answer) {
      let held = remove(this.held, upload) ?? "", base = this.$s("webdav_url"), origin = collect(splitn(base, 4, "/").take(3)).join("/"), link39;
      {
        let value40 = body_text(answer);
        if (!failed(value40) && (() => {
          let status = value40[0], body = value40[1];
          return contains(range(200, 300), status);
        })()) {
          let status = value40[0], body = value40[1];
          {
            let value = json(body) ?? null;
            {
              let value41 = filter(as_str(value?.ocs?.data?.token), (token) => !is_empty(token));
              if (value41 != null) {
                let token = value41;
                {
                  let page = otherwise(map(as_str(value?.ocs?.data?.url), to_owned), () => `${origin}/s/${token}`), direct42;
                  if (equal(this.host.string("webdav_server"), "owncloud"))
                    direct42 = `${origin}/remote.php/dav/public-files/${token}`;
                  else
                    direct42 = `${origin}/public.php/dav/files/${token}`;
                  link39 = (() => {
                    let value43 = as_str(this.host.string("webdav_share"));
                    if (value43 === "direct-download")
                      return direct42;
                    else if (value43 === "markdown")
                      return `[${held.sent_as}](${direct42})`;
                    else
                      return page;
                  })();
                }
              } else if (value41 == null)
                link39 = error("Failed to create public share: no token in response");
            }
          }
        } else if (!failed(value40)) {
          let status = value40[0];
          link39 = error(`Failed to create public share: ${status}`);
        } else if (failed(value40)) {
          let why = value40.failure;
          link39 = error(`Failed to create public share: ${why}`);
        }
      }
      this.$finish(upload, held, link39);
    }
    $uploaded(upload, answer) {
      let held = remove(this.held, upload) ?? "", result44;
      {
        let value45 = body_text(answer);
        if (!failed(value45)) {
          let status = value45[0], body = value45[1];
          if (equal(held.service, "webdav") && contains(range(200, 300), status)) {
            if (!equal(this.host.string("webdav_server"), "generic") && this.$webdav_share(upload, held))
              return;
            result44 = clone(held.known);
          } else if (equal(held.service, "filebin") && contains(range(200, 300), status))
            result44 = clone(held.known);
          else {
            let sharex = sharex_config(this.host.string("sharex_config")) ?? null;
            result44 = answer_link(held.service, status, body, this.host.string("path"), sharex);
          }
        } else if (failed(value45)) {
          let why = value45.failure;
          result44 = error(why);
        }
      }
      this.$finish(upload, held, result44);
    }
    $finish(upload, held, result) {
      let value46 = result;
      if (!failed(value46)) {
        let link = value46;
        {
          let link47 = dress(link, this.host.boolean("strip_query"), this.host.boolean("embed_proxy")), copy = this.host.boolean("auto_copy");
          if (copy)
            post("clipboard.write", { text: link47 });
          if (this.host.boolean("insert")) {
            let shown48;
            if (this.host.boolean("angle") && !starts_with(link47, "["))
              shown48 = `<${link47}>`;
            else
              shown48 = link47;
            let insert49;
            if (this.host.boolean("spoiler"))
              insert49 = `||${shown48}|| `;
            else
              insert49 = `${shown48} `;
            if (post("uploads.finish", { upload, send: "nothing", insert: insert49 }), copy)
              toast("Upload successful, URL copied to clipboard");
          } else
            post("uploads.finish", { upload, send: "nothing" }), toast((() => {
              if (copy)
                return "Upload successful, URL copied to clipboard";
              else
                return "Upload successful";
            })());
        }
      } else if (failed(value46)) {
        let why = value46.failure;
        toast(`Upload failed: ${why}; ${held.name} goes to Discord as usual`), post("uploads.finish", { upload, send: "original" });
      }
    }
    $page() {
      let form = (keys) => row([settings_form(keys)]), rows = group("Upload service", [
        form([
          "service",
          "zipline_url",
          "zipline_token",
          "zipline_folder",
          "zipline_strip_extension",
          "zipline_original_name",
          "ezhost_key",
          "nest_token",
          "catbox_userhash",
          "expiry",
          "gofile_token",
          "pixelvault_key",
          "pixeldrain_key",
          "sharex_config",
          "webdav_url",
          "webdav_username",
          "webdav_password",
          "webdav_directory",
          "webdav_server",
          "webdav_share",
          "url",
          "field",
          "header",
          "token",
          "path"
        ])
      ]);
      if (equal(this.host.string("service"), "sharex"))
        rows = append(rows, row([
          setting("ShareX Config Actions", "Validate the pasted config", small(secondary("sharex.check", "Validate")))
        ]));
      rows = extended(rows, group("Upload behavior", [
        form(["strip_query", "embed_proxy", "original_name", "auto_copy", "insert", "angle", "spoiler"])
      ])), rows = extended(rows, group("Discord integration", [form(["when", "over_mb", "allowed_types"])])), set_slot("settings.page", tree(rows));
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item50 of items(answers.replies)) {
        let tag = item50[0], answer = item50[1];
        {
          let value51, upload;
          if ((value51 = and_then(strip_prefix(tag, "upload:"), (id) => ok(parse(id))), value51 != null) && (upload = value51, !0))
            this.$uploaded(upload, answer);
          else {
            let value52, upload;
            if ((value52 = and_then(strip_prefix(tag, "share:"), (id) => ok(parse(id))), value52 != null) && (upload = value52, !0))
              this.$shared(upload, answer);
          }
        }
      }
      if (touched)
        this.$page();
    }
    $input(_ctx, input) {
      let value53 = input;
      if (value53?.kind !== "widget")
        return;
      let { slot, id } = value53;
      if (!equal(slot, "settings.page"))
        return;
      {
        let value54 = as_str(id);
        if (value54 === "#opened")
          this.$page();
        else if (value54 === "sharex.check") {
          let value55 = sharex_config(this.host.string("sharex_config"));
          if (!failed(value55))
            toast("ShareX config is valid");
          else if (failed(value55)) {
            let why = value55.failure;
            toast(why);
          }
        }
      }
    }
    $hook(_ctx, hook) {
      let value56 = hook.subject.attachment;
      if (value56 == null)
        return "unchanged";
      let file = value56;
      if (equal(file.upload, 0))
        return "unchanged";
      let over = integer(Math.max(this.host.number("over_mb"), 0) * 1024 * 1024);
      if (equal(this.host.string("when"), "over") && file.bytes <= over)
        return "unchanged";
      if (!allowed(this.host.string("allowed_types"), file.name))
        return toast("File type not allowed by current filter"), "unchanged";
      let sent_as57;
      if (this.host.boolean("original_name") || is_empty(file.name))
        sent_as57 = clone(file.name);
      else {
        let value58 = extension(file.name);
        if ((() => is_empty(value58))()) {
          let ext = value58;
          sent_as57 = "upload";
        } else
          sent_as57 = `upload.${value58}`;
      }
      let held = Object.assign(new Held, {
        name: clone(file.name),
        sent_as: sent_as57,
        service: this.host.string("service")
      }), request59;
      {
        let value60 = this.$request(file.upload, held);
        if (!failed(value60))
          request59 = value60;
        else if (failed(value60)) {
          let why = value60.failure;
          return toast(why), "unchanged";
        }
      }
      insert(this.held, file.upload, held);
      {
        let answer = this.host.ask("http.fetch", request59, `upload:${file.upload}`);
        if (answer != null) {
          remove(this.held, file.upload);
          {
            let value62, reason;
            if ((value62 = answer, has(value62, "denied") || has(value62, "error")) && (reason = value62.error?.message ?? value62.denied?.reason, !0))
              toast(`Upload failed: ${reason}`);
          }
          return "unchanged";
        }
      }
      return { changed: { attachment: { ...file, hold: !0 } } };
    }
  }
  var plugin = new FileUpload;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    input(input) {
      plugin.$input(input, input);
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
