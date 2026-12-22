import { civilFromDays, daysFromCivil, twoDigits } from "../../kit/calendar";
import { parseInteger, splitOnce } from "../../kit/helpers";
export function civil(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const [days, rest] = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [year, month, day] = civilFromDays(days);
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

/** `2026-01-01T00:00:00.000Z`, as JavaScript's `toISOString` writes it. */
export function iso(ms: number) {
  const c = civil(ms);
  return `${String(c.year).padStart(4, "0")}-${twoDigits(c.month)}-${twoDigits(c.day)}T${twoDigits(c.hour)}:${twoDigits(c.minute)}:${twoDigits(c.second)}.${String(c.milli).padStart(3, "0")}Z`;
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
  return `${String(c.year).padStart(4, "0")}-${twoDigits(c.month)}-${twoDigits(c.day)} ${twoDigits(c.hour)}:${twoDigits(c.minute)}`;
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
