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

  // packages/zip-preview/main.js
  var exports_main = {};
  __export(exports_main, {
    Entry: () => Entry,
    MOST_SHOWN: () => MOST_SHOWN,
    ZIPPY: () => ZIPPY,
    Zip: () => Zip,
    contents: () => contents,
    entries: () => entries,
    sized: () => sized,
    state_line: () => state_line,
    u16_at: () => u16_at,
    u32_at: () => u32_at,
    visible: () => visible
  });

  // node_modules/fflate/esm/browser.js
  var u8 = Uint8Array, u16 = Uint16Array, i32 = Int32Array, fleb = new u8([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]), fdeb = new u8([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]), clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), freb = function(eb, start) {
    var b = new u16(31);
    for (var i = 0;i < 31; ++i)
      b[i] = start += 1 << eb[i - 1];
    var r = new i32(b[30]);
    for (var i = 1;i < 30; ++i)
      for (var j = b[i];j < b[i + 1]; ++j)
        r[j] = j - b[i] << 5 | i;
    return { b, r };
  }, _a = freb(fleb, 2), { b: fl, r: revfl } = _a;
  fl[28] = 258, revfl[258] = 28;
  var _b = freb(fdeb, 0), { b: fd, r: revfd } = _b, rev = new u16(32768);
  for (i = 0;i < 32768; ++i)
    x = (i & 43690) >> 1 | (i & 21845) << 1, x = (x & 52428) >> 2 | (x & 13107) << 2, x = (x & 61680) >> 4 | (x & 3855) << 4, rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
  var x, i, hMap = function(cd, mb, r) {
    var s = cd.length, i = 0, l = new u16(mb);
    for (;i < s; ++i)
      if (cd[i])
        ++l[cd[i] - 1];
    var le = new u16(mb);
    for (i = 1;i < mb; ++i)
      le[i] = le[i - 1] + l[i - 1] << 1;
    var co;
    if (r) {
      co = new u16(1 << mb);
      var rvb = 15 - mb;
      for (i = 0;i < s; ++i)
        if (cd[i]) {
          var sv = i << 4 | cd[i], r_1 = mb - cd[i], v = le[cd[i] - 1]++ << r_1;
          for (var m = v | (1 << r_1) - 1;v <= m; ++v)
            co[rev[v] >> rvb] = sv;
        }
    } else {
      co = new u16(s);
      for (i = 0;i < s; ++i)
        if (cd[i])
          co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
    }
    return co;
  }, flt = new u8(288);
  for (i = 0;i < 144; ++i)
    flt[i] = 8;
  var i;
  for (i = 144;i < 256; ++i)
    flt[i] = 9;
  var i;
  for (i = 256;i < 280; ++i)
    flt[i] = 7;
  var i;
  for (i = 280;i < 288; ++i)
    flt[i] = 8;
  var i, fdt = new u8(32);
  for (i = 0;i < 32; ++i)
    fdt[i] = 5;
  var i;
  var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
  var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1), max = function(a) {
    var m = a[0];
    for (var i = 1;i < a.length; ++i)
      if (a[i] > m)
        m = a[i];
    return m;
  }, bits = function(d, p, m) {
    var o = p / 8 | 0;
    return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
  }, bits16 = function(d, p) {
    var o = p / 8 | 0;
    return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
  }, shft = function(p) {
    return (p + 7) / 8 | 0;
  }, slc = function(v, s, e) {
    if (s == null || s < 0)
      s = 0;
    if (e == null || e > v.length)
      e = v.length;
    return new u8(v.subarray(s, e));
  };
  var ec = [
    "unexpected EOF",
    "invalid block type",
    "invalid length/literal",
    "invalid distance",
    "stream finished",
    "no stream handler",
    ,
    "no callback",
    "invalid UTF-8 data",
    "extra field too long",
    "date not in range 1980-2099",
    "filename too long",
    "stream finishing",
    "invalid zip data"
  ], err = function(ind, msg, nt) {
    var e = Error(msg || ec[ind]);
    if (e.code = ind, Error.captureStackTrace)
      Error.captureStackTrace(e, err);
    if (!nt)
      throw e;
    return e;
  }, inflt = function(dat, st, buf, dict) {
    var sl = dat.length, dl = dict ? dict.length : 0;
    if (!sl || st.f && !st.l)
      return buf || new u8(0);
    var noBuf = !buf, resize = noBuf || st.i != 2, noSt = st.i;
    if (noBuf)
      buf = new u8(sl * 3);
    var cbuf = function(l) {
      var bl = buf.length;
      if (l > bl) {
        var nbuf = new u8(Math.max(bl * 2, l));
        nbuf.set(buf), buf = nbuf;
      }
    }, final = st.f || 0, pos = st.p || 0, bt = st.b || 0, { l: lm, d: dm, m: lbt, n: dbt } = st, tbts = sl * 8;
    do {
      if (!lm) {
        final = bits(dat, pos, 1);
        var type = bits(dat, pos + 1, 3);
        if (pos += 3, !type) {
          var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
          if (t > sl) {
            if (noSt)
              err(0);
            break;
          }
          if (resize)
            cbuf(bt + l);
          buf.set(dat.subarray(s, t), bt), st.b = bt += l, st.p = pos = t * 8, st.f = final;
          continue;
        } else if (type == 1)
          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
        else if (type == 2) {
          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4, tl = hLit + bits(dat, pos + 5, 31) + 1;
          pos += 14;
          var ldt = new u8(tl), clt = new u8(19);
          for (var i = 0;i < hcLen; ++i)
            clt[clim[i]] = bits(dat, pos + i * 3, 7);
          pos += hcLen * 3;
          var clb = max(clt), clbmsk = (1 << clb) - 1, clm = hMap(clt, clb, 1);
          for (var i = 0;i < tl; ) {
            var r = clm[bits(dat, pos, clbmsk)];
            pos += r & 15;
            var s = r >> 4;
            if (s < 16)
              ldt[i++] = s;
            else {
              var c = 0, n = 0;
              if (s == 16)
                n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1];
              else if (s == 17)
                n = 3 + bits(dat, pos, 7), pos += 3;
              else if (s == 18)
                n = 11 + bits(dat, pos, 127), pos += 7;
              while (n--)
                ldt[i++] = c;
            }
          }
          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
          lbt = max(lt), dbt = max(dt), lm = hMap(lt, lbt, 1), dm = hMap(dt, dbt, 1);
        } else
          err(1);
        if (pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
      }
      if (resize)
        cbuf(bt + 131072);
      var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1, lpos = pos;
      for (;; lpos = pos) {
        var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
        if (pos += c & 15, pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
        if (!c)
          err(2);
        if (sym < 256)
          buf[bt++] = sym;
        else if (sym == 256) {
          lpos = pos, lm = null;
          break;
        } else {
          var add = sym - 254;
          if (sym > 264) {
            var i = sym - 257, b = fleb[i];
            add = bits(dat, pos, (1 << b) - 1) + fl[i], pos += b;
          }
          var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
          if (!d)
            err(3);
          pos += d & 15;
          var dt = fd[dsym];
          if (dsym > 3) {
            var b = fdeb[dsym];
            dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
          }
          if (pos > tbts) {
            if (noSt)
              err(0);
            break;
          }
          if (resize)
            cbuf(bt + 131072);
          var end = bt + add;
          if (bt < dt) {
            var shift = dl - dt, dend = Math.min(dt, end);
            if (shift + bt < 0)
              err(3);
            for (;bt < dend; ++bt)
              buf[bt] = dict[shift + bt];
          }
          for (;bt < end; ++bt)
            buf[bt] = buf[bt - dt];
        }
      }
      if (st.l = lm, st.p = lpos, st.b = bt, st.f = final, lm)
        final = 1, st.m = lbt, st.d = dm, st.n = dbt;
    } while (!final);
    return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
  };
  var et = /* @__PURE__ */ new u8(0);
  function inflateSync(data, opts) {
    return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
  }
  var td = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder, tds = 0;
  try {
    td.decode(et, { stream: !0 }), tds = 1;
  } catch (e) {}

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/zip-preview/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.zip-preview",
    name: "Zip Preview",
    version: "1.0.2",
    description: "A menu row on messages with a ZIP, JAR, APK, EPUB or Office file that lists what is inside it, folder by folder with sizes, without downloading it; click a file to read it as text and copy it. It reads the table of contents, and unpacks only the one file you open (up to 64 KB). A port of Equicord's ZipPreview.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/zip-preview",
    source: "https://github.com/yapfast/plugins/tree/main/packages/zip-preview",
    script: "plugin.js",
    limits: { memory_pages: 64 },
    activation: { on: ["startup", "menu", "event:room_selected"] },
    permissions: { capabilities: ["messages.read", "media.read", "servers.read", "clipboard.write"] },
    menus: [{ target: "message", icon: "folder", label: "Look inside the ZIP", action: "zip", when: { has_attachment: !0 } }],
    settings: [
      { key: "rows", type: "integer", label: "Most entries listed", description: "Not in Equicord, which shows the first 1000: a dialog here holds about 60 rows.", default: 40, min: 5, max: 60 }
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
  var ok_or = (x, why) => x ?? error(why);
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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var clear = (x) => typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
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
  var ptr_eq = (a, b) => a === b;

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
  function muted(text3) {
    return cell("muted", text3);
  }
  function code(text5) {
    return cell("code", text5);
  }
  function link(id, text11) {
    return { kind: "link", id, text: clip(text11, 64) };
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
  function title(text35) {
    return cell("title", text35);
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
  function list_choice(id, picture, name, sub, round, selected) {
    let row39 = list_row(picture, name, sub, round, []);
    return row39.id = id, row39.selected = selected, row39;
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
  function glyph(icon, tone) {
    return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
  }
  var CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
  function cell_tone(tone) {
    if (contains(CELL_TONES, tone))
      return tone;
    else
      return "normal";
  }
  function clip(text56, most) {
    if (chars(text56).count() <= most)
      return text56;
    let cut = joinText(chars(text56).take(saturating_sub(most, 1)));
    return cut = append(cut, "…"), cut;
  }
  function dialog(tree63) {
    post("ui.open_dialog", { tree: tree63 });
  }
  function toast(text65) {
    post("ui.toast", { text: clip(text65, 400) });
  }

  // packages/zip-preview/main.js
  function inflateBounded(bytes, limit) {
    try {
      let out = inflateSync(Uint8Array.from(bytes), { out: new Uint8Array(limit + 1) });
      return out.length > limit ? error("too large") : out;
    } catch {
      return error("invalid compressed data");
    }
  }
  var ZIPPY = [
    "zip",
    "jar",
    "apk",
    "cbz",
    "epub",
    "docx",
    "xlsx",
    "pptx",
    "odt",
    "ods",
    "odp",
    "mcpack",
    "mrpack",
    "xpi",
    "aab",
    "war",
    "ipa"
  ];
  function u16_at(bytes, at) {
    try {
      return from_le_bytes(requireValue(ok(requireValue(get(bytes, range(at, at + 2))))));
    } catch (error) {
      return propagate(error);
    }
  }
  function u32_at(bytes, at) {
    try {
      return from_le_bytes(requireValue(ok(requireValue(get(bytes, range(at, at + 4))))));
    } catch (error) {
      return propagate(error);
    }
  }
  function entries(bytes) {
    try {
      if (len(bytes) < 22)
        return error("that isn't a ZIP file");
      let from = saturating_sub(len(bytes), 65557), end = bytes.length - 22;
      while (end >= from) {
        if (bytes[end] === 80 && bytes[end + 1] === 75 && bytes[end + 2] === 5 && bytes[end + 3] === 6 && end + 22 + u16_at(bytes, end + 20) === bytes.length)
          break;
        end--;
      }
      if (end < from)
        return error("that isn't a ZIP file");
      let count = integer(requireValue(ok_or(u16_at(bytes, end + 10), "the directory is cut short"))), offset = integer(requireValue(ok_or(u32_at(bytes, end + 16), "the directory is cut short")));
      if (equal(offset, 4294967295) || equal(count, 65535))
        return error("this is a ZIP64 file, which this plugin can't list");
      let out = [], at = offset;
      for (let i = 0;i < count; ++i) {
        if (!equal(get(bytes, range(at, at + 4)), [80, 75, 1, 2]))
          return error("the directory is damaged");
        let flags = requireValue(ok_or(u16_at(bytes, at + 8), "damaged")), method = requireValue(ok_or(u16_at(bytes, at + 10), "damaged")), local = Number(requireValue(ok_or(u32_at(bytes, at + 42), "damaged"))), time = requireValue(ok_or(u16_at(bytes, at + 12), "damaged")), date = requireValue(ok_or(u16_at(bytes, at + 14), "damaged")), packed = Number(requireValue(ok_or(u32_at(bytes, at + 20), "damaged"))), size = Number(requireValue(ok_or(u32_at(bytes, at + 24), "damaged"))), name_length = integer(requireValue(ok_or(u16_at(bytes, at + 28), "damaged"))), extra = integer(requireValue(ok_or(u16_at(bytes, at + 30), "damaged"))), comment = integer(requireValue(ok_or(u16_at(bytes, at + 32), "damaged")));
        if (at + 46 + name_length + extra + comment > end)
          return error("the directory is damaged");
        let raw = bytes.slice(at + 46, at + 46 + name_length), name = from_utf8_lossy(raw);
        out = append(out, Object.assign(new Entry, {
          folder: ends_with(name, "/"),
          name,
          packed,
          size,
          date: `${format(1980 + (date >> 9), "04")}-${format(date >> 5 & 15, "02")}-${format(date & 31, "02")} ${format(time >> 11, "02")}:${format(time >> 5 & 63, "02")}`,
          encrypted: equal(flags & 1, 1),
          method,
          offset: local
        })), at += 46 + name_length + extra + comment;
      }
      return out;
    } catch (error) {
      return propagate(error);
    }
  }
  var MOST_SHOWN = 65536;
  function contents(bytes, entry) {
    try {
      if (entry.encrypted)
        return error("this file is encrypted");
      if (entry.size > MOST_SHOWN)
        return error("this file is too large to preview");
      let at = requireValue(map_err(Number(entry.offset), (arg3) => "damaged"));
      if (!equal(get(bytes, range(at, at + 4)), [80, 75, 3, 4]))
        return error("the file is damaged");
      let name_length = integer(requireValue(ok_or(u16_at(bytes, at + 26), "damaged"))), extra = integer(requireValue(ok_or(u16_at(bytes, at + 28), "damaged"))), start = at + 30 + name_length + extra;
      if (start + entry.packed > bytes.length)
        return error("the file is cut short");
      if (entry.method === 0 && entry.packed !== entry.size)
        return error("the file is damaged");
      let packed = bytes.slice(start, start + entry.packed);
      {
        let value4 = entry.method;
        if (value4 === 0)
          return packed;
        else if (value4 === 8)
          return map_err(inflateBounded(packed, integer(MOST_SHOWN)), (arg5) => "the file is damaged");
        else
          return error("this file is packed in a way this plugin can't read");
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function sized(bytes) {
    let value6 = bytes;
    if (value6 >= 0 && value6 <= 1023)
      return `${bytes} B`;
    else if (value6 >= 1024 && value6 <= 1048575)
      return `${format(bytes / 1024, ".2")} KB`;
    else
      return `${format(bytes / 1048576, ".2")} MB`;
  }
  function visible(all, path) {
    let prefix7;
    if (is_empty(path))
      prefix7 = "";
    else
      prefix7 = `${path}/`;
    let folders = [], files = [];
    for (let item8 of items(all)) {
      let entry = item8, value9 = strip_prefix(entry.name, prefix7);
      if (value9 == null)
        continue;
      let rest = value9;
      {
        let value10 = find(rest, "/");
        if (value10 == null && (() => !is_empty(rest))())
          files = append(files, entry);
        else if (value10 != null) {
          let slash = value10;
          {
            let folder = rest.slice(0, slash);
            if (!contains(folders, folder))
              folders = append(folders, folder);
          }
        } else if (value10 == null)
          ;
      }
    }
    return folders.sort(), [folders, files];
  }
  function state_line(why) {
    let chars2 = chars(why);
    return `${map(chars2.next(), (c) => joinText(c.toUpperCase())) ?? []}${trim_end_matches(as_str(chars2), ".")}.`;
  }

  class Entry {
    name = "";
    packed = 0;
    size = 0;
    date = "";
    folder = !1;
    encrypted = !1;
    method = 0;
    offset = 0;
  }

  class Zip {
    host = new Host;
    room = "";
    files = [];
    shown = void 0;
    bytes = [];
    path = "";
    $open_room() {
      return clone(this.room);
    }
    $start(message) {
      let room = this.$open_room();
      {
        let answer = this.host.ask("messages.get", { room, message }, "message");
        if (answer != null)
          this.$reply("message", answer);
      }
    }
    $reply(tag, answer) {
      try {
        if (equal(tag, "message")) {
          let value12 = answer;
          if (!has(value12, "ok"))
            return;
          let message = value12.ok;
          this.files = collect(filter(iter(as_array(message?.attachments)), (a) => {
            let name = (as_str(a?.name) ?? "").toLowerCase(), kind = as_str(a?.content_type) ?? "";
            return is_some_and(rsplit(name, ".").next(), (ext) => contains(ZIPPY, ext)) || equal(kind, "application/zip");
          }).filter_map((a) => {
            try {
              return [requireValue(as_str(a?.name)), requireValue(as_str(a?.media))];
            } catch (error) {
              return propagate(error);
            }
          }));
          {
            let value13 = len(this.files);
            if (value13 === 0)
              toast("No ZIP in that message");
            else if (value13 === 1)
              this.$open(0);
            else {
              let rows = [
                row([title("Which ZIP?")]),
                row([muted("The message has several. Pick the one to look inside.")])
              ];
              for (let item14 of items(iter(this.files).enumerate())) {
                let i = item14[0], name = item14[1][0];
                rows = append(rows, row([list_choice(`zip${i}`, "", name, "", !1, !1)]));
              }
              dialog(tree(rows));
            }
          }
        } else {
          let value15, index;
          if ((value15 = and_then(strip_prefix(tag, "file:"), (n) => ok(parse(n))), value15 != null) && (index = value15, !0)) {
            let name = map(get(this.files, index), (arg16) => {
              let n = arg16[0];
              return clone(n);
            }) ?? "";
            this.$show(name, answer);
          }
        }
      } catch (error) {
        return propagate(error);
      }
    }
    $open(index) {
      let value17 = clone(get(this.files, index));
      if (value17 == null)
        return;
      let media = value17[1], tag = `file:${index}`;
      {
        let answer = this.host.ask("media.get", { url: media }, tag);
        if (answer != null)
          this.$reply(tag, answer);
      }
    }
    $show(name, answer) {
      let bytes19;
      {
        let value20 = answer;
        if (has(value20, "ok")) {
          let value = value20.ok;
          bytes19 = and_then(as_str(value?.bytes_base64), base64_decode);
        } else if (has(value20, "denied") || has(value20, "error")) {
          let reason = value20.error?.message ?? value20.denied?.reason;
          return this.$state(name, reason);
        } else
          bytes19 = void 0;
      }
      let value21 = bytes19;
      if (value21 == null)
        return this.$state(name, "Failed to preview ZIP.");
      let bytes22 = value21;
      {
        let value23 = entries(bytes22);
        if (failed(value23)) {
          let why = value23.failure;
          this.$state(name, why);
        } else if (!failed(value23)) {
          let all = value23;
          this.shown = [name, all], this.bytes = bytes22, this.path = clear(this.path), this.$draw();
        }
      }
    }
    $state(name, why) {
      this.shown = void 0, dialog(tree([row([title(name)]), row([muted(state_line(why))])]));
    }
    $draw() {
      let value24 = this.shown;
      if (value24 == null)
        return;
      let name = value24[0], all = value24[1], tree2 = [
        row([title(name)]),
        row([muted(sized(integer(len(this.bytes))))])
      ], files_only = collect(filter(iter(all), (e) => !e.folder));
      if (is_empty(files_only))
        return tree2 = append(tree2, row([muted("This ZIP is empty.")])), dialog(tree(tree2));
      let crumbs = [];
      if (!is_empty(this.path)) {
        crumbs = append(crumbs, link("crumb.0", "/"));
        let parts = collect(split(this.path, "/"));
        for (let item25 of items(iter(parts).enumerate())) {
          let index = item25[0], part = item25[1];
          if (equal(index + 1, len(parts)))
            crumbs = append(crumbs, muted(`${part}/`));
          else
            crumbs = append(crumbs, link(`crumb.${index + 1}`, part));
        }
      }
      if (!is_empty(crumbs))
        tree2 = append(tree2, row(crumbs));
      let most = integer(clamp(this.host.integer("rows"), 5, 60)), value26 = visible(all, this.path), folders = value26[0], files = value26[1];
      if (len(folders) + len(files) > most)
        tree2 = append(tree2, row([muted(`Only showing first ${most} entries.`)]));
      if (is_empty(folders) && is_empty(files))
        tree2 = append(tree2, row([muted("This folder is empty.")]));
      for (let item27 of items(iter(folders).enumerate().take(most))) {
        let index = item27[0], folder = item27[1];
        tree2 = append(tree2, row([glyph("folder", "muted"), link(`dir.${index}`, `${folder}/`)]));
      }
      for (let item28 of items(iter(files).take(saturating_sub(most, len(folders))))) {
        let entry = item28, leaf = rsplit(entry.name, "/").next() ?? entry.name, at = iter(all).position((each) => ptr_eq(each, entry)) ?? "";
        tree2 = append(tree2, row([
          glyph("file", "muted"),
          link(`file.${at}`, leaf),
          muted(`(${sized(entry.size)})`)
        ]));
      }
      dialog(tree(tree2));
    }
    $view(at) {
      let value29 = this.shown;
      if (value29 == null)
        return;
      let all = value29[1], value30 = get(all, at);
      if (value30 == null)
        return;
      let entry = value30, leaf = rsplit(entry.name, "/").next() ?? entry.name, tree2 = [row([title(leaf)])];
      {
        let value31 = and_then(contents(this.bytes, entry), (data) => map_err(from_utf8(data), (arg32) => "this file isn't text, so it can't be previewed"));
        if (!failed(value31)) {
          let text = value31;
          {
            let shown = clip(text, 3900);
            if (tree2 = append(tree2, row([code(shown)])), len(shown) < len(text))
              tree2 = append(tree2, row([muted("Only the start of the file is shown.")]));
            tree2 = append(tree2, end_buttons([secondary("back", "Back"), primary(`copy.${at}`, "Copy")]));
          }
        } else if (failed(value31)) {
          let why = value31.failure;
          tree2 = append(tree2, row([muted(state_line(why))])), tree2 = append(tree2, end_buttons([secondary("back", "Back")]));
        }
      }
      dialog(tree(tree2));
    }
    $copy(at) {
      let value33 = this.shown;
      if (value33 == null)
        return;
      let all = value33[1], value34 = and_then(and_then(get(all, at), (entry) => ok(contents(this.bytes, entry))), (data) => ok(from_utf8(data)));
      if (value34 == null)
        return;
      let text = value34;
      this.host.ask("clipboard.write", { text }, "copy"), toast("Copied to clipboard");
    }
    $navigate(id) {
      let value35 = this.shown;
      if (value35 == null)
        return;
      let all = value35[1];
      {
        let value36, index;
        if ((value36 = and_then(strip_prefix(id, "dir."), (n) => ok(parse(n))), value36 != null) && (index = value36, !0)) {
          let folders = visible(all, this.path)[0], value38 = get(folders, index);
          if (value38 == null)
            return;
          let folder = value38;
          this.path = (() => {
            if (is_empty(this.path))
              return clone(folder);
            else
              return `${this.path}/${folder}`;
          })();
        } else {
          let value39, at;
          if ((value39 = and_then(strip_prefix(id, "file."), (n) => ok(parse(n))), value39 != null) && (at = value39, !0))
            return this.$view(at);
          else {
            let value40, at;
            if ((value40 = and_then(strip_prefix(id, "copy."), (n) => ok(parse(n))), value40 != null) && (at = value40, !0))
              return this.$copy(at);
            else if (equal(id, "back"))
              ;
            else {
              let value41, depth;
              if ((value41 = and_then(strip_prefix(id, "crumb."), (n) => ok(parse(n))), value41 != null) && (depth = value41, !0))
                this.path = collect(split(this.path, "/").take(depth)).join("/");
              else
                return;
            }
          }
        }
      }
      this.$draw();
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      for (let item42 of items(this.host.absorb(ctx).replies)) {
        let tag = item42[0], answer = item42[1];
        this.$reply(tag, answer);
      }
    }
    $event(_ctx, event) {
      {
        let value43;
        if (value43 = event, value43?.kind === "room_selected")
          this.room = event.room ?? "";
      }
      return;
    }
    $input(_ctx, input) {
      let value44 = input;
      if (value44?.kind === "menu" && (() => {
        let { action, target } = value44;
        return equal(action, "zip");
      })()) {
        let { action, target } = value44;
        this.$start(target);
      } else if (value44?.kind === "widget") {
        let id = value44.id, value45, index;
        if ((value45 = and_then(strip_prefix(id, "zip"), (n) => ok(parse(n))), value45 != null) && (index = value45, !0))
          this.$open(index);
        else
          this.$navigate(id);
      }
    }
  }
  var plugin = new Zip;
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

// # Libraries included in the bundle
//
// ## fflate 0.8.2
//
// MIT License
//
// Copyright (c) 2023 Arjun Barrett
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
