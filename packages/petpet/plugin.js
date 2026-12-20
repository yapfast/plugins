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

  // node_modules/jpeg-js/lib/decoder.js
  var require_decoder = __commonJS(function(exports, module) {
    var JpegImage = function() {
      var dctZigZag = new Int32Array([
        0,
        1,
        8,
        16,
        9,
        2,
        3,
        10,
        17,
        24,
        32,
        25,
        18,
        11,
        4,
        5,
        12,
        19,
        26,
        33,
        40,
        48,
        41,
        34,
        27,
        20,
        13,
        6,
        7,
        14,
        21,
        28,
        35,
        42,
        49,
        56,
        57,
        50,
        43,
        36,
        29,
        22,
        15,
        23,
        30,
        37,
        44,
        51,
        58,
        59,
        52,
        45,
        38,
        31,
        39,
        46,
        53,
        60,
        61,
        54,
        47,
        55,
        62,
        63
      ]), dctCos1 = 4017, dctSin1 = 799, dctCos3 = 3406, dctSin3 = 2276, dctCos6 = 1567, dctSin6 = 3784, dctSqrt2 = 5793, dctSqrt1d2 = 2896;
      function constructor() {}
      function buildHuffmanTable(codeLengths, values) {
        var k = 0, code = [], i, j, length = 16;
        while (length > 0 && !codeLengths[length - 1])
          length--;
        code.push({ children: [], index: 0 });
        var p = code[0], q;
        for (i = 0;i < length; i++) {
          for (j = 0;j < codeLengths[i]; j++) {
            p = code.pop(), p.children[p.index] = values[k];
            while (p.index > 0) {
              if (code.length === 0)
                throw Error("Could not recreate Huffman Table");
              p = code.pop();
            }
            p.index++, code.push(p);
            while (code.length <= i)
              code.push(q = { children: [], index: 0 }), p.children[p.index] = q.children, p = q;
            k++;
          }
          if (i + 1 < length)
            code.push(q = { children: [], index: 0 }), p.children[p.index] = q.children, p = q;
        }
        return code[0].children;
      }
      function decodeScan(data, offset, frame, components, resetInterval, spectralStart, spectralEnd, successivePrev, successive, opts) {
        var { precision, samplesPerLine, scanLines, mcusPerLine, progressive, maxH, maxV } = frame, startOffset = offset, bitsData = 0, bitsCount = 0;
        function readBit() {
          if (bitsCount > 0)
            return bitsCount--, bitsData >> bitsCount & 1;
          if (bitsData = data[offset++], bitsData == 255) {
            var nextByte = data[offset++];
            if (nextByte)
              throw Error("unexpected marker: " + (bitsData << 8 | nextByte).toString(16));
          }
          return bitsCount = 7, bitsData >>> 7;
        }
        function decodeHuffman(tree) {
          var node = tree, bit;
          while ((bit = readBit()) !== null) {
            if (node = node[bit], typeof node === "number")
              return node;
            if (typeof node !== "object")
              throw Error("invalid huffman sequence");
          }
          return null;
        }
        function receive(length) {
          var n = 0;
          while (length > 0) {
            var bit = readBit();
            if (bit === null)
              return;
            n = n << 1 | bit, length--;
          }
          return n;
        }
        function receiveAndExtend(length) {
          var n = receive(length);
          if (n >= 1 << length - 1)
            return n;
          return n + (-1 << length) + 1;
        }
        function decodeBaseline(component, zz) {
          var t = decodeHuffman(component.huffmanTableDC), diff = t === 0 ? 0 : receiveAndExtend(t);
          zz[0] = component.pred += diff;
          var k = 1;
          while (k < 64) {
            var rs = decodeHuffman(component.huffmanTableAC), s = rs & 15, r = rs >> 4;
            if (s === 0) {
              if (r < 15)
                break;
              k += 16;
              continue;
            }
            k += r;
            var z = dctZigZag[k];
            zz[z] = receiveAndExtend(s), k++;
          }
        }
        function decodeDCFirst(component, zz) {
          var t = decodeHuffman(component.huffmanTableDC), diff = t === 0 ? 0 : receiveAndExtend(t) << successive;
          zz[0] = component.pred += diff;
        }
        function decodeDCSuccessive(component, zz) {
          zz[0] |= readBit() << successive;
        }
        var eobrun = 0;
        function decodeACFirst(component, zz) {
          if (eobrun > 0) {
            eobrun--;
            return;
          }
          var k = spectralStart, e = spectralEnd;
          while (k <= e) {
            var rs = decodeHuffman(component.huffmanTableAC), s = rs & 15, r = rs >> 4;
            if (s === 0) {
              if (r < 15) {
                eobrun = receive(r) + (1 << r) - 1;
                break;
              }
              k += 16;
              continue;
            }
            k += r;
            var z = dctZigZag[k];
            zz[z] = receiveAndExtend(s) * (1 << successive), k++;
          }
        }
        var successiveACState = 0, successiveACNextValue;
        function decodeACSuccessive(component, zz) {
          var k = spectralStart, e = spectralEnd, r = 0;
          while (k <= e) {
            var z = dctZigZag[k], direction = zz[z] < 0 ? -1 : 1;
            switch (successiveACState) {
              case 0:
                var rs = decodeHuffman(component.huffmanTableAC), s = rs & 15, r = rs >> 4;
                if (s === 0)
                  if (r < 15)
                    eobrun = receive(r) + (1 << r), successiveACState = 4;
                  else
                    r = 16, successiveACState = 1;
                else {
                  if (s !== 1)
                    throw Error("invalid ACn encoding");
                  successiveACNextValue = receiveAndExtend(s), successiveACState = r ? 2 : 3;
                }
                continue;
              case 1:
              case 2:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                else if (r--, r === 0)
                  successiveACState = successiveACState == 2 ? 3 : 0;
                break;
              case 3:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                else
                  zz[z] = successiveACNextValue << successive, successiveACState = 0;
                break;
              case 4:
                if (zz[z])
                  zz[z] += (readBit() << successive) * direction;
                break;
            }
            k++;
          }
          if (successiveACState === 4) {
            if (eobrun--, eobrun === 0)
              successiveACState = 0;
          }
        }
        function decodeMcu(component, decode, mcu, row, col) {
          var mcuRow = mcu / mcusPerLine | 0, mcuCol = mcu % mcusPerLine, blockRow = mcuRow * component.v + row, blockCol = mcuCol * component.h + col;
          if (component.blocks[blockRow] === void 0 && opts.tolerantDecoding)
            return;
          decode(component, component.blocks[blockRow][blockCol]);
        }
        function decodeBlock(component, decode, mcu) {
          var blockRow = mcu / component.blocksPerLine | 0, blockCol = mcu % component.blocksPerLine;
          if (component.blocks[blockRow] === void 0 && opts.tolerantDecoding)
            return;
          decode(component, component.blocks[blockRow][blockCol]);
        }
        var componentsLength = components.length, component, i, j, k, n, decodeFn;
        if (progressive)
          if (spectralStart === 0)
            decodeFn = successivePrev === 0 ? decodeDCFirst : decodeDCSuccessive;
          else
            decodeFn = successivePrev === 0 ? decodeACFirst : decodeACSuccessive;
        else
          decodeFn = decodeBaseline;
        var mcu = 0, marker, mcuExpected;
        if (componentsLength == 1)
          mcuExpected = components[0].blocksPerLine * components[0].blocksPerColumn;
        else
          mcuExpected = mcusPerLine * frame.mcusPerColumn;
        if (!resetInterval)
          resetInterval = mcuExpected;
        var h, v;
        while (mcu < mcuExpected) {
          for (i = 0;i < componentsLength; i++)
            components[i].pred = 0;
          if (eobrun = 0, componentsLength == 1) {
            component = components[0];
            for (n = 0;n < resetInterval; n++)
              decodeBlock(component, decodeFn, mcu), mcu++;
          } else
            for (n = 0;n < resetInterval; n++) {
              for (i = 0;i < componentsLength; i++) {
                component = components[i], h = component.h, v = component.v;
                for (j = 0;j < v; j++)
                  for (k = 0;k < h; k++)
                    decodeMcu(component, decodeFn, mcu, j, k);
              }
              if (mcu++, mcu === mcuExpected)
                break;
            }
          if (mcu === mcuExpected)
            do {
              if (data[offset] === 255) {
                if (data[offset + 1] !== 0)
                  break;
              }
              offset += 1;
            } while (offset < data.length - 2);
          if (bitsCount = 0, marker = data[offset] << 8 | data[offset + 1], marker < 65280)
            throw Error("marker was not found");
          if (marker >= 65488 && marker <= 65495)
            offset += 2;
          else
            break;
        }
        return offset - startOffset;
      }
      function buildComponentData(frame, component) {
        var lines = [], { blocksPerLine, blocksPerColumn } = component, samplesPerLine = blocksPerLine << 3, R = new Int32Array(64), r = new Uint8Array(64);
        function quantizeAndInverse(zz, dataOut, dataIn) {
          var qt = component.quantizationTable, v0, v1, v2, v3, v4, v5, v6, v7, t, p = dataIn, i;
          for (i = 0;i < 64; i++)
            p[i] = zz[i] * qt[i];
          for (i = 0;i < 8; ++i) {
            var row = 8 * i;
            if (p[1 + row] == 0 && p[2 + row] == 0 && p[3 + row] == 0 && p[4 + row] == 0 && p[5 + row] == 0 && p[6 + row] == 0 && p[7 + row] == 0) {
              t = dctSqrt2 * p[0 + row] + 512 >> 10, p[0 + row] = t, p[1 + row] = t, p[2 + row] = t, p[3 + row] = t, p[4 + row] = t, p[5 + row] = t, p[6 + row] = t, p[7 + row] = t;
              continue;
            }
            v0 = dctSqrt2 * p[0 + row] + 128 >> 8, v1 = dctSqrt2 * p[4 + row] + 128 >> 8, v2 = p[2 + row], v3 = p[6 + row], v4 = dctSqrt1d2 * (p[1 + row] - p[7 + row]) + 128 >> 8, v7 = dctSqrt1d2 * (p[1 + row] + p[7 + row]) + 128 >> 8, v5 = p[3 + row] << 4, v6 = p[5 + row] << 4, t = v0 - v1 + 1 >> 1, v0 = v0 + v1 + 1 >> 1, v1 = t, t = v2 * dctSin6 + v3 * dctCos6 + 128 >> 8, v2 = v2 * dctCos6 - v3 * dctSin6 + 128 >> 8, v3 = t, t = v4 - v6 + 1 >> 1, v4 = v4 + v6 + 1 >> 1, v6 = t, t = v7 + v5 + 1 >> 1, v5 = v7 - v5 + 1 >> 1, v7 = t, t = v0 - v3 + 1 >> 1, v0 = v0 + v3 + 1 >> 1, v3 = t, t = v1 - v2 + 1 >> 1, v1 = v1 + v2 + 1 >> 1, v2 = t, t = v4 * dctSin3 + v7 * dctCos3 + 2048 >> 12, v4 = v4 * dctCos3 - v7 * dctSin3 + 2048 >> 12, v7 = t, t = v5 * dctSin1 + v6 * dctCos1 + 2048 >> 12, v5 = v5 * dctCos1 - v6 * dctSin1 + 2048 >> 12, v6 = t, p[0 + row] = v0 + v7, p[7 + row] = v0 - v7, p[1 + row] = v1 + v6, p[6 + row] = v1 - v6, p[2 + row] = v2 + v5, p[5 + row] = v2 - v5, p[3 + row] = v3 + v4, p[4 + row] = v3 - v4;
          }
          for (i = 0;i < 8; ++i) {
            var col = i;
            if (p[8 + col] == 0 && p[16 + col] == 0 && p[24 + col] == 0 && p[32 + col] == 0 && p[40 + col] == 0 && p[48 + col] == 0 && p[56 + col] == 0) {
              t = dctSqrt2 * dataIn[i + 0] + 8192 >> 14, p[0 + col] = t, p[8 + col] = t, p[16 + col] = t, p[24 + col] = t, p[32 + col] = t, p[40 + col] = t, p[48 + col] = t, p[56 + col] = t;
              continue;
            }
            v0 = dctSqrt2 * p[0 + col] + 2048 >> 12, v1 = dctSqrt2 * p[32 + col] + 2048 >> 12, v2 = p[16 + col], v3 = p[48 + col], v4 = dctSqrt1d2 * (p[8 + col] - p[56 + col]) + 2048 >> 12, v7 = dctSqrt1d2 * (p[8 + col] + p[56 + col]) + 2048 >> 12, v5 = p[24 + col], v6 = p[40 + col], t = v0 - v1 + 1 >> 1, v0 = v0 + v1 + 1 >> 1, v1 = t, t = v2 * dctSin6 + v3 * dctCos6 + 2048 >> 12, v2 = v2 * dctCos6 - v3 * dctSin6 + 2048 >> 12, v3 = t, t = v4 - v6 + 1 >> 1, v4 = v4 + v6 + 1 >> 1, v6 = t, t = v7 + v5 + 1 >> 1, v5 = v7 - v5 + 1 >> 1, v7 = t, t = v0 - v3 + 1 >> 1, v0 = v0 + v3 + 1 >> 1, v3 = t, t = v1 - v2 + 1 >> 1, v1 = v1 + v2 + 1 >> 1, v2 = t, t = v4 * dctSin3 + v7 * dctCos3 + 2048 >> 12, v4 = v4 * dctCos3 - v7 * dctSin3 + 2048 >> 12, v7 = t, t = v5 * dctSin1 + v6 * dctCos1 + 2048 >> 12, v5 = v5 * dctCos1 - v6 * dctSin1 + 2048 >> 12, v6 = t, p[0 + col] = v0 + v7, p[56 + col] = v0 - v7, p[8 + col] = v1 + v6, p[48 + col] = v1 - v6, p[16 + col] = v2 + v5, p[40 + col] = v2 - v5, p[24 + col] = v3 + v4, p[32 + col] = v3 - v4;
          }
          for (i = 0;i < 64; ++i) {
            var sample = 128 + (p[i] + 8 >> 4);
            dataOut[i] = sample < 0 ? 0 : sample > 255 ? 255 : sample;
          }
        }
        requestMemoryAllocation(samplesPerLine * blocksPerColumn * 8);
        var i, j;
        for (var blockRow = 0;blockRow < blocksPerColumn; blockRow++) {
          var scanLine = blockRow << 3;
          for (i = 0;i < 8; i++)
            lines.push(new Uint8Array(samplesPerLine));
          for (var blockCol = 0;blockCol < blocksPerLine; blockCol++) {
            quantizeAndInverse(component.blocks[blockRow][blockCol], r, R);
            var offset = 0, sample = blockCol << 3;
            for (j = 0;j < 8; j++) {
              var line = lines[scanLine + j];
              for (i = 0;i < 8; i++)
                line[sample + i] = r[offset++];
            }
          }
        }
        return lines;
      }
      function clampTo8bit(a) {
        return a < 0 ? 0 : a > 255 ? 255 : a;
      }
      constructor.prototype = {
        load: function(path) {
          var xhr = new XMLHttpRequest;
          xhr.open("GET", path, !0), xhr.responseType = "arraybuffer", xhr.onload = function() {
            var data = new Uint8Array(xhr.response || xhr.mozResponseArrayBuffer);
            if (this.parse(data), this.onload)
              this.onload();
          }.bind(this), xhr.send(null);
        },
        parse: function(data) {
          var maxResolutionInPixels = this.opts.maxResolutionInMP * 1000 * 1000, offset = 0, length = data.length;
          function readUint16() {
            var value = data[offset] << 8 | data[offset + 1];
            return offset += 2, value;
          }
          function readDataBlock() {
            var length = readUint16(), array = data.subarray(offset, offset + length - 2);
            return offset += array.length, array;
          }
          function prepareComponents(frame) {
            var maxH = 1, maxV = 1, component, componentId;
            for (componentId in frame.components)
              if (frame.components.hasOwnProperty(componentId)) {
                if (component = frame.components[componentId], maxH < component.h)
                  maxH = component.h;
                if (maxV < component.v)
                  maxV = component.v;
              }
            var mcusPerLine = Math.ceil(frame.samplesPerLine / 8 / maxH), mcusPerColumn = Math.ceil(frame.scanLines / 8 / maxV);
            for (componentId in frame.components)
              if (frame.components.hasOwnProperty(componentId)) {
                component = frame.components[componentId];
                var blocksPerLine = Math.ceil(Math.ceil(frame.samplesPerLine / 8) * component.h / maxH), blocksPerColumn = Math.ceil(Math.ceil(frame.scanLines / 8) * component.v / maxV), blocksPerLineForMcu = mcusPerLine * component.h, blocksPerColumnForMcu = mcusPerColumn * component.v, blocksToAllocate = blocksPerColumnForMcu * blocksPerLineForMcu, blocks = [];
                requestMemoryAllocation(blocksToAllocate * 256);
                for (var i = 0;i < blocksPerColumnForMcu; i++) {
                  var row = [];
                  for (var j = 0;j < blocksPerLineForMcu; j++)
                    row.push(new Int32Array(64));
                  blocks.push(row);
                }
                component.blocksPerLine = blocksPerLine, component.blocksPerColumn = blocksPerColumn, component.blocks = blocks;
              }
            frame.maxH = maxH, frame.maxV = maxV, frame.mcusPerLine = mcusPerLine, frame.mcusPerColumn = mcusPerColumn;
          }
          var jfif = null, adobe = null, pixels = null, frame, resetInterval, quantizationTables = [], frames = [], huffmanTablesAC = [], huffmanTablesDC = [], fileMarker = readUint16(), malformedDataOffset = -1;
          if (this.comments = [], fileMarker != 65496)
            throw Error("SOI not found");
          fileMarker = readUint16();
          while (fileMarker != 65497) {
            var i, j, l;
            switch (fileMarker) {
              case 65280:
                break;
              case 65504:
              case 65505:
              case 65506:
              case 65507:
              case 65508:
              case 65509:
              case 65510:
              case 65511:
              case 65512:
              case 65513:
              case 65514:
              case 65515:
              case 65516:
              case 65517:
              case 65518:
              case 65519:
              case 65534:
                var appData = readDataBlock();
                if (fileMarker === 65534) {
                  var comment = String.fromCharCode.apply(null, appData);
                  this.comments.push(comment);
                }
                if (fileMarker === 65504) {
                  if (appData[0] === 74 && appData[1] === 70 && appData[2] === 73 && appData[3] === 70 && appData[4] === 0)
                    jfif = {
                      version: { major: appData[5], minor: appData[6] },
                      densityUnits: appData[7],
                      xDensity: appData[8] << 8 | appData[9],
                      yDensity: appData[10] << 8 | appData[11],
                      thumbWidth: appData[12],
                      thumbHeight: appData[13],
                      thumbData: appData.subarray(14, 14 + 3 * appData[12] * appData[13])
                    };
                }
                if (fileMarker === 65505) {
                  if (appData[0] === 69 && appData[1] === 120 && appData[2] === 105 && appData[3] === 102 && appData[4] === 0)
                    this.exifBuffer = appData.subarray(5, appData.length);
                }
                if (fileMarker === 65518) {
                  if (appData[0] === 65 && appData[1] === 100 && appData[2] === 111 && appData[3] === 98 && appData[4] === 101 && appData[5] === 0)
                    adobe = {
                      version: appData[6],
                      flags0: appData[7] << 8 | appData[8],
                      flags1: appData[9] << 8 | appData[10],
                      transformCode: appData[11]
                    };
                }
                break;
              case 65499:
                var quantizationTablesLength = readUint16(), quantizationTablesEnd = quantizationTablesLength + offset - 2;
                while (offset < quantizationTablesEnd) {
                  var quantizationTableSpec = data[offset++];
                  requestMemoryAllocation(256);
                  var tableData = new Int32Array(64);
                  if (quantizationTableSpec >> 4 === 0)
                    for (j = 0;j < 64; j++) {
                      var z = dctZigZag[j];
                      tableData[z] = data[offset++];
                    }
                  else if (quantizationTableSpec >> 4 === 1)
                    for (j = 0;j < 64; j++) {
                      var z = dctZigZag[j];
                      tableData[z] = readUint16();
                    }
                  else
                    throw Error("DQT: invalid table spec");
                  quantizationTables[quantizationTableSpec & 15] = tableData;
                }
                break;
              case 65472:
              case 65473:
              case 65474:
                readUint16(), frame = {}, frame.extended = fileMarker === 65473, frame.progressive = fileMarker === 65474, frame.precision = data[offset++], frame.scanLines = readUint16(), frame.samplesPerLine = readUint16(), frame.components = {}, frame.componentsOrder = [];
                var pixelsInFrame = frame.scanLines * frame.samplesPerLine;
                if (pixelsInFrame > maxResolutionInPixels) {
                  var exceededAmount = Math.ceil((pixelsInFrame - maxResolutionInPixels) / 1e6);
                  throw Error(`maxResolutionInMP limit exceeded by ${exceededAmount}MP`);
                }
                var componentsCount = data[offset++], componentId, maxH = 0, maxV = 0;
                for (i = 0;i < componentsCount; i++) {
                  componentId = data[offset];
                  var h = data[offset + 1] >> 4, v = data[offset + 1] & 15, qId = data[offset + 2];
                  if (h <= 0 || v <= 0)
                    throw Error("Invalid sampling factor, expected values above 0");
                  frame.componentsOrder.push(componentId), frame.components[componentId] = {
                    h,
                    v,
                    quantizationIdx: qId
                  }, offset += 3;
                }
                prepareComponents(frame), frames.push(frame);
                break;
              case 65476:
                var huffmanLength = readUint16();
                for (i = 2;i < huffmanLength; ) {
                  var huffmanTableSpec = data[offset++], codeLengths = new Uint8Array(16), codeLengthSum = 0;
                  for (j = 0;j < 16; j++, offset++)
                    codeLengthSum += codeLengths[j] = data[offset];
                  requestMemoryAllocation(16 + codeLengthSum);
                  var huffmanValues = new Uint8Array(codeLengthSum);
                  for (j = 0;j < codeLengthSum; j++, offset++)
                    huffmanValues[j] = data[offset];
                  i += 17 + codeLengthSum, (huffmanTableSpec >> 4 === 0 ? huffmanTablesDC : huffmanTablesAC)[huffmanTableSpec & 15] = buildHuffmanTable(codeLengths, huffmanValues);
                }
                break;
              case 65501:
                readUint16(), resetInterval = readUint16();
                break;
              case 65500:
                readUint16(), readUint16();
                break;
              case 65498:
                var scanLength = readUint16(), selectorsCount = data[offset++], components = [], component;
                for (i = 0;i < selectorsCount; i++) {
                  component = frame.components[data[offset++]];
                  var tableSpec = data[offset++];
                  component.huffmanTableDC = huffmanTablesDC[tableSpec >> 4], component.huffmanTableAC = huffmanTablesAC[tableSpec & 15], components.push(component);
                }
                var spectralStart = data[offset++], spectralEnd = data[offset++], successiveApproximation = data[offset++], processed = decodeScan(data, offset, frame, components, resetInterval, spectralStart, spectralEnd, successiveApproximation >> 4, successiveApproximation & 15, this.opts);
                offset += processed;
                break;
              case 65535:
                if (data[offset] !== 255)
                  offset--;
                break;
              default:
                if (data[offset - 3] == 255 && data[offset - 2] >= 192 && data[offset - 2] <= 254) {
                  offset -= 3;
                  break;
                } else if (fileMarker === 224 || fileMarker == 225) {
                  if (malformedDataOffset !== -1)
                    throw Error(`first unknown JPEG marker at offset ${malformedDataOffset.toString(16)}, second unknown JPEG marker ${fileMarker.toString(16)} at offset ${(offset - 1).toString(16)}`);
                  malformedDataOffset = offset - 1;
                  let nextOffset = readUint16();
                  if (data[offset + nextOffset - 2] === 255) {
                    offset += nextOffset - 2;
                    break;
                  }
                }
                throw Error("unknown JPEG marker " + fileMarker.toString(16));
            }
            fileMarker = readUint16();
          }
          if (frames.length != 1)
            throw Error("only single frame JPEGs supported");
          for (var i = 0;i < frames.length; i++) {
            var cp = frames[i].components;
            for (var j in cp)
              cp[j].quantizationTable = quantizationTables[cp[j].quantizationIdx], delete cp[j].quantizationIdx;
          }
          this.width = frame.samplesPerLine, this.height = frame.scanLines, this.jfif = jfif, this.adobe = adobe, this.components = [];
          for (var i = 0;i < frame.componentsOrder.length; i++) {
            var component = frame.components[frame.componentsOrder[i]];
            this.components.push({
              lines: buildComponentData(frame, component),
              scaleX: component.h / frame.maxH,
              scaleY: component.v / frame.maxV
            });
          }
        },
        getData: function(width, height) {
          var scaleX = this.width / width, scaleY = this.height / height, component1, component2, component3, component4, component1Line, component2Line, component3Line, component4Line, x, y, offset = 0, Y, Cb, Cr, K, C, M, Ye, R, G, B, colorTransform, dataLength = width * height * this.components.length;
          requestMemoryAllocation(dataLength);
          var data = new Uint8Array(dataLength);
          switch (this.components.length) {
            case 1:
              component1 = this.components[0];
              for (y = 0;y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY];
                for (x = 0;x < width; x++)
                  Y = component1Line[0 | x * component1.scaleX * scaleX], data[offset++] = Y;
              }
              break;
            case 2:
              component1 = this.components[0], component2 = this.components[1];
              for (y = 0;y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY], component2Line = component2.lines[0 | y * component2.scaleY * scaleY];
                for (x = 0;x < width; x++)
                  Y = component1Line[0 | x * component1.scaleX * scaleX], data[offset++] = Y, Y = component2Line[0 | x * component2.scaleX * scaleX], data[offset++] = Y;
              }
              break;
            case 3:
              if (colorTransform = !0, this.adobe && this.adobe.transformCode)
                colorTransform = !0;
              else if (typeof this.opts.colorTransform < "u")
                colorTransform = !!this.opts.colorTransform;
              component1 = this.components[0], component2 = this.components[1], component3 = this.components[2];
              for (y = 0;y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY], component2Line = component2.lines[0 | y * component2.scaleY * scaleY], component3Line = component3.lines[0 | y * component3.scaleY * scaleY];
                for (x = 0;x < width; x++) {
                  if (!colorTransform)
                    R = component1Line[0 | x * component1.scaleX * scaleX], G = component2Line[0 | x * component2.scaleX * scaleX], B = component3Line[0 | x * component3.scaleX * scaleX];
                  else
                    Y = component1Line[0 | x * component1.scaleX * scaleX], Cb = component2Line[0 | x * component2.scaleX * scaleX], Cr = component3Line[0 | x * component3.scaleX * scaleX], R = clampTo8bit(Y + 1.402 * (Cr - 128)), G = clampTo8bit(Y - 0.3441363 * (Cb - 128) - 0.71413636 * (Cr - 128)), B = clampTo8bit(Y + 1.772 * (Cb - 128));
                  data[offset++] = R, data[offset++] = G, data[offset++] = B;
                }
              }
              break;
            case 4:
              if (!this.adobe)
                throw Error("Unsupported color mode (4 components)");
              if (colorTransform = !1, this.adobe && this.adobe.transformCode)
                colorTransform = !0;
              else if (typeof this.opts.colorTransform < "u")
                colorTransform = !!this.opts.colorTransform;
              component1 = this.components[0], component2 = this.components[1], component3 = this.components[2], component4 = this.components[3];
              for (y = 0;y < height; y++) {
                component1Line = component1.lines[0 | y * component1.scaleY * scaleY], component2Line = component2.lines[0 | y * component2.scaleY * scaleY], component3Line = component3.lines[0 | y * component3.scaleY * scaleY], component4Line = component4.lines[0 | y * component4.scaleY * scaleY];
                for (x = 0;x < width; x++) {
                  if (!colorTransform)
                    C = component1Line[0 | x * component1.scaleX * scaleX], M = component2Line[0 | x * component2.scaleX * scaleX], Ye = component3Line[0 | x * component3.scaleX * scaleX], K = component4Line[0 | x * component4.scaleX * scaleX];
                  else
                    Y = component1Line[0 | x * component1.scaleX * scaleX], Cb = component2Line[0 | x * component2.scaleX * scaleX], Cr = component3Line[0 | x * component3.scaleX * scaleX], K = component4Line[0 | x * component4.scaleX * scaleX], C = 255 - clampTo8bit(Y + 1.402 * (Cr - 128)), M = 255 - clampTo8bit(Y - 0.3441363 * (Cb - 128) - 0.71413636 * (Cr - 128)), Ye = 255 - clampTo8bit(Y + 1.772 * (Cb - 128));
                  data[offset++] = 255 - C, data[offset++] = 255 - M, data[offset++] = 255 - Ye, data[offset++] = 255 - K;
                }
              }
              break;
            default:
              throw Error("Unsupported color mode");
          }
          return data;
        },
        copyToImageData: function(imageData, formatAsRGBA) {
          var { width, height, data: imageDataArray } = imageData, data = this.getData(width, height), i = 0, j = 0, x, y, Y, K, C, M, R, G, B;
          switch (this.components.length) {
            case 1:
              for (y = 0;y < height; y++)
                for (x = 0;x < width; x++)
                  if (Y = data[i++], imageDataArray[j++] = Y, imageDataArray[j++] = Y, imageDataArray[j++] = Y, formatAsRGBA)
                    imageDataArray[j++] = 255;
              break;
            case 3:
              for (y = 0;y < height; y++)
                for (x = 0;x < width; x++)
                  if (R = data[i++], G = data[i++], B = data[i++], imageDataArray[j++] = R, imageDataArray[j++] = G, imageDataArray[j++] = B, formatAsRGBA)
                    imageDataArray[j++] = 255;
              break;
            case 4:
              for (y = 0;y < height; y++)
                for (x = 0;x < width; x++)
                  if (C = data[i++], M = data[i++], Y = data[i++], K = data[i++], R = 255 - clampTo8bit(C * (1 - K / 255) + K), G = 255 - clampTo8bit(M * (1 - K / 255) + K), B = 255 - clampTo8bit(Y * (1 - K / 255) + K), imageDataArray[j++] = R, imageDataArray[j++] = G, imageDataArray[j++] = B, formatAsRGBA)
                    imageDataArray[j++] = 255;
              break;
            default:
              throw Error("Unsupported color mode");
          }
        }
      };
      var totalBytesAllocated = 0, maxMemoryUsageBytes = 0;
      function requestMemoryAllocation(increaseAmount = 0) {
        var totalMemoryImpactBytes = totalBytesAllocated + increaseAmount;
        if (totalMemoryImpactBytes > maxMemoryUsageBytes) {
          var exceededAmount = Math.ceil((totalMemoryImpactBytes - maxMemoryUsageBytes) / 1024 / 1024);
          throw Error(`maxMemoryUsageInMB limit exceeded by at least ${exceededAmount}MB`);
        }
        totalBytesAllocated = totalMemoryImpactBytes;
      }
      return constructor.resetMaxMemoryUsage = function(maxMemoryUsageBytes_) {
        totalBytesAllocated = 0, maxMemoryUsageBytes = maxMemoryUsageBytes_;
      }, constructor.getBytesAllocated = function() {
        return totalBytesAllocated;
      }, constructor.requestMemoryAllocation = requestMemoryAllocation, constructor;
    }();
    if (typeof module < "u")
      module.exports = decode;
    else if (typeof window < "u")
      window["jpeg-js"] = window["jpeg-js"] || {}, window["jpeg-js"].decode = decode;
    function decode(jpegData, userOpts = {}) {
      var defaultOpts = {
        colorTransform: void 0,
        useTArray: !1,
        formatAsRGBA: !0,
        tolerantDecoding: !0,
        maxResolutionInMP: 100,
        maxMemoryUsageInMB: 512
      }, opts = { ...defaultOpts, ...userOpts }, arr = new Uint8Array(jpegData), decoder = new JpegImage;
      decoder.opts = opts, JpegImage.resetMaxMemoryUsage(opts.maxMemoryUsageInMB * 1024 * 1024), decoder.parse(arr);
      var channels = opts.formatAsRGBA ? 4 : 3, bytesNeeded = decoder.width * decoder.height * channels;
      try {
        JpegImage.requestMemoryAllocation(bytesNeeded);
        var image = {
          width: decoder.width,
          height: decoder.height,
          exifBuffer: decoder.exifBuffer,
          data: opts.useTArray ? new Uint8Array(bytesNeeded) : Buffer.alloc(bytesNeeded)
        };
        if (decoder.comments.length > 0)
          image.comments = decoder.comments;
      } catch (err) {
        if (err instanceof RangeError)
          throw Error("Could not allocate enough memory for the image. Required: " + bytesNeeded);
        if (err instanceof ReferenceError) {
          if (err.message === "Buffer is not defined")
            throw Error("Buffer is not globally defined in this environment. Consider setting useTArray to true");
        }
        throw err;
      }
      return decoder.copyToImageData(image, opts.formatAsRGBA), image;
    }
  });

  // packages/petpet/main.js
  var exports_main = {};
  __export(exports_main, {
    Job: () => Job,
    LEAST_SIDE: () => LEAST_SIDE,
    MOST_BYTES: () => MOST_BYTES,
    MOST_FETCHED: () => MOST_FETCHED,
    MOST_SIDE: () => MOST_SIDE,
    Petpet: () => Petpet,
    STEP_MS: () => STEP_MS,
    attachment_subject: () => attachment_subject,
    clean_name: () => clean_name,
    decode64: () => decode64,
    discord_host: () => discord_host,
    hex: () => hex,
    is_picture: () => is_picture,
    last_picture: () => last_picture,
    smaller_side: () => smaller_side
  });

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  // packages/petpet/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.petpet",
    name: "PetPet",
    version: "1.1.1",
    description: "Pet anyone: /petpet makes the head-pat GIF from a person's avatar, a picture link or the last picture in the chat, and sends it. Pick the size, speed, squish, shape and background, or right-click a picture or a person. Heads up: it fetches links you give it from any website, reads messages to find the picture, and sends the GIF itself when it is done, which can be more than five seconds after you ask. A port of Vencord's petpet and Equicord's PetPet.",
    authors: [
      "6gah"
    ],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/petpet",
    source: "https://github.com/yapfast/plugins/tree/main/packages/petpet",
    script: "plugin.js",
    icon: "icon.webp",
    limits: {
      memory_pages: 512,
      http_response_bytes: 8388608
    },
    activation: {
      on: [
        "command",
        "menu"
      ]
    },
    permissions: {
      capabilities: [
        "messages.send",
        "messages.send.background",
        "messages.attach",
        "messages.read",
        "media.read",
        "people.read",
        "servers.read",
        "files.save",
        "net.any"
      ]
    },
    commands: [
      {
        name: "petpet",
        description: "Create a petpet gif. Give a user or a url; with neither, the setting says whose picture",
        options: [
          {
            name: "user",
            type: "person",
            description: "User whose avatar to use as image"
          },
          {
            name: "url",
            type: "string",
            description: "URL to fetch image from"
          },
          {
            name: "last",
            type: "bool",
            description: "Use the last picture sent in this chat"
          },
          {
            name: "delay",
            type: "integer",
            description: "The delay between each frame in ms. Rounded to nearest 10ms. At least 20."
          },
          {
            name: "resolution",
            type: "integer",
            description: "Resolution for the gif, in pixels. Defaults to the setting (128)."
          },
          {
            name: "size",
            type: "integer",
            description: "How big the picture is at rest, in percent of the gif (50 to 100). Defaults to 80."
          },
          {
            name: "squish",
            type: "integer",
            description: "How far the hand squashes it, in percent (0 to 200). Defaults to 100."
          },
          {
            name: "shape",
            type: "choice",
            choices: [
              "square",
              "circle",
              "rounded"
            ],
            description: "Cut the picture to a shape"
          }
        ]
      }
    ],
    menus: [
      {
        target: "image",
        label: "Petpet this picture",
        action: "image",
        icon: "gif",
        when: {
          setting: {
            setting: "menu_image",
            is: !0
          }
        }
      },
      {
        target: "user",
        label: "Petpet their avatar",
        action: "user",
        icon: "smile",
        when: {
          setting: {
            setting: "menu_user",
            is: !0
          }
        }
      }
    ],
    settings: [
      {
        key: "h_gif",
        type: "heading",
        label: "The GIF",
        description: "The defaults for /petpet; each can be given in the command too."
      },
      {
        key: "resolution",
        type: "integer",
        label: "Resolution",
        description: "Width and height in pixels (Vencord's default is 128). A GIF over about 740 KB is more than one send carries, so it is made smaller on its own.",
        default: 128,
        min: 16,
        max: 1024,
        step: 1
      },
      {
        key: "delay",
        type: "integer",
        label: "Delay between frames (ms)",
        description: "Rounded to the nearest 10. Browsers play anything under 20 ms at 100 ms, so 20 is the least.",
        default: 20,
        min: 20,
        max: 5000,
        step: 10
      },
      {
        key: "loops",
        type: "integer",
        label: "Times it plays",
        description: "0 plays forever.",
        default: 0,
        min: 0,
        max: 100,
        step: 1
      },
      {
        key: "h_pic",
        type: "heading",
        label: "The picture",
        description: "How the picture sits under the hand."
      },
      {
        key: "size",
        type: "slider",
        label: "Size at rest (%)",
        description: "Vencord draws it at 80% of the GIF.",
        default: 80,
        min: 50,
        max: 100,
        step: 5
      },
      {
        key: "squish",
        type: "slider",
        label: "Squish (%)",
        description: "How far the hand squashes it; 100 is Vencord's, 0 never moves it.",
        default: 100,
        min: 0,
        max: 200,
        step: 10
      },
      {
        key: "shape",
        type: "select",
        label: "Shape",
        description: "The picture itself, cut before it is squashed.",
        default: "square",
        options: [
          {
            value: "square",
            label: "Square (as Vencord)"
          },
          {
            value: "circle",
            label: "Circle"
          },
          {
            value: "rounded",
            label: "Rounded square"
          }
        ]
      },
      {
        key: "mirror",
        type: "bool",
        label: "Hand on the other side",
        default: !1
      },
      {
        key: "background",
        type: "select",
        label: "Background",
        description: "See-through is how Vencord's GIFs are.",
        default: "clear",
        options: [
          {
            value: "clear",
            label: "See-through"
          },
          {
            value: "colour",
            label: "A colour"
          }
        ]
      },
      {
        key: "background_colour",
        type: "color",
        label: "Background colour",
        default: "#2b2d31",
        when: {
          show: {
            setting: "background",
            is: "colour"
          }
        }
      },
      {
        key: "h_who",
        type: "heading",
        label: "Whose picture"
      },
      {
        key: "no_picture",
        type: "select",
        label: "With no user or link",
        description: 'Vencord answers "No Image specified!".',
        default: "none",
        options: [
          {
            value: "none",
            label: "Say no picture was given"
          },
          {
            value: "me",
            label: "Pet my own avatar"
          },
          {
            value: "last",
            label: "Last picture in chat"
          }
        ]
      },
      {
        key: "menu_image",
        type: "bool",
        label: "Menu row on pictures",
        description: "Petpet this picture, in a picture's right-click menu: Yapfast has no attachment option for a command.",
        default: !0
      },
      {
        key: "menu_user",
        type: "bool",
        label: "Menu row on people",
        description: "Petpet their avatar, in a person's menu.",
        default: !0
      },
      {
        key: "h_out",
        type: "heading",
        label: "When it is made"
      },
      {
        key: "deliver",
        type: "select",
        label: "What to do with it",
        description: "Vencord puts it in the message box to send; Yapfast can't stage an attachment, so it is sent at once or saved.",
        default: "send",
        options: [
          {
            value: "send",
            label: "Send it in the chat"
          },
          {
            value: "save",
            label: "Save it as a file"
          }
        ]
      },
      {
        key: "message",
        type: "string",
        label: "Words sent with it",
        default: "",
        max_length: 2000,
        when: {
          show: {
            setting: "deliver",
            is: "send"
          }
        }
      },
      {
        key: "spoiler",
        type: "bool",
        label: "Send it as a spoiler",
        default: !1,
        when: {
          show: {
            setting: "deliver",
            is: "send"
          }
        }
      },
      {
        key: "file_name",
        type: "string",
        label: "File name",
        default: "petpet.gif",
        max_length: 60,
        pattern: "[A-Za-z0-9._ -]+",
        pattern_message: "Letters, digits, spaces, . _ and -."
      },
      {
        key: "progress",
        type: "bool",
        label: "Say when it starts",
        description: "A toast while it is being made.",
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
  var is_none_or = (x, fn) => x == null || fn(x);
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
  function take(x, replace) {
    return replace(typeof x === "boolean" ? !1 : x == null || object(x) ? void 0 : clear(x)), x;
  }
  var as_str = (x) => x instanceof Sequence ? joinText(x) : typeof x === "string" ? x : x?.$start ? x.text : void 0;
  var as_array = (x) => Array.isArray(x) ? x : void 0;
  var is_string = (x) => typeof x === "string";
  var as_u64 = (x) => Number.isInteger(x) && x >= 0 ? x : void 0;
  var trim = (x) => x?.trim() ?? "";
  var integer = (x) => typeof x === "string" && [...x].length === 1 ? x.codePointAt(0) : Math.trunc(x), { MAX_SAFE_INTEGER: MAX, MIN_SAFE_INTEGER: MIN } = Number;
  var parse = (x) => /^[+-]?\d+$/.test(x) ? Number(x) : void 0;
  var from_str_radix = (x, b) => Number.isNaN(parseInt(x, b)) ? void 0 : parseInt(x, b), saturating_sub = (x, y) => Math.max(0, x - y);
  var clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  var chars = (x) => iter(Array.from(x));
  var to_digit = from_str_radix, from_u32 = String.fromCodePoint;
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
  function halves(x, p, i) {
    if (i != null)
      return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
  }
  var rsplit_once = (x, p) => halves(x, p, rfind(x, p));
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
  var discord_server_id = (id) => String(id).trim().replace(/^discord:(\d{1,20})$/, "$1"), discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1");
  var is_control = (c) => /^\p{Cc}$/u.test(c);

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
  var zls = function(d, dict) {
    if ((d[0] & 15) != 8 || d[0] >> 4 > 7 || (d[0] << 8 | d[1]) % 31)
      err(6, "invalid zlib data");
    if ((d[1] >> 5 & 1) == +!dict)
      err(6, "invalid zlib data: " + (d[1] & 32 ? "need" : "unexpected") + " dictionary");
    return (d[1] >> 3 & 4) + 2;
  };
  var Inflate = /* @__PURE__ */ function() {
    function Inflate(opts, cb) {
      if (typeof opts == "function")
        cb = opts, opts = {};
      this.ondata = cb;
      var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);
      if (this.s = { i: 0, b: dict ? dict.length : 0 }, this.o = new u8(32768), this.p = new u8(0), dict)
        this.o.set(dict);
    }
    return Inflate.prototype.e = function(c) {
      if (!this.ondata)
        err(5);
      if (this.d)
        err(4);
      if (!this.p.length)
        this.p = c;
      else if (c.length) {
        var n = new u8(this.p.length + c.length);
        n.set(this.p), n.set(c, this.p.length), this.p = n;
      }
    }, Inflate.prototype.c = function(final) {
      this.s.i = +(this.d = final || !1);
      var bts = this.s.b, dt = inflt(this.p, this.s, this.o);
      this.ondata(slc(dt, bts, this.s.b), this.d), this.o = slc(dt, this.s.b - 32768), this.s.b = this.o.length, this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;
    }, Inflate.prototype.push = function(chunk, final) {
      this.e(chunk), this.c(final);
    }, Inflate;
  }();
  var Unzlib = /* @__PURE__ */ function() {
    function Unzlib(opts, cb) {
      Inflate.call(this, opts, cb), this.v = opts && opts.dictionary ? 2 : 1;
    }
    return Unzlib.prototype.push = function(chunk, final) {
      if (Inflate.prototype.e.call(this, chunk), this.v) {
        if (this.p.length < 6 && !final)
          return;
        this.p = this.p.subarray(zls(this.p, this.v - 1)), this.v = 0;
      }
      if (final) {
        if (this.p.length < 4)
          err(6, "invalid zlib data");
        this.p = this.p.subarray(0, -4);
      }
      Inflate.prototype.c.call(this, final);
    }, Unzlib;
  }();
  var td = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder, tds = 0;
  try {
    td.decode(et, { stream: !0 }), tds = 1;
  } catch (e) {}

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
  } = constants$2, MAX_MEM_LEVEL = 9, MAX_WBITS$1 = 15, DEF_MEM_LEVEL = 8, LENGTH_CODES = 29, LITERALS = 256, L_CODES = LITERALS + 1 + LENGTH_CODES, D_CODES = 30, BL_CODES = 19, HEAP_SIZE = 2 * L_CODES + 1, MAX_BITS = 15, MIN_MATCH = 3, MAX_MATCH = 258, MIN_LOOKAHEAD = MAX_MATCH + MIN_MATCH + 1, PRESET_DICT = 32, INIT_STATE = 42, GZIP_STATE = 57, EXTRA_STATE = 69, NAME_STATE = 73, COMMENT_STATE = 91, HCRC_STATE = 103, BUSY_STATE = 113, FINISH_STATE = 666, BS_NEED_MORE = 1, BS_BLOCK_DONE = 2, BS_FINISH_STARTED = 3, BS_FINISH_DONE = 4, OS_CODE = 3, err2 = (strm, errorCode) => (strm.msg = messages[errorCode], errorCode), rank = (f) => f * 2 - (f > 4 ? 9 : 0), zero = (buf) => {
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
      return err2(strm, Z_STREAM_ERROR$2);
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
      return err2(strm, Z_STREAM_ERROR$2);
    if (windowBits === 8)
      windowBits = 9;
    let s = new DeflateState;
    if (strm.state = s, s.strm = strm, s.status = INIT_STATE, s.wrap = wrap, s.gzhead = null, s.w_bits = windowBits, s.w_size = 1 << s.w_bits, s.w_mask = s.w_size - 1, s.legacy_hash = legacyHash ? 1 : 0, s.hash_bits = memLevel + 7, !s.legacy_hash && s.hash_bits < 15)
      s.hash_bits = 15;
    return s.hash_size = 1 << s.hash_bits, s.hash_mask = s.hash_size - 1, s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH), s.window = new Uint8Array(s.w_size * 2), s.head = new Uint16Array(s.hash_size), s.prev = new Uint16Array(s.w_size), s.lit_bufsize = 1 << memLevel + 6, s.pending_buf_size = s.lit_bufsize * 4, s.pending_buf = new Uint8Array(s.pending_buf_size), s.sym_buf = s.lit_bufsize, s.sym_end = (s.lit_bufsize - 1) * 3, s.level = level, s.strategy = strategy, s.method = method, deflateReset(strm);
  }, deflateInit = (strm, level) => deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1), deflate$2 = (strm, flush) => {
    if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0)
      return strm ? err2(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
    let s = strm.state;
    if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === FINISH_STATE && flush !== Z_FINISH$3)
      return err2(strm, strm.avail_out === 0 ? Z_BUF_ERROR$2 : Z_STREAM_ERROR$2);
    let old_flush = s.last_flush;
    if (s.last_flush = flush, s.pending !== 0) {
      if (flush_pending(strm), strm.avail_out === 0)
        return s.last_flush = -1, Z_OK$3;
    } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) && flush !== Z_FINISH$3)
      return err2(strm, Z_BUF_ERROR$2);
    if (s.status === FINISH_STATE && strm.avail_in !== 0)
      return err2(strm, Z_BUF_ERROR$2);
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
    return strm.state = null, status === BUSY_STATE ? err2(strm, Z_DATA_ERROR$2) : Z_OK$3;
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
  }, { Deflate, deflate, deflateRaw, gzip } = deflate_1$1, { Inflate: Inflate2, inflate, inflateRaw, ungzip } = inflate_1$1;
  var Inflate_1 = Inflate2, inflate_1 = inflate;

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
  // node_modules/fast-png/lib-esm/types.js
  var ResolutionUnitSpecifier;
  (function(ResolutionUnitSpecifier) {
    ResolutionUnitSpecifier[ResolutionUnitSpecifier.UNKNOWN = 0] = "UNKNOWN", ResolutionUnitSpecifier[ResolutionUnitSpecifier.METRE = 1] = "METRE";
  })(ResolutionUnitSpecifier || (ResolutionUnitSpecifier = {}));

  // node_modules/fast-png/lib-esm/index.js
  function decodePng(data, options) {
    return new PngDecoder(data, options).decode();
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

  // packages/petpet/png.js
  function* rgba(bytes) {
    let view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), width = view.getUint32(16), height = view.getUint32(20);
    checkSize(width, height);
    let bpp = bytes[25] === 6 ? 4 : 3, stride = width * bpp, data = new Uint8Array(width * height * 4), row = new Uint8Array(stride), prev = new Uint8Array(stride), written = 0, mode = 0, column = 0, rows = 0, consumed = 0, queue = [], inflate = new Unzlib((chunk) => {
      if (written += chunk.length, written > (stride + 1) * height)
        throw Error("too much PNG data");
      queue.push(chunk);
    }), start = 8;
    while (start + 12 <= bytes.length) {
      let size = view.getUint32(start), type = view.getUint32(start + 4), end = start + 8 + size;
      if (end + 4 > bytes.length)
        throw Error("truncated PNG");
      if (type === 1229209940 || type === 1229278788) {
        let at = start + 8;
        do {
          let next = Math.min(end, at + 4096);
          inflate.push(bytes.subarray(at, next), type === 1229278788), at = next;
          for (let chunk of queue)
            for (let i = 0;i < chunk.length; i++) {
              let v = chunk[i];
              if (!column) {
                if (v > 4)
                  throw Error("invalid PNG filter");
                mode = v, column++;
                continue;
              }
              let x = column - 1, a = x >= bpp ? row[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0, predict = 0;
              if (mode === 1)
                predict = a;
              else if (mode === 2)
                predict = b;
              else if (mode === 3)
                predict = a + b >>> 1;
              else if (mode === 4) {
                let pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
                predict = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
              }
              if (row[x] = v + predict, ++column > stride) {
                column = 0;
                let base = rows * width * 4;
                if (bpp === 4)
                  data.set(row, base);
                else
                  for (let j = 0, k = base;j < stride; j += 3, k += 4)
                    data[k] = row[j], data[k + 1] = row[j + 1], data[k + 2] = row[j + 2], data[k + 3] = 255;
                rows++, prev.set(row);
              }
              if (++consumed >= 180000)
                consumed = 0, yield;
            }
          queue.length = 0;
        } while (at < end);
      }
      if (type === 1229278788) {
        if (rows !== height || column)
          throw Error("incomplete PNG");
        return { width, height, data };
      }
      start = end + 4;
    }
    throw Error("missing PNG end");
  }

  // packages/petpet/frames.js
  var frames_default = ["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"];

  // packages/petpet/pet.js
  var import_decoder = __toESM(require_decoder(), 1);

  // node_modules/@stacksjs/ts-webp/dist/index.js
  class Qt {
    data;
    pos = 0;
    acc = 0;
    accBits = 0;
    bitPos = 0;
    constructor(t) {
      this.data = t;
    }
    fill() {
      while (this.accBits <= 24 && this.pos < this.data.length)
        this.acc |= this.data[this.pos++] << this.accBits, this.accBits += 8;
    }
    peek(t) {
      if (this.accBits < t)
        this.fill();
      return this.acc & (1 << t) - 1;
    }
    consume(t) {
      this.acc >>>= t, this.accBits -= t, this.bitPos += t;
    }
    readBit() {
      if (this.accBits < 1)
        this.fill();
      let t = this.acc & 1;
      return this.acc >>>= 1, this.accBits -= 1, this.bitPos += 1, t;
    }
    readBits(t) {
      if (t === 0)
        return 0;
      if (t > 24)
        throw Error(`readBits: max 24 bits at a time, got ${t}`);
      if (this.accBits < t)
        this.fill();
      let e = this.acc & (1 << t) - 1;
      return this.acc >>>= t, this.accBits -= t, this.bitPos += t, e;
    }
    alignToByte() {
      let t = this.bitPos & 7;
      if (t)
        this.consume(8 - t);
    }
    getBitPosition() {
      return this.bitPos;
    }
    getBytePosition() {
      return this.bitPos >> 3;
    }
    hasMore() {
      return this.accBits > 0 || this.pos < this.data.length;
    }
  }
  var vt = 40, It = new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18, 18]), jt = new Uint32Array([1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 32769, 49153, 65537, 98305, 131073, 196609, 262145, 393217, 524289, 786433]), Bn = jt[39] + (1 << It[39]) - 1;
  function Ue(t, e) {
    if (t < 0 || t >= 40)
      throw Error(`distanceFromCode: code ${t} out of range`);
    if (t < 4)
      return t + 1;
    return jt[t] + e;
  }
  var Yt = 120, wn = new Uint8Array([24, 7, 23, 25, 40, 6, 39, 41, 22, 26, 38, 42, 56, 5, 55, 57, 21, 27, 54, 58, 37, 43, 72, 4, 71, 73, 20, 28, 53, 59, 70, 74, 36, 44, 88, 69, 75, 52, 60, 3, 87, 89, 19, 29, 86, 90, 35, 45, 68, 76, 85, 91, 51, 61, 104, 2, 103, 105, 18, 30, 102, 106, 34, 46, 84, 92, 67, 77, 101, 107, 50, 62, 120, 1, 119, 121, 83, 93, 17, 31, 100, 108, 66, 78, 118, 122, 33, 47, 117, 123, 49, 63, 99, 109, 82, 94, 0, 116, 124, 65, 79, 16, 32, 98, 110, 48, 115, 125, 81, 95, 64, 114, 126, 97, 111, 80, 113, 127, 96, 112]), Zr = (() => {
    let t = /* @__PURE__ */ new Map;
    for (let e = 0;e < Yt; e++)
      t.set(wn[e], e + 1);
    return t;
  })();
  function Pe(t, e) {
    if (e > Yt)
      return e - Yt;
    let n = wn[e - 1], r = n >>> 4, o = 8 - (n & 15), i = r * t + o;
    return i >= 1 ? i : 1;
  }
  var _e = new Int32Array([17, 18, 0, 1, 2, 3, 4, 5, 16, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  function K(t) {
    let e = t.length, n = new Uint32Array(e), r = 0;
    for (let a = 0;a < e; a++)
      if (t[a] > r)
        r = t[a];
    if (r === 0)
      return n;
    let o = new Uint32Array(r + 1);
    for (let a = 0;a < e; a++)
      if (t[a] > 0)
        o[t[a]]++;
    let i = new Uint32Array(r + 1), s = 0;
    for (let a = 1;a <= r; a++)
      s = s + o[a - 1] << 1, i[a] = s;
    for (let a = 0;a < e; a++) {
      let c = t[a];
      if (c > 0)
        n[a] = i[c]++;
    }
    return n;
  }
  function Tt(t, e) {
    let n = 0;
    for (let r = 0;r < e; r++)
      n = n << 1 | t >> r & 1;
    return n;
  }
  class Ee {
    lut;
    lutBits = 8;
    built = !1;
    buildFromLengths(t) {
      let e = t.length, n = 0, r = 0, o = -1, i = 1;
      for (let l = 0;l < e; l++) {
        let b = t[l];
        if (b > 0) {
          if (r++, b > n)
            n = b;
          if (o < 0)
            o = l, i = b;
        }
      }
      if (r === 0) {
        this.lutBits = 1, this.lut = new Int32Array(2).fill(-1), this.built = !0;
        return;
      }
      if (r === 1) {
        this.lutBits = 1, this.lut = new Int32Array(2);
        let l = 0 | o;
        this.lut[0] = l, this.lut[1] = l, this.built = !0;
        return;
      }
      this.lutBits = n <= 8 ? Math.max(1, n) : 8;
      let s = 1 << this.lutBits, a = new Uint8Array(s);
      if (n > this.lutBits) {
        let l = K(t instanceof Uint8Array ? t : new Uint8Array(t));
        for (let b = 0;b < e; b++) {
          let p = t[b];
          if (p <= this.lutBits)
            continue;
          let h = Tt(l[b], p) & s - 1, x = p - this.lutBits;
          if (x > a[h])
            a[h] = x;
        }
      }
      let c = s, u = new Int32Array(s).fill(-1);
      for (let l = 0;l < s; l++)
        if (a[l] > 0)
          u[l] = c, c += 1 << a[l];
      this.lut = new Int32Array(c).fill(-1);
      for (let l = 0;l < s; l++)
        if (a[l] > 0)
          this.lut[l] = 2147483648 | a[l] << 24 | u[l] & 16777215 | 0;
      let m = K(t instanceof Uint8Array ? t : new Uint8Array(t));
      for (let l = 0;l < e; l++) {
        let b = t[l];
        if (b === 0)
          continue;
        let p = m[l];
        if (b <= this.lutBits) {
          let d = Tt(p, b), h = 1 << this.lutBits - b, x = b << 16 | l;
          for (let y = 0;y < h; y++)
            this.lut[d | y << b] = x;
        } else {
          let d = Tt(p, b), h = d & s - 1, x = u[h], y = a[h], A = b - this.lutBits, P = d >>> this.lutBits, _ = 1 << y - A, F = A << 16 | l;
          for (let w = 0;w < _; w++)
            this.lut[x + (P | w << A)] = F;
        }
      }
      this.built = !0;
    }
    readSymbol(t) {
      if (!this.built)
        throw Error("HuffmanTree.readSymbol called before buildFromLengths");
      let e = t.peek(this.lutBits), n = this.lut[e];
      if (n >= 0) {
        let c = n >>> 16 & 255;
        return t.consume(c), n & 65535;
      }
      let r = n >>> 24 & 127, o = n & 16777215;
      t.consume(this.lutBits);
      let i = t.peek(r), s = this.lut[o + i];
      if (s < 0)
        throw Error("Invalid Huffman code: subtable miss");
      let a = s >>> 16 & 255;
      return t.consume(a), s & 65535;
    }
  }
  function tt(t, e) {
    let n = new Ee;
    if (t.readBit()) {
      let b = t.readBit() + 1, p = t.readBit(), d = t.readBits(p ? 8 : 1);
      if (b === 1) {
        let h = new Uint8Array(e);
        if (d < e)
          h[d] = 1;
        n.buildFromLengths(h);
      } else {
        let h = t.readBits(8), x = new Uint8Array(e);
        if (d < e)
          x[d] = 1;
        if (h < e)
          x[h] = 1;
        n.buildFromLengths(x);
      }
      return n;
    }
    let o = 4 + t.readBits(4), i = new Uint8Array(19);
    for (let b = 0;b < o; b++)
      i[_e[b]] = t.readBits(3);
    let s = new Ee;
    s.buildFromLengths(i);
    let a = t.readBit(), c = e;
    if (a) {
      let b = 2 + 2 * t.readBits(3);
      if (c = 2 + t.readBits(b), c > e)
        c = e;
    }
    let u = new Uint8Array(e), m = 8, l = 0;
    while (l < e) {
      if (c-- === 0)
        break;
      let b = s.readSymbol(t);
      if (b < 16) {
        if (u[l++] = b, b !== 0)
          m = b;
      } else if (b === 16) {
        let p = 3 + t.readBits(2);
        for (let d = 0;d < p && l < e; d++)
          u[l++] = m;
      } else if (b === 17) {
        let p = 3 + t.readBits(3);
        for (let d = 0;d < p && l < e; d++)
          u[l++] = 0;
      } else {
        let p = 11 + t.readBits(7);
        for (let d = 0;d < p && l < e; d++)
          u[l++] = 0;
      }
    }
    return n.buildFromLengths(u), n;
  }
  var mt = 24, Ot = new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]), ge = new Uint16Array([1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073]), Ce = ge[23] + (1 << Ot[23]) - 1;
  function Se(t, e) {
    if (t < 0 || t >= 24)
      throw Error(`lengthFromCode: code ${t} out of range`);
    return ge[t] + e;
  }
  function bt(t, e) {
    let n = t << 24 >> 24, r = e << 24 >> 24;
    return n * r >> 5;
  }
  function _n(t, e, n, r, o, i) {
    for (let s = 0;s < n; s++) {
      let a = s >>> r;
      for (let c = 0;c < e; c++) {
        let u = c >>> r, m = o[a * i + u], l = m >>> 16 & 255, b = m >>> 8 & 255, p = m & 255, d = s * e + c, h = t[d], x = h & 4278190080, y = h >>> 16 & 255, A = h >>> 8 & 255, P = h & 255, _ = y + bt(A, l) & 255, F = P + bt(A, b) + bt(_, p) & 255;
        t[d] = (x | _ << 16 | A << 8 | F) >>> 0;
      }
    }
  }
  function Wt(t) {
    if (t <= 2)
      return 8;
    if (t <= 4)
      return 4;
    if (t <= 16)
      return 2;
    return 1;
  }
  function Sn(t, e, n, r, o) {
    let i = Wt(o.length), s = 8 / i, a = (1 << s) - 1, c = new Uint32Array(n * r);
    for (let u = 0;u < r; u++)
      for (let m = 0;m < e; m++) {
        let l = t[u * e + m] >>> 8 & 255;
        for (let b = 0;b < i; b++) {
          let p = m * i + b;
          if (p >= n)
            break;
          let d = l >>> b * s & a;
          c[u * n + p] = d < o.length ? o[d] : -16777216;
        }
      }
    return c;
  }
  function Ln(t) {
    let e = new Uint32Array(t.length);
    e[0] = t[0];
    for (let n = 1;n < t.length; n++)
      e[n] = Qr(t[n], e[n - 1]);
    return e;
  }
  function Qr(t, e) {
    return (((t >>> 24) + (e >>> 24) & 255) << 24 | ((t >>> 16) + (e >>> 16) & 255) << 16 | ((t >>> 8) + (e >>> 8) & 255) << 8 | t + e & 255) >>> 0;
  }
  function In(t, e, n, r, o) {
    switch (t) {
      case 0:
        return -16777216;
      case 1:
        return e;
      case 2:
        return n;
      case 3:
        return o;
      case 4:
        return r;
      case 5:
        return rt(rt(e, o), n);
      case 6:
        return rt(e, r);
      case 7:
        return rt(e, n);
      case 8:
        return rt(r, n);
      case 9:
        return rt(n, o);
      case 10:
        return rt(rt(e, r), rt(n, o));
      case 11:
        return Yr(e, n, r);
      case 12:
        return jr(e, n, r);
      case 13:
        return Jr(rt(e, n), r);
      default:
        throw Error(`Unknown predictor mode: ${t}`);
    }
  }
  function rt(t, e) {
    let n = t & 255, r = t >>> 8 & 255, o = t >>> 16 & 255, i = t >>> 24 & 255, s = e & 255, a = e >>> 8 & 255, c = e >>> 16 & 255, u = e >>> 24 & 255;
    return (i + u >>> 1 << 24 | o + c >>> 1 << 16 | r + a >>> 1 << 8 | n + s >>> 1) >>> 0;
  }
  function Yr(t, e, n) {
    let r = 0;
    for (let o = 0;o < 32; o += 8) {
      let i = t >>> o & 255, s = e >>> o & 255, a = n >>> o & 255;
      r += Math.abs(i - a) - Math.abs(s - a);
    }
    return r <= 0 ? e : t;
  }
  function Tn(t) {
    return t < 0 ? 0 : t > 255 ? 255 : t;
  }
  function jr(t, e, n) {
    let r = 0;
    for (let o = 0;o < 32; o += 8) {
      let i = t >>> o & 255, s = e >>> o & 255, a = n >>> o & 255;
      r |= Tn(i + s - a) << o;
    }
    return r >>> 0;
  }
  function Jr(t, e) {
    let n = 0;
    for (let r = 0;r < 32; r += 8) {
      let o = t >>> r & 255, i = e >>> r & 255, s = o - i, a = Math.trunc(s / 2);
      n |= Tn(o + a) << r;
    }
    return n >>> 0;
  }
  function Rn(t, e, n, r, o, i) {
    let s = 1 << r;
    for (let a = 0;a < n; a++)
      for (let c = 0;c < e; c++) {
        let u = a * e + c, m;
        if (c === 0 && a === 0)
          m = -16777216;
        else if (a === 0)
          m = t[u - 1];
        else if (c === 0)
          m = t[u - e];
        else {
          let l = (a >>> r) * i + (c >>> r), b = o[l] >>> 8 & 15, p = t[u - 1], d = t[u - e], h = t[u - e - 1], x = t[u - e + 1];
          m = In(b, p, d, h, x);
        }
        t[u] = t2(t[u], m);
      }
  }
  function t2(t, e) {
    return (((t >>> 24) + (e >>> 24) & 255) << 24 | ((t >>> 16) + (e >>> 16) & 255) << 16 | ((t >>> 8) + (e >>> 8) & 255) << 8 | t + e & 255) >>> 0;
  }
  var Mn = 47, ot = 256, Wn = 11, te = 506832829, Vn = 0, Hn = 1, kn = 2, On = 3;
  function ee(t) {
    let e = new Qt(t), n = e.readBits(8);
    if (n !== Mn)
      throw Error(`Invalid VP8L signature: expected 0x${Mn.toString(16)}, got 0x${n.toString(16)}`);
    let r = e2(e), o = Gn(e, r), i = r.width * r.height, s = new Uint8Array(i * 4);
    for (let a = 0;a < i; a++) {
      let c = o[a], u = a * 4;
      s[u] = c >>> 16 & 255, s[u + 1] = c >>> 8 & 255, s[u + 2] = c & 255, s[u + 3] = c >>> 24 & 255;
    }
    return { data: s, width: r.width, height: r.height, hasAlpha: r.hasAlpha };
  }
  function zn(t, e, n) {
    let r = new Qt(t);
    return Gn(r, { width: e, height: n, hasAlpha: !1, version: 0 });
  }
  function e2(t) {
    let e = t.readBits(14), n = t.readBits(14), r = t.readBit() === 1, o = t.readBits(3);
    if (o !== 0)
      throw Error(`Unsupported VP8L version: ${o}`);
    return { width: e + 1, height: n + 1, hasAlpha: r, version: o };
  }
  function Gn(t, e) {
    let n = [], r = e.width;
    while (t.readBit() === 1) {
      if (n.length >= 4)
        throw Error("VP8L: more than 4 transforms");
      let h = t.readBits(2);
      if (h === kn)
        n.push({ type: h });
      else if (h === Vn) {
        let x = t.readBits(3) + 2, y = r + (1 << x) - 1 >>> x, A = e.height + (1 << x) - 1 >>> x, P = Jt(t, y, A);
        n.push({ type: h, bits: x, modeImage: P, modeWidth: y, modeHeight: A });
      } else if (h === Hn) {
        let x = t.readBits(3) + 2, y = r + (1 << x) - 1 >>> x, A = e.height + (1 << x) - 1 >>> x, P = Jt(t, y, A);
        n.push({ type: h, bits: x, modeImage: P, modeWidth: y, modeHeight: A });
      } else if (h === On) {
        let x = t.readBits(8) + 1, y = Jt(t, x, 1), A = Ln(y), P = Wt(x), _ = (r + P - 1) / P | 0;
        r = _, n.push({ type: h, palette: A, encodedWidth: _ });
      } else
        throw Error(`VP8L: unknown transform type ${h}`);
    }
    let o = 0;
    if (t.readBit() === 1) {
      if (o = t.readBits(4), o < 1 || o > Wn)
        throw Error(`Invalid color cache bits: ${o}`);
    }
    let i = o > 0 ? 1 << o : 0, s = i > 0 ? new Uint32Array(i) : null, a = 0, c = null, u = 0, m = 1;
    if (t.readBit() === 1) {
      a = t.readBits(3) + 2, u = r + (1 << a) - 1 >>> a;
      let h = e.height + (1 << a) - 1 >>> a;
      c = Jt(t, u, h);
      let x = 0;
      for (let y = 0;y < c.length; y++) {
        let A = c[y], P = (A >>> 16 & 255) * 256 + (A >>> 8 & 255);
        if (P > x)
          x = P;
      }
      m = x + 1;
    }
    let l = ot + mt + i, b = [];
    for (let h = 0;h < m; h++)
      b.push({ green: tt(t, l), red: tt(t, 256), blue: tt(t, 256), alpha: tt(t, 256), distance: tt(t, vt) });
    let p;
    if (c)
      p = n2(t, b, r, e.height, a, c, u, o, s);
    else {
      let h = b[0];
      p = qn(t, h.green, h.red, h.blue, h.alpha, h.distance, r, e.height, o, s);
    }
    let d = r;
    for (let h = n.length - 1;h >= 0; h--) {
      let x = n[h];
      if (x.type === kn)
        r2(p);
      else if (x.type === Vn)
        Rn(p, d, e.height, x.bits, x.modeImage, x.modeWidth);
      else if (x.type === Hn)
        _n(p, d, e.height, x.bits, x.modeImage, x.modeWidth);
      else if (x.type === On) {
        let y = x.palette, A = Wt(y.length), P = d * A, _ = Math.min(P, e.width);
        p = Sn(p, d, _, e.height, y), d = _;
      }
    }
    return p;
  }
  function Jt(t, e, n) {
    let r = 0;
    if (t.readBit() === 1) {
      if (r = t.readBits(4), r < 1 || r > Wn)
        throw Error(`Invalid sub-image color cache bits: ${r}`);
    }
    let o = r > 0 ? 1 << r : 0, i = o > 0 ? new Uint32Array(o) : null, s = ot + mt + o, a = tt(t, s), c = tt(t, 256), u = tt(t, 256), m = tt(t, 256), l = tt(t, vt);
    return qn(t, a, c, u, m, l, e, n, r, i);
  }
  function qn(t, e, n, r, o, i, s, a, c, u) {
    let m = u ? u.length : 0, l = s * a, b = new Uint32Array(l), p = 0;
    while (p < l) {
      let d = e.readSymbol(t);
      if (d < ot) {
        let h = d, x = n.readSymbol(t), y = r.readSymbol(t), P = (o.readSymbol(t) & 255) << 24 | (x & 255) << 16 | (h & 255) << 8 | y & 255;
        if (b[p++] = P, u) {
          let _ = Math.imul(P, te) >>> 32 - c & m - 1;
          u[_] = P;
        }
      } else if (d < ot + mt) {
        let h = d - ot, x = Se(h, t.readBits(Ot[h])), y = i.readSymbol(t), A = Ue(y, t.readBits(It[y])), P = Pe(s, A);
        if (p - P < 0)
          throw Error(`VP8L: backreference distance ${P} > position ${p}`);
        let F = Math.min(p + x, l);
        for (let w = p;w < F; w++) {
          let f = b[w - P];
          if (b[w] = f, u) {
            let B = Math.imul(f, te) >>> 32 - c & m - 1;
            u[B] = f;
          }
        }
        p = F;
      } else {
        if (!u)
          throw Error("VP8L: color-cache code with no cache");
        let h = d - ot - mt;
        if (h >= m)
          throw Error(`VP8L: color-cache index ${h} out of range`);
        b[p++] = u[h];
      }
    }
    return b;
  }
  function n2(t, e, n, r, o, i, s, a, c) {
    let u = c ? c.length : 0, m = n * r, l = new Uint32Array(m), b = 0, p = -1, d = -1, h = e[0];
    while (b < m) {
      let x = b % n, y = b / n | 0, A = x >>> o, P = y >>> o;
      if (A !== p || P !== d) {
        p = A, d = P;
        let F = i[P * s + A], w = (F >>> 16 & 255) * 256 + (F >>> 8 & 255);
        if (w >= e.length)
          throw Error(`VP8L: meta-Huffman group index ${w} out of range`);
        h = e[w];
      }
      let _ = h.green.readSymbol(t);
      if (_ < ot) {
        let F = _, w = h.red.readSymbol(t), f = h.blue.readSymbol(t), C = (h.alpha.readSymbol(t) & 255) << 24 | (w & 255) << 16 | (F & 255) << 8 | f & 255;
        if (l[b++] = C, c) {
          let L = Math.imul(C, te) >>> 32 - a & u - 1;
          c[L] = C;
        }
      } else if (_ < ot + mt) {
        let F = _ - ot, w = Se(F, t.readBits(Ot[F])), f = h.distance.readSymbol(t), B = Ue(f, t.readBits(It[f])), C = Pe(n, B);
        if (b - C < 0)
          throw Error(`VP8L: backreference distance ${C} > position ${b}`);
        let v = Math.min(b + w, m);
        for (let N = b;N < v; N++) {
          let T = l[N - C];
          if (l[N] = T, c) {
            let k = Math.imul(T, te) >>> 32 - a & u - 1;
            c[k] = T;
          }
        }
        b = v;
      } else {
        if (!c)
          throw Error("VP8L: color-cache code with no cache");
        let F = _ - ot - mt;
        if (F >= u)
          throw Error(`VP8L: color-cache index ${F} out of range`);
        l[b++] = c[F];
      }
    }
    return l;
  }
  function r2(t) {
    for (let e = 0;e < t.length; e++) {
      let n = t[e], r = n & 4278190080, o = n >>> 16 & 255, i = n >>> 8 & 255, s = n & 255, a = o + i & 255, c = s + i & 255;
      t[e] = (r | a << 16 | i << 8 | c) >>> 0;
    }
  }
  function ne(t, e, n) {
    if (t.length < 1)
      throw Error("ts-webp: ALPH chunk shorter than 1-byte header");
    let r = t[0], o = r & 3, i = r >> 2 & 3, s = r >> 4 & 3, a = r >> 6 & 3;
    if (a !== 0)
      throw Error(`ts-webp: ALPH header reserved bits must be 0 (got ${a})`);
    if (o !== 0 && o !== 1)
      throw Error(`ts-webp: ALPH unsupported compression method ${o}`);
    let c = o === 0 ? o2(t.subarray(1), e, n) : i2(t.subarray(1), e, n);
    return s2(c, e, n, i, s);
  }
  function o2(t, e, n) {
    let r = e * n;
    if (t.length < r)
      throw Error(`ts-webp: ALPH uncompressed payload ${t.length} < ${r}`);
    return t.subarray(0, r);
  }
  function i2(t, e, n) {
    let r = zn(t, e, n), o = new Uint8Array(e * n);
    for (let i = 0;i < e * n; i++)
      o[i] = r[i] >>> 8 & 255;
    return o;
  }
  function s2(t, e, n, r, o) {
    let i = new Uint8Array(e * n);
    for (let s = 0;s < n; s++) {
      let a = s * e, c = s > 0 ? (s - 1) * e : -1;
      De(t, a, c >= 0 ? i : null, c, i, a, e, r);
    }
    return i;
  }
  function De(t, e, n, r, o, i, s, a) {
    switch (a) {
      case 0:
        for (let c = 0;c < s; c++)
          o[i + c] = t[e + c];
        return;
      case 1: {
        let c = n !== null ? n[r] : 0;
        for (let u = 0;u < s; u++)
          o[i + u] = c + t[e + u] & 255, c = o[i + u];
        return;
      }
      case 2:
        if (n === null) {
          De(t, e, null, 0, o, i, s, 1);
          return;
        }
        for (let c = 0;c < s; c++)
          o[i + c] = n[r + c] + t[e + c] & 255;
        return;
      case 3: {
        if (n === null) {
          De(t, e, null, 0, o, i, s, 1);
          return;
        }
        let c = n[r], u = c;
        for (let m = 0;m < s; m++) {
          let l = n[r + m], b = u + l - c, p = b < 0 ? 0 : b > 255 ? 255 : b;
          u = t[e + m] + p & 255, o[i + m] = u, c = l;
        }
      }
    }
  }
  function zt(t) {
    if (t.length < 12)
      throw Error("Invalid RIFF file: shorter than 12-byte container header");
    let e = new DataView(t.buffer, t.byteOffset, t.byteLength);
    if (t[0] !== 82 || t[1] !== 73 || t[2] !== 70 || t[3] !== 70)
      throw Error("Invalid RIFF file: missing RIFF signature");
    if (t[8] !== 87 || t[9] !== 69 || t[10] !== 66 || t[11] !== 80)
      throw Error("Invalid WebP file: missing WEBP signature");
    let n = [], r = 12;
    while (r + 8 <= t.length) {
      let o = String.fromCharCode(t[r], t[r + 1], t[r + 2], t[r + 3]), i = e.getUint32(r + 4, !0), s = r + 8, a = Math.min(s + i, t.length);
      n.push({ fourCC: o, size: i, data: t.subarray(s, a), offset: s });
      let c = i + (i & 1), u = r + 8 + c;
      if (u <= r)
        break;
      r = u;
    }
    return n;
  }
  function m2(t) {
    let e = 0;
    while (t >= 2)
      t >>>= 1, e++;
    return e;
  }

  class Et {
    buf;
    bufPos;
    bufEnd;
    rangeM1;
    value;
    bitsLeft;
    eof;
    constructor(t, e = 0, n) {
      this.buf = t, this.bufPos = e, this.bufEnd = n === void 0 ? t.length : Math.min(e + n, t.length), this.rangeM1 = 254, this.value = 0, this.bitsLeft = -8, this.eof = !1, this.loadFinalBytes();
    }
    loadFinalBytes() {
      if (this.bufPos < this.bufEnd)
        this.bitsLeft += 8, this.value = this.buf[this.bufPos++] + this.value * 256;
      else if (!this.eof)
        this.value *= 256, this.bitsLeft += 8, this.eof = !0;
      else
        this.bitsLeft = 0;
    }
    readBit(t) {
      if (this.bitsLeft < 0)
        this.loadFinalBytes();
      let e = this.rangeM1 + 1, n = this.bitsLeft, r = (e - 1) * t >>> 8, o = Math.floor(this.value / 2 ** n), i, s;
      if (o > r)
        i = e - (r + 1), this.value -= (r + 1) * 2 ** n, s = 1;
      else
        i = r + 1, s = 0;
      if (i < 128) {
        let a = 7 - m2(i);
        i <<= a, this.bitsLeft -= a;
      }
      return this.rangeM1 = i - 1, s;
    }
    readSigned(t) {
      if (this.bitsLeft < 0)
        this.loadFinalBytes();
      let e = this.bitsLeft, n = this.rangeM1, r = n >>> 1, i = Math.floor(this.value / 2 ** e) > r ? -1 : 0;
      this.bitsLeft -= 1;
      let s = n + i;
      if (s |= 1, i !== 0)
        this.value -= (r + 1) * 2 ** e;
      return this.rangeM1 = s, i !== 0 ? -t : t;
    }
    readLiteral(t) {
      let e = 0;
      while (t-- > 0)
        e |= this.readBit(128) << t;
      return e;
    }
    readSignedLiteral(t) {
      let e = this.readLiteral(t);
      return this.readBit(128) ? -e : e;
    }
    position() {
      return this.bufPos;
    }
    isEof() {
      return this.eof;
    }
  }
  var Kn = 4, xt = 8, pt = new Uint8Array([0, 1, 2, 3, 6, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 0]), re = new Uint8Array([0, 1, 4, 8, 5, 2, 3, 6, 9, 12, 13, 10, 7, 11, 14, 15]), Le = new Uint8Array([173, 148, 140, 0]), ve = new Uint8Array([176, 155, 140, 135, 0]), Ie = new Uint8Array([180, 157, 141, 134, 130, 0]), Te = new Uint8Array([254, 254, 243, 230, 196, 177, 153, 140, 133, 130, 129, 0]), Zn = [Le, ve, Ie, Te], yt = (() => {
    let t = new Uint8Array(1056), e = [[[[128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128], [128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128], [128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128]], [[253, 136, 254, 255, 228, 219, 128, 128, 128, 128, 128], [189, 129, 242, 255, 227, 213, 255, 219, 128, 128, 128], [106, 126, 227, 252, 214, 209, 255, 255, 128, 128, 128]], [[1, 98, 248, 255, 236, 226, 255, 255, 128, 128, 128], [181, 133, 238, 254, 221, 234, 255, 154, 128, 128, 128], [78, 134, 202, 247, 198, 180, 255, 219, 128, 128, 128]], [[1, 185, 249, 255, 243, 255, 128, 128, 128, 128, 128], [184, 150, 247, 255, 236, 224, 128, 128, 128, 128, 128], [77, 110, 216, 255, 236, 230, 128, 128, 128, 128, 128]], [[1, 101, 251, 255, 241, 255, 128, 128, 128, 128, 128], [170, 139, 241, 252, 236, 209, 255, 255, 128, 128, 128], [37, 116, 196, 243, 228, 255, 255, 255, 128, 128, 128]], [[1, 204, 254, 255, 245, 255, 128, 128, 128, 128, 128], [207, 160, 250, 255, 238, 128, 128, 128, 128, 128, 128], [102, 103, 231, 255, 211, 171, 128, 128, 128, 128, 128]], [[1, 152, 252, 255, 240, 255, 128, 128, 128, 128, 128], [177, 135, 243, 255, 234, 225, 128, 128, 128, 128, 128], [80, 129, 211, 255, 194, 224, 128, 128, 128, 128, 128]], [[1, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128], [246, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128], [255, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128]]], [[[198, 35, 237, 223, 193, 187, 162, 160, 145, 155, 62], [131, 45, 198, 221, 172, 176, 220, 157, 252, 221, 1], [68, 47, 146, 208, 149, 167, 221, 162, 255, 223, 128]], [[1, 149, 241, 255, 221, 224, 255, 255, 128, 128, 128], [184, 141, 234, 253, 222, 220, 255, 199, 128, 128, 128], [81, 99, 181, 242, 176, 190, 249, 202, 255, 255, 128]], [[1, 129, 232, 253, 214, 197, 242, 196, 255, 255, 128], [99, 121, 210, 250, 201, 198, 255, 202, 128, 128, 128], [23, 91, 163, 242, 170, 187, 247, 210, 255, 255, 128]], [[1, 200, 246, 255, 234, 255, 128, 128, 128, 128, 128], [109, 178, 241, 255, 231, 245, 255, 255, 128, 128, 128], [44, 130, 201, 253, 205, 192, 255, 255, 128, 128, 128]], [[1, 132, 239, 251, 219, 209, 255, 165, 128, 128, 128], [94, 136, 225, 251, 218, 190, 255, 255, 128, 128, 128], [22, 100, 174, 245, 186, 161, 255, 199, 128, 128, 128]], [[1, 182, 249, 255, 232, 235, 128, 128, 128, 128, 128], [124, 143, 241, 255, 227, 234, 128, 128, 128, 128, 128], [35, 77, 181, 251, 193, 211, 255, 205, 128, 128, 128]], [[1, 157, 247, 255, 236, 231, 255, 255, 128, 128, 128], [121, 141, 235, 255, 225, 227, 255, 255, 128, 128, 128], [45, 99, 188, 251, 195, 217, 255, 224, 128, 128, 128]], [[1, 1, 251, 255, 213, 255, 128, 128, 128, 128, 128], [203, 1, 248, 255, 255, 128, 128, 128, 128, 128, 128], [137, 1, 177, 255, 224, 255, 128, 128, 128, 128, 128]]], [[[253, 9, 248, 251, 207, 208, 255, 192, 128, 128, 128], [175, 13, 224, 243, 193, 185, 249, 198, 255, 255, 128], [73, 17, 171, 221, 161, 179, 236, 167, 255, 234, 128]], [[1, 95, 247, 253, 212, 183, 255, 255, 128, 128, 128], [239, 90, 244, 250, 211, 209, 255, 255, 128, 128, 128], [155, 77, 195, 248, 188, 195, 255, 255, 128, 128, 128]], [[1, 24, 239, 251, 218, 219, 255, 205, 128, 128, 128], [201, 51, 219, 255, 196, 186, 128, 128, 128, 128, 128], [69, 46, 190, 239, 201, 218, 255, 228, 128, 128, 128]], [[1, 191, 251, 255, 255, 128, 128, 128, 128, 128, 128], [223, 165, 249, 255, 213, 255, 128, 128, 128, 128, 128], [141, 124, 248, 255, 255, 128, 128, 128, 128, 128, 128]], [[1, 16, 248, 255, 255, 128, 128, 128, 128, 128, 128], [190, 36, 230, 255, 236, 255, 128, 128, 128, 128, 128], [149, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128]], [[1, 226, 255, 128, 128, 128, 128, 128, 128, 128, 128], [247, 192, 255, 128, 128, 128, 128, 128, 128, 128, 128], [240, 128, 255, 128, 128, 128, 128, 128, 128, 128, 128]], [[1, 134, 252, 255, 255, 128, 128, 128, 128, 128, 128], [213, 62, 250, 255, 255, 128, 128, 128, 128, 128, 128], [55, 93, 255, 128, 128, 128, 128, 128, 128, 128, 128]], [[128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128], [128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128], [128, 128, 128, 128, 128, 128, 128, 128, 128, 128, 128]]], [[[202, 24, 213, 235, 186, 191, 220, 160, 240, 175, 255], [126, 38, 182, 232, 169, 184, 228, 174, 255, 187, 128], [61, 46, 138, 219, 151, 178, 240, 170, 255, 216, 128]], [[1, 112, 230, 250, 199, 191, 247, 159, 255, 255, 128], [166, 109, 228, 252, 211, 215, 255, 174, 128, 128, 128], [39, 77, 162, 232, 172, 180, 245, 178, 255, 255, 128]], [[1, 52, 220, 246, 198, 199, 249, 220, 255, 255, 128], [124, 74, 191, 243, 183, 193, 250, 221, 255, 255, 128], [24, 71, 130, 219, 154, 170, 243, 182, 255, 255, 128]], [[1, 182, 225, 249, 219, 240, 255, 224, 128, 128, 128], [149, 150, 226, 252, 216, 205, 255, 171, 128, 128, 128], [28, 108, 170, 242, 183, 194, 254, 223, 255, 255, 128]], [[1, 81, 230, 252, 204, 203, 255, 192, 128, 128, 128], [123, 102, 209, 247, 188, 196, 255, 233, 128, 128, 128], [20, 95, 153, 243, 164, 173, 255, 203, 128, 128, 128]], [[1, 222, 248, 255, 216, 213, 128, 128, 128, 128, 128], [168, 175, 246, 252, 235, 205, 255, 255, 128, 128, 128], [47, 116, 215, 255, 211, 212, 255, 255, 128, 128, 128]], [[1, 121, 236, 253, 212, 214, 255, 255, 128, 128, 128], [141, 84, 213, 252, 201, 202, 255, 219, 128, 128, 128], [42, 80, 160, 240, 162, 185, 255, 205, 128, 128, 128]], [[1, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128], [244, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128], [238, 1, 255, 128, 128, 128, 128, 128, 128, 128, 128]]]], n = 0;
    for (let r = 0;r < 4; r++)
      for (let o = 0;o < 8; o++)
        for (let i = 0;i < 3; i++)
          for (let s = 0;s < 11; s++)
            t[n++] = e[r][o][i][s];
    return t;
  })(), oe = (() => {
    let t = new Uint8Array(1056), e = [[[[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[176, 246, 255, 255, 255, 255, 255, 255, 255, 255, 255], [223, 241, 252, 255, 255, 255, 255, 255, 255, 255, 255], [249, 253, 253, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 244, 252, 255, 255, 255, 255, 255, 255, 255, 255], [234, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [253, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 246, 254, 255, 255, 255, 255, 255, 255, 255, 255], [239, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 254, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 248, 254, 255, 255, 255, 255, 255, 255, 255, 255], [251, 255, 254, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [251, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 254, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 254, 253, 255, 254, 255, 255, 255, 255, 255, 255], [250, 255, 254, 255, 254, 255, 255, 255, 255, 255, 255], [254, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]]], [[[217, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [225, 252, 241, 253, 255, 255, 254, 255, 255, 255, 255], [234, 250, 241, 250, 253, 255, 253, 254, 255, 255, 255]], [[255, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255], [223, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [238, 253, 254, 254, 255, 255, 255, 255, 255, 255, 255]], [[255, 248, 254, 255, 255, 255, 255, 255, 255, 255, 255], [249, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 253, 255, 255, 255, 255, 255, 255, 255, 255, 255], [247, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [252, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [253, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 254, 253, 255, 255, 255, 255, 255, 255, 255, 255], [250, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]]], [[[186, 251, 250, 255, 255, 255, 255, 255, 255, 255, 255], [234, 251, 244, 254, 255, 255, 255, 255, 255, 255, 255], [251, 251, 243, 253, 254, 255, 254, 255, 255, 255, 255]], [[255, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [236, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [251, 253, 253, 254, 254, 255, 255, 255, 255, 255, 255]], [[255, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [254, 254, 254, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255], [254, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]]], [[[248, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [250, 254, 252, 254, 255, 255, 255, 255, 255, 255, 255], [248, 254, 249, 253, 255, 255, 255, 255, 255, 255, 255]], [[255, 253, 253, 255, 255, 255, 255, 255, 255, 255, 255], [246, 253, 253, 255, 255, 255, 255, 255, 255, 255, 255], [252, 254, 251, 254, 254, 255, 255, 255, 255, 255, 255]], [[255, 254, 252, 255, 255, 255, 255, 255, 255, 255, 255], [248, 254, 253, 255, 255, 255, 255, 255, 255, 255, 255], [253, 255, 254, 254, 255, 255, 255, 255, 255, 255, 255]], [[255, 251, 254, 255, 255, 255, 255, 255, 255, 255, 255], [245, 251, 254, 255, 255, 255, 255, 255, 255, 255, 255], [253, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 251, 253, 255, 255, 255, 255, 255, 255, 255, 255], [252, 253, 254, 255, 255, 255, 255, 255, 255, 255, 255], [255, 254, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 252, 255, 255, 255, 255, 255, 255, 255, 255, 255], [249, 255, 254, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 254, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 253, 255, 255, 255, 255, 255, 255, 255, 255], [250, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]], [[255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [254, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255], [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]]]], n = 0;
    for (let r = 0;r < 4; r++)
      for (let o = 0;o < 8; o++)
        for (let i = 0;i < 3; i++)
          for (let s = 0;s < 11; s++)
            t[n++] = e[r][o][i][s];
    return t;
  })(), At = new Uint16Array([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112, 114, 116, 119, 122, 125, 128, 131, 134, 137, 140, 143, 146, 149, 152, 155, 158, 161, 164, 167, 170, 173, 177, 181, 185, 189, 193, 197, 201, 205, 209, 213, 217, 221, 225, 229, 234, 239, 245, 249, 254, 259, 264, 269, 274, 279, 284]), Bt = new Uint16Array([4, 5, 6, 7, 8, 9, 10, 10, 11, 12, 13, 14, 15, 16, 17, 17, 18, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 25, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 93, 95, 96, 98, 100, 101, 102, 104, 106, 108, 110, 112, 114, 116, 118, 122, 124, 126, 128, 130, 132, 134, 136, 138, 140, 143, 145, 148, 151, 154, 157]);
  function q(t) {
    return t < 0 ? 0 : t > 127 ? 127 : t;
  }
  var Ft = 0, Gt = 2, qt = 3, Kt = 1, b2 = 10, Zt = 0, Re = 1, Ne = 2, Me = 3, Ve = 4, He = 5, ke = 6, Oe = 7, We = 8, ze = 9, it = 10, Y1 = new Int8Array([-b2, 2, 4, 6, -Ft, -Gt, -qt, -Kt]), j1 = new Uint8Array([145, 156, 163, 128]), J1 = new Int8Array([-Ft, 2, -Gt, 4, -qt, -Kt]), t5 = new Uint8Array([142, 114, 183]), e5 = new Int8Array([-Zt, 2, -Re, 4, -Ne, 6, 8, 12, -Me, 10, -Ve, -He, -ke, 14, -Oe, 16, -We, -ze]), $n = (() => {
    let t = [[[231, 120, 48, 89, 115, 113, 120, 152, 112], [152, 179, 64, 126, 170, 118, 46, 70, 95], [175, 69, 143, 80, 85, 82, 72, 155, 103], [56, 58, 10, 171, 218, 189, 17, 13, 152], [114, 26, 17, 163, 44, 195, 21, 10, 173], [121, 24, 80, 195, 26, 62, 44, 64, 85], [144, 71, 10, 38, 171, 213, 144, 34, 26], [170, 46, 55, 19, 136, 160, 33, 206, 71], [63, 20, 8, 114, 114, 208, 12, 9, 226], [81, 40, 11, 96, 182, 84, 29, 16, 36]], [[134, 183, 89, 137, 98, 101, 106, 165, 148], [72, 187, 100, 130, 157, 111, 32, 75, 80], [66, 102, 167, 99, 74, 62, 40, 234, 128], [41, 53, 9, 178, 241, 141, 26, 8, 107], [74, 43, 26, 146, 73, 166, 49, 23, 157], [65, 38, 105, 160, 51, 52, 31, 115, 128], [104, 79, 12, 27, 217, 255, 87, 17, 7], [87, 68, 71, 44, 114, 51, 15, 186, 23], [47, 41, 14, 110, 182, 183, 21, 17, 194], [66, 45, 25, 102, 197, 189, 23, 18, 22]], [[88, 88, 147, 150, 42, 46, 45, 196, 205], [43, 97, 183, 117, 85, 38, 35, 179, 61], [39, 53, 200, 87, 26, 21, 43, 232, 171], [56, 34, 51, 104, 114, 102, 29, 93, 77], [39, 28, 85, 171, 58, 165, 90, 98, 64], [34, 22, 116, 206, 23, 34, 43, 166, 73], [107, 54, 32, 26, 51, 1, 81, 43, 31], [68, 25, 106, 22, 64, 171, 36, 225, 114], [34, 19, 21, 102, 132, 188, 16, 76, 124], [62, 18, 78, 95, 85, 57, 50, 48, 51]], [[193, 101, 35, 159, 215, 111, 89, 46, 111], [60, 148, 31, 172, 219, 228, 21, 18, 111], [112, 113, 77, 85, 179, 255, 38, 120, 114], [40, 42, 1, 196, 245, 209, 10, 25, 109], [88, 43, 29, 140, 166, 213, 37, 43, 154], [61, 63, 30, 155, 67, 45, 68, 1, 209], [100, 80, 8, 43, 154, 1, 51, 26, 71], [142, 78, 78, 16, 255, 128, 34, 197, 171], [41, 40, 5, 102, 211, 183, 4, 1, 221], [51, 50, 17, 168, 209, 192, 23, 25, 82]], [[138, 31, 36, 171, 27, 166, 38, 44, 229], [67, 87, 58, 169, 82, 115, 26, 59, 179], [63, 59, 90, 180, 59, 166, 93, 73, 154], [40, 40, 21, 116, 143, 209, 34, 39, 175], [47, 15, 16, 183, 34, 223, 49, 45, 183], [46, 17, 33, 183, 6, 98, 15, 32, 183], [57, 46, 22, 24, 128, 1, 54, 17, 37], [65, 32, 73, 115, 28, 128, 23, 128, 205], [40, 3, 9, 115, 51, 192, 18, 6, 223], [87, 37, 9, 115, 59, 77, 64, 21, 47]], [[104, 55, 44, 218, 9, 54, 53, 130, 226], [64, 90, 70, 205, 40, 41, 23, 26, 57], [54, 57, 112, 184, 5, 41, 38, 166, 213], [30, 34, 26, 133, 152, 116, 10, 32, 134], [39, 19, 53, 221, 26, 114, 32, 73, 255], [31, 9, 65, 234, 2, 15, 1, 118, 73], [75, 32, 12, 51, 192, 255, 160, 43, 51], [88, 31, 35, 67, 102, 85, 55, 186, 85], [56, 21, 23, 111, 59, 205, 45, 37, 192], [55, 38, 70, 124, 73, 102, 1, 34, 98]], [[125, 98, 42, 88, 104, 85, 117, 175, 82], [95, 84, 53, 89, 128, 100, 113, 101, 45], [75, 79, 123, 47, 51, 128, 81, 171, 1], [57, 17, 5, 71, 102, 57, 53, 41, 49], [38, 33, 13, 121, 57, 73, 26, 1, 85], [41, 10, 67, 138, 77, 110, 90, 47, 114], [115, 21, 2, 10, 102, 255, 166, 23, 6], [101, 29, 16, 10, 85, 128, 101, 196, 26], [57, 18, 10, 102, 102, 213, 34, 20, 43], [117, 20, 15, 36, 163, 128, 68, 1, 26]], [[102, 61, 71, 37, 34, 53, 31, 243, 192], [69, 60, 71, 38, 73, 119, 28, 222, 37], [68, 45, 128, 34, 1, 47, 11, 245, 171], [62, 17, 19, 70, 146, 85, 55, 62, 70], [37, 43, 37, 154, 100, 163, 85, 160, 1], [63, 9, 92, 136, 28, 64, 32, 201, 85], [75, 15, 9, 9, 64, 255, 184, 119, 16], [86, 6, 28, 5, 64, 255, 25, 248, 1], [56, 8, 17, 132, 137, 255, 55, 116, 128], [58, 15, 20, 82, 135, 57, 26, 121, 40]], [[164, 50, 31, 137, 154, 133, 25, 35, 218], [51, 103, 44, 131, 131, 123, 31, 6, 158], [86, 40, 64, 135, 148, 224, 45, 183, 128], [22, 26, 17, 131, 240, 154, 14, 1, 209], [45, 16, 21, 91, 64, 222, 7, 1, 197], [56, 21, 39, 155, 60, 138, 23, 102, 213], [83, 12, 13, 54, 192, 255, 68, 47, 28], [85, 26, 85, 85, 128, 128, 32, 146, 171], [18, 11, 7, 63, 144, 171, 4, 4, 246], [35, 27, 10, 146, 174, 171, 12, 26, 128]], [[190, 80, 35, 99, 180, 80, 126, 54, 45], [85, 126, 47, 87, 176, 51, 41, 20, 32], [101, 75, 128, 139, 118, 146, 116, 128, 85], [56, 41, 15, 176, 236, 85, 37, 9, 62], [71, 30, 17, 119, 118, 255, 17, 18, 138], [101, 38, 60, 138, 55, 70, 43, 26, 142], [146, 36, 19, 30, 171, 255, 97, 27, 20], [138, 45, 61, 62, 219, 1, 81, 188, 64], [32, 41, 20, 117, 151, 142, 20, 21, 163], [112, 19, 12, 61, 195, 128, 48, 4, 24]]], e = new Uint8Array(it * it * (it - 1)), n = 0;
    for (let r = 0;r < it; r++)
      for (let o = 0;o < it; o++)
        for (let i = 0;i < it - 1; i++)
          e[n++] = t[r][o][i];
    return e;
  })(), Xn = 0, Qn = 1, Yn = 2, jn = 3;
  function x2(t, e) {
    let n;
    if (!t.readBit(e[3]))
      if (!t.readBit(e[4]))
        n = 2;
      else
        n = 3 + t.readBit(e[5]);
    else if (!t.readBit(e[6]))
      if (!t.readBit(e[7]))
        n = 5 + t.readBit(159);
      else
        n = 7 + 2 * t.readBit(165), n += t.readBit(145);
    else {
      let r = t.readBit(e[8]), o = t.readBit(e[9 + r]), i = 2 * r + o, s = Zn[i];
      n = 0;
      for (let a = 0;s[a] !== 0; a++)
        n += n + t.readBit(s[a]);
      n += 3 + (8 << i);
    }
    return n;
  }
  function Ge(t, e, n, r) {
    let o = e * xt * 3 * 11 + n * 3 * 11 + r * 11;
    return t.subarray(o, o + 11);
  }
  function ie(t, e, n, r, o, i, s, a) {
    let c = o, u = Ge(i, n, pt[c], r);
    for (;c < 16; c++) {
      if (!t.readBit(u[0]))
        return c;
      while (!t.readBit(u[1])) {
        if (c++, c === 16)
          return 16;
        u = Ge(i, n, pt[c], 0);
      }
      let m, l;
      if (!t.readBit(u[2]))
        m = 1, l = 1;
      else
        m = x2(t, u), l = 2;
      let b = c > 0 ? a : s;
      if (e[re[c]] = t.readSigned(m) * b, c + 1 < 16)
        u = Ge(i, n, pt[c + 1], l);
    }
    return 16;
  }
  var se = 4, Jn = 4, tr = 4, er = 3;
  function nr(t) {
    if (t.length < 10)
      throw Error("VP8: chunk shorter than 10-byte frame header");
    let e = t[0] | t[1] << 8 | t[2] << 16;
    if ((e & 1) !== 0)
      throw Error("VP8: only keyframes are supported (WebP never embeds inter-frames)");
    let r = e >> 1 & 7;
    if (r > 3)
      throw Error(`VP8: unknown profile ${r}`);
    let o = (e >> 4 & 1) === 1;
    if (!o)
      throw Error("VP8: frame is not displayable");
    let i = e >> 5 & 524287;
    if (t[3] !== 157 || t[4] !== 1 || t[5] !== 42)
      throw Error("VP8: invalid keyframe start code");
    let s = t[6] | t[7] << 8, a = t[8] | t[9] << 8, c = s & 16383, u = a & 16383, m = s >> 14, l = a >> 14;
    if (c === 0 || u === 0)
      throw Error("VP8: zero dimension");
    let b = 10;
    if (b + i > t.length)
      throw Error("VP8: declared first-partition size exceeds chunk length");
    let p = new Et(t, b, i), d = p.readBit(128), h = p.readBit(128), x = p2(p), y = f2(p), A = 1 << p.readLiteral(2), P = b + i, _ = d2(p, x);
    p.readBit(128);
    let F = new Uint8Array(yt);
    for (let f = 0;f < Kn; f++)
      for (let B = 0;B < xt; B++)
        for (let C = 0;C < 3; C++)
          for (let L = 0;L < 11; L++) {
            let v = f * xt * 3 * 11 + B * 3 * 11 + C * 11 + L;
            if (p.readBit(oe[v]) === 1)
              F[v] = p.readLiteral(8);
          }
    let w = null;
    if (p.readBit(128) === 1)
      w = p.readLiteral(8);
    return { frame: { keyframe: !0, version: r, showFrame: o, firstPartSize: i, width: c, height: u, xScale: m, yScale: l }, numPartitions: A, partitionsOffset: P, colorSpace: d, clampType: h, segmentation: x, filter: y, quant: _, bool: p, probSkipFalse: w, coefProbs: F };
  }
  function p2(t) {
    let e = [];
    for (let s = 0;s < se; s++)
      e.push({ quantiser: 0, filterStrength: 0 });
    let n = new Uint8Array(er);
    n.fill(255);
    let r = t.readBit(128) === 1, o = !1, i = !0;
    if (r) {
      if (o = t.readBit(128) === 1, t.readBit(128) === 1) {
        i = t.readBit(128) === 1;
        for (let s = 0;s < se; s++)
          e[s].quantiser = t.readBit(128) === 1 ? t.readSignedLiteral(7) : 0;
        for (let s = 0;s < se; s++)
          e[s].filterStrength = t.readBit(128) === 1 ? t.readSignedLiteral(6) : 0;
      }
      if (o)
        for (let s = 0;s < er; s++)
          n[s] = t.readBit(128) === 1 ? t.readLiteral(8) : 255;
    }
    return { useSegment: r, updateMap: o, absoluteDelta: i, segments: e, segmentTreeProbs: n };
  }
  function f2(t) {
    let e = t.readBit(128) === 1, n = t.readLiteral(6), r = t.readLiteral(3), o = t.readBit(128) === 1, i = new Int8Array(Jn), s = new Int8Array(tr);
    if (o) {
      if (t.readBit(128) === 1) {
        for (let c = 0;c < Jn; c++)
          if (t.readBit(128) === 1)
            i[c] = t.readSignedLiteral(6);
        for (let c = 0;c < tr; c++)
          if (t.readBit(128) === 1)
            s[c] = t.readSignedLiteral(6);
      }
    }
    return { simple: e, level: n, sharpness: r, useLfDelta: o, refLfDelta: i, modeLfDelta: s, filterType: n === 0 ? 0 : e ? 1 : 2 };
  }
  function d2(t, e) {
    let n = t.readLiteral(7), r = t.readBit(128) === 1 ? t.readSignedLiteral(4) : 0, o = t.readBit(128) === 1 ? t.readSignedLiteral(4) : 0, i = t.readBit(128) === 1 ? t.readSignedLiteral(4) : 0, s = t.readBit(128) === 1 ? t.readSignedLiteral(4) : 0, a = t.readBit(128) === 1 ? t.readSignedLiteral(4) : 0, c = [];
    for (let u = 0;u < se; u++) {
      let m;
      if (e.useSegment) {
        if (m = e.segments[u].quantiser, !e.absoluteDelta)
          m += n;
      } else {
        if (u > 0) {
          c.push({ y1: [c[0].y1[0], c[0].y1[1]], y2: [c[0].y2[0], c[0].y2[1]], uv: [c[0].uv[0], c[0].uv[1]], uvQuant: c[0].uvQuant });
          continue;
        }
        m = n;
      }
      let l = Bt[q(m + r)], b = At[q(m)], p = Bt[q(m + o)] * 2, d = At[q(m + i)] * 101581 >> 16;
      if (d < 8)
        d = 8;
      let h = m + s, x = Bt[h < 0 ? 0 : h > 117 ? 117 : h], y = At[q(m + a)];
      c.push({ y1: [l, b], y2: [p, d], uv: [x, y], uvQuant: m + a });
    }
    return c;
  }
  function ae(t) {
    return Math.imul(t, 85627) >> 16;
  }
  function ce(t) {
    return Math.imul(t, 35468) >> 16;
  }
  function wt(t) {
    return t < 0 ? 0 : t > 255 ? 255 : t;
  }
  function st(t, e, n, r) {
    let o = new Int32Array(16);
    for (let i = 0;i < 4; i++) {
      let s = t[i + 0] + t[i + 8], a = t[i + 0] - t[i + 8], c = ce(t[i + 4]) - ae(t[i + 12]), u = ae(t[i + 4]) + ce(t[i + 12]);
      o[i * 4 + 0] = s + u, o[i * 4 + 1] = a + c, o[i * 4 + 2] = a - c, o[i * 4 + 3] = s - u;
    }
    for (let i = 0;i < 4; i++) {
      let s = o[i] + 4, a = s + o[i + 8], c = s - o[i + 8], u = ce(o[i + 4]) - ae(o[i + 12]), m = ae(o[i + 4]) + ce(o[i + 12]), l = r + i * n;
      e[l + 0] = wt(e[l + 0] + (a + m >> 3)), e[l + 1] = wt(e[l + 1] + (c + u >> 3)), e[l + 2] = wt(e[l + 2] + (c - u >> 3)), e[l + 3] = wt(e[l + 3] + (a - m >> 3));
    }
  }
  function ue(t) {
    let e = new Int32Array(16);
    for (let n = 0;n < 4; n++) {
      let r = t[n + 0] + t[n + 12], o = t[n + 4] + t[n + 8], i = t[n + 4] - t[n + 8], s = t[n + 0] - t[n + 12];
      e[n + 0] = r + o, e[n + 8] = r - o, e[n + 4] = s + i, e[n + 12] = s - i;
    }
    for (let n = 0;n < 4; n++) {
      let r = e[0 + n * 4] + 3, o = r + e[3 + n * 4], i = e[1 + n * 4] + e[2 + n * 4], s = e[1 + n * 4] - e[2 + n * 4], a = r - e[3 + n * 4];
      t[0 + n * 4] = o + i >> 3, t[1 + n * 4] = a + s >> 3, t[2 + n * 4] = o - i >> 3, t[3 + n * 4] = a - s >> 3;
    }
  }
  function Nt(t, e, n, r) {
    let o = t[0] + 4 >> 3;
    for (let i = 0;i < 4; i++) {
      let s = r + i * n;
      e[s + 0] = wt(e[s + 0] + o), e[s + 1] = wt(e[s + 1] + o), e[s + 2] = wt(e[s + 2] + o), e[s + 3] = wt(e[s + 3] + o);
    }
  }
  var E = 32, rr = 4, or = 5, ir = 6;
  function h2(t) {
    return t < 0 ? 0 : t > 255 ? 255 : t;
  }
  function y2(t, e) {
    for (let n = 0;n < 16; n++)
      for (let r = 0;r < 16; r++)
        t[e + n * 32 + r] = t[e - 32 + r];
  }
  function A2(t, e) {
    for (let n = 0;n < 16; n++) {
      let r = t[e + n * 32 - 1];
      for (let o = 0;o < 16; o++)
        t[e + n * 32 + o] = r;
    }
  }
  function le(t, e, n) {
    for (let r = 0;r < 16; r++)
      for (let o = 0;o < 16; o++)
        e[n + r * 32 + o] = t;
  }
  function B2(t, e) {
    let n = 16;
    for (let r = 0;r < 16; r++)
      n += t[e - 1 + r * 32] + t[e + r - 32];
    le(n >> 5, t, e);
  }
  function F2(t, e) {
    let n = 8;
    for (let r = 0;r < 16; r++)
      n += t[e - 1 + r * 32];
    le(n >> 4, t, e);
  }
  function w2(t, e) {
    let n = 8;
    for (let r = 0;r < 16; r++)
      n += t[e + r - 32];
    le(n >> 4, t, e);
  }
  function U2(t, e) {
    le(128, t, e);
  }
  function P2(t, e) {
    Ke(t, e, 16);
  }
  function sr(t, e, n) {
    switch (t) {
      case 0:
        B2(e, n);
        break;
      case 2:
        y2(e, n);
        break;
      case 3:
        A2(e, n);
        break;
      case 1:
        P2(e, n);
        break;
      case 4:
        F2(e, n);
        break;
      case 5:
        w2(e, n);
        break;
      case 6:
        U2(e, n);
        break;
    }
  }
  function me(t, e, n) {
    for (let r = 0;r < 8; r++)
      for (let o = 0;o < 8; o++)
        e[n + r * 32 + o] = t;
  }
  function _2(t, e) {
    let n = 8;
    for (let r = 0;r < 8; r++)
      n += t[e + r - 32] + t[e - 1 + r * 32];
    me(n >> 4, t, e);
  }
  function E2(t, e) {
    let n = 4;
    for (let r = 0;r < 8; r++)
      n += t[e - 1 + r * 32];
    me(n >> 3, t, e);
  }
  function g2(t, e) {
    let n = 4;
    for (let r = 0;r < 8; r++)
      n += t[e + r - 32];
    me(n >> 3, t, e);
  }
  function C2(t, e) {
    me(128, t, e);
  }
  function S2(t, e) {
    for (let n = 0;n < 8; n++)
      for (let r = 0;r < 8; r++)
        t[e + n * 32 + r] = t[e - 32 + r];
  }
  function D2(t, e) {
    for (let n = 0;n < 8; n++) {
      let r = t[e + n * 32 - 1];
      for (let o = 0;o < 8; o++)
        t[e + n * 32 + o] = r;
    }
  }
  function L2(t, e) {
    Ke(t, e, 8);
  }
  function qe(t, e, n) {
    switch (t) {
      case 0:
        _2(e, n);
        break;
      case 2:
        S2(e, n);
        break;
      case 3:
        D2(e, n);
        break;
      case 1:
        L2(e, n);
        break;
      case 4:
        E2(e, n);
        break;
      case 5:
        g2(e, n);
        break;
      case 6:
        C2(e, n);
        break;
    }
  }
  function Ke(t, e, n) {
    let r = e - 1 - 32, o = t[r];
    for (let i = 0;i < n; i++) {
      let s = t[e + i * 32 - 1];
      for (let a = 0;a < n; a++)
        t[e + i * 32 + a] = h2(t[e - 32 + a] + s - o);
    }
  }
  var R = (t, e) => t + e + 1 >> 1, g = (t, e, n) => t + 2 * e + n + 2 >> 2;
  function v2(t, e) {
    Ke(t, e, 4);
  }
  function I2(t, e) {
    let n = t[e - 32 - 1], r = t[e - 32 + 0], o = t[e - 32 + 1], i = t[e - 32 + 2], s = t[e - 32 + 3], a = t[e - 32 + 4], c = g(n, r, o), u = g(r, o, i), m = g(o, i, s), l = g(i, s, a);
    for (let b = 0;b < 4; b++) {
      let p = e + b * 32;
      t[p + 0] = c, t[p + 1] = u, t[p + 2] = m, t[p + 3] = l;
    }
  }
  function T2(t, e) {
    let n = t[e - 1 - 32], r = t[e - 1], o = t[e - 1 + 32], i = t[e - 1 + 64], s = t[e - 1 + 96], a = g(n, r, o), c = g(r, o, i), u = g(o, i, s), m = g(i, s, s);
    for (let l = 0;l < 4; l++)
      t[e + 0 + l] = a;
    for (let l = 0;l < 4; l++)
      t[e + 32 + l] = c;
    for (let l = 0;l < 4; l++)
      t[e + 64 + l] = u;
    for (let l = 0;l < 4; l++)
      t[e + 96 + l] = m;
  }
  function R2(t, e) {
    let n = 4;
    for (let r = 0;r < 4; r++)
      n += t[e + r - 32] + t[e - 1 + r * 32];
    n >>= 3;
    for (let r = 0;r < 4; r++)
      for (let o = 0;o < 4; o++)
        t[e + r * 32 + o] = n;
  }
  function U(t, e, n, r, o) {
    t[e + n + r * 32] = o;
  }
  function N2(t, e) {
    let n = t[e - 1 + 0], r = t[e - 1 + 32], o = t[e - 1 + 64], i = t[e - 1 + 96], s = t[e - 1 - 32], a = t[e + 0 - 32], c = t[e + 1 - 32], u = t[e + 2 - 32], m = t[e + 3 - 32];
    U(t, e, 0, 3, g(r, o, i)), U(t, e, 0, 2, g(n, r, o)), U(t, e, 1, 3, g(n, r, o)), U(t, e, 0, 1, g(s, n, r)), U(t, e, 1, 2, g(s, n, r)), U(t, e, 2, 3, g(s, n, r)), U(t, e, 0, 0, g(a, s, n)), U(t, e, 1, 1, g(a, s, n)), U(t, e, 2, 2, g(a, s, n)), U(t, e, 3, 3, g(a, s, n)), U(t, e, 1, 0, g(c, a, s)), U(t, e, 2, 1, g(c, a, s)), U(t, e, 3, 2, g(c, a, s)), U(t, e, 2, 0, g(u, c, a)), U(t, e, 3, 1, g(u, c, a)), U(t, e, 3, 0, g(m, u, c));
  }
  function M2(t, e) {
    let n = t[e + 0 - 32], r = t[e + 1 - 32], o = t[e + 2 - 32], i = t[e + 3 - 32], s = t[e + 4 - 32], a = t[e + 5 - 32], c = t[e + 6 - 32], u = t[e + 7 - 32];
    U(t, e, 0, 0, g(n, r, o)), U(t, e, 1, 0, g(r, o, i)), U(t, e, 0, 1, g(r, o, i)), U(t, e, 2, 0, g(o, i, s)), U(t, e, 1, 1, g(o, i, s)), U(t, e, 0, 2, g(o, i, s)), U(t, e, 3, 0, g(i, s, a)), U(t, e, 2, 1, g(i, s, a)), U(t, e, 1, 2, g(i, s, a)), U(t, e, 0, 3, g(i, s, a)), U(t, e, 3, 1, g(s, a, c)), U(t, e, 2, 2, g(s, a, c)), U(t, e, 1, 3, g(s, a, c)), U(t, e, 3, 2, g(a, c, u)), U(t, e, 2, 3, g(a, c, u)), U(t, e, 3, 3, g(c, u, u));
  }
  function V2(t, e) {
    let n = t[e - 1 + 0], r = t[e - 1 + 32], o = t[e - 1 + 64], i = t[e - 1 - 32], s = t[e + 0 - 32], a = t[e + 1 - 32], c = t[e + 2 - 32], u = t[e + 3 - 32];
    U(t, e, 0, 0, R(i, s)), U(t, e, 1, 2, R(i, s)), U(t, e, 1, 0, R(s, a)), U(t, e, 2, 2, R(s, a)), U(t, e, 2, 0, R(a, c)), U(t, e, 3, 2, R(a, c)), U(t, e, 3, 0, R(c, u)), U(t, e, 0, 3, g(o, r, n)), U(t, e, 0, 2, g(r, n, i)), U(t, e, 0, 1, g(n, i, s)), U(t, e, 1, 3, g(n, i, s)), U(t, e, 1, 1, g(i, s, a)), U(t, e, 2, 3, g(i, s, a)), U(t, e, 2, 1, g(s, a, c)), U(t, e, 3, 3, g(s, a, c)), U(t, e, 3, 1, g(a, c, u));
  }
  function H2(t, e) {
    let n = t[e + 0 - 32], r = t[e + 1 - 32], o = t[e + 2 - 32], i = t[e + 3 - 32], s = t[e + 4 - 32], a = t[e + 5 - 32], c = t[e + 6 - 32], u = t[e + 7 - 32];
    U(t, e, 0, 0, R(n, r)), U(t, e, 1, 0, R(r, o)), U(t, e, 0, 2, R(r, o)), U(t, e, 2, 0, R(o, i)), U(t, e, 1, 2, R(o, i)), U(t, e, 3, 0, R(i, s)), U(t, e, 2, 2, R(i, s)), U(t, e, 0, 1, g(n, r, o)), U(t, e, 1, 1, g(r, o, i)), U(t, e, 0, 3, g(r, o, i)), U(t, e, 2, 1, g(o, i, s)), U(t, e, 1, 3, g(o, i, s)), U(t, e, 3, 1, g(i, s, a)), U(t, e, 2, 3, g(i, s, a)), U(t, e, 3, 2, g(s, a, c)), U(t, e, 3, 3, g(a, c, u));
  }
  function k2(t, e) {
    let n = t[e - 1 + 0], r = t[e - 1 + 32], o = t[e - 1 + 64], i = t[e - 1 + 96];
    U(t, e, 0, 0, R(n, r)), U(t, e, 2, 0, R(r, o)), U(t, e, 0, 1, R(r, o)), U(t, e, 2, 1, R(o, i)), U(t, e, 0, 2, R(o, i)), U(t, e, 1, 0, g(n, r, o)), U(t, e, 3, 0, g(r, o, i)), U(t, e, 1, 1, g(r, o, i)), U(t, e, 3, 1, g(o, i, i)), U(t, e, 1, 2, g(o, i, i)), U(t, e, 3, 2, i), U(t, e, 2, 2, i), U(t, e, 0, 3, i), U(t, e, 1, 3, i), U(t, e, 2, 3, i), U(t, e, 3, 3, i);
  }
  function O2(t, e) {
    let n = t[e - 1 + 0], r = t[e - 1 + 32], o = t[e - 1 + 64], i = t[e - 1 + 96], s = t[e - 1 - 32], a = t[e + 0 - 32], c = t[e + 1 - 32], u = t[e + 2 - 32];
    U(t, e, 0, 0, R(n, s)), U(t, e, 2, 1, R(n, s)), U(t, e, 0, 1, R(r, n)), U(t, e, 2, 2, R(r, n)), U(t, e, 0, 2, R(o, r)), U(t, e, 2, 3, R(o, r)), U(t, e, 0, 3, R(i, o)), U(t, e, 3, 0, g(a, c, u)), U(t, e, 2, 0, g(s, a, c)), U(t, e, 1, 0, g(n, s, a)), U(t, e, 3, 1, g(n, s, a)), U(t, e, 1, 1, g(r, n, s)), U(t, e, 3, 2, g(r, n, s)), U(t, e, 1, 2, g(o, r, n)), U(t, e, 3, 3, g(o, r, n)), U(t, e, 1, 3, g(i, o, r));
  }
  function ar(t, e, n) {
    switch (t) {
      case 0:
        R2(e, n);
        break;
      case 1:
        v2(e, n);
        break;
      case 2:
        I2(e, n);
        break;
      case 3:
        T2(e, n);
        break;
      case 6:
        M2(e, n);
        break;
      case 4:
        N2(e, n);
        break;
      case 5:
        V2(e, n);
        break;
      case 7:
        H2(e, n);
        break;
      case 8:
        O2(e, n);
        break;
      case 9:
        k2(e, n);
        break;
    }
  }
  function Q(t) {
    return t < 0 ? 0 : t > 255 ? 255 : t;
  }
  function Ze(t) {
    return t < -128 ? -128 : t > 127 ? 127 : t;
  }
  function be(t) {
    return t < -16 ? -16 : t > 15 ? 15 : t;
  }
  function X(t) {
    return t < 0 ? -t : t;
  }
  function xe(t, e, n) {
    let r = t[e - 2 * n], o = t[e - n], i = t[e], s = t[e + n], a = 3 * (i - o) + Ze(r - s), c = be(a + 4 >> 3), u = be(a + 3 >> 3);
    t[e - n] = Q(o + u), t[e] = Q(i - c);
  }
  function W2(t, e, n) {
    let r = t[e - 2 * n], o = t[e - n], i = t[e], s = t[e + n], a = 3 * (i - o), c = be(a + 4 >> 3), u = be(a + 3 >> 3), m = c + 1 >> 1;
    t[e - 2 * n] = Q(r + m), t[e - n] = Q(o + u), t[e] = Q(i - c), t[e + n] = Q(s - m);
  }
  function z2(t, e, n) {
    let r = t[e - 3 * n], o = t[e - 2 * n], i = t[e - n], s = t[e], a = t[e + n], c = t[e + 2 * n], u = Ze(3 * (s - i) + Ze(o - a)), m = 27 * u + 63 >> 7, l = 18 * u + 63 >> 7, b = 9 * u + 63 >> 7;
    t[e - 3 * n] = Q(r + b), t[e - 2 * n] = Q(o + l), t[e - n] = Q(i + m), t[e] = Q(s - m), t[e + n] = Q(a - l), t[e + 2 * n] = Q(c - b);
  }
  function cr(t, e, n, r) {
    let o = t[e - 2 * n], i = t[e - n], s = t[e], a = t[e + n];
    return X(o - i) > r || X(a - s) > r;
  }
  function ur(t, e, n, r) {
    let o = t[e - 2 * n], i = t[e - n], s = t[e], a = t[e + n];
    return 4 * X(i - s) + X(o - a) <= r;
  }
  function lr(t, e, n, r, o) {
    let i = t[e - 4 * n], s = t[e - 3 * n], a = t[e - 2 * n], c = t[e - n], u = t[e], m = t[e + n], l = t[e + 2 * n], b = t[e + 3 * n];
    if (4 * X(c - u) + X(a - m) > r)
      return !1;
    return X(i - s) <= o && X(s - a) <= o && X(a - c) <= o && X(b - l) <= o && X(l - m) <= o && X(m - u) <= o;
  }
  function Mt(t, e, n, r, o, i, s, a) {
    let c = 2 * i + 1;
    while (o-- > 0) {
      if (lr(t, e, n, c, s))
        if (cr(t, e, n, a))
          xe(t, e, n);
        else
          z2(t, e, n);
      e += r;
    }
  }
  function Vt(t, e, n, r, o, i, s, a) {
    let c = 2 * i + 1;
    while (o-- > 0) {
      if (lr(t, e, n, c, s))
        if (cr(t, e, n, a))
          xe(t, e, n);
        else
          W2(t, e, n);
      e += r;
    }
  }
  function $e(t, e, n, r) {
    let o = 2 * r + 1;
    for (let i = 0;i < 16; i++)
      if (ur(t, e + i, n, o))
        xe(t, e + i, n);
  }
  function Xe(t, e, n, r) {
    let o = 2 * r + 1;
    for (let i = 0;i < 16; i++)
      if (ur(t, e + i * n, 1, o))
        xe(t, e + i * n, 1);
  }
  function mr(t, e, n, r) {
    for (let o = 3;o > 0; o--)
      e += 4 * n, $e(t, e, n, r);
  }
  function br(t, e, n, r) {
    for (let o = 3;o > 0; o--)
      e += 4, Xe(t, e, n, r);
  }
  function xr(t, e, n, r, o, i) {
    Mt(t, e, n, 1, 16, r, o, i);
  }
  function pr(t, e, n, r, o, i) {
    Mt(t, e, 1, n, 16, r, o, i);
  }
  function fr(t, e, n, r, o, i) {
    for (let s = 3;s > 0; s--)
      e += 4 * n, Vt(t, e, n, 1, 16, r, o, i);
  }
  function dr(t, e, n, r, o, i) {
    for (let s = 3;s > 0; s--)
      e += 4, Vt(t, e, 1, n, 16, r, o, i);
  }
  function hr(t, e, n, r, o, i, s, a) {
    Mt(t, e, o, 1, 8, i, s, a), Mt(n, r, o, 1, 8, i, s, a);
  }
  function yr(t, e, n, r, o, i, s, a) {
    Mt(t, e, 1, o, 8, i, s, a), Mt(n, r, 1, o, 8, i, s, a);
  }
  function Ar(t, e, n, r, o, i, s, a) {
    Vt(t, e + 4 * o, o, 1, 8, i, s, a), Vt(n, r + 4 * o, o, 1, 8, i, s, a);
  }
  function Br(t, e, n, r, o, i, s, a) {
    Vt(t, e + 4, 1, o, 8, i, s, a), Vt(n, r + 4, 1, o, 8, i, s, a);
  }
  function Qe(t, e, n, r, o, i) {
    let s = t;
    if (e) {
      if (s += n, i)
        s += r;
    }
    if (s = s < 0 ? 0 : s > 63 ? 63 : s, s === 0)
      return { iLevel: 0, limit: 0, hevThresh: 0, inner: i };
    let a = s;
    if (o > 0) {
      if (o > 4)
        a >>= 2;
      else
        a >>= 1;
      if (a > 9 - o)
        a = 9 - o;
    }
    if (a < 1)
      a = 1;
    let c = 2 * s + a, u = s >= 40 ? 2 : s >= 15 ? 1 : 0;
    return { iLevel: a, limit: c, hevThresh: u, inner: i };
  }
  function Fr(t, e, n, r, o, i, s, a) {
    if (e.updateMap) {
      let c = e.segmentTreeProbs;
      a.segment = !t.readBit(c[0]) ? t.readBit(c[1]) : t.readBit(c[2]) + 2;
    } else
      a.segment = 0;
    if (n)
      a.skip = t.readBit(r) === 1;
    if (a.isI4x4 = !t.readBit(145), !a.isI4x4) {
      let c = t.readBit(156) ? t.readBit(128) ? Kt : qt : t.readBit(163) ? Gt : Ft;
      a.imodes[0] = c;
      for (let u = 0;u < 4; u++)
        o[i + u] = c, s[u] = c;
    } else {
      let c = 0;
      for (let u = 0;u < 4; u++) {
        let m = s[u];
        for (let l = 0;l < 4; l++) {
          let b = q2(o[i + l], m);
          m = G2(t, b), o[i + l] = m, a.imodes[c++] = m;
        }
        s[u] = m;
      }
    }
    a.uvMode = !t.readBit(142) ? Ft : !t.readBit(114) ? Gt : t.readBit(183) ? Kt : qt;
  }
  function G2(t, e) {
    if (!t.readBit(e[0]))
      return Zt;
    if (!t.readBit(e[1]))
      return Re;
    if (!t.readBit(e[2]))
      return Ne;
    if (!t.readBit(e[3])) {
      if (!t.readBit(e[4]))
        return Me;
      return t.readBit(e[5]) ? He : Ve;
    }
    if (!t.readBit(e[6]))
      return ke;
    if (!t.readBit(e[7]))
      return Oe;
    return t.readBit(e[8]) ? ze : We;
  }
  function q2(t, e) {
    let n = (t * it + e) * (it - 1);
    return $n.subarray(n, n + (it - 1));
  }
  var gr = E + 8, Cr = gr + E * 16 + E, Sr = Cr + 16, K2 = Sr + E * 8, wr = new Uint16Array([0 + 0 * E, 4 + 0 * E, 8 + 0 * E, 12 + 0 * E, 0 + 4 * E, 4 + 4 * E, 8 + 4 * E, 12 + 4 * E, 0 + 8 * E, 4 + 8 * E, 8 + 8 * E, 12 + 8 * E, 0 + 12 * E, 4 + 12 * E, 8 + 12 * E, 12 + 12 * E]);
  function Ur(t, e, n) {
    let r = t << 2 >>> 0;
    return r |= e > 3 ? 3 : e > 1 ? 2 : n, r >>> 0;
  }
  function pe(t) {
    let e = nr(t), n = e.frame.width, r = e.frame.height, o = n + 15 >> 4, i = r + 15 >> 4, s = o * 16, a = o * 8, c = new Uint8Array(s * i * 16), u = new Uint8Array(a * i * 8), m = new Uint8Array(a * i * 8), l = { y: new Uint8Array(o * 16), u: new Uint8Array(o * 8), v: new Uint8Array(o * 8) }, b = new Uint8Array(K2), p = new Uint8Array(o * 4), d = new Uint8Array(4), h = [];
    for (let f = 0;f < o; f++)
      h.push({ segment: 0, skip: !1, isI4x4: !1, imodes: new Uint8Array(16), uvMode: 0, coeffs: new Int16Array(384), nonZeroY: 0, nonZeroUV: 0, nonZeroDc: 0 });
    let x = [];
    for (let f = 0;f < o; f++)
      x.push({ nz: 0, nzDc: 0 });
    let y = { nz: 0, nzDc: 0 }, A = Z2(t, e.partitionsOffset, e.numPartitions), P = e.probSkipFalse !== null, _ = e.probSkipFalse ?? 0, F = [];
    for (let f = 0;f < 4; f++) {
      let B;
      if (e.segmentation.useSegment) {
        if (B = e.segmentation.segments[f].filterStrength, !e.segmentation.absoluteDelta)
          B += e.filter.level;
      } else
        B = e.filter.level;
      let C = Qe(B, e.filter.useLfDelta, e.filter.refLfDelta[0], e.filter.modeLfDelta[0], e.filter.sharpness, !1), L = Qe(B, e.filter.useLfDelta, e.filter.refLfDelta[0], e.filter.modeLfDelta[0], e.filter.sharpness, !0);
      F.push([C, L]);
    }
    for (let f = 0;f < i; f++) {
      d.fill(Zt), y.nz = 0, y.nzDc = 0;
      for (let C = 0;C < o; C++)
        Fr(e.bool, e.segmentation, P, _, p, C * 4, d, h[C]);
      let B = A[f % e.numPartitions];
      for (let C = 0;C < o; C++)
        $2(B, h[C], y, x[C], P, e.coefProbs, e.quant);
      if (X2(f, o, i, h, b, l, c, u, m, s, a), e.filter.filterType > 0)
        Q2(f, o, i, h, F, e.filter.filterType, c, u, m, s, a);
    }
    let w = new Uint8Array(n * r * 4);
    return e1(c, u, m, s, a, n, r, w), { data: w, width: n, height: r, hasAlpha: !1 };
  }
  function Z2(t, e, n) {
    let r = [];
    if (n === 1)
      return r.push(new Et(t, e, t.length - e)), r;
    let i = e + (n - 1) * 3;
    for (let s = 0;s < n - 1; s++) {
      let a = e + s * 3, c = t[a] | t[a + 1] << 8 | t[a + 2] << 16;
      if (i + c > t.length)
        throw Error(`VP8: partition ${s} size ${c} overruns buffer`);
      r.push(new Et(t, i, c)), i += c;
    }
    return r.push(new Et(t, i, t.length - i)), r;
  }
  function $2(t, e, n, r, o, i, s) {
    let a = o ? e.skip : !1;
    if (e.coeffs.fill(0), a) {
      if (n.nz = r.nz = 0, !e.isI4x4)
        n.nzDc = r.nzDc = 0;
      e.nonZeroY = 0, e.nonZeroUV = 0;
      return;
    }
    let c = s[e.segment], u = 0, m = 0, l = 0, b, p;
    if (!e.isI4x4) {
      let A = new Int16Array(16), P = r.nzDc + n.nzDc, _ = ie(t, A, Qn, P, 0, i, c.y2[0], c.y2[1]);
      if (r.nzDc = n.nzDc = _ > 0 ? 1 : 0, _ > 1) {
        ue(A);
        for (let F = 0;F < 16; F++)
          e.coeffs[F * 16] = A[F];
      } else {
        let F = A[0] + 3 >> 3;
        for (let w = 0;w < 16; w++)
          e.coeffs[w * 16] = F;
      }
      b = 1, p = Xn;
    } else
      b = 0, p = jn;
    let d = r.nz & 15, h = n.nz & 15;
    for (let A = 0;A < 4; A++) {
      let P = h & 1, _ = 0;
      for (let F = 0;F < 4; F++) {
        let w = P + (d & 1), f = ie(t, e.coeffs.subarray(u, u + 16), p, w, b, i, c.y1[0], c.y1[1]);
        P = f > b ? 1 : 0, d = (d >> 1 | P << 7) & 255;
        let B = e.coeffs[u] !== 0 ? 1 : 0;
        _ = Ur(_, f, B), u += 16;
      }
      d >>= 4, h = (h >> 1 | P << 7) & 255, m = (m << 8 | _) >>> 0;
    }
    let x = d & 15, y = h >> 4 & 15;
    for (let A = 0;A < 4; A += 2) {
      let P = 0, _ = r.nz >> 4 + A & 15, F = n.nz >> 4 + A & 15;
      for (let w = 0;w < 2; w++) {
        let f = F & 1;
        for (let B = 0;B < 2; B++) {
          let C = f + (_ & 1), L = ie(t, e.coeffs.subarray(u, u + 16), Yn, C, 0, i, c.uv[0], c.uv[1]);
          f = L > 0 ? 1 : 0, _ = (_ >> 1 | f << 3) & 15;
          let v = e.coeffs[u] !== 0 ? 1 : 0;
          P = Ur(P, L, v), u += 16;
        }
        _ >>= 2, F = (F >> 1 | f << 5) & 255;
      }
      l = (l | P << 4 * A) >>> 0, x |= (_ & 15) << 4 << A, y |= (F & 240) << A;
    }
    e.nonZeroY = m, e.nonZeroUV = l, r.nz = x & 255, n.nz = y & 255;
  }
  function X2(t, e, n, r, o, i, s, a, c, u, m) {
    let l = gr, b = Cr, p = Sr;
    for (let d = 0;d < 16; d++)
      o[l + d * E - 1] = 129;
    for (let d = 0;d < 8; d++)
      o[b + d * E - 1] = 129, o[p + d * E - 1] = 129;
    if (t > 0)
      o[l - 1 - E] = 129, o[b - 1 - E] = 129, o[p - 1 - E] = 129;
    else {
      for (let d = -1;d < 20; d++)
        o[l + d - E] = 127;
      for (let d = -1;d < 8; d++)
        o[b + d - E] = 127, o[p + d - E] = 127;
    }
    for (let d = 0;d < e; d++) {
      let h = r[d];
      if (d > 0) {
        for (let x = -1;x < 16; x++)
          for (let y = 0;y < 4; y++)
            o[l + x * E - 4 + y] = o[l + x * E + 12 + y];
        for (let x = -1;x < 8; x++)
          for (let y = 0;y < 4; y++)
            o[b + x * E - 4 + y] = o[b + x * E + 4 + y], o[p + x * E - 4 + y] = o[p + x * E + 4 + y];
      }
      if (t > 0) {
        for (let x = 0;x < 16; x++)
          o[l - E + x] = i.y[d * 16 + x];
        for (let x = 0;x < 8; x++)
          o[b - E + x] = i.u[d * 8 + x], o[p - E + x] = i.v[d * 8 + x];
      }
      if (h.isI4x4) {
        if (t > 0)
          if (d >= e - 1)
            for (let y = 0;y < 4; y++)
              o[l - E + 16 + y] = i.y[d * 16 + 15];
          else
            for (let y = 0;y < 4; y++)
              o[l - E + 16 + y] = i.y[(d + 1) * 16 + y];
        for (let y = 0;y < 4; y++) {
          let A = l - E + 16 + y;
          for (let P = 1;P < 4; P++)
            o[l + P * 4 * E - E + 16 + y] = o[A];
        }
        let x = h.nonZeroY >>> 0;
        for (let y = 0;y < 16; y++) {
          let A = l + wr[y];
          ar(h.imodes[y], o, A), _r(x, h.coeffs, y * 16, o, A), x = x << 2 >>> 0;
        }
      } else {
        let x = Pr(d, t, h.imodes[0]);
        sr(x, o, l);
        let y = h.nonZeroY >>> 0;
        if (y !== 0)
          for (let A = 0;A < 16; A++)
            _r(y, h.coeffs, A * 16, o, l + wr[A]), y = y << 2 >>> 0;
      }
      {
        let x = h.nonZeroUV >>> 0, y = Pr(d, t, h.uvMode);
        qe(y, o, b), qe(y, o, p), Er(x >>> 0, h.coeffs, 256, o, b), Er(x >>> 8 >>> 0, h.coeffs, 320, o, p);
      }
      if (t < n - 1) {
        for (let x = 0;x < 16; x++)
          i.y[d * 16 + x] = o[l + 15 * E + x];
        for (let x = 0;x < 8; x++)
          i.u[d * 8 + x] = o[b + 7 * E + x], i.v[d * 8 + x] = o[p + 7 * E + x];
      }
      for (let x = 0;x < 16; x++) {
        let y = t * 16 * u + d * 16 + x * u;
        for (let A = 0;A < 16; A++)
          s[y + A] = o[l + x * E + A];
      }
      for (let x = 0;x < 8; x++) {
        let y = t * 8 * m + d * 8 + x * m;
        for (let A = 0;A < 8; A++)
          a[y + A] = o[b + x * E + A], c[y + A] = o[p + x * E + A];
      }
    }
  }
  function Pr(t, e, n) {
    if (n === Ft) {
      if (t === 0)
        return e === 0 ? ir : or;
      return e === 0 ? rr : Ft;
    }
    return n;
  }
  function _r(t, e, n, r, o) {
    switch (t >>> 30 & 3) {
      case 3:
        st(e.subarray(n, n + 16), r, E, o);
        break;
      case 2:
        st(e.subarray(n, n + 16), r, E, o);
        break;
      case 1:
        Nt(e.subarray(n, n + 16), r, E, o);
        break;
      default:
        break;
    }
  }
  function Er(t, e, n, r, o) {
    if ((t & 255) === 0)
      return;
    if ((t & 170) !== 0)
      st(e.subarray(n + 0, n + 16), r, E, o), st(e.subarray(n + 16, n + 32), r, E, o + 4), st(e.subarray(n + 32, n + 48), r, E, o + 4 * E), st(e.subarray(n + 48, n + 64), r, E, o + 4 * E + 4);
    else {
      if (e[n + 0])
        Nt(e.subarray(n + 0, n + 16), r, E, o);
      if (e[n + 16])
        Nt(e.subarray(n + 16, n + 32), r, E, o + 4);
      if (e[n + 32])
        Nt(e.subarray(n + 32, n + 48), r, E, o + 4 * E);
      if (e[n + 48])
        Nt(e.subarray(n + 48, n + 64), r, E, o + 4 * E + 4);
    }
  }
  function Q2(t, e, n, r, o, i, s, a, c, u, m) {
    for (let l = 0;l < e; l++) {
      let b = r[l], p = o[b.segment][b.isI4x4 ? 1 : 0];
      if (p.limit === 0)
        continue;
      let d = p.inner || (b.nonZeroY !== 0 || b.nonZeroUV !== 0), h = t * 16 * u + l * 16, x = p.limit + 4, y = p.limit;
      if (i === 1) {
        if (l > 0)
          Xe(s, h, u, x);
        if (d)
          br(s, h, u, y);
        if (t > 0)
          $e(s, h, u, x);
        if (d)
          mr(s, h, u, y);
      } else {
        let A = t * 8 * m + l * 8, P = t * 8 * m + l * 8, { hevThresh: _, iLevel: F } = p;
        if (l > 0)
          pr(s, h, u, x, F, _), yr(a, A, c, P, m, x, F, _);
        if (d)
          dr(s, h, u, y, F, _), Br(a, A, c, P, m, y, F, _);
        if (t > 0)
          xr(s, h, u, x, F, _), hr(a, A, c, P, m, x, F, _);
        if (d)
          fr(s, h, u, y, F, _), Ar(a, A, c, P, m, y, F, _);
      }
    }
  }
  var Dr = 6, Y2 = (256 << Dr) - 1;
  function gt(t, e) {
    return t * e >> 8;
  }
  function je(t) {
    return (t & ~Y2) === 0 ? t >> Dr : t < 0 ? 0 : 255;
  }
  function j2(t, e) {
    return je(gt(t, 19077) + gt(e, 26149) - 14234);
  }
  function J2(t, e, n) {
    return je(gt(t, 19077) - gt(e, 6419) - gt(n, 13320) + 8708);
  }
  function t1(t, e) {
    return je(gt(t, 19077) + gt(e, 33050) - 17685);
  }
  function Ut(t, e, n, r, o) {
    r[o] = j2(t, n), r[o + 1] = J2(t, e, n), r[o + 2] = t1(t, e), r[o + 3] = 255;
  }
  function Ye(t, e, n, r, o, i, s, a, c, u, m, l, b, p, d, h, x) {
    let A = x - 1 >> 1, P = o[i + 0], _ = s[a + 0], F = c[u + 0], w = m[l + 0];
    {
      let f = 3 * P + F + 2 >> 2, B = 3 * _ + w + 2 >> 2;
      Ut(t[e + 0], f, B, b, p + 0);
    }
    if (n !== null && d !== null) {
      let f = 3 * F + P + 2 >> 2, B = 3 * w + _ + 2 >> 2;
      Ut(n[r + 0], f, B, d, h + 0);
    }
    for (let f = 1;f <= A; f++) {
      let B = o[i + f], C = s[a + f], L = c[u + f], v = m[l + f], N = P + B + F + L + 8, T = _ + C + w + v + 8, k = N + 2 * (B + F) >> 3, D = T + 2 * (C + w) >> 3, ct = N + 2 * (P + L) >> 3, _t = T + 2 * (_ + v) >> 3;
      {
        let dt = k + P >> 1, Y = D + _ >> 1, ut = ct + B >> 1, I = _t + C >> 1;
        Ut(t[e + 2 * f - 1], dt, Y, b, p + (2 * f - 1) * 4), Ut(t[e + 2 * f - 0], ut, I, b, p + (2 * f - 0) * 4);
      }
      if (n !== null && d !== null) {
        let dt = ct + F >> 1, Y = _t + w >> 1, ut = k + L >> 1, I = D + v >> 1;
        Ut(n[r + 2 * f - 1], dt, Y, d, h + (2 * f - 1) * 4), Ut(n[r + 2 * f + 0], ut, I, d, h + (2 * f + 0) * 4);
      }
      P = B, _ = C, F = L, w = v;
    }
    if ((x & 1) === 0) {
      {
        let f = 3 * P + F + 2 >> 2, B = 3 * _ + w + 2 >> 2;
        Ut(t[e + x - 1], f, B, b, p + (x - 1) * 4);
      }
      if (n !== null && d !== null) {
        let f = 3 * F + P + 2 >> 2, B = 3 * w + _ + 2 >> 2;
        Ut(n[r + x - 1], f, B, d, h + (x - 1) * 4);
      }
    }
  }
  function e1(t, e, n, r, o, i, s, a) {
    let c = i * 4;
    Ye(t, 0, null, 0, e, 0, n, 0, e, 0, n, 0, a, 0, null, 0, i);
    for (let u = 0;u + 4 <= s + 2; u += 2) {
      if (u >= s - 2)
        break;
      let m = u >> 1, l = m + 1;
      if (l >= Math.ceil(s / 2))
        break;
      let b = u + 1, p = u + 2;
      Ye(t, b * r, t, p * r, e, m * o, n, m * o, e, l * o, n, l * o, a, b * c, a, p * c, i);
    }
    if ((s & 1) === 0) {
      let u = s - 1, m = (s >> 1) - 1;
      Ye(t, u * r, null, 0, e, m * o, n, m * o, e, m * o, n, m * o, a, u * c, null, 0, i);
    }
  }
  function Je(t, e = {}) {
    let n = t instanceof ArrayBuffer ? new Uint8Array(t) : t, r = zt(n), o = r.find((s) => s.fourCC === "VP8L");
    if (o) {
      let s = ee(o.data);
      if (e.format === "rgb")
        s.data = Lr(s.data);
      return s;
    }
    let i = r.find((s) => s.fourCC === "VP8 ");
    if (i) {
      let s = pe(i.data), a = r.find((c) => c.fourCC === "ALPH");
      if (a) {
        let c = ne(a.data, s.width, s.height), u = s.width * s.height;
        for (let m = 0;m < u; m++)
          s.data[m * 4 + 3] = c[m];
        s.hasAlpha = !0;
      }
      if (e.format === "rgb")
        s.data = Lr(s.data);
      return s;
    }
    throw Error("ts-webp: no VP8 or VP8L chunk found in WebP container");
  }
  function Lr(t) {
    let e = t.length >>> 2, n = new Uint8Array(e * 3);
    for (let r = 0;r < e; r++) {
      let o = r * 4, i = r * 3;
      n[i] = t[o], n[i + 1] = t[o + 1], n[i + 2] = t[o + 2];
    }
    return n;
  }
  var o1 = new Uint8Array([7, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]), vr = new Uint8Array([127, 127, 191, 127, 159, 191, 223, 127, 143, 159, 175, 191, 207, 223, 239, 127, 135, 143, 151, 159, 167, 175, 183, 191, 199, 207, 215, 223, 231, 239, 247, 127, 131, 135, 139, 143, 147, 151, 155, 159, 163, 167, 171, 175, 179, 183, 187, 191, 195, 199, 203, 207, 211, 215, 219, 223, 227, 231, 235, 239, 243, 247, 251, 127, 129, 131, 133, 135, 137, 139, 141, 143, 145, 147, 149, 151, 153, 155, 157, 159, 161, 163, 165, 167, 169, 171, 173, 175, 177, 179, 181, 183, 185, 187, 189, 191, 193, 195, 197, 199, 201, 203, 205, 207, 209, 211, 213, 215, 217, 219, 221, 223, 225, 227, 229, 231, 233, 235, 237, 239, 241, 243, 245, 247, 249, 251, 253, 127]);
  var sn = 256, ye = sn + mt;

  // packages/petpet/pet.js
  var import_omggif2 = __toESM(require_omggif(), 1);

  // packages/petpet/render.js
  function over(pixel, image, u, v) {
    let { data, width, height } = image, x = Math.min(width - 1, Math.max(0, u * width - 0.5)), y = Math.min(height - 1, Math.max(0, v * height - 0.5)), col = x | 0, row = y | 0, fx = x - col, fy = y - row, a = 4 * (row * width + col), b = col + 1 < width ? a + 4 : a, next = row + 1 < height ? 4 * width : 0, c = a + next, d = b + next, wa = (1 - fx) * (1 - fy) * data[a + 3], wb = fx * (1 - fy) * data[b + 3], wc = (1 - fx) * fy * data[c + 3], wd = fx * fy * data[d + 3], alpha = wa + wb + wc + wd;
    if (!alpha)
      return;
    let below = (1 - alpha / 255) * pixel[3];
    pixel[3] = alpha + below;
    for (let i = 0;i < 3; i++)
      pixel[i] = (pixel[i] * below + data[a + i] * wa + data[b + i] * wb + data[c + i] * wc + data[d + i] * wd) / pixel[3];
  }
  function render(src, hand, options, frame, side, start, end, put) {
    let { mirror, shape, background, size, squish } = options, press = Math.min(frame, 10 - frame) * squish, w = size + press * 0.02, h = size - press * 0.05, left = (1 - w) * 0.5 + 0.1, top = 1 - h - 0.08, r = shape === "circle" ? 0.5 : shape === "rounded" ? 0.2 : 0, pixel = [0, 0, 0, 0];
    for (let y = start;y < end; y++) {
      let py = (y + 0.5) / side, v = (py - top) / h, dy = Math.max(0, Math.abs(v - 0.5) - 0.5 + r);
      for (let x = 0;x < side; x++) {
        let px = (x + 0.5) / side, u = (px - left) / w;
        if (pixel[0] = background?.[0] ?? 0, pixel[1] = background?.[1] ?? 0, pixel[2] = background?.[2] ?? 0, pixel[3] = background ? 255 : 0, v >= 0 && v < 1 && u >= 0 && u < 1) {
          let dx = Math.max(0, Math.abs(u - 0.5) - 0.5 + r);
          if (dx * dx + dy * dy <= r * r)
            over(pixel, src, u, v);
        }
        over(pixel, hand, mirror ? 1 - px : px, py), put(y * side + x, pixel);
      }
    }
  }
  var bin = ([r, g, b]) => r >> 3 << 10 | g >> 3 << 5 | b >> 3;
  function box(colors) {
    let lo = [255, 255, 255], hi = [0, 0, 0], sum = [0, 0, 0], count = 0;
    for (let color of colors) {
      count += color[3];
      for (let i = 0;i < 3; i++)
        lo[i] = Math.min(lo[i], color[i]), hi[i] = Math.max(hi[i], color[i]), sum[i] += color[i] * color[3];
    }
    let ranges = hi.map((max, i) => max - lo[i]), span = Math.max(...ranges), [r, g, b] = sum.map((n) => Math.round(n / count));
    return { colors, count, axis: ranges.indexOf(span), weight: span * count, rgb: r << 16 | g << 8 | b };
  }
  function quantize(src, options, hand) {
    let samples = /* @__PURE__ */ new Map;
    for (let frame of [0, 5])
      render(src, hand(frame), options, frame, 48, 0, 48, (_, pixel) => {
        if (pixel[3] < 128)
          return;
        let key = bin(pixel), sample = samples.get(key);
        if (sample)
          sample[3]++;
        else
          samples.set(key, [pixel[0], pixel[1], pixel[2], 1]);
      });
    let root = box([...samples.values()]), leaves = [root];
    while (leaves.length < 255) {
      let at = 0;
      for (let i = 1;i < leaves.length; i++)
        if (leaves[i].weight > leaves[at].weight)
          at = i;
      let node = leaves[at];
      if (!node.weight)
        break;
      let { axis, colors, count } = node;
      colors.sort((a, b) => a[axis] - b[axis]);
      let split = 0, n = 0;
      while (split < colors.length - 1 && n < count / 2)
        n += colors[split++][3];
      node.threshold = (colors[split - 1][axis] + colors[split][axis]) * 0.5, node.low = box(colors.slice(0, split)), node.high = box(colors.slice(split)), leaves[at] = node.low, leaves.push(node.high), delete node.colors;
    }
    let palette = Array(256).fill(0);
    leaves.forEach((leaf, i) => {
      leaf.index = i, palette[i] = leaf.rgb, delete leaf.colors;
    });
    let cache = new Uint8Array(32768).fill(255);
    return {
      palette,
      index(pixel) {
        if (pixel[3] < 128)
          return 255;
        let key = bin(pixel);
        if (cache[key] === 255) {
          let node = root;
          while (node.low)
            node = pixel[node.axis] <= node.threshold ? node.low : node.high;
          cache[key] = node.index;
        }
        return cache[key];
      }
    };
  }

  // packages/petpet/pet.js
  function* decode2(bytes) {
    try {
      if (!(bytes instanceof Uint8Array))
        bytes = new Uint8Array(bytes);
      if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[24] === 8 && [2, 6].includes(bytes[25]) && bytes[28] === 0) {
        let header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        if (header.getUint32(16) * header.getUint32(20) > 90000)
          return yield* rgba(bytes);
      }
      if (bytes[0] === 137 || bytes[0] === 71 && bytes[1] === 73)
        return readSheet(bytes);
      if (bytes[0] === 255 && bytes[1] === 216)
        return import_decoder.default(bytes, { useTArray: !0, maxResolutionInMP: 2, maxMemoryUsageInMB: 24 });
      if (bytes[0] === 82 && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") {
        let header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        switch (bytes[15]) {
          case 76: {
            let size = header.getUint32(21, !0);
            checkSize((size & 16383) + 1, (size >>> 14 & 16383) + 1);
            break;
          }
          case 88:
            checkSize((header.getUint32(24, !0) & 16777215) + 1, (header.getUint32(27, !0) & 16777215) + 1);
            break;
          default:
            checkSize(header.getUint16(26, !0) & 16383, header.getUint16(28, !0) & 16383);
        }
        return Je(bytes);
      }
      return error("that isn't a PNG, JPEG, GIF or WebP picture");
    } catch (e) {
      return error(e.message);
    }
  }

  class Options {
  }
  var Shape = { parse: (value) => value }, handAt = (frame) => readSheet(base64_decode(frames_default[frame]));

  class Maker {
    static new_(picture, options) {
      return new Maker(picture, options);
    }
    constructor(picture, options) {
      this.picture = picture, this.options = options, this.frame = 0, this.row = 0;
      let { resolution: side, loops } = options;
      this.pixels = new Uint8Array(side * side), this.bytes = new Uint8Array(1024 + Math.min(side * side * 20 + 1024, 2400000));
      let { palette, index } = quantize(picture, options, handAt);
      this.index = index, this.writer = new import_omggif2.GifWriter(this.bytes, side, side, {
        palette,
        ...loops === 1 ? {} : { loop: Math.max(0, loops - 1) }
      });
    }
    $restart(options) {
      return new Maker(this.picture, options);
    }
    $step() {
      try {
        let { resolution: side, background, delay_cs } = this.options;
        if (!this.row)
          this.hand = handAt(this.frame);
        let pixels = this.pixels, end = Math.min(side, this.row + Math.ceil(35000 / side));
        if (render(this.picture, this.hand, this.options, this.frame, side, this.row, end, (at, pixel) => {
          pixels[at] = this.index(pixel);
        }), this.row = end, end < side)
          return;
        this.row = 0;
        let length = this.writer.addFrame(0, 0, side, side, pixels, {
          delay: delay_cs,
          disposal: 2,
          ...background ? {} : { transparent: 255 }
        });
        if (++this.frame === 10 || length > 1500000) {
          let used = this.writer.end();
          return this.bytes.subarray(0, used);
        }
      } catch (e) {
        return error(e.message);
      }
    }
  }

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

  // packages/petpet/main.js
  var MOST_BYTES = 757760, LEAST_SIDE = 16, MOST_SIDE = 1024, MOST_FETCHED = 8388608, STEP_MS = 5;
  function discord_host(url) {
    let rest = strip_prefix(url, "https://") ?? url, host = (split(split(split(rest, ["/", "?", "#"]).next() ?? "", "@").next_back() ?? "", ":").next() ?? "").toLowerCase();
    return iter(["discord.com", "discordapp.com", "discordapp.net", "discord.gg", "discord.media"]).any((d) => equal(host, d) || ends_with(host, `.${d}`));
  }
  function attachment_subject(subject) {
    try {
      let value1 = requireValue(rsplit_once(subject, ":")), message = value1[0], index = value1[1], index2 = requireValue(ok(parse(index)));
      return !is_empty(message) ? (() => [message, index2])() : void 0;
    } catch (error) {
      return propagate(error);
    }
  }
  function is_picture(file) {
    let kind = (as_str(file?.type) ?? as_str(file?.content_type) ?? "").toLowerCase();
    if (starts_with(kind, "image/"))
      return !contains(kind, "svg");
    let name = (as_str(file?.name) ?? "").toLowerCase();
    return iter(["png", "jpg", "jpeg", "gif", "webp"]).any((ext) => ends_with(name, `.${ext}`));
  }
  function last_picture(history) {
    try {
      let best = void 0;
      for (let item3 of items(iter(requireValue(as_array(history))).enumerate())) {
        let order = item3[0], message = item3[1], at = as_u64(message?.at) ?? integer(order), value4 = and_then(and_then(as_array(message?.attachments), (files) => find(iter(files), (file) => is_picture(file) && is_string(file?.media))), (file) => as_str(file?.media));
        if (value4 == null)
          continue;
        let media = value4;
        if (is_none_or(best, (arg5) => {
          let when = arg5[0];
          return at >= when;
        }))
          best = [at, media];
      }
      return map(best, (arg6) => arg6[1]);
    } catch (error) {
      return propagate(error);
    }
  }
  function hex(code) {
    try {
      let code7 = trim_start_matches(code.trim(), "#"), digits = requireValue(collect(map(chars(code7), (c) => map(to_digit(c, 16), (d) => integer(d)))));
      {
        let value8 = len(digits);
        if (value8 === 3)
          return [digits[0] * 17, digits[1] * 17, digits[2] * 17];
        else if (value8 === 6 || value8 === 8)
          return [digits[0] * 16 + digits[1], digits[2] * 16 + digits[3], digits[4] * 16 + digits[5]];
        else
          return;
      }
    } catch (error) {
      return propagate(error);
    }
  }
  function smaller_side(side, bytes) {
    let scaled = side * Math.sqrt(MOST_BYTES / bytes) * 0.92;
    return clamp(Math.trunc(integer(scaled) / 2) * 2, LEAST_SIDE, Math.max(saturating_sub(side, 2), LEAST_SIDE));
  }
  var decode64 = base64_decode;
  function clean_name(name) {
    let cleaned = joinText(filter(chars(name.trim()), (c) => !(() => {
      let value14 = c;
      if (value14 === "/" || value14 === "\\" || value14 === ":" || value14 === "\x00")
        return !0;
      else
        return !1;
    })() && !is_control(c))), cleaned15 = trim_start_matches(cleaned, "."), cleaned16;
    if (is_empty(cleaned15))
      cleaned16 = "petpet.gif";
    else
      cleaned16 = cleaned15;
    if (ends_with(cleaned16.toLowerCase(), ".gif"))
      return cleaned16;
    else
      return `${cleaned16}.gif`;
  }

  class Job {
    room = "";
    source = "Me";
    side = 0;
    options = new Options;
    name = "";
    words = "";
    spoiler = !1;
    save = !1;
    bytes = [];
    phase = "Finding";
    reading = void 0;
    gif = void 0;
    shrunk_from = void 0;
    tries = 0;
  }

  class Petpet {
    host = new Host;
    job = void 0;
    maker = void 0;
    $ask(method, payload, tag) {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null)
        this.$reply(tag, answer);
    }
    $options(command) {
      let side = integer(Math.max(otherwise(command.options.resolution, () => this.host.integer("resolution")), 0));
      if (side < LEAST_SIDE)
        return error(`Resolution must be at least ${LEAST_SIDE}.`);
      if (side > MOST_SIDE)
        return error(`Resolution is at most ${MOST_SIDE}: a bigger GIF is more than Yapfast's memory for a plugin, and more than one send carries.`);
      let delay = otherwise(command.options.delay, () => this.host.integer("delay"));
      if (delay < 20)
        return error("Delay must be at least 20.");
      let size = clamp(otherwise(command.options.size, () => this.host.integer("size")), 50, 100), squish = clamp(otherwise(command.options.squish, () => this.host.integer("squish")), 0, 200), shape = Shape.parse(command.options.shape ?? this.host.string("shape")), background = equal(this.host.string("background"), "colour") ? (() => hex(this.host.string("background_colour")) ?? [43, 45, 49])() : void 0, options = {
        resolution: side,
        delay_cs: integer(clamp(Math.trunc((delay + 5) / 10), 2, integer(MAX))),
        size: size / 100,
        squish: squish / 100,
        shape,
        background,
        loops: integer(clamp(this.host.integer("loops"), 0, 100)),
        mirror: this.host.boolean("mirror")
      };
      return [side, options];
    }
    $begin(room, source, side, options) {
      let save = equal(this.host.string("deliver"), "save");
      if (this.job = Object.assign(new Job, {
        room,
        source: clone(source),
        side,
        options,
        name: clean_name(this.host.string("file_name")),
        words: this.host.string("message"),
        spoiler: this.host.boolean("spoiler"),
        save,
        bytes: [],
        phase: "Finding",
        reading: void 0,
        gif: void 0,
        shrunk_from: void 0,
        tries: 0
      }), this.maker = void 0, this.host.boolean("progress"))
        toast_icon("Making your petpet…", "sparkles");
      {
        let value18 = source;
        if (value18 === "Me")
          this.$ask("account.me", {}, "avatar");
        else if (value18?.variant === "Person") {
          let person = value18.data;
          this.$ask("people.get", { person: person_id(person) }, "avatar");
        } else if (value18?.variant === "Url") {
          let url = value18.data;
          this.$find_link(url);
        } else if (value18?.variant === "Attachment") {
          let subject = value18.data;
          {
            let value19 = attachment_subject(subject);
            if (value19 != null) {
              let message = value19[0];
              {
                let room20 = map(this.job, (job) => clone(job.room)) ?? "";
                this.$ask("messages.get", { room: room20, message }, "message");
              }
            } else if (value19 == null)
              this.$fail("that isn't a picture in a message");
          }
        } else if (value18 === "Last") {
          let room21 = map(this.job, (job) => clone(job.room)) ?? "";
          this.$ask("messages.history", { room: room21, limit: 100 }, "history");
        }
      }
    }
    $find_link(url) {
      let url22 = url.trim();
      if (discord_host(url22))
        this.$ask("media.get", { url: url22 }, "media");
      else if (starts_with(url22.toLowerCase(), "https://"))
        this.$ask("http.fetch", http_HttpRequest_get(url22), "net");
      else
        this.$fail("only https:// links work");
    }
    $fail(why) {
      this.job = void 0, this.maker = void 0, toast_icon(`Couldn't make the petpet: ${why}`, "close");
    }
    $got(bytes) {
      let value23 = this.job;
      if (value23 == null)
        return;
      let job = value23;
      job.bytes = bytes, job.phase = "Decode", timers_after(STEP_MS, "step");
    }
    $reply(tag, answer) {
      if (this.job == null && !equal(tag, "saved"))
        return;
      let value24;
      {
        let value25 = answer;
        if (has(value25, "ok"))
          value24 = value25.ok;
        else if (has(value25, "denied") || has(value25, "error")) {
          let reason = value25.error?.message ?? value25.denied?.reason;
          return this.$refused(tag, reason);
        } else if (value25 === "unsupported")
          return this.$fail("this Yapfast can't do that yet");
        else if (has(value25, "pending"))
          return;
      }
      {
        let value26 = tag;
        if (value26 === "avatar") {
          let value27 = filter(as_str(value24?.avatar), (a) => !is_empty(a));
          if (value27 != null) {
            let avatar = value27;
            {
              let avatar28 = avatar;
              this.$ask("media.get", { url: avatar28 }, "media");
            }
          } else if (value27 == null) {
            let name = as_str(value24?.display_name) ?? as_str(value24?.name) ?? "that person";
            this.$fail(`Yapfast has no avatar picture for ${name}`);
          }
        } else if (value26 === "message") {
          let subject29;
          {
            let value30 = map(this.job, (job) => clone(job.source));
            if (value30 != null && value30?.variant === "Attachment")
              subject29 = value30.data;
            else
              return;
          }
          let index = (attachment_subject(subject29) ?? "")[1], files = clone(as_array(value24?.attachments)) ?? [], file = get(files, index);
          {
            let value32 = and_then(filter(file, (file34) => is_picture(file34)), (file33) => as_str(file33?.media));
            if (value32 != null) {
              let media = value32;
              {
                let media35 = media;
                this.$ask("media.get", { url: media35 }, "media");
              }
            } else if (value32 == null)
              this.$fail("that isn't a picture");
          }
        } else if (value26 === "history") {
          let value36 = last_picture(value24);
          if (value36 != null) {
            let media = value36;
            this.$ask("media.get", { url: media }, "media");
          } else if (value36 == null)
            this.$fail("there is no picture among the last 100 messages here");
        } else if (value26 === "media") {
          let value37 = and_then(as_str(value24?.bytes_base64), decode64);
          if (value37 != null) {
            let bytes = value37;
            this.$got(bytes);
          } else if (value37 == null)
            this.$fail("Yapfast gave no bytes for that picture");
        } else if (value26 === "net") {
          let status = as_u64(value24?.status) ?? 0;
          if (!contains(range(200, 300), status))
            return this.$fail(`the link answered ${status}`);
          {
            let text = as_str(value24?.body_base64);
            if (text != null) {
              let value39 = decode64(text);
              if (value39 != null) {
                let bytes = value39;
                this.$got(bytes);
              } else if (value39 == null)
                this.$fail("the link's answer wasn't readable");
            } else {
              let body = as_u64(value24?.body_id);
              if (body != null) {
                let size = integer(as_u64(value24?.bytes) ?? 0);
                if (size > MOST_FETCHED)
                  return post("http.release", { body }), this.$fail(`that file is ${size >> 20} MB, more than the ${MOST_FETCHED >> 20} MB this plugin reads`);
                {
                  let value41, job;
                  if ((value41 = this.job, value41 != null) && (job = value41, !0))
                    job.reading = [body, size], job.bytes = clear(job.bytes);
                }
                timers_after(STEP_MS, "read");
              } else
                this.$fail("the link sent nothing");
            }
          }
        } else if (value26 === "read") {
          let value42 = and_then(as_str(value24?.data_base64), decode64);
          if (value42 == null)
            return this.$fail("couldn't read the link's file");
          let chunk = value42, value43 = this.job;
          if (value43 == null)
            return;
          let job = value43, combined = new Uint8Array(job.bytes.length + chunk.length);
          combined.set(job.bytes), combined.set(chunk, job.bytes.length), job.bytes = combined;
          let value44 = job.reading ?? [0, 0], body = value44[0], size = value44[1];
          if (equal(value24?.eof, !0) || len(job.bytes) >= size || is_empty(chunk)) {
            job.reading = void 0;
            let bytes = take(job.bytes, (next) => job.bytes = next);
            post("http.release", { body }), this.$got(bytes);
          } else
            timers_after(STEP_MS, "read");
        } else if (value26 === "attached") {
          let note = and_then(this.job, (job) => map(job.shrunk_from, (from) => [from, job.options.resolution]));
          this.job = void 0;
          {
            let value45, from, now;
            if ((value45 = note, value45 != null) && (from = value45[0], !0) && (now = value45[1], !0))
              toast_icon(`Sent at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one send carries.`, "check");
          }
        } else if (value26 === "saved") {
          let note = and_then(this.job, (job) => map(job.shrunk_from, (from) => [from, job.options.resolution]));
          if (this.job = void 0, equal(value24?.saved, !0)) {
            let value46 = note;
            if (value46 != null) {
              let from = value46[0], now = value46[1];
              toast_icon(`Saved at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one save carries.`, "check");
            } else if (value46 == null)
              toast_icon("Saved the petpet", "check");
          }
        }
      }
    }
    $refused(tag, reason) {
      let value47 = tag;
      if ((value47 === "attached" || value47 === "saved") && (() => contains(reason, "gesture") || contains(reason, "click") || contains(reason, "background"))()) {
        let id48;
        if (equal(tag, "saved"))
          id48 = "save";
        else
          id48 = "send";
        post("ui.toast", {
          text: `Your petpet is ready: click here to ${id48} it`,
          id: id48,
          sticky: !0
        });
      } else if (value47 === "media") {
        let hint49;
        {
          let value50 = map(this.job, (job) => clone(job.source));
          if (value50 != null && (value50?.variant === "Person" || value50 === "Me"))
            hint49 = " (an avatar has to have been on screen: open a conversation or a member list with them)";
          else
            hint49 = "";
        }
        this.$fail(`Yapfast doesn't hold that picture to hand over${hint49}: ${reason}`);
      } else if (value47 === "net")
        this.$fail(`couldn't fetch that link: ${reason}`);
      else if (value47 === "attached")
        this.$fail(`couldn't send it: ${reason}`);
      else if (value47 === "saved")
        this.$fail(`couldn't save it: ${reason}`);
      else
        this.$fail(reason);
    }
    $read_more() {
      let value51 = and_then(this.job, (job) => job.reading);
      if (value51 == null)
        return;
      let body = value51[0], offset = map(this.job, (job) => len(job.bytes)) ?? 0;
      this.$ask("http.read", { body, offset, length: 262144 }, "read");
    }
    $step() {
      let value52 = this.job;
      if (value52 == null)
        return;
      let job = value52;
      {
        let value53 = job.phase;
        if (value53 === "Decode") {
          job.decoder ??= decode2(take(job.bytes, (next) => job.bytes = next));
          let frame = job.decoder.next();
          if (!frame.done) {
            timers_after(STEP_MS, "step");
            return;
          }
          job.decoder = void 0;
          {
            let value54 = frame.value;
            if (!failed(value54)) {
              let picture = value54;
              this.maker = Maker.new_(picture, clone(job.options)), job.phase = "Make", timers_after(STEP_MS, "step");
            } else if (failed(value54)) {
              let why = value54.failure;
              this.$fail(why);
            }
          }
        } else if (value53 === "Make") {
          let value55 = this.maker;
          if (value55 == null)
            return;
          let maker = value55;
          {
            let value56 = maker.$step();
            if (!failed(value56) && value56 == null)
              timers_after(STEP_MS, "step");
            else if (!failed(value56) && value56 != null) {
              let gif = value56;
              this.$made(gif);
            } else if (failed(value56)) {
              let why = value56.failure;
              this.$fail(why);
            }
          }
        }
      }
    }
    $made(gif) {
      let value57 = this.job;
      if (value57 == null)
        return;
      let job = value57;
      if (len(gif) > MOST_BYTES) {
        let side = smaller_side(job.options.resolution, len(gif));
        if (job.tries >= 4 || side >= job.options.resolution) {
          let size = Math.trunc(len(gif) / 1024);
          return this.$fail(`the GIF came to ${size} KB, more than one send carries (about ${Math.trunc(MOST_BYTES / 1024)} KB)`);
        }
        job.tries += 1, job.shrunk_from ??= job.side, job.options.resolution = side;
        {
          let value58, maker;
          if ((value58 = take(this.maker, (v) => this.maker = void 0), value58 != null) && (maker = value58, !0))
            this.maker = maker.$restart(clone(job.options)), job.phase = "Make", timers_after(STEP_MS, "step");
        }
        return;
      }
      this.maker = void 0, job.phase = "Handing", job.gif = gif, this.$hand_over();
    }
    $hand_over() {
      let value59 = this.job;
      if (value59 == null)
        return;
      let job = value59, value60 = job.gif;
      if (value60 == null)
        return;
      let encoded = base64_encode(value60);
      if (job.save) {
        let payload = { name: job.name, bytes_base64: encoded };
        this.$ask("files.save", payload, "saved");
      } else {
        let file = { name: job.name, bytes_base64: encoded };
        if (job.spoiler)
          file.spoiler = !0;
        let payload = { room: job.room, body: job.words, attachments: [file] };
        this.$ask("messages.attach", payload, "attached");
      }
    }
    $start_menu(source, room) {
      if (this.job != null)
        return toast_icon("Still making the last petpet", "clock");
      let value62 = map(filter(room, (room61) => !is_empty(room61)), to_owned);
      if (value62 == null)
        return toast_icon("Open the conversation first", "close");
      let room63 = value62, command = { name: "petpet", options: {}, room: clone(room63) };
      {
        let value64 = this.$options(command);
        if (!failed(value64)) {
          let side = value64[0], options = value64[1];
          this.$begin(room63, source, side, options);
        } else if (failed(value64)) {
          let why = value64.failure;
          toast_icon(why, "close");
        }
      }
    }
    $activate(_ctx, _activation) {
      this.host.load(yapfast_plugin_default);
      return;
    }
    $answered(ctx) {
      for (let item65 of items(this.host.absorb(ctx).replies)) {
        let tag = item65[0], answer = item65[1];
        this.$reply(tag, answer);
      }
    }
    $timer(_ctx, tag) {
      {
        let value66 = tag;
        if (value66 === "step")
          this.$step();
        else if (value66 === "read")
          this.$read_more();
      }
      return;
    }
    $command(_ctx, command) {
      if (!equal(command.name, "petpet"))
        return "none";
      if (this.job != null)
        return { notice: { text: "Still making the last petpet." } };
      let value68 = (() => {
        let value67 = this.$options(command);
        if (!failed(value67))
          return value67;
        else if (failed(value67))
          return { failed: { message: value67.failure } };
      })();
      if (value68.failed)
        return value68;
      let side = value68[0], options = value68[1], value69 = filter(clone(command.room), (room) => !is_empty(room));
      if (value69 == null)
        return { failed: { message: "Open a conversation first." } };
      let room = value69, source70;
      {
        let value71, url;
        if ((value71 = filter(map(command.options.url, trim), (url) => !is_empty(url)), value71 != null) && (url = value71, !0))
          source70 = { variant: "Url", data: url };
        else {
          let value72, person;
          if ((value72 = filter(command.options.user, (person) => !is_empty(person)), value72 != null) && (person = value72, !0))
            source70 = { variant: "Person", data: person };
          else if (equal(command.options.last, !0))
            source70 = "Last";
          else {
            let value73 = as_str(this.host.string("no_picture"));
            if (value73 === "me")
              source70 = "Me";
            else if (value73 === "last")
              source70 = "Last";
            else
              return {
                failed: { message: "No Image specified! Give a user or a url, or turn on the last picture." }
              };
          }
        }
      }
      return this.$begin(room, source70, side, options), "none";
    }
    $input(ctx, input) {
      let value74 = input;
      if (value74?.kind === "menu") {
        let { action, target } = value74;
        {
          let value75 = as_str(action);
          if (value75 === "image")
            this.$start_menu({ variant: "Attachment", data: target }, ctx.room);
          else if (value75 === "user")
            this.$start_menu({ variant: "Person", data: target }, ctx.room);
        }
      } else if (value74?.kind === "clicked" && (() => {
        let id = value74.id;
        return equal(id, "send") || equal(id, "save");
      })()) {
        let id = value74.id;
        this.$hand_over();
      }
    }
  }
  var plugin = new Petpet;
  register({
    activate(data) {
      plugin.$activate({}, data);
    },
    command(command) {
      return plugin.$command({}, command);
    },
    input(input) {
      plugin.$input(input, input);
    },
    event(batch) {
      if (batch.results.length)
        plugin.$answered(batch);
      for (let tag of batch.timers ?? [])
        plugin.$timer(batch, tag);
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
// ## jpeg-js 0.4.4
//
// Copyright (c) 2014, Eugene Ware
// All rights reserved.
//
// Redistribution and use in source and binary forms, with or without
// modification, are permitted provided that the following conditions are met:
//
// 1. Redistributions of source code must retain the above copyright
//    notice, this list of conditions and the following disclaimer.
// 2. Redistributions in binary form must reproduce the above copyright
//    notice, this list of conditions and the following disclaimer in the
//    documentation and/or other materials provided with the distribution.
// 3. Neither the name of Eugene Ware nor the names of its contributors
//    may be used to endorse or promote products derived from this software
//    without specific prior written permission.
//
// THIS SOFTWARE IS PROVIDED BY EUGENE WARE ''AS IS'' AND ANY
// EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
// WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
// DISCLAIMED. IN NO EVENT SHALL EUGENE WARE BE LIABLE FOR ANY
// DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
// (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
// LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
// ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
// (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
// SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
//
//
// Copyright 2011 notmasteryet (decoder, Apache License 2.0)
//
// Apache License
//
// Version 2.0, January 2004
//
// http://www.apache.org/licenses/
//
// TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
//
// 1. Definitions.
//
// "License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.
//
// "Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.
//
// "Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.
//
// "You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.
//
// "Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.
//
// "Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.
//
// "Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).
//
// "Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.
//
// "Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."
//
// "Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.
//
// 2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.
//
// 3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.
//
// 4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:
//
// You must give any other recipients of the Work or Derivative Works a copy of this License; and
//
// You must cause any modified files to carry prominent notices stating that You changed the files; and
//
// You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and
//
// If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License. You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.
//
// 5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.
//
// 6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.
//
// 7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.
//
// 8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.
//
// 9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.
//
// END OF TERMS AND CONDITIONS
//
// ## @stacksjs/ts-webp 0.1.7
//
// MIT License
//
// Chris Breuer <chris@stacksjs.org>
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
