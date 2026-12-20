import * as h from "../../kit/helpers";
const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  }
  return value;
});
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  return ~crc >>> 0;
}
function u16(out, n) {
  out.push(n & 255, (n >>> 8) & 255);
}
function u32(out, n) {
  u16(out, n);
  u16(out, n >>> 16);
}
export function dos_time(ms) {
  let secs = Math.trunc(ms / 1000);
  let days = h.integer(Math.trunc(secs / 86_400));
  let rest = secs % 86_400;
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month4;
  if (mp < 10) {
    month4 = mp + 3;
  } else {
    month4 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month4 <= 2);
  if (year < 1980) {
    return [0x21, 0];
  }

  let date = (h.integer(year - 1980) << 9) | (h.integer(month4) << 5) | h.integer(day);
  let time =
    (h.integer(Math.trunc(rest / 3600)) << 11) |
    (h.integer(Math.trunc((rest % 3600) / 60)) << 5) |
    h.integer(Math.trunc((rest % 60) / 2));
  return [date, time];
}
export class Zip {
  bytes = [];
  central = [];
  count = 0;
  date = 0;
  time = 0;
  static new_(ms) {
    let value5 = dos_time(ms);
    let date = value5[0];
    let time = value5[1];
    return Object.assign(new Zip(), { date: date, time: time });
  }
  $is_empty() {
    return h.equal(this.count, 0);
  }
  $len() {
    return h.integer(this.count);
  }
  $size_with(name, data) {
    return h.len(this.bytes) + h.len(this.central) + 30 + 46 + 2 * h.as_bytes(name).length + data + 22;
  }
  $add(name, data) {
    const offset = this.bytes.length;
    const filename = h.as_bytes(name);
    const crc = crc32(data);
    u32(this.bytes, 0x04034b50);
    u32(this.central, 0x02014b50);
    u16(this.central, 20); // version made by
    for (const out of [this.bytes, this.central]) {
      u16(out, 20);
      u16(out, 0x0800); // UTF-8 filenames
      u16(out, 0); // stored
      u16(out, this.time);
      u16(out, this.date);
      u32(out, crc);
      u32(out, data.length);
      u32(out, data.length);
      u16(out, filename.length);
      u16(out, 0);
    }
    u16(this.central, 0); // comment
    u16(this.central, 0); // disk
    u16(this.central, 0); // internal attributes
    u32(this.central, 0); // external attributes
    u32(this.central, offset);
    h.extend_from_slice(this.central, filename);
    h.extend_from_slice(this.bytes, filename);
    h.extend_from_slice(this.bytes, data);
    this.count++;
  }
  $finish() {
    const out = this.bytes;
    const offset = out.length;
    h.extend_from_slice(out, this.central);
    u32(out, 0x06054b50);
    u32(out, 0);
    u16(out, this.count);
    u16(out, this.count);
    u32(out, this.central.length);
    u32(out, offset);
    u16(out, 0);
    return out;
  }
}
