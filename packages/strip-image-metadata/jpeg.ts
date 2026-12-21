import {
  EXIF_PREFIX,
  XMP_NAMESPACE,
  XMP_EXTENSION as fileBytesXMP_EXTENSION,
  ICC_PROFILE,
  PHOTOSHOP as fileBytesPHOTOSHOP,
  JFIF,
  JFXX,
  Adobe,
} from "../../kit/markers";
import {
  to_be_bytes as toBeBytes,
  extend_from_slice as appendBytes,
  starts_with as startsWith,
  otherwise,
  filter as filterValue,
  contains,
  range,
  clone,
  failed,
  equal,
  error as failure,
  integer,
  from_be_bytes as fromBeBytes,
  is_ascii_whitespace as isAsciiWhitespace,
} from "../../kit/helpers";
import { inspect, unreadable, rotationOnly, removeGps } from "./exif";
import { Options, Found } from "./filter";
import { blankPart, blank, isLocation, blankIptcPlaces } from "./xmp";

export const EXIF = EXIF_PREFIX;
export const XMP = XMP_NAMESPACE;
export const XMP_EXTENSION = fileBytesXMP_EXTENSION;
export const ICC = ICC_PROFILE;
export const PHOTOSHOP = fileBytesPHOTOSHOP;
export const TRAILING_WORTH = 16;

export function build(segments: [number, number[]][], scan: number[], trailing: number[]) {
  const out = [0xff, 0xd8];
  for (const [code, body] of segments) {
    out.push(0xff, code);
    out.push(...toBeBytes(body.length + 2, 2));
    appendBytes(out, body);
  }
  out.push(0xff, 0xda, 0, 4, 1, 2);
  appendBytes(out, scan);
  out.push(0xff, 0xd9);
  appendBytes(out, trailing);
  return out;
}

export class Jpeg {
  options = new Options();
  state = "Start";
  head: number[] = [];
  body: number[] = [];
  code = 0;
  need = 0;
  found = new Found();
  trailing = 0;
  trailing_loud = false;
  static create(options: Options) {
    return Object.assign(new Jpeg(), {
      options,
    });
  }
  all() {
    return this.options.mode === "All";
  }
  put(out: number[], body: number[]) {
    out.push(0xff);
    out.push(this.code);
    out.push(...toBeBytes(body.length + 2, 2));
    appendBytes(out, body);
  }

  /** A whole segment: kept, dropped or changed. */
  segment(out: number[]) {
    const body = this.body;
    this.body = [];
    const code = this.code;
    const all = this.all();
    if (code === 0xe0 && startsWith(body, JFIF)) {
      this.put(out, body);
    } else if (code === 0xe0 && all) {
      if (startsWith(body, JFXX)) {
        this.found.thumbnail = true;
      } else {
        this.found.other = true;
      }
    } else if (code === 0xe1 && startsWith(body, EXIF)) {
      this.exif(out, body);
    } else if (code === 0xe1 && (startsWith(body, XMP) || startsWith(body, XMP_EXTENSION))) {
      if (all) {
        this.found.xmp = true;
      } else {
        const skip = startsWith(body, XMP) ? XMP.length : XMP_EXTENSION.length;
        if (blankPart(body, skip, undefined, (part: number[]) => blank(part, isLocation))) {
          this.found.location = true;
        }
        this.put(out, body);
      }
    } else if (code === 0xe2 && startsWith(body, ICC)) {
      if (this.options.keep_icc || !all) {
        this.put(out, body);
      } else {
        this.found.other = true;
      }
    } else if (code === 0xed && startsWith(body, PHOTOSHOP)) {
      if (all) {
        this.found.iptc = true;
      } else {
        if (blankPart(body, PHOTOSHOP.length, undefined, blankIptcPlaces)) {
          this.found.location = true;
        }
        this.put(out, body);
      }
    } else if (code === 0xee && startsWith(body, Adobe)) {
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
      const report = otherwise(inspect(tiff), (item: unknown) => unreadable());
      this.found.location ||= report.gps;
      this.found.camera ||= report.camera;
      this.found.thumbnail ||= report.thumbnail;
      const turn = filterValue(
        report.orientation,
        (turn) => this.options.keep_orientation && contains(range(2, 8 + 1), turn),
      );
      if (turn != null) {
        const kept = clone(EXIF);
        appendBytes(kept, rotationOnly(turn));
        this.put(out, kept);
      }
      return;
    }
    {
      const tiff = body.slice(EXIF.length);
      const had = removeGps(tiff);
      if (!failed(had)) {
        if (had) for (let i = 0; i < tiff.length; ++i) body[EXIF.length + i] = tiff[i];
        this.found.location ||= had;
        this.put(out, body);
      } else if (failed(had)) {
        this.found.location = true;
        this.found.camera = true;
      }
    }
  }
  feed(input: number[] | Uint8Array, out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Start") {
        this.head.push(input[at]);
        at += 1;
        if (this.head.length === 2) {
          if (!equal(this.head, [0xff, 0xd8])) return failure("not a JPEG");
          appendBytes(out, this.head);
          this.head = [];
          this.state = "Marker";
        }
      } else if (state === "Marker") {
        if (input[at] !== 0xff) return failure("a JPEG segment doesn't start with 0xFF");
        at += 1;
        this.state = "Code";
      } else if (state === "Code") {
        const code = input[at];
        at += 1;
        if (code !== 0xff)
          if (code === 0x00) {
            return failure("a JPEG marker has code 0");
          } else if (code === 0x01 || (code >= 0xd0 && code <= 0xd8)) {
            out.push(0xff, code);
            this.state = "Marker";
          } else if (code === 0xd9) {
            out.push(0xff, 0xd9);
            this.state = "After";
          } else {
            this.code = code;
            this.head = [];
            this.state = "Length";
          }
      } else if (state === "Length") {
        this.head.push(input[at]);
        at += 1;
        if (this.head.length === 2) {
          const length = integer(fromBeBytes([this.head[0], this.head[1]]));
          if (length < 2) return failure("a JPEG segment is shorter than its length");
          this.head = [];
          this.need = length - 2;
          this.body = [];
          this.state = "Body";
          if (this.need === 0) {
            this.finishSegment(out);
          }
        }
      } else if (state === "Body") {
        const take = Math.min(this.need, input.length - at);
        for (let i = at; i < at + take; i++) this.body.push(input[i]);
        at += take;
        this.need -= take;
        if (this.need === 0) {
          this.finishSegment(out);
        }
      } else if (state === "Scan") {
        while (at < input.length && input[at] !== 0xff) out.push(input[at++]);
        if (at < input.length) {
          at++;
          this.state = "ScanFf";
        }
      } else if (state === "ScanFf") {
        const next = input[at];
        if (next === 0x00 || (next >= 0xd0 && next <= 0xd7)) {
          out.push(0xff, next);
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
        this.trailing_loud ||= rest.some((byte) => byte !== 0 && !isAsciiWhitespace(byte));
        if (!(this.all() && this.options.trailing)) {
          appendBytes(out, rest);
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
    if (["Marker", "Scan", "ScanFf"].includes(state) || state === "After") return;
    return failure("the JPEG stops in the middle of a segment");
  }
  withFound() {
    return this.found;
  }
  finishSegment(out: number[]) {
    this.segment(out);
    this.state = this.code === 0xda ? "Scan" : "Marker";
  }
}
