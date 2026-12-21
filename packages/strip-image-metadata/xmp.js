import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
export function is_name(byte) {
  return (
    h.is_ascii_alphanumeric(byte) ||
    (() => {
      const value1 = byte;
      if (
        value1 === "_".charCodeAt(0) ||
        value1 === ":".charCodeAt(0) ||
        value1 === ".".charCodeAt(0) ||
        value1 === "-".charCodeAt(0)
      ) {
        return true;
      } else {
        return false;
      }
    })()
  );
}
export function is_location(name) {
  let local = h.rsplit(name, ":").next() ?? name;
  return (
    h.starts_with(local, "GPS") ||
    h.starts_with(local, "Gps") ||
    (() => {
      const value2 = local;
      if (
        value2 === "City" ||
        value2 === "State" ||
        value2 === "Country" ||
        value2 === "CountryCode" ||
        value2 === "Location" ||
        value2 === "Sublocation" ||
        value2 === "SubLocation" ||
        value2 === "ProvinceState" ||
        value2 === "CountryName" ||
        value2 === "LocationShown" ||
        value2 === "LocationCreated"
      ) {
        return true;
      } else {
        return false;
      }
    })()
  );
}
export function blankPart(bytes, start, end, edit) {
  const part = bytes.slice(start, end);
  if (!edit(part)) return false;
  for (let i = 0; i < part.length; i++) bytes[start + i] = part[i];
  return true;
}
export function blank(xmp, matches) {
  let any = false;
  let at = 0;
  while (at < h.len(xmp)) {
    const value3 = xmp[at];
    if (value3 === "<".charCodeAt(0)) {
      let start = at + 1;
      if (
        h.is_some_and(
          h.get(xmp, start),
          (b) =>
            h.equal(b, "/".charCodeAt(0)) || h.equal(b, "?".charCodeAt(0)) || h.equal(b, "!".charCodeAt(0)),
        )
      ) {
        at += 1;
        continue;
      }

      let end = start;
      while (end < h.len(xmp) && is_name(xmp[end])) {
        end += 1;
      }

      let name = h.from_utf8_lossy(xmp.slice(start, end));
      if (!h.is_empty(name) && matches(name)) {
        let close = `</${name}>`;
        let tag_end = h.map(
          h.position(h.iter(xmp.slice(end, undefined)), (b) => h.equal(b, ">".charCodeAt(0))),
          (p) => end + p,
        );
        let stop4;
        {
          const value5 = tag_end;
          if (
            value5 != null &&
            (() => {
              let gt = value5;
              return gt > 0 && h.equal(xmp[gt - 1], "/".charCodeAt(0));
            })()
          ) {
            let gt = value5;
            stop4 = gt + 1;
          } else if (value5 != null) {
            let gt = value5;
            stop4 =
              h.map(find(xmp.slice(gt, undefined), h.as_bytes(close)), (p) => gt + p + h.len(close)) ??
              gt + 1;
          } else if (value5 == null) {
            stop4 = undefined;
          }
        }
        {
          let stop7 = stop4;
          if (stop7 != null) {
            xmp.fill(" ".charCodeAt(0), at, stop7);
            any = true;
            at = stop7;
            continue;
          }
        }
      }

      let value8 = h.map(
        h.position(h.iter(xmp.slice(end, undefined)), (b) => h.equal(b, ">".charCodeAt(0))),
        (p) => end + p,
      );
      if (!(value8 != null)) {
        break;
      }
      let gt = value8;
      let cursor = end;
      while (cursor < gt) {
        if (!h.is_ascii_whitespace(xmp[cursor])) {
          cursor += 1;
          continue;
        }

        let name_start = cursor + 1;
        let name_end = name_start;
        while (name_end < gt && is_name(xmp[name_end])) {
          name_end += 1;
        }

        if (h.equal(name_end, name_start) || !h.equal(h.get(xmp, name_end), "=".charCodeAt(0))) {
          cursor += 1;
          continue;
        }

        let quote = h.filter(
          h.get(xmp, name_end + 1),
          (q) => h.equal(q, '"'.charCodeAt(0)) || h.equal(q, "'".charCodeAt(0)),
        );
        let value9 = quote;
        if (!(value9 != null)) {
          cursor = name_end;
          continue;
        }
        let quote10 = value9;
        let value_end = h.map(
          h.position(h.iter(xmp.slice(name_end + 2, undefined)), (b) => h.equal(b, quote10)),
          (p) => name_end + 2 + p,
        );
        let value11 = value_end;
        if (!(value11 != null)) {
          break;
        }
        let value_end12 = value11;
        let attribute = h.from_utf8_lossy(xmp.slice(name_start, name_end));
        if (matches(attribute)) {
          xmp.fill(" ".charCodeAt(0), name_start, value_end12 + 1);
          any = true;
        }

        cursor = value_end12 + 1;
      }

      at = gt + 1;
    } else {
      at += 1;
    }
  }

  return any;
}
export function find(haystack, needle) {
  if (h.is_empty(needle) || h.len(haystack) < h.len(needle)) {
    return undefined;
  }

  return h.position(h.windows(haystack, h.len(needle)), (window) => h.equal(window, needle));
}
export function has_location(xmp) {
  let copy = h.clone(xmp);
  return blank(copy, is_location);
}
export function blank_iptc_places(block) {
  let any = false;
  let at = 0;
  while (at + 12 <= h.len(block) && h.equal(block.slice(at, at + 4), fileBytes.RESOURCE_BLOCK)) {
    let id = h.from_be_bytes([block[at + 4], block[at + 5]]);
    let name_len = h.integer(block[at + 6]);
    let cursor = at + 7 + name_len;
    if (h.equal((1 + name_len) % 2, 1)) {
      cursor += 1;
    }

    if (cursor + 4 > h.len(block)) {
      break;
    }

    let size = h.integer(
      h.from_be_bytes([block[cursor], block[cursor + 1], block[cursor + 2], block[cursor + 3]]),
    );
    let data = cursor + 4;
    let value13 = h.filter(h.checked_add(data, size), (end) => end <= h.len(block));
    if (!(value13 != null)) {
      break;
    }
    let end = value13;
    if (h.equal(id, 0x0404)) {
      any |= blankPart(block, data, end, blank_iptc_datasets);
    }

    at = end + (size % 2);
  }

  return any;
}
export function blank_iptc_datasets(iptc) {
  let any = false;
  let at = 0;
  while (at + 5 <= h.len(iptc) && h.equal(iptc[at], 0x1c)) {
    let record = iptc[at + 1];
    let dataset = iptc[at + 2];
    let size = h.from_be_bytes([iptc[at + 3], iptc[at + 4]]);
    if (!h.equal(size & 0x8000, 0)) {
      break;
    }

    let end = at + 5 + h.integer(size);
    if (end > h.len(iptc)) {
      break;
    }

    if (
      h.equal(record, 2) &&
      (() => {
        const value14 = dataset;
        if (
          value14 === 26 ||
          value14 === 27 ||
          value14 === 90 ||
          value14 === 92 ||
          value14 === 95 ||
          value14 === 100 ||
          value14 === 101
        ) {
          return true;
        } else {
          return false;
        }
      })() &&
      h.any(h.iter(iptc.slice(at + 5, end)), (byte) => !h.equal(byte, " ".charCodeAt(0)))
    ) {
      iptc.fill(" ".charCodeAt(0), at + 5, end);
      any = true;
    }

    at = end;
  }

  return any;
}
