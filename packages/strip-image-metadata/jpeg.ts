import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
import * as exifLib from "./exif";
import * as filterLib from "./filter";
import * as xmpLib from "./xmp";

export const EXIF = fileBytes.EXIF_PREFIX;
export const XMP = fileBytes.XMP_NAMESPACE;
export const XMP_EXTENSION = fileBytes.XMP_EXTENSION;
export const ICC = fileBytes.ICC_PROFILE;
export const PHOTOSHOP = fileBytes.PHOTOSHOP;
export const TRAILING_WORTH = 16;

export function build(segments: [number, number[]][], scan: number[], trailing: number[]) {
  const out = [0xff, 0xd8];
  for (const item of segments) {
    const [code, body] = item;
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
  head: number[] = [];
  body: number[] = [];
  code = 0;
  need = 0;
  found = new filterLib.Found();
  trailing = 0;
  trailing_loud = false;

  static create(options: any) {
    return Object.assign(new Jpeg(), {
      options,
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

  all() {
    return this.options.mode === "All";
  }

  put(out: number[], body: number[]) {
    out.push(0xff);
    out.push(this.code);
    h.extend_from_slice(out, h.to_be_bytes(body.length + 2, 2));
    h.extend_from_slice(out, body);
  }

  /** A whole segment: kept, dropped or changed. */
  segment(out: number[]) {
    const body = h.take(this.body, (next) => (this.body = next));
    const code = this.code;
    const all = this.all();
    if (code === 0xe0 && h.starts_with(body, fileBytes.JFIF)) {
      this.put(out, body);
    } else if (code === 0xe0 && all) {
      if (h.starts_with(body, fileBytes.JFXX)) {
        this.found.thumbnail = true;
      } else {
        this.found.other = true;
      }
    } else if (code === 0xe1 && h.starts_with(body, EXIF)) {
      this.exif(out, body);
    } else if (code === 0xe1 && (h.starts_with(body, XMP) || h.starts_with(body, XMP_EXTENSION))) {
      if (all) {
        this.found.xmp = true;
      } else {
        const skip = h.starts_with(body, XMP) ? XMP.length : XMP_EXTENSION.length;
        if (
          xmpLib.blankPart(body, skip, undefined, (part: number[]) => xmpLib.blank(part, xmpLib.isLocation))
        ) {
          this.found.location = true;
        }
        this.put(out, body);
      }
    } else if (code === 0xe2 && h.starts_with(body, ICC)) {
      if (this.options.keep_icc || !all) {
        this.put(out, body);
      } else {
        this.found.other = true;
      }
    } else if (code === 0xed && h.starts_with(body, PHOTOSHOP)) {
      if (all) {
        this.found.iptc = true;
      } else {
        if (xmpLib.blankPart(body, PHOTOSHOP.length, undefined, xmpLib.blankIptcPlaces)) {
          this.found.location = true;
        }
        this.put(out, body);
      }
    } else if (code === 0xee && h.starts_with(body, fileBytes.Adobe)) {
      this.put(out, body);
    } else if (code === 0xfe && all) {
      this.found.text = true;
    } else if (code >= 0xe1 && code <= 0xef && all) {
      this.found.other = true;
    } else {
      this.put(out, body);
    }
  }

  exif(out: number[], body: number[]) {
    const tiff = body.slice(EXIF.length, undefined);
    if (this.all()) {
      const report = h.otherwise(exifLib.inspect(tiff), (item: unknown) => exifLib.unreadable());
      this.found.location ||= report.gps;
      this.found.camera ||= report.camera;
      this.found.thumbnail ||= report.thumbnail;
      const filterResult = h.filter(
        report.orientation,
        (turn) => this.options.keep_orientation && h.contains(h.range(2, 8 + 1), turn),
      );
      if (filterResult != null) {
        const turn = filterResult;
        const kept = h.clone(EXIF);
        h.extend_from_slice(kept, exifLib.rotationOnly(turn));
        this.put(out, kept);
      }
      return;
    }
    {
      const tiff = body.slice(EXIF.length);
      const had = exifLib.removeGps(tiff);
      if (!h.failed(had)) {
        if (had) for (let i = 0; i < tiff.length; ++i) body[EXIF.length + i] = tiff[i];
        this.found.location ||= had;
        this.put(out, body);
      } else if (h.failed(had)) {
        this.found.location = true;
        this.found.camera = true;
      }
    }
  }

  feed(input: number[], out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Start") {
        this.head.push(input[at]);
        at += 1;
        if (this.head.length === 2) {
          if (!h.equal(this.head, [0xff, 0xd8])) return h.error("not a JPEG");
          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
          this.state = "Marker";
        }
      } else if (state === "Marker") {
        if (input[at] !== 0xff) return h.error("a JPEG segment doesn't start with 0xFF");
        at += 1;
        this.state = "Code";
      } else if (state === "Code") {
        const code = input[at];
        at += 1;
        if (code !== 0xff)
          if (code === 0x00) {
            return h.error("a JPEG marker has code 0");
          } else if (code === 0x01 || (code >= 0xd0 && code <= 0xd8)) {
            h.extend_from_slice(out, [0xff, code]);
            this.state = "Marker";
          } else if (code === 0xd9) {
            h.extend_from_slice(out, [0xff, 0xd9]);
            this.state = "After";
          } else {
            this.code = code;
            this.head = h.clear(this.head);
            this.state = "Length";
          }
      } else if (state === "Length") {
        this.head.push(input[at]);
        at += 1;
        if (this.head.length === 2) {
          const length = h.integer(h.from_be_bytes([this.head[0], this.head[1]]));
          if (length < 2) return h.error("a JPEG segment is shorter than its length");
          this.head = h.clear(this.head);
          this.need = length - 2;
          this.body = h.clear(this.body);
          this.state = "Body";
          if (this.need === 0) {
            this.finishSegment(out);
          }
        }
      } else if (state === "Body") {
        const take = Math.min(this.need, input.length - at);
        h.extend_from_slice(this.body, input.slice(at, at + take));
        at += take;
        this.need -= take;
        if (this.need === 0) {
          this.finishSegment(out);
        }
      } else if (state === "Scan") {
        const run = h.position(h.iter(input.slice(at)), (byte) => byte === 0xff);
        if (run != null) {
          h.extend_from_slice(out, input.slice(at, at + run));
          at += run + 1;
          this.state = "ScanFf";
        } else {
          h.extend_from_slice(out, input.slice(at));
          at = input.length;
        }
      } else if (state === "ScanFf") {
        const next = input[at];
        if (next === 0x00 || (next >= 0xd0 && next <= 0xd7)) {
          h.extend_from_slice(out, [0xff, next]);
          at += 1;
          this.state = "Scan";
        } else if (next === 0xff) {
          out.push(0xff);
          at += 1;
        } else {
          this.state = "Code";
        }
      } else if (state === "After") {
        const rest = input.slice(at);
        this.trailing += rest.length;
        this.trailing_loud ||= rest.some((byte) => byte !== 0 && !h.is_ascii_whitespace(byte));
        if (!(this.all() && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }
        at = input.length;
      }
    }
  }

  finish(Out: number[]) {
    if (this.all() && this.options.trailing && this.trailing > TRAILING_WORTH && this.trailing_loud) {
      this.found.trailing = true;
    }
    const state = this.state;
    if (state === "Marker" || state === "Scan" || state === "ScanFf" || state === "After") return;
    return h.error("the JPEG stops in the middle of a segment");
  }

  withFound() {
    return this.found;
  }

  finishSegment(out: number[]) {
    this.segment(out);
    this.state = this.code === 0xda ? "Scan" : "Marker";
  }
}
