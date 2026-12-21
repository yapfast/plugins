import { rgba } from "./png";
import hands from "./frames.js";
import { readSheet, checkSize } from "../../kit/image";
import { base64_decode, error as failure } from "../../kit/helpers";
import jpeg from "jpeg-js/lib/decoder";
import { decode as webp } from "@stacksjs/ts-webp";
import { GifWriter } from "omggif";
import { render, quantize } from "./render";

/** A picture's pixels, from a PNG, JPEG, GIF (its first frame) or WebP (its first frame) file. */
export function* decode(bytes: Uint8Array | number[]) {
  try {
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    if (
      bytes[0] === 137 &&
      bytes[1] === 80 &&
      bytes[2] === 78 &&
      bytes[3] === 71 &&
      bytes[24] === 8 &&
      [2, 6].includes(bytes[25]) &&
      bytes[28] === 0
    ) {
      const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      if (header.getUint32(16) * header.getUint32(20) > 90000) return yield* rgba(bytes);
    }
    if (bytes[0] === 137 || (bytes[0] === 71 && bytes[1] === 73)) return readSheet(bytes);
    if (bytes[0] === 255 && bytes[1] === 216)
      return jpeg(bytes, {
        useTArray: true,
        maxResolutionInMP: 2,
        maxMemoryUsageInMB: 24,
      });
    if (bytes[0] === 82 && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") {
      const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      switch (bytes[15]) {
        case 76: {
          const size = header.getUint32(21, true);
          checkSize((size & 16383) + 1, ((size >>> 14) & 16383) + 1);
          break;
        }
        case 88:
          checkSize((header.getUint32(24, true) & 0xffffff) + 1, (header.getUint32(27, true) & 0xffffff) + 1);
          break;
        default:
          checkSize(header.getUint16(26, true) & 16383, header.getUint16(28, true) & 16383);
      }
      return webp(bytes);
    }
    return failure("that isn't a PNG, JPEG, GIF or WebP picture");
  } catch (e) {
    return failure(e instanceof Error ? e.message : String(e));
  }
}

export type Picture = {
  width: number;
  height: number;
  data: ArrayLike<number>;
};

export type Options = {
  resolution: number;
  size: number;
  squish: number;
  delay_cs: number;
  loops: number;
  shape: string;
  background?: number[];
  mirror: boolean;
};
export const Shape = {
  parse: (value: string) => value,
};
const handAt = (frame: number) => {
  const bytes = base64_decode(hands[frame]);
  if (!bytes) throw Error("Invalid hand frame");
  return readSheet(bytes);
};

// Spread the ten hand poses across timer ticks to keep the worker responsive.

export class Maker {
  static create(picture: Picture, options: Options) {
    return new Maker(picture, options);
  }
  private frame: number;
  private row: number;
  private pixels: Uint8Array;
  private bytes: Uint8Array;
  private index: ReturnType<typeof quantize>["index"];
  private writer: GifWriter;
  private hand!: ReturnType<typeof handAt>;
  constructor(
    private picture: Picture,
    private options: Options,
  ) {
    this.frame = 0;
    this.row = 0;
    const { resolution: side, loops } = options;
    this.pixels = new Uint8Array(side * side);
    this.bytes = new Uint8Array(1024 + Math.min(side * side * 20 + 1024, 2400000));
    const { palette, index } = quantize(picture, options, handAt);
    this.index = index;
    this.writer = new GifWriter(this.bytes, side, side, {
      palette,
      ...(loops === 1
        ? {}
        : {
            loop: Math.max(0, loops - 1),
          }),
    });
  }

  /** The same picture made again with other options, from the start. */
  restart(options: Options) {
    return new Maker(this.picture, options);
  }

  /** Does one step of the work. `Ok(None)` while there is more; the GIF's bytes when the last step is done. */
  step() {
    try {
      const { resolution: side, background, delay_cs: delayCs } = this.options;
      if (!this.row) this.hand = handAt(this.frame);
      const pixels = this.pixels,
        end = Math.min(side, this.row + Math.ceil(35000 / side));
      render(this.picture, this.hand, this.options, this.frame, side, this.row, end, (at, pixel) => {
        pixels[at] = this.index(pixel);
      });
      this.row = end;
      if (end < side) return;
      this.row = 0;
      const length = this.writer.addFrame(0, 0, side, side, pixels, {
        delay: delayCs,
        disposal: 2,
        ...(background
          ? {}
          : {
              transparent: 255,
            }),
      });
      if (++this.frame === 10 || length > 1500000) {
        const used = this.writer.end();
        return this.bytes.subarray(0, used);
      }
    } catch (e) {
      return failure(e instanceof Error ? e.message : String(e));
    }
  }
}
