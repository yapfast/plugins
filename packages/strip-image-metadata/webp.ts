import {
  EXIF_PREFIX as fileBytesEXIF_PREFIX,
  RIFF,
  WEBP,
  VP8,
  VP8L,
  VP8X,
  ALPH,
  ANIM,
  ANMF,
  ICCP,
  EXIF,
  XMP,
} from "../../kit/markers";
import {
  clone,
  to_le_bytes as toLeBytes,
  extend_from_slice as appendBytes,
  concat,
  integer,
  len as lengthOf,
  extended,
  equal,
  requireValue,
  error as failure,
  from_le_bytes as fromLeBytes,
  strip_prefix as stripPrefix,
  filter as filterValue,
  ok as success,
  contains,
  range,
  propagate,
  is_empty as isEmpty,
  starts_with as startsWith,
  otherwise,
  failed,
} from "../../kit/helpers";
import { inspect, rotationOnly, unreadable, removeGps } from "./exif";
import { Options, Found } from "./filter";
import { blank, isLocation } from "./xmp";

export const EXIF_PREFIX = fileBytesEXIF_PREFIX;
export const READ_MOST = 1 << 20;

export function padded(size: number) {
  return Math.trunc(size) + (Math.trunc(size) & 1);
}

export function chunk(fourcc: number[], data: number[]) {
  const out = clone(fourcc);
  out.push(...toLeBytes(data.length));
  appendBytes(out, data);
  if (data.length % 2 === 1) {
    out.push(0);
  }
  return out;
}

export function riff(chunks: number[][]) {
  const body = concat(chunks);
  let out = clone(RIFF);
  out.push(...toLeBytes(integer(lengthOf(body)) + 4));
  out.push(...WEBP);
  out = extended(out, body);
  return out;
}

export class Plan {
  /** The bytes that will leave the RIFF, chunks and their padding. */
  removed = 0;

  /** The rotation the file's EXIF has, when it stays as a bare block. */
  rotation: number | undefined = undefined;

  /** The new EXIF chunk's whole size (header and padding) in place of the old. */
  rotation_chunk = 0;
}

export class Scan {
  options = new Options();
  total = 0;
  at = 0;
  riff_end = 0;
  plan = new Plan();
  started = false;
  done = false;
  seen = 0;
  static create(options: Options, total: number) {
    return Object.assign(new Scan(), {
      options,
      total,
      at: 12,
    });
  }
  static drops(options: Options, fourcc: number[] | Uint8Array) {
    if (options.mode !== "All") return false;
    if (
      equal(fourcc, VP8) ||
      equal(fourcc, VP8L) ||
      equal(fourcc, VP8X) ||
      equal(fourcc, ALPH) ||
      equal(fourcc, ANIM) ||
      equal(fourcc, ANMF)
    )
      return false;
    if (equal(fourcc, ICCP)) return !options.keep_icc;
    return true;
  }

  /** Reads up to `budget` chunk headers; `done` when there are no more. */
  step(read: (offset: number, length: number) => number[] | Uint8Array | undefined, budget: number) {
    try {
      if (!this.started) {
        const head = requireValue(read(0, 12));
        if (lengthOf(head) < 12 || !equal(head.slice(0, 4), RIFF) || !equal(head.slice(8, 12), WEBP))
          return failure("not a WebP");
        this.riff_end = Math.min(integer(fromLeBytes([head[4], head[5], head[6], head[7]])) + 8, this.total);
        this.started = true;
      }
      for (let remaining = budget; remaining > 0; remaining--) {
        if (this.at + 8 > this.riff_end) {
          this.done = true;
          return;
        }
        this.seen += 1;
        if (this.seen > 100_000) return failure("the WebP has too many chunks");
        const head = requireValue(read(this.at, 8));
        if (lengthOf(head) < 8) return failure("the WebP's chunk list is cut short");
        const size = fromLeBytes([head[4], head[5], head[6], head[7]]);
        const whole = 8 + padded(size);
        if (this.at + whole > this.riff_end + 1) return failure("a WebP chunk runs past the end of the file");
        if (Scan.drops(this.options, head.slice(0, 4))) {
          this.plan.removed += whole;
          if (
            equal(head.slice(0, 4), EXIF) &&
            this.options.keep_orientation &&
            size <= READ_MOST &&
            this.plan.rotation == null
          ) {
            const data = requireValue(read(this.at + 8, size));
            const tiff = stripPrefix(data, EXIF_PREFIX) ?? data;
            const turn = filterValue(success(inspect(tiff))?.orientation, (t) =>
              contains(range(2, 8 + 1), t),
            );
            if (turn != null) {
              this.plan.rotation = turn;
              this.plan.rotation_chunk = 8 + padded(rotationOnly(turn).length);
              this.plan.removed -= this.plan.rotation_chunk;
            }
          }
        }
        this.at += whole;
      }
      return;
    } catch (error) {
      return propagate(error);
    }
  }
}

export class Webp {
  options = new Options();
  plan = new Plan();
  state:
    | "Header"
    | "Chunk"
    | "Buffer"
    | "After"
    | {
        variant: "Pass" | "Skip";
        data: number;
      } = "Header";
  head: number[] = [];
  fourcc: number[] = [];
  size = 0;
  pad = 0;
  chunk: number[] = [];
  found = new Found();
  left = 0;
  trailing = 0;
  rotation_done = false;
  static create(options: Options, plan: Plan) {
    return Object.assign(new Webp(), {
      options,
      plan,
      fourcc: [0, 0, 0, 0],
    });
  }
  all() {
    return this.options.mode === "All";
  }
  static emit(out: number[], fourcc: number[], data: number[]) {
    appendBytes(out, fourcc);
    out.push(...toLeBytes(data.length));
    appendBytes(out, data);
    if (data.length % 2 === 1) {
      out.push(0);
    }
  }

  /** A chunk read whole: the VP8X header (its flags follow what went), or an EXIF or XMP chunk to look inside. */
  buffered(out: number[]) {
    const size = Math.trunc(this.size);
    const data = clone(this.chunk.slice(0, size));
    const fourcc = this.fourcc;
    if (equal(fourcc, VP8X)) {
      if (this.all() && !isEmpty(data)) {
        if (!this.options.keep_icc) {
          data[0] &= ~0x20;
        }
        data[0] &= ~0x04;
        if (this.plan.rotation == null) {
          data[0] &= ~0x08;
        }
      }
      Webp.emit(out, fourcc, data);
    } else if (equal(fourcc, EXIF)) {
      const prefix = startsWith(data, EXIF_PREFIX) ? EXIF_PREFIX.length : 0;
      if (this.all()) {
        const report = otherwise(inspect(data.slice(prefix)), (item: unknown) => unreadable());
        this.found.location ||= report.gps;
        this.found.camera ||= report.camera;
        this.found.thumbnail ||= report.thumbnail;
        const turn = filterValue(this.plan.rotation, (item) => !this.rotation_done);
        if (turn != null) {
          this.rotation_done = true;
          Webp.emit(out, fourcc, rotationOnly(turn));
        }
      } else {
        const tiff = data.slice(prefix);
        const had = removeGps(tiff);
        if (!failed(had)) {
          if (had) for (let i = 0; i < tiff.length; ++i) data[prefix + i] = tiff[i];
          this.found.location ||= had;
          Webp.emit(out, fourcc, data);
        } else if (failed(had)) {
          this.found.location = true;
          this.found.camera = true;
        }
      }
    } else if (this.all()) {
      this.found.xmp = true;
    } else {
      if (blank(data, isLocation)) {
        this.found.location = true;
      }
      Webp.emit(out, fourcc, data);
    }
  }
  feed(input: number[] | Uint8Array, out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Header") {
        const take = Math.min(12 - this.head.length, input.length - at);
        for (let i = at; i < at + take; i++) this.head.push(input[i]);
        at += take;
        if (this.head.length === 12) {
          if (!equal(this.head.slice(0, 4), RIFF) || !equal(this.head.slice(8, 12), WEBP))
            return failure("not a WebP");
          const old = integer(fromLeBytes([this.head[4], this.head[5], this.head[6], this.head[7]]));
          const outputSize = Math.max(0, old - this.plan.removed);
          out.push(...RIFF);
          out.push(...toLeBytes(Math.trunc(outputSize)));
          out.push(...WEBP);
          this.left = Math.max(0, old - 4);
          this.head = [];
          this.state = this.left >= 8 ? "Chunk" : "After";
        }
      } else if (state === "Chunk") {
        const take = Math.min(8 - this.head.length, input.length - at);
        for (let i = at; i < at + take; i++) this.head.push(input[i]);
        at += take;
        if (this.head.length === 8) {
          this.fourcc = [this.head[0], this.head[1], this.head[2], this.head[3]];
          this.size = fromLeBytes([this.head[4], this.head[5], this.head[6], this.head[7]]);
          this.pad = Math.trunc(this.size) & 1;
          const whole = Math.trunc(this.size) + this.pad;
          if (8 + whole > this.left) return failure("a WebP chunk runs past the end of the file");
          this.left -= 8 + whole;
          const header = this.head;
          this.head = [];
          const all = this.all();
          const readable = this.size <= READ_MOST;
          const fourcc = this.fourcc;
          if (equal(fourcc, VP8X)) {
            this.chunk = [];
            this.state = "Buffer";
          } else if ((equal(fourcc, EXIF) || equal(fourcc, XMP)) && readable) {
            this.chunk = [];
            this.state = "Buffer";
          } else if ((equal(fourcc, EXIF) || equal(fourcc, XMP)) && all) {
            if (equal(this.fourcc, EXIF)) {
              this.found.camera = true;
            } else {
              this.found.xmp = true;
            }
            this.state = {
              variant: "Skip",
              data: whole,
            };
          } else if (equal(fourcc, EXIF) || equal(fourcc, XMP)) {
            this.found.location = true;
            return failure("a WebP's metadata is too large to read");
          } else if (equal(fourcc, ICCP) && !this.options.keep_icc && all) {
            this.found.other = true;
            this.state = {
              variant: "Skip",
              data: whole,
            };
          } else if (
            equal(fourcc, VP8) ||
            equal(fourcc, VP8L) ||
            equal(fourcc, ALPH) ||
            equal(fourcc, ANIM) ||
            equal(fourcc, ANMF) ||
            equal(fourcc, ICCP)
          ) {
            appendBytes(out, header);
            this.state = {
              variant: "Pass",
              data: whole,
            };
          } else if (all) {
            this.found.other = true;
            this.state = {
              variant: "Skip",
              data: whole,
            };
          } else {
            appendBytes(out, header);
            this.state = {
              variant: "Pass",
              data: whole,
            };
          }
          if (
            (typeof this.state !== "string" && this.state?.variant === "Pass" && this.state.data === 0) ||
            (typeof this.state !== "string" && this.state?.variant === "Skip" && this.state.data === 0)
          ) {
            this.state = this.left >= 8 ? "Chunk" : "After";
          } else if (this.state === "Buffer" && whole === 0) {
            this.buffered(out);
            this.state = this.left >= 8 ? "Chunk" : "After";
          }
        }
      } else if (typeof state !== "string" && state?.variant === "Pass") {
        const left = state.data;
        const take = Math.min(left, input.length - at);
        for (let i = at; i < at + take; i++) out.push(input[i]);
        at += take;
        const nextLeft = left - take;
        this.state =
          nextLeft > 0
            ? {
                variant: "Pass",
                data: nextLeft,
              }
            : this.left >= 8
              ? "Chunk"
              : "After";
      } else if (typeof state !== "string" && state?.variant === "Skip") {
        const left = state.data;
        const take = Math.min(left, input.length - at);
        at += take;
        const nextLeft = left - take;
        this.state =
          nextLeft > 0
            ? {
                variant: "Skip",
                data: nextLeft,
              }
            : this.left >= 8
              ? "Chunk"
              : "After";
      } else if (state === "Buffer") {
        const whole = Math.trunc(this.size) + Math.trunc(this.pad);
        const take = Math.min(whole - this.chunk.length, input.length - at);
        for (let i = at; i < at + take; i++) this.chunk.push(input[i]);
        at += take;
        if (this.chunk.length === whole) {
          this.buffered(out);
          this.chunk = [];
          this.state = this.left >= 8 ? "Chunk" : "After";
        }
      } else if (state === "After") {
        const rest = input.slice(at);
        this.trailing += rest.length;
        if (!(this.all() && this.options.trailing)) {
          appendBytes(out, rest);
        }
        at = input.length;
      }
    }
  }
  finish(Out: number[]) {
    if (this.state !== "After") return failure("the WebP stops before its chunks do");
    if (this.all() && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }
  }
  withFound() {
    return this.found;
  }
}
