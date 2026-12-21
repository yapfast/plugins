import * as h from "../../kit/helpers";

/** Howard Hinnant's civil-from-days. */
export function civil(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const entry = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [days, rest] = entry;
  const z = Math.trunc(days) + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  const year = yoe + era * 400 + Number(month <= 2);
  return Object.assign(new Civil(), {
    year,
    month,
    day,
    hour: Math.trunc(Math.trunc(rest / 3600)),
    minute: Math.trunc(Math.trunc((rest % 3600) / 60)),
    second: Math.trunc(rest % 60),
    milli: Math.trunc(ms % 1000),
  });
}

/** Days since 1970-01-01 of a calendar date (Hinnant's days-from-civil). */
export function daysFromCivil(year: number, month: number, day: number) {
  const y = year - Number(month <= 2);
  const era = h.div_euclid(y, 400);
  const yoe = y - era * 400;
  const mp = Number(month > 2 ? month - 3 : month + 9);
  const doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

/** `2026-01-01T00:00:00.000Z`, as JavaScript's `toISOString` writes it. */
export function iso(ms: number) {
  const c = civil(ms);
  return `${h.format(c.year, "04")}-${h.format(c.month, "02")}-${h.format(c.day, "02")}T${h.format(c.hour, "02")}:${h.format(c.minute, "02")}:${h.format(c.second, "02")}.${h.format(c.milli, "03")}Z`;
}

/** Unix milliseconds of an ISO 8601 timestamp (`2026-01-01`, a date and a time with or without fractions, `Z` or a `+hh:mm` offset), or of a `YYYY/MM/DD` date. `undefined` for anything else or before 1970. */
export function parseIso(text: string) {
  try {
    const nextText = text.trim();
    const result = (() => {
      const splitOnceResult = h.split_once(nextText, ["T", " "]);
      if (splitOnceResult != null) {
        const [date, time] = splitOnceResult;
        return [date, time];
      } else return [nextText, undefined];
    })();
    const [date, time] = result;
    const parts = h.split(date, ["-", "/"]);
    const year = h.requireValue(h.ok(h.parse(h.requireValue(parts.next()))));
    const month = h.requireValue(h.map_or(parts.next(), 1, (m) => h.ok(h.parse(m))));
    const day = h.requireValue(h.map_or(parts.next(), 1, (d) => h.ok(h.parse(d))));
    if (
      parts.next() != null ||
      !h.contains(h.range(1, 12 + 1), month) ||
      !h.contains(h.range(1, 31 + 1), day) ||
      year < 1970
    )
      return;
    let seconds = daysFromCivil(year, month, day) * 86_400;
    let milli = 0;
    if (time != null) {
      const nextResult = (() => {
        const at = h.otherwise(h.find(time, ["Z", "z", "+"]), () => h.rfind(time, "-"));
        if (at != null) {
          return [time.slice(0, at), time.slice(at)];
        } else return [time, ""];
      })();
      const [clock, offset] = nextResult;
      const entry = h.split_once(clock, ".") ?? [clock, ""];
      const [nextClock, fraction] = entry;
      const hms = h.split(nextClock, ":");
      const hour = h.requireValue(h.ok(h.parse(h.requireValue(hms.next()))));
      const minute = h.requireValue(h.map_or(hms.next(), 0, (m) => h.ok(h.parse(m))));
      const second = h.requireValue(h.map_or(hms.next(), 0, (s) => h.ok(h.parse(s))));
      if (hour > 24 || minute > 59 || second > 60) return;
      seconds += hour * 3600 + minute * 60 + second;
      if (!h.is_empty(fraction)) {
        const digits = h.joinText(h.chars(fraction).take(3));
        milli = h.requireValue(h.ok(h.parse(digits))) * h.pow(10, 3 - h.integer(digits.length));
      }
      const sign = h.filter(h.chars(offset).next(), (c) => c === "+" || c === "-");
      if (sign != null) {
        const nextEntry = h.split_once(offset.slice(1), ":") ?? [offset.slice(1), "0"];
        const [h13, m] = nextEntry;
        const shift = h.requireValue(h.ok(h.parse(h13))) * 3600 + h.requireValue(h.ok(h.parse(m))) * 60;
        seconds -= sign === "+" ? shift : -shift;
      }
    }
    return h.ok(Number(seconds * 1000 + milli));
  } catch (error) {
    return h.propagate(error);
  }
}

/** `YYYY-MM-DD HH:MM` at `offset_minutes` east of UTC. */
export function localText(ms: number, offsetMinutes: number) {
  const shifted = Math.trunc(Math.max(Math.trunc(ms) + offsetMinutes * 60_000, 0));
  const c = civil(shifted);
  return `${h.format(c.year, "04")}-${h.format(c.month, "02")}-${h.format(c.day, "02")} ${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
}

export class Civil {
  year = 0;
  month = 0;
  day = 0;
  hour = 0;
  minute = 0;
  second = 0;
  milli = 0;
}
