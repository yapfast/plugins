import { crc32 } from "../../kit/crc32";
import {
  XMP_KEYWORD as fileBytesXMP_KEYWORD,
  tRNS,
  cHRM,
  gAMA,
  sRGB,
  cICP,
  mDCV,
  cLLI,
  sBIT,
  bKGD,
  hIST,
  pHYs,
  sPLT,
  acTL,
  fcTL,
  fdAT,
  iCCP,
  eXIf,
  iTXt,
  tEXt,
  zTXt,
  tIME,
  RAW_PROFILE,
  IEND,
} from "../../kit/markers";
import {
  clone,
  toBigEndian as toBeBytes,
  appendBytes,
  equal,
  isFailure,
  startsWith,
  failure,
} from "../../kit/helpers";
import { inspect, unreadable, rotationOnly, removeGps } from "./exif";
import { Options, Found, be32 } from "./filter";
import { blankPart, blank, isLocation } from "./xmp";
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
export const XMP_KEYWORD = fileBytesXMP_KEYWORD;
export const PICTURE = [tRNS, cHRM, gAMA, sRGB, cICP, mDCV, cLLI, sBIT, bKGD, hIST, pHYs, sPLT, acTL, fcTL];
export function textStart(data: number[], keyEnd: number) {
  const languageEnd = data.indexOf(0, keyEnd + 3);
  if (languageEnd < 0) return;
  const translatedEnd = data.indexOf(0, languageEnd + 1);
  if (translatedEnd >= 0) return translatedEnd + 1;
}
export function chunk(kind: number[], data: number[]) {
  const out = clone(toBeBytes(data.length));
  appendBytes(out, kind);
  appendBytes(out, data);
  out.push(...toBeBytes(crc32(data, crc32(kind))));
  return out;
}
export class Png {
  options = new Options();
  state:
    | "Signature"
    | "Header"
    | "Buffer"
    | "After"
    | {
        variant: "Pass" | "Skip";
        data: number;
      } = "Signature";
  head: number[] = [];
  kind: number[] = [0, 0, 0, 0];
  length = 0;
  chunk: number[] = [];
  found = new Found();
  iend = false;
  trailing = 0;
  static create(options: Options) {
    return Object.assign(new Png(), {
      options,
    });
  }
  plan() {
    const kind = this.kind;
    const critical = (kind[0] & 0x20) === 0;
    const all = this.options.mode === "All";
    if (critical || equal(kind, fdAT) || PICTURE.some((known) => equal(known, kind))) return "Pass";
    if (equal(kind, iCCP))
      return this.options.keep_icc || !all
        ? "Pass"
        : {
            variant: "Skip",
            data: (f: Found) => (f.other = true),
          };
    const readable = this.length <= READ_MOST;
    if ((equal(kind, eXIf) || equal(kind, iTXt) || equal(kind, tEXt) || equal(kind, zTXt)) && readable)
      return "Buffer";
    if (equal(kind, eXIf) && all)
      return {
        variant: "Skip",
        data: (f: Found) => (f.camera = true),
      };
    if (equal(kind, eXIf))
      return {
        variant: "Skip",
        data: (f: Found) => (f.location = true),
      };
    if ((equal(kind, iTXt) || equal(kind, tEXt) || equal(kind, zTXt)) && all)
      return {
        variant: "Skip",
        data: (f: Found) => (f.text = true),
      };
    if (equal(kind, iTXt) || equal(kind, tEXt) || equal(kind, zTXt))
      return {
        variant: "Skip",
        data: (f: Found) => (f.location = true),
      };
    if (equal(kind, tIME) && all)
      return {
        variant: "Skip",
        data: (f: Found) => (f.camera = true),
      };
    if (all)
      return {
        variant: "Skip",
        data: (f: Found) => (f.other = true),
      };
    return "Pass";
  }

  /** A chunk read whole (its data and CRC are in `chunk`): put out what goes, if any. */
  buffered(out: number[]) {
    const all = this.options.mode === "All";
    const size = this.chunk.length - 4;
    const kind = this.kind;
    const data = this.chunk.slice(0, size);
    const emit = (nextOut: number[], nextKind: number[], nextData: number[]) => {
      nextOut.push(...toBeBytes(nextData.length));
      appendBytes(nextOut, nextKind);
      appendBytes(nextOut, nextData);
      nextOut.push(...toBeBytes(crc32(nextData, crc32(nextKind))));
    };
    if (equal(kind, eXIf)) {
      if (all) {
        const metadata = inspect(data);
        const report = isFailure(metadata) ? unreadable() : metadata;
        this.found.location ||= report.gps;
        this.found.camera ||= report.camera;
        this.found.thumbnail ||= report.thumbnail;
        const turn =
          report.orientation != null &&
          this.options.keep_orientation &&
          report.orientation >= 2 &&
          report.orientation < 8 + 1
            ? report.orientation
            : undefined;
        if (turn != null) {
          emit(out, kind, rotationOnly(turn));
        }
      } else {
        const had = removeGps(data);
        if (!isFailure(had)) {
          this.found.location ||= had;
          emit(out, kind, data);
        } else if (isFailure(had)) {
          this.found.location = true;
          this.found.camera = true;
        }
      }
    } else if (equal(kind, iTXt)) {
      const terminator = data.indexOf(0);
      const keyEnd = terminator < 0 ? data.length : terminator;
      const isXmp = equal(data.slice(0, keyEnd), XMP_KEYWORD);
      if (all) {
        if (isXmp) {
          this.found.xmp = true;
        } else {
          this.found.text = true;
        }
      } else if (isXmp) {
        const matchedFlag = data[keyEnd + 1];
        const compressed = matchedFlag != null && matchedFlag !== 0;
        const textAt = textStart(data, keyEnd);
        const entry = [compressed, textAt] as const;
        if (entry[0] === false && entry[1] != null) {
          const at = entry[1];
          if (blankPart(data, at, undefined, (part: number[]) => blank(part, isLocation))) {
            this.found.location = true;
          }
          emit(out, kind, data);
        } else {
          this.found.location = true;
        }
      } else {
        out.push(...toBeBytes(Math.trunc(size)));
        appendBytes(out, kind);
        appendBytes(out, this.chunk);
      }
    } else {
      const terminator = data.indexOf(0);
      const keyEnd = terminator < 0 ? data.length : terminator;
      if (all) {
        this.found.text = true;
      } else if (startsWith(data.slice(0, keyEnd), RAW_PROFILE)) {
        this.found.location = true;
      } else {
        out.push(...toBeBytes(Math.trunc(size)));
        appendBytes(out, kind);
        appendBytes(out, this.chunk);
      }
    }
  }
  feed(input: number[] | Uint8Array, out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Signature") {
        const want = 8 - this.head.length;
        const take = Math.min(want, input.length - at);
        for (let i = at; i < at + take; i++) this.head.push(input[i]);
        at += take;
        if (this.head.length === 8) {
          if (!equal(this.head, SIGNATURE)) return failure("not a PNG");
          appendBytes(out, this.head);
          this.head = [];
          this.state = "Header";
        }
      } else if (state === "Header") {
        const want = 8 - this.head.length;
        const take = Math.min(want, input.length - at);
        for (let i = at; i < at + take; i++) this.head.push(input[i]);
        at += take;
        if (this.head.length === 8) {
          this.length = be32(this.head.slice(0, 4));
          if (this.length > 0x7fff_ffff) return failure("a PNG chunk is longer than a PNG may be");
          this.kind = [this.head[4], this.head[5], this.head[6], this.head[7]];
          const header = this.head;
          this.head = [];
          const left = Math.trunc(this.length) + 4;
          const plan = this.plan();
          if (plan === "Pass") {
            appendBytes(out, header);
            this.iend = equal(this.kind, IEND);
            this.state = {
              variant: "Pass",
              data: left,
            };
          } else if (typeof plan !== "string" && plan?.variant === "Skip") {
            const mark = plan.data;
            mark(this.found);
            this.state = {
              variant: "Skip",
              data: left,
            };
          } else if (plan === "Buffer") {
            this.chunk = [];
            this.state = "Buffer";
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
            : this.iend
              ? "After"
              : "Header";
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
            : "Header";
      } else if (state === "Buffer") {
        const want = Math.trunc(this.length) + 4 - this.chunk.length;
        const take = Math.min(want, input.length - at);
        for (let i = at; i < at + take; i++) this.chunk.push(input[i]);
        at += take;
        if (this.chunk.length === Math.trunc(this.length) + 4) {
          this.buffered(out);
          this.chunk = [];
          this.state = "Header";
        }
      } else if (state === "After") {
        const rest = input.slice(at);
        this.trailing += rest.length;
        if (!(this.options.mode === "All" && this.options.trailing)) {
          appendBytes(out, rest);
        }
        at = input.length;
      }
    }
  }
  finish(Out: number[]) {
    if (this.state !== "After") return failure("the PNG stops before its IEND");
    if (this.options.mode === "All" && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }
  }
  withFound() {
    return this.found;
  }
}
