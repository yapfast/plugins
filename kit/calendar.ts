const DAY_MS = 86_400_000;

/** Days since 1970-01-01. setUTCFullYear also accepts years 0–99 literally. */
export function daysFromCivil(year: number, month: number, day: number) {
  const date = new Date(0);
  return date.setUTCFullYear(year, month - 1, day) / DAY_MS;
}

export function civilFromDays(days: number): [year: number, month: number, day: number] {
  const date = new Date(days * DAY_MS);
  return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Show the date only when the timeout ends on a different local day. */
export function timeoutEnd(until: number, now: number, offsetMinutes: number) {
  const offset = offsetMinutes * 60_000;
  const end = new Date(until + offset);
  const clock = twoDigits(end.getUTCHours()) + ":" + twoDigits(end.getUTCMinutes());
  if (Math.floor((until + offset) / DAY_MS) === Math.floor((now + offset) / DAY_MS)) return clock;
  return `${end.getUTCDate()} ${MONTHS[end.getUTCMonth()]} ${clock}`;
}

export function twoDigits(value: number) {
  return String(value).padStart(2, "0");
}

/** Discord's ISO 8601 time (`2026-11-20T10:00:00.123000+00:00`, `...Z`) as Unix milliseconds. */
export function parseDiscordTime(text: string) {
  const match =
    /^(\d+)-(\d+)-(\d+)[T ](\d+)(?::(\d+)(?::(\d+)(?:\.(\d*))?)?)?(?:[Zz]|([+-])(\d{2}):?(\d{2}))?$/.exec(
      text.trim(),
    );
  if (!match) return;
  const [
    ,
    year,
    month,
    day,
    hour,
    minute = "0",
    second = "0",
    fraction = "",
    sign,
    zoneHours = "0",
    zoneMinutes = "0",
  ] = match;
  const offset = (sign === "-" ? -1 : 1) * (Number(zoneHours) * 60 + Number(zoneMinutes));
  const days = daysFromCivil(Number(year), Number(month), Number(day));
  const seconds = days * 86400 + Number(hour) * 3600 + (Number(minute) - offset) * 60 + Number(second);
  return seconds * 1000 + Number(fraction.padEnd(3, "0").slice(0, 3));
}

/** Dates returned by Discord use the viewer's UTC offset, in minutes. */
export function localDateTime(at: number, offsetMinutes: number, twelve: boolean) {
  const date = new Date(Math.trunc(at / 1000) * 1000 + offsetMinutes * 60_000);
  const hours = date.getUTCHours();
  const hour = twelve ? hours % 12 || 12 : twoDigits(hours);
  const suffix = twelve ? (hours < 12 ? " AM" : " PM") : "";
  const label = MONTHS[date.getUTCMonth()] + " " + date.getUTCDate() + ", " + date.getUTCFullYear();
  return `${label}, ${hour}:${twoDigits(date.getUTCMinutes())}:${twoDigits(date.getUTCSeconds())}${suffix}`;
}
