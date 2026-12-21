// scripts/build.ts embeds just the defaults used by Host.load.
declare module "*yapfast-plugin.json?settings" {
  const manifest: { settings: import("./host").Setting[] };
  export default manifest;
}

declare module "*frames.js" {
  const frames: string[];
  export default frames;
}
declare module "*.tsv" {
  const data: string;
  export default data;
}

declare module "jpeg-js/lib/decoder" {
  const decode: typeof import("jpeg-js").decode;
  export default decode;
}

declare module "omggif" {
  export class GifReader {
    constructor(buffer: Uint8Array);
    width: number;
    height: number;
    decodeAndBlitFrameRGBA(frame: number, output: Uint8Array): void;
  }
  export class GifWriter {
    constructor(
      buffer: Uint8Array,
      width: number,
      height: number,
      options: { palette: number[]; loop?: number },
    );
    addFrame(
      x: number,
      y: number,
      width: number,
      height: number,
      pixels: Uint8Array,
      options: {
        delay: number;
        disposal: number;
        transparent?: number;
      },
    ): number;
    end(): number;
  }
}
