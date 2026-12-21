import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";

export const READ_MOST = 1 << 20;

/** The bytes of a run of sub-blocks, without their sizes. */
export function payload(nextBlocks: number[]) {
  const out: number[] = [];
  let at = 0;
  while (at < nextBlocks.length) {
    const size = Math.trunc(nextBlocks[at]);
    if (size === 0) break;
    const end = Math.min(at + 1 + size, nextBlocks.length);
    h.extend_from_slice(out, nextBlocks.slice(at + 1, end));
    at = end;
  }
  return out;
}

export function blocks(data: number[]) {
  let out = [];
  for (const part of h.items(h.chunks(data, 255))) {
    out.push(h.integer(h.len(part)));
    h.extend_from_slice(out, part);
  }
  out.push(0);
  return out;
}

export class Gif {
  options = new filterLib.Options();
  state:
    | "Header"
    | "Screen"
    | "Block"
    | "Label"
    | "ImageDescriptor"
    | "Lzw"
    | "App"
    | "After"
    | {
        variant: "GlobalTable" | "LocalTable";
        data: number;
      }
    | {
        variant: "Sub";
        drop: boolean;
        left: number;
      } = "Header";
  head: number[] = [];
  chunk: number[] = [];
  found = new filterLib.Found();
  trailing = 0;
  overflow = false;

  static create(options: any) {
    return Object.assign(new Gif(), {
      options,
      state: "Header",
      head: [],
      chunk: [],
      found: new filterLib.Found(),
      trailing: 0,
      overflow: false,
    });
  }

  all() {
    return this.options.mode === "All";
  }

  /** An application extension, whole (its introducer, label and every sub-block up to the terminator). */
  app(out: number[]) {
    const ext = h.take(this.chunk, (next) => (this.chunk = next));
    const id = h.get(ext, h.range(3, 14)) ?? "";
    const plays = h.equal(id, fileBytes.NETSCAPE) || h.equal(id, fileBytes.ANIMEXTS);
    const isXmp = h.equal(id, fileBytes.XMP_DATA);
    if (plays) {
      h.extend_from_slice(out, ext);
    } else if (this.all()) {
      if (isXmp) {
        this.found.xmp = true;
      } else {
        this.found.other = true;
      }
    } else if (isXmp && this.overflow) {
      this.found.location = true;
    } else if (isXmp && xmpLib.hasLocation(payload(ext.slice(14)))) {
      this.found.location = true;
    } else {
      h.extend_from_slice(out, ext);
    }
    this.overflow = false;
  }

  feed(input: number[], out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Header" || state === "Screen") {
        const want = this.state === "Header" ? 6 : 7;
        const take = Math.min(want - this.head.length, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(this.head.length, want)) {
          if (this.state === "Header") {
            if (!h.equal(this.head.slice(0, 3), fileBytes.GIF)) return h.error("not a GIF");
            this.state = "Screen";
          } else {
            const packed = this.head[4];
            this.state =
              (packed & 0x80) !== 0
                ? {
                    variant: "GlobalTable",
                    data: 3 << ((packed & 7) + 1),
                  }
                : "Block";
          }
          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
        }
      } else if (
        (typeof state !== "string" && state?.variant === "GlobalTable") ||
        (typeof state !== "string" && state?.variant === "LocalTable")
      ) {
        const left = state.data;
        const take = Math.min(left, input.length - at);
        h.extend_from_slice(out, input.slice(at, at + take));
        at += take;
        const remaining = left - take;
        this.state =
          remaining > 0
            ? {
                variant: state.variant,
                data: remaining,
              }
            : state.variant === "LocalTable"
              ? "Lzw"
              : "Block";
      } else if (state === "Block") {
        const byte = input[at];
        at += 1;
        if (byte === 0x21) {
          this.state = "Label";
        } else if (byte === 0x2c) {
          out.push(byte);
          this.head = h.clear(this.head);
          this.state = "ImageDescriptor";
        } else if (byte === 0x3b) {
          out.push(byte);
          this.state = "After";
        } else {
          return h.error("a GIF block has an unknown kind");
        }
      } else if (state === "Label") {
        const label = input[at];
        at += 1;
        if (label === 0xfe && this.all()) {
          this.found.text = true;
          this.state = {
            variant: "Sub",
            drop: true,
            left: 0,
          };
        } else if (label === 0xff) {
          this.chunk = h.clear(this.chunk);
          h.extend_from_slice(this.chunk, [0x21, label]);
          this.head = h.clear(this.head);
          this.state = "App";
        } else {
          h.extend_from_slice(out, [0x21, label]);
          this.state = {
            variant: "Sub",
            drop: false,
            left: 0,
          };
        }
      } else if (state === "ImageDescriptor") {
        const take = Math.min(9 - this.head.length, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        h.extend_from_slice(out, input.slice(at, at + take));
        at += take;
        if (this.head.length === 9) {
          const packed = this.head[8];
          this.head = h.clear(this.head);
          this.state =
            (packed & 0x80) !== 0
              ? {
                  variant: "LocalTable",
                  data: 3 << ((packed & 7) + 1),
                }
              : "Lzw";
        }
      } else if (state === "Lzw") {
        out.push(input[at]);
        at += 1;
        this.state = {
          variant: "Sub",
          drop: false,
          left: 0,
        };
      } else if (typeof state !== "string" && state?.variant === "Sub") {
        const drop = state.drop;
        const left = state.left;
        if (left === 0) {
          const size = Math.trunc(input[at]);
          at += 1;
          if (!drop) {
            out.push(Math.trunc(size));
          }
          this.state =
            size === 0
              ? "Block"
              : {
                  variant: "Sub",
                  drop,
                  left: size,
                };
        } else {
          const take = Math.min(left, input.length - at);
          if (!drop) {
            h.extend_from_slice(out, input.slice(at, at + take));
          }
          at += take;
          this.state = {
            variant: "Sub",
            ...{
              drop,
              left: left - take,
            },
          };
        }
      } else if (state === "App") {
        const byte = input[at];
        at += 1;
        if (this.chunk.length < READ_MOST) {
          this.chunk.push(byte);
        } else {
          this.overflow = true;
        }
        if (Gif.ends(this.head, byte)) {
          this.head = h.clear(this.head);
          if (!this.overflow) {
            this.app(out);
          } else if (this.all()) {
            this.found.other = true;
          } else {
            return h.error("an extension of the GIF is too large to read");
          }
          this.chunk = h.clear(this.chunk);
          this.overflow = false;
          this.state = "Block";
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
    if (this.state !== "After") return h.error("the GIF stops before its end");
    if (this.all() && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }
  }

  withFound() {
    return this.found;
  }

  /** Walks an extension's sub-blocks as their bytes come, `walk` holding [bytes left in the block, whether a size byte is due]; whether this byte was the terminator. */
  static ends(walk: number[], byte: number) {
    if (walk.length === 0) {
      h.extend_from_slice(walk, [0, 1]);
    }
    if (walk[1] === 1) {
      if (byte === 0) return true;
      walk[0] = byte;
      walk[1] = 0;
    } else {
      walk[0] -= 1;
      if (walk[0] === 0) {
        walk[1] = 1;
      }
    }
    return false;
  }
}
