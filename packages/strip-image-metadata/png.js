import * as h from "../../kit/helpers";
import * as exifLib from "./exif";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";
export const SIGNATURE = [
  0x89,
  "P".charCodeAt(0),
  "N".charCodeAt(0),
  "G".charCodeAt(0),
  0x0d,
  0x0a,
  0x1a,
  0x0a,
];
export const READ_MOST = 1 << 20;
export const XMP_KEYWORD = h.bytesArray("XML:com.adobe.xmp");
export const PICTURE = [
  h.bytesArray("tRNS"),
  h.bytesArray("cHRM"),
  h.bytesArray("gAMA"),
  h.bytesArray("sRGB"),
  h.bytesArray("cICP"),
  h.bytesArray("mDCV"),
  h.bytesArray("cLLI"),
  h.bytesArray("sBIT"),
  h.bytesArray("bKGD"),
  h.bytesArray("hIST"),
  h.bytesArray("pHYs"),
  h.bytesArray("sPLT"),
  h.bytesArray("acTL"),
  h.bytesArray("fcTL"),
];
export function crc_table() {
  let table = Array.from({ length: 256 }, () => 0);
  let n = 0;
  while (n < 256) {
    let c = h.integer(n);
    let k = 0;
    while (k < 8) {
      c = (() => {
        if (!h.equal(c & 1, 0)) {
          return 0xedb8_8320 ^ (c >>> 1);
        } else {
          return c >>> 1;
        }
      })();
      k += 1;
    }

    table[n] = c;
    n += 1;
  }

  return table;
}
export const CRC = crc_table();
export function crc32(parts) {
  let c = 0xffff_ffff;
  for (const item1 of h.items(parts)) {
    let part = item1;
    for (const item2 of h.items(part)) {
      let byte = item2;
      c = CRC[h.integer((c ^ h.integer(byte)) & 0xff)] ^ (c >>> 8);
    }
  }
  return c ^ 0xffff_ffff;
}
export function text_start(data, key_end) {
  try {
    let at = key_end + 3;
    for (const item3 of h.items(h.range(0, 2))) {
      at +=
        h.requireValue(
          h.iter(h.requireValue(h.get(data, h.range(at, undefined)))).position((byte) => h.equal(byte, 0)),
        ) + 1;
    }
    return at <= h.len(data) ? at : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function chunk(kind, data) {
  let out = h.clone(h.to_be_bytes(h.integer(h.len(data))));
  h.extend_from_slice(out, kind);
  h.extend_from_slice(out, data);
  h.extend_from_slice(out, h.to_be_bytes(crc32([kind, data])));
  return out;
}
export class Png {
  options = new filterLib.Options();
  state = "Signature";
  head = [];
  kind = [];
  length = 0;
  chunk = [];
  found = new filterLib.Found();
  iend = false;
  trailing = 0;
  static new_(options) {
    return Object.assign(new Png(), {
      options: options,
      state: "Signature",
      head: [],
      kind: Array.from({ length: 4 }, () => 0),
      length: 0,
      chunk: [],
      found: new filterLib.Found(),
      iend: false,
      trailing: 0,
    });
  }
  $plan() {
    let kind = this.kind;
    let critical = h.equal(kind[0] & 0x20, 0);
    let all = h.equal(this.options.mode, "All");
    if (
      critical ||
      h.equal(kind, h.bytesArray("fdAT")) ||
      h.iter(PICTURE).any((known) => h.equal(known, kind))
    ) {
      return "Pass";
    }

    if (h.equal(kind, h.bytesArray("iCCP"))) {
      return (() => {
        if (this.options.keep_icc || !all) {
          return "Pass";
        } else {
          return { variant: "Skip", data: (f) => (f.other = true) };
        }
      })();
    }

    let readable = this.length <= READ_MOST;
    {
      const value4 = kind;
      if (
        (h.equal(value4, h.bytesArray("eXIf")) ||
          h.equal(value4, h.bytesArray("iTXt")) ||
          h.equal(value4, h.bytesArray("tEXt")) ||
          h.equal(value4, h.bytesArray("zTXt"))) &&
        (() => readable)()
      ) {
        return "Buffer";
      } else if (h.equal(value4, h.bytesArray("eXIf")) && (() => all)()) {
        return { variant: "Skip", data: (f) => (f.camera = true) };
      } else if (h.equal(value4, h.bytesArray("eXIf"))) {
        return { variant: "Skip", data: (f) => (f.location = true) };
      } else if (
        (h.equal(value4, h.bytesArray("iTXt")) ||
          h.equal(value4, h.bytesArray("tEXt")) ||
          h.equal(value4, h.bytesArray("zTXt"))) &&
        (() => all)()
      ) {
        return { variant: "Skip", data: (f) => (f.text = true) };
      } else if (
        h.equal(value4, h.bytesArray("iTXt")) ||
        h.equal(value4, h.bytesArray("tEXt")) ||
        h.equal(value4, h.bytesArray("zTXt"))
      ) {
        return { variant: "Skip", data: (f) => (f.location = true) };
      } else if (h.equal(value4, h.bytesArray("tIME")) && (() => all)()) {
        return { variant: "Skip", data: (f) => (f.camera = true) };
      } else if (true && (() => all)()) {
        return { variant: "Skip", data: (f) => (f.other = true) };
      } else {
        return "Pass";
      }
    }
  }
  $buffered(out) {
    let all = h.equal(this.options.mode, "All");
    let size = h.len(this.chunk) - 4;
    let kind = this.kind;
    let data = h.clone(this.chunk.slice(0, size));
    let emit = (out5, kind6, data7) => {
      h.extend_from_slice(out5, h.to_be_bytes(h.integer(h.len(data7))));
      h.extend_from_slice(out5, kind6);
      h.extend_from_slice(out5, data7);
      h.extend_from_slice(out5, h.to_be_bytes(crc32([kind6, data7])));
    };
    {
      const value8 = kind;
      if (h.equal(value8, h.bytesArray("eXIf"))) {
        if (all) {
          let report = h.otherwise(exifLib.inspect(data), (arg9) => exifLib.unreadable());
          this.found.location ||= report.gps;
          this.found.camera ||= report.camera;
          this.found.thumbnail ||= report.thumbnail;
          {
            let value10;
            let turn;
            if (
              ((value10 = h.filter(
                report.orientation,
                (turn) => this.options.keep_orientation && h.contains(h.range(2, 8 + 1), turn),
              )),
              value10 != null) &&
              ((turn = value10), true)
            ) {
              emit(out, kind, exifLib.rotation_only(turn));
            }
          }
        } else {
          const value11 = exifLib.remove_gps(data);
          if (!h.failed(value11)) {
            let had = value11;

            this.found.location ||= had;
            emit(out, kind, data);
          } else if (h.failed(value11)) {
            this.found.location = true;
            this.found.camera = true;
          }
        }
      } else if (h.equal(value8, h.bytesArray("iTXt"))) {
        let key_end = h.iter(data).position((byte) => h.equal(byte, 0)) ?? h.len(data);
        let is_xmp = h.equal(data.slice(0, key_end), XMP_KEYWORD);
        if (all) {
          if (is_xmp) {
            this.found.xmp = true;
          } else {
            this.found.text = true;
          }
        } else {
          if (is_xmp) {
            let compressed = h.is_some_and(h.get(data, key_end + 1), (flag) => !h.equal(flag, 0));
            let text_at = text_start(data, key_end);
            {
              const value12 = [compressed, text_at];
              if (value12[0] === false && value12[1] != null) {
                let at = value12[1];

                if (xmpLib.blankPart(data, at, undefined, (part) => xmpLib.blank(part, xmpLib.is_location))) {
                  this.found.location = true;
                }

                emit(out, kind, data);
              } else {
                this.found.location = true;
              }
            }
          } else {
            h.extend_from_slice(out, h.to_be_bytes(h.integer(size)));
            h.extend_from_slice(out, kind);
            h.extend_from_slice(out, this.chunk);
          }
        }
      } else {
        let key_end = h.iter(data).position((byte) => h.equal(byte, 0)) ?? h.len(data);
        if (all) {
          this.found.text = true;
        } else {
          if (h.starts_with(data.slice(0, key_end), h.bytesArray("Raw profile type"))) {
            this.found.location = true;
          } else {
            h.extend_from_slice(out, h.to_be_bytes(h.integer(size)));
            h.extend_from_slice(out, kind);
            h.extend_from_slice(out, this.chunk);
          }
        }
      }
    }
  }
  $feed(input, out) {
    let at = 0;
    while (at < h.len(input)) {
      const value13 = this.state;
      if (value13 === "Signature") {
        let want = 8 - h.len(this.head);
        let take = Math.min(want, h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), 8)) {
          if (!h.equal(this.head, SIGNATURE)) {
            return h.error("not a PNG");
          }

          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
          this.state = "Header";
        }
      } else if (value13 === "Header") {
        let want = 8 - h.len(this.head);
        let take = Math.min(want, h.len(input) - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.head), 8)) {
          this.length = filterLib.be32(this.head.slice(0, 4));
          if (this.length > 0x7fff_ffff) {
            return h.error("a PNG chunk is longer than a PNG may be");
          }

          this.kind = [this.head[4], this.head[5], this.head[6], this.head[7]];
          let header = h.take(this.head, (next) => (this.head = next));
          let left = h.integer(this.length) + 4;
          {
            const value14 = this.$plan();
            if (value14 === "Pass") {
              h.extend_from_slice(out, header);
              this.iend = h.equal(this.kind, h.bytesArray("IEND"));
              this.state = { variant: "Pass", data: left };
            } else if (value14?.variant === "Skip") {
              let mark = value14.data;

              mark(this.found);
              this.state = { variant: "Skip", data: left };
            } else if (value14 === "Buffer") {
              this.chunk = h.clear(this.chunk);
              this.state = "Buffer";
            }
          }
        }
      } else if (value13?.variant === "Pass") {
        let left = value13.data;
        {
          let take = h.integer(Math.min(left, h.integer(h.len(input) - at)));
          h.extend_from_slice(out, input.slice(at, at + take));
          at += take;
          let left15 = left - h.integer(take);
          this.state = (() => {
            if (left15 > 0) {
              return { variant: "Pass", data: left15 };
            } else {
              if (this.iend) {
                return "After";
              } else {
                return "Header";
              }
            }
          })();
        }
      } else if (value13?.variant === "Skip") {
        let left = value13.data;
        {
          let take = h.integer(Math.min(left, h.integer(h.len(input) - at)));
          at += take;
          let left16 = left - h.integer(take);
          this.state = (() => {
            if (left16 > 0) {
              return { variant: "Skip", data: left16 };
            } else {
              return "Header";
            }
          })();
        }
      } else if (value13 === "Buffer") {
        let want = h.integer(this.length) + 4 - h.len(this.chunk);
        let take = Math.min(want, h.len(input) - at);
        h.extend_from_slice(this.chunk, input.slice(at, at + take));
        at += take;
        if (h.equal(h.len(this.chunk), h.integer(this.length) + 4)) {
          this.$buffered(out);
          this.chunk = h.clear(this.chunk);
          this.state = "Header";
        }
      } else if (value13 === "After") {
        let rest = input.slice(at, undefined);
        this.trailing += h.len(rest);
        if (!(h.equal(this.options.mode, "All") && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }

        at = h.len(input);
      }
    }

    return undefined;
  }
  $finish(_out) {
    if (!h.equal(this.state, "After")) {
      return h.error("the PNG stops before its IEND");
    }

    if (h.equal(this.options.mode, "All") && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }

    return undefined;
  }
  $found() {
    return this.found;
  }
}
