import { isFailure as isReadError } from "../../kit/helpers";
import { clone, failure, appendBytes } from "../../kit/helpers";
import { Options, Kind } from "./filter";
import { Gif } from "./gif";
import { Jpeg } from "./jpeg";
import { Png } from "./png";
import { Scan, Webp } from "./webp";
export const PIECE = 128 * 1024;
export class Job {
  upload = 0;
  options = new Options();

  /** Which kinds are on: JPEG, PNG, WebP, GIF. */
  kinds: boolean[] = [];

  /** Read it through and say what is in it, writing nothing. */
  dry = false;
  phase:
    | "Sniff"
    | "Copy"
    | {
        variant: "Scan";
        data: Scan;
      } = "Sniff";
  kind?: string;
  filter?: Gif | Jpeg | Webp | Png;
  readAt = 0;
  wrote = 0;
  size = 0;
  out: number[] = [];
  static create(upload: number, options: Options, kinds: boolean[], dry: boolean) {
    return Object.assign(new Job(), {
      upload,
      options,
      kinds,
      dry,
    });
  }
  on(kind: string) {
    return this.kinds[["Jpeg", "Png", "Webp", "Gif"].indexOf(kind)];
  }
  /** Up to `pieces` pieces, or 30 chunk headers. */
  step(
    io: {
      read(
        offset: number,
        length: number,
      ):
        | readonly [number[] | Uint8Array, number, boolean]
        | {
            failure: string;
          }
        | undefined;
      write(offset: number, bytes: number[]): unknown;
    },
    pieces: number,
  ) {
    const phase = this.phase;
    if (phase === "Sniff") {
      const pair = io.read(0, 16);
      if (pair == null || isReadError(pair)) return pair;
      const [head, size] = pair;
      this.size = size;
      const sniff = Kind.sniff(head);
      if (sniff == null)
        return {
          variant: "Done",
          data: "Unknown",
        };
      const kind = sniff;
      if (!this.on(kind))
        return {
          variant: "Done",
          data: {
            variant: "Skipped",
            data: kind,
          },
        };
      this.kind = kind;
      if (kind === "Webp") {
        this.phase = {
          variant: "Scan",
          data: Scan.create(this.options, size),
        };
      } else {
        this.filter =
          kind === "Jpeg"
            ? Jpeg.create(this.options)
            : kind === "Png"
              ? Png.create(this.options)
              : Gif.create(this.options);
        this.phase = "Copy";
      }
      return "More";
    }
    if (typeof phase !== "string" && phase?.variant === "Scan") {
      const scan = phase.data;
      const read = (offset: number, length: number) => {
        const piece = io.read(offset, length);
        if (piece == null || isReadError(piece)) return;
        return piece[0];
      };
      const result = scan.step(read, 30);
      if (isReadError(result)) return result;
      if (scan.done) {
        const plan = scan.plan;
        this.filter = Webp.create(this.options, plan);
        this.phase = "Copy";
      }
      return "More";
    }
    const kind = this.kind;
    if (kind == null)
      return {
        failure: "no kind",
      };
    for (let remaining = pieces; remaining > 0; remaining--) {
      const pair2 = io.read(this.readAt, PIECE);
      if (pair2 == null || isReadError(pair2)) return pair2;
      const [piece, size, eof] = pair2;
      this.size = size;
      const filter = this.filter;
      if (filter == null)
        return {
          failure: "no filter",
        };
      this.out = [];
      const result2 = filter.feed(piece, this.out);
      if (isReadError(result2)) return result2;
      this.readAt += piece.length;
      const last = eof || !piece.length;
      if (last) {
        const result3 = filter.finish(this.out);
        if (isReadError(result3)) return result3;
      }
      if (!this.dry && this.out.length !== 0) {
        const result4 = io.write(this.wrote, this.out);
        if (isReadError(result4)) return result4;
      }
      this.wrote += this.out.length;
      if (last) {
        const found = clone(filter.withFound());
        return {
          variant: "Done",
          data: found.any()
            ? {
                variant: "Cleaned",
                kind,
                found,
                before: this.size,
                after: this.wrote,
              }
            : {
                variant: "Nothing",
                data: kind,
              },
        };
      }
    }
    return "More";
  }
}
export class Memory {
  file: number[] = [];
  written: number[] = [];
  reads = 0;
  static create(file: number[]) {
    return Object.assign(new Memory(), {
      file,
      written: [],
      reads: 0,
    });
  }
  read(offset: number, length: number) {
    this.reads += 1;
    const start = Math.min(Math.trunc(offset), this.file.length);
    const end = Math.min(start + Math.trunc(length), this.file.length);
    return [this.file.slice(start, end), this.file.length, end >= this.file.length] as const;
  }
  write(offset: number, bytes: number[]) {
    if (offset !== this.written.length) return failure("a piece was not written where the last ended");
    appendBytes(this.written, bytes);
  }
}
