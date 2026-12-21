import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import { Gif } from "./gif";
import { Jpeg } from "./jpeg";
import { Png } from "./png";
import { Scan, Webp } from "./webp";

export const PIECE = 128 * 1024;

export class Job {
  upload = 0;
  options = new filterLib.Options();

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
  kind: any = undefined;
  filter: any = undefined;
  read_at = 0;
  wrote = 0;
  size = 0;
  out: number[] = [];

  static create(upload: any, options: any, kinds: any, dry: any) {
    return Object.assign(new Job(), {
      upload,
      options,
      kinds,
      dry,
      phase: "Sniff",
      kind: undefined,
      filter: undefined,
      read_at: 0,
      wrote: 0,
      size: 0,
      out: [],
    });
  }

  on(kind: any) {
    return this.kinds[
      (() => {
        if (kind === "Jpeg") return 0;
        if (kind === "Png") return 1;
        if (kind === "Webp") return 2;
        return 3;
      })()
    ];
  }

  /** Up to `pieces` pieces, or 30 chunk headers. */
  step(io: any, pieces: number) {
    try {
      const phase = this.phase;
      if (phase === "Sniff") {
        const requireValueResult = h.requireValue(io.read(0, 16));
        const [head, size] = requireValueResult;
        this.size = size;
        const sniffResult = filterLib.Kind.sniff(head);
        if (sniffResult == null)
          return {
            variant: "Done",
            data: "Unknown",
          };
        const kind = sniffResult;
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
          this.filter = (() => {
            if (kind === "Jpeg") return Jpeg.create(this.options);
            if (kind === "Png") return Png.create(this.options);
            return Gif.create(this.options);
          })();
          this.phase = "Copy";
        }
        return "More";
      }
      const nextPhase = this.phase;
      if (typeof nextPhase !== "string" && nextPhase?.variant === "Scan") {
        const scan = nextPhase.data;
        const read = (offset: number, length: number) => h.map(io.read(offset, length), (item) => item[0]);
        h.checkResult(scan.step(read, 30));
        if (scan.done) {
          const plan = scan.plan;
          this.filter = Webp.create(this.options, plan);
          this.phase = "Copy";
        }
        return "More";
      }
      const kind = h.requireValue(h.ok_or(this.kind, "no kind"));
      for (let remaining = pieces; remaining > 0; remaining--) {
        const requireValueResult = h.requireValue(io.read(this.read_at, PIECE));
        const piece = requireValueResult[0];
        const size = requireValueResult[1];
        const eof = requireValueResult[2];
        this.size = size;
        const filter = h.requireValue(h.ok_or(this.filter, "no filter"));
        this.out = h.clear(this.out);
        h.checkResult(filter.feed(piece, this.out));
        this.read_at += h.integer(h.len(piece));
        const last = eof || h.is_empty(piece);
        if (last) {
          h.checkResult(filter.finish(this.out));
        }
        if (!this.dry && this.out.length !== 0) {
          h.checkResult(io.write(this.wrote, this.out));
        }
        this.wrote += h.integer(this.out.length);
        if (last) {
          const found = h.clone(filter.withFound());
          return {
            variant: "Done",
            data: found.any()
              ? {
                  variant: "Cleaned",
                  ...{
                    kind,
                    found,
                    before: this.size,
                    after: this.wrote,
                  },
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
      return h.propagate(error);
    }
  }
}

export class Memory {
  file: number[] = [];
  written: number[] = [];
  reads = 0;

  static create(file: any) {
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
    return [h.clone(this.file.slice(start, end)), h.integer(this.file.length), end >= this.file.length];
  }

  write(offset: number, bytes: number[]) {
    if (offset !== h.integer(this.written.length))
      return h.error("a piece was not written where the last ended");
    h.extend_from_slice(this.written, bytes);
  }
}
