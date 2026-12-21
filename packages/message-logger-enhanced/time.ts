import {
  div_euclid as floorDivide,
  format,
  parse as parseInteger,
  split_once as splitOnce,
} from "../../kit/helpers";

/** Howard Hinnant's civil-from-days. */
export function civil(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const [days, rest] = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const z = Math.trunc(days) + 719_468;
  const era = floorDivide(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  const year = yoe + era * 400 + Number(month <= 2);
  return {
    year,
    month,
    day,
    hour: Math.trunc(rest / 3600),
    minute: Math.trunc((rest % 3600) / 60),
    second: Math.trunc(rest % 60),
    milli: Math.trunc(ms % 1000),
  } satisfies Civil;
}

/** Days since 1970-01-01 of a calendar date (Hinnant's days-from-civil). */
export function daysFromCivil(year: number, month: number, day: number) {
  const y = year - Number(month <= 2);
  const era = floorDivide(y, 400);
  const yoe = y - era * 400;
  const mp = Number(month > 2 ? month - 3 : month + 9);
  const doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

/** `2026-01-01T00:00:00.000Z`, as JavaScript's `toISOString` writes it. */
export function iso(ms: number) {
  const c = civil(ms);
  return `${format(c.year, "04")}-${format(c.month, "02")}-${format(c.day, "02")}T${format(c.hour, "02")}:${format(c.minute, "02")}:${format(c.second, "02")}.${format(c.milli, "03")}Z`;
}

/** Unix milliseconds of an ISO 8601 timestamp (`2026-01-01`, a date and a time with or without fractions, `Z` or a `+hh:mm` offset), or of a `YYYY/MM/DD` date. `undefined` for anything else or before 1970. */
export function parseIso(text: string) {
  const [date, time] = splitOnce(text.trim(), ["T", " "]) ?? [text.trim()];
  const [y, m = "1", d = "1", ...extra] = date.split(/[-/]/);
  const year = parseInteger(y),
    month = parseInteger(m),
    day = parseInteger(d);
  if (
    extra.length ||
    year == null ||
    month == null ||
    day == null ||
    year < 1970 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  )
    return;
  let seconds = daysFromCivil(year, month, day) * 86400;
  if (time == null) return seconds * 1000;
  const zone = time.search(/[Zz+-]/);
  const clock = zone < 0 ? time : time.slice(0, zone);
  const offset = zone < 0 ? "" : time.slice(zone);
  const [whole, fraction = ""] = clock.split(".");
  const [hoursPart, minutesPart = "0", secondsPart = "0"] = whole.split(":");
  const hour = parseInteger(hoursPart),
    minute = parseInteger(minutesPart),
    second = parseInteger(secondsPart);
  if (hour == null || minute == null || second == null || hour > 24 || minute > 59 || second > 60) return;
  seconds += hour * 3600 + minute * 60 + second;
  const milli = parseInteger(fraction.slice(0, 3).padEnd(3, "0"));
  if (milli == null) return;
  if (offset.startsWith("+") || offset.startsWith("-")) {
    const [hh, mm = "0"] = offset.slice(1).split(":");
    const hours = parseInteger(hh),
      minutes = parseInteger(mm);
    if (hours == null || minutes == null) return;
    seconds -= (offset[0] === "+" ? 1 : -1) * (hours * 3600 + minutes * 60);
  }
  return seconds * 1000 + milli;
}

/** `YYYY-MM-DD HH:MM` at `offset_minutes` east of UTC. */
export function localText(ms: number, offsetMinutes: number) {
  const shifted = Math.trunc(Math.max(Math.trunc(ms) + offsetMinutes * 60_000, 0));
  const c = civil(shifted);
  return `${format(c.year, "04")}-${format(c.month, "02")}-${format(c.day, "02")} ${format(c.hour, "02")}:${format(c.minute, "02")}`;
}

export interface Civil {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  milli: number;
}
