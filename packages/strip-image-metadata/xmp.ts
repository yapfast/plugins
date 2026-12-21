import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";

export function isName(byte: number) {
  return (
    h.is_ascii_alphanumeric(byte) ||
    !!(
      byte === "_".charCodeAt(0) ||
      byte === ":".charCodeAt(0) ||
      byte === ".".charCodeAt(0) ||
      byte === "-".charCodeAt(0)
    )
  );
}

/** Whether a property is about where the picture was taken: GPS (`exif:GPSLatitude`, a drone's `drone-dji:GpsLongitude`) or the place names a photo editor writes. */
export function isLocation(name: string) {
  const local = h.rsplit(name, ":").next() ?? name;
  return (
    h.starts_with(local, "GPS") ||
    h.starts_with(local, "Gps") ||
    !!(
      local === "City" ||
      local === "State" ||
      local === "Country" ||
      local === "CountryCode" ||
      local === "Location" ||
      local === "Sublocation" ||
      local === "SubLocation" ||
      local === "ProvinceState" ||
      local === "CountryName" ||
      local === "LocationShown" ||
      local === "LocationCreated"
    )
  );
}

export function blankPart(
  bytes: number[],
  start: number,
  end: number | undefined,
  edit: (part: number[]) => boolean,
) {
  const part = bytes.slice(start, end);
  if (!edit(part)) return false;
  for (let i = 0; i < part.length; i++) bytes[start + i] = part[i];
  return true;
}

/** Blanks, with spaces, every attribute and element of XMP text whose name `matches`. The packet's length stays, as XMP allows padding. Whether any went. */
export function blank(xmp: number[], matches: (name: string) => boolean) {
  let changed = false;
  let at = 0;
  while (at < xmp.length) {
    const nextAt = xmp[at];
    if (nextAt === "<".charCodeAt(0)) {
      const start = at + 1;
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
      while (end < xmp.length && isName(xmp[end])) {
        end += 1;
      }
      const name = h.from_utf8_lossy(xmp.slice(start, end));
      if (name.length !== 0 && matches(name)) {
        const close = `</${name}>`;
        const tagEnd = h.map(
          h.position(h.iter(xmp.slice(end)), (b) => b === ">".charCodeAt(0)),
          (p) => end + p,
        );
        let stop;
        if (tagEnd != null && tagEnd > 0 && xmp[tagEnd - 1] === "/".charCodeAt(0)) {
          stop = tagEnd + 1;
        } else if (tagEnd != null) {
          stop =
            h.map(find(xmp.slice(tagEnd), Array.from(h.as_bytes(close))), (p) => tagEnd + p + close.length) ??
            tagEnd + 1;
        } else {
          stop = undefined;
        }
        const nextStop = stop;
        if (nextStop != null) {
          xmp.fill(" ".charCodeAt(0), at, nextStop);
          changed = true;
          at = nextStop;
          continue;
        }
      }
      const mapResult = h.map(
        h.position(h.iter(xmp.slice(end)), (b) => b === ">".charCodeAt(0)),
        (p) => end + p,
      );
      if (mapResult == null) break;
      const gt = mapResult;
      let cursor = end;
      while (cursor < gt) {
        if (!h.is_ascii_whitespace(xmp[cursor])) {
          cursor += 1;
          continue;
        }
        const nameStart = cursor + 1;
        let nameEnd = nameStart;
        while (nameEnd < gt && isName(xmp[nameEnd])) {
          nameEnd += 1;
        }
        if (nameEnd === nameStart || !h.equal(h.get(xmp, nameEnd), "=".charCodeAt(0))) {
          cursor += 1;
          continue;
        }
        const quote = h.filter(
          h.get(xmp, nameEnd + 1),
          (q) => h.equal(q, '"'.charCodeAt(0)) || h.equal(q, "'".charCodeAt(0)),
        );
        if (quote == null) {
          cursor = nameEnd;
          continue;
        }
        const valueEnd = h.map(
          h.position(h.iter(xmp.slice(nameEnd + 2)), (b) => b === quote),
          (p) => nameEnd + 2 + p,
        );
        if (valueEnd == null) break;
        const attribute = h.from_utf8_lossy(xmp.slice(nameStart, nameEnd));
        if (matches(attribute)) {
          xmp.fill(" ".charCodeAt(0), nameStart, valueEnd + 1);
          changed = true;
        }
        cursor = valueEnd + 1;
      }
      at = gt + 1;
    } else {
      at += 1;
    }
  }
  return changed;
}

export function find(haystack: number[], needle: number[]) {
  if (needle.length === 0 || haystack.length < needle.length) return;
  return h.position(h.windows(haystack, needle.length), (window) => h.equal(window, needle));
}

/** Whether XMP text holds any location property, without changing it. */
export function hasLocation(xmp: number[]) {
  const copy = h.clone(xmp);
  return blank(copy, isLocation);
}

/** Blanks the place names in a Photoshop resource block's IPTC data (the city, sub-location, state, country name and code, and the content location): each with spaces of its own length. Whether any was there. */
export function blankIptcPlaces(block: number[]) {
  let changed = false;
  let at = 0;
  while (at + 12 <= block.length && h.equal(block.slice(at, at + 4), fileBytes.RESOURCE_BLOCK)) {
    const id = h.from_be_bytes([block[at + 4], block[at + 5]]);
    const nameLen = Math.trunc(block[at + 6]);
    let cursor = at + 7 + nameLen;
    if ((1 + nameLen) % 2 === 1) {
      cursor += 1;
    }
    if (cursor + 4 > block.length) break;
    const size = h.integer(
      h.from_be_bytes([block[cursor], block[cursor + 1], block[cursor + 2], block[cursor + 3]]),
    );
    const data = cursor + 4;
    const filterResult = h.filter(h.checked_add(data, size), (end) => end <= block.length);
    if (filterResult == null) break;
    const end = filterResult;
    if (id === 0x0404) {
      changed = blankPart(block, data, end, blankIptcDatasets) || changed;
    }
    at = end + (size % 2);
  }
  return changed;
}

export function blankIptcDatasets(iptc: number[]) {
  let changed = false;
  let at = 0;
  while (at + 5 <= iptc.length && iptc[at] === 0x1c) {
    const record = iptc[at + 1];
    const dataset = iptc[at + 2];
    const size = h.from_be_bytes([iptc[at + 3], iptc[at + 4]]);
    if ((size & 0x8000) !== 0) break;
    const end = at + 5 + h.integer(size);
    if (end > iptc.length) break;
    if (
      record === 2 &&
      !!(
        dataset === 26 ||
        dataset === 27 ||
        dataset === 90 ||
        dataset === 92 ||
        dataset === 95 ||
        dataset === 100 ||
        dataset === 101
      ) &&
      iptc.slice(at + 5, end).some((byte) => byte !== " ".charCodeAt(0))
    ) {
      iptc.fill(" ".charCodeAt(0), at + 5, end);
      changed = true;
    }
    at = end;
  }
  return changed;
}
