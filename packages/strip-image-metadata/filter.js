import * as fileBytes from "../../kit/markers";
import * as h from "../../kit/helpers";
export function guess(name, content_type) {
  let lower = name.toLowerCase();
  let extension =
    h.map(h.rsplit_once(lower, "."), (arg1) => {
      let e = arg1[1];
      return e;
    }) ?? "";
  let content_type2 = content_type.toLowerCase();
  if (
    (() => {
      const value3 = extension;
      if (
        value3 === "jpg" ||
        value3 === "jpeg" ||
        value3 === "jpe" ||
        value3 === "jfif" ||
        value3 === "png" ||
        value3 === "apng" ||
        value3 === "webp" ||
        value3 === "gif"
      ) {
        return true;
      } else {
        return false;
      }
    })() ||
    (() => {
      const value4 = h.as_str(content_type2);
      if (
        value4 === "image/jpeg" ||
        value4 === "image/jpg" ||
        value4 === "image/png" ||
        value4 === "image/apng" ||
        value4 === "image/webp" ||
        value4 === "image/gif"
      ) {
        return true;
      } else {
        return false;
      }
    })()
  ) {
    return "Handled";
  }

  if (
    (() => {
      const value5 = extension;
      if (
        value5 === "heic" ||
        value5 === "heif" ||
        value5 === "hif" ||
        value5 === "avif" ||
        value5 === "tif" ||
        value5 === "tiff" ||
        value5 === "jxl" ||
        value5 === "dng" ||
        value5 === "cr2" ||
        value5 === "cr3" ||
        value5 === "nef" ||
        value5 === "arw" ||
        value5 === "orf" ||
        value5 === "rw2" ||
        value5 === "raf" ||
        value5 === "srw" ||
        value5 === "pef"
      ) {
        return true;
      } else {
        return false;
      }
    })() ||
    (() => {
      const value6 = h.as_str(content_type2);
      if (
        value6 === "image/heic" ||
        value6 === "image/heif" ||
        value6 === "image/avif" ||
        value6 === "image/tiff" ||
        value6 === "image/jxl" ||
        value6 === "image/x-adobe-dng"
      ) {
        return true;
      } else {
        return false;
      }
    })()
  ) {
    return "Unsupported";
  }

  return "Other";
}
export function be32(b) {
  return h.from_be_bytes([b[0], b[1], b[2], b[3]]);
}
export class Options {
  mode = "All";
  keep_orientation = false;
  keep_icc = false;
  trailing = false;
  static default_() {
    return Object.assign(new Options(), {
      mode: "All",
      keep_orientation: true,
      keep_icc: true,
      trailing: true,
    });
  }
}
export class Found {
  location = false;
  camera = false;
  thumbnail = false;
  xmp = false;
  iptc = false;
  text = false;
  other = false;
  trailing = false;
  $any() {
    return !h.equal(this, new Found());
  }
  $words() {
    let parts = [];
    if (this.location) {
      parts = h.append(parts, "location");
    }

    if (this.camera) {
      parts = h.append(parts, "camera and date");
    }

    if (this.thumbnail) {
      parts = h.append(parts, "a thumbnail");
    }

    if (this.xmp) {
      parts = h.append(parts, "XMP");
    }

    if (this.iptc) {
      parts = h.append(parts, "IPTC");
    }

    if (this.text) {
      parts = h.append(parts, "text");
    }

    if (this.trailing) {
      parts = h.append(parts, "data after the picture");
    }

    if (this.other) {
      parts = h.append(parts, "other hidden data");
    }

    {
      const value7 = h.len(parts);
      if (value7 === 0) {
        return "";
      } else if (value7 === 1) {
        return parts[0];
      } else {
        let n = value7;
        return `${parts.slice(0, n - 1).join(", ")} and ${parts[n - 1]}`;
      }
    }
  }
}
export class Kind {
  static sniff(head) {
    if (h.starts_with(head, [0xff, 0xd8, 0xff])) {
      return "Jpeg";
    } else {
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
      ) {
        return "Png";
      } else {
        if (
          h.len(head) >= 12 &&
          h.equal(head.slice(0, 4), fileBytes.RIFF) &&
          h.equal(head.slice(8, 12), fileBytes.WEBP)
        ) {
          return "Webp";
        } else {
          if (h.starts_with(head, fileBytes.GIF87a) || h.starts_with(head, fileBytes.GIF89a)) {
            return "Gif";
          } else {
            return undefined;
          }
        }
      }
    }
  }
}
