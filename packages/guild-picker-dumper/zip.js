import * as h from "../../kit/helpers";
export function crc_table() {
  let table = Array.from({ length: 256 }, () => 0);
  for (const item1 of h.items(h.iter(table).enumerate())) {
    let n = item1[0];
    let entry = item1[1];
    let c = h.integer(n);
    for (const item2 of h.items(h.range(0, 8))) {
      c = (() => {
        if (!h.equal(c & 1, 0)) {
          return 0xedb8_8320 ^ (c >> 1);
        } else {
          return c >> 1;
        }
      })();
    }
    entry = c;
  }
  return table;
}
export function crc32(bytes) {
  let table = crc_table();
  let crc = 0xffff_ffff;
  for (const item3 of h.items(bytes)) {
    let byte = item3;
    crc = table[h.integer((crc ^ Number(byte)) & 0xff)] ^ (crc >> 8);
  }
  return !crc;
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
    return h.len(this.bytes) + h.len(this.central) + 30 + 46 + 2 * h.len(name) + data + 22;
  }
  $add(name, data) {
    let crc = crc32(data);
    let offset = h.integer(h.len(this.bytes));
    let size = h.integer(h.len(data));
    let name_bytes = h.as_bytes(name);
    let flags = 0x0800;
    let local = [];
    h.extend_from_slice(local, h.to_le_bytes(0x0403_4b50));
    h.extend_from_slice(local, h.to_le_bytes(20));
    h.extend_from_slice(local, h.to_le_bytes(flags));
    h.extend_from_slice(local, h.to_le_bytes(0));
    h.extend_from_slice(local, h.to_le_bytes(this.time));
    h.extend_from_slice(local, h.to_le_bytes(this.date));
    h.extend_from_slice(local, h.to_le_bytes(crc));
    h.extend_from_slice(local, h.to_le_bytes(size));
    h.extend_from_slice(local, h.to_le_bytes(size));
    h.extend_from_slice(local, h.to_le_bytes(h.integer(h.len(name_bytes))));
    h.extend_from_slice(local, h.to_le_bytes(0));
    h.extend_from_slice(local, name_bytes);
    h.extend_from_slice(this.bytes, local);
    h.extend_from_slice(this.bytes, data);
    let c = this.central;
    h.extend_from_slice(c, h.to_le_bytes(0x0201_4b50));
    h.extend_from_slice(c, h.to_le_bytes(20));
    h.extend_from_slice(c, h.to_le_bytes(20));
    h.extend_from_slice(c, h.to_le_bytes(flags));
    h.extend_from_slice(c, h.to_le_bytes(0));
    h.extend_from_slice(c, h.to_le_bytes(this.time));
    h.extend_from_slice(c, h.to_le_bytes(this.date));
    h.extend_from_slice(c, h.to_le_bytes(crc));
    h.extend_from_slice(c, h.to_le_bytes(size));
    h.extend_from_slice(c, h.to_le_bytes(size));
    h.extend_from_slice(c, h.to_le_bytes(h.integer(h.len(name_bytes))));
    h.extend_from_slice(
      c,
      Array.from({ length: 8 }, () => 0),
    );
    h.extend_from_slice(c, h.to_le_bytes(0));
    h.extend_from_slice(c, h.to_le_bytes(offset));
    h.extend_from_slice(c, name_bytes);
    this.count += 1;
  }
  $finish() {
    let out = this.bytes;
    let at = h.integer(h.len(out));
    h.extend_from_slice(out, this.central);
    h.extend_from_slice(out, h.to_le_bytes(0x0605_4b50));
    h.extend_from_slice(
      out,
      Array.from({ length: 4 }, () => 0),
    );
    h.extend_from_slice(out, h.to_le_bytes(this.count));
    h.extend_from_slice(out, h.to_le_bytes(this.count));
    h.extend_from_slice(out, h.to_le_bytes(h.integer(h.len(this.central))));
    h.extend_from_slice(out, h.to_le_bytes(at));
    h.extend_from_slice(out, h.to_le_bytes(0));
    return out;
  }
}
