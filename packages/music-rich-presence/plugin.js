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

  // packages/music-rich-presence/main.js
  var exports_main = {};
  __export(exports_main, {
    ASKING: () => ASKING,
    Backend: () => Backend,
    DISCORD_APP_ID: () => DISCORD_APP_ID,
    Info: () => Info,
    Job: () => Job,
    KEEP_MS: () => KEEP_MS,
    LASTFM_API_KEY: () => LASTFM_API_KEY,
    LASTFM_PLACEHOLDER_IMAGE_HASH: () => LASTFM_PLACEHOLDER_IMAGE_HASH,
    Music: () => Music,
    STUCK_TICKS: () => STUCK_TICKS,
    Track: () => Track,
    activity: () => activity,
    clip: () => clip2,
    enc: () => enc,
    escape_lucene: () => escape_lucene,
    fill: () => fill,
    http_of: () => http_of,
    https: () => https,
    large_image: () => large_image,
    mb_query: () => mb_query,
    parse_lastfm: () => parse_lastfm,
    parse_listenbrainz: () => parse_listenbrainz,
    soundcloud_link: () => soundcloud_link,
    status_name: () => status_name,
    text_of: () => text_of,
    user_url: () => user_url,
    youtube_link: () => youtube_link,
    youtube_thumbnail: () => youtube_thumbnail
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/music-rich-presence/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.music-rich-presence",
    name: "Music Rich Presence",
    version: "1.0.2",
    description: "Shows the song you're scrobbling to Last.fm, ListenBrainz or a ListenBrainz-compatible server as an activity on your profile, with its cover, album and buttons. Looks for a new song every 16 seconds, as Vencord's does and nothing while it is hidden. A port of Vencord and Equicord's MusicRichPresence and BetterDiscord's LastFMRichPresence.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/music-rich-presence",
    source: "https://github.com/yapfast/plugins/tree/main/packages/music-rich-presence",
    script: "plugin.js",
    limits: {
      memory_pages: 64
    },
    activation: {
      on: ["startup", "event:spotify_state", "event:game_start", "event:game_stop"]
    },
    permissions: {
      capabilities: ["activity.set", "activity.read", "spotify.control", "network", "images.web", "open.app"],
      network: [
        "ws.audioscrobbler.com",
        "www.last.fm",
        "lastfm.freetls.fastly.net",
        "api.listenbrainz.org",
        "musicbrainz.org",
        "coverartarchive.org",
        "*.archive.org",
        "i.ytimg.com",
        "api-v2.soundcloud.com"
      ]
    },
    settings: [
      {
        key: "backend",
        type: "select",
        label: "Scrobbler Backend",
        description: "The scrobbler backend to use. ListenBrainz-compatible is for a self-hosted server.",
        default: "lastfm",
        options: [
          { value: "lastfm", label: "Last.FM" },
          { value: "listenbrainz", label: "ListenBrainz" },
          { value: "listenbrainz_compatible", label: "ListenBrainz-compatible" }
        ]
      },
      {
        key: "username",
        type: "string",
        label: "Username",
        default: "",
        max_length: 64,
        placeholder: "Your scrobbler username"
      },
      {
        key: "api_key",
        type: "string",
        label: "API Key",
        description: "Last.fm API key. Not required but highly recommended to avoid rate limiting with the shared key.",
        default: "",
        max_length: 64,
        secret: !0,
        when: { show: { setting: "backend", is: "lastfm" } }
      },
      {
        key: "instance_url",
        type: "string",
        label: "Instance Base URL",
        description: "The base address of your ListenBrainz instance.",
        default: "",
        max_length: 256,
        placeholder: "https://example.org",
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: { show: { setting: "backend", is: "listenbrainz_compatible" } }
      },
      {
        key: "instance_api_url",
        type: "string",
        label: "Instance API Base URL",
        description: "The base address of your ListenBrainz API. Yapfast asks you to allow it the first time.",
        default: "",
        max_length: 256,
        placeholder: "https://api.example.org",
        pattern: "https://.+",
        pattern_message: "An https:// address.",
        when: { show: { setting: "backend", is: "listenbrainz_compatible" } }
      },
      {
        key: "soundcloud_key",
        type: "string",
        label: "SoundCloud Authorization Key",
        description: "Optional (BetterDiscord's LastFMRichPresence). With it, a Listen on Soundcloud button is looked up for each new song.",
        default: "",
        max_length: 256,
        secret: !0,
        when: { show: { setting: "backend", is: "lastfm" } }
      },
      {
        key: "refresh_seconds",
        type: "integer",
        label: "Check For A New Song Every (seconds)",
        description: "Vencord checks every 16 seconds (the default) and BetterDiscord every 20. A song that goes on playing costs one request each time.",
        default: 16,
        min: 15,
        max: 300
      },
      {
        key: "clear_after",
        type: "integer",
        label: "Failed Checks Before The Presence Clears",
        description: "Vencord clears the presence the first time the service can't be asked (1). A higher number rides out a network blip without the presence flickering.",
        default: 1,
        min: 1,
        max: 10
      },
      {
        key: "back_off",
        type: "bool",
        label: "Ask Less Often After A Failure",
        description: "Off, as in the originals: the service is asked at every check. On, each failure in a row skips more checks (up to every 16th) so a service that is down isn't hammered.",
        default: !1
      },
      {
        key: "recent_minutes",
        type: "integer",
        label: "Count A Scrobble As Playing For (minutes)",
        description: "For a service that never says what is playing now, such as Deezer through Last.fm (BetterDiscord uses 7). 0 follows only the now playing mark.",
        default: 0,
        min: 0,
        max: 30,
        when: { show: { setting: "backend", is: "lastfm" } }
      },
      {
        key: "name_format",
        type: "select",
        label: "Status Name",
        description: "Show name of song and artist in status name. Music service name and Album name fall back to the custom status text when they are empty.",
        default: "status_name",
        options: [
          { value: "status_name", label: "Use custom status name" },
          { value: "service_name", label: "Music service name" },
          { value: "artist_first", label: "Use format 'artist - song'" },
          { value: "song_first", label: "Use format 'song - artist'" },
          { value: "artist", label: "Use artist name only" },
          { value: "song", label: "Use song name only" },
          { value: "album", label: "Album name" }
        ]
      },
      {
        key: "status_name",
        type: "string",
        label: "Custom Status Text",
        description: "You can use the following variables: {artist} | {album} | {title}",
        default: "some music",
        max_length: 128
      },
      {
        key: "use_listening",
        type: "bool",
        label: 'Use "Listening To"',
        description: 'Show "Listening to" status instead of "Playing".',
        default: !1
      },
      {
        key: "state_format",
        type: "select",
        label: "Second Line",
        description: "What the line under the song's name says.",
        default: "artist",
        options: [
          { value: "artist", label: "The artist" },
          { value: "artist_album", label: "Artist and album" },
          { value: "album", label: "The album" }
        ]
      },
      {
        key: "show_elapsed",
        type: "bool",
        label: "Show Time Played",
        description: "Counts up from when this plugin first saw the song (BetterDiscord does; Vencord doesn't).",
        default: !1
      },
      {
        key: "show_album_cover",
        type: "bool",
        label: "Show Album Cover",
        description: "Disabling this will display a placeholder. Useful if your music has inappropriate art.",
        default: !0
      },
      {
        key: "missing_art",
        type: "select",
        label: "When Album Or Album Art Is Missing",
        default: "logo",
        options: [
          { value: "logo", label: "Use large scrobbler logo" },
          { value: "placeholder", label: "Use generic placeholder" }
        ]
      },
      {
        key: "show_logo",
        type: "bool",
        label: "Show Scrobbler Logo",
        description: "Show the scrobbler service logo by the album cover.",
        default: !0
      },
      {
        key: "share_username",
        type: "bool",
        label: "Show Profile Button",
        description: "Show a link to your scrobbler profile.",
        default: !1
      },
      {
        key: "track_button",
        type: "bool",
        label: "Show Song Button",
        description: "A button to the song's page on the service (BetterDiscord's Add Last.fm button).",
        default: !1
      },
      {
        key: "youtube_button",
        type: "bool",
        label: "Show YouTube Button",
        description: "A button to the song on YouTube, from the link on its Last.fm page: one more request for each new song. Last.fm only.",
        default: !1,
        when: { show: { setting: "backend", is: "lastfm" } }
      },
      {
        key: "hide_with_spotify",
        type: "bool",
        label: "Hide With Spotify",
        description: "Hide presence if Spotify is playing.",
        default: !0
      },
      {
        key: "hide_with_activity",
        type: "bool",
        label: "Hide With Any Game",
        description: "Hide presence while Yapfast sees you playing a game.",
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
  var len = (x) => x == null ? 0 : x instanceof Sequence ? x.count() : x.length ?? Object.keys(x).length, is_empty = (x) => x?.$is_empty ? x.$is_empty() : !len(x), error = (failure) => ({ failure }), failed = (x) => has(x, "failure"), ok = (x) => failed(x) ? void 0 : x;
  var map_err = (x, fn) => failed(x) ? error(fn(x.failure)) : x;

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
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_object = object;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var json_from_slice = (x) => json(from_utf8(x)), json_Map_new = () => Object.create(null), to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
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
  var from_utf8 = (a) => decodeUtf8(a, !1), from_utf8_lossy = (a) => decodeUtf8(a, !0);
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
  var call_value = (method, r) => has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
  var timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }), timers_cancel = (tag) => call("timers.cancel", { tag });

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

  // packages/music-rich-presence/main.js
  var DISCORD_APP_ID = "1108588077900898414", LASTFM_PLACEHOLDER_IMAGE_HASH = "2a96cbd8b46e442fc41c2b86b821562f", LASTFM_API_KEY = "790c37d90400163a5a5fe00d6ca32ef0", KEEP_MS = 900000, STUCK_TICKS = 8;
  function enc(text) {
    let out = "";
    for (let item1 of items(bytes(text))) {
      let byte = item1;
      if (is_ascii_alphanumeric(byte) || contains(bytesArray("-_.!~*'()"), byte))
        out = append(out, String.fromCodePoint(byte));
      else
        out += `%${format(byte, "02X")}`;
    }
    return out;
  }
  function mb_query(artist, track, release) {
    let release2;
    if (is_empty(release))
      release2 = "";
    else
      release2 = ` AND release:"${release}"`;
    return escape_lucene(enc(`artist:"${artist}" AND recording:"${track}"${release2}`));
  }
  function escape_lucene(encoded) {
    let out = "";
    for (let item3 of items(chars(encoded))) {
      let c = item3;
      if (contains("!()*-~", c))
        out += "%5C";
      out = append(out, c);
    }
    return out;
  }
  function youtube_thumbnail(url) {
    let rest = trim_start_matches(trim_start_matches(trim_start_matches(url.trim(), "https:"), "http:"), "//"), rest4 = otherwise(strip_prefix(rest, "www."), () => strip_prefix(rest, "m.")) ?? rest, id5;
    {
      let short = strip_prefix(rest4, "youtu.be/");
      if (short != null)
        id5 = short;
      else {
        let value7, path;
        if ((value7 = otherwise(strip_prefix(rest4, "youtube.com/"), () => strip_prefix(rest4, "youtube-nocookie.com/")), value7 != null) && (path = value7, !0)) {
          let at = find(path, "v=");
          if (at != null)
            id5 = path.slice(at + 2, void 0);
          else {
            let value9, embed;
            if ((value9 = iter(["embed/", "live/", "v/"]).find_map((p) => strip_prefix(path, p)), value9 != null) && (embed = value9, !0))
              id5 = embed;
            else
              return "";
          }
        } else
          return "";
      }
    }
    let id10 = joinText(chars(id5).take_while((c) => is_ascii_alphanumeric(c) || equal(c, "_") || equal(c, "-")));
    if (is_empty(id10))
      return "";
    else
      return `https://i.ytimg.com/vi/${id10}/maxresdefault.jpg`;
  }
  function https(url) {
    let value11 = strip_prefix(url, "http://");
    if (value11 != null)
      return `https://${value11}`;
    else if (value11 == null)
      return url;
  }
  function text_of(value) {
    return as_str(value) ?? "";
  }
  function parse_lastfm(body, now_ms, recent_minutes) {
    {
      let code = get(body, "error");
      if (code != null)
        return error(`Last.fm: ${as_str(body?.message) ?? to_string(code)}`);
    }
    let first13;
    {
      let value14 = body?.recenttracks?.track;
      if (Array.isArray(value14))
        first13 = first(value14);
      else if (object(value14))
        first13 = value14;
      else
        first13 = void 0;
    }
    let value15 = first13;
    if (value15 == null)
      return;
    let track = value15;
    if (!(is_some_and(as_str(track?.["@attr"]?.nowplaying), (v) => equal(v, "true")) || equal(track?.["@attr"]?.nowplaying, !0))) {
      let played = and_then(as_str(track?.date?.uts), (uts) => ok(parse(uts))) ?? 0, age = saturating_sub(now_ms, played * 1000);
      if (equal(recent_minutes, 0) || equal(played, 0) || age > recent_minutes * 60000)
        return;
    }
    let image = map(and_then(as_array(track?.image), (sizes) => find(iter(sizes), (size) => equal(size?.size, "large"))), (size) => text_of(size?.["#text"])) ?? [], name = text_of(track?.name), artist = text_of(track?.artist?.["#text"]);
    return Object.assign(new Track, {
      name: (() => {
        if (is_empty(name))
          return "Unknown";
        else
          return name;
      })(),
      artist: (() => {
        if (is_empty(artist))
          return "Unknown";
        else
          return artist;
      })(),
      album: text_of(track?.album?.["#text"]),
      track_url: text_of(track?.url),
      image: https(image)
    });
  }
  function parse_listenbrainz(body) {
    try {
      let listen = requireValue(first(requireValue(as_array(body?.payload?.listens))));
      if (!equal(listen?.playing_now, !0) || !is_object(listen?.track_metadata))
        return;
      let meta = listen?.track_metadata, extra = meta?.additional_info, name = text_of(meta?.track_name), service = find(map(iter([extra?.music_service_name, extra?.submission_client]), (v) => text_of(v)), (v) => !is_empty(v)) ?? "", track = Object.assign(new Track, {
        name: (() => {
          if (is_empty(name))
            return "Unknown";
          else
            return name;
        })(),
        artist: text_of(meta?.artist_name),
        album: (() => {
          if (is_empty(text_of(meta?.release_name)))
            return "Unknown";
          else
            return text_of(meta?.release_name);
        })(),
        service
      }), info = Object.assign(new Info, {
        recording: text_of(extra?.recording_mbid),
        release: text_of(extra?.release_mbid),
        release_group: text_of(extra?.release_group_mbid),
        artist: map(and_then(as_array(extra?.artist_mbids), (ids) => first(ids)), text_of) ?? [],
        origin_url: text_of(extra?.origin_url),
        isrc: text_of(extra?.isrc),
        release_name: text_of(extra?.release_name),
        release_raw: text_of(meta?.release_name)
      });
      return [track, info];
    } catch (error) {
      return propagate(error);
    }
  }
  function youtube_link(page) {
    try {
      let start = requireValue(find(page, 'data-youtube-url="')) + len('data-youtube-url="'), end = requireValue(find(page.slice(start, void 0), '"')), link = replace(page.slice(start, start + end), "&amp;", "&");
      return starts_with(link, "https://") || starts_with(link, "http://") ? link : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function soundcloud_link(body, name) {
    try {
      let first2 = requireValue(first(requireValue(as_array(body?.collection))));
      return filter((() => {
        let value16 = requireValue(as_str(first2?.kind));
        if (value16 === "track")
          return contains(requireValue(as_str(first2?.title)), name) ? (() => text_of(first2?.permalink_url))() : void 0;
        else if (value16 === "playlist")
          return map(find(iter(requireValue(as_array(first2?.tracks))), (t) => is_some_and(as_str(t?.title), (title) => contains(title, name))), (t) => text_of(t?.permalink_url));
        else
          return;
      })(), (link) => !is_empty(link));
    } catch (error) {
      return propagate(error);
    }
  }
  function fill(template, track) {
    return replace(replace(replace(template, "{artist}", track.artist), "{album}", track.album), "{title}", track.name);
  }
  function status_name(format, custom, track) {
    let custom17 = () => fill(custom, track), name18;
    {
      let value19 = format;
      if (value19 === "artist_first")
        name18 = `${track.artist} - ${track.name}`;
      else if (value19 === "song_first")
        name18 = `${track.name} - ${track.artist}`;
      else if (value19 === "artist")
        name18 = clone(track.artist);
      else if (value19 === "song")
        name18 = clone(track.name);
      else if (value19 === "album" && (() => !is_empty(track.album))())
        name18 = clone(track.album);
      else if (value19 === "service_name" && (() => !is_empty(track.service))())
        name18 = clone(track.service);
      else
        name18 = custom17();
    }
    let name20 = joinText(chars(name18.trim()).take(128));
    if (is_empty(name20))
      return "Music";
    else
      return name20;
  }
  function large_image(track, show_cover, missing) {
    if (show_cover && !is_empty(track.image) && !contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH))
      return clone(track.image);
    return equal(missing, "placeholder") ? (() => "placeholder")() : void 0;
  }
  function clip2(text, most) {
    return joinText(chars(text.trim()).take(most));
  }
  function user_url(backend, username, instance) {
    let value21 = backend;
    if (value21 === "LastFm")
      return `https://www.last.fm/user/${username}`;
    else if (value21 === "ListenBrainz")
      return `https://listenbrainz.org/user/${username}`;
    else if (value21 === "Compatible")
      return `${trim_end_matches(instance, "/")}/user/${username}`;
  }
  function activity(get, track, started) {
    let backend = Backend.parse(get("backend")), flag = (key) => equal(get(key), "true"), out = json_Map_new();
    insert(out, "application_id", DISCORD_APP_ID), insert(out, "name", status_name(get("name_format"), get("status_name"), track)), insert(out, "kind", (() => {
      if (flag("use_listening"))
        return "listening";
      else
        return "playing";
    })()), insert(out, "details", clip2(track.name, 128));
    let state22;
    {
      let value23 = as_str(get("state_format"));
      if (value23 === "artist_album" && (() => !is_empty(track.album) && !is_empty(track.artist))())
        state22 = `${track.artist} - ${track.album}`;
      else if (value23 === "album" && (() => !is_empty(track.album))())
        state22 = clone(track.album);
      else
        state22 = clone(track.artist);
    }
    if (!is_empty(state22.trim()))
      insert(out, "state", clip2(state22, 128));
    if (!is_empty(track.album))
      insert(out, "large_text", clip2(track.album, 128));
    {
      let value24 = large_image(track, flag("show_album_cover"), get("missing_art"));
      if (value24 != null) {
        if (insert(out, "large_image", value24), flag("show_logo"))
          insert(out, "small_image", `${Backend.prototype.$id.call(backend)}-small`), insert(out, "small_text", Backend.prototype.$id.call(backend));
      } else if (value24 == null)
        insert(out, "large_image", `${Backend.prototype.$id.call(backend)}-large`);
    }
    if (flag("show_elapsed") && started > 0)
      insert(out, "start_ms", started);
    let buttons = [], name = Backend.prototype.$name.call(backend);
    if (flag("share_username") && !is_empty(get("username")))
      buttons = append(buttons, {
        label: `${name} Profile`,
        url: user_url(backend, get("username"), get("instance_url"))
      });
    let secure = (url) => filter(starts_with(url, "http") ? (() => https(url))() : void 0, (url25) => starts_with(url25, "https://"));
    {
      let value26, url;
      if (flag("track_button") && (value26 = secure(track.track_url), value26 != null) && (url = value26, !0))
        buttons = append(buttons, { label: `Open on ${name}`, url });
    }
    {
      let value27, url;
      if (flag("youtube_button") && (value27 = secure(track.youtube), value27 != null) && (url = value27, !0))
        buttons = append(buttons, { label: "Listen on YouTube", url });
    }
    {
      let value28, url;
      if (!is_empty(get("soundcloud_key")) && (value28 = secure(track.soundcloud), value28 != null) && (url = value28, !0))
        buttons = append(buttons, { label: "Listen on Soundcloud", url });
    }
    if (truncate(buttons, 2), !is_empty(buttons))
      insert(out, "buttons", buttons);
    return out;
  }
  function http_of(answer) {
    try {
      let value29;
      {
        let value30 = answer;
        if (has(value30, "ok"))
          value29 = value30.ok;
        else if (has(value30, "error")) {
          let message = value30.error?.message ?? value30.denied?.reason;
          return error(message);
        } else if (has(value30, "denied")) {
          let reason = value30.error?.message ?? value30.denied?.reason;
          return error(reason);
        } else if (value30 === "unsupported")
          return error("this Yapfast can't make the request");
        else
          return error("an answer this plugin didn't expect");
      }
      let response = requireValue(map_err(value29, (error) => `the answer made no sense: ${error}`)), body = requireValue(map_err(http_body(response), (error) => to_string(error))), parsed = otherwise(json_from_slice(body), (arg31) => from_utf8_lossy(body));
      return [response, parsed];
    } catch (error) {
      return propagate(error);
    }
  }
  var ASKING = [
    "backend",
    "username",
    "api_key",
    "instance_url",
    "instance_api_url",
    "soundcloud_key",
    "youtube_button",
    "recent_minutes"
  ];

  class Track {
    name = "";
    album = "";
    artist = "";
    track_url = "";
    image = "";
    service = "";
    youtube = "";
    soundcloud = "";
    $key() {
      return `${this.name}{${this.artist}{${this.album}`;
    }
  }

  class Info {
    recording = "";
    release = "";
    release_group = "";
    artist = "";
    origin_url = "";
    isrc = "";
    release_name = "";
    release_raw = "";
  }

  class Job {
    track = new Track;
    info = new Info;
    queries = [];
    covers = [];
  }

  class Music {
    host = new Host;
    track = void 0;
    problem = void 0;
    started = 0;
    shown = void 0;
    spotify = !1;
    games = [];
    busy = !1;
    stuck = 0;
    generation = 0;
    job = new Job;
    skip = 0;
    failures = 0;
    done = Object.create(null);
    covers = Object.create(null);
    playing_key = "";
    $backend() {
      return Backend.parse(this.host.string("backend"));
    }
    $get() {
      return (key) => {
        let value32 = this.host.setting(key);
        if (value32 != null && typeof value32 === "string")
          return value32;
        else if (value32 != null && typeof value32 === "boolean")
          return to_string(value32);
        else if (value32 != null && value32 === null || value32 == null)
          return "";
        else if (value32 != null)
          return to_string(value32);
      };
    }
    $bases() {
      if (equal(this.$backend(), "Compatible"))
        return [
          trim_end_matches(this.host.string("instance_url"), "/"),
          trim_end_matches(this.host.string("instance_api_url"), "/")
        ];
      else
        return ["https://listenbrainz.org", "https://api.listenbrainz.org"];
    }
    $unready() {
      if (is_empty(this.host.string("username").trim()))
        return "Enter your username to start.";
      if (equal(this.$backend(), "Compatible") && (is_empty(this.host.string("instance_url")) || is_empty(this.host.string("instance_api_url"))))
        return "Provide both the API Base URL and the Instance Base URL for your custom ListenBrainz instance, or switch back to ListenBrainz or Last.FM.";
      return;
    }
    $hidden() {
      if (this.host.boolean("hide_with_spotify") && this.spotify)
        return "Hidden while Spotify is playing.";
      if (this.host.boolean("hide_with_activity") && !is_empty(this.games))
        return "Hidden while you're playing a game.";
      return;
    }
    $interval_ms() {
      return integer(clamp(this.host.integer("refresh_seconds"), 15, 300)) * 1000;
    }
    $restart_timer() {
      timers_cancel("poll"), timers_every(this.$interval_ms(), "poll");
    }
    $tick() {
      if (this.busy) {
        if (this.stuck += 1, this.stuck < STUCK_TICKS)
          return;
        this.busy = !1;
      }
      if (this.skip > 0) {
        this.skip -= 1;
        return;
      }
      this.$poll();
    }
    $poll() {
      if (this.$unready() != null || this.$hidden() != null)
        return;
      this.generation += 1, this.busy = !0, this.stuck = 0;
      let user = enc(this.host.string("username").trim()), request33;
      if (this.$backend() === "LastFm") {
        let key = this.host.string("api_key"), key35;
        if (is_empty(key.trim()))
          key35 = LASTFM_API_KEY;
        else
          key35 = key.trim();
        request33 = http_HttpRequest_get(`https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&api_key=${enc(key35)}&user=${user}&limit=1&format=json`);
      } else
        request33 = http_HttpRequest_get(`${this.$bases()[1]}/1/user/${user}/playing-now`);
      this.$fetch(request33, "now", 0);
    }
    $fetch(request, kind, index) {
      let tag = `${kind}:${this.generation}:${index}`;
      {
        let answer = this.host.ask("http.fetch", request, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $reply(tag, answer) {
      let parts = splitn(tag, 3, ":"), value37 = [
        parts.next() ?? "",
        and_then(parts.next(), (g) => ok(parse(g))),
        and_then(parts.next(), (i) => ok(parse(i))) ?? 0
      ], kind = value37[0], generation = value37[1], index = value37[2];
      if (!equal(generation, this.generation) || !this.busy)
        return;
      {
        let value38 = kind;
        if (value38 === "now") {
          let value39 = this.$parse_now(answer);
          if (!failed(value39) && value39 != null) {
            let track = value39[0], info = value39[1];
            this.$found(track, info);
          } else if (!failed(value39) && value39 == null)
            this.$finish(void 0);
          else if (failed(value39)) {
            let problem = value39.failure;
            this.$fail(problem);
          }
        } else if (value38 === "mb")
          this.$mb_answer(index, answer);
        else if (value38 === "cover")
          this.$cover_answer(index, answer);
        else if (value38 === "youtube") {
          {
            let value40, response, page, value41, page42;
            if ((value40 = http_of(answer), !failed(value40)) && (response = value40[0], !0) && (page = value40[1], !0) && http_HttpResponse_is_success(response) && (value41 = page, typeof value41 === "string") && (page42 = value41, !0))
              this.job.track.youtube = youtube_link(page42) ?? "";
          }
          this.$after_lastfm_page();
        } else if (value38 === "soundcloud") {
          {
            let value43, response, body;
            if ((value43 = http_of(answer), !failed(value43)) && (response = value43[0], !0) && (body = value43[1], !0) && http_HttpResponse_is_success(response))
              this.job.track.soundcloud = soundcloud_link(body, this.job.track.name) ?? "";
          }
          this.$finish_job();
        }
      }
    }
    $parse_now(answer) {
      try {
        let value44 = requireValue(http_of(answer)), response = value44[0], body = value44[1], now = now_ms();
        if (equal(this.$backend(), "LastFm")) {
          if (!http_HttpResponse_is_success(response) && get(body, "error") == null)
            return error(`Last.fm answered with error ${response.status}.`);
          let recent = integer(Math.max(this.host.integer("recent_minutes"), 0));
          return map(parse_lastfm(body, now, recent), (found) => map(found, (track) => [track, new Info]));
        }
        if (equal(response.status, 204))
          return;
        if (!http_HttpResponse_is_success(response))
          return error(`${Backend.prototype.$name.call(this.$backend())} answered with error ${response.status}.`);
        return parse_listenbrainz(body);
      } catch (error) {
        return propagate(error);
      }
    }
    $found(track, info) {
      let key = `${track.$key()}{${info.recording}`, now = now_ms();
      {
        let value45, at, kept;
        if ((value45 = get(this.done, key), value45 != null) && (at = value45[0], !0) && (kept = value45[1], !0) && saturating_sub(now, at) < KEEP_MS) {
          let kept46 = clone(kept);
          this.$finish(kept46);
          return;
        }
      }
      if (this.job = Object.assign(new Job, { track, info }), equal(this.$backend(), "LastFm"))
        return this.$lastfm_lookups();
      this.$listenbrainz_lookups();
    }
    $lastfm_lookups() {
      let url = clone(this.job.track.track_url);
      if (this.host.boolean("youtube_button") && starts_with(url, "https://"))
        return this.$fetch(http_HttpRequest_get(url), "youtube", 0);
      this.$after_lastfm_page();
    }
    $after_lastfm_page() {
      let key = this.host.string("soundcloud_key");
      if (!is_empty(key.trim()) && !is_empty(this.job.track.name)) {
        let t = this.job.track, q47;
        if (is_empty(t.album))
          q47 = clone(t.artist);
        else
          q47 = `${t.artist} - ${t.album}`;
        let url = `https://api-v2.soundcloud.com/search?q=${enc(`${q47} - ${t.name}`)}&facet=model&limit=1&offset=0&linked_partitioning=1&app_version=1657010671&app_locale=en`, token = key.trim(), token48;
        if (starts_with(token, "OAuth "))
          token48 = token;
        else
          token48 = `OAuth ${token}`;
        return this.$fetch(http_HttpRequest_get(url).$with_header("Authorization", token48), "soundcloud", 0);
      }
      this.$finish_job();
    }
    $listenbrainz_lookups() {
      let instance = this.$bases()[0], info = clone(this.job.info);
      if (!is_empty(info.recording)) {
        let t = this.job.track;
        return t.track_url = `${instance}/track/${info.recording}`, this.job.covers = collect(map(filter(iter([
          ["release", info.release],
          ["release-group", info.release_group]
        ]), (arg51) => {
          let id = arg51[1];
          return !is_empty(id);
        }), (arg50) => {
          let kind = arg50[0], id = arg50[1];
          return `/${kind}/${id}`;
        })), this.$cover(0);
      }
      let t = this.job.track, name = mb_query(t.artist, t.name, info.release_raw);
      this.job.queries = (() => {
        if (is_empty(info.isrc))
          return [name];
        else
          return [escape_lucene(enc(`isrc:${info.isrc}`)), name];
      })(), this.$mb(0);
    }
    $mb(index) {
      let value52 = get(this.job.queries, index);
      if (value52 == null)
        return this.job.track.image = youtube_thumbnail(this.job.info.origin_url), this.$finish_job();
      let url = `https://musicbrainz.org/ws/2/recording/?fmt=json&limit=1&query=${value52}`;
      this.$fetch(http_HttpRequest_get(url), "mb", index);
    }
    $mb_answer(index, answer) {
      let recording53;
      {
        let value54 = http_of(answer);
        if (!failed(value54) && (() => {
          let response = value54[0], body = value54[1];
          return http_HttpResponse_is_success(response);
        })()) {
          let response = value54[0], body = value54[1];
          recording53 = clone(and_then(as_array(body?.recordings), (r) => first(r)));
        } else
          recording53 = void 0;
      }
      let value55 = recording53;
      if (value55 == null)
        return this.$mb(index + 1);
      let recording56 = value55, instance = this.$bases()[0], release_name = clone(this.job.info.release_raw), release = clone(and_then(as_array(recording56?.releases), (all) => otherwise(find(iter(all), (r) => equal(as_str(r?.title), release_name)), () => first(all)))) ?? null, id = text_of(recording56?.id), t = this.job.track;
      if (!is_empty(id))
        t.track_url = `${instance}/track/${id}/`;
      t.album = (() => {
        if (!is_empty(this.job.info.release_name))
          return clone(this.job.info.release_name);
        else if (!is_empty(text_of(release?.title)))
          return text_of(release?.title);
        else
          return "Unknown";
      })();
      let release_id = text_of(release?.id), group_id = text_of(release?.["release-group"]?.id);
      this.job.covers = collect(map(filter(iter([
        ["release", release_id],
        ["release-group", group_id]
      ]), (arg60) => {
        let id61 = arg60[1];
        return !is_empty(id61);
      }), (arg58) => {
        let kind = arg58[0], id59 = arg58[1];
        return `/${kind}/${id59}`;
      })), this.$cover(0);
    }
    $cover(index) {
      let value62 = clone(get(this.job.covers, index));
      if (value62 == null)
        return this.job.track.image = youtube_thumbnail(this.job.info.origin_url), this.$finish_job();
      let path = value62, now = now_ms();
      {
        let value63, at, kept;
        if ((value63 = get(this.covers, path), value63 != null) && (at = value63[0], !0) && (kept = value63[1], !0) && saturating_sub(now, at) < KEEP_MS)
          return (() => {
            let value64 = clone(kept);
            if (value64 != null) {
              let image = value64;
              this.job.track.image = image, this.$finish_job();
            } else if (value64 == null)
              return this.$cover(index + 1);
          })();
      }
      this.$fetch(http_HttpRequest_get(`https://coverartarchive.org${path}`), "cover", index);
    }
    $cover_answer(index, answer) {
      let path = clone(get(this.job.covers, index)) ?? "", image65;
      {
        let value66 = http_of(answer);
        if (!failed(value66) && (() => {
          let response = value66[0], body = value66[1];
          return http_HttpResponse_is_success(response);
        })()) {
          let response = value66[0], body = value66[1];
          image65 = map(as_str(body?.images[0]?.thumbnails?.large), https);
        } else
          image65 = void 0;
      }
      if (len(this.covers) > 64)
        this.covers = clear(this.covers);
      insert(this.covers, path, [now_ms(), clone(image65)]);
      {
        let value67 = image65;
        if (value67 != null) {
          let image68 = value67;
          this.job.track.image = image68, this.$finish_job();
        } else if (value67 == null)
          this.$cover(index + 1);
      }
    }
    $finish_job() {
      let track = take(this.job.track, (next) => this.job.track = next), key = `${track.$key()}{${this.job.info.recording}`;
      if (len(this.done) > 64)
        this.done = clear(this.done);
      insert(this.done, key, [now_ms(), clone(track)]), this.$finish(track);
    }
    $finish(track) {
      this.busy = !1, this.failures = 0, this.skip = 0, this.problem = void 0;
      {
        let track70 = track;
        if (track70 != null) {
          let key = track70.$key();
          if (!equal(key, this.playing_key))
            this.started = now_ms(), this.playing_key = key;
        } else
          this.playing_key = clear(this.playing_key);
      }
      this.track = track, this.$apply(), this.$page();
    }
    $fail(problem) {
      if (this.busy = !1, this.failures += 1, this.skip = (() => {
        if (this.host.boolean("back_off"))
          return Math.min((1 << Math.min(this.failures, 4)) - 1, 15);
        else
          return 0;
      })(), this.problem = problem, this.failures >= integer(clamp(this.host.integer("clear_after"), 1, 10)))
        this.track = void 0, this.playing_key = clear(this.playing_key), this.$apply();
      this.$page();
    }
    $apply() {
      let wanted71;
      {
        let value72 = [this.track, this.$hidden(), this.$unready()];
        if (value72[0] != null && value72[1] == null && value72[2] == null) {
          let track = value72[0];
          wanted71 = activity(this.$get(), track, this.started);
        } else
          wanted71 = void 0;
      }
      if (equal(wanted71, this.shown))
        return;
      {
        let value73 = wanted71;
        if (value73 != null) {
          let payload = value73;
          this.host.ask("activity.set", clone(payload), "set");
        } else if (value73 == null)
          this.host.ask("activity.clear", {}, "clear");
      }
      this.shown = wanted71;
    }
    $refresh() {
      this.done = clear(this.done), this.covers = clear(this.covers), this.generation += 1, this.busy = !1, this.skip = 0, this.failures = 0, this.problem = void 0, this.track = void 0, this.playing_key = clear(this.playing_key), this.$apply(), this.$poll(), this.$page();
    }
    $page() {
      let rows = [], form = (keys) => row([settings_form(keys)]), now74;
      {
        let value75 = [this.$unready(), this.$hidden(), this.track, this.problem];
        if (value75[0] != null) {
          let why = value75[0];
          now74 = empty_state("music", "No song yet", why);
        } else if (value75[0] == null && value75[1] != null) {
          let why = value75[1];
          now74 = empty_state("eye-off", "Not shown", why);
        } else if (value75[0] == null && value75[1] == null && value75[2] != null) {
          let track = value75[2];
          {
            let sub = collect(filter(iter([as_str(track.artist), as_str(track.album)]), (s) => !is_empty(s))).join(" - "), picture76;
            if (starts_with(track.image, "https://") && !contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH))
              picture76 = clone(track.image);
            else
              picture76 = "";
            now74 = list_row(picture76, track.name, sub, !1, []);
          }
        } else if (value75[0] == null && value75[1] == null && value75[2] == null && value75[3] != null) {
          let problem = value75[3];
          now74 = empty_state("alert", "Couldn't ask", problem);
        } else
          now74 = empty_state("music", "Nothing is playing", `${Backend.prototype.$name.call(this.$backend())} says nothing is playing now.`);
      }
      if (rows = extended(rows, group("Now playing", [row([now74])])), equal(this.$backend(), "LastFm"))
        rows = extended(rows, group("Last.FM", [
          row([
            muted("How to create an API key: set Application name and Application description to anything and leave the rest blank.")
          ]),
          row([small(secondary("open.apikey", "Create API key"))])
        ]));
      rows = extended(rows, group("Service", [
        form([
          "backend",
          "username",
          "api_key",
          "instance_url",
          "instance_api_url",
          "soundcloud_key",
          "refresh_seconds",
          "clear_after",
          "back_off",
          "recent_minutes"
        ])
      ])), rows = extended(rows, group("Status", [
        form(["name_format", "status_name", "use_listening", "state_format", "show_elapsed"])
      ])), rows = extended(rows, group("Pictures", [form(["show_album_cover", "missing_art", "show_logo"])])), rows = extended(rows, group("Buttons", [form(["share_username", "track_button", "youtube_button"])])), rows = extended(rows, group("Hiding", [form(["hide_with_spotify", "hide_with_activity"])])), set_slot("settings.page", tree(rows));
    }
    $listen_to(event) {
      let payload = event.payload;
      {
        let value77 = as_str(to_string(event.kind));
        if (value77 === "spotify_state")
          this.spotify = equal(payload?.playing, !0);
        else if (value77 === "game_start") {
          let name = text_of(payload?.name);
          if (!contains(this.games, name))
            this.games = append(this.games, name);
        } else if (value77 === "game_stop") {
          let name = text_of(payload?.name);
          retain(this.games, (game) => !equal(game, name));
        } else
          return;
      }
      if (this.$hidden() == null && this.shown == null)
        this.$poll();
      this.$apply(), this.$page();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default), this.$page(), this.$restart_timer();
      {
        let value78, now;
        if ((value78 = this.host.ask("spotify.now", {}, "spotify"), value78 != null && has(value78, "ok")) && (now = value78.ok, !0))
          this.spotify = equal(now?.playing, !0);
      }
      this.$poll();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), changed = clone(answers.settings);
      for (let item79 of items(answers.replies)) {
        let tag = item79[0], answer = item79[1];
        {
          let value80 = as_str(tag);
          if (value80 === "spotify") {
            let value81, now;
            if ((value81 = answer, has(value81, "ok")) && (now = value81.ok, !0))
              this.spotify = equal(now?.playing, !0), this.$apply(), this.$page();
          } else if (value80 === "set" || value80 === "clear") {
            if ((() => {
              let value82 = answer;
              if (has(value82, "error") || has(value82, "denied"))
                return !0;
              else
                return !1;
            })())
              this.shown = void 0;
          } else
            this.$reply(tag, answer);
        }
      }
      if (iter(changed).any((key) => contains(ASKING, as_str(key))))
        this.$refresh();
      else if (!is_empty(changed)) {
        if (iter(changed).any((key) => equal(key, "refresh_seconds")))
          this.$restart_timer();
        if (this.$apply(), this.$page(), iter(changed).any((key) => starts_with(key, "hide_with")) && this.$hidden() == null && this.track == null && !this.busy)
          this.$poll();
      }
    }
    $timer(_ctx, tag) {
      if (equal(tag, "poll"))
        this.$tick();
      return;
    }
    $event(_ctx, event) {
      this.$listen_to(event);
      return;
    }
    $input(_ctx, input) {
      let value83, slot, id;
      if ((value83 = input, value83?.kind === "widget") && (slot = value83.slot, !0) && (id = value83.id, !0) && equal(slot, "settings.page")) {
        let value84 = as_str(id);
        if (value84 === "#opened")
          this.$page();
        else if (value84 === "open.apikey")
          post("open.url", { url: "https://www.last.fm/api/account/create" });
      }
    }
  }

  class Backend {
    static parse(text) {
      let value85 = text;
      if (value85 === "listenbrainz")
        return "ListenBrainz";
      else if (value85 === "listenbrainz_compatible")
        return "Compatible";
      else
        return "LastFm";
    }
    $id() {
      if (equal(this, "LastFm"))
        return "lastfm";
      else
        return "listenbrainz";
    }
    $name() {
      if (equal(this, "LastFm"))
        return "Last.FM";
      else
        return "ListenBrainz";
    }
  }
  var plugin = new Music;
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
