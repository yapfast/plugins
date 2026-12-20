import * as h from "../../kit/helpers";
import * as exifLib from "./exif";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";
export const EXIF = h.bytesArray("Exif\0\0");
export const XMP = h.bytesArray("http://ns.adobe.com/xap/1.0/\0");
export const XMP_EXTENSION = h.bytesArray("http://ns.adobe.com/xmp/extension/\0");
export const ICC = h.bytesArray("ICC_PROFILE\0");
export const PHOTOSHOP = h.bytesArray("Photoshop 3.0\0");
export const TRAILING_WORTH = 16;
export function build(segments, scan, trailing) {
  let out = [0xff, 0xd8];
  for (const item1 of h.items(segments)) {
    let code = item1[0];
    let body = item1[1];
    h.extend_from_slice(out, [0xff, code]);
    h.extend_from_slice(out, h.to_be_bytes(h.len(body) + 2, 2));
    h.extend_from_slice(out, body);
  }
  h.extend_from_slice(out, [0xff, 0xda, 0, 4, 1, 2]);
  h.extend_from_slice(out, scan);
  h.extend_from_slice(out, [0xff, 0xd9]);
  h.extend_from_slice(out, trailing);
  return out;
}
export class Jpeg {
  options = new filterLib.Options();
  state = "Start";
  head = [];
  body = [];
  code = 0;
  need = 0;
  found = new filterLib.Found();
  trailing = 0;
  trailing_loud = false;
  static new_(options) {
    return Object.assign(new Jpeg(), {
      options: options,
      state: "Start",
      head: [],
      body: [],
      code: 0,
      need: 0,
      found: new filterLib.Found(),
      trailing: 0,
      trailing_loud: false,
    });
  }
  $all() {
    return h.equal(this.options.mode, "All");
  }
  $put(out, body) {
    out = h.append(out, 0xff);
    out = h.append(out, this.code);
    h.extend_from_slice(out, h.to_be_bytes(h.len(body) + 2, 2));
    h.extend_from_slice(out, body);
  }
  $segment(out) {
    let body = h.take(this.body, (next) => (this.body = next));
    let code = this.code;
    let all = this.$all();
    {
      const value2 = code;
      if (value2 === 0xe0 && (() => h.starts_with(body, h.bytesArray("JFIF\0")))()) {
        this.$put(out, body);
      } else if (value2 === 0xe0 && (() => all)()) {
        if (h.starts_with(body, h.bytesArray("JFXX\0"))) {
          this.found.thumbnail = true;
        } else {
          this.found.other = true;
        }
      } else if (value2 === 0xe1 && (() => h.starts_with(body, EXIF))()) {
        this.$exif(out, body);
      } else if (
        value2 === 0xe1 &&
        (() => h.starts_with(body, XMP) || h.starts_with(body, XMP_EXTENSION))()
      ) {
        if (all) {
          this.found.xmp = true;
        } else {
          let body3 = body;
          let skip4;
          if (h.starts_with(body3, XMP)) {
            skip4 = h.len(XMP);
          } else {
            skip4 = h.len(XMP_EXTENSION);
          }

          if (xmpLib.blankPart(body3, skip4, undefined, (part) => xmpLib.blank(part, xmpLib.is_location))) {
            this.found.location = true;
          }

          this.$put(out, body3);
        }
      } else if (value2 === 0xe2 && (() => h.starts_with(body, ICC))()) {
        if (this.options.keep_icc || !all) {
          this.$put(out, body);
        } else {
          this.found.other = true;
        }
      } else if (value2 === 0xed && (() => h.starts_with(body, PHOTOSHOP))()) {
        if (all) {
          this.found.iptc = true;
        } else {
          let body5 = body;
          if (xmpLib.blankPart(body5, h.len(PHOTOSHOP), undefined, xmpLib.blank_iptc_places)) {
            this.found.location = true;
          }

          this.$put(out, body5);
        }
      } else if (value2 === 0xee && (() => h.starts_with(body, h.bytesArray("Adobe")))()) {
        this.$put(out, body);
      } else if (value2 === 0xfe && (() => all)()) {
        this.found.text = true;
      } else if (value2 >= 0xe1 && value2 <= 0xef && (() => all)()) {
        this.found.other = true;
      } else {
        this.$put(out, body);
      }
    }
  }
  $exif(out, body) {
    let tiff = body.slice(h.len(EXIF), undefined);
    if (this.$all()) {
      let report = h.otherwise(exifLib.inspect(tiff), (arg6) => exifLib.unreadable());
      this.found.location ||= report.gps;
      this.found.camera ||= report.camera;
      this.found.thumbnail ||= report.thumbnail;
      {
        let value7;
        let turn;
        if (
          ((value7 = h.filter(
            report.orientation,
            (turn) => this.options.keep_orientation && h.contains(h.range(2, 8 + 1), turn),
          )),
          value7 != null) &&
          ((turn = value7), true)
        ) {
          let kept = h.clone(EXIF);
          h.extend_from_slice(kept, exifLib.rotation_only(turn));
          this.$put(out, kept);
        }
      }
      return;
    }

    {
      const tiff = body.slice(h.len(EXIF));
      const value8 = exifLib.remove_gps(tiff);
      if (!h.failed(value8)) {
        let had = value8;
        if (had) for (let i = 0; i < tiff.length; ++i) body[h.len(EXIF) + i] = tiff[i];

        this.found.location ||= had;
        this.$put(out, body);
      } else if (h.failed(value8)) {
        this.found.location = true;
        this.found.camera = true;
      }
    }
  }
  $feed(input, out) {
    let at = 0;
    while (at < h.len(input)) {
      const value9 = this.state;
      if (value9 === "Start") {
        this.head = h.append(this.head, input[at]);
        at += 1;
        if (h.equal(h.len(this.head), 2)) {
          if (!h.equal(this.head, [0xff, 0xd8])) {
            return h.error("not a JPEG");
          }

          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
          this.state = "Marker";
        }
      } else if (value9 === "Marker") {
        if (!h.equal(input[at], 0xff)) {
          return h.error("a JPEG segment doesn't start with 0xFF");
        }

        at += 1;
        this.state = "Code";
      } else if (value9 === "Code") {
        let code = input[at];
        at += 1;
        {
          const value10 = code;
          if (value10 === 0xff) {
          } else if (value10 === 0x00) {
            return h.error("a JPEG marker has code 0");
          } else if (value10 === 0x01 || (value10 >= 0xd0 && value10 <= 0xd8)) {
            h.extend_from_slice(out, [0xff, code]);
            this.state = "Marker";
          } else if (value10 === 0xd9) {
            h.extend_from_slice(out, [0xff, 0xd9]);
            this.state = "After";
          } else {
            this.code = code;
            this.head = h.clear(this.head);
            this.state = "Length";
          }
        }
      } else if (value9 === "Length") {
        this.head = h.append(this.head, input[at]);
        at += 1;
        if (h.equal(h.len(this.head), 2)) {
          let length = h.integer(h.from_be_bytes([this.head[0], this.head[1]]));
          if (length < 2) {
            return h.error("a JPEG segment is shorter than its length");
          }

          this.head = h.clear(this.head);
          this.need = length - 2;
          this.body = h.clear(this.body);
          this.state = "Body";
          if (h.equal(this.need, 0)) {
            this.$finish_segment(out);
          }
        }
      } else if (value9 === "Body") {
        let take = Math.min(this.need, h.len(input) - at);
        h.extend_from_slice(this.body, input.slice(at, at + take));
        at += take;
        this.need -= take;
        if (h.equal(this.need, 0)) {
          this.$finish_segment(out);
        }
      } else if (value9 === "Scan") {
        const value11 = h.iter(input.slice(at, undefined)).position((byte) => h.equal(byte, 0xff));
        if (value11 != null) {
          let run = value11;

          h.extend_from_slice(out, input.slice(at, at + run));
          at += run + 1;
          this.state = "ScanFf";
        } else if (value11 == null) {
          h.extend_from_slice(out, input.slice(at, undefined));
          at = h.len(input);
        }
      } else if (value9 === "ScanFf") {
        let next = input[at];
        {
          const value12 = next;
          if (value12 === 0x00 || (value12 >= 0xd0 && value12 <= 0xd7)) {
            h.extend_from_slice(out, [0xff, next]);
            at += 1;
            this.state = "Scan";
          } else if (value12 === 0xff) {
            out = h.append(out, 0xff);
            at += 1;
          } else {
            this.state = "Code";
          }
        }
      } else if (value9 === "After") {
        let rest = input.slice(at, undefined);
        this.trailing += h.len(rest);
        this.trailing_loud ||= h.iter(rest).any((byte) => !h.equal(byte, 0) && !h.is_ascii_whitespace(byte));
        if (!(this.$all() && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }

        at = h.len(input);
      }
    }

    return undefined;
  }
  $finish(_out) {
    if (this.$all() && this.options.trailing && this.trailing > TRAILING_WORTH && this.trailing_loud) {
      this.found.trailing = true;
    }

    {
      const value13 = this.state;
      if (value13 === "Marker" || value13 === "Scan" || value13 === "ScanFf" || value13 === "After") {
        return undefined;
      } else {
        return h.error("the JPEG stops in the middle of a segment");
      }
    }
  }
  $found() {
    return this.found;
  }
  $finish_segment(out) {
    this.$segment(out);
    this.state = (() => {
      if (h.equal(this.code, 0xda)) {
        return "Scan";
      } else {
        return "Marker";
      }
    })();
  }
}
