import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import * as gifLib from "./gif";
import * as jpegLib from "./jpeg";
import * as pngLib from "./png";
import * as webpLib from "./webp";
export const PIECE = 128 * 1024;
export class Job {
  upload = 0;
  options = new filterLib.Options();
  kinds = [];
  dry = false;
  phase = "Sniff";
  kind = undefined;
  filter = undefined;
  read_at = 0;
  wrote = 0;
  size = 0;
  out = [];
  static new_(upload, options, kinds, dry) {
    return Object.assign(new Job(), {
      upload: upload,
      options: options,
      kinds: kinds,
      dry: dry,
      phase: "Sniff",
      kind: undefined,
      filter: undefined,
      read_at: 0,
      wrote: 0,
      size: 0,
      out: [],
    });
  }
  $on(kind) {
    return this.kinds[
      (() => {
        const value1 = kind;
        if (value1 === "Jpeg") {
          return 0;
        } else if (value1 === "Png") {
          return 1;
        } else if (value1 === "Webp") {
          return 2;
        } else if (value1 === "Gif") {
          return 3;
        }
      })()
    ];
  }
  $step(io, pieces) {
    try {
      {
        let value2;
        if (((value2 = this.phase), value2 === "Sniff")) {
          let value3 = h.requireValue(io.$read(0, 16));
          let head = value3[0];
          let size = value3[1];
          this.size = size;
          let value4 = filterLib.Kind.sniff(head);
          if (!(value4 != null)) {
            return { variant: "Done", data: "Unknown" };
          }
          let kind = value4;
          if (!this.$on(kind)) {
            return { variant: "Done", data: { variant: "Skipped", data: kind } };
          }

          this.kind = kind;
          {
            const value5 = kind;
            if (value5 === "Webp") {
              this.phase = { variant: "Scan", data: webpLib.Scan.new_(this.options, size) };
            } else {
              this.filter = (() => {
                const value6 = kind;
                if (value6 === "Jpeg") {
                  return jpegLib.Jpeg.new_(this.options);
                } else if (value6 === "Png") {
                  return pngLib.Png.new_(this.options);
                } else {
                  return gifLib.Gif.new_(this.options);
                }
              })();
              this.phase = "Copy";
            }
          }
          return "More";
        }
      }
      {
        let value7;
        let scan;
        if (((value7 = this.phase), value7?.variant === "Scan") && ((scan = value7.data), true)) {
          let read = (offset, length) =>
            h.map(io.$read(offset, length), (arg8) => {
              let bytes = arg8[0];
              return bytes;
            });
          h.checkResult(scan.$step(read, 30));
          if (scan.done) {
            let plan = scan.plan;
            this.filter = webpLib.Webp.new_(this.options, plan);
            this.phase = "Copy";
          }

          return "More";
        }
      }
      let kind = h.requireValue(h.ok_or(this.kind, "no kind"));
      for (const item9 of h.items(h.range(0, pieces))) {
        let value10 = h.requireValue(io.$read(this.read_at, PIECE));
        let piece = value10[0];
        let size = value10[1];
        let eof = value10[2];
        this.size = size;
        let filter = h.requireValue(h.ok_or(this.filter, "no filter"));
        this.out = h.clear(this.out);
        h.checkResult(filter.$feed(piece, this.out));
        this.read_at += h.integer(h.len(piece));
        let last = eof || h.is_empty(piece);
        if (last) {
          h.checkResult(filter.$finish(this.out));
        }

        if (!this.dry && !h.is_empty(this.out)) {
          h.checkResult(io.$write(this.wrote, this.out));
        }

        this.wrote += h.integer(h.len(this.out));
        if (last) {
          let found = h.clone(filter.$found());
          return {
            variant: "Done",
            data: (() => {
              if (found.$any()) {
                return {
                  variant: "Cleaned",
                  ...{ kind: kind, found: found, before: this.size, after: this.wrote },
                };
              } else {
                return { variant: "Nothing", data: kind };
              }
            })(),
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
  file = [];
  written = [];
  reads = 0;
  static new_(file) {
    return Object.assign(new Memory(), { file: file, written: [], reads: 0 });
  }
  $read(offset, length) {
    this.reads += 1;
    let start = Math.min(h.integer(offset), h.len(this.file));
    let end = Math.min(start + h.integer(length), h.len(this.file));
    return [h.clone(this.file.slice(start, end)), h.integer(h.len(this.file)), end >= h.len(this.file)];
  }
  $write(offset, bytes) {
    if (!h.equal(offset, h.integer(h.len(this.written)))) {
      return h.error("a piece was not written where the last ended");
    }

    h.extend_from_slice(this.written, bytes);
    return undefined;
  }
}
