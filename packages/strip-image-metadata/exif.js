import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
export function open(bytes) {
  let big1;
  {
    const value2 = h.get(bytes, h.range(0, 2));
    if (value2 != null && h.equal(value2, fileBytes.MM)) {
      big1 = true;
    } else if (value2 != null && h.equal(value2, fileBytes.II)) {
      big1 = false;
    } else {
      return h.error("EXIF has no byte order");
    }
  }
  let tiff = Object.assign(new Tiff(), { bytes: bytes, big: big1 });
  if (!h.equal(tiff.$u16(2), 42)) {
    return h.error("EXIF has no TIFF header");
  }

  return tiff;
}
export function type_size(kind) {
  const value3 = kind;
  if (value3 === 1 || value3 === 2 || value3 === 6 || value3 === 7) {
    return 1;
  } else if (value3 === 3 || value3 === 8) {
    return 2;
  } else if (value3 === 4 || value3 === 9 || value3 === 11 || value3 === 13) {
    return 4;
  } else if (
    value3 === 5 ||
    value3 === 10 ||
    value3 === 12 ||
    value3 === 16 ||
    value3 === 17 ||
    value3 === 18
  ) {
    return 8;
  } else {
    return 1;
  }
}
export function ifd0(tiff) {
  try {
    let at = h.integer(h.requireValue(h.ok_or(tiff.$u32(4), "EXIF has no first IFD")));
    let count = h.integer(h.requireValue(h.ok_or(tiff.$u16(at), "EXIF's first IFD is cut short")));
    let end = h.requireValue(h.ok_or(h.checked_add(at, 2 + count * 12 + 4), "EXIF's first IFD is too long"));
    if (end > h.len(tiff.bytes)) {
      return h.error("EXIF's first IFD is cut short");
    }

    return [at, count];
  } catch (error) {
    return h.propagate(error);
  }
}
export function unreadable() {
  return Object.assign(new Report(), { camera: true });
}
export function inspect(bytes) {
  try {
    let tiff = h.requireValue(open(bytes));
    let value4 = h.requireValue(ifd0(tiff));
    let at = value4[0];
    let count = value4[1];
    let report = new Report();
    let others = 0;
    for (const item5 of h.items(h.range(0, count))) {
      let index = item5;
      let entry = at + 2 + index * 12;
      {
        const value6 = tiff.$u16(entry);
        if (value6 != null && value6 === 0x8825) {
          report.gps = true;
        } else if (value6 != null && value6 === 0x0112) {
          if (h.equal(tiff.$u16(entry + 2), 3) && h.equal(tiff.$u32(entry + 4), 1)) {
            report.orientation = tiff.$u16(entry + 8);
          }
        } else {
          others += 1;
        }
      }
    }
    report.camera = others > 0;
    report.thumbnail = h.is_some_and(tiff.$u32(at + 2 + count * 12), (next) => !h.equal(next, 0));
    return report;
  } catch (error) {
    return h.propagate(error);
  }
}
export function remove_gps(bytes) {
  try {
    let value10 = (() => {
      let tiff = h.requireValue(open(bytes));
      let value7 = h.requireValue(ifd0(tiff));
      let at = value7[0];
      let count = value7[1];
      let found = undefined;
      for (const item8 of h.items(h.range(0, count))) {
        let index = item8;
        let entry = at + 2 + index * 12;
        if (h.equal(tiff.$u16(entry), 0x8825)) {
          found = [
            entry,
            h.integer(h.requireValue(h.ok_or(tiff.$u32(entry + 8), "EXIF's GPS pointer is cut short"))),
          ];
          break;
        }
      }
      let value9 = found;
      if (value9 == null) {
        return false;
      }
      let entry_at = value9[0];
      let gps_at = value9[1];
      return [at, count, gps_at, entry_at, tiff.big];
    })();
    if (value10 === false) return false;
    let at = value10[0];
    let count = value10[1];
    let gps_at = value10[2];
    let entry_at = value10[3];
    let big = value10[4];
    let zero = [];
    {
      let tiff = Object.assign(new Tiff(), { bytes: bytes, big: big });
      {
        let entries = tiff.$u16(gps_at);
        if (entries != null) {
          let entries12 = h.integer(entries);
          let end = Math.min(h.saturating_add(gps_at, 2 + entries12 * 12 + 4), h.len(bytes));
          for (const item13 of h.items(h.range(0, entries12))) {
            let index = item13;
            let entry = gps_at + 2 + index * 12;
            let value14 = [tiff.$u16(entry + 2), tiff.$u32(entry + 4)];
            if (!(value14[0] != null && value14[1] != null)) {
              break;
            }
            let kind = value14[0];
            let items = value14[1];
            let size = h.saturating_mul(type_size(kind), h.integer(items));
            {
              let value15;
              let offset;
              if (
                size > 4 &&
                ((value15 = tiff.$u32(entry + 8)), value15 != null) &&
                ((offset = value15), true)
              ) {
                let offset16 = h.integer(offset);
                {
                  let value17;
                  let stop;
                  if (
                    ((value17 = h.filter(h.checked_add(offset16, size), (stop) => stop <= h.len(bytes))),
                    value17 != null) &&
                    ((stop = value17), true)
                  ) {
                    zero = h.append(zero, [offset16, stop]);
                  }
                }
              }
            }
          }
          zero = h.append(zero, [gps_at, end]);
        }
      }
    }
    for (const item18 of h.items(zero)) {
      let from = item18[0];
      let to = item18[1];
      bytes.fill(0, from, to);
    }
    let ifd_end = at + 2 + count * 12 + 4;
    bytes.copyWithin(entry_at, entry_at + 12, ifd_end);
    bytes.fill(0, ifd_end - 12, ifd_end);
    let new_count = h.integer(count - 1);
    let raw19;
    if (big) {
      raw19 = h.to_be_bytes(new_count, 2);
    } else {
      raw19 = h.to_le_bytes(new_count, 2);
    }

    bytes[at] = raw19[0];
    bytes[at + 1] = raw19[1];
    return true;
  } catch (error) {
    return h.propagate(error);
  }
}
export function rotation_only(orientation) {
  let out = [];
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
  camera = false;
  thumbnail = false;
  orientation = undefined;
}
export class Tiff {
  bytes = [];
  big = false;
  $u16(at) {
    try {
      let b = h.requireValue(h.get(this.bytes, h.range(at, h.requireValue(h.checked_add(at, 2)))));
      return (() => {
        if (this.big) {
          return h.from_be_bytes([b[0], b[1]]);
        } else {
          return h.from_le_bytes([b[0], b[1]]);
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $u32(at) {
    try {
      let b = h.requireValue(h.get(this.bytes, h.range(at, h.requireValue(h.checked_add(at, 4)))));
      let array = [b[0], b[1], b[2], b[3]];
      return (() => {
        if (this.big) {
          return h.from_be_bytes(array);
        } else {
          return h.from_le_bytes(array);
        }
      })();
    } catch (error) {
      return h.propagate(error);
    }
  }
}
