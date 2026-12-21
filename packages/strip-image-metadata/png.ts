import { crc32 } from "../../kit/crc32";
import * as fileBytes from "../../kit/markers";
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
export const XMP_KEYWORD = fileBytes.XMP_KEYWORD;
export const PICTURE = [
  fileBytes.tRNS,
  fileBytes.cHRM,
  fileBytes.gAMA,
  fileBytes.sRGB,
  fileBytes.cICP,
  fileBytes.mDCV,
  fileBytes.cLLI,
  fileBytes.sBIT,
  fileBytes.bKGD,
  fileBytes.hIST,
  fileBytes.pHYs,
  fileBytes.sPLT,
  fileBytes.acTL,
  fileBytes.fcTL,
];

export function textStart(data: number[], keyEnd: number) {
  try {
    let at = keyEnd + 3;
    for (let remaining = 2; remaining > 0; remaining--) {
      at +=
        h.requireValue(
          h.position(h.iter(h.requireValue(h.get(data, h.range(at, undefined)))), (byte) => byte === 0),
        ) + 1;
    }
    return at <= data.length ? at : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function chunk(kind: number[], data: number[]) {
  const out = h.clone(h.to_be_bytes(h.integer(data.length)));
  h.extend_from_slice(out, kind);
  h.extend_from_slice(out, data);
  h.extend_from_slice(out, h.to_be_bytes(crc32(data, crc32(kind))));
  return out;
}

export class Png {
  options = new filterLib.Options();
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
  kind: number[] = [];
  length = 0;
  chunk: number[] = [];
  found = new filterLib.Found();
  iend = false;
  trailing = 0;

  static create(options: any) {
    return Object.assign(new Png(), {
      options,
      state: "Signature",
      head: [],
      kind: Array.from(
        {
          length: 4,
        },
        () => 0,
      ),
      length: 0,
      chunk: [],
      found: new filterLib.Found(),
      iend: false,
      trailing: 0,
    });
  }

  plan() {
    const kind = this.kind;
    const critical = (kind[0] & 0x20) === 0;
    const all = this.options.mode === "All";
    if (critical || h.equal(kind, fileBytes.fdAT) || PICTURE.some((known) => h.equal(known, kind)))
      return "Pass";
    if (h.equal(kind, fileBytes.iCCP))
      return this.options.keep_icc || !all
        ? "Pass"
        : {
            variant: "Skip",
            data: (f: filterLib.Found) => (f.other = true),
          };
    const readable = this.length <= READ_MOST;
    if (
      (h.equal(kind, fileBytes.eXIf) ||
        h.equal(kind, fileBytes.iTXt) ||
        h.equal(kind, fileBytes.tEXt) ||
        h.equal(kind, fileBytes.zTXt)) &&
      readable
    )
      return "Buffer";
    if (h.equal(kind, fileBytes.eXIf) && all)
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.camera = true),
      };
    if (h.equal(kind, fileBytes.eXIf))
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.location = true),
      };
    if (
      (h.equal(kind, fileBytes.iTXt) || h.equal(kind, fileBytes.tEXt) || h.equal(kind, fileBytes.zTXt)) &&
      all
    )
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.text = true),
      };
    if (h.equal(kind, fileBytes.iTXt) || h.equal(kind, fileBytes.tEXt) || h.equal(kind, fileBytes.zTXt))
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.location = true),
      };
    if (h.equal(kind, fileBytes.tIME) && all)
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.camera = true),
      };
    if (all)
      return {
        variant: "Skip",
        data: (f: filterLib.Found) => (f.other = true),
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
      h.extend_from_slice(nextOut, h.to_be_bytes(h.integer(nextData.length)));
      h.extend_from_slice(nextOut, nextKind);
      h.extend_from_slice(nextOut, nextData);
      h.extend_from_slice(nextOut, h.to_be_bytes(crc32(nextData, crc32(nextKind))));
    };
    if (h.equal(kind, fileBytes.eXIf)) {
      if (all) {
        const report = h.otherwise(exifLib.inspect(data), (item: unknown) => exifLib.unreadable());
        this.found.location ||= report.gps;
        this.found.camera ||= report.camera;
        this.found.thumbnail ||= report.thumbnail;
        const filterResult = h.filter(
          report.orientation,
          (turn) => this.options.keep_orientation && h.contains(h.range(2, 8 + 1), turn),
        );
        if (filterResult != null) {
          const turn = filterResult;
          emit(out, kind, exifLib.rotationOnly(turn));
        }
      } else {
        const had = exifLib.removeGps(data);
        if (!h.failed(had)) {
          this.found.location ||= had;
          emit(out, kind, data);
        } else if (h.failed(had)) {
          this.found.location = true;
          this.found.camera = true;
        }
      }
    } else if (h.equal(kind, fileBytes.iTXt)) {
      const keyEnd = h.position(h.iter(data), (byte) => byte === 0) ?? data.length;
      const isXmp = h.equal(data.slice(0, keyEnd), XMP_KEYWORD);
      if (all) {
        if (isXmp) {
          this.found.xmp = true;
        } else {
          this.found.text = true;
        }
      } else if (isXmp) {
        const compressed = h.is_some_and(h.get(data, keyEnd + 1), (flag) => flag !== 0);
        const textAt = textStart(data, keyEnd);
        const entry = [compressed, textAt] as const;
        if (entry[0] === false && entry[1] != null) {
          const at = entry[1];
          if (
            xmpLib.blankPart(data, at, undefined, (part: number[]) => xmpLib.blank(part, xmpLib.isLocation))
          ) {
            this.found.location = true;
          }
          emit(out, kind, data);
        } else {
          this.found.location = true;
        }
      } else {
        h.extend_from_slice(out, h.to_be_bytes(Math.trunc(size)));
        h.extend_from_slice(out, kind);
        h.extend_from_slice(out, this.chunk);
      }
    } else {
      const keyEnd = h.position(h.iter(data), (byte) => byte === 0) ?? data.length;
      if (all) {
        this.found.text = true;
      } else if (h.starts_with(data.slice(0, keyEnd), fileBytes.RAW_PROFILE)) {
        this.found.location = true;
      } else {
        h.extend_from_slice(out, h.to_be_bytes(Math.trunc(size)));
        h.extend_from_slice(out, kind);
        h.extend_from_slice(out, this.chunk);
      }
    }
  }

  feed(input: number[], out: number[]) {
    let at = 0;
    while (at < input.length) {
      const state = this.state;
      if (state === "Signature") {
        const want = 8 - this.head.length;
        const take = Math.min(want, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (this.head.length === 8) {
          if (!h.equal(this.head, SIGNATURE)) return h.error("not a PNG");
          h.extend_from_slice(out, this.head);
          this.head = h.clear(this.head);
          this.state = "Header";
        }
      } else if (state === "Header") {
        const want = 8 - this.head.length;
        const take = Math.min(want, input.length - at);
        h.extend_from_slice(this.head, input.slice(at, at + take));
        at += take;
        if (this.head.length === 8) {
          this.length = filterLib.be32(this.head.slice(0, 4));
          if (this.length > 0x7fff_ffff) return h.error("a PNG chunk is longer than a PNG may be");
          this.kind = [this.head[4], this.head[5], this.head[6], this.head[7]];
          const header = h.take(this.head, (next) => (this.head = next));
          const left = Math.trunc(this.length) + 4;
          const planResult = this.plan();
          if (planResult === "Pass") {
            h.extend_from_slice(out, header);
            this.iend = h.equal(this.kind, fileBytes.IEND);
            this.state = {
              variant: "Pass",
              data: left,
            };
          } else if (typeof planResult !== "string" && planResult?.variant === "Skip") {
            const mark = planResult.data;
            mark(this.found);
            this.state = {
              variant: "Skip",
              data: left,
            };
          } else if (planResult === "Buffer") {
            this.chunk = h.clear(this.chunk);
            this.state = "Buffer";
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
          if (this.iend) return "After";
          return "Header";
        })();
      } else if (typeof state !== "string" && state?.variant === "Skip") {
        const left = state.data;
        const take = Math.trunc(Math.min(left, Math.trunc(input.length - at)));
        at += take;
        const nextLeft = left - Math.trunc(take);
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
        h.extend_from_slice(this.chunk, input.slice(at, at + take));
        at += take;
        if (h.equal(this.chunk.length, Math.trunc(this.length) + 4)) {
          this.buffered(out);
          this.chunk = h.clear(this.chunk);
          this.state = "Header";
        }
      } else if (state === "After") {
        const rest = input.slice(at);
        this.trailing += rest.length;
        if (!(this.options.mode === "All" && this.options.trailing)) {
          h.extend_from_slice(out, rest);
        }
        at = input.length;
      }
    }
  }

  finish(Out: number[]) {
    if (this.state !== "After") return h.error("the PNG stops before its IEND");
    if (this.options.mode === "All" && this.options.trailing && this.trailing > 16) {
      this.found.trailing = true;
    }
  }

  withFound() {
    return this.found;
  }
}
