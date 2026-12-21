import * as h from "../../kit/helpers";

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
  const weekday = Math.trunc(h.rem_euclid(days + 4, 7));
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const dayOfEra = h.rem_euclid(z, 146_097);
  const yearOfEra = Math.trunc(
    (dayOfEra -
      Math.trunc(dayOfEra / 1460) +
      Math.trunc(dayOfEra / 36_524) -
      Math.trunc(dayOfEra / 146_096)) /
      365,
  );
  const dayOfYear = dayOfEra - (365 * yearOfEra + Math.trunc(yearOfEra / 4) - Math.trunc(yearOfEra / 100));
  const mp = Math.trunc((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yearOfEra + era * 400 + Number(month <= 2);
  return [year, Math.trunc(month), day, weekday];
}

export function ordinal(day: number) {
  let suffix;
  const entry = [day % 10, day % 100] as const;
  if (entry[1] >= 11 && entry[1] <= 13) {
    suffix = "th";
  } else if (entry[0] === 1) {
    suffix = "st";
  } else if (entry[0] === 2) {
    suffix = "nd";
  } else if (entry[0] === 3) {
    suffix = "rd";
  } else {
    suffix = "th";
  }
  return `${day}${suffix}`;
}

/** `pattern` at `local_secs` (seconds since 1970 in the wall-clock of the zone shown). */
export function format(localSecs: number, pattern: string) {
  const civilResult = civil(h.div_euclid(localSecs, 86_400));
  const year = civilResult[0];
  const month = civilResult[1];
  const day = civilResult[2];
  const weekday = civilResult[3];
  const inDay = h.rem_euclid(localSecs, 86_400);
  const entry = [Math.trunc(inDay / 3600), Math.trunc((inDay % 3600) / 60), inDay % 60] as const;
  const hour = entry[0];
  const minute = entry[1];
  const second = entry[2];
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  let out = "";
  let rest = pattern;
  while (rest.length !== 0) {
    const inner = h.strip_prefix(rest, "[");
    if (inner != null) {
      const end = h.find(inner, "]") ?? h.len(inner);
      out += inner.slice(0, end);
      rest = h.get(inner, h.range(end + 1, undefined)) ?? "";
      continue;
    }
    const findResult = TOKENS.find((token) => h.starts_with(rest, token));
    if (findResult == null) {
      const chars = h.chars(rest);
      out = h.extended(out, chars.next());
      rest = h.as_str(chars);
      continue;
    }
    const token = findResult;
    if (token === "YYYY") {
      out += `${h.format(year, "04")}`;
    } else if (token === "YY") {
      out += `${h.format(h.rem_euclid(year, 100), "02")}`;
    } else if (token === "MMMM") {
      out += MONTHS[month - 1];
    } else if (token === "MMM") {
      out += MONTHS[month - 1].slice(0, 3);
    } else if (token === "MM") {
      out += `${h.format(month, "02")}`;
    } else if (token === "M") {
      out += h.to_string(month);
    } else if (token === "Do") {
      out += ordinal(day);
    } else if (token === "DD") {
      out += `${h.format(day, "02")}`;
    } else if (token === "D") {
      out += h.to_string(day);
    } else if (token === "dddd") {
      out += DAYS[weekday];
    } else if (token === "ddd") {
      out += DAYS[weekday].slice(0, 3);
    } else if (token === "HH") {
      out += `${h.format(hour, "02")}`;
    } else if (token === "H") {
      out += h.to_string(hour);
    } else if (token === "hh") {
      out += `${h.format(twelve, "02")}`;
    } else if (token === "h") {
      out += h.to_string(twelve);
    } else if (token === "mm") {
      out += `${h.format(minute, "02")}`;
    } else if (token === "m") {
      out += h.to_string(minute);
    } else if (token === "ss") {
      out += `${h.format(second, "02")}`;
    } else if (token === "s") {
      out += h.to_string(second);
    } else if (token === "A") {
      out += hour < 12 ? "AM" : "PM";
    } else {
      out += hour < 12 ? "am" : "pm";
    }
    rest = rest.slice(h.len(token), undefined);
  }
  return out;
}
