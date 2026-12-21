import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";

export function open(bytes: number[]) {
  let big;
  const getResult = h.get(bytes, h.range(0, 2));
  if (getResult != null && h.equal(getResult, fileBytes.MM)) {
    big = true;
  } else if (getResult != null && h.equal(getResult, fileBytes.II)) {
    big = false;
  } else {
    return h.error("EXIF has no byte order");
  }
  const tiff = Object.assign(new Tiff(), {
    bytes,
    big,
  });
  if (tiff.u16(2) !== 42) return h.error("EXIF has no TIFF header");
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
  try {
    const at = h.integer(h.requireValue(h.ok_or(tiff.u32(4), "EXIF has no first IFD")));
    const count = h.integer(h.requireValue(h.ok_or(tiff.u16(at), "EXIF's first IFD is cut short")));
    const end = h.requireValue(
      h.ok_or(h.checked_add(at, 2 + count * 12 + 4), "EXIF's first IFD is too long"),
    );
    if (end > tiff.bytes.length) return h.error("EXIF's first IFD is cut short");
    return [at, count];
  } catch (error) {
    return h.propagate(error);
  }
}

/** What a block that can't be read held: something, which goes. */
export function unreadable() {
  return Object.assign(new Report(), {
    camera: true,
  });
}

/** What the TIFF holds, without changing it. */
export function inspect(bytes: number[]) {
  try {
    const tiff = h.requireValue(open(bytes));
    const requireValueResult = h.requireValue(ifd0(tiff));
    const [at, count] = requireValueResult;
    const report = new Report();
    let others = 0;
    for (const index of h.items(h.range(0, count))) {
      const entry = at + 2 + index * 12;
      const u16Result = tiff.u16(entry);
      if (u16Result != null && u16Result === 0x8825) {
        report.gps = true;
      } else if (u16Result != null && u16Result === 0x0112) {
        if (tiff.u16(entry + 2) === 3 && tiff.u32(entry + 4) === 1) {
          report.orientation = tiff.u16(entry + 8);
        }
      } else {
        others += 1;
      }
    }
    report.camera = others > 0;
    report.thumbnail = h.is_some_and(tiff.u32(at + 2 + count * 12), (next) => next !== 0);
    return report;
  } catch (error) {
    return h.propagate(error);
  }
}

export function removeGps(bytes: number[]) {
  try {
    const result = (() => {
      const tiff = h.requireValue(open(bytes));
      const requireValueResult = h.requireValue(ifd0(tiff));
      const [at, count] = requireValueResult;
      let found = undefined;
      for (const index of h.items(h.range(0, count))) {
        const entry = at + 2 + index * 12;
        if (tiff.u16(entry) === 0x8825) {
          found = [
            entry,
            h.integer(h.requireValue(h.ok_or(tiff.u32(entry + 8), "EXIF's GPS pointer is cut short"))),
          ];
          break;
        }
      }
      const nextEntry = found;
      if (nextEntry == null) return false;
      const [entry_at, gps_at] = nextEntry;
      return [at, count, gps_at, entry_at, tiff.big];
    })();
    if (result === false) return false;
    const at = result[0];
    const count = result[1];
    const gpsAt = result[2];
    const entryAt = result[3];
    const big = result[4];
    let zero = [];
    {
      const tiff = Object.assign(new Tiff(), {
        bytes,
        big,
      });
      const entries = tiff.u16(gpsAt);
      if (entries != null) {
        const nextEntries = h.integer(entries);
        const end = Math.min(h.saturating_add(gpsAt, 2 + nextEntries * 12 + 4), bytes.length);
        for (const item of h.items(h.range(0, nextEntries))) {
          const index = item;
          const entry = gpsAt + 2 + index * 12;
          const nextEntry = [tiff.u16(entry + 2), tiff.u32(entry + 4)] as const;
          if (!(nextEntry[0] != null && nextEntry[1] != null)) break;
          const [kind, items] = nextEntry;
          const size = h.saturating_mul(typeSize(kind), h.integer(items));
          let value15;
          let offset;
          if (size > 4 && ((value15 = tiff.u32(entry + 8)), value15 != null) && ((offset = value15), true)) {
            const nextOffset = h.integer(offset);
            const filterResult = h.filter(h.checked_add(nextOffset, size), (stop) => stop <= bytes.length);
            if (filterResult != null) {
              const stop = filterResult;
              zero.push([nextOffset, stop]);
            }
          }
        }
        zero.push([gpsAt, end]);
      }
    }
    for (const item of zero) {
      const [from, to] = item;
      bytes.fill(0, from, to);
    }
    const ifdEnd = at + 2 + count * 12 + 4;
    bytes.copyWithin(entryAt, entryAt + 12, ifdEnd);
    bytes.fill(0, ifdEnd - 12, ifdEnd);
    const newCount = Math.trunc(count - 1);
    const raw = big ? h.to_be_bytes(newCount, 2) : h.to_le_bytes(newCount, 2);
    bytes[at] = raw[0];
    bytes[at + 1] = raw[1];
    return true;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A TIFF block that holds only the rotation. */
export function rotationOnly(orientation: number) {
  const out: number[] = [];
  h.extend_from_slice(out, fileBytes.EXIF_HEADER);
  h.extend_from_slice(out, h.to_be_bytes(0x0112, 2));
  h.extend_from_slice(out, h.to_be_bytes(3, 2));
  h.extend_from_slice(out, h.to_be_bytes(1));
  h.extend_from_slice(out, h.to_be_bytes(orientation, 2));
  h.extend_from_slice(out, [0, 0, 0, 0, 0, 0]);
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
  bytes: number[] = [];
  big = false;

  u16(at: number) {
    try {
      const b = h.requireValue(h.get(this.bytes, h.range(at, h.requireValue(h.checked_add(at, 2)))));
      return this.big ? h.from_be_bytes([b[0], b[1]]) : h.from_le_bytes([b[0], b[1]]);
    } catch (error) {
      return h.propagate(error);
    }
  }

  u32(at: number) {
    try {
      const b = h.requireValue(h.get(this.bytes, h.range(at, h.requireValue(h.checked_add(at, 4)))));
      const array = [b[0], b[1], b[2], b[3]];
      return this.big ? h.from_be_bytes(array) : h.from_le_bytes(array);
    } catch (error) {
      return h.propagate(error);
    }
  }
}
