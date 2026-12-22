import { Unzlib } from "fflate";

/** The largest side read. Discord's stickers are 320 at most. */
const MOST_SIDE = 1024;
/** Work between two yields, each unit about a tenth of a microsecond, so no timer callback runs near its 250 ms. */
const STEP_WORK = 500_000;
/** A pixel with nothing on it, among the colour bins. */
const CLEAR = 0xffff;
/** The palette's last place, kept for it. */
const TRANSPARENT = 255;

type Frame = {
  x: number;
  y: number;
  width: number;
  height: number;
  delay: number;
  dispose: number;
  blend: number;
  parts: Uint8Array[];
};
type Work = Generator<undefined, void>;
/** Counts work, and says when a step is full. Asked before each part. */
type Due = (amount: number) => boolean;

/** A frame's delay in GIF's hundredths of a second. As in the original's parser, a denominator of 0 means 100 and 10 ms or less becomes 100 ms. */
export function delayCs(numerator: number, denominator: number) {
  const ms = (1000 * numerator) / (denominator || 100);
  return Math.min(Math.round((ms <= 10 ? 100 : ms) / 10), 65535);
}

/** The sticker's frames, each still compressed. */
export function parse(bytes: Uint8Array) {
  if (String.fromCharCode(...bytes.subarray(0, 8)) !== "\x89PNG\r\n\x1a\n") throw Error("that isn't a PNG");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const frames: Frame[] = [];
  const still: Uint8Array[] = [];
  let header: Uint8Array | undefined;
  let palette: Uint8Array | undefined;
  let transparency: Uint8Array | undefined;
  let animated = false;
  for (let at = 8; at + 12 <= bytes.length; ) {
    const length = view.getUint32(at);
    const start = at + 8;
    if (start + length + 4 > bytes.length) throw Error("the file is cut short");
    const type = String.fromCharCode(...bytes.subarray(at + 4, start));
    const data = bytes.subarray(start, start + length);
    if (type === "IHDR") header = data;
    else if (type === "acTL") animated = true;
    else if (type === "PLTE") palette = data;
    else if (type === "tRNS") transparency = data;
    else if (type === "fcTL" && length === 26) {
      frames.push({
        width: view.getUint32(start + 4),
        height: view.getUint32(start + 8),
        x: view.getUint32(start + 12),
        y: view.getUint32(start + 16),
        delay: delayCs(view.getUint16(start + 20), view.getUint16(start + 22)),
        dispose: data[24],
        blend: data[25],
        parts: [],
      });
    } else if (type === "IDAT") (frames[0]?.parts ?? still).push(data);
    else if (type === "fdAT") frames.at(-1)?.parts.push(data.subarray(4));
    else if (type === "IEND") break;
    at = start + length + 4;
  }
  if (header?.length !== 13) throw Error("the file has no header");
  const size = new DataView(header.buffer, header.byteOffset);
  const width = size.getUint32(0);
  const height = size.getUint32(4);
  if (!width || !height || width > MOST_SIDE || height > MOST_SIDE)
    throw Error(`the sticker is ${width}x${height}, past what it reads`);
  const [depth, type, , , interlace] = header.subarray(8);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!channels || ![1, 2, 4, 8, 16].includes(depth) || (type === 3 && !palette))
    throw Error("the sticker's colours can't be read");
  // Without animation the picture itself is the only frame.
  if (!animated) {
    const whole = { x: 0, y: 0, width, height, delay: delayCs(0, 0), dispose: 0, blend: 0, parts: still };
    frames.splice(0, frames.length, whole);
  }
  if (!frames.length) throw Error("the sticker has no frames");
  for (const { x, y, width: w, height: h } of frames)
    if (!w || !h || x + w > width || y + h > height) throw Error("a frame of the sticker lies outside it");
  const format = { depth, channels, interlace, palette: type === 3 ? palette : undefined, transparency };
  return { width, height, frames, format };
}
type Format = ReturnType<typeof parse>["format"];

/** Where each pass of an interlaced picture starts, and how far apart its pixels are. */
const PASSES = [
  [0, 0, 8, 8],
  [4, 0, 8, 8],
  [0, 4, 4, 8],
  [2, 0, 4, 4],
  [0, 2, 2, 4],
  [1, 0, 2, 2],
  [0, 1, 1, 2],
];

/** Undoes a PNG row's filter in place, from the row above. */
function unfilter(filter: number, row: Uint8Array, above: Uint8Array, step: number) {
  if (filter > 4) throw Error("a row of the sticker can't be read");
  if (filter === 1) for (let i = step; i < row.length; i++) row[i] += row[i - step];
  else if (filter === 2) for (let i = 0; i < row.length; i++) row[i] += above[i];
  else if (filter === 3)
    for (let i = 0; i < row.length; i++) row[i] += ((i < step ? 0 : row[i - step]) + above[i]) >> 1;
  else if (filter === 4)
    for (let i = 0; i < row.length; i++) {
      const a = i < step ? 0 : row[i - step];
      const b = above[i];
      const c = i < step ? 0 : above[i - step];
      const byA = Math.abs(b - c);
      const byB = Math.abs(a - c);
      const byC = Math.abs(a + b - 2 * c);
      row[i] += byA <= byB && byA <= byC ? a : byB <= byC ? b : c;
    }
}

/** A row's samples as straight RGBA, each pixel `step` apart in `out` from `from`. */
function readRow(
  row: Uint8Array,
  count: number,
  format: Format,
  out: Uint8Array,
  from: number,
  step: number,
) {
  const { depth, channels, palette, transparency } = format;
  const bytes = depth === 16 ? 2 : 1;
  const most = (1 << depth) - 1;
  // The one colour that is transparent, where the picture has no alpha of its own.
  const key = palette || !transparency ? undefined : transparency;
  for (let i = 0, to = from * 4; i < count; i++, to += step * 4) {
    if (channels === 1) {
      const bit = i * depth;
      const value = depth >= 8 ? row[i * bytes] : (row[bit >> 3] >> (8 - depth - (bit & 7))) & most;
      if (palette) {
        if (value * 3 + 2 >= palette.length) throw Error("a colour is missing from the sticker's palette");
        out[to] = palette[value * 3];
        out[to + 1] = palette[value * 3 + 1];
        out[to + 2] = palette[value * 3 + 2];
        out[to + 3] = transparency?.[value] ?? 255;
        continue;
      }
      out[to] = out[to + 1] = out[to + 2] = depth < 8 ? (value * 255) / most : value;
      const whole = depth === 16 ? (value << 8) | row[i * 2 + 1] : value;
      out[to + 3] = key && ((key[0] << 8) | key[1]) === whole ? 0 : 255;
      continue;
    }
    const at = i * channels * bytes;
    const colors = channels > 2 ? 1 : 0;
    out[to] = row[at];
    out[to + 1] = row[at + colors * bytes];
    out[to + 2] = row[at + 2 * colors * bytes];
    if (channels !== 3) out[to + 3] = row[at + (channels - 1) * bytes];
    else {
      let same = !!key;
      for (let c = 0; same && c < 3; c++)
        same =
          depth === 16
            ? key![c * 2] === row[at + c * 2] && key![c * 2 + 1] === row[at + c * 2 + 1]
            : key![c * 2 + 1] === row[at + c];
      out[to + 3] = same ? 0 : 255;
    }
  }
}

/** Reads a frame's pixels into `out`, a little of the file at a time. */
function* pixelsOf(frame: Frame, format: Format, out: Uint8Array, due: Due): Work {
  const bits = format.depth * format.channels;
  const step = Math.max(1, bits >> 3);
  const passes = (format.interlace ? PASSES : [[0, 0, 1, 1]])
    .map(([x, y, dx, dy]) => ({
      from: y * frame.width + x,
      dx,
      down: dy * frame.width,
      count: Math.ceil((frame.width - x) / dx),
      rows: Math.ceil((frame.height - y) / dy),
    }))
    .filter(({ count, rows }) => count > 0 && rows > 0);
  const queue: Uint8Array[] = [];
  const inflate = new Unzlib((data) => queue.push(data));
  let pass = 0;
  let done = 0;
  let row = new Uint8Array(Math.ceil((passes[0].count * bits) / 8));
  let above = new Uint8Array(row.length);
  let filter = -1;
  let filled = 0;
  for (const [index, part] of frame.parts.entries()) {
    for (let at = 0; at < part.length; at += 1024) {
      if (due(20_000)) yield;
      inflate.push(
        part.subarray(at, at + 1024),
        index === frame.parts.length - 1 && at + 1024 >= part.length,
      );
      for (const data of queue.splice(0)) {
        for (let read = 0; read < data.length && pass < passes.length; ) {
          if (filter < 0) {
            filter = data[read++];
            continue;
          }
          const taken = data.subarray(read, read + row.length - filled);
          row.set(taken, filled);
          filled += taken.length;
          read += taken.length;
          if (filled < row.length) continue;
          const { from, dx, down, count, rows } = passes[pass];
          if (due(row.length * 3 + count * 5)) yield;
          unfilter(filter, row, above, step);
          readRow(row, count, format, out, from + done * down, dx);
          [row, above] = [above, row];
          filter = -1;
          filled = 0;
          if (++done < rows) continue;
          done = 0;
          if (++pass === passes.length) break;
          row = new Uint8Array(Math.ceil((passes[pass].count * bits) / 8));
          above = new Uint8Array(row.length);
        }
      }
    }
  }
  if (pass < passes.length) throw Error("a frame of the sticker is cut short");
}

/** `source` drawn over `target` at `to`, as a canvas draws a picture. */
function over(source: Uint8Array, target: Uint8Array, to: number) {
  for (let at = 0; at < source.length; at += 4, to += 4) {
    const alpha = source[at + 3];
    if (!alpha) continue;
    const below = alpha === 255 ? 0 : (target[to + 3] * (255 - alpha)) / 255;
    const total = alpha + below;
    for (let i = 0; i < 3; i++)
      target[to + i] = Math.round((source[at + i] * alpha + target[to + i] * below) / total);
    target[to + 3] = Math.round(total);
  }
}

/** For each output pixel along one side, the source pixels under it, each followed by how much of it is. */
function spans(length: number, scale: number) {
  return Array.from({ length: Math.round(length * scale) }, (_, at) => {
    const start = at / scale;
    const end = Math.min((at + 1) / scale, length);
    const span: number[] = [];
    for (let i = Math.floor(start); i < end; i++) span.push(i, Math.min(end, i + 1) - Math.max(start, i));
    return span;
  });
}

/** Colours counted in 5-bit bins, each keeping the sum of its real colours. */
class Colors {
  count = new Uint32Array(32768);
  red = new Uint32Array(32768);
  green = new Uint32Array(32768);
  blue = new Uint32Array(32768);
  bins: number[] = [];
  add(red: number, green: number, blue: number) {
    const r = red | 0;
    const g = green | 0;
    const b = blue | 0;
    const bin = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    if (!this.count[bin]++) this.bins.push(bin);
    this.red[bin] += r;
    this.green[bin] += g;
    this.blue[bin] += b;
    return bin;
  }
  private box(bins: number[]) {
    const low = [31, 31, 31];
    const high = [0, 0, 0];
    let count = 0;
    for (const bin of bins) {
      count += this.count[bin];
      for (let i = 0; i < 3; i++) {
        const level = (bin >> (10 - i * 5)) & 31;
        if (level < low[i]) low[i] = level;
        if (level > high[i]) high[i] = level;
      }
    }
    const ranges = high.map((level, i) => level - low[i]);
    const span = Math.max(...ranges);
    const axis = ranges.indexOf(span);
    return { bins, count, shift: 10 - axis * 5, low: low[axis], high: high[axis], weight: span * count };
  }
  /** Median cut into at most 255 colours. Answers the palette and each bin's place in it, and empties the count. */
  *palette(due: Due) {
    if (due(this.bins.length * 10)) yield;
    const boxes = [this.box(this.bins)];
    while (boxes.length < 255) {
      let most = 0;
      for (let i = 1; i < boxes.length; i++) if (boxes[i].weight > boxes[most].weight) most = i;
      const { bins, count, shift, low, high, weight } = boxes[most];
      if (!weight) break;
      if (due(bins.length * 15)) yield;
      const levels = new Uint32Array(32);
      for (const bin of bins) levels[(bin >> shift) & 31] += this.count[bin];
      let cut = low;
      let below = levels[low];
      while (cut < high - 1 && below < count / 2) below += levels[++cut];
      boxes[most] = this.box(bins.filter((bin) => ((bin >> shift) & 31) <= cut));
      boxes.push(this.box(bins.filter((bin) => ((bin >> shift) & 31) > cut)));
    }
    const places = new Uint8Array(32768);
    // The last place is transparent.
    const palette: number[] = Array(256).fill(0);
    if (due(this.bins.length * 10)) yield;
    boxes.forEach(({ bins, count }, place) => {
      let [r, g, b] = [0, 0, 0];
      for (const bin of bins) {
        places[bin] = place;
        r += this.red[bin];
        g += this.green[bin];
        b += this.blue[bin];
        this.count[bin] = this.red[bin] = this.green[bin] = this.blue[bin] = 0;
      }
      if (count)
        palette[place] = (Math.round(r / count) << 16) | (Math.round(g / count) << 8) | Math.round(b / count);
    });
    this.bins = [];
    return { palette, places };
  }
}

/** A GIF's bytes. Those past the end are counted and dropped. */
class Output {
  length = 0;
  constructor(private bytes: Uint8Array) {}
  byte(value: number) {
    this.bytes[this.length++] = value;
  }
  put(...values: number[]) {
    for (const value of values) this.byte(value);
  }
  short(value: number) {
    this.put(value & 255, value >> 8);
  }
  text(value: string) {
    for (let i = 0; i < value.length; i++) this.byte(value.charCodeAt(i));
  }
  set(at: number, value: number) {
    this.bytes[at] = value;
  }
}

/** GIF's LZW for 256 colours, in blocks of at most 255 bytes. `table` comes and goes empty. */
function* compress(pixels: Uint8Array, out: Output, table: Uint16Array, due: Due): Work {
  let block = out.length;
  let held = 0;
  let bits = 0;
  let size = 9;
  let next = 258;
  out.byte(0);
  const write = (code: number) => {
    held |= code << bits;
    for (bits += size; bits >= 8; bits -= 8, held >>>= 8) byte(held & 255);
  };
  const byte = (value: number) => {
    if (out.length - block === 256) {
      out.set(block, 255);
      block = out.length;
      out.byte(0);
    }
    out.byte(value);
  };
  // Where the table's codes are, to empty it without going through all of it.
  const places = new Uint32Array(4096);
  const empty = () => {
    for (let code = 258; code < next; code++) table[places[code]] = 0;
  };
  write(256);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    if ((i & 4095) === 0 && due(15_000)) yield;
    const place = (prefix << 8) | pixels[i];
    const known = table[place];
    if (known) {
      prefix = known;
      continue;
    }
    write(prefix);
    if (next === 4096) {
      write(256);
      empty();
      size = 9;
      next = 258;
    } else {
      if (next === 1 << size) size++;
      places[next] = place;
      table[place] = next++;
    }
    prefix = pixels[i];
  }
  write(prefix);
  empty();
  // A reader has added one more code by now.
  if (next === 1 << size && size < 12) size++;
  write(257);
  if (bits) byte(held & 255);
  out.set(block, out.length - block - 1);
  out.byte(0);
}

/**
 * The original's `sendAnimatedSticker`: an animated (APNG) sticker drawn frame by frame onto a square `side`
 * pixels wide, scaled to fit from the top left, and written as a GIF that loops forever. Each frame has its own
 * palette, delay and transparency. Yields between parts of the work and answers nothing once the GIF is past `most` bytes.
 */
export function* toGif(
  bytes: Uint8Array,
  side: number,
  most: number,
): Generator<undefined, Uint8Array | undefined> {
  const { width, height, frames, format } = parse(bytes);
  const canvas = new Uint8Array(width * height * 4);
  const file = new Uint8Array(most);
  const out = new Output(file);
  const scale = side / Math.max(width, height);
  const columns = spans(width, scale);
  const lines = spans(height, scale);
  const keys = new Uint16Array(side * side);
  const pixels = new Uint8Array(side * side);
  const table = new Uint16Array(1 << 20);
  const colors = new Colors();
  let work = 0;
  const due = (amount: number) => {
    const full = work > 0 && work + amount > STEP_WORK;
    work = full ? amount : work + amount;
    return full;
  };
  out.text("GIF89a");
  out.short(side);
  out.short(side);
  out.put(0, 0, 0, 0x21, 0xff, 11);
  out.text("NETSCAPE2.0");
  out.put(3, 1, 0, 0, 0);
  for (const frame of frames) {
    const { x, y, width: w, height: h } = frame;
    const each = (row: number) => ((y + row) * width + x) * 4;
    const drawn = new Uint8Array(w * h * 4);
    yield* pixelsOf(frame, format, drawn, due);
    const saved: Uint8Array[] = [];
    for (let row = 0; row < h; row++) {
      if (due(frame.blend ? w * 5 : 100)) yield;
      const source = drawn.subarray(row * w * 4, (row + 1) * w * 4);
      if (frame.dispose === 2) saved.push(canvas.slice(each(row), each(row) + w * 4));
      if (frame.blend) over(source, canvas, each(row));
      else canvas.set(source, each(row));
    }
    keys.fill(CLEAR);
    for (let row = 0; row < lines.length; row++) {
      const down = lines[row];
      if (due(columns.length * 5 + down.length * width)) yield;
      for (let column = 0; column < columns.length; column++) {
        const across = columns[column];
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        for (let i = 0; i < down.length; i += 2) {
          const start = down[i] * width;
          const share = down[i + 1];
          for (let j = 0; j < across.length; j += 2) {
            const at = (start + across[j]) * 4;
            const alpha = canvas[at + 3];
            if (!alpha) continue;
            const weight = alpha * share * across[j + 1];
            r += canvas[at] * weight;
            g += canvas[at + 1] * weight;
            b += canvas[at + 2] * weight;
            a += weight;
          }
        }
        if (a) keys[row * side + column] = colors.add(r / a + 0.5, g / a + 0.5, b / a + 0.5);
      }
    }
    const { palette, places } = yield* colors.palette(due);
    for (let row = 0; row < side; row++) {
      if (due(side)) yield;
      for (let i = row * side; i < (row + 1) * side; i++)
        pixels[i] = keys[i] === CLEAR ? TRANSPARENT : places[keys[i]];
    }
    // Each frame clears once shown, and transparent pixels stay clear.
    out.put(0x21, 0xf9, 4, (2 << 2) | 1);
    out.short(frame.delay);
    out.put(TRANSPARENT, 0, 0x2c, 0, 0, 0, 0);
    out.short(side);
    out.short(side);
    out.byte(0x87);
    for (const color of palette) out.put(color >> 16, (color >> 8) & 255, color & 255);
    out.byte(8);
    yield* compress(pixels, out, table, due);
    if (out.length >= most) return;
    for (let row = 0; row < h; row++) {
      if (frame.dispose === 1) canvas.fill(0, each(row), each(row) + w * 4);
      else if (frame.dispose === 2) canvas.set(saved[row], each(row));
    }
  }
  out.byte(0x3b);
  return file.slice(0, out.length);
}
