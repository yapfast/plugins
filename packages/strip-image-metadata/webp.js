import * as h from "../../kit/helpers";
import * as exifLib from "./exif";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";
export const EXIF_PREFIX = h.bytesArray("Exif\0\0");
export const READ_MOST = 1 << 20;
export function padded(size) {
  return h.integer(size) + (h.integer(size) & 1);
}
export function chunk(fourcc, data) {
  let out = h.clone(fourcc);
  h.extend_from_slice(out, h.to_le_bytes(h.integer(h.len(data))));
  h.extend_from_slice(out, data);
  if (h.equal(h.len(data) % 2, 1)) {
    out = h.append(out, 0);
  }

  return out;
}
export function riff(chunks) {
  let body = h.concat(chunks);
  let out = h.clone(h.bytesArray("RIFF"));
  h.extend_from_slice(out, h.to_le_bytes(h.integer(h.len(body)) + 4));
  h.extend_from_slice(out, h.bytesArray("WEBP"));
  out = h.extended(out, body);
  return out;
}
export class Plan {
  removed = 0;
  rotation = undefined;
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
  static new_(options, total) {
    return Object.assign(new Scan(), {
      options: options,
      total: total,
      at: 12,
      riff_end: 0,
      plan: new Plan(),
      started: false,
      done: false,
      seen: 0,
    });
  }
  static drops(options, fourcc) {
    if (!h.equal(options.mode, "All")) {
      return false;
    }

    {
      const value1 = fourcc;
      if (
        h.equal(value1, h.bytesArray("VP8 ")) ||
        h.equal(value1, h.bytesArray("VP8L")) ||
        h.equal(value1, h.bytesArray("VP8X")) ||
        h.equal(value1, h.bytesArray("ALPH")) ||
        h.equal(value1, h.bytesArray("ANIM")) ||
        h.equal(value1, h.bytesArray("ANMF"))
      ) {
        return false;
      } else if (h.equal(value1, h.bytesArray("ICCP"))) {
        return !options.keep_icc;
      } else {
        return true;
      }
    }
  }
  $step(read, budget) {
    try {
      if (!this.started) {
        let head = h.requireValue(read(0, 12));
        if (
          h.len(head) < 12 ||
          !h.equal(head.slice(0, 4), h.bytesArray("RIFF")) ||
          !h.equal(head.slice(8, 12), h.bytesArray("WEBP"))
        ) {
          return h.error("not a WebP");
        }

        this.riff_end = Math.min(
          h.integer(h.from_le_bytes([head[4], head[5], head[6], head[7]])) + 8,
          this.total,
        );
        this.started = true;
      }

      for (const item2 of h.items(h.range(0, budget))) {
        if (this.at + 8 > this.riff_end) {
          this.done = true;
          return undefined;
        }

        this.seen += 1;
        if (this.seen > 100_000) {
          return h.error("the WebP has too many chunks");
        }

        let head = h.requireValue(read(this.at, 8));
        if (h.len(head) < 8) {
          return h.error("the WebP's chunk list is cut short");
        }

        let size = h.from_le_bytes([head[4], head[5], head[6], head[7]]);
        let whole = 8 + padded(size);
        if (this.at + whole > this.riff_end + 1) {
          return h.error("a WebP chunk runs past the end of the file");
        }

        if (Scan.drops(this.options, head.slice(0, 4))) {
          this.plan.removed += whole;
          if (
            h.equal(head.slice(0, 4), h.bytesArray("EXIF")) &&
            this.options.keep_orientation &&
            size <= READ_MOST &&
            this.plan.rotation == null
          ) {
            let data = h.requireValue(read(this.at + 8, size));
            let tiff = h.strip_prefix(data, EXIF_PREFIX) ?? data;
            {
              let value3;
              let turn;
              if (
                ((value3 = h.filter(
                  h.and_then(h.ok(exifLib.inspect(tiff)), (r) => r.orientation),
                  (t) => h.contains(h.range(2, 8 + 1), t),
                )),
                value3 != null) &&
                ((turn = value3), true)
              ) {
                this.plan.rotation = turn;
                this.plan.rotation_chunk = 8 + padded(h.integer(h.len(exifLib.rotation_only(turn))));
                this.plan.removed -= this.plan.rotation_chunk;
              }
            }
          }
        }

        this.at += whole;
      }
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Webp {
  options = new filterLib.Options();
  plan = new Plan();
  state = "Header";
  head = [];
  fourcc = [];
  size = 0;
  pad = 0;
  chunk = [];
  found = new filterLib.Found();
  left = 0;
  trailing = 0;
  rotation_done = false;
  static new_(options, plan) {
    return Object.assign(new Webp(), {
      options: options,
      plan: plan,
      state: "Header",
      head: [],
      fourcc: Array.from({ length: 4 }, () => 0),
      size: 0,
      pad: 0,
      chunk: [],
      found: new filterLib.Found(),
      left: 0,
      trailing: 0,
      rotation_done: false,
    });
  }
  $all() {
    return h.equal(this.options.mode, "All");
  }
  static emit(out, fourcc, data) {
    h.extend_from_slice(out, fourcc);
    h.extend_from_slice(out, h.to_le_bytes(h.integer(h.len(data))));
    h.extend_from_slice(out, data);
    if (h.equal(h.len(data) % 2, 1)) {
      out = h.append(out, 0);
    }
  }
  $buffered(out) {
    let size = h.integer(this.size);
    let data = h.clone(this.chunk.slice(0, size));
    let fourcc = this.fourcc;
    {
      const value4 = fourcc;
      if (h.equal(value4, h.bytesArray("VP8X"))) {
        if (this.$all() && !h.is_empty(data)) {
          if (!this.options.keep_icc) {
            data[0] &= ~0x20;
          }

          data[0] &= ~0x04;
          if (this.plan.rotation == null) {
            data[0] &= ~0x08;
          }
        }

        Webp.emit(out, fourcc, data);
      } else if (h.equal(value4, h.bytesArray("EXIF"))) {
        let prefix5;
        if (h.starts_with(data, EXIF_PREFIX)) {
          prefix5 = h.len(EXIF_PREFIX);
        } else {
          prefix5 = 0;
        }

        if (this.$all()) {
          let report = h.otherwise(exifLib.inspect(data.slice(prefix5, undefined)), (arg6) =>
            exifLib.unreadable(),
          );
          this.found.location ||= report.gps;
          this.found.camera ||= report.camera;
          this.found.thumbnail ||= report.thumbnail;
          {
            let value7;
            let turn;
            if (
              ((value7 = h.filter(this.plan.rotation, (arg8) => !this.rotation_done)), value7 != null) &&
              ((turn = value7), true)
            ) {
              this.rotation_done = true;
              Webp.emit(out, fourcc, exifLib.rotation_only(turn));
            }
          }
        } else {
          const tiff = data.slice(prefix5);
          const value9 = exifLib.remove_gps(tiff);
          if (!h.failed(value9)) {
            let had = value9;
            if (had) for (let i = 0; i < tiff.length; ++i) data[prefix5 + i] = tiff[i];

            this.found.location ||= had;
            Webp.emit(out, fourcc, data);
          } else if (h.failed(value9)) {
            this.found.location = true;
            this.found.camera = true;
          }
        }
      } else {
        if (this.$all()) {
          this.found.xmp = true;
        } else {
          if (xmpLib.blank(data, xmpLib.is_location)) {
            this.found.location = true;
          }

          Webp.emit(out, fourcc, data);
        }
      }
    }
  }
  $feed(input, out) {
    let at = 0;
    while (at < h.len(input)) {
      const value10 = this.state;
      if (value10 === "Header") {
        let take = Math.min(12 - h.len(this.head), h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), 12)) {
          if (
            !h.equal(this.head.slice(0, 4), h.bytesArray("RIFF")) ||
            !h.equal(this.head.slice(8, 12), h.bytesArray("WEBP"))
          ) {
            return h.error("not a WebP");
          }

          let old = h.integer(h.from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]]));
          let new_ = h.saturating_sub(old, this.plan.removed);
          h.extend_from_slice(out, h.bytesArray("RIFF"));
          h.extend_from_slice(out, h.to_le_bytes(h.integer(new_)));
          h.extend_from_slice(out, h.bytesArray("WEBP"));
          this.left = h.saturating_sub(old, 4);
          this.head = h.clear(this.head);
          this.state = (() => {
            if (this.left >= 8) {
              return "Chunk";
            } else {
              return "After";
            }
          })();
        }
      } else if (value10 === "Chunk") {
        let take = Math.min(8 - h.len(this.head), h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), 8)) {
          this.fourcc = [this.head[0], this.head[1], this.head[2], this.head[3]];
          this.size = h.from_le_bytes([this.head[4], this.head[5], this.head[6], this.head[7]]);
          this.pad = h.integer(this.size) & 1;
          let whole = h.integer(this.size) + this.pad;
          if (8 + whole > this.left) {
            return h.error("a WebP chunk runs past the end of the file");
          }

          this.left -= 8 + whole;
          let header = h.take(this.head, (next) => (this.head = next));
          let all = this.$all();
          let readable = this.size <= READ_MOST;
          {
            const value11 = this.fourcc;
            if (h.equal(value11, h.bytesArray("VP8X"))) {
              this.chunk = h.clear(this.chunk);
              this.state = "Buffer";
            } else if (
              (h.equal(value11, h.bytesArray("EXIF")) || h.equal(value11, h.bytesArray("XMP "))) &&
              (() => readable)()
            ) {
              this.chunk = h.clear(this.chunk);
              this.state = "Buffer";
            } else if (
              (h.equal(value11, h.bytesArray("EXIF")) || h.equal(value11, h.bytesArray("XMP "))) &&
              (() => all)()
            ) {
              if (h.equal(this.fourcc, h.bytesArray("EXIF"))) {
                this.found.camera = true;
              } else {
                this.found.xmp = true;
              }

              this.state = { variant: "Skip", data: whole };
            } else if (h.equal(value11, h.bytesArray("EXIF")) || h.equal(value11, h.bytesArray("XMP "))) {
              this.found.location = true;
              return h.error("a WebP's metadata is too large to read");
            } else if (h.equal(value11, h.bytesArray("ICCP")) && (() => !this.options.keep_icc && all)()) {
              this.found.other = true;
              this.state = { variant: "Skip", data: whole };
            } else if (
              h.equal(value11, h.bytesArray("VP8 ")) ||
              h.equal(value11, h.bytesArray("VP8L")) ||
              h.equal(value11, h.bytesArray("ALPH")) ||
              h.equal(value11, h.bytesArray("ANIM")) ||
              h.equal(value11, h.bytesArray("ANMF")) ||
              h.equal(value11, h.bytesArray("ICCP"))
            ) {
              h.extend_from_slice(out, header);
              this.state = { variant: "Pass", data: whole };
            } else if (true && (() => all)()) {
              this.found.other = true;
              this.state = { variant: "Skip", data: whole };
            } else {
              h.extend_from_slice(out, header);
              this.state = { variant: "Pass", data: whole };
            }
          }
          if (
            (() => {
              const value12 = this.state;
              if (
                (value12?.variant === "Pass" && value12.data === 0) ||
                (value12?.variant === "Skip" && value12.data === 0)
              ) {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            this.state = (() => {
              if (this.left >= 8) {
                return "Chunk";
              } else {
                return "After";
              }
            })();
          } else {
            if (h.equal(this.state, "Buffer") && h.equal(whole, 0)) {
              this.$buffered(out);
              this.state = (() => {
                if (this.left >= 8) {
                  return "Chunk";
                } else {
                  return "After";
                }
              })();
            }
          }
        }
      } else if (value10?.variant === "Pass") {
        let left = value10.data;
        {
          let take = h.integer(Math.min(left, h.integer(h.len(input) - at)));
          h.extend_from_slice(out, input.slice(at, at + take));
          at += take;
          let left13 = left - h.integer(take);
          this.state = (() => {
            if (left13 > 0) {
              return { variant: "Pass", data: left13 };
            } else {
              if (this.left >= 8) {
                return "Chunk";
              } else {
                return "After";
              }
            }
          })();
        }
      } else if (value10?.variant === "Skip") {
        let left = value10.data;
        {
          let take = h.integer(Math.min(left, h.integer(h.len(input) - at)));
          at += take;
          let left14 = left - h.integer(take);
          this.state = (() => {
            if (left14 > 0) {
              return { variant: "Skip", data: left14 };
            } else {
              if (this.left >= 8) {
                return "Chunk";
              } else {
                return "After";
              }
            }
          })();
        }
      } else if (value10 === "Buffer") {
        let whole = h.integer(this.size) + h.integer(this.pad);
        let take = Math.min(whole - h.len(this.chunk), h.len(input) - at);
        h.extend_from_slice(this.chunk, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.chunk), whole)) {
          this.$buffered(out);
          this.chunk = h.clear(this.chunk);
          this.state = (() => {
            if (this.left >= 8) {
              return "Chunk";
            } else {
              return "After";
            }
          })();
        }
      } else if (value10 === "After") {
        let rest = input.slice(at, undefined);
        this.trailing += h.len(rest);
        if (!(this.$all() && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }

        at = h.len(input);
      }
    }

    return undefined;
  }
  $finish(_out) {
    if (!h.equal(this.state, "After")) {
      return h.error("the WebP stops before its chunks do");
    }

    if (this.$all() && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }

    return undefined;
  }
  $found() {
    return this.found;
  }
}
