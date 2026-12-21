import { Unzlib } from "fflate";
import { checkSize } from "../../kit/image";

// Feed the inflater a bounded amount at a time, then undo the PNG filters
// a few rows per timer tick. Keep only the previous row and the output.

export function* rgba(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16),
    height = view.getUint32(20);
  checkSize(width, height);
  const bpp = bytes[25] === 6 ? 4 : 3,
    stride = width * bpp;
  const data = new Uint8Array(width * height * 4);
  const row = new Uint8Array(stride),
    prev = new Uint8Array(stride);
  let written = 0,
    mode = 0,
    column = 0,
    rows = 0,
    consumed = 0;
  const queue: Uint8Array[] = [];
  const inflate = new Unzlib((chunk) => {
    written += chunk.length;
    if (written > (stride + 1) * height) throw Error("too much PNG data");
    queue.push(chunk);
  });
  let start = 8;
  while (start + 12 <= bytes.length) {
    const size = view.getUint32(start),
      type = view.getUint32(start + 4);
    const end = start + 8 + size;
    if (end + 4 > bytes.length) throw Error("truncated PNG");
    if (type === 0x49444154 || type === 0x49454e44) {
      let at = start + 8;
      do {
        const next = Math.min(end, at + 4096);
        inflate.push(bytes.subarray(at, next), type === 0x49454e44);
        at = next;
        for (const chunk of queue) {
          for (let i = 0; i < chunk.length; i++) {
            const v = chunk[i];
            if (!column) {
              if (v > 4) throw Error("invalid PNG filter");
              mode = v;
              column++;
              continue;
            }
            const x = column - 1,
              a = x >= bpp ? row[x - bpp] : 0,
              b = prev[x],
              c = x >= bpp ? prev[x - bpp] : 0;
            let predict = 0;
            if (mode === 1) predict = a;
            else if (mode === 2) predict = b;
            else if (mode === 3) predict = (a + b) >>> 1;
            else if (mode === 4) {
              const pa = Math.abs(b - c),
                pb = Math.abs(a - c),
                pc = Math.abs(a + b - 2 * c);
              predict = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
            }
            row[x] = v + predict;
            if (++column > stride) {
              column = 0;
              const base = rows * width * 4;
              if (bpp === 4) data.set(row, base);
              else
                for (let j = 0, k = base; j < stride; j += 3, k += 4) {
                  data[k] = row[j];
                  data[k + 1] = row[j + 1];
                  data[k + 2] = row[j + 2];
                  data[k + 3] = 255;
                }
              rows++;
              prev.set(row);
            }
            if (++consumed >= 180000) {
              consumed = 0;
              yield;
            }
          }
        }
        queue.length = 0;
      } while (at < end);
    }
    if (type === 0x49454e44) {
      if (rows !== height || column) throw Error("incomplete PNG");
      return {
        width,
        height,
        data,
      };
    }
    start = end + 4;
  }
  throw Error("missing PNG end");
}
