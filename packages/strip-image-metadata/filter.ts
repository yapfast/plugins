import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";

export function guess(name: string, contentType: string) {
  const lower = name.toLowerCase();
  const extension = h.map(h.rsplit_once(lower, "."), (item) => item[1]) ?? "";
  const nextContentType = contentType.toLowerCase();
  if (
    !!(
      extension === "jpg" ||
      extension === "jpeg" ||
      extension === "jpe" ||
      extension === "jfif" ||
      extension === "png" ||
      extension === "apng" ||
      extension === "webp" ||
      extension === "gif"
    ) ||
    nextContentType === "image/jpeg" ||
    nextContentType === "image/jpg" ||
    nextContentType === "image/png" ||
    nextContentType === "image/apng" ||
    nextContentType === "image/webp" ||
    nextContentType === "image/gif"
  )
    return "Handled";
  if (
    !!(
      extension === "heic" ||
      extension === "heif" ||
      extension === "hif" ||
      extension === "avif" ||
      extension === "tif" ||
      extension === "tiff" ||
      extension === "jxl" ||
      extension === "dng" ||
      extension === "cr2" ||
      extension === "cr3" ||
      extension === "nef" ||
      extension === "arw" ||
      extension === "orf" ||
      extension === "rw2" ||
      extension === "raf" ||
      extension === "srw" ||
      extension === "pef"
    ) ||
    nextContentType === "image/heic" ||
    nextContentType === "image/heif" ||
    nextContentType === "image/avif" ||
    nextContentType === "image/tiff" ||
    nextContentType === "image/jxl" ||
    nextContentType === "image/x-adobe-dng"
  )
    return "Unsupported";
  return "Other";
}

export function be32(b: number[]) {
  return h.from_be_bytes([b[0], b[1], b[2], b[3]]);
}

export class Options {
  mode = "All";

  /** Leave a JPEG's rotation, which turns the picture the right way up. */
  keep_orientation = false;

  /** Leave the colour profile, which the colours need. */
  keep_icc = false;

  /** Take out what follows the picture's last byte (a motion photo's video). */
  trailing = false;

  static defaults() {
    return Object.assign(new Options(), {
      mode: "All",
      keep_orientation: true,
      keep_icc: true,
      trailing: true,
    });
  }
}

export class Found {
  /** Where it was taken: GPS, and the place names a photo editor writes. */
  location = false;

  /** What took it and when: the rest of EXIF, a PNG's time stamp. */
  camera = false;

  /** A little copy of the picture inside the metadata. */
  thumbnail = false;
  xmp = false;
  iptc = false;

  /** Comments and text chunks: what a program or a person wrote in it. */
  text = false;

  /** Anything else that is not the picture: private chunks, maker data, a second picture. */
  other = false;

  /** Bytes after the picture's end. */
  trailing = false;

  any() {
    return !h.equal(this, new Found());
  }

  /** In words, for a toast or the question: "location, camera and date and XMP". */
  words() {
    let parts = [];
    if (this.location) {
      parts.push("location");
    }
    if (this.camera) {
      parts.push("camera and date");
    }
    if (this.thumbnail) {
      parts.push("a thumbnail");
    }
    if (this.xmp) {
      parts.push("XMP");
    }
    if (this.iptc) {
      parts.push("IPTC");
    }
    if (this.text) {
      parts.push("text");
    }
    if (this.trailing) {
      parts.push("data after the picture");
    }
    if (this.other) {
      parts.push("other hidden data");
    }
    const lenResult = parts.length;
    if (lenResult === 0) return "";
    if (lenResult === 1) return parts[0];
    const n = lenResult;
    return `${parts.slice(0, n - 1).join(", ")} and ${parts[n - 1]}`;
  }
}

export class Kind {
  /** By the first bytes of the file, never by its name. */
  static sniff(head: number[]) {
    if (h.starts_with(head, [0xff, 0xd8, 0xff])) return "Jpeg";
    if (
      h.starts_with(head, [
        0x89,
        "P".charCodeAt(0),
        "N".charCodeAt(0),
        "G".charCodeAt(0),
        0x0d,
        0x0a,
        0x1a,
        0x0a,
      ])
    )
      return "Png";
    if (
      head.length >= 12 &&
      h.equal(head.slice(0, 4), fileBytes.RIFF) &&
      h.equal(head.slice(8, 12), fileBytes.WEBP)
    )
      return "Webp";
    if (h.starts_with(head, fileBytes.GIF87a) || h.starts_with(head, fileBytes.GIF89a)) return "Gif";
  }
}
