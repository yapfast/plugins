import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";
export const READ_MOST = 1 << 20;
export function payload(blocks1) {
  let out = [];
  let at = 0;
  while (at < h.len(blocks1)) {
    let size = h.integer(blocks1[at]);
    if (h.equal(size, 0)) {
      break;
    }

    let end = Math.min(at + 1 + size, h.len(blocks1));
    h.extend_from_slice(out, blocks1.slice(at + 1, end));
    at = end;
  }

  return out;
}
export function blocks(data) {
  let out = [];
  for (const item2 of h.items(h.chunks(data, 255))) {
    let part = item2;
    out = h.append(out, h.integer(h.len(part)));
    h.extend_from_slice(out, part);
  }
  out = h.append(out, 0);
  return out;
}
export class Gif {
  options = new filterLib.Options();
  state = "Header";
  head = [];
  chunk = [];
  found = new filterLib.Found();
  trailing = 0;
  overflow = false;
  static new_(options) {
    return Object.assign(new Gif(), {
      options: options,
      state: "Header",
      head: [],
      chunk: [],
      found: new filterLib.Found(),
      trailing: 0,
      overflow: false,
    });
  }
  $all() {
    return h.equal(this.options.mode, "All");
  }
  $app(out) {
    let ext = h.take(this.chunk, (next) => (this.chunk = next));
    let id = h.get(ext, h.range(3, 14)) ?? "";
    let plays = h.equal(id, fileBytes.NETSCAPE) || h.equal(id, fileBytes.ANIMEXTS);
    let is_xmp = h.equal(id, fileBytes.XMP_DATA);
    if (plays) {
      h.extend_from_slice(out, ext);
    } else {
      if (this.$all()) {
        if (is_xmp) {
          this.found.xmp = true;
        } else {
          this.found.other = true;
        }
      } else {
        if (is_xmp && this.overflow) {
          this.found.location = true;
        } else {
          if (is_xmp && xmpLib.has_location(payload(ext.slice(14, undefined)))) {
            this.found.location = true;
          } else {
            h.extend_from_slice(out, ext);
          }
        }
      }
    }

    this.overflow = false;
  }
  $feed(input, out) {
    let at = 0;
    while (at < h.len(input)) {
      const value3 = this.state;
      if (value3 === "Header" || value3 === "Screen") {
        let want4;
        if (h.equal(this.state, "Header")) {
          want4 = 6;
        } else {
          want4 = 7;
        }

        let take = Math.min(want4 - h.len(this.head), h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), want4)) {
          if (h.equal(this.state, "Header")) {
            if (!h.equal(this.head.slice(0, 3), fileBytes.GIF)) {
              return h.error("not a GIF");
            }

            this.state = "Screen";
          } else {
            let packed = this.head[4];
            this.state = (() => {
              if (!h.equal(packed & 0x80, 0)) {
                return { variant: "GlobalTable", data: 3 << ((packed & 7) + 1) };
              } else {
                return "Block";
              }
            })();
          }

          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
        }
      } else if (value3?.variant === "GlobalTable" || value3?.variant === "LocalTable") {
        let left = value3.data;
        {
          let take = Math.min(left, h.len(input) - at);
          h.extend_from_slice(out, input.slice(at, at + take));
          at += take;
          let local = (() => {
            const value5 = this.state;
            if (value5?.variant === "LocalTable") {
              return true;
            } else {
              return false;
            }
          })();
          this.state = (() => {
            const value6 = [left - take, local];
            if (value6[0] === 0 && value6[1] === true) {
              return "Lzw";
            } else if (value6[0] === 0 && value6[1] === false) {
              return "Block";
            } else if (value6[1] === true) {
              let rest = value6[0];
              return { variant: "LocalTable", data: rest };
            } else if (value6[1] === false) {
              let rest = value6[0];
              return { variant: "GlobalTable", data: rest };
            }
          })();
        }
      } else if (value3 === "Block") {
        let byte = input[at];
        at += 1;
        {
          const value7 = byte;
          if (value7 === 0x21) {
            this.state = "Label";
          } else if (value7 === 0x2c) {
            out = h.append(out, byte);
            this.head = h.clear(this.head);
            this.state = "ImageDescriptor";
          } else if (value7 === 0x3b) {
            out = h.append(out, byte);
            this.state = "After";
          } else {
            return h.error("a GIF block has an unknown kind");
          }
        }
      } else if (value3 === "Label") {
        let label = input[at];
        at += 1;
        {
          const value8 = label;
          if (value8 === 0xfe && (() => this.$all())()) {
            this.found.text = true;
            this.state = { variant: "Sub", ...{ drop: true, left: 0 } };
          } else if (value8 === 0xff) {
            this.chunk = h.clear(this.chunk);
            h.extend_from_slice(this.chunk, [0x21, label]);
            this.head = h.clear(this.head);
            this.state = "App";
          } else {
            h.extend_from_slice(out, [0x21, label]);
            this.state = { variant: "Sub", ...{ drop: false, left: 0 } };
          }
        }
      } else if (value3 === "ImageDescriptor") {
        let take = Math.min(9 - h.len(this.head), h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        h.extend_from_slice(out, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), 9)) {
          let packed = this.head[8];
          this.head = h.clear(this.head);
          this.state = (() => {
            if (!h.equal(packed & 0x80, 0)) {
              return { variant: "LocalTable", data: 3 << ((packed & 7) + 1) };
            } else {
              return "Lzw";
            }
          })();
        }
      } else if (value3 === "Lzw") {
        out = h.append(out, input[at]);
        at += 1;
        this.state = { variant: "Sub", ...{ drop: false, left: 0 } };
      } else if (value3?.variant === "Sub") {
        let drop = value3.drop;
        let left = value3.left;

        if (h.equal(left, 0)) {
          let size = h.integer(input[at]);
          at += 1;
          if (!drop) {
            out = h.append(out, h.integer(size));
          }

          this.state = (() => {
            if (h.equal(size, 0)) {
              return "Block";
            } else {
              return { variant: "Sub", ...{ drop: drop, left: size } };
            }
          })();
        } else {
          let take = Math.min(left, h.len(input) - at);
          if (!drop) {
            h.extend_from_slice(out, input.slice(at, at + take));
          }

          at += take;
          this.state = { variant: "Sub", ...{ drop: drop, left: left - take } };
        }
      } else if (value3 === "App") {
        let byte = input[at];
        at += 1;
        if (h.len(this.chunk) < READ_MOST) {
          this.chunk = h.append(this.chunk, byte);
        } else {
          this.overflow = true;
        }

        if (Gif.ends(this.head, byte)) {
          this.head = h.clear(this.head);
          if (!this.overflow) {
            this.$app(out);
          } else {
            if (this.$all()) {
              this.found.other = true;
            } else {
              return h.error("an extension of the GIF is too large to read");
            }
          }

          this.chunk = h.clear(this.chunk);
          this.overflow = false;
          this.state = "Block";
        }
      } else if (value3 === "After") {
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
      return h.error("the GIF stops before its end");
    }

    if (this.$all() && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }

    return undefined;
  }
  $found() {
    return this.found;
  }
  static ends(walk, byte) {
    if (h.is_empty(walk)) {
      h.extend_from_slice(walk, [0, 1]);
    }

    if (h.equal(walk[1], 1)) {
      if (h.equal(byte, 0)) {
        return true;
      }

      walk[0] = byte;
      walk[1] = 0;
    } else {
      walk[0] -= 1;
      if (h.equal(walk[0], 0)) {
        walk[1] = 1;
      }
    }

    return false;
  }
}
