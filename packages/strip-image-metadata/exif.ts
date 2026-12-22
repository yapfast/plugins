import { isFailure as isReadError } from "../../kit/helpers";
import { MM, II, EXIF_HEADER } from "../../kit/markers";
import { equal, failure, toBigEndian as toBeBytes, toLittleEndian as toLeBytes } from "../../kit/helpers";
export function open(bytes: number[] | Uint8Array) {
  let big;
  const record = bytes.length >= 2 ? bytes.slice(0, 2) : undefined;
  if (record != null && equal(record, MM)) {
    big = true;
  } else if (record != null && equal(record, II)) {
    big = false;
  } else {
    return failure("EXIF has no byte order");
  }
  const tiff = Object.assign(new Tiff(), {
    bytes,
    big,
  });
  if (tiff.u16(2) !== 42) return failure("EXIF has no TIFF header");
  return tiff;
}
export function typeSize(kind: number) {
  if (kind === 1 || kind === 2 || kind === 6 || kind === 7) return 1;
  if (kind === 3 || kind === 8) return 2;
  if (kind === 4 || kind === 9 || kind === 11 || kind === 13) return 4;
  if (kind === 5 || kind === 10 || kind === 12 || kind === 16 || kind === 17 || kind === 18) return 8;
  return 1;
}

/** The first IFD: where it is and how many entries, checked to fit. */
export function ifd0(tiff: Tiff) {
  const at = tiff.u32(4);
  if (at == null) return failure("EXIF has no first IFD");
  const count = tiff.u16(at);
  if (count == null || at + 2 + count * 12 + 4 > tiff.bytes.length)
    return failure("EXIF's first IFD is cut short");
  return [at, count] as const;
}

/** What a block that can't be read held: something, which goes. */
export function unreadable() {
  return Object.assign(new Report(), {
    camera: true,
  });
}

/** What the TIFF holds, without changing it. */
export function inspect(bytes: number[] | Uint8Array) {
  const tiff = open(bytes);
  if (tiff == null || isReadError(tiff)) return tiff;
  const pair = ifd0(tiff);
  if (pair == null || isReadError(pair)) return pair;
  const [at, count] = pair;
  const report = new Report();
  let others = 0;
  for (let index = 0; index < count; index++) {
    const entry = at + 2 + index * 12;
    const tag = tiff.u16(entry);
    if (tag === 0x8825) {
      report.gps = true;
    } else if (tag === 0x0112) {
      if (tiff.u16(entry + 2) === 3 && tiff.u32(entry + 4) === 1) {
        report.orientation = tiff.u16(entry + 8);
      }
    } else {
      others += 1;
    }
  }
  report.camera = others > 0;
  const matchedNext = tiff.u32(at + 2 + count * 12);
  report.thumbnail = matchedNext != null && matchedNext !== 0;
  return report;
}
export function removeGps(bytes: number[]) {
  const tiff = open(bytes);
  if (tiff == null || isReadError(tiff)) return tiff;
  const pair2 = ifd0(tiff);
  if (pair2 == null || isReadError(pair2)) return pair2;
  const [at, count] = pair2;
  let found = undefined;
  for (let index = 0; index < count; index++) {
    const entry = at + 2 + index * 12;
    if (tiff.u16(entry) === 0x8825) {
      const value = tiff.u32(entry + 8);
      if (value == null)
        return {
          failure: "EXIF's GPS pointer is cut short",
        };
      found = [entry, Math.trunc(value)];
      break;
    }
  }
  if (!found) return false;
  const [entryAt, gpsAt] = found;
  const { big } = tiff;
  const zero: [number, number][] = [];
  {
    const entries = tiff.u16(gpsAt);
    if (entries != null) {
      const nextEntries = Math.trunc(entries);
      const end = Math.min(
        Math.min(Number.MAX_SAFE_INTEGER, gpsAt + (2 + nextEntries * 12 + 4)),
        bytes.length,
      );
      for (let index = 0; index < nextEntries; index++) {
        const entry = gpsAt + 2 + index * 12;
        const nextEntry = [tiff.u16(entry + 2), tiff.u32(entry + 4)] as const;
        if (!(nextEntry[0] != null && nextEntry[1] != null)) break;
        const [kind, items] = nextEntry;
        const size = Math.min(Number.MAX_SAFE_INTEGER, typeSize(kind) * Math.trunc(items));
        if (size <= 4) continue;
        const offset = tiff.u32(entry + 8);
        if (offset != null && offset + size <= bytes.length) zero.push([offset, offset + size]);
      }
      zero.push([gpsAt, end]);
    }
  }
  for (const [from, to] of zero) {
    bytes.fill(0, from, to);
  }
  const ifdEnd = at + 2 + count * 12 + 4;
  bytes.copyWithin(entryAt, entryAt + 12, ifdEnd);
  bytes.fill(0, ifdEnd - 12, ifdEnd);
  const newCount = Math.trunc(count - 1);
  const raw = big ? toBeBytes(newCount, 2) : toLeBytes(newCount, 2);
  bytes[at] = raw[0];
  bytes[at + 1] = raw[1];
  return true;
}

/** A TIFF block that holds only the rotation. */
export function rotationOnly(orientation: number) {
  const out: number[] = [];
  out.push(...EXIF_HEADER);
  out.push(...toBeBytes(0x0112, 2));
  out.push(...toBeBytes(3, 2));
  out.push(...toBeBytes(1));
  out.push(...toBeBytes(orientation, 2));
  out.push(0, 0, 0, 0, 0, 0);
  return out;
}
export class Report {
  gps = false;

  /** Any tag other than the rotation and the GPS pointer: make, model, date, the Exif sub-IFD, the maker's notes ... */
  camera = false;

  /** A second IFD (the thumbnail) follows. */
  thumbnail = false;
  orientation: number | undefined = undefined;
}
export class Tiff {
  bytes: number[] | Uint8Array = [];
  big = false;
  u16(at: number) {
    if (at < 0 || at + 2 > this.bytes.length) return;
    const a = this.bytes[at],
      b = this.bytes[at + 1];
    return this.big ? a * 256 + b : b * 256 + a;
  }
  u32(at: number) {
    const first = this.u16(at),
      second = this.u16(at + 2);
    if (first == null || second == null) return;
    return this.big ? first * 65536 + second : second * 65536 + first;
  }
}
