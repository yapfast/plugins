(() => {
  var __create = Object.create;
  var { getPrototypeOf: __getProtoOf, defineProperty: __defProp, getOwnPropertyNames: __getOwnPropNames, getOwnPropertyDescriptor: __getOwnPropDesc } = Object, __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toESMCache_node, __toESMCache_esm, __toESM = (mod, isNodeMode, target) => {
    var canCache = mod != null && typeof mod === "object";
    if (canCache) {
      var cache = isNodeMode ? __toESMCache_node ??= /* @__PURE__ */ new WeakMap : __toESMCache_esm ??= /* @__PURE__ */ new WeakMap, cached = cache.get(mod);
      if (cached)
        return cached;
    }
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    let to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target;
    if (mod && typeof mod === "object" || typeof mod === "function") {
      for (let key of __getOwnPropNames(mod))
        if (!__hasOwnProp.call(to, key))
          __defProp(to, key, {
            get: __accessProp.bind(mod, key),
            enumerable: !0
          });
    }
    if (canCache)
      cache.set(mod, to);
    return to;
  }, __toCommonJS = (from) => {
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
  }, __moduleCache, __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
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

  // node_modules/omggif/omggif.js
  var require_omggif = __commonJS(function(exports) {
    function GifWriter(buf, width, height, gopts) {
      var p = 0, gopts = gopts === void 0 ? {} : gopts, loop_count = gopts.loop === void 0 ? null : gopts.loop, global_palette = gopts.palette === void 0 ? null : gopts.palette;
      if (width <= 0 || height <= 0 || width > 65535 || height > 65535)
        throw Error("Width/Height invalid.");
      function check_palette_and_num_colors(palette) {
        var num_colors = palette.length;
        if (num_colors < 2 || num_colors > 256 || num_colors & num_colors - 1)
          throw Error("Invalid code/color length, must be power of 2 and 2 .. 256.");
        return num_colors;
      }
      buf[p++] = 71, buf[p++] = 73, buf[p++] = 70, buf[p++] = 56, buf[p++] = 57, buf[p++] = 97;
      var gp_num_colors_pow2 = 0, background = 0;
      if (global_palette !== null) {
        var gp_num_colors = check_palette_and_num_colors(global_palette);
        while (gp_num_colors >>= 1)
          ++gp_num_colors_pow2;
        if (gp_num_colors = 1 << gp_num_colors_pow2, --gp_num_colors_pow2, gopts.background !== void 0) {
          if (background = gopts.background, background >= gp_num_colors)
            throw Error("Background index out of range.");
          if (background === 0)
            throw Error("Background index explicitly passed as 0.");
        }
      }
      if (buf[p++] = width & 255, buf[p++] = width >> 8 & 255, buf[p++] = height & 255, buf[p++] = height >> 8 & 255, buf[p++] = (global_palette !== null ? 128 : 0) | gp_num_colors_pow2, buf[p++] = background, buf[p++] = 0, global_palette !== null)
        for (var i = 0, il = global_palette.length;i < il; ++i) {
          var rgb = global_palette[i];
          buf[p++] = rgb >> 16 & 255, buf[p++] = rgb >> 8 & 255, buf[p++] = rgb & 255;
        }
      if (loop_count !== null) {
        if (loop_count < 0 || loop_count > 65535)
          throw Error("Loop count invalid.");
        buf[p++] = 33, buf[p++] = 255, buf[p++] = 11, buf[p++] = 78, buf[p++] = 69, buf[p++] = 84, buf[p++] = 83, buf[p++] = 67, buf[p++] = 65, buf[p++] = 80, buf[p++] = 69, buf[p++] = 50, buf[p++] = 46, buf[p++] = 48, buf[p++] = 3, buf[p++] = 1, buf[p++] = loop_count & 255, buf[p++] = loop_count >> 8 & 255, buf[p++] = 0;
      }
      var ended = !1;
      this.addFrame = function(x, y, w, h, indexed_pixels, opts) {
        if (ended === !0)
          --p, ended = !1;
        if (opts = opts === void 0 ? {} : opts, x < 0 || y < 0 || x > 65535 || y > 65535)
          throw Error("x/y invalid.");
        if (w <= 0 || h <= 0 || w > 65535 || h > 65535)
          throw Error("Width/Height invalid.");
        if (indexed_pixels.length < w * h)
          throw Error("Not enough pixels for the frame size.");
        var using_local_palette = !0, palette = opts.palette;
        if (palette === void 0 || palette === null)
          using_local_palette = !1, palette = global_palette;
        if (palette === void 0 || palette === null)
          throw Error("Must supply either a local or global palette.");
        var num_colors = check_palette_and_num_colors(palette), min_code_size = 0;
        while (num_colors >>= 1)
          ++min_code_size;
        num_colors = 1 << min_code_size;
        var delay = opts.delay === void 0 ? 0 : opts.delay, disposal = opts.disposal === void 0 ? 0 : opts.disposal;
        if (disposal < 0 || disposal > 3)
          throw Error("Disposal out of range.");
        var use_transparency = !1, transparent_index = 0;
        if (opts.transparent !== void 0 && opts.transparent !== null) {
          if (use_transparency = !0, transparent_index = opts.transparent, transparent_index < 0 || transparent_index >= num_colors)
            throw Error("Transparent color index.");
        }
        if (disposal !== 0 || use_transparency || delay !== 0)
          buf[p++] = 33, buf[p++] = 249, buf[p++] = 4, buf[p++] = disposal << 2 | (use_transparency === !0 ? 1 : 0), buf[p++] = delay & 255, buf[p++] = delay >> 8 & 255, buf[p++] = transparent_index, buf[p++] = 0;
        if (buf[p++] = 44, buf[p++] = x & 255, buf[p++] = x >> 8 & 255, buf[p++] = y & 255, buf[p++] = y >> 8 & 255, buf[p++] = w & 255, buf[p++] = w >> 8 & 255, buf[p++] = h & 255, buf[p++] = h >> 8 & 255, buf[p++] = using_local_palette === !0 ? 128 | min_code_size - 1 : 0, using_local_palette === !0)
          for (var i = 0, il = palette.length;i < il; ++i) {
            var rgb = palette[i];
            buf[p++] = rgb >> 16 & 255, buf[p++] = rgb >> 8 & 255, buf[p++] = rgb & 255;
          }
        return p = GifWriterOutputLZWCodeStream(buf, p, min_code_size < 2 ? 2 : min_code_size, indexed_pixels), p;
      }, this.end = function() {
        if (ended === !1)
          buf[p++] = 59, ended = !0;
        return p;
      }, this.getOutputBuffer = function() {
        return buf;
      }, this.setOutputBuffer = function(v) {
        buf = v;
      }, this.getOutputBufferPosition = function() {
        return p;
      }, this.setOutputBufferPosition = function(v) {
        p = v;
      };
    }
    function GifWriterOutputLZWCodeStream(buf, p, min_code_size, index_stream) {
      buf[p++] = min_code_size;
      var cur_subblock = p++, clear_code = 1 << min_code_size, code_mask = clear_code - 1, eoi_code = clear_code + 1, next_code = eoi_code + 1, cur_code_size = min_code_size + 1, cur_shift = 0, cur = 0;
      function emit_bytes_to_buffer(bit_block_size) {
        while (cur_shift >= bit_block_size)
          if (buf[p++] = cur & 255, cur >>= 8, cur_shift -= 8, p === cur_subblock + 256)
            buf[cur_subblock] = 255, cur_subblock = p++;
      }
      function emit_code(c) {
        cur |= c << cur_shift, cur_shift += cur_code_size, emit_bytes_to_buffer(8);
      }
      var ib_code = index_stream[0] & code_mask, code_table = {};
      emit_code(clear_code);
      for (var i = 1, il = index_stream.length;i < il; ++i) {
        var k = index_stream[i] & code_mask, cur_key = ib_code << 8 | k, cur_code = code_table[cur_key];
        if (cur_code === void 0) {
          cur |= ib_code << cur_shift, cur_shift += cur_code_size;
          while (cur_shift >= 8)
            if (buf[p++] = cur & 255, cur >>= 8, cur_shift -= 8, p === cur_subblock + 256)
              buf[cur_subblock] = 255, cur_subblock = p++;
          if (next_code === 4096)
            emit_code(clear_code), next_code = eoi_code + 1, cur_code_size = min_code_size + 1, code_table = {};
          else {
            if (next_code >= 1 << cur_code_size)
              ++cur_code_size;
            code_table[cur_key] = next_code++;
          }
          ib_code = k;
        } else
          ib_code = cur_code;
      }
      if (emit_code(ib_code), emit_code(eoi_code), emit_bytes_to_buffer(1), cur_subblock + 1 === p)
        buf[cur_subblock] = 0;
      else
        buf[cur_subblock] = p - cur_subblock - 1, buf[p++] = 0;
      return p;
    }
    function GifReader(buf) {
      var p = 0;
      if (buf[p++] !== 71 || buf[p++] !== 73 || buf[p++] !== 70 || buf[p++] !== 56 || (buf[p++] + 1 & 253) !== 56 || buf[p++] !== 97)
        throw Error("Invalid GIF 87a/89a header.");
      var width = buf[p++] | buf[p++] << 8, height = buf[p++] | buf[p++] << 8, pf0 = buf[p++], global_palette_flag = pf0 >> 7, num_global_colors_pow2 = pf0 & 7, num_global_colors = 1 << num_global_colors_pow2 + 1, background = buf[p++];
      buf[p++];
      var global_palette_offset = null, global_palette_size = null;
      if (global_palette_flag)
        global_palette_offset = p, global_palette_size = num_global_colors, p += num_global_colors * 3;
      var no_eof = !0, frames = [], delay = 0, transparent_index = null, disposal = 0, loop_count = null;
      this.width = width, this.height = height;
      while (no_eof && p < buf.length)
        switch (buf[p++]) {
          case 33:
            switch (buf[p++]) {
              case 255:
                if (buf[p] !== 11 || buf[p + 1] == 78 && buf[p + 2] == 69 && buf[p + 3] == 84 && buf[p + 4] == 83 && buf[p + 5] == 67 && buf[p + 6] == 65 && buf[p + 7] == 80 && buf[p + 8] == 69 && buf[p + 9] == 50 && buf[p + 10] == 46 && buf[p + 11] == 48 && buf[p + 12] == 3 && buf[p + 13] == 1 && buf[p + 16] == 0)
                  p += 14, loop_count = buf[p++] | buf[p++] << 8, p++;
                else {
                  p += 12;
                  while (!0) {
                    var block_size = buf[p++];
                    if (!(block_size >= 0))
                      throw Error("Invalid block size");
                    if (block_size === 0)
                      break;
                    p += block_size;
                  }
                }
                break;
              case 249:
                if (buf[p++] !== 4 || buf[p + 4] !== 0)
                  throw Error("Invalid graphics extension block.");
                var pf1 = buf[p++];
                if (delay = buf[p++] | buf[p++] << 8, transparent_index = buf[p++], (pf1 & 1) === 0)
                  transparent_index = null;
                disposal = pf1 >> 2 & 7, p++;
                break;
              case 254:
                while (!0) {
                  var block_size = buf[p++];
                  if (!(block_size >= 0))
                    throw Error("Invalid block size");
                  if (block_size === 0)
                    break;
                  p += block_size;
                }
                break;
              default:
                throw Error("Unknown graphic control label: 0x" + buf[p - 1].toString(16));
            }
            break;
          case 44:
            var x = buf[p++] | buf[p++] << 8, y = buf[p++] | buf[p++] << 8, w = buf[p++] | buf[p++] << 8, h = buf[p++] | buf[p++] << 8, pf2 = buf[p++], local_palette_flag = pf2 >> 7, interlace_flag = pf2 >> 6 & 1, num_local_colors_pow2 = pf2 & 7, num_local_colors = 1 << num_local_colors_pow2 + 1, palette_offset = global_palette_offset, palette_size = global_palette_size, has_local_palette = !1;
            if (local_palette_flag) {
              var has_local_palette = !0;
              palette_offset = p, palette_size = num_local_colors, p += num_local_colors * 3;
            }
            var data_offset = p;
            p++;
            while (!0) {
              var block_size = buf[p++];
              if (!(block_size >= 0))
                throw Error("Invalid block size");
              if (block_size === 0)
                break;
              p += block_size;
            }
            frames.push({
              x,
              y,
              width: w,
              height: h,
              has_local_palette,
              palette_offset,
              palette_size,
              data_offset,
              data_length: p - data_offset,
              transparent_index,
              interlaced: !!interlace_flag,
              delay,
              disposal
            });
            break;
          case 59:
            no_eof = !1;
            break;
          default:
            throw Error("Unknown gif block: 0x" + buf[p - 1].toString(16));
        }
      this.numFrames = function() {
        return frames.length;
      }, this.loopCount = function() {
        return loop_count;
      }, this.frameInfo = function(frame_num) {
        if (frame_num < 0 || frame_num >= frames.length)
          throw Error("Frame index out of range.");
        return frames[frame_num];
      }, this.decodeAndBlitFrameBGRA = function(frame_num, pixels) {
        var frame = this.frameInfo(frame_num), num_pixels = frame.width * frame.height, index_stream = new Uint8Array(num_pixels);
        GifReaderLZWOutputIndexStream(buf, frame.data_offset, index_stream, num_pixels);
        var { palette_offset, transparent_index: trans } = frame;
        if (trans === null)
          trans = 256;
        var framewidth = frame.width, framestride = width - framewidth, xleft = framewidth, opbeg = (frame.y * width + frame.x) * 4, opend = ((frame.y + frame.height) * width + frame.x) * 4, op = opbeg, scanstride = framestride * 4;
        if (frame.interlaced === !0)
          scanstride += width * 4 * 7;
        var interlaceskip = 8;
        for (var i = 0, il = index_stream.length;i < il; ++i) {
          var index = index_stream[i];
          if (xleft === 0) {
            if (op += scanstride, xleft = framewidth, op >= opend)
              scanstride = framestride * 4 + width * 4 * (interlaceskip - 1), op = opbeg + (framewidth + framestride) * (interlaceskip << 1), interlaceskip >>= 1;
          }
          if (index === trans)
            op += 4;
          else {
            var r = buf[palette_offset + index * 3], g = buf[palette_offset + index * 3 + 1], b = buf[palette_offset + index * 3 + 2];
            pixels[op++] = b, pixels[op++] = g, pixels[op++] = r, pixels[op++] = 255;
          }
          --xleft;
        }
      }, this.decodeAndBlitFrameRGBA = function(frame_num, pixels) {
        var frame = this.frameInfo(frame_num), num_pixels = frame.width * frame.height, index_stream = new Uint8Array(num_pixels);
        GifReaderLZWOutputIndexStream(buf, frame.data_offset, index_stream, num_pixels);
        var { palette_offset, transparent_index: trans } = frame;
        if (trans === null)
          trans = 256;
        var framewidth = frame.width, framestride = width - framewidth, xleft = framewidth, opbeg = (frame.y * width + frame.x) * 4, opend = ((frame.y + frame.height) * width + frame.x) * 4, op = opbeg, scanstride = framestride * 4;
        if (frame.interlaced === !0)
          scanstride += width * 4 * 7;
        var interlaceskip = 8;
        for (var i = 0, il = index_stream.length;i < il; ++i) {
          var index = index_stream[i];
          if (xleft === 0) {
            if (op += scanstride, xleft = framewidth, op >= opend)
              scanstride = framestride * 4 + width * 4 * (interlaceskip - 1), op = opbeg + (framewidth + framestride) * (interlaceskip << 1), interlaceskip >>= 1;
          }
          if (index === trans)
            op += 4;
          else {
            var r = buf[palette_offset + index * 3], g = buf[palette_offset + index * 3 + 1], b = buf[palette_offset + index * 3 + 2];
            pixels[op++] = r, pixels[op++] = g, pixels[op++] = b, pixels[op++] = 255;
          }
          --xleft;
        }
      };
    }
    function GifReaderLZWOutputIndexStream(code_stream, p, output, output_length) {
      var min_code_size = code_stream[p++], clear_code = 1 << min_code_size, eoi_code = clear_code + 1, next_code = eoi_code + 1, cur_code_size = min_code_size + 1, code_mask = (1 << cur_code_size) - 1, cur_shift = 0, cur = 0, op = 0, subblock_size = code_stream[p++], code_table = new Int32Array(4096), prev_code = null;
      while (!0) {
        while (cur_shift < 16) {
          if (subblock_size === 0)
            break;
          if (cur |= code_stream[p++] << cur_shift, cur_shift += 8, subblock_size === 1)
            subblock_size = code_stream[p++];
          else
            --subblock_size;
        }
        if (cur_shift < cur_code_size)
          break;
        var code = cur & code_mask;
        if (cur >>= cur_code_size, cur_shift -= cur_code_size, code === clear_code) {
          next_code = eoi_code + 1, cur_code_size = min_code_size + 1, code_mask = (1 << cur_code_size) - 1, prev_code = null;
          continue;
        } else if (code === eoi_code)
          break;
        var chase_code = code < next_code ? code : prev_code, chase_length = 0, chase = chase_code;
        while (chase > clear_code)
          chase = code_table[chase] >> 8, ++chase_length;
        var k = chase, op_end = op + chase_length + (chase_code !== code ? 1 : 0);
        if (op_end > output_length) {
          console.log("Warning, gif stream longer than expected.");
          return;
        }
        output[op++] = k, op += chase_length;
        var b = op;
        if (chase_code !== code)
          output[op++] = k;
        chase = chase_code;
        while (chase_length--)
          chase = code_table[chase], output[--b] = chase & 255, chase >>= 8;
        if (prev_code !== null && next_code < 4096) {
          if (code_table[next_code++] = prev_code << 8 | k, next_code >= code_mask + 1 && cur_code_size < 12)
            ++cur_code_size, code_mask = code_mask << 1 | 1;
        }
        prev_code = code;
      }
      if (op !== output_length)
        console.log("Warning, gif stream shorter than expected.");
      return output;
    }
    try {
      exports.GifWriter = GifWriter, exports.GifReader = GifReader;
    } catch (e) {}
  });

  // packages/oneko/main.js
  var exports_main = {};
  __export(exports_main, {
    Neko: () => Neko,
    Oneko: () => Oneko,
    Random: () => Random,
    VARIANTS: () => variants_default,
    Variant: () => Variant,
    catalogue: () => catalogue,
    packed: () => packed,
    recoloured: () => recoloured,
    rgb: () => rgb,
    sheet_size: () => sheet_size,
    sprites: () => sprites,
    tick_ms: () => tick_ms
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function log(message, level = "info") {
    post("log", { level, message });
  }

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
  function append(x, v) {
    if (typeof x === "string")
      return x + v;
    return x.push(v), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  function json(x) {
    try {
      return JSON.parse(x);
    } catch (e) {
      return error(String(e));
    }
  }
  var to_string = (x) => typeof x === "object" ? JSON.stringify(x) : String(x);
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
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0, decimal = (x) => x !== "" && Number.isFinite(+x) ? +x : void 0, from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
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
  var from_utf8_lossy = (a) => decodeUtf8(a, !0);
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
  var from_be_bytes = (a) => a.reduce((n, x) => n * 256 + x, 0), from_le_bytes = (a) => from_be_bytes([...a].reverse());
  var log_warn = (x) => log(x, "warn");
  var fract = (x) => x - Math.trunc(x);
  function chunks(a, n) {
    let parts = [];
    for (let i = 0;i < a.length; i += n)
      parts.push(a.slice(i, i + n));
    return iter(parts);
  }

  // kit/encoding.js
  globalThis.TextEncoder ??= class {
    encode(s) {
      return Uint8Array.from(bytesArray(s));
    }
  };
  globalThis.TextDecoder ??= class {
    constructor(name) {
      this.latin = name === "latin1";
    }
    decode(bytes) {
      return this.latin ? Array.from(bytes, (b) => String.fromCharCode(b)).join("") : from_utf8_lossy(bytes);
    }
  };

  // node_modules/iobuffer/lib-esm/text.js
  function decode(bytes, encoding = "utf8") {
    return new TextDecoder(encoding).decode(bytes);
  }
  var encoder = /* @__PURE__ */ new TextEncoder;
  function encode(str) {
    return encoder.encode(str);
  }

  // node_modules/iobuffer/lib-esm/IOBuffer.js
  var defaultByteLength = 8192, hostBigEndian = (() => {
    let array = new Uint8Array(4), view = new Uint32Array(array.buffer);
    return !((view[0] = 1) & array[0]);
  })(), typedArrays = {
    int8: globalThis.Int8Array,
    uint8: globalThis.Uint8Array,
    int16: globalThis.Int16Array,
    uint16: globalThis.Uint16Array,
    int32: globalThis.Int32Array,
    uint32: globalThis.Uint32Array,
    uint64: globalThis.BigUint64Array,
    int64: globalThis.BigInt64Array,
    float32: globalThis.Float32Array,
    float64: globalThis.Float64Array
  };

  class IOBuffer {
    buffer;
    byteLength;
    byteOffset;
    length;
    offset;
    lastWrittenByte;
    littleEndian;
    _data;
    _mark;
    _marks;
    constructor(data = defaultByteLength, options = {}) {
      let dataIsGiven = !1;
      if (typeof data === "number")
        data = new ArrayBuffer(data);
      else
        dataIsGiven = !0, this.lastWrittenByte = data.byteLength;
      let offset = options.offset ? options.offset >>> 0 : 0, byteLength = data.byteLength - offset, dvOffset = offset;
      if (ArrayBuffer.isView(data) || data instanceof IOBuffer) {
        if (data.byteLength !== data.buffer.byteLength)
          dvOffset = data.byteOffset + offset;
        data = data.buffer;
      }
      if (dataIsGiven)
        this.lastWrittenByte = byteLength;
      else
        this.lastWrittenByte = 0;
      this.buffer = data, this.length = byteLength, this.byteLength = byteLength, this.byteOffset = dvOffset, this.offset = 0, this.littleEndian = !0, this._data = new DataView(this.buffer, dvOffset, byteLength), this._mark = 0, this._marks = [];
    }
    available(byteLength = 1) {
      return this.offset + byteLength <= this.length;
    }
    isLittleEndian() {
      return this.littleEndian;
    }
    setLittleEndian() {
      return this.littleEndian = !0, this;
    }
    isBigEndian() {
      return !this.littleEndian;
    }
    setBigEndian() {
      return this.littleEndian = !1, this;
    }
    skip(n = 1) {
      return this.offset += n, this;
    }
    back(n = 1) {
      return this.offset -= n, this;
    }
    seek(offset) {
      return this.offset = offset, this;
    }
    mark() {
      return this._mark = this.offset, this;
    }
    reset() {
      return this.offset = this._mark, this;
    }
    pushMark() {
      return this._marks.push(this.offset), this;
    }
    popMark() {
      let offset = this._marks.pop();
      if (offset === void 0)
        throw Error("Mark stack empty");
      return this.seek(offset), this;
    }
    rewind() {
      return this.offset = 0, this;
    }
    ensureAvailable(byteLength = 1) {
      if (!this.available(byteLength)) {
        let newLength = (this.offset + byteLength) * 2, newArray = new Uint8Array(newLength);
        newArray.set(new Uint8Array(this.buffer)), this.buffer = newArray.buffer, this.length = newLength, this.byteLength = newLength, this._data = new DataView(this.buffer);
      }
      return this;
    }
    readBoolean() {
      return this.readUint8() !== 0;
    }
    readInt8() {
      return this._data.getInt8(this.offset++);
    }
    readUint8() {
      return this._data.getUint8(this.offset++);
    }
    readByte() {
      return this.readUint8();
    }
    readBytes(n = 1) {
      return this.readArray(n, "uint8");
    }
    readArray(size, type) {
      let bytes = typedArrays[type].BYTES_PER_ELEMENT * size, offset = this.byteOffset + this.offset, slice = this.buffer.slice(offset, offset + bytes);
      if (this.littleEndian === hostBigEndian && type !== "uint8" && type !== "int8") {
        let slice = new Uint8Array(this.buffer.slice(offset, offset + bytes));
        slice.reverse();
        let returnArray = new typedArrays[type](slice.buffer);
        return this.offset += bytes, returnArray.reverse(), returnArray;
      }
      let returnArray = new typedArrays[type](slice);
      return this.offset += bytes, returnArray;
    }
    readInt16() {
      let value = this._data.getInt16(this.offset, this.littleEndian);
      return this.offset += 2, value;
    }
    readUint16() {
      let value = this._data.getUint16(this.offset, this.littleEndian);
      return this.offset += 2, value;
    }
    readInt32() {
      let value = this._data.getInt32(this.offset, this.littleEndian);
      return this.offset += 4, value;
    }
    readUint32() {
      let value = this._data.getUint32(this.offset, this.littleEndian);
      return this.offset += 4, value;
    }
    readFloat32() {
      let value = this._data.getFloat32(this.offset, this.littleEndian);
      return this.offset += 4, value;
    }
    readFloat64() {
      let value = this._data.getFloat64(this.offset, this.littleEndian);
      return this.offset += 8, value;
    }
    readBigInt64() {
      let value = this._data.getBigInt64(this.offset, this.littleEndian);
      return this.offset += 8, value;
    }
    readBigUint64() {
      let value = this._data.getBigUint64(this.offset, this.littleEndian);
      return this.offset += 8, value;
    }
    readChar() {
      return String.fromCharCode(this.readInt8());
    }
    readChars(n = 1) {
      let result = "";
      for (let i = 0;i < n; i++)
        result += this.readChar();
      return result;
    }
    readUtf8(n = 1) {
      return decode(this.readBytes(n));
    }
    decodeText(n = 1, encoding = "utf8") {
      return decode(this.readBytes(n), encoding);
    }
    writeBoolean(value) {
      return this.writeUint8(value ? 255 : 0), this;
    }
    writeInt8(value) {
      return this.ensureAvailable(1), this._data.setInt8(this.offset++, value), this._updateLastWrittenByte(), this;
    }
    writeUint8(value) {
      return this.ensureAvailable(1), this._data.setUint8(this.offset++, value), this._updateLastWrittenByte(), this;
    }
    writeByte(value) {
      return this.writeUint8(value);
    }
    writeBytes(bytes) {
      this.ensureAvailable(bytes.length);
      for (let i = 0;i < bytes.length; i++)
        this._data.setUint8(this.offset++, bytes[i]);
      return this._updateLastWrittenByte(), this;
    }
    writeInt16(value) {
      return this.ensureAvailable(2), this._data.setInt16(this.offset, value, this.littleEndian), this.offset += 2, this._updateLastWrittenByte(), this;
    }
    writeUint16(value) {
      return this.ensureAvailable(2), this._data.setUint16(this.offset, value, this.littleEndian), this.offset += 2, this._updateLastWrittenByte(), this;
    }
    writeInt32(value) {
      return this.ensureAvailable(4), this._data.setInt32(this.offset, value, this.littleEndian), this.offset += 4, this._updateLastWrittenByte(), this;
    }
    writeUint32(value) {
      return this.ensureAvailable(4), this._data.setUint32(this.offset, value, this.littleEndian), this.offset += 4, this._updateLastWrittenByte(), this;
    }
    writeFloat32(value) {
      return this.ensureAvailable(4), this._data.setFloat32(this.offset, value, this.littleEndian), this.offset += 4, this._updateLastWrittenByte(), this;
    }
    writeFloat64(value) {
      return this.ensureAvailable(8), this._data.setFloat64(this.offset, value, this.littleEndian), this.offset += 8, this._updateLastWrittenByte(), this;
    }
    writeBigInt64(value) {
      return this.ensureAvailable(8), this._data.setBigInt64(this.offset, value, this.littleEndian), this.offset += 8, this._updateLastWrittenByte(), this;
    }
    writeBigUint64(value) {
      return this.ensureAvailable(8), this._data.setBigUint64(this.offset, value, this.littleEndian), this.offset += 8, this._updateLastWrittenByte(), this;
    }
    writeChar(str) {
      return this.writeUint8(str.charCodeAt(0));
    }
    writeChars(str) {
      for (let i = 0;i < str.length; i++)
        this.writeUint8(str.charCodeAt(i));
      return this;
    }
    writeUtf8(str) {
      return this.writeBytes(encode(str));
    }
    toArray() {
      return new Uint8Array(this.buffer, this.byteOffset, this.lastWrittenByte);
    }
    getWrittenByteLength() {
      return this.lastWrittenByte - this.byteOffset;
    }
    _updateLastWrittenByte() {
      if (this.offset > this.lastWrittenByte)
        this.lastWrittenByte = this.offset;
    }
  }

  // node_modules/pako/dist/pako.esm.mjs
  /*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */
  function zero$1(buf) {
    let len = buf.length;
    while (--len >= 0)
      buf[len] = 0;
  }
  var STORED_BLOCK = 0, STATIC_TREES = 1, DYN_TREES = 2, MIN_MATCH$1 = 3, MAX_MATCH$1 = 258, LENGTH_CODES$1 = 29, LITERALS$1 = 256, L_CODES$1 = LITERALS$1 + 1 + LENGTH_CODES$1, D_CODES$1 = 30, BL_CODES$1 = 19, HEAP_SIZE$1 = 2 * L_CODES$1 + 1, MAX_BITS$1 = 15, Buf_size = 16, MAX_BL_BITS = 7, END_BLOCK = 256, REP_3_6 = 16, REPZ_3_10 = 17, REPZ_11_138 = 18, extra_lbits = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]), extra_dbits = new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]), extra_blbits = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7]), bl_order = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), DIST_CODE_LEN = 512, static_ltree = Array((L_CODES$1 + 2) * 2);
  zero$1(static_ltree);
  var static_dtree = Array(D_CODES$1 * 2);
  zero$1(static_dtree);
  var _dist_code = Array(DIST_CODE_LEN);
  zero$1(_dist_code);
  var _length_code = Array(MAX_MATCH$1 - MIN_MATCH$1 + 1);
  zero$1(_length_code);
  var base_length = Array(LENGTH_CODES$1);
  zero$1(base_length);
  var base_dist = Array(D_CODES$1);
  zero$1(base_dist);
  function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {
    this.static_tree = static_tree, this.extra_bits = extra_bits, this.extra_base = extra_base, this.elems = elems, this.max_length = max_length, this.has_stree = static_tree && static_tree.length;
  }
  var static_l_desc, static_d_desc, static_bl_desc;
  function TreeDesc(dyn_tree, stat_desc) {
    this.dyn_tree = dyn_tree, this.max_code = 0, this.stat_desc = stat_desc;
  }
  var d_code = (dist) => dist < 256 ? _dist_code[dist] : _dist_code[256 + (dist >>> 7)], put_short = (s, w) => {
    s.pending_buf[s.pending++] = w & 255, s.pending_buf[s.pending++] = w >>> 8 & 255;
  }, send_bits = (s, value, length) => {
    if (s.bi_valid > Buf_size - length)
      s.bi_buf |= value << s.bi_valid & 65535, put_short(s, s.bi_buf), s.bi_buf = value >> Buf_size - s.bi_valid, s.bi_valid += length - Buf_size;
    else
      s.bi_buf |= value << s.bi_valid & 65535, s.bi_valid += length;
  }, send_code = (s, c, tree) => {
    send_bits(s, tree[c * 2], tree[c * 2 + 1]);
  }, bi_reverse = (code, len) => {
    let res = 0;
    do
      res |= code & 1, code >>>= 1, res <<= 1;
    while (--len > 0);
    return res >>> 1;
  }, bi_flush = (s) => {
    if (s.bi_valid === 16)
      put_short(s, s.bi_buf), s.bi_buf = 0, s.bi_valid = 0;
    else if (s.bi_valid >= 8)
      s.pending_buf[s.pending++] = s.bi_buf & 255, s.bi_buf >>= 8, s.bi_valid -= 8;
  }, gen_bitlen = (s, desc) => {
    let { dyn_tree: tree, max_code } = desc, stree = desc.stat_desc.static_tree, has_stree = desc.stat_desc.has_stree, extra = desc.stat_desc.extra_bits, base = desc.stat_desc.extra_base, max_length = desc.stat_desc.max_length, h, n, m, bits, xbits, f, overflow = 0;
    for (bits = 0;bits <= MAX_BITS$1; bits++)
      s.bl_count[bits] = 0;
    tree[s.heap[s.heap_max] * 2 + 1] = 0;
    for (h = s.heap_max + 1;h < HEAP_SIZE$1; h++) {
      if (n = s.heap[h], bits = tree[tree[n * 2 + 1] * 2 + 1] + 1, bits > max_length)
        bits = max_length, overflow++;
      if (tree[n * 2 + 1] = bits, n > max_code)
        continue;
      if (s.bl_count[bits]++, xbits = 0, n >= base)
        xbits = extra[n - base];
      if (f = tree[n * 2], s.opt_len += f * (bits + xbits), has_stree)
        s.static_len += f * (stree[n * 2 + 1] + xbits);
    }
    if (overflow === 0)
      return;
    do {
      bits = max_length - 1;
      while (s.bl_count[bits] === 0)
        bits--;
      s.bl_count[bits]--, s.bl_count[bits + 1] += 2, s.bl_count[max_length]--, overflow -= 2;
    } while (overflow > 0);
    for (bits = max_length;bits !== 0; bits--) {
      n = s.bl_count[bits];
      while (n !== 0) {
        if (m = s.heap[--h], m > max_code)
          continue;
        if (tree[m * 2 + 1] !== bits)
          s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2], tree[m * 2 + 1] = bits;
        n--;
      }
    }
  }, gen_codes = (tree, max_code, bl_count) => {
    let next_code = Array(MAX_BITS$1 + 1), code = 0, bits, n;
    for (bits = 1;bits <= MAX_BITS$1; bits++)
      code = code + bl_count[bits - 1] << 1, next_code[bits] = code;
    for (n = 0;n <= max_code; n++) {
      let len = tree[n * 2 + 1];
      if (len === 0)
        continue;
      tree[n * 2] = bi_reverse(next_code[len]++, len);
    }
  }, tr_static_init = () => {
    let n, bits, length, code, dist, bl_count = Array(MAX_BITS$1 + 1);
    length = 0;
    for (code = 0;code < LENGTH_CODES$1 - 1; code++) {
      base_length[code] = length;
      for (n = 0;n < 1 << extra_lbits[code]; n++)
        _length_code[length++] = code;
    }
    _length_code[length - 1] = code, dist = 0;
    for (code = 0;code < 16; code++) {
      base_dist[code] = dist;
      for (n = 0;n < 1 << extra_dbits[code]; n++)
        _dist_code[dist++] = code;
    }
    dist >>= 7;
    for (;code < D_CODES$1; code++) {
      base_dist[code] = dist << 7;
      for (n = 0;n < 1 << extra_dbits[code] - 7; n++)
        _dist_code[256 + dist++] = code;
    }
    for (bits = 0;bits <= MAX_BITS$1; bits++)
      bl_count[bits] = 0;
    n = 0;
    while (n <= 143)
      static_ltree[n * 2 + 1] = 8, n++, bl_count[8]++;
    while (n <= 255)
      static_ltree[n * 2 + 1] = 9, n++, bl_count[9]++;
    while (n <= 279)
      static_ltree[n * 2 + 1] = 7, n++, bl_count[7]++;
    while (n <= 287)
      static_ltree[n * 2 + 1] = 8, n++, bl_count[8]++;
    gen_codes(static_ltree, L_CODES$1 + 1, bl_count);
    for (n = 0;n < D_CODES$1; n++)
      static_dtree[n * 2 + 1] = 5, static_dtree[n * 2] = bi_reverse(n, 5);
    static_l_desc = new StaticTreeDesc(static_ltree, extra_lbits, LITERALS$1 + 1, L_CODES$1, MAX_BITS$1), static_d_desc = new StaticTreeDesc(static_dtree, extra_dbits, 0, D_CODES$1, MAX_BITS$1), static_bl_desc = new StaticTreeDesc(Array(0), extra_blbits, 0, BL_CODES$1, MAX_BL_BITS);
  }, init_block = (s) => {
    let n;
    for (n = 0;n < L_CODES$1; n++)
      s.dyn_ltree[n * 2] = 0;
    for (n = 0;n < D_CODES$1; n++)
      s.dyn_dtree[n * 2] = 0;
    for (n = 0;n < BL_CODES$1; n++)
      s.bl_tree[n * 2] = 0;
    s.dyn_ltree[END_BLOCK * 2] = 1, s.opt_len = s.static_len = 0, s.sym_next = s.matches = 0;
  }, bi_windup = (s) => {
    if (s.bi_valid > 8)
      put_short(s, s.bi_buf);
    else if (s.bi_valid > 0)
      s.pending_buf[s.pending++] = s.bi_buf;
    s.bi_buf = 0, s.bi_valid = 0;
  }, smaller = (tree, n, m, depth) => {
    let _n2 = n * 2, _m2 = m * 2;
    return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
  }, pqdownheap = (s, tree, k) => {
    let v = s.heap[k], j = k << 1;
    while (j <= s.heap_len) {
      if (j < s.heap_len && smaller(tree, s.heap[j + 1], s.heap[j], s.depth))
        j++;
      if (smaller(tree, v, s.heap[j], s.depth))
        break;
      s.heap[k] = s.heap[j], k = j, j <<= 1;
    }
    s.heap[k] = v;
  }, compress_block = (s, ltree, dtree) => {
    let dist, lc, sx = 0, code, extra;
    if (s.sym_next !== 0)
      do
        if (dist = s.pending_buf[s.sym_buf + sx++] & 255, dist += (s.pending_buf[s.sym_buf + sx++] & 255) << 8, lc = s.pending_buf[s.sym_buf + sx++], dist === 0)
          send_code(s, lc, ltree);
        else {
          if (code = _length_code[lc], send_code(s, code + LITERALS$1 + 1, ltree), extra = extra_lbits[code], extra !== 0)
            lc -= base_length[code], send_bits(s, lc, extra);
          if (dist--, code = d_code(dist), send_code(s, code, dtree), extra = extra_dbits[code], extra !== 0)
            dist -= base_dist[code], send_bits(s, dist, extra);
        }
      while (sx < s.sym_next);
    send_code(s, END_BLOCK, ltree);
  }, build_tree = (s, desc) => {
    let tree = desc.dyn_tree, stree = desc.stat_desc.static_tree, has_stree = desc.stat_desc.has_stree, elems = desc.stat_desc.elems, n, m, max_code = -1, node;
    s.heap_len = 0, s.heap_max = HEAP_SIZE$1;
    for (n = 0;n < elems; n++)
      if (tree[n * 2] !== 0)
        s.heap[++s.heap_len] = max_code = n, s.depth[n] = 0;
      else
        tree[n * 2 + 1] = 0;
    while (s.heap_len < 2)
      if (node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0, tree[node * 2] = 1, s.depth[node] = 0, s.opt_len--, has_stree)
        s.static_len -= stree[node * 2 + 1];
    desc.max_code = max_code;
    for (n = s.heap_len >> 1;n >= 1; n--)
      pqdownheap(s, tree, n);
    node = elems;
    do
      n = s.heap[1], s.heap[1] = s.heap[s.heap_len--], pqdownheap(s, tree, 1), m = s.heap[1], s.heap[--s.heap_max] = n, s.heap[--s.heap_max] = m, tree[node * 2] = tree[n * 2] + tree[m * 2], s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1, tree[n * 2 + 1] = tree[m * 2 + 1] = node, s.heap[1] = node++, pqdownheap(s, tree, 1);
    while (s.heap_len >= 2);
    s.heap[--s.heap_max] = s.heap[1], gen_bitlen(s, desc), gen_codes(tree, max_code, s.bl_count);
  }, scan_tree = (s, tree, max_code) => {
    let n, prevlen = -1, curlen, nextlen = tree[1], count = 0, max_count = 7, min_count = 4;
    if (nextlen === 0)
      max_count = 138, min_count = 3;
    tree[(max_code + 1) * 2 + 1] = 65535;
    for (n = 0;n <= max_code; n++) {
      if (curlen = nextlen, nextlen = tree[(n + 1) * 2 + 1], ++count < max_count && curlen === nextlen)
        continue;
      else if (count < min_count)
        s.bl_tree[curlen * 2] += count;
      else if (curlen !== 0) {
        if (curlen !== prevlen)
          s.bl_tree[curlen * 2]++;
        s.bl_tree[REP_3_6 * 2]++;
      } else if (count <= 10)
        s.bl_tree[REPZ_3_10 * 2]++;
      else
        s.bl_tree[REPZ_11_138 * 2]++;
      if (count = 0, prevlen = curlen, nextlen === 0)
        max_count = 138, min_count = 3;
      else if (curlen === nextlen)
        max_count = 6, min_count = 3;
      else
        max_count = 7, min_count = 4;
    }
  }, send_tree = (s, tree, max_code) => {
    let n, prevlen = -1, curlen, nextlen = tree[1], count = 0, max_count = 7, min_count = 4;
    if (nextlen === 0)
      max_count = 138, min_count = 3;
    for (n = 0;n <= max_code; n++) {
      if (curlen = nextlen, nextlen = tree[(n + 1) * 2 + 1], ++count < max_count && curlen === nextlen)
        continue;
      else if (count < min_count)
        do
          send_code(s, curlen, s.bl_tree);
        while (--count !== 0);
      else if (curlen !== 0) {
        if (curlen !== prevlen)
          send_code(s, curlen, s.bl_tree), count--;
        send_code(s, REP_3_6, s.bl_tree), send_bits(s, count - 3, 2);
      } else if (count <= 10)
        send_code(s, REPZ_3_10, s.bl_tree), send_bits(s, count - 3, 3);
      else
        send_code(s, REPZ_11_138, s.bl_tree), send_bits(s, count - 11, 7);
      if (count = 0, prevlen = curlen, nextlen === 0)
        max_count = 138, min_count = 3;
      else if (curlen === nextlen)
        max_count = 6, min_count = 3;
      else
        max_count = 7, min_count = 4;
    }
  }, build_bl_tree = (s) => {
    let max_blindex;
    scan_tree(s, s.dyn_ltree, s.l_desc.max_code), scan_tree(s, s.dyn_dtree, s.d_desc.max_code), build_tree(s, s.bl_desc);
    for (max_blindex = BL_CODES$1 - 1;max_blindex >= 3; max_blindex--)
      if (s.bl_tree[bl_order[max_blindex] * 2 + 1] !== 0)
        break;
    return s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4, max_blindex;
  }, send_all_trees = (s, lcodes, dcodes, blcodes) => {
    let rank;
    send_bits(s, lcodes - 257, 5), send_bits(s, dcodes - 1, 5), send_bits(s, blcodes - 4, 4);
    for (rank = 0;rank < blcodes; rank++)
      send_bits(s, s.bl_tree[bl_order[rank] * 2 + 1], 3);
    send_tree(s, s.dyn_ltree, lcodes - 1), send_tree(s, s.dyn_dtree, dcodes - 1);
  }, detect_data_type = (s) => {
    let block_mask = 4093624447, n;
    for (n = 0;n <= 31; n++, block_mask >>>= 1)
      if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0)
        return 0;
    if (s.dyn_ltree[18] !== 0 || s.dyn_ltree[20] !== 0 || s.dyn_ltree[26] !== 0)
      return 1;
    for (n = 32;n < LITERALS$1; n++)
      if (s.dyn_ltree[n * 2] !== 0)
        return 1;
    return 0;
  }, static_init_done = !1, _tr_init$1 = (s) => {
    if (!static_init_done)
      tr_static_init(), static_init_done = !0;
    s.l_desc = new TreeDesc(s.dyn_ltree, static_l_desc), s.d_desc = new TreeDesc(s.dyn_dtree, static_d_desc), s.bl_desc = new TreeDesc(s.bl_tree, static_bl_desc), s.bi_buf = 0, s.bi_valid = 0, init_block(s);
  }, _tr_stored_block$1 = (s, buf, stored_len, last) => {
    if (send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3), bi_windup(s), put_short(s, stored_len), put_short(s, ~stored_len), stored_len)
      s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
    s.pending += stored_len;
  }, _tr_align$1 = (s) => {
    send_bits(s, STATIC_TREES << 1, 3), send_code(s, END_BLOCK, static_ltree), bi_flush(s);
  }, _tr_flush_block$1 = (s, buf, stored_len, last) => {
    let opt_lenb, static_lenb, max_blindex = 0;
    if (s.level > 0) {
      if (s.strm.data_type === 2)
        s.strm.data_type = detect_data_type(s);
      if (build_tree(s, s.l_desc), build_tree(s, s.d_desc), max_blindex = build_bl_tree(s), opt_lenb = s.opt_len + 3 + 7 >>> 3, static_lenb = s.static_len + 3 + 7 >>> 3, static_lenb <= opt_lenb)
        opt_lenb = static_lenb;
    } else
      opt_lenb = static_lenb = stored_len + 5;
    if (stored_len + 4 <= opt_lenb && buf !== -1)
      _tr_stored_block$1(s, buf, stored_len, last);
    else if (s.strategy === 4 || static_lenb === opt_lenb)
      send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3), compress_block(s, static_ltree, static_dtree);
    else
      send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3), send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1), compress_block(s, s.dyn_ltree, s.dyn_dtree);
    if (init_block(s), last)
      bi_windup(s);
  }, _tr_tally$1 = (s, dist, lc) => {
    if (s.pending_buf[s.sym_buf + s.sym_next++] = dist, s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8, s.pending_buf[s.sym_buf + s.sym_next++] = lc, dist === 0)
      s.dyn_ltree[lc * 2]++;
    else
      s.matches++, dist--, s.dyn_ltree[(_length_code[lc] + LITERALS$1 + 1) * 2]++, s.dyn_dtree[d_code(dist) * 2]++;
    return s.sym_next === s.sym_end;
  }, _tr_init_1 = _tr_init$1, _tr_stored_block_1 = _tr_stored_block$1, _tr_flush_block_1 = _tr_flush_block$1, _tr_tally_1 = _tr_tally$1, _tr_align_1 = _tr_align$1, trees = {
    _tr_init: _tr_init_1,
    _tr_stored_block: _tr_stored_block_1,
    _tr_flush_block: _tr_flush_block_1,
    _tr_tally: _tr_tally_1,
    _tr_align: _tr_align_1
  }, adler32 = (adler, buf, len, pos) => {
    let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while (len !== 0) {
      n = len > 2000 ? 2000 : len, len -= n;
      do
        s1 = s1 + buf[pos++] | 0, s2 = s2 + s1 | 0;
      while (--n);
      s1 %= 65521, s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
  }, adler32_1 = adler32, makeTable = () => {
    let c, table = [];
    for (var n = 0;n < 256; n++) {
      c = n;
      for (var k = 0;k < 8; k++)
        c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      table[n] = c;
    }
    return table;
  }, crcTable = new Uint32Array(makeTable()), crc32 = (crc, buf, len, pos) => {
    let t = crcTable, end = pos + len;
    crc ^= -1;
    for (let i = pos;i < end; i++)
      crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
    return crc ^ -1;
  }, crc32_1 = crc32, messages = {
    2: "need dictionary",
    1: "stream end",
    0: "",
    "-1": "file error",
    "-2": "stream error",
    "-3": "data error",
    "-4": "insufficient memory",
    "-5": "buffer error",
    "-6": "incompatible version"
  }, constants$2 = {
    Z_NO_FLUSH: 0,
    Z_PARTIAL_FLUSH: 1,
    Z_SYNC_FLUSH: 2,
    Z_FULL_FLUSH: 3,
    Z_FINISH: 4,
    Z_BLOCK: 5,
    Z_TREES: 6,
    Z_OK: 0,
    Z_STREAM_END: 1,
    Z_NEED_DICT: 2,
    Z_ERRNO: -1,
    Z_STREAM_ERROR: -2,
    Z_DATA_ERROR: -3,
    Z_MEM_ERROR: -4,
    Z_BUF_ERROR: -5,
    Z_NO_COMPRESSION: 0,
    Z_BEST_SPEED: 1,
    Z_BEST_COMPRESSION: 9,
    Z_DEFAULT_COMPRESSION: -1,
    Z_FILTERED: 1,
    Z_HUFFMAN_ONLY: 2,
    Z_RLE: 3,
    Z_FIXED: 4,
    Z_DEFAULT_STRATEGY: 0,
    Z_BINARY: 0,
    Z_TEXT: 1,
    Z_UNKNOWN: 2,
    Z_DEFLATED: 8
  }, { _tr_init, _tr_stored_block, _tr_flush_block, _tr_tally, _tr_align } = trees, {
    Z_NO_FLUSH: Z_NO_FLUSH$2,
    Z_PARTIAL_FLUSH,
    Z_FULL_FLUSH: Z_FULL_FLUSH$1,
    Z_FINISH: Z_FINISH$3,
    Z_BLOCK: Z_BLOCK$1,
    Z_OK: Z_OK$3,
    Z_STREAM_END: Z_STREAM_END$3,
    Z_STREAM_ERROR: Z_STREAM_ERROR$2,
    Z_DATA_ERROR: Z_DATA_ERROR$2,
    Z_BUF_ERROR: Z_BUF_ERROR$2,
    Z_DEFAULT_COMPRESSION: Z_DEFAULT_COMPRESSION$1,
    Z_FILTERED,
    Z_HUFFMAN_ONLY,
    Z_RLE,
    Z_FIXED,
    Z_DEFAULT_STRATEGY: Z_DEFAULT_STRATEGY$1,
    Z_UNKNOWN,
    Z_DEFLATED: Z_DEFLATED$2
  } = constants$2, MAX_MEM_LEVEL = 9, MAX_WBITS$1 = 15, DEF_MEM_LEVEL = 8, LENGTH_CODES = 29, LITERALS = 256, L_CODES = LITERALS + 1 + LENGTH_CODES, D_CODES = 30, BL_CODES = 19, HEAP_SIZE = 2 * L_CODES + 1, MAX_BITS = 15, MIN_MATCH = 3, MAX_MATCH = 258, MIN_LOOKAHEAD = MAX_MATCH + MIN_MATCH + 1, PRESET_DICT = 32, INIT_STATE = 42, GZIP_STATE = 57, EXTRA_STATE = 69, NAME_STATE = 73, COMMENT_STATE = 91, HCRC_STATE = 103, BUSY_STATE = 113, FINISH_STATE = 666, BS_NEED_MORE = 1, BS_BLOCK_DONE = 2, BS_FINISH_STARTED = 3, BS_FINISH_DONE = 4, OS_CODE = 3, err = (strm, errorCode) => (strm.msg = messages[errorCode], errorCode), rank = (f) => f * 2 - (f > 4 ? 9 : 0), zero = (buf) => {
    let len = buf.length;
    while (--len >= 0)
      buf[len] = 0;
  }, slide_hash = (s) => {
    let n, m, p, wsize = s.w_size;
    n = s.hash_size, p = n;
    do
      m = s.head[--p], s.head[p] = m >= wsize ? m - wsize : 0;
    while (--n);
    n = wsize, p = n;
    do
      m = s.prev[--p], s.prev[p] = m >= wsize ? m - wsize : 0;
    while (--n);
  }, HASH = (s, prev, data) => (prev << s.hash_shift ^ data) & s.hash_mask, INSERT_STRING = (s, str) => {
    let h;
    if (s.legacy_hash)
      h = s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
    else {
      let w = s.window, value = w[str] | w[str + 1] << 8 | w[str + 2] << 16 | w[str + 3] << 24;
      h = s.ins_h = Math.imul(value, 66521) + 66521 >>> 16 & s.hash_mask;
    }
    let hash_head = s.prev[str & s.w_mask] = s.head[h];
    return s.head[h] = str, hash_head;
  }, flush_pending = (strm) => {
    let s = strm.state, len = s.pending;
    if (len > strm.avail_out)
      len = strm.avail_out;
    if (len === 0)
      return;
    if (strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out), strm.next_out += len, s.pending_out += len, strm.total_out += len, strm.avail_out -= len, s.pending -= len, s.pending === 0)
      s.pending_out = 0;
  }, flush_block_only = (s, last) => {
    _tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last), s.block_start = s.strstart, flush_pending(s.strm);
  }, put_byte = (s, b) => {
    s.pending_buf[s.pending++] = b;
  }, putShortMSB = (s, b) => {
    s.pending_buf[s.pending++] = b >>> 8 & 255, s.pending_buf[s.pending++] = b & 255;
  }, read_buf = (strm, buf, start, size) => {
    let len = strm.avail_in;
    if (len > size)
      len = size;
    if (len === 0)
      return 0;
    if (strm.avail_in -= len, buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start), strm.state.wrap === 1)
      strm.adler = adler32_1(strm.adler, buf, len, start);
    else if (strm.state.wrap === 2)
      strm.adler = crc32_1(strm.adler, buf, len, start);
    return strm.next_in += len, strm.total_in += len, len;
  }, longest_match = (s, cur_match) => {
    let { max_chain_length: chain_length, strstart: scan } = s, match, len, { prev_length: best_len, nice_match } = s, limit = s.strstart > s.w_size - MIN_LOOKAHEAD ? s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0, { window: _win, w_mask: wmask, prev } = s, strend = s.strstart + MAX_MATCH, scan_end1 = _win[scan + best_len - 1], scan_end = _win[scan + best_len];
    if (s.prev_length >= s.good_match)
      chain_length >>= 2;
    if (nice_match > s.lookahead)
      nice_match = s.lookahead;
    do {
      if (match = cur_match, _win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1])
        continue;
      scan += 2, match++;
      do
        ;
      while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
      if (len = MAX_MATCH - (strend - scan), scan = strend - MAX_MATCH, len > best_len) {
        if (s.match_start = cur_match, best_len = len, len >= nice_match)
          break;
        scan_end1 = _win[scan + best_len - 1], scan_end = _win[scan + best_len];
      }
    } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
    if (best_len <= s.lookahead)
      return best_len;
    return s.lookahead;
  }, fill_window = (s) => {
    let _w_size = s.w_size, n, more, str;
    do {
      if (more = s.window_size - s.lookahead - s.strstart, s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {
        if (s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0), s.match_start -= _w_size, s.strstart -= _w_size, s.block_start -= _w_size, s.insert > s.strstart)
          s.insert = s.strstart;
        slide_hash(s), more += _w_size;
      }
      if (s.strm.avail_in === 0)
        break;
      if (n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more), s.lookahead += n, !s.legacy_hash) {
        if (s.lookahead + s.insert > MIN_MATCH) {
          str = s.strstart - s.insert;
          while (s.insert)
            if (INSERT_STRING(s, str), str++, s.insert--, s.lookahead + s.insert <= MIN_MATCH)
              break;
        }
      } else if (s.lookahead + s.insert >= MIN_MATCH) {
        str = s.strstart - s.insert, s.ins_h = s.window[str], s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
        while (s.insert)
          if (INSERT_STRING(s, str), str++, s.insert--, s.lookahead + s.insert < MIN_MATCH)
            break;
      }
    } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);
  }, deflate_stored = (s, flush) => {
    let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5, len, left, have, last = 0, used = s.strm.avail_in;
    do {
      if (len = 65535, have = s.bi_valid + 42 >> 3, s.strm.avail_out < have)
        break;
      if (have = s.strm.avail_out - have, left = s.strstart - s.block_start, len > left + s.strm.avail_in)
        len = left + s.strm.avail_in;
      if (len > have)
        len = have;
      if (len < min_block && (len === 0 && flush !== Z_FINISH$3 || flush === Z_NO_FLUSH$2 || len !== left + s.strm.avail_in))
        break;
      if (last = flush === Z_FINISH$3 && len === left + s.strm.avail_in ? 1 : 0, _tr_stored_block(s, 0, 0, last), s.pending_buf[s.pending - 4] = len, s.pending_buf[s.pending - 3] = len >> 8, s.pending_buf[s.pending - 2] = ~len, s.pending_buf[s.pending - 1] = ~len >> 8, flush_pending(s.strm), left) {
        if (left > len)
          left = len;
        s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out), s.strm.next_out += left, s.strm.avail_out -= left, s.strm.total_out += left, s.block_start += left, len -= left;
      }
      if (len)
        read_buf(s.strm, s.strm.output, s.strm.next_out, len), s.strm.next_out += len, s.strm.avail_out -= len, s.strm.total_out += len;
    } while (last === 0);
    if (used -= s.strm.avail_in, used) {
      if (used >= s.w_size)
        s.matches = 2, s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0), s.strstart = s.w_size, s.insert = s.strstart;
      else {
        if (s.window_size - s.strstart <= used) {
          if (s.strstart -= s.w_size, s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0), s.matches < 2)
            s.matches++;
          if (s.insert > s.strstart)
            s.insert = s.strstart;
        }
        s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart), s.strstart += used, s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
      }
      s.block_start = s.strstart;
    }
    if (s.high_water < s.strstart)
      s.high_water = s.strstart;
    if (last)
      return BS_FINISH_DONE;
    if (flush !== Z_NO_FLUSH$2 && flush !== Z_FINISH$3 && s.strm.avail_in === 0 && s.strstart === s.block_start)
      return BS_BLOCK_DONE;
    if (have = s.window_size - s.strstart, s.strm.avail_in > have && s.block_start >= s.w_size) {
      if (s.block_start -= s.w_size, s.strstart -= s.w_size, s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0), s.matches < 2)
        s.matches++;
      if (have += s.w_size, s.insert > s.strstart)
        s.insert = s.strstart;
    }
    if (have > s.strm.avail_in)
      have = s.strm.avail_in;
    if (have)
      read_buf(s.strm, s.window, s.strstart, have), s.strstart += have, s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
    if (s.high_water < s.strstart)
      s.high_water = s.strstart;
    if (have = s.bi_valid + 42 >> 3, have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have, min_block = have > s.w_size ? s.w_size : have, left = s.strstart - s.block_start, left >= min_block || (left || flush === Z_FINISH$3) && flush !== Z_NO_FLUSH$2 && s.strm.avail_in === 0 && left <= have)
      len = left > have ? have : left, last = flush === Z_FINISH$3 && s.strm.avail_in === 0 && len === left ? 1 : 0, _tr_stored_block(s, s.block_start, len, last), s.block_start += len, flush_pending(s.strm);
    return last ? BS_FINISH_STARTED : BS_NEED_MORE;
  }, deflate_fast = (s, flush) => {
    let hash_head, bflush;
    for (;; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        if (fill_window(s), s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2)
          return BS_NEED_MORE;
        if (s.lookahead === 0)
          break;
      }
      if (hash_head = 0, s.lookahead >= MIN_MATCH)
        hash_head = INSERT_STRING(s, s.strstart);
      if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD)
        s.match_length = longest_match(s, hash_head);
      if (s.match_length >= MIN_MATCH) {
        if (bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH), s.lookahead -= s.match_length, s.match_length <= s.max_lazy_match && s.lookahead >= MIN_MATCH) {
          s.match_length--;
          do
            s.strstart++, hash_head = INSERT_STRING(s, s.strstart);
          while (--s.match_length !== 0);
          s.strstart++;
        } else if (s.strstart += s.match_length, s.match_length = 0, s.legacy_hash)
          s.ins_h = s.window[s.strstart], s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);
      } else
        bflush = _tr_tally(s, 0, s.window[s.strstart]), s.lookahead--, s.strstart++;
      if (bflush) {
        if (flush_block_only(s, !1), s.strm.avail_out === 0)
          return BS_NEED_MORE;
      }
    }
    if (s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1, flush === Z_FINISH$3) {
      if (flush_block_only(s, !0), s.strm.avail_out === 0)
        return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      if (flush_block_only(s, !1), s.strm.avail_out === 0)
        return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  }, deflate_slow = (s, flush) => {
    let hash_head, bflush, max_insert;
    for (;; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        if (fill_window(s), s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2)
          return BS_NEED_MORE;
        if (s.lookahead === 0)
          break;
      }
      if (hash_head = 0, s.lookahead >= MIN_MATCH)
        hash_head = INSERT_STRING(s, s.strstart);
      if (s.prev_length = s.match_length, s.prev_match = s.match_start, s.match_length = MIN_MATCH - 1, hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        if (s.match_length = longest_match(s, hash_head), s.match_length <= 5 && (s.strategy === Z_FILTERED || s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096))
          s.match_length = MIN_MATCH - 1;
      }
      if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
        max_insert = s.strstart + s.lookahead - MIN_MATCH, bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH), s.lookahead -= s.prev_length - 1, s.prev_length -= 2;
        do
          if (++s.strstart <= max_insert)
            hash_head = INSERT_STRING(s, s.strstart);
        while (--s.prev_length !== 0);
        if (s.match_available = 0, s.match_length = MIN_MATCH - 1, s.strstart++, bflush) {
          if (flush_block_only(s, !1), s.strm.avail_out === 0)
            return BS_NEED_MORE;
        }
      } else if (s.match_available) {
        if (bflush = _tr_tally(s, 0, s.window[s.strstart - 1]), bflush)
          flush_block_only(s, !1);
        if (s.strstart++, s.lookahead--, s.strm.avail_out === 0)
          return BS_NEED_MORE;
      } else
        s.match_available = 1, s.strstart++, s.lookahead--;
    }
    if (s.match_available)
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]), s.match_available = 0;
    if (s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1, flush === Z_FINISH$3) {
      if (flush_block_only(s, !0), s.strm.avail_out === 0)
        return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      if (flush_block_only(s, !1), s.strm.avail_out === 0)
        return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  }, deflate_rle = (s, flush) => {
    let bflush, prev, scan, strend, _win = s.window;
    for (;; ) {
      if (s.lookahead <= MAX_MATCH) {
        if (fill_window(s), s.lookahead <= MAX_MATCH && flush === Z_NO_FLUSH$2)
          return BS_NEED_MORE;
        if (s.lookahead === 0)
          break;
      }
      if (s.match_length = 0, s.lookahead >= MIN_MATCH && s.strstart > 0) {
        if (scan = s.strstart - 1, prev = _win[scan], prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
          strend = s.strstart + MAX_MATCH;
          do
            ;
          while (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && scan < strend);
          if (s.match_length = MAX_MATCH - (strend - scan), s.match_length > s.lookahead)
            s.match_length = s.lookahead;
        }
      }
      if (s.match_length >= MIN_MATCH)
        bflush = _tr_tally(s, 1, s.match_length - MIN_MATCH), s.lookahead -= s.match_length, s.strstart += s.match_length, s.match_length = 0;
      else
        bflush = _tr_tally(s, 0, s.window[s.strstart]), s.lookahead--, s.strstart++;
      if (bflush) {
        if (flush_block_only(s, !1), s.strm.avail_out === 0)
          return BS_NEED_MORE;
      }
    }
    if (s.insert = 0, flush === Z_FINISH$3) {
      if (flush_block_only(s, !0), s.strm.avail_out === 0)
        return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      if (flush_block_only(s, !1), s.strm.avail_out === 0)
        return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  }, deflate_huff = (s, flush) => {
    let bflush;
    for (;; ) {
      if (s.lookahead === 0) {
        if (fill_window(s), s.lookahead === 0) {
          if (flush === Z_NO_FLUSH$2)
            return BS_NEED_MORE;
          break;
        }
      }
      if (s.match_length = 0, bflush = _tr_tally(s, 0, s.window[s.strstart]), s.lookahead--, s.strstart++, bflush) {
        if (flush_block_only(s, !1), s.strm.avail_out === 0)
          return BS_NEED_MORE;
      }
    }
    if (s.insert = 0, flush === Z_FINISH$3) {
      if (flush_block_only(s, !0), s.strm.avail_out === 0)
        return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      if (flush_block_only(s, !1), s.strm.avail_out === 0)
        return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  };
  function Config(good_length, max_lazy, nice_length, max_chain, func) {
    this.good_length = good_length, this.max_lazy = max_lazy, this.nice_length = nice_length, this.max_chain = max_chain, this.func = func;
  }
  var configuration_table = [
    new Config(0, 0, 0, 0, deflate_stored),
    new Config(4, 4, 8, 4, deflate_fast),
    new Config(4, 5, 16, 8, deflate_fast),
    new Config(4, 6, 32, 32, deflate_fast),
    new Config(4, 4, 16, 16, deflate_slow),
    new Config(8, 16, 32, 32, deflate_slow),
    new Config(8, 16, 128, 128, deflate_slow),
    new Config(8, 32, 128, 256, deflate_slow),
    new Config(32, 128, 258, 1024, deflate_slow),
    new Config(32, 258, 258, 4096, deflate_slow)
  ], lm_init = (s) => {
    s.window_size = 2 * s.w_size, zero(s.head), s.max_lazy_match = configuration_table[s.level].max_lazy, s.good_match = configuration_table[s.level].good_length, s.nice_match = configuration_table[s.level].nice_length, s.max_chain_length = configuration_table[s.level].max_chain, s.strstart = 0, s.block_start = 0, s.lookahead = 0, s.insert = 0, s.match_length = s.prev_length = MIN_MATCH - 1, s.match_available = 0, s.ins_h = 0;
  };
  function DeflateState() {
    this.strm = null, this.status = 0, this.pending_buf = null, this.pending_buf_size = 0, this.pending_out = 0, this.pending = 0, this.wrap = 0, this.gzhead = null, this.gzindex = 0, this.method = Z_DEFLATED$2, this.last_flush = -1, this.w_size = 0, this.w_bits = 0, this.w_mask = 0, this.window = null, this.window_size = 0, this.prev = null, this.head = null, this.ins_h = 0, this.legacy_hash = 0, this.hash_size = 0, this.hash_bits = 0, this.hash_mask = 0, this.hash_shift = 0, this.block_start = 0, this.match_length = 0, this.prev_match = 0, this.match_available = 0, this.strstart = 0, this.match_start = 0, this.lookahead = 0, this.prev_length = 0, this.max_chain_length = 0, this.max_lazy_match = 0, this.level = 0, this.strategy = 0, this.good_match = 0, this.nice_match = 0, this.dyn_ltree = new Uint16Array(HEAP_SIZE * 2), this.dyn_dtree = new Uint16Array((2 * D_CODES + 1) * 2), this.bl_tree = new Uint16Array((2 * BL_CODES + 1) * 2), zero(this.dyn_ltree), zero(this.dyn_dtree), zero(this.bl_tree), this.l_desc = null, this.d_desc = null, this.bl_desc = null, this.bl_count = new Uint16Array(MAX_BITS + 1), this.heap = new Uint16Array(2 * L_CODES + 1), zero(this.heap), this.heap_len = 0, this.heap_max = 0, this.depth = new Uint16Array(2 * L_CODES + 1), zero(this.depth), this.sym_buf = 0, this.lit_bufsize = 0, this.sym_next = 0, this.sym_end = 0, this.opt_len = 0, this.static_len = 0, this.matches = 0, this.insert = 0, this.bi_buf = 0, this.bi_valid = 0;
  }
  var deflateStateCheck = (strm) => {
    if (!strm)
      return 1;
    let s = strm.state;
    if (!s || s.strm !== strm || s.status !== INIT_STATE && s.status !== GZIP_STATE && s.status !== EXTRA_STATE && s.status !== NAME_STATE && s.status !== COMMENT_STATE && s.status !== HCRC_STATE && s.status !== BUSY_STATE && s.status !== FINISH_STATE)
      return 1;
    return 0;
  }, deflateResetKeep = (strm) => {
    if (deflateStateCheck(strm))
      return err(strm, Z_STREAM_ERROR$2);
    strm.total_in = strm.total_out = 0, strm.data_type = Z_UNKNOWN;
    let s = strm.state;
    if (s.pending = 0, s.pending_out = 0, s.wrap < 0)
      s.wrap = -s.wrap;
    return s.status = s.wrap === 2 ? GZIP_STATE : s.wrap ? INIT_STATE : BUSY_STATE, strm.adler = s.wrap === 2 ? 0 : 1, s.last_flush = -2, _tr_init(s), Z_OK$3;
  }, deflateReset = (strm) => {
    let ret = deflateResetKeep(strm);
    if (ret === Z_OK$3)
      lm_init(strm.state);
    return ret;
  }, deflateSetHeader = (strm, head) => {
    if (deflateStateCheck(strm) || strm.state.wrap !== 2)
      return Z_STREAM_ERROR$2;
    return strm.state.gzhead = head, Z_OK$3;
  }, deflateInit2 = (strm, level, method, windowBits, memLevel, strategy, legacyHash) => {
    if (!strm)
      return Z_STREAM_ERROR$2;
    let wrap = 1;
    if (level === Z_DEFAULT_COMPRESSION$1)
      level = 6;
    if (windowBits < 0)
      wrap = 0, windowBits = -windowBits;
    else if (windowBits > 15)
      wrap = 2, windowBits -= 16;
    if (memLevel < 1 || memLevel > MAX_MEM_LEVEL || method !== Z_DEFLATED$2 || windowBits < 8 || windowBits > 15 || level < 0 || level > 9 || strategy < 0 || strategy > Z_FIXED || windowBits === 8 && wrap !== 1)
      return err(strm, Z_STREAM_ERROR$2);
    if (windowBits === 8)
      windowBits = 9;
    let s = new DeflateState;
    if (strm.state = s, s.strm = strm, s.status = INIT_STATE, s.wrap = wrap, s.gzhead = null, s.w_bits = windowBits, s.w_size = 1 << s.w_bits, s.w_mask = s.w_size - 1, s.legacy_hash = legacyHash ? 1 : 0, s.hash_bits = memLevel + 7, !s.legacy_hash && s.hash_bits < 15)
      s.hash_bits = 15;
    return s.hash_size = 1 << s.hash_bits, s.hash_mask = s.hash_size - 1, s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH), s.window = new Uint8Array(s.w_size * 2), s.head = new Uint16Array(s.hash_size), s.prev = new Uint16Array(s.w_size), s.lit_bufsize = 1 << memLevel + 6, s.pending_buf_size = s.lit_bufsize * 4, s.pending_buf = new Uint8Array(s.pending_buf_size), s.sym_buf = s.lit_bufsize, s.sym_end = (s.lit_bufsize - 1) * 3, s.level = level, s.strategy = strategy, s.method = method, deflateReset(strm);
  }, deflateInit = (strm, level) => deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1), deflate$2 = (strm, flush) => {
    if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0)
      return strm ? err(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
    let s = strm.state;
    if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === FINISH_STATE && flush !== Z_FINISH$3)
      return err(strm, strm.avail_out === 0 ? Z_BUF_ERROR$2 : Z_STREAM_ERROR$2);
    let old_flush = s.last_flush;
    if (s.last_flush = flush, s.pending !== 0) {
      if (flush_pending(strm), strm.avail_out === 0)
        return s.last_flush = -1, Z_OK$3;
    } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) && flush !== Z_FINISH$3)
      return err(strm, Z_BUF_ERROR$2);
    if (s.status === FINISH_STATE && strm.avail_in !== 0)
      return err(strm, Z_BUF_ERROR$2);
    if (s.status === INIT_STATE && s.wrap === 0)
      s.status = BUSY_STATE;
    if (s.status === INIT_STATE) {
      let header = Z_DEFLATED$2 + (s.w_bits - 8 << 4) << 8, level_flags = -1;
      if (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2)
        level_flags = 0;
      else if (s.level < 6)
        level_flags = 1;
      else if (s.level === 6)
        level_flags = 2;
      else
        level_flags = 3;
      if (header |= level_flags << 6, s.strstart !== 0)
        header |= PRESET_DICT;
      if (header += 31 - header % 31, putShortMSB(s, header), s.strstart !== 0)
        putShortMSB(s, strm.adler >>> 16), putShortMSB(s, strm.adler & 65535);
      if (strm.adler = 1, s.status = BUSY_STATE, flush_pending(strm), s.pending !== 0)
        return s.last_flush = -1, Z_OK$3;
    }
    if (s.status === GZIP_STATE)
      if (strm.adler = 0, put_byte(s, 31), put_byte(s, 139), put_byte(s, 8), !s.gzhead) {
        if (put_byte(s, 0), put_byte(s, 0), put_byte(s, 0), put_byte(s, 0), put_byte(s, 0), put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0), put_byte(s, OS_CODE), s.status = BUSY_STATE, flush_pending(strm), s.pending !== 0)
          return s.last_flush = -1, Z_OK$3;
      } else {
        if (put_byte(s, (s.gzhead.text ? 1 : 0) + (s.gzhead.hcrc ? 2 : 0) + (!s.gzhead.extra ? 0 : 4) + (!s.gzhead.name ? 0 : 8) + (!s.gzhead.comment ? 0 : 16)), put_byte(s, s.gzhead.time & 255), put_byte(s, s.gzhead.time >> 8 & 255), put_byte(s, s.gzhead.time >> 16 & 255), put_byte(s, s.gzhead.time >> 24 & 255), put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0), put_byte(s, s.gzhead.os & 255), s.gzhead.extra && s.gzhead.extra.length)
          put_byte(s, s.gzhead.extra.length & 255), put_byte(s, s.gzhead.extra.length >> 8 & 255);
        if (s.gzhead.hcrc)
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending, 0);
        s.gzindex = 0, s.status = EXTRA_STATE;
      }
    if (s.status === EXTRA_STATE) {
      if (s.gzhead.extra) {
        let beg = s.pending, left = (s.gzhead.extra.length & 65535) - s.gzindex;
        while (s.pending + left > s.pending_buf_size) {
          let copy = s.pending_buf_size - s.pending;
          if (s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending), s.pending = s.pending_buf_size, s.gzhead.hcrc && s.pending > beg)
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          if (s.gzindex += copy, flush_pending(strm), s.pending !== 0)
            return s.last_flush = -1, Z_OK$3;
          beg = 0, left -= copy;
        }
        let gzhead_extra = new Uint8Array(s.gzhead.extra);
        if (s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending), s.pending += left, s.gzhead.hcrc && s.pending > beg)
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        s.gzindex = 0;
      }
      s.status = NAME_STATE;
    }
    if (s.status === NAME_STATE) {
      if (s.gzhead.name) {
        let beg = s.pending, val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg)
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            if (flush_pending(strm), s.pending !== 0)
              return s.last_flush = -1, Z_OK$3;
            beg = 0;
          }
          if (s.gzindex < s.gzhead.name.length)
            val = s.gzhead.name.charCodeAt(s.gzindex++) & 255;
          else
            val = 0;
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg)
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        s.gzindex = 0;
      }
      s.status = COMMENT_STATE;
    }
    if (s.status === COMMENT_STATE) {
      if (s.gzhead.comment) {
        let beg = s.pending, val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg)
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            if (flush_pending(strm), s.pending !== 0)
              return s.last_flush = -1, Z_OK$3;
            beg = 0;
          }
          if (s.gzindex < s.gzhead.comment.length)
            val = s.gzhead.comment.charCodeAt(s.gzindex++) & 255;
          else
            val = 0;
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg)
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      s.status = HCRC_STATE;
    }
    if (s.status === HCRC_STATE) {
      if (s.gzhead.hcrc) {
        if (s.pending + 2 > s.pending_buf_size) {
          if (flush_pending(strm), s.pending !== 0)
            return s.last_flush = -1, Z_OK$3;
        }
        put_byte(s, strm.adler & 255), put_byte(s, strm.adler >> 8 & 255), strm.adler = 0;
      }
      if (s.status = BUSY_STATE, flush_pending(strm), s.pending !== 0)
        return s.last_flush = -1, Z_OK$3;
    }
    if (strm.avail_in !== 0 || s.lookahead !== 0 || flush !== Z_NO_FLUSH$2 && s.status !== FINISH_STATE) {
      let bstate = s.level === 0 ? deflate_stored(s, flush) : s.strategy === Z_HUFFMAN_ONLY ? deflate_huff(s, flush) : s.strategy === Z_RLE ? deflate_rle(s, flush) : configuration_table[s.level].func(s, flush);
      if (bstate === BS_FINISH_STARTED || bstate === BS_FINISH_DONE)
        s.status = FINISH_STATE;
      if (bstate === BS_NEED_MORE || bstate === BS_FINISH_STARTED) {
        if (strm.avail_out === 0)
          s.last_flush = -1;
        return Z_OK$3;
      }
      if (bstate === BS_BLOCK_DONE) {
        if (flush === Z_PARTIAL_FLUSH)
          _tr_align(s);
        else if (flush !== Z_BLOCK$1) {
          if (_tr_stored_block(s, 0, 0, !1), flush === Z_FULL_FLUSH$1) {
            if (zero(s.head), s.lookahead === 0)
              s.strstart = 0, s.block_start = 0, s.insert = 0;
          }
        }
        if (flush_pending(strm), strm.avail_out === 0)
          return s.last_flush = -1, Z_OK$3;
      }
    }
    if (flush !== Z_FINISH$3)
      return Z_OK$3;
    if (s.wrap <= 0)
      return Z_STREAM_END$3;
    if (s.wrap === 2)
      put_byte(s, strm.adler & 255), put_byte(s, strm.adler >> 8 & 255), put_byte(s, strm.adler >> 16 & 255), put_byte(s, strm.adler >> 24 & 255), put_byte(s, strm.total_in & 255), put_byte(s, strm.total_in >> 8 & 255), put_byte(s, strm.total_in >> 16 & 255), put_byte(s, strm.total_in >> 24 & 255);
    else
      putShortMSB(s, strm.adler >>> 16), putShortMSB(s, strm.adler & 65535);
    if (flush_pending(strm), s.wrap > 0)
      s.wrap = -s.wrap;
    return s.pending !== 0 ? Z_OK$3 : Z_STREAM_END$3;
  }, deflateEnd = (strm) => {
    if (deflateStateCheck(strm))
      return Z_STREAM_ERROR$2;
    let status = strm.state.status;
    return strm.state = null, status === BUSY_STATE ? err(strm, Z_DATA_ERROR$2) : Z_OK$3;
  }, deflateSetDictionary = (strm, dictionary) => {
    let dictLength = dictionary.length;
    if (deflateStateCheck(strm))
      return Z_STREAM_ERROR$2;
    let s = strm.state, wrap = s.wrap;
    if (wrap === 2 || wrap === 1 && s.status !== INIT_STATE || s.lookahead)
      return Z_STREAM_ERROR$2;
    if (wrap === 1)
      strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
    if (s.wrap = 0, dictLength >= s.w_size) {
      if (wrap === 0)
        zero(s.head), s.strstart = 0, s.block_start = 0, s.insert = 0;
      let tmpDict = new Uint8Array(s.w_size);
      tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0), dictionary = tmpDict, dictLength = s.w_size;
    }
    let { avail_in: avail, next_in: next, input } = strm;
    strm.avail_in = dictLength, strm.next_in = 0, strm.input = dictionary, fill_window(s);
    while (s.lookahead >= MIN_MATCH) {
      let str = s.strstart, n = s.lookahead - (MIN_MATCH - 1);
      do
        INSERT_STRING(s, str), str++;
      while (--n);
      s.strstart = str, s.lookahead = MIN_MATCH - 1, fill_window(s);
    }
    return s.strstart += s.lookahead, s.block_start = s.strstart, s.insert = s.lookahead, s.lookahead = 0, s.match_length = s.prev_length = MIN_MATCH - 1, s.match_available = 0, strm.next_in = next, strm.input = input, strm.avail_in = avail, s.wrap = wrap, Z_OK$3;
  }, deflateInit_1 = deflateInit, deflateInit2_1 = deflateInit2, deflateReset_1 = deflateReset, deflateResetKeep_1 = deflateResetKeep, deflateSetHeader_1 = deflateSetHeader, deflate_2$1 = deflate$2, deflateEnd_1 = deflateEnd, deflateSetDictionary_1 = deflateSetDictionary, deflateInfo = "pako deflate (from Nodeca project)", deflate_1$2 = {
    deflateInit: deflateInit_1,
    deflateInit2: deflateInit2_1,
    deflateReset: deflateReset_1,
    deflateResetKeep: deflateResetKeep_1,
    deflateSetHeader: deflateSetHeader_1,
    deflate: deflate_2$1,
    deflateEnd: deflateEnd_1,
    deflateSetDictionary: deflateSetDictionary_1,
    deflateInfo
  }, _has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key), assign = function(obj) {
    let sources = Array.prototype.slice.call(arguments, 1);
    while (sources.length) {
      let source = sources.shift();
      if (!source)
        continue;
      if (typeof source !== "object")
        throw TypeError(source + "must be non-object");
      for (let p in source)
        if (_has(source, p))
          obj[p] = source[p];
    }
    return obj;
  }, flattenChunks = (chunks) => {
    let len = 0;
    for (let i = 0, l = chunks.length;i < l; i++)
      len += chunks[i].length;
    let result = new Uint8Array(len);
    for (let i = 0, pos = 0, l = chunks.length;i < l; i++) {
      let chunk = chunks[i];
      result.set(chunk, pos), pos += chunk.length;
    }
    return result;
  }, common = {
    assign,
    flattenChunks
  }, STR_APPLY_UIA_OK = !0;
  try {
    String.fromCharCode.apply(null, new Uint8Array(1));
  } catch (__) {
    STR_APPLY_UIA_OK = !1;
  }
  var _utf8len = new Uint8Array(256);
  for (let q = 0;q < 256; q++)
    _utf8len[q] = q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1;
  _utf8len[254] = _utf8len[255] = 1;
  var string2buf = (str) => {
    if (typeof TextEncoder === "function" && TextEncoder.prototype.encode)
      return (/* @__PURE__ */ new TextEncoder()).encode(str);
    let buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;
    for (m_pos = 0;m_pos < str_len; m_pos++) {
      if (c = str.charCodeAt(m_pos), (c & 64512) === 55296 && m_pos + 1 < str_len) {
        if (c2 = str.charCodeAt(m_pos + 1), (c2 & 64512) === 56320)
          c = 65536 + (c - 55296 << 10) + (c2 - 56320), m_pos++;
      }
      buf_len += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    }
    buf = new Uint8Array(buf_len);
    for (i = 0, m_pos = 0;i < buf_len; m_pos++) {
      if (c = str.charCodeAt(m_pos), (c & 64512) === 55296 && m_pos + 1 < str_len) {
        if (c2 = str.charCodeAt(m_pos + 1), (c2 & 64512) === 56320)
          c = 65536 + (c - 55296 << 10) + (c2 - 56320), m_pos++;
      }
      if (c < 128)
        buf[i++] = c;
      else if (c < 2048)
        buf[i++] = 192 | c >>> 6, buf[i++] = 128 | c & 63;
      else if (c < 65536)
        buf[i++] = 224 | c >>> 12, buf[i++] = 128 | c >>> 6 & 63, buf[i++] = 128 | c & 63;
      else
        buf[i++] = 240 | c >>> 18, buf[i++] = 128 | c >>> 12 & 63, buf[i++] = 128 | c >>> 6 & 63, buf[i++] = 128 | c & 63;
    }
    return buf;
  }, buf2binstring = (buf, len) => {
    if (len < 65534) {
      if (buf.subarray && STR_APPLY_UIA_OK)
        return String.fromCharCode.apply(null, buf.length === len ? buf : buf.subarray(0, len));
    }
    let result = "";
    for (let i = 0;i < len; i++)
      result += String.fromCharCode(buf[i]);
    return result;
  }, buf2string = (buf, max) => {
    let len = max || buf.length;
    if (typeof TextDecoder === "function" && TextDecoder.prototype.decode)
      return (/* @__PURE__ */ new TextDecoder()).decode(buf.subarray(0, max));
    let i, out, utf16buf = Array(len * 2);
    for (out = 0, i = 0;i < len; ) {
      let c = buf[i++];
      if (c < 128) {
        utf16buf[out++] = c;
        continue;
      }
      let c_len = _utf8len[c];
      if (c_len > 4) {
        utf16buf[out++] = 65533, i += c_len - 1;
        continue;
      }
      c &= c_len === 2 ? 31 : c_len === 3 ? 15 : 7;
      while (c_len > 1 && i < len)
        c = c << 6 | buf[i++] & 63, c_len--;
      if (c_len > 1) {
        utf16buf[out++] = 65533;
        continue;
      }
      if (c < 65536)
        utf16buf[out++] = c;
      else
        c -= 65536, utf16buf[out++] = 55296 | c >> 10 & 1023, utf16buf[out++] = 56320 | c & 1023;
    }
    return buf2binstring(utf16buf, out);
  }, utf8border = (buf, max) => {
    if (max = max || buf.length, max > buf.length)
      max = buf.length;
    let pos = max - 1;
    while (pos >= 0 && (buf[pos] & 192) === 128)
      pos--;
    if (pos < 0)
      return max;
    if (pos === 0)
      return max;
    return pos + _utf8len[buf[pos]] > max ? pos : max;
  }, strings = {
    string2buf,
    buf2string,
    utf8border
  };
  function ZStream() {
    this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0;
  }
  var zstream = ZStream, toString$1 = Object.prototype.toString, {
    Z_NO_FLUSH: Z_NO_FLUSH$1,
    Z_SYNC_FLUSH,
    Z_FULL_FLUSH,
    Z_FINISH: Z_FINISH$2,
    Z_OK: Z_OK$2,
    Z_STREAM_END: Z_STREAM_END$2,
    Z_DEFAULT_COMPRESSION,
    Z_DEFAULT_STRATEGY,
    Z_DEFLATED: Z_DEFLATED$1
  } = constants$2, defaultOptions$1 = {
    level: Z_DEFAULT_COMPRESSION,
    method: Z_DEFLATED$1,
    chunkSize: 16384,
    windowBits: 15,
    memLevel: 8,
    strategy: Z_DEFAULT_STRATEGY,
    legacyHash: !0
  };
  function Deflate$1(options) {
    this.options = common.assign({}, defaultOptions$1, options || {});
    let opt = this.options;
    if (opt.raw && opt.windowBits > 0)
      opt.windowBits = -opt.windowBits;
    else if (opt.gzip && opt.windowBits > 0 && opt.windowBits < 16)
      opt.windowBits += 16;
    this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new zstream, this.strm.avail_out = 0;
    let status = deflate_1$2.deflateInit2(this.strm, opt.level, opt.method, opt.windowBits, opt.memLevel, opt.strategy, opt.legacyHash);
    if (status !== Z_OK$2)
      throw Error(messages[status]);
    if (opt.header)
      deflate_1$2.deflateSetHeader(this.strm, opt.header);
    if (opt.dictionary) {
      let dict;
      if (typeof opt.dictionary === "string")
        dict = strings.string2buf(opt.dictionary);
      else if (toString$1.call(opt.dictionary) === "[object ArrayBuffer]")
        dict = new Uint8Array(opt.dictionary);
      else
        dict = opt.dictionary;
      if (status = deflate_1$2.deflateSetDictionary(this.strm, dict), status !== Z_OK$2)
        throw Error(messages[status]);
      this._dict_set = !0;
    }
  }
  Deflate$1.prototype.push = function(data, flush_mode) {
    let strm = this.strm, chunkSize = this.options.chunkSize, status, _flush_mode;
    if (this.ended)
      return !1;
    if (flush_mode === ~~flush_mode)
      _flush_mode = flush_mode;
    else
      _flush_mode = flush_mode === !0 ? Z_FINISH$2 : Z_NO_FLUSH$1;
    if (typeof data === "string")
      strm.input = strings.string2buf(data);
    else if (toString$1.call(data) === "[object ArrayBuffer]")
      strm.input = new Uint8Array(data);
    else
      strm.input = data;
    strm.next_in = 0, strm.avail_in = strm.input.length;
    for (;; ) {
      if (strm.avail_out === 0)
        strm.output = new Uint8Array(chunkSize), strm.next_out = 0, strm.avail_out = chunkSize;
      if ((_flush_mode === Z_SYNC_FLUSH || _flush_mode === Z_FULL_FLUSH) && strm.avail_out <= 6) {
        this.onData(strm.output.subarray(0, strm.next_out)), strm.avail_out = 0;
        continue;
      }
      if (status = deflate_1$2.deflate(strm, _flush_mode), status === Z_STREAM_END$2) {
        if (strm.next_out > 0)
          this.onData(strm.output.subarray(0, strm.next_out));
        return status = deflate_1$2.deflateEnd(this.strm), this.onEnd(status), this.ended = !0, status === Z_OK$2;
      }
      if (strm.avail_out === 0) {
        this.onData(strm.output);
        continue;
      }
      if (_flush_mode > 0 && strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out)), strm.avail_out = 0;
        continue;
      }
      if (strm.avail_in === 0)
        break;
    }
    return !0;
  };
  Deflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Deflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK$2)
      this.result = common.flattenChunks(this.chunks);
    this.chunks = [], this.err = status, this.msg = this.strm.msg;
  };
  function deflate$1(input, options) {
    let deflator = new Deflate$1(options);
    if (deflator.push(input, !0), deflator.err)
      throw deflator.msg || messages[deflator.err];
    return deflator.result;
  }
  function deflateRaw$1(input, options) {
    return options = options || {}, options.raw = !0, deflate$1(input, options);
  }
  function gzip$1(input, options) {
    return options = options || {}, options.gzip = !0, deflate$1(input, options);
  }
  var Deflate_1$1 = Deflate$1, deflate_2 = deflate$1, deflateRaw_1$1 = deflateRaw$1, gzip_1$1 = gzip$1, constants$1 = constants$2, deflate_1$1 = {
    Deflate: Deflate_1$1,
    deflate: deflate_2,
    deflateRaw: deflateRaw_1$1,
    gzip: gzip_1$1,
    constants: constants$1
  }, BAD$1 = 16209, TYPE$1 = 16191, inffast = function(strm, start) {
    let _in, last, _out, beg, end, dmax, wsize, whave, wnext, s_window, hold, bits, lcode, dcode, lmask, dmask, here, op, len, dist, from, from_source, input, output, state = strm.state;
    _in = strm.next_in, input = strm.input, last = _in + (strm.avail_in - 5), _out = strm.next_out, output = strm.output, beg = _out - (start - strm.avail_out), end = _out + (strm.avail_out - 257), dmax = state.dmax, wsize = state.wsize, whave = state.whave, wnext = state.wnext, s_window = state.window, hold = state.hold, bits = state.bits, lcode = state.lencode, dcode = state.distcode, lmask = (1 << state.lenbits) - 1, dmask = (1 << state.distbits) - 1;
    top:
      do {
        if (bits < 15)
          hold += input[_in++] << bits, bits += 8, hold += input[_in++] << bits, bits += 8;
        here = lcode[hold & lmask];
        dolen:
          for (;; ) {
            if (op = here >>> 24, hold >>>= op, bits -= op, op = here >>> 16 & 255, op === 0)
              output[_out++] = here & 65535;
            else if (op & 16) {
              if (len = here & 65535, op &= 15, op) {
                if (bits < op)
                  hold += input[_in++] << bits, bits += 8;
                len += hold & (1 << op) - 1, hold >>>= op, bits -= op;
              }
              if (bits < 15)
                hold += input[_in++] << bits, bits += 8, hold += input[_in++] << bits, bits += 8;
              here = dcode[hold & dmask];
              dodist:
                for (;; ) {
                  if (op = here >>> 24, hold >>>= op, bits -= op, op = here >>> 16 & 255, op & 16) {
                    if (dist = here & 65535, op &= 15, bits < op) {
                      if (hold += input[_in++] << bits, bits += 8, bits < op)
                        hold += input[_in++] << bits, bits += 8;
                    }
                    if (dist += hold & (1 << op) - 1, dist > dmax) {
                      strm.msg = "invalid distance too far back", state.mode = BAD$1;
                      break top;
                    }
                    if (hold >>>= op, bits -= op, op = _out - beg, dist > op) {
                      if (op = dist - op, op > whave) {
                        if (state.sane) {
                          strm.msg = "invalid distance too far back", state.mode = BAD$1;
                          break top;
                        }
                      }
                      if (from = 0, from_source = s_window, wnext === 0) {
                        if (from += wsize - op, op < len) {
                          len -= op;
                          do
                            output[_out++] = s_window[from++];
                          while (--op);
                          from = _out - dist, from_source = output;
                        }
                      } else if (wnext < op) {
                        if (from += wsize + wnext - op, op -= wnext, op < len) {
                          len -= op;
                          do
                            output[_out++] = s_window[from++];
                          while (--op);
                          if (from = 0, wnext < len) {
                            op = wnext, len -= op;
                            do
                              output[_out++] = s_window[from++];
                            while (--op);
                            from = _out - dist, from_source = output;
                          }
                        }
                      } else if (from += wnext - op, op < len) {
                        len -= op;
                        do
                          output[_out++] = s_window[from++];
                        while (--op);
                        from = _out - dist, from_source = output;
                      }
                      while (len > 2)
                        output[_out++] = from_source[from++], output[_out++] = from_source[from++], output[_out++] = from_source[from++], len -= 3;
                      if (len) {
                        if (output[_out++] = from_source[from++], len > 1)
                          output[_out++] = from_source[from++];
                      }
                    } else {
                      from = _out - dist;
                      do
                        output[_out++] = output[from++], output[_out++] = output[from++], output[_out++] = output[from++], len -= 3;
                      while (len > 2);
                      if (len) {
                        if (output[_out++] = output[from++], len > 1)
                          output[_out++] = output[from++];
                      }
                    }
                  } else if ((op & 64) === 0) {
                    here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
                    continue dodist;
                  } else {
                    strm.msg = "invalid distance code", state.mode = BAD$1;
                    break top;
                  }
                  break;
                }
            } else if ((op & 64) === 0) {
              here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
              continue dolen;
            } else if (op & 32) {
              state.mode = TYPE$1;
              break top;
            } else {
              strm.msg = "invalid literal/length code", state.mode = BAD$1;
              break top;
            }
            break;
          }
      } while (_in < last && _out < end);
    len = bits >> 3, _in -= len, bits -= len << 3, hold &= (1 << bits) - 1, strm.next_in = _in, strm.next_out = _out, strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last), strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end), state.hold = hold, state.bits = bits;
    return;
  }, MAXBITS = 15, ENOUGH_LENS$1 = 852, ENOUGH_DISTS$1 = 592, CODES$1 = 0, LENS$1 = 1, DISTS$1 = 2, lbase = new Uint16Array([
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
  ]), lext = new Uint8Array([
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    199,
    75
  ]), dbase = new Uint16Array([
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
  ]), dext = new Uint8Array([
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
  ]), inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) => {
    let bits = opts.bits, len = 0, sym = 0, min = 0, max = 0, root = 0, curr = 0, drop = 0, left = 0, used = 0, huff = 0, incr, fill, low, mask, next, base = null, match, count = new Uint16Array(MAXBITS + 1), offs = new Uint16Array(MAXBITS + 1), extra = null, here_bits, here_op, here_val;
    for (len = 0;len <= MAXBITS; len++)
      count[len] = 0;
    for (sym = 0;sym < codes; sym++)
      count[lens[lens_index + sym]]++;
    root = bits;
    for (max = MAXBITS;max >= 1; max--)
      if (count[max] !== 0)
        break;
    if (root > max)
      root = max;
    if (max === 0)
      return table[table_index++] = 20971520, table[table_index++] = 20971520, opts.bits = 1, 0;
    for (min = 1;min < max; min++)
      if (count[min] !== 0)
        break;
    if (root < min)
      root = min;
    left = 1;
    for (len = 1;len <= MAXBITS; len++)
      if (left <<= 1, left -= count[len], left < 0)
        return -1;
    if (left > 0 && (type === CODES$1 || max !== 1))
      return -1;
    offs[1] = 0;
    for (len = 1;len < MAXBITS; len++)
      offs[len + 1] = offs[len] + count[len];
    for (sym = 0;sym < codes; sym++)
      if (lens[lens_index + sym] !== 0)
        work[offs[lens[lens_index + sym]]++] = sym;
    if (type === CODES$1)
      base = extra = work, match = 20;
    else if (type === LENS$1)
      base = lbase, extra = lext, match = 257;
    else
      base = dbase, extra = dext, match = 0;
    if (huff = 0, sym = 0, len = min, next = table_index, curr = root, drop = 0, low = -1, used = 1 << root, mask = used - 1, type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1)
      return 1;
    for (;; ) {
      if (here_bits = len - drop, work[sym] + 1 < match)
        here_op = 0, here_val = work[sym];
      else if (work[sym] >= match)
        here_op = extra[work[sym] - match], here_val = base[work[sym] - match];
      else
        here_op = 96, here_val = 0;
      incr = 1 << len - drop, fill = 1 << curr, min = fill;
      do
        fill -= incr, table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
      while (fill !== 0);
      incr = 1 << len - 1;
      while (huff & incr)
        incr >>= 1;
      if (incr !== 0)
        huff &= incr - 1, huff += incr;
      else
        huff = 0;
      if (sym++, --count[len] === 0) {
        if (len === max)
          break;
        len = lens[lens_index + work[sym]];
      }
      if (len > root && (huff & mask) !== low) {
        if (drop === 0)
          drop = root;
        next += min, curr = len - drop, left = 1 << curr;
        while (curr + drop < max) {
          if (left -= count[curr + drop], left <= 0)
            break;
          curr++, left <<= 1;
        }
        if (used += 1 << curr, type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1)
          return 1;
        low = huff & mask, table[low] = root << 24 | curr << 16 | next - table_index | 0;
      }
    }
    if (huff !== 0)
      table[next + huff] = len - drop << 24 | 4194304 | 0;
    return opts.bits = root, 0;
  }, inftrees = inflate_table, CODES = 0, LENS = 1, DISTS = 2, {
    Z_FINISH: Z_FINISH$1,
    Z_BLOCK,
    Z_TREES,
    Z_OK: Z_OK$1,
    Z_STREAM_END: Z_STREAM_END$1,
    Z_NEED_DICT: Z_NEED_DICT$1,
    Z_STREAM_ERROR: Z_STREAM_ERROR$1,
    Z_DATA_ERROR: Z_DATA_ERROR$1,
    Z_MEM_ERROR: Z_MEM_ERROR$1,
    Z_BUF_ERROR: Z_BUF_ERROR$1,
    Z_DEFLATED
  } = constants$2, HEAD = 16180, FLAGS = 16181, TIME = 16182, OS = 16183, EXLEN = 16184, EXTRA = 16185, NAME = 16186, COMMENT = 16187, HCRC = 16188, DICTID = 16189, DICT = 16190, TYPE = 16191, TYPEDO = 16192, STORED = 16193, COPY_ = 16194, COPY = 16195, TABLE = 16196, LENLENS = 16197, CODELENS = 16198, LEN_ = 16199, LEN = 16200, LENEXT = 16201, DIST = 16202, DISTEXT = 16203, MATCH = 16204, LIT = 16205, CHECK = 16206, LENGTH = 16207, DONE = 16208, BAD = 16209, MEM = 16210, SYNC = 16211, ENOUGH_LENS = 852, ENOUGH_DISTS = 592, MAX_WBITS = 15, DEF_WBITS = MAX_WBITS, zswap32 = (q) => (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
  function InflateState() {
    this.strm = null, this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new Uint16Array(320), this.work = new Uint16Array(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0;
  }
  var inflateStateCheck = (strm) => {
    if (!strm)
      return 1;
    let state = strm.state;
    if (!state || state.strm !== strm || state.mode < HEAD || state.mode > SYNC)
      return 1;
    return 0;
  }, inflateResetKeep = (strm) => {
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    let state = strm.state;
    if (strm.total_in = strm.total_out = state.total = 0, strm.msg = "", state.wrap)
      strm.adler = state.wrap & 1;
    return state.mode = HEAD, state.last = 0, state.havedict = 0, state.flags = -1, state.dmax = 32768, state.head = null, state.hold = 0, state.bits = 0, state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS), state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS), state.sane = 1, state.back = -1, Z_OK$1;
  }, inflateReset = (strm) => {
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    let state = strm.state;
    return state.wsize = 0, state.whave = 0, state.wnext = 0, inflateResetKeep(strm);
  }, inflateReset2 = (strm, windowBits) => {
    let wrap;
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    let state = strm.state;
    if (windowBits < 0)
      wrap = 0, windowBits = -windowBits;
    else if (wrap = (windowBits >> 4) + 5, windowBits < 48)
      windowBits &= 15;
    if (windowBits && (windowBits < 8 || windowBits > 15))
      return Z_STREAM_ERROR$1;
    if (state.window !== null && state.wbits !== windowBits)
      state.window = null;
    return state.wrap = wrap, state.wbits = windowBits, inflateReset(strm);
  }, inflateInit2 = (strm, windowBits) => {
    if (!strm)
      return Z_STREAM_ERROR$1;
    let state = new InflateState;
    strm.state = state, state.strm = strm, state.window = null, state.mode = HEAD;
    let ret = inflateReset2(strm, windowBits);
    if (ret !== Z_OK$1)
      strm.state = null;
    return ret;
  }, inflateInit = (strm) => inflateInit2(strm, DEF_WBITS), virgin = !0, lenfix, distfix, fixedtables = (state) => {
    if (virgin) {
      lenfix = new Int32Array(512), distfix = new Int32Array(32);
      let sym = 0;
      while (sym < 144)
        state.lens[sym++] = 8;
      while (sym < 256)
        state.lens[sym++] = 9;
      while (sym < 280)
        state.lens[sym++] = 7;
      while (sym < 288)
        state.lens[sym++] = 8;
      inftrees(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 }), sym = 0;
      while (sym < 32)
        state.lens[sym++] = 5;
      inftrees(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 }), virgin = !1;
    }
    state.lencode = lenfix, state.lenbits = 9, state.distcode = distfix, state.distbits = 5;
  }, updatewindow = (strm, src, end, copy) => {
    let dist, state = strm.state;
    if (state.window === null)
      state.window = new Uint8Array(1 << state.wbits);
    if (state.wsize === 0)
      state.wsize = 1 << state.wbits, state.wnext = 0, state.whave = 0;
    if (copy >= state.wsize)
      state.window.set(src.subarray(end - state.wsize, end), 0), state.wnext = 0, state.whave = state.wsize;
    else {
      if (dist = state.wsize - state.wnext, dist > copy)
        dist = copy;
      if (state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext), copy -= dist, copy)
        state.window.set(src.subarray(end - copy, end), 0), state.wnext = copy, state.whave = state.wsize;
      else {
        if (state.wnext += dist, state.wnext === state.wsize)
          state.wnext = 0;
        if (state.whave < state.wsize)
          state.whave += dist;
      }
    }
    return 0;
  }, inflate$2 = (strm, flush) => {
    let state, input, output, next, put, have, left, hold, bits, _in, _out, copy, from, from_source, here = 0, here_bits, here_op, here_val, last_bits, last_op, last_val, len, ret, hbuf = new Uint8Array(4), opts, n, order = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
    if (inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0)
      return Z_STREAM_ERROR$1;
    if (state = strm.state, state.mode === TYPE)
      state.mode = TYPEDO;
    put = strm.next_out, output = strm.output, left = strm.avail_out, next = strm.next_in, input = strm.input, have = strm.avail_in, hold = state.hold, bits = state.bits, _in = have, _out = left, ret = Z_OK$1;
    inf_leave:
      for (;; )
        switch (state.mode) {
          case HEAD:
            if (state.wrap === 0) {
              state.mode = TYPEDO;
              break;
            }
            while (bits < 16) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (state.wrap & 2 && hold === 35615) {
              if (state.wbits === 0)
                state.wbits = 15;
              state.check = 0, hbuf[0] = hold & 255, hbuf[1] = hold >>> 8 & 255, state.check = crc32_1(state.check, hbuf, 2, 0), hold = 0, bits = 0, state.mode = FLAGS;
              break;
            }
            if (state.head)
              state.head.done = !1;
            if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
              strm.msg = "incorrect header check", state.mode = BAD;
              break;
            }
            if ((hold & 15) !== Z_DEFLATED) {
              strm.msg = "unknown compression method", state.mode = BAD;
              break;
            }
            if (hold >>>= 4, bits -= 4, len = (hold & 15) + 8, state.wbits === 0)
              state.wbits = len;
            if (len > 15 || len > state.wbits) {
              strm.msg = "invalid window size", state.mode = BAD;
              break;
            }
            state.dmax = 1 << state.wbits, state.flags = 0, strm.adler = state.check = 1, state.mode = hold & 512 ? DICTID : TYPE, hold = 0, bits = 0;
            break;
          case FLAGS:
            while (bits < 16) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (state.flags = hold, (state.flags & 255) !== Z_DEFLATED) {
              strm.msg = "unknown compression method", state.mode = BAD;
              break;
            }
            if (state.flags & 57344) {
              strm.msg = "unknown header flags set", state.mode = BAD;
              break;
            }
            if (state.head)
              state.head.text = hold >> 8 & 1;
            if (state.flags & 512 && state.wrap & 4)
              hbuf[0] = hold & 255, hbuf[1] = hold >>> 8 & 255, state.check = crc32_1(state.check, hbuf, 2, 0);
            hold = 0, bits = 0, state.mode = TIME;
          case TIME:
            while (bits < 32) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (state.head)
              state.head.time = hold;
            if (state.flags & 512 && state.wrap & 4)
              hbuf[0] = hold & 255, hbuf[1] = hold >>> 8 & 255, hbuf[2] = hold >>> 16 & 255, hbuf[3] = hold >>> 24 & 255, state.check = crc32_1(state.check, hbuf, 4, 0);
            hold = 0, bits = 0, state.mode = OS;
          case OS:
            while (bits < 16) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (state.head)
              state.head.xflags = hold & 255, state.head.os = hold >> 8;
            if (state.flags & 512 && state.wrap & 4)
              hbuf[0] = hold & 255, hbuf[1] = hold >>> 8 & 255, state.check = crc32_1(state.check, hbuf, 2, 0);
            hold = 0, bits = 0, state.mode = EXLEN;
          case EXLEN:
            if (state.flags & 1024) {
              while (bits < 16) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              if (state.length = hold, state.head)
                state.head.extra_len = hold;
              if (state.flags & 512 && state.wrap & 4)
                hbuf[0] = hold & 255, hbuf[1] = hold >>> 8 & 255, state.check = crc32_1(state.check, hbuf, 2, 0);
              hold = 0, bits = 0;
            } else if (state.head)
              state.head.extra = null;
            state.mode = EXTRA;
          case EXTRA:
            if (state.flags & 1024) {
              if (copy = state.length, copy > have)
                copy = have;
              if (copy) {
                if (state.head) {
                  if (len = state.head.extra_len - state.length, !state.head.extra)
                    state.head.extra = new Uint8Array(state.head.extra_len);
                  state.head.extra.set(input.subarray(next, next + copy), len);
                }
                if (state.flags & 512 && state.wrap & 4)
                  state.check = crc32_1(state.check, input, copy, next);
                have -= copy, next += copy, state.length -= copy;
              }
              if (state.length)
                break inf_leave;
            }
            state.length = 0, state.mode = NAME;
          case NAME:
            if (state.flags & 2048) {
              if (have === 0)
                break inf_leave;
              copy = 0;
              do
                if (len = input[next + copy++], state.head && len && state.length < 65536)
                  state.head.name += String.fromCharCode(len);
              while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4)
                state.check = crc32_1(state.check, input, copy, next);
              if (have -= copy, next += copy, len)
                break inf_leave;
            } else if (state.head)
              state.head.name = null;
            state.length = 0, state.mode = COMMENT;
          case COMMENT:
            if (state.flags & 4096) {
              if (have === 0)
                break inf_leave;
              copy = 0;
              do
                if (len = input[next + copy++], state.head && len && state.length < 65536)
                  state.head.comment += String.fromCharCode(len);
              while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4)
                state.check = crc32_1(state.check, input, copy, next);
              if (have -= copy, next += copy, len)
                break inf_leave;
            } else if (state.head)
              state.head.comment = null;
            state.mode = HCRC;
          case HCRC:
            if (state.flags & 512) {
              while (bits < 16) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.check & 65535)) {
                strm.msg = "header crc mismatch", state.mode = BAD;
                break;
              }
              hold = 0, bits = 0;
            }
            if (state.head)
              state.head.hcrc = state.flags >> 9 & 1, state.head.done = !0;
            strm.adler = state.check = 0, state.mode = TYPE;
            break;
          case DICTID:
            while (bits < 32) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            strm.adler = state.check = zswap32(hold), hold = 0, bits = 0, state.mode = DICT;
          case DICT:
            if (state.havedict === 0)
              return strm.next_out = put, strm.avail_out = left, strm.next_in = next, strm.avail_in = have, state.hold = hold, state.bits = bits, Z_NEED_DICT$1;
            strm.adler = state.check = 1, state.mode = TYPE;
          case TYPE:
            if (flush === Z_BLOCK || flush === Z_TREES)
              break inf_leave;
          case TYPEDO:
            if (state.last) {
              hold >>>= bits & 7, bits -= bits & 7, state.mode = CHECK;
              break;
            }
            while (bits < 3) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            switch (state.last = hold & 1, hold >>>= 1, bits -= 1, hold & 3) {
              case 0:
                state.mode = STORED;
                break;
              case 1:
                if (fixedtables(state), state.mode = LEN_, flush === Z_TREES) {
                  hold >>>= 2, bits -= 2;
                  break inf_leave;
                }
                break;
              case 2:
                state.mode = TABLE;
                break;
              case 3:
                strm.msg = "invalid block type", state.mode = BAD;
            }
            hold >>>= 2, bits -= 2;
            break;
          case STORED:
            hold >>>= bits & 7, bits -= bits & 7;
            while (bits < 32) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
              strm.msg = "invalid stored block lengths", state.mode = BAD;
              break;
            }
            if (state.length = hold & 65535, hold = 0, bits = 0, state.mode = COPY_, flush === Z_TREES)
              break inf_leave;
          case COPY_:
            state.mode = COPY;
          case COPY:
            if (copy = state.length, copy) {
              if (copy > have)
                copy = have;
              if (copy > left)
                copy = left;
              if (copy === 0)
                break inf_leave;
              output.set(input.subarray(next, next + copy), put), have -= copy, next += copy, left -= copy, put += copy, state.length -= copy;
              break;
            }
            state.mode = TYPE;
            break;
          case TABLE:
            while (bits < 14) {
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (state.nlen = (hold & 31) + 257, hold >>>= 5, bits -= 5, state.ndist = (hold & 31) + 1, hold >>>= 5, bits -= 5, state.ncode = (hold & 15) + 4, hold >>>= 4, bits -= 4, state.nlen > 286 || state.ndist > 30) {
              strm.msg = "too many length or distance symbols", state.mode = BAD;
              break;
            }
            state.have = 0, state.mode = LENLENS;
          case LENLENS:
            while (state.have < state.ncode) {
              while (bits < 3) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              state.lens[order[state.have++]] = hold & 7, hold >>>= 3, bits -= 3;
            }
            while (state.have < 19)
              state.lens[order[state.have++]] = 0;
            if (state.lencode = state.lendyn, state.lenbits = 7, opts = { bits: state.lenbits }, ret = inftrees(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts), state.lenbits = opts.bits, ret) {
              strm.msg = "invalid code lengths set", state.mode = BAD;
              break;
            }
            state.have = 0, state.mode = CODELENS;
          case CODELENS:
            while (state.have < state.nlen + state.ndist) {
              for (;; ) {
                if (here = state.lencode[hold & (1 << state.lenbits) - 1], here_bits = here >>> 24, here_op = here >>> 16 & 255, here_val = here & 65535, here_bits <= bits)
                  break;
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              if (here_val < 16)
                hold >>>= here_bits, bits -= here_bits, state.lens[state.have++] = here_val;
              else {
                if (here_val === 16) {
                  n = here_bits + 2;
                  while (bits < n) {
                    if (have === 0)
                      break inf_leave;
                    have--, hold += input[next++] << bits, bits += 8;
                  }
                  if (hold >>>= here_bits, bits -= here_bits, state.have === 0) {
                    strm.msg = "invalid bit length repeat", state.mode = BAD;
                    break;
                  }
                  len = state.lens[state.have - 1], copy = 3 + (hold & 3), hold >>>= 2, bits -= 2;
                } else if (here_val === 17) {
                  n = here_bits + 3;
                  while (bits < n) {
                    if (have === 0)
                      break inf_leave;
                    have--, hold += input[next++] << bits, bits += 8;
                  }
                  hold >>>= here_bits, bits -= here_bits, len = 0, copy = 3 + (hold & 7), hold >>>= 3, bits -= 3;
                } else {
                  n = here_bits + 7;
                  while (bits < n) {
                    if (have === 0)
                      break inf_leave;
                    have--, hold += input[next++] << bits, bits += 8;
                  }
                  hold >>>= here_bits, bits -= here_bits, len = 0, copy = 11 + (hold & 127), hold >>>= 7, bits -= 7;
                }
                if (state.have + copy > state.nlen + state.ndist) {
                  strm.msg = "invalid bit length repeat", state.mode = BAD;
                  break;
                }
                while (copy--)
                  state.lens[state.have++] = len;
              }
            }
            if (state.mode === BAD)
              break;
            if (state.lens[256] === 0) {
              strm.msg = "invalid code -- missing end-of-block", state.mode = BAD;
              break;
            }
            if (state.lenbits = 9, opts = { bits: state.lenbits }, ret = inftrees(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts), state.lenbits = opts.bits, ret) {
              strm.msg = "invalid literal/lengths set", state.mode = BAD;
              break;
            }
            if (state.distbits = 6, state.distcode = state.distdyn, opts = { bits: state.distbits }, ret = inftrees(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts), state.distbits = opts.bits, ret) {
              strm.msg = "invalid distances set", state.mode = BAD;
              break;
            }
            if (state.mode = LEN_, flush === Z_TREES)
              break inf_leave;
          case LEN_:
            state.mode = LEN;
          case LEN:
            if (have >= 6 && left >= 258) {
              if (strm.next_out = put, strm.avail_out = left, strm.next_in = next, strm.avail_in = have, state.hold = hold, state.bits = bits, inffast(strm, _out), put = strm.next_out, output = strm.output, left = strm.avail_out, next = strm.next_in, input = strm.input, have = strm.avail_in, hold = state.hold, bits = state.bits, state.mode === TYPE)
                state.back = -1;
              break;
            }
            state.back = 0;
            for (;; ) {
              if (here = state.lencode[hold & (1 << state.lenbits) - 1], here_bits = here >>> 24, here_op = here >>> 16 & 255, here_val = here & 65535, here_bits <= bits)
                break;
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if (here_op && (here_op & 240) === 0) {
              last_bits = here_bits, last_op = here_op, last_val = here_val;
              for (;; ) {
                if (here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)], here_bits = here >>> 24, here_op = here >>> 16 & 255, here_val = here & 65535, last_bits + here_bits <= bits)
                  break;
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              hold >>>= last_bits, bits -= last_bits, state.back += last_bits;
            }
            if (hold >>>= here_bits, bits -= here_bits, state.back += here_bits, state.length = here_val, here_op === 0) {
              state.mode = LIT;
              break;
            }
            if (here_op & 32) {
              state.back = -1, state.mode = TYPE;
              break;
            }
            if (here_op & 64) {
              strm.msg = "invalid literal/length code", state.mode = BAD;
              break;
            }
            state.extra = here_op & 15, state.mode = LENEXT;
          case LENEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              state.length += hold & (1 << state.extra) - 1, hold >>>= state.extra, bits -= state.extra, state.back += state.extra;
            }
            state.was = state.length, state.mode = DIST;
          case DIST:
            for (;; ) {
              if (here = state.distcode[hold & (1 << state.distbits) - 1], here_bits = here >>> 24, here_op = here >>> 16 & 255, here_val = here & 65535, here_bits <= bits)
                break;
              if (have === 0)
                break inf_leave;
              have--, hold += input[next++] << bits, bits += 8;
            }
            if ((here_op & 240) === 0) {
              last_bits = here_bits, last_op = here_op, last_val = here_val;
              for (;; ) {
                if (here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)], here_bits = here >>> 24, here_op = here >>> 16 & 255, here_val = here & 65535, last_bits + here_bits <= bits)
                  break;
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              hold >>>= last_bits, bits -= last_bits, state.back += last_bits;
            }
            if (hold >>>= here_bits, bits -= here_bits, state.back += here_bits, here_op & 64) {
              strm.msg = "invalid distance code", state.mode = BAD;
              break;
            }
            state.offset = here_val, state.extra = here_op & 15, state.mode = DISTEXT;
          case DISTEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              state.offset += hold & (1 << state.extra) - 1, hold >>>= state.extra, bits -= state.extra, state.back += state.extra;
            }
            if (state.offset > state.dmax) {
              strm.msg = "invalid distance too far back", state.mode = BAD;
              break;
            }
            state.mode = MATCH;
          case MATCH:
            if (left === 0)
              break inf_leave;
            if (copy = _out - left, state.offset > copy) {
              if (copy = state.offset - copy, copy > state.whave) {
                if (state.sane) {
                  strm.msg = "invalid distance too far back", state.mode = BAD;
                  break;
                }
              }
              if (copy > state.wnext)
                copy -= state.wnext, from = state.wsize - copy;
              else
                from = state.wnext - copy;
              if (copy > state.length)
                copy = state.length;
              from_source = state.window;
            } else
              from_source = output, from = put - state.offset, copy = state.length;
            if (copy > left)
              copy = left;
            left -= copy, state.length -= copy;
            do
              output[put++] = from_source[from++];
            while (--copy);
            if (state.length === 0)
              state.mode = LEN;
            break;
          case LIT:
            if (left === 0)
              break inf_leave;
            output[put++] = state.length, left--, state.mode = LEN;
            break;
          case CHECK:
            if (state.wrap) {
              while (bits < 32) {
                if (have === 0)
                  break inf_leave;
                have--, hold |= input[next++] << bits, bits += 8;
              }
              if (_out -= left, strm.total_out += _out, state.total += _out, state.wrap & 4 && _out)
                strm.adler = state.check = state.flags ? crc32_1(state.check, output, _out, put - _out) : adler32_1(state.check, output, _out, put - _out);
              if (_out = left, state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
                strm.msg = "incorrect data check", state.mode = BAD;
                break;
              }
              hold = 0, bits = 0;
            }
            state.mode = LENGTH;
          case LENGTH:
            if (state.wrap && state.flags) {
              while (bits < 32) {
                if (have === 0)
                  break inf_leave;
                have--, hold += input[next++] << bits, bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
                strm.msg = "incorrect length check", state.mode = BAD;
                break;
              }
              hold = 0, bits = 0;
            }
            state.mode = DONE;
          case DONE:
            ret = Z_STREAM_END$1;
            break inf_leave;
          case BAD:
            ret = Z_DATA_ERROR$1;
            break inf_leave;
          case MEM:
            return Z_MEM_ERROR$1;
          case SYNC:
          default:
            return Z_STREAM_ERROR$1;
        }
    if (strm.next_out = put, strm.avail_out = left, strm.next_in = next, strm.avail_in = have, state.hold = hold, state.bits = bits, state.wsize || _out !== strm.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== Z_FINISH$1)) {
      if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out))
        ;
    }
    if (_in -= strm.avail_in, _out -= strm.avail_out, strm.total_in += _in, strm.total_out += _out, state.total += _out, state.wrap & 4 && _out)
      strm.adler = state.check = state.flags ? crc32_1(state.check, output, _out, strm.next_out - _out) : adler32_1(state.check, output, _out, strm.next_out - _out);
    if (strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0), (_in === 0 && _out === 0 || flush === Z_FINISH$1) && ret === Z_OK$1)
      ret = Z_BUF_ERROR$1;
    return ret;
  }, inflateEnd = (strm) => {
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    let state = strm.state;
    if (state.window)
      state.window = null;
    return strm.state = null, Z_OK$1;
  }, inflateGetHeader = (strm, head) => {
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    let state = strm.state;
    if ((state.wrap & 2) === 0)
      return Z_STREAM_ERROR$1;
    return state.head = head, head.done = !1, Z_OK$1;
  }, inflateSetDictionary = (strm, dictionary) => {
    let dictLength = dictionary.length, state, dictid, ret;
    if (inflateStateCheck(strm))
      return Z_STREAM_ERROR$1;
    if (state = strm.state, state.wrap !== 0 && state.mode !== DICT)
      return Z_STREAM_ERROR$1;
    if (state.mode === DICT) {
      if (dictid = 1, dictid = adler32_1(dictid, dictionary, dictLength, 0), dictid !== state.check)
        return Z_DATA_ERROR$1;
    }
    if (ret = updatewindow(strm, dictionary, dictLength, dictLength), ret)
      return state.mode = MEM, Z_MEM_ERROR$1;
    return state.havedict = 1, Z_OK$1;
  }, inflateReset_1 = inflateReset, inflateReset2_1 = inflateReset2, inflateResetKeep_1 = inflateResetKeep, inflateInit_1 = inflateInit, inflateInit2_1 = inflateInit2, inflate_2$1 = inflate$2, inflateEnd_1 = inflateEnd, inflateGetHeader_1 = inflateGetHeader, inflateSetDictionary_1 = inflateSetDictionary, inflateInfo = "pako inflate (from Nodeca project)", inflate_1$2 = {
    inflateReset: inflateReset_1,
    inflateReset2: inflateReset2_1,
    inflateResetKeep: inflateResetKeep_1,
    inflateInit: inflateInit_1,
    inflateInit2: inflateInit2_1,
    inflate: inflate_2$1,
    inflateEnd: inflateEnd_1,
    inflateGetHeader: inflateGetHeader_1,
    inflateSetDictionary: inflateSetDictionary_1,
    inflateInfo
  };
  function GZheader() {
    this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1;
  }
  var gzheader = GZheader, toString = Object.prototype.toString, {
    Z_NO_FLUSH,
    Z_FINISH,
    Z_OK,
    Z_STREAM_END,
    Z_NEED_DICT,
    Z_STREAM_ERROR,
    Z_DATA_ERROR,
    Z_MEM_ERROR,
    Z_BUF_ERROR
  } = constants$2, defaultOptions = {
    chunkSize: 65536,
    windowBits: 15,
    to: ""
  };
  function Inflate$1(options) {
    this.options = common.assign({}, defaultOptions, options || {});
    let opt = this.options;
    if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
      if (opt.windowBits = -opt.windowBits, opt.windowBits === 0)
        opt.windowBits = -15;
    }
    if (opt.windowBits >= 0 && opt.windowBits < 16 && !(options && options.windowBits))
      opt.windowBits += 32;
    if (opt.windowBits > 15 && opt.windowBits < 48) {
      if ((opt.windowBits & 15) === 0)
        opt.windowBits |= 15;
    }
    this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new zstream, this.strm.avail_out = 0;
    let status = inflate_1$2.inflateInit2(this.strm, opt.windowBits);
    if (status !== Z_OK)
      throw Error(messages[status]);
    if (this.header = new gzheader, inflate_1$2.inflateGetHeader(this.strm, this.header), opt.dictionary) {
      if (typeof opt.dictionary === "string")
        opt.dictionary = strings.string2buf(opt.dictionary);
      else if (toString.call(opt.dictionary) === "[object ArrayBuffer]")
        opt.dictionary = new Uint8Array(opt.dictionary);
      if (opt.raw) {
        if (status = inflate_1$2.inflateSetDictionary(this.strm, opt.dictionary), status !== Z_OK)
          throw Error(messages[status]);
      }
    }
  }
  Inflate$1.prototype.push = function(data, flush_mode) {
    let strm = this.strm, chunkSize = this.options.chunkSize, dictionary = this.options.dictionary, status, _flush_mode, last_avail_out;
    if (this.ended)
      return !1;
    if (flush_mode === ~~flush_mode)
      _flush_mode = flush_mode;
    else
      _flush_mode = flush_mode === !0 ? Z_FINISH : Z_NO_FLUSH;
    if (toString.call(data) === "[object ArrayBuffer]")
      strm.input = new Uint8Array(data);
    else
      strm.input = data;
    strm.next_in = 0, strm.avail_in = strm.input.length;
    for (;; ) {
      if (strm.avail_out === 0)
        strm.output = new Uint8Array(chunkSize), strm.next_out = 0, strm.avail_out = chunkSize;
      if (status = inflate_1$2.inflate(strm, _flush_mode), status === Z_NEED_DICT && dictionary) {
        if (status = inflate_1$2.inflateSetDictionary(strm, dictionary), status === Z_OK)
          status = inflate_1$2.inflate(strm, _flush_mode);
        else if (status === Z_DATA_ERROR)
          status = Z_NEED_DICT;
      }
      while (strm.avail_in > 0 && status === Z_STREAM_END && strm.state.wrap & 2 && strm.state.flags !== 0 && strm.input[strm.next_in] !== 0)
        inflate_1$2.inflateReset(strm), status = inflate_1$2.inflate(strm, _flush_mode);
      switch (status) {
        case Z_STREAM_ERROR:
        case Z_DATA_ERROR:
        case Z_NEED_DICT:
        case Z_MEM_ERROR:
          return this.onEnd(status), this.ended = !0, !1;
      }
      if (last_avail_out = strm.avail_out, strm.next_out) {
        if (strm.avail_out === 0 || status === Z_STREAM_END || _flush_mode > 0)
          if (this.options.to === "string") {
            let next_out_utf8 = strings.utf8border(strm.output, strm.next_out), tail = strm.next_out - next_out_utf8, utf8str = strings.buf2string(strm.output, next_out_utf8);
            if (strm.next_out = tail, strm.avail_out = chunkSize - tail, tail)
              strm.output.set(strm.output.subarray(next_out_utf8, next_out_utf8 + tail), 0);
            this.onData(utf8str);
          } else
            this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out)), strm.avail_out = 0, strm.next_out = 0;
      }
      if ((status === Z_OK || status === Z_BUF_ERROR) && last_avail_out === 0)
        continue;
      if (status === Z_STREAM_END)
        return status = inflate_1$2.inflateEnd(this.strm), this.onEnd(status), this.ended = !0, !0;
      if (strm.avail_in === 0) {
        if (_flush_mode === Z_FINISH)
          return status = inflate_1$2.inflateEnd(this.strm), this.onEnd(status === Z_OK ? Z_BUF_ERROR : status), this.ended = !0, !1;
        break;
      }
    }
    return !0;
  };
  Inflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Inflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK)
      if (this.options.to === "string")
        this.result = this.chunks.join("");
      else
        this.result = common.flattenChunks(this.chunks);
    this.chunks = [], this.err = status, this.msg = this.strm.msg;
  };
  function inflate$1(input, options) {
    let inflator = new Inflate$1(options);
    if (inflator.push(input, !0), inflator.err)
      throw inflator.msg || messages[inflator.err];
    return inflator.result;
  }
  function inflateRaw$1(input, options) {
    return options = options || {}, options.raw = !0, inflate$1(input, options);
  }
  var Inflate_1$1 = Inflate$1, inflate_2 = inflate$1, inflateRaw_1$1 = inflateRaw$1, ungzip$1 = inflate$1, constants = constants$2, inflate_1$1 = {
    Inflate: Inflate_1$1,
    inflate: inflate_2,
    inflateRaw: inflateRaw_1$1,
    ungzip: ungzip$1,
    constants
  }, { Deflate, deflate, deflateRaw, gzip } = deflate_1$1, { Inflate, inflate, inflateRaw, ungzip } = inflate_1$1;
  var deflate_1 = deflate;
  var Inflate_1 = Inflate, inflate_1 = inflate;

  // node_modules/fast-png/lib-esm/helpers/crc.js
  var crcTable2 = [];
  for (let n = 0;n < 256; n++) {
    let c = n;
    for (let k = 0;k < 8; k++)
      if (c & 1)
        c = 3988292384 ^ c >>> 1;
      else
        c = c >>> 1;
    crcTable2[n] = c;
  }
  var initialCrc = 4294967295;
  function updateCrc(currentCrc, data, length) {
    let c = currentCrc;
    for (let n = 0;n < length; n++)
      c = crcTable2[(c ^ data[n]) & 255] ^ c >>> 8;
    return c;
  }
  function crc(data, length) {
    return (updateCrc(initialCrc, data, length) ^ initialCrc) >>> 0;
  }
  function checkCrc(buffer, crcLength, chunkName) {
    let expectedCrc = buffer.readUint32(), actualCrc = crc(new Uint8Array(buffer.buffer, buffer.byteOffset + buffer.offset - crcLength - 4, crcLength), crcLength);
    if (actualCrc !== expectedCrc)
      throw Error(`CRC mismatch for chunk ${chunkName}. Expected ${expectedCrc}, found ${actualCrc}`);
  }
  function writeCrc(buffer, length) {
    buffer.writeUint32(crc(new Uint8Array(buffer.buffer, buffer.byteOffset + buffer.offset - length, length), length));
  }

  // node_modules/fast-png/lib-esm/helpers/unfilter.js
  function unfilterNone(currentLine, newLine, bytesPerLine) {
    for (let i = 0;i < bytesPerLine; i++)
      newLine[i] = currentLine[i];
  }
  function unfilterSub(currentLine, newLine, bytesPerLine, bytesPerPixel) {
    let i = 0;
    for (;i < bytesPerPixel; i++)
      newLine[i] = currentLine[i];
    for (;i < bytesPerLine; i++)
      newLine[i] = currentLine[i] + newLine[i - bytesPerPixel] & 255;
  }
  function unfilterUp(currentLine, newLine, prevLine, bytesPerLine) {
    let i = 0;
    if (prevLine.length === 0)
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i];
    else
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i] + prevLine[i] & 255;
  }
  function unfilterAverage(currentLine, newLine, prevLine, bytesPerLine, bytesPerPixel) {
    let i = 0;
    if (prevLine.length === 0) {
      for (;i < bytesPerPixel; i++)
        newLine[i] = currentLine[i];
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i] + (newLine[i - bytesPerPixel] >> 1) & 255;
    } else {
      for (;i < bytesPerPixel; i++)
        newLine[i] = currentLine[i] + (prevLine[i] >> 1) & 255;
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i] + (newLine[i - bytesPerPixel] + prevLine[i] >> 1) & 255;
    }
  }
  function unfilterPaeth(currentLine, newLine, prevLine, bytesPerLine, bytesPerPixel) {
    let i = 0;
    if (prevLine.length === 0) {
      for (;i < bytesPerPixel; i++)
        newLine[i] = currentLine[i];
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i] + newLine[i - bytesPerPixel] & 255;
    } else {
      for (;i < bytesPerPixel; i++)
        newLine[i] = currentLine[i] + prevLine[i] & 255;
      for (;i < bytesPerLine; i++)
        newLine[i] = currentLine[i] + paethPredictor(newLine[i - bytesPerPixel], prevLine[i], prevLine[i - bytesPerPixel]) & 255;
    }
  }
  function paethPredictor(a, b, c) {
    let p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc)
      return a;
    else if (pb <= pc)
      return b;
    else
      return c;
  }

  // node_modules/fast-png/lib-esm/helpers/applyUnfilter.js
  function applyUnfilter(filterType, currentLine, newLine, prevLine, passLineBytes, bytesPerPixel) {
    switch (filterType) {
      case 0:
        unfilterNone(currentLine, newLine, passLineBytes);
        break;
      case 1:
        unfilterSub(currentLine, newLine, passLineBytes, bytesPerPixel);
        break;
      case 2:
        unfilterUp(currentLine, newLine, prevLine, passLineBytes);
        break;
      case 3:
        unfilterAverage(currentLine, newLine, prevLine, passLineBytes, bytesPerPixel);
        break;
      case 4:
        unfilterPaeth(currentLine, newLine, prevLine, passLineBytes, bytesPerPixel);
        break;
      default:
        throw Error(`Unsupported filter: ${filterType}`);
    }
  }

  // node_modules/fast-png/lib-esm/helpers/decodeInterlaceAdam7.js
  var uint16 = new Uint16Array([255]), uint8 = new Uint8Array(uint16.buffer), osIsLittleEndian = uint8[0] === 255;
  function decodeInterlaceAdam7(params) {
    let { data, width, height, channels, depth } = params, passes = [
      { x: 0, y: 0, xStep: 8, yStep: 8 },
      { x: 4, y: 0, xStep: 8, yStep: 8 },
      { x: 0, y: 4, xStep: 4, yStep: 8 },
      { x: 2, y: 0, xStep: 4, yStep: 4 },
      { x: 0, y: 2, xStep: 2, yStep: 4 },
      { x: 1, y: 0, xStep: 2, yStep: 2 },
      { x: 0, y: 1, xStep: 1, yStep: 2 }
    ], bytesPerPixel = Math.ceil(depth / 8) * channels, resultData = new Uint8Array(height * width * bytesPerPixel), offset = 0;
    for (let passIndex = 0;passIndex < 7; passIndex++) {
      let pass = passes[passIndex], passWidth = Math.ceil((width - pass.x) / pass.xStep), passHeight = Math.ceil((height - pass.y) / pass.yStep);
      if (passWidth <= 0 || passHeight <= 0)
        continue;
      let passLineBytes = passWidth * bytesPerPixel, prevLine = new Uint8Array(passLineBytes);
      for (let y = 0;y < passHeight; y++) {
        let filterType = data[offset++], currentLine = data.subarray(offset, offset + passLineBytes);
        offset += passLineBytes;
        let newLine = new Uint8Array(passLineBytes);
        applyUnfilter(filterType, currentLine, newLine, prevLine, passLineBytes, bytesPerPixel), prevLine.set(newLine);
        for (let x = 0;x < passWidth; x++) {
          let outputX = pass.x + x * pass.xStep, outputY = pass.y + y * pass.yStep;
          if (outputX >= width || outputY >= height)
            continue;
          for (let i = 0;i < bytesPerPixel; i++)
            resultData[(outputY * width + outputX) * bytesPerPixel + i] = newLine[x * bytesPerPixel + i];
        }
      }
    }
    if (depth === 16) {
      let uint16Data = new Uint16Array(resultData.buffer);
      if (osIsLittleEndian)
        for (let k = 0;k < uint16Data.length; k++)
          uint16Data[k] = swap16(uint16Data[k]);
      return uint16Data;
    } else
      return resultData;
  }
  function swap16(val) {
    return (val & 255) << 8 | val >> 8 & 255;
  }

  // node_modules/fast-png/lib-esm/helpers/decodeInterlaceNull.js
  var uint162 = new Uint16Array([255]), uint82 = new Uint8Array(uint162.buffer), osIsLittleEndian2 = uint82[0] === 255, empty = new Uint8Array(0);
  function decodeInterlaceNull(params) {
    let { data, width, height, channels, depth } = params, bytesPerPixel = Math.ceil(depth / 8) * channels, bytesPerLine = Math.ceil(depth / 8 * channels * width), newData = new Uint8Array(height * bytesPerLine), prevLine = empty, offset = 0, currentLine, newLine;
    for (let i = 0;i < height; i++) {
      switch (currentLine = data.subarray(offset + 1, offset + 1 + bytesPerLine), newLine = newData.subarray(i * bytesPerLine, (i + 1) * bytesPerLine), data[offset]) {
        case 0:
          unfilterNone(currentLine, newLine, bytesPerLine);
          break;
        case 1:
          unfilterSub(currentLine, newLine, bytesPerLine, bytesPerPixel);
          break;
        case 2:
          unfilterUp(currentLine, newLine, prevLine, bytesPerLine);
          break;
        case 3:
          unfilterAverage(currentLine, newLine, prevLine, bytesPerLine, bytesPerPixel);
          break;
        case 4:
          unfilterPaeth(currentLine, newLine, prevLine, bytesPerLine, bytesPerPixel);
          break;
        default:
          throw Error(`Unsupported filter: ${data[offset]}`);
      }
      prevLine = newLine, offset += bytesPerLine + 1;
    }
    if (depth === 16) {
      let uint16Data = new Uint16Array(newData.buffer);
      if (osIsLittleEndian2)
        for (let k = 0;k < uint16Data.length; k++)
          uint16Data[k] = swap162(uint16Data[k]);
      return uint16Data;
    } else
      return newData;
  }
  function swap162(val) {
    return (val & 255) << 8 | val >> 8 & 255;
  }

  // node_modules/fast-png/lib-esm/helpers/signature.js
  var pngSignature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
  function writeSignature(buffer) {
    buffer.writeBytes(pngSignature);
  }
  function checkSignature(buffer) {
    if (!hasPngSignature(buffer.readBytes(pngSignature.length)))
      throw Error("wrong PNG signature");
  }
  function hasPngSignature(array) {
    if (array.length < pngSignature.length)
      return !1;
    for (let i = 0;i < pngSignature.length; i++)
      if (array[i] !== pngSignature[i])
        return !1;
    return !0;
  }

  // node_modules/fast-png/lib-esm/helpers/text.js
  var textChunkName = "tEXt", NULL = 0, latin1Decoder = new TextDecoder("latin1");
  function validateKeyword(keyword) {
    if (validateLatin1(keyword), keyword.length === 0 || keyword.length > 79)
      throw Error("keyword length must be between 1 and 79");
  }
  var latin1Regex = /^[\u0000-\u00FF]*$/;
  function validateLatin1(text) {
    if (!latin1Regex.test(text))
      throw Error("invalid latin1 text");
  }
  function decodetEXt(text, buffer, length) {
    let keyword = readKeyword(buffer);
    text[keyword] = readLatin1(buffer, length - keyword.length - 1);
  }
  function encodetEXt(buffer, keyword, text) {
    validateKeyword(keyword), validateLatin1(text);
    let length = keyword.length + 1 + text.length;
    buffer.writeUint32(length), buffer.writeChars(textChunkName), buffer.writeChars(keyword), buffer.writeByte(NULL), buffer.writeChars(text), writeCrc(buffer, length + 4);
  }
  function readKeyword(buffer) {
    buffer.mark();
    while (buffer.readByte() !== NULL)
      ;
    let end = buffer.offset;
    buffer.reset();
    let keyword = latin1Decoder.decode(buffer.readBytes(end - buffer.offset - 1));
    return buffer.skip(1), validateKeyword(keyword), keyword;
  }
  function readLatin1(buffer, length) {
    return latin1Decoder.decode(buffer.readBytes(length));
  }

  // node_modules/fast-png/lib-esm/internalTypes.js
  var ColorType = {
    UNKNOWN: -1,
    GREYSCALE: 0,
    TRUECOLOUR: 2,
    INDEXED_COLOUR: 3,
    GREYSCALE_ALPHA: 4,
    TRUECOLOUR_ALPHA: 6
  }, CompressionMethod = {
    UNKNOWN: -1,
    DEFLATE: 0
  }, FilterMethod = {
    UNKNOWN: -1,
    ADAPTIVE: 0
  }, InterlaceMethod = {
    UNKNOWN: -1,
    NO_INTERLACE: 0,
    ADAM7: 1
  }, DisposeOpType = {
    NONE: 0,
    BACKGROUND: 1,
    PREVIOUS: 2
  }, BlendOpType = {
    SOURCE: 0,
    OVER: 1
  };

  // node_modules/fast-png/lib-esm/PngDecoder.js
  class PngDecoder extends IOBuffer {
    _checkCrc;
    _inflator;
    _png;
    _apng;
    _end;
    _hasPalette;
    _palette;
    _hasTransparency;
    _transparency;
    _compressionMethod;
    _filterMethod;
    _interlaceMethod;
    _colorType;
    _isAnimated;
    _numberOfFrames;
    _numberOfPlays;
    _frames;
    _writingDataChunks;
    constructor(data, options = {}) {
      super(data);
      let { checkCrc = !1 } = options;
      this._checkCrc = checkCrc, this._inflator = new Inflate_1, this._png = {
        width: -1,
        height: -1,
        channels: -1,
        data: new Uint8Array(0),
        depth: 1,
        text: {}
      }, this._apng = {
        width: -1,
        height: -1,
        channels: -1,
        depth: 1,
        numberOfFrames: 1,
        numberOfPlays: 0,
        text: {},
        frames: []
      }, this._end = !1, this._hasPalette = !1, this._palette = [], this._hasTransparency = !1, this._transparency = new Uint16Array(0), this._compressionMethod = CompressionMethod.UNKNOWN, this._filterMethod = FilterMethod.UNKNOWN, this._interlaceMethod = InterlaceMethod.UNKNOWN, this._colorType = ColorType.UNKNOWN, this._isAnimated = !1, this._numberOfFrames = 1, this._numberOfPlays = 0, this._frames = [], this._writingDataChunks = !1, this.setBigEndian();
    }
    decode() {
      checkSignature(this);
      while (!this._end) {
        let length = this.readUint32(), type = this.readChars(4);
        this.decodeChunk(length, type);
      }
      return this.decodeImage(), this._png;
    }
    decodeApng() {
      checkSignature(this);
      while (!this._end) {
        let length = this.readUint32(), type = this.readChars(4);
        this.decodeApngChunk(length, type);
      }
      return this.decodeApngImage(), this._apng;
    }
    decodeChunk(length, type) {
      let offset = this.offset;
      switch (type) {
        case "IHDR":
          this.decodeIHDR();
          break;
        case "PLTE":
          this.decodePLTE(length);
          break;
        case "IDAT":
          this.decodeIDAT(length);
          break;
        case "IEND":
          this._end = !0;
          break;
        case "tRNS":
          this.decodetRNS(length);
          break;
        case "iCCP":
          this.decodeiCCP(length);
          break;
        case textChunkName:
          decodetEXt(this._png.text, this, length);
          break;
        case "pHYs":
          this.decodepHYs();
          break;
        default:
          this.skip(length);
          break;
      }
      if (this.offset - offset !== length)
        throw Error(`Length mismatch while decoding chunk ${type}`);
      if (this._checkCrc)
        checkCrc(this, length + 4, type);
      else
        this.skip(4);
    }
    decodeApngChunk(length, type) {
      let offset = this.offset;
      if (type !== "fdAT" && type !== "IDAT" && this._writingDataChunks)
        this.pushDataToFrame();
      switch (type) {
        case "acTL":
          this.decodeACTL();
          break;
        case "fcTL":
          this.decodeFCTL();
          break;
        case "fdAT":
          this.decodeFDAT(length);
          break;
        default:
          this.decodeChunk(length, type), this.offset = offset + length;
          break;
      }
      if (this.offset - offset !== length)
        throw Error(`Length mismatch while decoding chunk ${type}`);
      if (this._checkCrc)
        checkCrc(this, length + 4, type);
      else
        this.skip(4);
    }
    decodeIHDR() {
      let image = this._png;
      image.width = this.readUint32(), image.height = this.readUint32(), image.depth = checkBitDepth(this.readUint8());
      let colorType = this.readUint8();
      this._colorType = colorType;
      let channels;
      switch (colorType) {
        case ColorType.GREYSCALE:
          channels = 1;
          break;
        case ColorType.TRUECOLOUR:
          channels = 3;
          break;
        case ColorType.INDEXED_COLOUR:
          channels = 1;
          break;
        case ColorType.GREYSCALE_ALPHA:
          channels = 2;
          break;
        case ColorType.TRUECOLOUR_ALPHA:
          channels = 4;
          break;
        case ColorType.UNKNOWN:
        default:
          throw Error(`Unknown color type: ${colorType}`);
      }
      if (this._png.channels = channels, this._compressionMethod = this.readUint8(), this._compressionMethod !== CompressionMethod.DEFLATE)
        throw Error(`Unsupported compression method: ${this._compressionMethod}`);
      this._filterMethod = this.readUint8(), this._interlaceMethod = this.readUint8();
    }
    decodeACTL() {
      this._numberOfFrames = this.readUint32(), this._numberOfPlays = this.readUint32(), this._isAnimated = !0;
    }
    decodeFCTL() {
      let image = {
        sequenceNumber: this.readUint32(),
        width: this.readUint32(),
        height: this.readUint32(),
        xOffset: this.readUint32(),
        yOffset: this.readUint32(),
        delayNumber: this.readUint16(),
        delayDenominator: this.readUint16(),
        disposeOp: this.readUint8(),
        blendOp: this.readUint8(),
        data: new Uint8Array(0)
      };
      this._frames.push(image);
    }
    decodePLTE(length) {
      if (length % 3 !== 0)
        throw RangeError(`PLTE field length must be a multiple of 3. Got ${length}`);
      let l = length / 3;
      this._hasPalette = !0;
      let palette = [];
      this._palette = palette;
      for (let i = 0;i < l; i++)
        palette.push([this.readUint8(), this.readUint8(), this.readUint8()]);
    }
    decodeIDAT(length) {
      this._writingDataChunks = !0;
      let dataLength = length, dataOffset = this.offset + this.byteOffset;
      if (this._inflator.push(new Uint8Array(this.buffer, dataOffset, dataLength)), this._inflator.err)
        throw Error(`Error while decompressing the data: ${this._inflator.err}`);
      this.skip(length);
    }
    decodeFDAT(length) {
      this._writingDataChunks = !0;
      let dataLength = length, dataOffset = this.offset + this.byteOffset;
      if (dataOffset += 4, dataLength -= 4, this._inflator.push(new Uint8Array(this.buffer, dataOffset, dataLength)), this._inflator.err)
        throw Error(`Error while decompressing the data: ${this._inflator.err}`);
      this.skip(length);
    }
    decodetRNS(length) {
      switch (this._colorType) {
        case ColorType.GREYSCALE:
        case ColorType.TRUECOLOUR: {
          if (length % 2 !== 0)
            throw RangeError(`tRNS chunk length must be a multiple of 2. Got ${length}`);
          if (length / 2 > this._png.width * this._png.height)
            throw Error(`tRNS chunk contains more alpha values than there are pixels (${length / 2} vs ${this._png.width * this._png.height})`);
          this._hasTransparency = !0, this._transparency = new Uint16Array(length / 2);
          for (let i = 0;i < length / 2; i++)
            this._transparency[i] = this.readUint16();
          break;
        }
        case ColorType.INDEXED_COLOUR: {
          if (length > this._palette.length)
            throw Error(`tRNS chunk contains more alpha values than there are palette colors (${length} vs ${this._palette.length})`);
          let i = 0;
          for (;i < length; i++) {
            let alpha = this.readByte();
            this._palette[i].push(alpha);
          }
          for (;i < this._palette.length; i++)
            this._palette[i].push(255);
          break;
        }
        case ColorType.UNKNOWN:
        case ColorType.GREYSCALE_ALPHA:
        case ColorType.TRUECOLOUR_ALPHA:
        default:
          throw Error(`tRNS chunk is not supported for color type ${this._colorType}`);
      }
    }
    decodeiCCP(length) {
      let name = readKeyword(this), compressionMethod = this.readUint8();
      if (compressionMethod !== CompressionMethod.DEFLATE)
        throw Error(`Unsupported iCCP compression method: ${compressionMethod}`);
      let compressedProfile = this.readBytes(length - name.length - 2);
      this._png.iccEmbeddedProfile = {
        name,
        profile: inflate_1(compressedProfile)
      };
    }
    decodepHYs() {
      let ppuX = this.readUint32(), ppuY = this.readUint32(), unitSpecifier = this.readByte();
      this._png.resolution = { x: ppuX, y: ppuY, unit: unitSpecifier };
    }
    decodeApngImage() {
      this._apng.width = this._png.width, this._apng.height = this._png.height, this._apng.channels = this._png.channels, this._apng.depth = this._png.depth, this._apng.numberOfFrames = this._numberOfFrames, this._apng.numberOfPlays = this._numberOfPlays, this._apng.text = this._png.text, this._apng.resolution = this._png.resolution;
      for (let i = 0;i < this._numberOfFrames; i++) {
        let newFrame = {
          sequenceNumber: this._frames[i].sequenceNumber,
          delayNumber: this._frames[i].delayNumber,
          delayDenominator: this._frames[i].delayDenominator,
          data: this._apng.depth === 8 ? new Uint8Array(this._apng.width * this._apng.height * this._apng.channels) : new Uint16Array(this._apng.width * this._apng.height * this._apng.channels)
        }, frame = this._frames.at(i);
        if (frame) {
          if (frame.data = decodeInterlaceNull({
            data: frame.data,
            width: frame.width,
            height: frame.height,
            channels: this._apng.channels,
            depth: this._apng.depth
          }), this._hasPalette)
            this._apng.palette = this._palette;
          if (this._hasTransparency)
            this._apng.transparency = this._transparency;
          if (i === 0 || frame.xOffset === 0 && frame.yOffset === 0 && frame.width === this._png.width && frame.height === this._png.height)
            newFrame.data = frame.data;
          else {
            let prevFrame = this._apng.frames.at(i - 1);
            this.disposeFrame(frame, prevFrame, newFrame), this.addFrameDataToCanvas(newFrame, frame);
          }
          this._apng.frames.push(newFrame);
        }
      }
      return this._apng;
    }
    disposeFrame(frame, prevFrame, imageFrame) {
      switch (frame.disposeOp) {
        case DisposeOpType.NONE:
          break;
        case DisposeOpType.BACKGROUND:
          for (let row = 0;row < this._png.height; row++)
            for (let col = 0;col < this._png.width; col++) {
              let index = (row * frame.width + col) * this._png.channels;
              for (let channel = 0;channel < this._png.channels; channel++)
                imageFrame.data[index + channel] = 0;
            }
          break;
        case DisposeOpType.PREVIOUS:
          imageFrame.data.set(prevFrame.data);
          break;
        default:
          throw Error("Unknown disposeOp");
      }
    }
    addFrameDataToCanvas(imageFrame, frame) {
      let maxValue = 1 << this._png.depth, calculatePixelIndices = (row, col) => {
        let index = ((row + frame.yOffset) * this._png.width + frame.xOffset + col) * this._png.channels, frameIndex = (row * frame.width + col) * this._png.channels;
        return { index, frameIndex };
      };
      switch (frame.blendOp) {
        case BlendOpType.SOURCE:
          for (let row = 0;row < frame.height; row++)
            for (let col = 0;col < frame.width; col++) {
              let { index, frameIndex } = calculatePixelIndices(row, col);
              for (let channel = 0;channel < this._png.channels; channel++)
                imageFrame.data[index + channel] = frame.data[frameIndex + channel];
            }
          break;
        case BlendOpType.OVER:
          for (let row = 0;row < frame.height; row++)
            for (let col = 0;col < frame.width; col++) {
              let { index, frameIndex } = calculatePixelIndices(row, col);
              for (let channel = 0;channel < this._png.channels; channel++) {
                let sourceAlpha = frame.data[frameIndex + this._png.channels - 1] / maxValue, foregroundValue = channel % (this._png.channels - 1) === 0 ? 1 : frame.data[frameIndex + channel], value = Math.floor(sourceAlpha * foregroundValue + (1 - sourceAlpha) * imageFrame.data[index + channel]);
                imageFrame.data[index + channel] += value;
              }
            }
          break;
        default:
          throw Error("Unknown blendOp");
      }
    }
    decodeImage() {
      if (this._inflator.err)
        throw Error(`Error while decompressing the data: ${this._inflator.err}`);
      let data = this._isAnimated ? (this._frames?.at(0)).data : this._inflator.result;
      if (this._filterMethod !== FilterMethod.ADAPTIVE)
        throw Error(`Filter method ${this._filterMethod} not supported`);
      if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
        this._png.data = decodeInterlaceNull({
          data,
          width: this._png.width,
          height: this._png.height,
          channels: this._png.channels,
          depth: this._png.depth
        });
      else if (this._interlaceMethod === InterlaceMethod.ADAM7)
        this._png.data = decodeInterlaceAdam7({
          data,
          width: this._png.width,
          height: this._png.height,
          channels: this._png.channels,
          depth: this._png.depth
        });
      else
        throw Error(`Interlace method ${this._interlaceMethod} not supported`);
      if (this._hasPalette)
        this._png.palette = this._palette;
      if (this._hasTransparency)
        this._png.transparency = this._transparency;
    }
    pushDataToFrame() {
      let result = this._inflator.result, lastFrame = this._frames.at(-1);
      if (lastFrame)
        lastFrame.data = result;
      else
        this._frames.push({
          sequenceNumber: 0,
          width: this._png.width,
          height: this._png.height,
          xOffset: 0,
          yOffset: 0,
          delayNumber: 0,
          delayDenominator: 0,
          disposeOp: DisposeOpType.NONE,
          blendOp: BlendOpType.SOURCE,
          data: result
        });
      this._inflator = new Inflate_1, this._writingDataChunks = !1;
    }
  }
  function checkBitDepth(value) {
    if (value !== 1 && value !== 2 && value !== 4 && value !== 8 && value !== 16)
      throw Error(`invalid bit depth: ${value}`);
    return value;
  }

  // node_modules/fast-png/lib-esm/PngEncoder.js
  var defaultZlibOptions = {
    level: 3
  };

  class PngEncoder extends IOBuffer {
    _png;
    _zlibOptions;
    _colorType;
    _interlaceMethod;
    constructor(data, options = {}) {
      super();
      this._colorType = ColorType.UNKNOWN, this._zlibOptions = { ...defaultZlibOptions, ...options.zlib }, this._png = this._checkData(data), this._interlaceMethod = (options.interlace === "Adam7" ? InterlaceMethod.ADAM7 : InterlaceMethod.NO_INTERLACE) ?? InterlaceMethod.NO_INTERLACE, this.setBigEndian();
    }
    encode() {
      if (writeSignature(this), this.encodeIHDR(), this._png.palette) {
        if (this.encodePLTE(), this._png.palette[0].length === 4)
          this.encodeTRNS();
      }
      if (this.encodeData(), this._png.text)
        for (let [keyword, text] of Object.entries(this._png.text))
          encodetEXt(this, keyword, text);
      return this.encodeIEND(), this.toArray();
    }
    encodeIHDR() {
      this.writeUint32(13), this.writeChars("IHDR"), this.writeUint32(this._png.width), this.writeUint32(this._png.height), this.writeByte(this._png.depth), this.writeByte(this._colorType), this.writeByte(CompressionMethod.DEFLATE), this.writeByte(FilterMethod.ADAPTIVE), this.writeByte(this._interlaceMethod), writeCrc(this, 17);
    }
    encodeIEND() {
      this.writeUint32(0), this.writeChars("IEND"), writeCrc(this, 4);
    }
    encodePLTE() {
      let paletteLength = this._png.palette?.length * 3;
      this.writeUint32(paletteLength), this.writeChars("PLTE");
      for (let color of this._png.palette)
        this.writeByte(color[0]), this.writeByte(color[1]), this.writeByte(color[2]);
      writeCrc(this, 4 + paletteLength);
    }
    encodeTRNS() {
      let alpha = this._png.palette.filter((color) => color.at(-1) !== 255);
      this.writeUint32(alpha.length), this.writeChars("tRNS");
      for (let el of alpha)
        this.writeByte(el.at(-1));
      writeCrc(this, 4 + alpha.length);
    }
    encodeIDAT(data) {
      this.writeUint32(data.length), this.writeChars("IDAT"), this.writeBytes(data), writeCrc(this, data.length + 4);
    }
    encodeData() {
      let { width, height, channels, depth, data } = this._png, slotsPerLine = depth <= 8 ? Math.ceil(width * depth / 8) * channels : Math.ceil(width * depth / 8 * channels / 2), newData = new IOBuffer().setBigEndian(), offset = 0;
      if (this._interlaceMethod === InterlaceMethod.NO_INTERLACE)
        for (let i = 0;i < height; i++)
          if (newData.writeByte(0), depth === 16)
            offset = writeDataUint16(data, newData, slotsPerLine, offset);
          else
            offset = writeDataBytes(data, newData, slotsPerLine, offset);
      else if (this._interlaceMethod === InterlaceMethod.ADAM7)
        offset = writeDataInterlaced(this._png, data, newData, offset);
      let buffer = newData.toArray(), compressed = deflate_1(buffer, this._zlibOptions);
      this.encodeIDAT(compressed);
    }
    _checkData(data) {
      let { colorType, channels, depth } = getColorType(data, data.palette), png = {
        width: checkInteger(data.width, "width"),
        height: checkInteger(data.height, "height"),
        channels,
        data: data.data,
        depth,
        text: data.text,
        palette: data.palette
      };
      this._colorType = colorType;
      let expectedSize = depth < 8 ? Math.ceil(png.width * depth / 8) * png.height * channels : png.width * png.height * channels;
      if (png.data.length !== expectedSize)
        throw RangeError(`wrong data size. Found ${png.data.length}, expected ${expectedSize}`);
      return png;
    }
  }
  function checkInteger(value, name) {
    if (Number.isInteger(value) && value > 0)
      return value;
    throw TypeError(`${name} must be a positive integer`);
  }
  function getColorType(data, palette) {
    let { channels = 4, depth = 8 } = data;
    if (channels !== 4 && channels !== 3 && channels !== 2 && channels !== 1)
      throw RangeError(`unsupported number of channels: ${channels}`);
    let returnValue = {
      channels,
      depth,
      colorType: ColorType.UNKNOWN
    };
    switch (channels) {
      case 4:
        returnValue.colorType = ColorType.TRUECOLOUR_ALPHA;
        break;
      case 3:
        returnValue.colorType = ColorType.TRUECOLOUR;
        break;
      case 1:
        if (palette)
          returnValue.colorType = ColorType.INDEXED_COLOUR;
        else
          returnValue.colorType = ColorType.GREYSCALE;
        break;
      case 2:
        returnValue.colorType = ColorType.GREYSCALE_ALPHA;
        break;
      default:
        throw Error("unsupported number of channels");
    }
    return returnValue;
  }
  function writeDataBytes(data, newData, slotsPerLine, offset) {
    for (let j = 0;j < slotsPerLine; j++)
      newData.writeByte(data[offset++]);
    return offset;
  }
  function writeDataInterlaced(imageData, data, newData, offset) {
    let passes = [
      { x: 0, y: 0, xStep: 8, yStep: 8 },
      { x: 4, y: 0, xStep: 8, yStep: 8 },
      { x: 0, y: 4, xStep: 4, yStep: 8 },
      { x: 2, y: 0, xStep: 4, yStep: 4 },
      { x: 0, y: 2, xStep: 2, yStep: 4 },
      { x: 1, y: 0, xStep: 2, yStep: 2 },
      { x: 0, y: 1, xStep: 1, yStep: 2 }
    ], { width, height, channels, depth } = imageData, pixelSize = 0;
    if (depth === 16)
      pixelSize = channels * depth / 8 / 2;
    else
      pixelSize = channels * depth / 8;
    for (let passIndex = 0;passIndex < 7; passIndex++) {
      let pass = passes[passIndex], passWidth = Math.floor((width - pass.x + pass.xStep - 1) / pass.xStep), passHeight = Math.floor((height - pass.y + pass.yStep - 1) / pass.yStep);
      if (passWidth <= 0 || passHeight <= 0)
        continue;
      let passLineBytes = passWidth * pixelSize;
      for (let y = 0;y < passHeight; y++) {
        let imageY = pass.y + y * pass.yStep, rawScanline = depth <= 8 ? new Uint8Array(passLineBytes) : new Uint16Array(passLineBytes), rawOffset = 0;
        for (let x = 0;x < passWidth; x++) {
          let imageX = pass.x + x * pass.xStep;
          if (imageX < width && imageY < height) {
            let srcPos = (imageY * width + imageX) * pixelSize;
            for (let i = 0;i < pixelSize; i++)
              rawScanline[rawOffset++] = data[srcPos + i];
          }
        }
        if (newData.writeByte(0), depth === 8)
          newData.writeBytes(rawScanline);
        else if (depth === 16)
          for (let value of rawScanline)
            newData.writeByte(value >> 8 & 255), newData.writeByte(value & 255);
      }
    }
    return offset;
  }
  function writeDataUint16(data, newData, slotsPerLine, offset) {
    for (let j = 0;j < slotsPerLine; j++)
      newData.writeUint16(data[offset++]);
    return offset;
  }
  // node_modules/fast-png/lib-esm/types.js
  var ResolutionUnitSpecifier;
  (function(ResolutionUnitSpecifier) {
    ResolutionUnitSpecifier[ResolutionUnitSpecifier.UNKNOWN = 0] = "UNKNOWN", ResolutionUnitSpecifier[ResolutionUnitSpecifier.METRE = 1] = "METRE";
  })(ResolutionUnitSpecifier || (ResolutionUnitSpecifier = {}));

  // node_modules/fast-png/lib-esm/index.js
  function decodePng(data, options) {
    return new PngDecoder(data, options).decode();
  }
  function encodePng(png, options) {
    return new PngEncoder(png, options).encode();
  }

  // kit/image.js
  var import_omggif = __toESM(require_omggif(), 1);
  function checkSize(width, height) {
    if (!width || !height)
      throw Error("that picture is empty");
    if (width * height > 2000000)
      throw Error("that picture is " + width + " x " + height + ", more than the 2 million pixels this plugin can hold at once; use a smaller one");
  }
  function readSheet(bytes) {
    if (bytes[0] === 71) {
      let gif = new import_omggif.GifReader(bytes), { width, height } = gif;
      checkSize(width, height);
      let data = new Uint8Array(width * height * 4);
      return gif.decodeAndBlitFrameRGBA(0, data), { width, height, data };
    }
    let header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    checkSize(header.getUint32(16), header.getUint32(20));
    let { width, height, channels, depth, data, palette } = decodePng(bytes);
    if (channels === 4 && depth === 8)
      return { width, height, data };
    let output = new Uint8Array(width * height * 4);
    for (let i = 0;i < width * height; i++) {
      let at = i * channels;
      if (palette) {
        let index = depth === 8 ? data[i] : data[i * depth >> 3] >> 8 - depth - i * depth % 8 & (1 << depth) - 1, [r, g, b, a = 255] = palette[index];
        output.set([r, g, b, a], i * 4);
        continue;
      }
      let scale = depth === 16 ? 256 : 1;
      output[i * 4] = data[at] / scale, output[i * 4 + 1] = data[at + (channels >= 3 ? 1 : 0)] / scale, output[i * 4 + 2] = data[at + (channels >= 3 ? 2 : 0)] / scale, output[i * 4 + 3] = channels % 2 ? 255 : data[at + channels - 1] / scale;
    }
    return { width, height, data: output };
  }
  // packages/oneko/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.oneko",
    name: "Oneko",
    version: "1.0.2",
    description: "The classic Neko cat from oneko.js, 1:1: it runs after your pointer, startles, scratches, gets tired and falls asleep, with the original sprites at 10 frames a second. Pick from 66 cats, dogs and others, or your own sheet. Clicks go straight through it. A port of Vencord's oneko. Sprites: Neko by Masayuki Koba and oneko by Tatsuya Kato; Sakura and Tomoyo skins from Cardcaptor Sakura (CLAMP), drawn by Kiichiroh Mukose and Akihiro Kayama.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/oneko",
    source: "https://github.com/yapfast/plugins/tree/main/packages/oneko",
    script: "plugin.js",
    limits: {
      memory_pages: 96
    },
    activation: {
      on: [
        "startup"
      ]
    },
    permissions: {
      capabilities: [
        "overlay",
        "storage"
      ]
    },
    assets: {
      neko: "oneko.gif",
      tora: "sheets/tora.png",
      dog: "sheets/dog.png",
      kuroneko: "sheets/kuroneko.png",
      custom: "sheets/custom.png",
      "atlas-unix": "sheets/atlas-unix.png",
      "atlas-spicetify": "sheets/atlas-spicetify.png",
      "atlas-nekots": "sheets/atlas-nekots.png",
      "atlas-onekodb": "sheets/atlas-onekodb.png"
    },
    settings: [
      {
        key: "size",
        type: "integer",
        label: "Size",
        description: "Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.",
        default: 32,
        min: 16,
        max: 128
      },
      {
        key: "speed",
        type: "integer",
        label: "Speed",
        description: "Pixels a tick. 10 is the original (nekoSpeed).",
        default: 10,
        min: 1,
        max: 100
      },
      {
        key: "fps",
        type: "integer",
        label: "Fps",
        description: "Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.",
        default: 10,
        min: 1,
        max: 60
      },
      {
        key: "fur_color",
        type: "string",
        label: "Fur Color",
        description: "Fur hex color for Oneko",
        default: "#ffffff",
        max_length: 7,
        pattern: "^#[0-9a-fA-F]{6}$",
        pattern_message: "A colour as #rrggbb"
      },
      {
        key: "outline_color",
        type: "string",
        label: "Outline Color",
        description: "Outline hex color for Oneko",
        default: "#000000",
        max_length: 7,
        pattern: "^#[0-9a-fA-F]{6}$",
        pattern_message: "A colour as #rrggbb"
      },
      {
        key: "pet",
        type: "bool",
        label: "Petting",
        description: "It can be petted: it takes clicks on itself.",
        default: !1
      }
    ]
  };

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

  // kit/text.js
  function colour(text) {
    try {
      let hex = requireValue(strip_prefix(text.trim(), "#")), full7;
      {
        let value8 = len(hex);
        if (value8 === 3)
          full7 = joinText(chars(hex).flat_map((c) => [c, c]));
        else if (value8 === 6)
          full7 = hex;
        else
          return;
      }
      return ok(from_str_radix(full7, 16));
    } catch (error) {
      return propagate(error);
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
  function heading(text4) {
    return cell("heading", text4);
  }
  function input(id, placeholder, value) {
    return { kind: "input", id, text: clip(placeholder, 64), value };
  }
  function number(id, text15, value, min, max, step) {
    return {
      kind: "number",
      id,
      text: clip(text15, 64),
      value: number_text(value),
      min,
      max,
      step
    };
  }
  function color(id, value) {
    return { kind: "color", id, value: hex_colour(value) ?? "" };
  }
  function color_setting(label, description, id, value) {
    return setting(label, description, color(id, value));
  }
  function hex_colour(text17) {
    if (typeof text17 !== "string")
      return;
    try {
      let digits = requireValue(strip_prefix(text17.trim(), "#"));
      if (!bytes(digits).all((byte) => is_ascii_hexdigit(byte)))
        return;
      return map(colour(text17), (rgb) => `#${format(rgb, "06x")}`);
    } catch (error) {
      return propagate(error);
    }
  }
  function number_text(value) {
    if (equal(fract(value), 0) && Math.abs(value) < 9000000000000000)
      return `${integer(value)}`;
    else
      return to_string(value);
  }
  function grid(columns, cells) {
    return { kind: "grid", columns: clamp(columns, 1, 8), cells: collect(iter(cells)) };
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
  function switch_(id, label, description, on) {
    return { kind: "toggle", id, text: clip(label, 200), description: clip(description, 600), checked: on };
  }
  function empty_state(icon, title40, description) {
    return { kind: "empty", icon, text: clip(title40, 200), description: clip(description, 600) };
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

  // packages/oneko/sheets/variants.json
  var variants_default = `{
 "groups": [
  {
   "group": "unix",
   "title": "Unix oneko",
   "asset": "atlas-unix",
   "variants": [
    {
     "key": "unix.bsd",
     "name": "BSD daemon",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "unix.sakura",
     "name": "Sakura",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "unix.tomoyo",
     "name": "Tomoyo",
     "at": [
      512,
      0
     ]
    }
   ]
  },
  {
   "group": "spicetify",
   "title": "spicetify-oneko",
   "asset": "atlas-spicetify",
   "variants": [
    {
     "key": "spicetify.maia",
     "name": "Maia",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "spicetify.vaporwave",
     "name": "Vaporwave",
     "at": [
      256,
      0
     ]
    }
   ]
  },
  {
   "group": "nekots",
   "title": "neko-ts",
   "asset": "atlas-nekots",
   "variants": [
    {
     "key": "nekots.ace",
     "name": "Ace",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "nekots.air",
     "name": "Air",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "nekots.black",
     "name": "Black",
     "at": [
      512,
      0
     ]
    },
    {
     "key": "nekots.blue",
     "name": "Blue",
     "at": [
      768,
      0
     ]
    },
    {
     "key": "nekots.calico",
     "name": "Calico",
     "at": [
      1024,
      0
     ]
    },
    {
     "key": "nekots.colourful",
     "name": "Colourful",
     "at": [
      1280,
      0
     ]
    },
    {
     "key": "nekots.dave",
     "name": "Dave",
     "at": [
      1536,
      0
     ]
    },
    {
     "key": "nekots.dog",
     "name": "Dog",
     "at": [
      1792,
      0
     ]
    },
    {
     "key": "nekots.earth",
     "name": "Earth",
     "at": [
      0,
      128
     ]
    },
    {
     "key": "nekots.fancy",
     "name": "Fancy",
     "at": [
      256,
      128
     ]
    },
    {
     "key": "nekots.fire",
     "name": "Fire",
     "at": [
      512,
      128
     ]
    },
    {
     "key": "nekots.ghetto",
     "name": "Ghetto",
     "at": [
      768,
      128
     ]
    },
    {
     "key": "nekots.ghost",
     "name": "Ghost",
     "at": [
      1024,
      128
     ]
    },
    {
     "key": "nekots.jess",
     "name": "Jess",
     "at": [
      1280,
      128
     ]
    },
    {
     "key": "nekots.lucky",
     "name": "Lucky",
     "at": [
      1536,
      128
     ]
    },
    {
     "key": "nekots.lucy",
     "name": "Lucy",
     "at": [
      1792,
      128
     ]
    },
    {
     "key": "nekots.marmalade",
     "name": "Marmalade",
     "at": [
      0,
      256
     ]
    },
    {
     "key": "nekots.mermaid",
     "name": "Mermaid",
     "at": [
      256,
      256
     ]
    },
    {
     "key": "nekots.mike",
     "name": "Mike",
     "at": [
      512,
      256
     ]
    },
    {
     "key": "nekots.moka",
     "name": "Moka",
     "at": [
      768,
      256
     ]
    },
    {
     "key": "nekots.neko",
     "name": "Neko",
     "at": [
      1024,
      256
     ]
    },
    {
     "key": "nekots.neon",
     "name": "Neon",
     "at": [
      1280,
      256
     ]
    },
    {
     "key": "nekots.orange",
     "name": "Orange",
     "at": [
      1536,
      256
     ]
    },
    {
     "key": "nekots.peach",
     "name": "Peach",
     "at": [
      1792,
      256
     ]
    },
    {
     "key": "nekots.pink",
     "name": "Pink",
     "at": [
      0,
      384
     ]
    },
    {
     "key": "nekots.rainbow",
     "name": "Rainbow",
     "at": [
      256,
      384
     ]
    },
    {
     "key": "nekots.robot",
     "name": "Robot",
     "at": [
      512,
      384
     ]
    },
    {
     "key": "nekots.royal",
     "name": "Royal",
     "at": [
      768,
      384
     ]
    },
    {
     "key": "nekots.silversky",
     "name": "Silversky",
     "at": [
      1024,
      384
     ]
    },
    {
     "key": "nekots.socks",
     "name": "Socks",
     "at": [
      1280,
      384
     ]
    },
    {
     "key": "nekots.spirit",
     "name": "Spirit",
     "at": [
      1536,
      384
     ]
    },
    {
     "key": "nekots.tabby",
     "name": "Tabby",
     "at": [
      1792,
      384
     ]
    },
    {
     "key": "nekots.usa",
     "name": "Usa",
     "at": [
      0,
      512
     ]
    },
    {
     "key": "nekots.valentine",
     "name": "Valentine",
     "at": [
      256,
      512
     ]
    },
    {
     "key": "nekots.water",
     "name": "Water",
     "at": [
      512,
      512
     ]
    }
   ]
  },
  {
   "group": "onekodb",
   "title": "oneko_db",
   "asset": "atlas-onekodb",
   "variants": [
    {
     "key": "onekodb.ace",
     "name": "Ace",
     "at": [
      0,
      0
     ]
    },
    {
     "key": "onekodb.black",
     "name": "Black",
     "at": [
      256,
      0
     ]
    },
    {
     "key": "onekodb.bunny",
     "name": "Bunny",
     "at": [
      512,
      0
     ]
    },
    {
     "key": "onekodb.calico",
     "name": "Calico",
     "at": [
      768,
      0
     ]
    },
    {
     "key": "onekodb.default",
     "name": "Default",
     "at": [
      1024,
      0
     ]
    },
    {
     "key": "onekodb.eevee",
     "name": "Eevee",
     "at": [
      1280,
      0
     ]
    },
    {
     "key": "onekodb.esmeralda",
     "name": "Esmeralda",
     "at": [
      1536,
      0
     ]
    },
    {
     "key": "onekodb.fox",
     "name": "Fox",
     "at": [
      1792,
      0
     ]
    },
    {
     "key": "onekodb.ghost",
     "name": "Ghost",
     "at": [
      0,
      128
     ]
    },
    {
     "key": "onekodb.gray",
     "name": "Gray",
     "at": [
      256,
      128
     ]
    },
    {
     "key": "onekodb.jess",
     "name": "Jess",
     "at": [
      512,
      128
     ]
    },
    {
     "key": "onekodb.kina",
     "name": "Kina",
     "at": [
      768,
      128
     ]
    },
    {
     "key": "onekodb.lucy",
     "name": "Lucy",
     "at": [
      1024,
      128
     ]
    },
    {
     "key": "onekodb.maia",
     "name": "Maia",
     "at": [
      1280,
      128
     ]
    },
    {
     "key": "onekodb.maria",
     "name": "Maria",
     "at": [
      1536,
      128
     ]
    },
    {
     "key": "onekodb.mike",
     "name": "Mike",
     "at": [
      1792,
      128
     ]
    },
    {
     "key": "onekodb.silver",
     "name": "Silver",
     "at": [
      0,
      256
     ]
    },
    {
     "key": "onekodb.silversky",
     "name": "Silversky",
     "at": [
      256,
      256
     ]
    },
    {
     "key": "onekodb.snuupy",
     "name": "Snuupy",
     "at": [
      512,
      256
     ]
    },
    {
     "key": "onekodb.spirit",
     "name": "Spirit",
     "at": [
      768,
      256
     ]
    },
    {
     "key": "onekodb.tora",
     "name": "Tora",
     "at": [
      1024,
      256
     ]
    },
    {
     "key": "onekodb.valentine",
     "name": "Valentine",
     "at": [
      1280,
      256
     ]
    }
   ]
  }
 ]
}
`;

  // packages/oneko/main.js
  function catalogue() {
    let out = [["Classic", collect(map(iter([
      ["classic.neko", "Neko", "asset:oneko.gif"],
      ["classic.tora", "Tora", "asset:sheets/tora.png"],
      ["classic.dog", "Dog", "asset:sheets/dog.png"],
      ["classic.kuroneko", "Kuroneko", "asset:sheets/kuroneko.png"],
      ["custom", "Your own", "asset:sheets/custom.png"]
    ]), (arg1) => {
      let key = arg1[0], name = arg1[1], src = arg1[2];
      return Object.assign(new Variant, {
        key,
        name,
        src,
        origin: [0, 0],
        source: "Classic"
      });
    }))]], index = json(variants_default) ?? void 0;
    for (let item2 of items(iter(as_array(index?.groups)))) {
      let group = item2, title = as_str(group?.title) ?? "", src = `asset:sheets/${as_str(group?.asset) ?? ""}.png`, variants = collect(map(iter(as_array(group?.variants)), (variant) => Object.assign(new Variant, {
        key: as_str(variant?.key) ?? "",
        name: as_str(variant?.name) ?? "",
        src: clone(src),
        origin: [
          integer(as_u64(variant?.at[0]) ?? 0),
          integer(as_u64(variant?.at[1]) ?? 0)
        ],
        source: clone(title)
      })));
      out = append(out, [title, variants]);
    }
    return out;
  }
  function packed(key) {
    try {
      let index = requireValue(ok(json(variants_default)));
      for (let item3 of items(requireValue(as_array(index?.groups)))) {
        let group = item3;
        for (let item4 of items(requireValue(as_array(group?.variants)))) {
          let variant = item4;
          if (equal(variant?.key, key)) {
            let at = variant?.at;
            return [
              requireValue(as_str(group?.asset)),
              integer(requireValue(as_u64(at[0]))),
              integer(requireValue(as_u64(at[1])))
            ];
          }
        }
      }
      return;
    } catch (error) {
      return propagate(error);
    }
  }
  function tick_ms(fps) {
    return 1000 / integer(clamp(fps, 1, 60));
  }
  function sprites(name) {
    let value5 = name;
    if (value5 === "idle")
      return [[-3, -3]];
    else if (value5 === "alert")
      return [[-7, -3]];
    else if (value5 === "scratchSelf")
      return [
        [-5, 0],
        [-6, 0],
        [-7, 0]
      ];
    else if (value5 === "scratchWallN")
      return [
        [0, 0],
        [0, -1]
      ];
    else if (value5 === "scratchWallS")
      return [
        [-7, -1],
        [-6, -2]
      ];
    else if (value5 === "scratchWallE")
      return [
        [-2, -2],
        [-2, -3]
      ];
    else if (value5 === "scratchWallW")
      return [
        [-4, 0],
        [-4, -1]
      ];
    else if (value5 === "tired")
      return [[-3, -2]];
    else if (value5 === "sleeping")
      return [
        [-2, 0],
        [-2, -1]
      ];
    else if (value5 === "N")
      return [
        [-1, -2],
        [-1, -3]
      ];
    else if (value5 === "NE")
      return [
        [0, -2],
        [0, -3]
      ];
    else if (value5 === "E")
      return [
        [-3, 0],
        [-3, -1]
      ];
    else if (value5 === "SE")
      return [
        [-5, -1],
        [-5, -2]
      ];
    else if (value5 === "S")
      return [
        [-6, -3],
        [-7, -2]
      ];
    else if (value5 === "SW")
      return [
        [-5, -3],
        [-6, -1]
      ];
    else if (value5 === "W")
      return [
        [-4, -2],
        [-4, -3]
      ];
    else if (value5 === "NW")
      return [
        [-1, 0],
        [-1, -1]
      ];
    else
      return [[-3, -3]];
  }
  function sheet_size(bytes) {
    try {
      if (starts_with(bytes, [137, 80, 78, 71, 13, 10, 26, 10]) && len(bytes) >= 24) {
        let width = from_be_bytes(requireValue(ok(bytes.slice(16, 20)))), height = from_be_bytes(requireValue(ok(bytes.slice(20, 24))));
        return [width, height];
      }
      if ((starts_with(bytes, bytesArray("GIF87a")) || starts_with(bytes, bytesArray("GIF89a"))) && len(bytes) >= 10) {
        let width = integer(from_le_bytes([bytes[6], bytes[7]])), height = integer(from_le_bytes([bytes[8], bytes[9]]));
        return [width, height];
      }
      return;
    } catch (error) {
      return propagate(error);
    }
  }
  function rgb(hex) {
    try {
      let hex6 = requireValue(hex_colour(hex)), n = requireValue(ok(from_str_radix(hex6.slice(1, void 0), 16)));
      return [integer(n >> 16), n >> 8 & 255, n & 255];
    } catch (error) {
      return propagate(error);
    }
  }
  function recoloured(bytes, [left, top], fur, outline) {
    try {
      let sheet = readSheet(new Uint8Array(bytes)), data = new Uint8Array(131072);
      for (let y = 0;y < 128 && y + top < sheet.height; y++)
        for (let x = 0;x < 256 && x + left < sheet.width; x++) {
          let i = 4 * ((y + top) * sheet.width + left + x), j = 4 * (y * 256 + x), r = sheet.data[i], g = sheet.data[i + 1], b = sheet.data[i + 2];
          data.set(r === g && g === b && r === 255 ? fur : r === g && g === b && !r ? outline : [r, g, b], j), data[j + 3] = sheet.data[i + 3];
        }
      return encodePng({ data, width: 256, height: 128, channels: 4 });
    } catch (e) {
      log_warn("Sheet conversion failed: " + e.message);
      return;
    }
  }

  class Variant {
    key = "";
    name = "";
    src = "";
    origin = [];
    source = "";
  }

  class Random {
    constructor(value) {
      this[0] = value;
    }
    static new_(seed) {
      return new Random(BigInt(seed) | 1n);
    }
    $next() {
      let x = this[0];
      return x = BigInt.asUintN(64, x ^ x << 13n), x ^= x >> 7n, this[0] = BigInt.asUintN(64, x ^ x << 17n), Number(this[0] >> 11n) / 9007199254740992;
    }
  }

  class Neko {
    x = 0;
    y = 0;
    mouse_x = 0;
    mouse_y = 0;
    frame_count = 0;
    idle_time = 0;
    idle_animation = void 0;
    idle_animation_frame = 0;
    sprite = [];
    speed = 0;
    random = new Random;
    static new_(seed, speed) {
      return Object.assign(new Neko, {
        x: 32,
        y: 32,
        mouse_x: 0,
        mouse_y: 0,
        frame_count: 0,
        idle_time: 0,
        idle_animation: void 0,
        idle_animation_frame: 0,
        sprite: [0, 0],
        speed,
        random: Random.new_(seed)
      });
    }
    $set_sprite(name, frame) {
      let set = sprites(name);
      this.sprite = set[integer(frame % integer(len(set)))];
    }
    $reset_idle_animation() {
      this.idle_animation = void 0, this.idle_animation_frame = 0;
    }
    $idle(width, height) {
      if (this.idle_time += 1, this.idle_time > 10 && equal(Math.floor(this.random.$next() * 200), 0) && this.idle_animation == null) {
        let available = ["sleeping", "scratchSelf"];
        if (this.x < 32)
          available = append(available, "scratchWallW");
        if (this.y < 32)
          available = append(available, "scratchWallN");
        if (this.x > width - 32)
          available = append(available, "scratchWallE");
        if (this.y > height - 32)
          available = append(available, "scratchWallS");
        let pick = integer(Math.floor(this.random.$next() * len(available)));
        this.idle_animation = available[Math.min(pick, len(available) - 1)];
      }
      {
        let value25 = this.idle_animation;
        if (value25 != null && value25 === "sleeping") {
          if (this.idle_animation_frame < 8)
            this.$set_sprite("tired", 0);
          else if (this.$set_sprite("sleeping", Math.trunc(this.idle_animation_frame / 4)), this.idle_animation_frame > 192)
            this.$reset_idle_animation();
        } else if (value25 != null) {
          let animation = value25;
          if (this.$set_sprite(animation, this.idle_animation_frame), this.idle_animation_frame > 9)
            this.$reset_idle_animation();
        } else if (value25 == null) {
          this.$set_sprite("idle", 0);
          return;
        }
      }
      this.idle_animation_frame += 1;
    }
    $frame(width, height) {
      this.frame_count += 1;
      let diff_x = this.x - this.mouse_x, diff_y = this.y - this.mouse_y, distance = Math.sqrt(diff_x * diff_x + diff_y * diff_y);
      if (distance < this.speed || distance < 48) {
        this.$idle(width, height);
        return;
      }
      if (this.idle_animation = void 0, this.idle_animation_frame = 0, this.idle_time > 1) {
        this.$set_sprite("alert", 0), this.idle_time = Math.min(this.idle_time, 7), this.idle_time -= 1;
        return;
      }
      let direction = "";
      if (diff_y / distance > 0.5)
        direction = append(direction, "N");
      if (diff_y / distance < -0.5)
        direction = append(direction, "S");
      if (diff_x / distance > 0.5)
        direction = append(direction, "W");
      if (diff_x / distance < -0.5)
        direction = append(direction, "E");
      let frame = this.frame_count;
      this.$set_sprite(direction, frame), this.x -= diff_x / distance * this.speed, this.y -= diff_y / distance * this.speed, this.x = Math.min(Math.max(this.x, 16), width - 16), this.y = Math.min(Math.max(this.y, 16), height - 16);
    }
    $asleep() {
      return equal(this.idle_animation, "sleeping") && this.idle_animation_frame >= 8;
    }
  }

  class Oneko {
    host = new Host;
    sheet = "";
    origin = [];
    group = void 0;
    search = "";
    neko = void 0;
    due_ms = void 0;
    held = void 0;
    wanted = void 0;
    $size() {
      return clamp(this.host.integer("size"), 16, 128);
    }
    $speed() {
      return clamp(this.host.integer("speed"), 1, 100);
    }
    $fps() {
      return clamp(this.host.integer("fps"), 1, 60);
    }
    $pet() {
      return this.host.boolean("pet");
    }
    $chosen() {
      return otherwise(this.host.get("picked"), () => "classic.neko");
    }
    $choose_sheet() {
      this.$base_sheet(), this.$recolour();
    }
    $recolour() {
      let fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255], outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0];
      if (equal(fur, [255, 255, 255]) && equal(outline, [0, 0, 0])) {
        this.wanted = void 0;
        return;
      }
      let made_from = `${this.sheet}|${this.origin[0]}|${this.origin[1]}|${format(fur, "?")}|${format(outline, "?")}`;
      {
        let value26, from, image;
        if ((value26 = this.held, value26 != null) && (from = value26[0], !0) && (image = value26[1], !0) && equal(from, made_from)) {
          this.sheet = clone(image), this.origin = [0, 0];
          return;
        }
      }
      this.wanted = clone(made_from);
      let sheet = clone(this.sheet);
      {
        let answer = this.host.ask("assets.get", { name: sheet }, `sheet:${made_from}`);
        if (answer != null)
          this.$reply(`sheet:${made_from}`, answer);
      }
    }
    $reply(tag, answer) {
      let value28 = answer;
      if (!has(value28, "ok"))
        return;
      let value = value28.ok;
      {
        let made_from = strip_prefix(tag, "sheet:");
        if (made_from != null) {
          if (!equal(this.wanted, made_from))
            return;
          let fur = rgb(this.host.string("fur_color")) ?? [255, 255, 255], outline = rgb(this.host.string("outline_color")) ?? [0, 0, 0], value30 = and_then(as_str(value?.bytes_base64), base64_decode);
          if (value30 == null)
            return;
          let bytes = value30, parts = map(split(made_from, "|").skip(1), (n) => parse(n) ?? 0), origin = [parts.next() ?? 0, parts.next() ?? 0], value31 = recoloured(bytes, origin, fur, outline);
          if (value31 == null) {
            toast("Couldn't recolour this sheet; showing its own colours");
            return;
          }
          let payload = { bytes_base64: base64_encode(value31) }, tag32 = `held:${made_from}`;
          {
            let answer34 = this.host.ask("overlay.picture", payload, tag32);
            if (answer34 != null)
              this.$reply(tag32, answer34);
          }
        } else {
          let made_from = strip_prefix(tag, "held:");
          if (made_from != null) {
            let value36 = as_str(value?.image);
            if (value36 == null)
              return;
            let image = value36;
            if (this.held = [made_from, image], equal(this.wanted, made_from))
              this.wanted = void 0, this.sheet = image, this.origin = [0, 0], this.$draw();
          }
        }
      }
    }
    $base_sheet() {
      this.origin = [0, 0];
      let key = this.$chosen();
      {
        let value37, asset, x, y;
        if ((value37 = packed(key), value37 != null) && (asset = value37[0], !0) && (x = value37[1], !0) && (y = value37[2], !0)) {
          this.sheet = asset, this.origin = [x, y];
          return;
        }
      }
      let variant = strip_prefix(key, "classic.") ?? key;
      this.sheet = (() => {
        let value38 = as_str(variant);
        if (value38 === "tora" || value38 === "dog" || value38 === "kuroneko")
          return variant;
        else if (value38 === "custom") {
          let size39;
          {
            let value40 = this.host.ask("assets.get", { name: "custom" }, "custom");
            if (value40 != null && has(value40, "ok")) {
              let asset = value40.ok;
              size39 = and_then(and_then(as_str(asset?.bytes_base64), base64_decode), (bytes) => sheet_size(bytes));
            } else
              size39 = void 0;
          }
          if (equal(size39, [256, 128]))
            return "custom";
          else
            return toast(`Couldn't use sheets/custom.png: it has to be a 256 x 128 PNG or GIF in oneko.gif's layout${map(size39, (arg41) => {
              let w = arg41[0], h42 = arg41[1];
              return `, and it is ${w} x ${h42}`;
            }) ?? ""}; showing the classic cat`), "neko";
        } else
          return "neko";
      })();
    }
    $draw_page() {
      let groups = catalogue(), chosen = this.$chosen(), found = find(iter(groups).flat_map((arg43) => {
        let variants = arg43[1];
        return iter(variants);
      }), (variant) => equal(variant.key, chosen)), chosen_group = otherwise(map(find(iter(groups), (arg45) => {
        let variants = arg45[1];
        return iter(variants).any((variant) => equal(variant.key, chosen));
      }), (arg44) => {
        let title = arg44[0];
        return clone(title);
      }), () => "Classic"), shown_group = clone(this.group) ?? chosen_group, cell = (x, y) => [x * 32, y * 32, 32, 32], crop = (variant, arg46) => {
        let x = arg46[0], y = arg46[1], value47 = cell(x, y), cx = value47[0], cy = value47[1], w = value47[2], h48 = value47[3];
        return [variant.origin[0] + cx, variant.origin[1] + cy, w, h48];
      }, tile = (variant) => ({
        kind: "tile",
        id: `pick.${variant.key}`,
        src: variant.src,
        text: variant.name,
        crop: crop(variant, [3, 3]),
        hover_crop: crop(variant, [3, 0]),
        pixelated: !0,
        width: 80,
        selected: equal(variant.key, chosen)
      }), rows = [];
      {
        let variant = found;
        if (variant != null)
          rows = append(rows, row([
            {
              kind: "image",
              src: variant.src,
              crop: crop(variant, [7, 3]),
              pixelated: !0,
              width: 96,
              height: 96,
              text: variant.name
            },
            heading(`Chosen: ${variant.name}`),
            muted(variant.source)
          ]));
      }
      rows = append(rows, row([
        setting("Size", "Size in pixels. 32 is the original; other sizes scale its pixels without smoothing.", number("size", "", this.$size(), 16, 128, 8))
      ])), rows = append(rows, row([
        setting("Speed", "Pixels a tick. 10 is the original (nekoSpeed).", number("speed", "", this.$speed(), 1, 100, 1))
      ])), rows = append(rows, row([
        setting("Fps", "Framerate of your buddy: ticks a second. 10 is oneko.js's pace; Equicord's CursorBuddy starts at 24.", number("fps", "", this.$fps(), 1, 60, 1))
      ])), rows = append(rows, row([
        color_setting("Fur Color", "Fur hex color for Oneko", "colour.fur", this.host.string("fur_color"))
      ])), rows = append(rows, row([
        color_setting("Outline Color", "Outline hex color for Oneko", "colour.outline", this.host.string("outline_color"))
      ])), rows = append(rows, row([
        switch_("pet", "Petting", "It can be petted: it takes clicks on itself.", this.$pet())
      ]));
      let total = map(iter(groups), (arg50) => {
        let variants = arg50[1];
        return len(variants);
      }).sum();
      rows = append(rows, row([input("search", `Search ${total} sheets`, this.search)]));
      let search = this.search.trim().toLowerCase(), tiles = (rows51, shown) => {
        for (let item52 of items(chunks(shown, 28)))
          rows51 = append(rows51, row([
            grid(7, map(iter(item52), (variant) => tile(variant)))
          ]));
      };
      if (is_empty(search)) {
        let titles = collect(map(iter(groups), (arg53) => {
          let title = arg53[0];
          return as_str(title);
        }));
        rows = append(rows, row([{ kind: "select", id: "group", options: titles, value: shown_group }]));
        let shown = collect(filter(iter(groups), (arg55) => {
          let title = arg55[0];
          return equal(title, shown_group);
        }).flat_map((arg54) => {
          let variants = arg54[1];
          return iter(variants);
        }));
        tiles(rows, shown);
      } else {
        let any = !1;
        for (let item56 of items(groups)) {
          let title = item56[0], variants = item56[1], shown = collect(filter(iter(variants), (variant) => contains(variant.name.toLowerCase(), search)));
          if (!is_empty(shown))
            any = !0, rows = append(rows, row([caption(title)])), tiles(rows, shown);
        }
        if (!any)
          rows = append(rows, row([empty_state("search", "No sheet is called that", "Try another name.")]));
      }
      rows = append(rows, row([
        muted("Each sheet's source and licence: sheets/LICENSE-sheets.txt in the plugin. Your own sheet: replace sheets/custom.png with a 256 x 128 PNG in the same layout.")
      ])), set_slot("settings.page", tree(rows));
    }
    $draw() {
      let value57 = this.neko;
      if (value57 == null)
        return;
      let neko = value57, size = this.$size(), fps58;
      if (neko.$asleep())
        fps58 = Math.max(Math.trunc(this.$fps() / 2), 1);
      else
        fps58 = this.$fps();
      let sprite = {
        id: "neko",
        image: this.sheet,
        x: neko.x - size / 2,
        y: neko.y - size / 2,
        width: size,
        height: size,
        crop: [
          integer(this.origin[0]) - neko.sprite[0] * 32,
          integer(this.origin[1]) - neko.sprite[1] * 32,
          32,
          32
        ],
        clickable: this.$pet()
      };
      post("overlay.set", { sprites: [sprite], fps: fps58 });
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      for (let item59 of items(["size", "speed", "pet"])) {
        let key = item59;
        {
          let value60, kept;
          if ((value60 = filter(this.host.get(key), (kept) => kept != null), value60 != null) && (kept = value60, !0)) {
            if (equal(this.host.setting(key), this.host.default_of(key)))
              this.host.set(key, kept);
            this.host.remove(key);
          }
        }
      }
      this.$choose_sheet(), this.$draw_page();
      let now = now_ms();
      this.neko = Neko.new_(now, this.$speed()), this.$draw();
      return;
    }
    $answered(ctx) {
      let answers = this.host.absorb(ctx), touched = answers.touched();
      for (let item61 of items(answers.replies)) {
        let tag = item61[0], answer = item61[1];
        this.$reply(tag, answer);
      }
      if (touched) {
        this.$choose_sheet(), this.$draw_page();
        let speed = this.$speed();
        {
          let value62, neko;
          if ((value62 = this.neko, value62 != null) && (neko = value62, !0))
            neko.speed = speed;
        }
        this.$draw();
      }
    }
    $input(_ctx, input) {
      let value63 = input;
      if (value63?.kind === "overlay_frame") {
        let { at_ms, pointer, width, height } = value63;
        {
          let tick = tick_ms(this.$fps()), value64 = this.neko;
          if (value64 == null)
            return;
          let neko = value64;
          {
            let value65, x, y;
            if ((value65 = pointer, value65 != null) && (x = value65[0], !0) && (y = value65[1], !0))
              neko.mouse_x = x, neko.mouse_y = y;
          }
          let due = this.due_ms ?? at_ms + tick, ticks = 0;
          while (at_ms >= due && ticks < 10)
            neko.$frame(width, height), due += tick, ticks += 1;
          if (at_ms >= due)
            due = at_ms + tick;
          this.due_ms = due, this.$draw();
        }
      } else if (value63?.kind === "widget" && (() => {
        let { slot, id, value } = value63;
        return equal(slot, "settings.page");
      })()) {
        let { slot, id, value } = value63;
        {
          let value66 = as_str(id);
          if (value66 === "group")
            this.group = value;
          else if (value66 === "size" || value66 === "speed" || value66 === "fps") {
            let value67, number;
            if ((value67 = decimal(value.trim()), !failed(value67)) && (number = value67, !0)) {
              this.host.set(id, integer(Math.round(number)));
              let speed = this.$speed();
              {
                let value68, neko;
                if ((value68 = this.neko, value68 != null) && (neko = value68, !0))
                  neko.speed = speed;
              }
              this.$draw();
            }
          } else if (value66 === "pet")
            this.host.set("pet", equal(value, "true")), this.$draw();
          else if (value66 === "colour.fur" || value66 === "colour.outline") {
            let colour = hex_colour(value);
            if (colour != null) {
              let key70;
              if (equal(id, "colour.fur"))
                key70 = "fur_color";
              else
                key70 = "outline_color";
              this.host.set(key70, colour), this.$choose_sheet(), this.$draw();
            }
          } else if (value66 === "search")
            this.search = value;
          else {
            let key = strip_prefix(id, "pick.");
            if (key != null)
              this.host.put("picked", key), this.$choose_sheet(), this.$draw();
          }
        }
        this.$draw_page();
      } else if (value63?.kind === "overlay_click") {
        {
          let value72, neko;
          if ((value72 = this.neko, value72 != null) && (neko = value72, !0))
            neko.$reset_idle_animation(), neko.idle_time = 0, neko.$set_sprite("alert", 0);
        }
        this.$draw();
      }
    }
  }
  var plugin = new Oneko;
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
    }
  });
})();

// # Libraries included in the bundle
//
// ## omggif 1.0.10
//
// (c) Dean McNamee <dean@gmail.com>, 2013.
//
// https://github.com/deanm/omggif
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to
// deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
// sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
// IN THE SOFTWARE.
//
// ## fast-png 6.4.0
//
// MIT License
//
// Copyright (c) 2015 Michaël Zasso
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
// ## iobuffer 5.4.0
//
// The MIT License (MIT)
//
// Copyright (c) 2015 Michaël Zasso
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
// ## pako 2.2.0
//
// (The MIT License)
//
// Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.
//
//
// // (C) 1995-2013 Jean-loup Gailly and Mark Adler
// // (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
// //
// // This software is provided 'as-is', without any express or implied
// // warranty. In no event will the authors be held liable for any damages
// // arising from the use of this software.
// //
// // Permission is granted to anyone to use this software for any purpose,
// // including commercial applications, and to alter it and redistribute it
// // freely, subject to the following restrictions:
// //
// // 1. The origin of this software must not be misrepresented; you must not
// //   claim that you wrote the original software. If you use this software
// //   in a product, an acknowledgment in the product documentation would be
// //   appreciated but is not required.
// // 2. Altered source versions must be plainly marked as such, and must not be
// //   misrepresented as being the original software.
// // 3. This notice may not be removed or altered from any source distribution.
//
