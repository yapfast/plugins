import { encodeUtf8 } from "@yapfast/sdk";
import { crc32 } from "../../kit/crc32";

function u16(out: number[], n: number) {
  out.push(n & 255, (n >>> 8) & 255);
}

function u32(out: number[], n: number) {
  u16(out, n);

  u16(out, n >>> 16);
}

/** A DOS date and time for a Unix time in milliseconds (UTC). */
export function dosTime(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const days = Math.trunc(secs / 86400);
  const rest = secs % 86_400;
  const z = days + 719_468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  if (year < 1980) return [0x21, 0];
  const date = (Math.trunc(year - 1980) << 9) | (Math.trunc(month) << 5) | Math.trunc(day);
  const time =
    (Math.trunc(Math.trunc(rest / 3600)) << 11) |
    (Math.trunc(Math.trunc((rest % 3600) / 60)) << 5) |
    Math.trunc(Math.trunc((rest % 60) / 2));
  return [date, time];
}

export class Zip {
  bytes: number[] = [];
  central: number[] = [];
  count = 0;
  date = 0;
  time = 0;

  constructor(ms: number) {
    [this.date, this.time] = dosTime(ms);
  }

  isEmpty() {
    return this.count === 0;
  }

  len() {
    return Math.trunc(this.count);
  }

  /** What the finished zip would weigh with one more file of `data` bytes named `name`. */
  sizeWith(name: string, data: number) {
    return this.bytes.length + this.central.length + 30 + 46 + 2 * encodeUtf8(name).length + data + 22;
  }

  add(name: string, data: number[] | Uint8Array) {
    const offset = this.bytes.length;
    const filename = encodeUtf8(name);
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
    for (const byte of filename) this.central.push(byte);
    for (const byte of filename) this.bytes.push(byte);
    for (const byte of data) this.bytes.push(byte);
    this.count++;
  }

  /** The finished file. */
  finish() {
    const out = this.bytes;
    const offset = out.length;
    for (const byte of this.central) out.push(byte);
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
