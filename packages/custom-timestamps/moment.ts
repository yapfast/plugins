import { civilFromDays } from "../../kit/calendar";
import { modulo } from "../../kit/helpers";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const TOKENS = [
  "YYYY",
  "MMMM",
  "dddd",
  "MMM",
  "ddd",
  "YY",
  "MM",
  "Do",
  "DD",
  "HH",
  "hh",
  "mm",
  "ss",
  "M",
  "D",
  "H",
  "h",
  "m",
  "s",
  "A",
  "a",
];

/** Year, month (1-12), day (1-31), weekday (0 = Sunday) of a count of days since 1970-01-01. */
export function civil(days: number) {
  const weekday = Math.trunc(modulo(days + 4, 7));
  const [year, month, day] = civilFromDays(days);
  return [year, Math.trunc(month), day, weekday];
}

export function ordinal(day: number) {
  const tens = day % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th");
  return `${day}${suffix}`;
}

export function format(localSecs: number, pattern: string) {
  const [year, month, day, weekday] = civil(Math.floor(localSecs / 86400));
  const time = ((localSecs % 86400) + 86400) % 86400;
  const hour = Math.floor(time / 3600),
    minute = Math.floor(time / 60) % 60,
    second = time % 60;
  const twelve = hour % 12 || 12;
  const two = (n: number) => String(n).padStart(2, "0");
  const values: Record<string, string | number> = {
    YYYY: String(year).padStart(4, "0"),
    YY: two(((year % 100) + 100) % 100),
    MMMM: MONTHS[month - 1],
    MMM: MONTHS[month - 1].slice(0, 3),
    MM: two(month),
    M: month,
    Do: ordinal(day),
    DD: two(day),
    D: day,
    dddd: DAYS[weekday],
    ddd: DAYS[weekday].slice(0, 3),
    HH: two(hour),
    H: hour,
    hh: two(twelve),
    h: twelve,
    mm: two(minute),
    m: minute,
    ss: two(second),
    s: second,
    A: hour < 12 ? "AM" : "PM",
    a: hour < 12 ? "am" : "pm",
  };
  let out = "";
  for (let at = 0; at < pattern.length; ) {
    if (pattern[at] === "[") {
      const end = pattern.indexOf("]", at + 1);
      if (end < 0) return out + pattern.slice(at + 1);
      out += pattern.slice(at + 1, end);
      at = end + 1;
      continue;
    }
    const token = TOKENS.find((key) => pattern.startsWith(key, at));
    if (!token) {
      out += pattern[at++];
      continue;
    }
    out += values[token];
    at += token.length;
  }
  return out;
}
