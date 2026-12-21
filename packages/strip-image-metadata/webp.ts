import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
import * as exifLib from "./exif";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";

export const EXIF_PREFIX = fileBytes.EXIF_PREFIX;
export const READ_MOST = 1 << 20;

export function padded(size: number) {
  return Math.trunc(size) + (Math.trunc(size) & 1);
}

export function chunk(fourcc: number[], data: number[]) {
  let out = h.clone(fourcc);
  h.extend_from_slice(out, h.to_le_bytes(h.integer(data.length)));
  h.extend_from_slice(out, data);
  if (data.length % 2 === 1) {
    out = h.append(out, 0);
  }
  return out;
}

export function riff(chunks: number[][]) {
  const body = h.concat(chunks);
  let out = h.clone(fileBytes.RIFF);
  h.extend_from_slice(out, h.to_le_bytes(h.integer(h.len(body)) + 4));
  h.extend_from_slice(out, fileBytes.WEBP);
  out = h.extended(out, body);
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
  options = new filterLib.Options();
  total = 0;
  at = 0;
  riff_end = 0;
  plan = new Plan();
  started = false;
  done = false;
  seen = 0;

  static create(options: any, total: any) {
    return Object.assign(new Scan(), {
      options,
      total,
      at: 12,
      riff_end: 0,
      plan: new Plan(),
      started: false,
      done: false,
      seen: 0,
    });
  }

  static drops(options: any, fourcc: number[]) {
    if (options.mode !== "All") return false;
    if (
      h.equal(fourcc, fileBytes.VP8) ||
      h.equal(fourcc, fileBytes.VP8L) ||
      h.equal(fourcc, fileBytes.VP8X) ||
      h.equal(fourcc, fileBytes.ALPH) ||
      h.equal(fourcc, fileBytes.ANIM) ||
      h.equal(fourcc, fileBytes.ANMF)
    )
      return false;
    if (h.equal(fourcc, fileBytes.ICCP)) return !options.keep_icc;
    return true;
  }

  /** Reads up to `budget` chunk headers; `done` when there are no more. */
  step(read: any, budget: number) {
    try {
      if (!this.started) {
        const head = h.requireValue(read(0, 12));
        if (
          h.len(head) < 12 ||
          !h.equal(head.slice(0, 4), fileBytes.RIFF) ||
          !h.equal(head.slice(8, 12), fileBytes.WEBP)
        )
          return h.error("not a WebP");
        this.riff_end = Math.min(
          h.integer(h.from_le_bytes([head[4], head[5], head[6], head[7]])) + 8,
          this.total,
        );
        this.started = true;
      }
      for (let remaining = budget; remaining > 0; remaining--) {
        if (this.at + 8 > this.riff_end) {
          this.done = true;
          return;
        }
        this.seen += 1;
        if (this.seen > 100_000) return h.error("the WebP has too many chunks");
        const head = h.requireValue(read(this.at, 8));
        if (h.len(head) < 8) return h.error("the WebP's chunk list is cut short");
        const size = h.from_le_bytes([head[4], head[5], head[6], head[7]]);
        const whole = 8 + padded(size);
        if (this.at + whole > this.riff_end + 1) return h.error("a WebP chunk runs past the end of the file");
        if (Scan.drops(this.options, head.slice(0, 4))) {
          this.plan.removed += whole;
          if (
            h.equal(head.slice(0, 4), fileBytes.EXIF) &&
            this.options.keep_orientation &&
            size <= READ_MOST &&
            this.plan.rotation == null
          ) {
            const data = h.requireValue(read(this.at + 8, size));
            const tiff = h.strip_prefix(data, EXIF_PREFIX) ?? data;
            const turn = h.filter(
              h.and_then(h.ok(exifLib.inspect(tiff)), (r) => r.orientation),
              (t) => h.contains(h.range(2, 8 + 1), t),
            );
            if (turn != null) {
              this.plan.rotation = turn;
              this.plan.rotation_chunk = 8 + padded(h.integer(exifLib.rotationOnly(turn).length));
              this.plan.removed -= this.plan.rotation_chunk;
            }
          }
        }
        this.at += whole;
      }
      return;
    } catch (error) {
      return h.propagate(error);
    }
  }
}

export class Webp {
  options = new filterLib.Options();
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
  found = new filterLib.Found();
  left = 0;
  trailing = 0;
  rotation_done = false;

  static create(options: any, plan: any) {
    return Object.assign(new Webp(), {
      options,
      plan,
      state: "Header",
      head: [],
      fourcc: Array.from(
        {
          length: 4,
        },
        () => 0,
      ),
      size: 0,
      pad: 0,
      chunk: [],
      found: new filterLib.Found(),
      left: 0,
      trailing: 0,
      rotation_done: false,
    });
  }

  all() {
    return this.options.mode === "All";
  }

  static emit(out: number[], fourcc: number[], data: number[]) {
    h.extend_from_slice(out, fourcc);
    h.extend_from_slice(out, h.to_le_bytes(h.integer(data.length)));
    h.extend_from_slice(out, data);
    if (data.length % 2 === 1) {
      out.push(0);
    }
  }

  /** A chunk read whole: the VP8X header (its flags follow what went), or an EXIF or XMP chunk to look inside. */
  buffered(out: number[]) {
    const size = Math.trunc(this.size);
    const data = h.clone(this.chunk.slice(0, size));
    const fourcc = this.fourcc;
    if (h.equal(fourcc, fileBytes.VP8X)) {
      if (this.all() && !h.is_empty(data)) {
        if (!this.options.keep_icc) {
          data[0] &= ~0x20;
        }
        data[0] &= ~0x04;
        if (this.plan.rotation == null) {
          data[0] &= ~0x08;
        }
      }
      Webp.emit(out, fourcc, data);
    } else if (h.equal(fourcc, fileBytes.EXIF)) {
      const prefix = h.starts_with(data, EXIF_PREFIX) ? EXIF_PREFIX.length : 0;
      if (this.all()) {
        const report = h.otherwise(exifLib.inspect(data.slice(prefix)), (item: unknown) =>
          exifLib.unreadable(),
        );
        this.found.location ||= report.gps;
        this.found.camera ||= report.camera;
        this.found.thumbnail ||= report.thumbnail;
        const turn = h.filter(this.plan.rotation, (item) => !this.rotation_done);
        if (turn != null) {
          this.rotation_done = true;
          Webp.emit(out, fourcc, exifLib.rotationOnly(turn));
        }
      } else {
        const tiff = data.slice(prefix);
        const had = exifLib.removeGps(tiff);
        if (!h.failed(had)) {
          if (had) for (let i = 0; i < tiff.length; ++i) data[prefix + i] = tiff[i];
          this.found.location ||= had;
          Webp.emit(out, fourcc, data);
        } else if (h.failed(had)) {
          this.found.location = true;
          this.found.camera = true;
        }
      }
    } else if (this.all()) {
      this.found.xmp = true;
    } else {
      if (xmpLib.blank(data, xmpLib.isLocation)) {
        this.found.location = true;
      }
      Webp.emit(out, fourcc, data);
    }
  }

  feed(input: number[], out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Header") {
        const take = Math.min(12 - this.head.length, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (this.head.length === 12) {
          if (
            !h.equal(this.head.slice(0, 4), fileBytes.RIFF) ||
            !h.equal(this.head.slice(8, 12), fileBytes.WEBP)
          )
            return h.error("not a WebP");
          const old = h.integer(h.from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]]));
          const new_ = h.saturating_sub(old, this.plan.removed);
          h.extend_from_slice(out, fileBytes.RIFF);
          h.extend_from_slice(out, h.to_le_bytes(Math.trunc(new_)));
          h.extend_from_slice(out, fileBytes.WEBP);
          this.left = h.saturating_sub(old, 4);
          this.head = h.clear(this.head);
          this.state = this.left >= 8 ? "Chunk" : "After";
        }
      } else if (state === "Chunk") {
        const take = Math.min(8 - this.head.length, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (this.head.length === 8) {
          this.fourcc = [this.head[0], this.head[1], this.head[2], this.head[3]];
          this.size = h.from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]]);
          this.pad = Math.trunc(this.size) & 1;
          const whole = Math.trunc(this.size) + this.pad;
          if (8 + whole > this.left) return h.error("a WebP chunk runs past the end of the file");
          this.left -= 8 + whole;
          const header = h.take(this.head, (next) => (this.head = next));
          const all = this.all();
          const readable = this.size <= READ_MOST;
          const fourcc = this.fourcc;
          if (h.equal(fourcc, fileBytes.VP8X)) {
            this.chunk = h.clear(this.chunk);
            this.state = "Buffer";
          } else if ((h.equal(fourcc, fileBytes.EXIF) || h.equal(fourcc, fileBytes.XMP)) && readable) {
            this.chunk = h.clear(this.chunk);
            this.state = "Buffer";
          } else if ((h.equal(fourcc, fileBytes.EXIF) || h.equal(fourcc, fileBytes.XMP)) && all) {
            if (h.equal(this.fourcc, fileBytes.EXIF)) {
              this.found.camera = true;
            } else {
              this.found.xmp = true;
            }
            this.state = {
              variant: "Skip",
              data: whole,
            };
          } else if (h.equal(fourcc, fileBytes.EXIF) || h.equal(fourcc, fileBytes.XMP)) {
            this.found.location = true;
            return h.error("a WebP's metadata is too large to read");
          } else if (h.equal(fourcc, fileBytes.ICCP) && !this.options.keep_icc && all) {
            this.found.other = true;
            this.state = {
              variant: "Skip",
              data: whole,
            };
          } else if (
            h.equal(fourcc, fileBytes.VP8) ||
            h.equal(fourcc, fileBytes.VP8L) ||
            h.equal(fourcc, fileBytes.ALPH) ||
            h.equal(fourcc, fileBytes.ANIM) ||
            h.equal(fourcc, fileBytes.ANMF) ||
            h.equal(fourcc, fileBytes.ICCP)
          ) {
            h.extend_from_slice(out, header);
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
            h.extend_from_slice(out, header);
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
        const take = Math.trunc(Math.min(left, Math.trunc(input.length - at)));
        h.extend_from_slice(out, input.slice(at, at + take));
        at += take;
        const nextLeft = left - Math.trunc(take);
        this.state = (() => {
          if (nextLeft > 0)
            return {
              variant: "Pass",
              data: nextLeft,
            };
          if (this.left >= 8) return "Chunk";
          return "After";
        })();
      } else if (typeof state !== "string" && state?.variant === "Skip") {
        const left = state.data;
        const take = Math.trunc(Math.min(left, Math.trunc(input.length - at)));
        at += take;
        const nextLeft = left - Math.trunc(take);
        this.state = (() => {
          if (nextLeft > 0)
            return {
              variant: "Skip",
              data: nextLeft,
            };
          if (this.left >= 8) return "Chunk";
          return "After";
        })();
      } else if (state === "Buffer") {
        const whole = Math.trunc(this.size) + Math.trunc(this.pad);
        const take = Math.min(whole - this.chunk.length, input.length - at);
        h.extend_from_slice(this.chunk, input.slice(at, at + take));
        at += take;
        if (h.equal(this.chunk.length, whole)) {
          this.buffered(out);
          this.chunk = h.clear(this.chunk);
          this.state = this.left >= 8 ? "Chunk" : "After";
        }
      } else if (state === "After") {
        const rest = input.slice(at);
        this.trailing += rest.length;
        if (!(this.all() && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }
        at = input.length;
      }
    }
  }

  finish(Out: number[]) {
    if (this.state !== "After") return h.error("the WebP stops before its chunks do");
    if (this.all() && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }
  }

  withFound() {
    return this.found;
  }
}
