import {
  requireValue,
  checkResult,
  ok_or as okOr,
  clone,
  propagate,
  error as failure,
  extend_from_slice as appendBytes,
} from "../../kit/helpers";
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
      ): readonly [number[] | Uint8Array, number, boolean] | { failure: string } | undefined;
      write(offset: number, bytes: number[]): unknown;
    },
    pieces: number,
  ) {
    try {
      const phase = this.phase;
      if (phase === "Sniff") {
        const [head, size] = requireValue(io.read(0, 16));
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
        const read = (offset: number, length: number) => requireValue(io.read(offset, length))[0];
        checkResult(scan.step(read, 30));
        if (scan.done) {
          const plan = scan.plan;
          this.filter = Webp.create(this.options, plan);
          this.phase = "Copy";
        }
        return "More";
      }
      const kind = requireValue(okOr(this.kind, "no kind"));
      for (let remaining = pieces; remaining > 0; remaining--) {
        const [piece, size, eof] = requireValue(io.read(this.readAt, PIECE));
        this.size = size;
        const filter = requireValue(okOr(this.filter, "no filter"));
        this.out = [];
        checkResult(filter.feed(piece, this.out));
        this.readAt += piece.length;
        const last = eof || !piece.length;
        if (last) {
          checkResult(filter.finish(this.out));
        }
        if (!this.dry && this.out.length !== 0) {
          checkResult(io.write(this.wrote, this.out));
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
    } catch (error) {
      return propagate(error);
    }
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
