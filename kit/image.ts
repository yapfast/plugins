import "./encoding";
import { decode as png, encode } from "fast-png";
import { GifReader } from "omggif";
export { encode };
export function checkSize(width: number, height: number) {
  if (!width || !height) throw Error("that picture is empty");
  if (width * height > 2000000)
    throw Error(
      "that picture is " +
        width +
        " x " +
        height +
        ", more than the 2 million pixels this plugin can hold at once; use a smaller one",
    );
}
export function readSheet(bytes: Uint8Array) {
  if (bytes[0] === 71) {
    const gif = new GifReader(bytes),
      { width, height } = gif;
    checkSize(width, height);
    const data = new Uint8Array(width * height * 4);
    gif.decodeAndBlitFrameRGBA(0, data);
    return { width, height, data };
  }
  const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  checkSize(header.getUint32(16), header.getUint32(20));
  const { width, height, channels, depth, data, palette } = png(bytes);
  if (channels === 4 && depth === 8) return { width, height, data };
  const output = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const at = i * channels;
    if (palette) {
      const index =
        depth === 8
          ? data[i]
          : (data[(i * depth) >> 3] >> (8 - depth - ((i * depth) % 8))) & ((1 << depth) - 1);
      const [r, g, b, a = 255] = palette[index];
      output.set([r, g, b, a], i * 4);
      continue;
    }
    const scale = depth === 16 ? 256 : 1;
    output[i * 4] = data[at] / scale;
    output[i * 4 + 1] = data[at + (channels >= 3 ? 1 : 0)] / scale;
    output[i * 4 + 2] = data[at + (channels >= 3 ? 2 : 0)] / scale;
    output[i * 4 + 3] = channels % 2 ? 255 : data[at + channels - 1] / scale;
  }
  return { width, height, data: output };
}
