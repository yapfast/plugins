import { RIFF, WEBP, GIF87a, GIF89a } from "../../kit/markers";
import { from_be_bytes as fromBeBytes, starts_with as startsWith, equal } from "../../kit/helpers";

export function guess(name: string, contentType: string) {
  const lower = name.toLowerCase();
  const extension = lower.includes(".") ? lower.slice(lower.lastIndexOf(".") + 1) : "";
  const mime = contentType.toLowerCase();
  if (
    ["jpg", "jpeg", "jpe", "jfif", "png", "apng", "webp", "gif"].includes(extension) ||
    ["image/jpeg", "image/jpg", "image/png", "image/apng", "image/webp", "image/gif"].includes(mime)
  )
    return "Handled";
  if (
    [
      "heic",
      "heif",
      "hif",
      "avif",
      "tif",
      "tiff",
      "jxl",
      "dng",
      "cr2",
      "cr3",
      "nef",
      "arw",
      "orf",
      "rw2",
      "raf",
      "srw",
      "pef",
    ].includes(extension) ||
    ["image/heic", "image/heif", "image/avif", "image/tiff", "image/jxl", "image/x-adobe-dng"].includes(mime)
  )
    return "Unsupported";
  return "Other";
}

export function be32(b: number[]) {
  return fromBeBytes([b[0], b[1], b[2], b[3]]);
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
    return Object.values(this).some(Boolean);
  }

  /** In words, for a toast or the question: "location, camera and date and XMP". */
  words() {
    const parts = [];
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
    const len = parts.length;
    if (len === 0) return "";
    if (len === 1) return parts[0];
    const n = len;
    return `${parts.slice(0, n - 1).join(", ")} and ${parts[n - 1]}`;
  }
}

export class Kind {
  /** By the first bytes of the file, never by its name. */
  static sniff(head: number[] | Uint8Array) {
    if (startsWith(head, [0xff, 0xd8, 0xff])) return "Jpeg";
    if (
      startsWith(head, [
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
    if (head.length >= 12 && equal(head.slice(0, 4), RIFF) && equal(head.slice(8, 12), WEBP)) return "Webp";
    if (startsWith(head, GIF87a) || startsWith(head, GIF89a)) return "Gif";
  }
}
