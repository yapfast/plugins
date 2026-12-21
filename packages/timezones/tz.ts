import * as h from "../../kit/helpers";
import { RULES, ZONES } from "./zones";

/** `+03` or `-0330` as `UTC+3` or `UTC-3:30`; a real name stays. */
export function shortName(nextName: string, offset: number) {
  if (h.starts_with(nextName, ["+", "-"]) || /^[0-9]*$/.test(nextName)) return utcOffset(offset);
  return nextName;
}

/** An offset as `UTC`, `UTC+1` or `UTC-9:30`. */
export function utcOffset(seconds: number) {
  if (seconds === 0) return "UTC";
  const sign = seconds < 0 ? "-" : "+";
  const minutes = Math.trunc(Math.abs(seconds) / 60);
  if (minutes % 60 === 0) return `UTC${sign}${Math.trunc(minutes / 60)}`;
  return `UTC${sign}${Math.trunc(minutes / 60)}:${h.format(minutes % 60, "02")}`;
}

export function leap(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function monthDays(year: number, month: number) {
  if (month === 2 && leap(year)) return 29;
  if (month === 2) return 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

/** Days since 1970-01-01 of a date (Howard Hinnant's days-from-civil). */
export function daysFrom(year: number, month: number, day: number) {
  const nextYear = month <= 2 ? year - 1 : year;
  const era = h.div_euclid(nextYear, 400);
  const yoe = nextYear - era * 400;
  const mp = (Number(month) + 9) % 12;
  const doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

/** The day a rule names in `year`, as days since 1970-01-01. */
export function dayOf(year: number, day: any) {
  const first = daysFrom(year, 1, 1);
  if (day?.variant === "Julian") {
    const n = day.data;
    return first + Number(n) - 1 + Number(leap(year) && n >= 60);
  } else if (day?.variant === "Zero") {
    const n = day.data;
    return first + Number(n);
  } else if (day?.variant === "Month") {
    const month = day.data[0];
    const week = day.data[1];
    const weekday = day.data[2];
    const start = daysFrom(year, Number(month), 1);
    const firstWeekday = h.rem_euclid(start + 4, 7);
    let date = 1 + h.rem_euclid(Number(weekday) - firstWeekday, 7) + (Number(week) - 1) * 7;
    const last = Number(monthDays(year, Number(month)));
    while (date > last) {
      date -= 7;
    }
    return start + date - 1;
  }
}

/** A moment in Unix seconds as its date and time: year, month, day, hour, minute, second and weekday (0 is Sunday). */
export function civil(seconds: number) {
  const days = h.div_euclid(seconds, 86_400);
  const rest = h.rem_euclid(seconds, 86_400);
  const z = days + 719_468;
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
  const weekday = Math.trunc(h.rem_euclid(days + 4, 7));
  return [
    year,
    month,
    day,
    Math.trunc(Math.trunc(rest / 3600)),
    Math.trunc(Math.trunc((rest % 3600) / 60)),
    Math.trunc(rest % 60),
    weekday,
  ];
}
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
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** `14:03`, `2:03 PM`, with seconds when asked. */
export function clock(seconds: number, style: Style) {
  const civilResult = civil(seconds);
  const hour = civilResult[3];
  const minute = civilResult[4];
  const second = civilResult[5];
  const tail = style.seconds ? `:${h.format(second, "02")}` : "";
  if (style.twenty_four) return `${h.format(hour, "02")}:${h.format(minute, "02")}${tail}`;
  const half = hour < 12 ? "AM" : "PM";
  let twelve;
  const other = hour % 12;
  if (other === 0) {
    twelve = 12;
  } else {
    twelve = other;
  }
  return `${twelve}:${h.format(minute, "02")}${tail} ${half}`;
}

/** `Tuesday 3 March 2026, 14:03`. */
export function long(seconds: number, style: Style) {
  const civilResult = civil(seconds);
  const year = civilResult[0];
  const month = civilResult[1];
  const day = civilResult[2];
  const weekday = civilResult[6];
  return `${WEEKDAYS[Math.trunc(weekday)]} ${day} ${MONTHS[Math.trunc(month) - 1]} ${year}, ${clock(seconds, style)}`;
}

/** A zone's index in [`ZONES`], by its exact name. */
export function find(nextName: string) {
  return h.ok(
    h.binary_search_by(ZONES, (item: [number, number]) => {
      const zone = item[0];
      return h.cmp(zone, nextName);
    }),
  );
}

/** The zone at an index, by name. */
export function name(index: number) {
  return h.map_or(h.get(ZONES, index), "UTC", (item) => item[0]);
}

/** What a zone says at a moment, by its index. */
export function at(index: number, utc: number) {
  const rule = h.and_then(h.get(ZONES, index), (item) => {
    const rule = item[1];
    return h.get(RULES, Number(rule));
  });
  const nextRule = h.and_then(rule, (text) => Rule.parse(text));
  if (nextRule != null) {
    return nextRule.at(utc);
  } else
    return Object.assign(new Local(), {
      offset: 0,
      short: "UTC",
    });
}

/** The picker's name for a zone: `Berlin`, `Argentina/Buenos Aires`, or for `Etc/GMT+5` (which is five hours *behind* UTC) `UTC-5`. */
export function city(index: number) {
  const nextName = name(index);
  const hours = h.strip_prefix(nextName, "Etc/GMT");
  if (hours != null) {
    const nextHours = h.parse(hours) ?? 0;
    return utcOffset(-nextHours * 3600);
  }
  const splitOnceResult = h.split_once(nextName, "/");
  if (splitOnceResult != null) {
    const nextCity = splitOnceResult[1];
    return h.replace(nextCity, "_", " ");
  } else return h.replace(nextName, "_", " ");
}

/** The picker's regions: each area of the zones it offers, a large one cut into parts named by their first and last cities so no drop-down passes 64 options, and UTC offsets on their own. */
export function regions() {
  let areas = [];
  for (const item of h.items(h.enumerate(h.iter(ZONES)))) {
    const index = item[0];
    const nextName = item[1][0];
    const offered = item[1][2];
    if (!offered) continue;
    let nextArea: string | undefined;
    const splitOnceResult = h.split_once(nextName, "/");
    if ((splitOnceResult != null && splitOnceResult[0] === "Etc") || splitOnceResult == null) {
      nextArea = "UTC offsets";
    } else if (splitOnceResult != null) {
      const area = splitOnceResult[0];
      nextArea = area;
    }
    const findResult = areas.find((nextItem) => {
      const name30 = nextItem[0];
      return h.equal(name30, nextArea);
    });
    if (findResult != null) {
      let zones = findResult[1];
      zones = h.append(zones, index);
    } else {
      areas.push([nextArea, [index]]);
    }
  }
  let nextRegions = [];
  for (const item of h.items(areas)) {
    const [area, zones] = item;
    if (area === "UTC offsets") {
      h.sort_by_key(zones, (index) => at(index, 0).offset);
      nextRegions = h.append(
        nextRegions,
        Object.assign(new Region(), {
          label: area,
          zones,
        }),
      );
      continue;
    }
    h.sort_by_key(zones, (index) => city(index));
    const parts = h.div_ceil(h.len(zones), 50);
    if (parts <= 1) {
      nextRegions = h.append(
        nextRegions,
        Object.assign(new Region(), {
          label: area,
          zones,
        }),
      );
      continue;
    }
    const size = h.div_ceil(h.len(zones), parts);
    for (const chunk of h.items(h.chunks(zones, size))) {
      const first = city(chunk[0]);
      const last = city(chunk[h.len(chunk) - 1]);
      nextRegions = h.append(
        nextRegions,
        Object.assign(new Region(), {
          label: `${area} (${initial(first)}–${initial(last)})`,
          zones: h.clone(chunk),
        }),
      );
    }
  }
  return nextRegions;
}

export function initial(nextCity: string) {
  return h.joinText(h.chars(nextCity).take(3));
}

/** Zones whose name or city has every word of `query` in it, offered ones first, at most `most`. */
export function search(query: string, most: number) {
  const words = h.collect(
    h.map(h.split_whitespace(query), (word) => h.replace(word.toLowerCase(), " ", "_")),
  );
  if (words.length === 0) return [];
  const found = h.collect(
    h.map(
      h.filter(h.enumerate(h.iter(ZONES)), (item) => {
        const index = item[0];
        const nextName = item[1][0];
        const name38 = nextName.toLowerCase();
        const nextCity = city(index).toLowerCase();
        return words.every(
          (word) => h.contains(name38, h.as_str(word)) || h.contains(nextCity, h.replace(word, "_", " ")),
        );
      }),
      (item) => {
        const index = item[0];
        const offered = item[1][2];
        return [!offered, index];
      },
    ),
  );
  found.sort();
  return h.collect(h.map(h.iter(found).take(most), (item) => item[1]));
}

export class Summer {
  name = "";
  offset = 0;
  start: any[] = [];
  end: any[] = [];

  covers(standard: number, utc: number) {
    const year = civil(utc + Number(standard))[0];
    const start = (dayOf(year, this.start[0]) ?? 0) * 86_400 + Number(this.start[1]) - Number(standard);
    const end = (dayOf(year, this.end[0]) ?? 0) * 86_400 + Number(this.end[1]) - Number(this.offset);
    if (start < end) return start <= utc && utc < end;
    return !(end <= utc && utc < start);
  }
}

export class Rule {
  name = "";
  offset = 0;
  summer: Summer | undefined = undefined;

  /** Reads a POSIX TZ string such as `CET-1CEST,M3.5.0,M10.5.0/3`. */
  static parse(text: string) {
    try {
      const reader = Object.assign(new Reader(), {
        text: h.as_bytes(text),
        at: 0,
      });
      const nextName = h.requireValue(reader.withName());
      const offset = -h.requireValue(reader.time());
      if (reader.peek() == null)
        return Object.assign(new Rule(), {
          name: nextName,
          offset,
          summer: undefined,
        });
      const summerName = h.requireValue(reader.withName());
      let summerOffset;
      const peekResult = reader.peek();
      if ((peekResult != null && peekResult === ",".charCodeAt(0)) || peekResult == null) {
        summerOffset = offset + 3600;
      } else {
        summerOffset = -h.requireValue(reader.time());
      }
      const result = (() => {
        if (reader.eat(",".charCodeAt(0))) {
          const start = h.requireValue(reader.day());
          h.requireValue(reader.eat(",".charCodeAt(0)) ? true : undefined);
          return [start, h.requireValue(reader.day())];
        } else {
          return [
            [
              {
                variant: "Month",
                data: [3, 2, 0],
              },
              7200,
            ],
            [
              {
                variant: "Month",
                data: [11, 1, 0],
              },
              7200,
            ],
          ];
        }
      })();
      const [start, end] = result;
      return Object.assign(new Rule(), {
        name: nextName,
        offset,
        summer: Object.assign(new Summer(), {
          name: summerName,
          offset: summerOffset,
          start,
          end,
        }),
      });
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** What the zone says at `utc`, in Unix seconds. */
  at(utc: number) {
    const { offset, name } = this.summer?.covers(this.offset, utc) ? this.summer : this;
    return Object.assign(new Local(), {
      offset,
      short: shortName(name, offset),
    });
  }
}

export class Local {
  offset = 0;

  /** Its short name, such as `CET` or `UTC+3`. */
  short = "";
}

export class Reader {
  text: number[] = [];
  at = 0;

  peek() {
    return h.get(this.text, this.at);
  }

  eat(byte: number) {
    if (h.equal(this.peek(), byte)) {
      this.at += 1;
      return true;
    } else {
      return false;
    }
  }

  withName() {
    try {
      if (this.eat("<".charCodeAt(0))) {
        const start = this.at;
        while (!h.equal(h.requireValue(this.peek()), ">".charCodeAt(0))) {
          this.at += 1;
        }
        const nextName = h.requireValue(h.ok(h.from_utf8(this.text.slice(start, this.at))));
        this.at += 1;
        return nextName;
      }
      const start = this.at;
      while (h.is_some_and(this.peek(), (byte) => h.is_ascii_alphabetic(byte))) {
        this.at += 1;
      }
      return this.at - start >= 3 ? h.from_utf8_lossy(this.text.slice(start, this.at)) : undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }

  number() {
    try {
      const start = this.at;
      while (h.is_some_and(this.peek(), (byte) => h.is_ascii_digit(byte))) {
        this.at += 1;
      }
      return h.ok(h.parse(h.requireValue(h.ok(h.from_utf8(this.text.slice(start, this.at))))));
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** `[+-]hh[:mm[:ss]]` as seconds, the sign as written. */
  time() {
    try {
      let sign;
      if (this.eat("-".charCodeAt(0))) {
        sign = -1;
      } else {
        this.eat("+".charCodeAt(0));
        sign = 1;
      }
      let seconds = h.requireValue(this.number()) * 3600;
      if (this.eat(":".charCodeAt(0))) {
        seconds += h.requireValue(this.number()) * 60;
        if (this.eat(":".charCodeAt(0))) {
          seconds += h.requireValue(this.number());
        }
      }
      return sign * seconds;
    } catch (error) {
      return h.propagate(error);
    }
  }

  day() {
    try {
      let day;
      if (this.eat("J".charCodeAt(0))) {
        day = {
          variant: "Julian",
          data: Math.trunc(h.clamp(h.requireValue(this.number()), 1, 365)),
        };
      } else if (this.eat("M".charCodeAt(0))) {
        const month = h.requireValue(this.number());
        h.requireValue(this.eat(".".charCodeAt(0)) ? true : undefined);
        const week = h.requireValue(this.number());
        h.requireValue(this.eat(".".charCodeAt(0)) ? true : undefined);
        const weekday = h.requireValue(this.number());
        day = {
          variant: "Month",
          data: [
            Math.trunc(h.clamp(month, 1, 12)),
            Math.trunc(h.clamp(week, 1, 5)),
            Math.trunc(h.clamp(weekday, 0, 6)),
          ],
        };
      } else {
        day = {
          variant: "Zero",
          data: Math.trunc(h.clamp(h.requireValue(this.number()), 0, 365)),
        };
      }
      const time = this.eat("/".charCodeAt(0)) ? h.requireValue(this.time()) : 7200;
      return [day, time];
    } catch (error) {
      return h.propagate(error);
    }
  }
}

export class Style {
  twenty_four = false;
  seconds = false;
}

export class Region {
  label = "";
  zones: number[] = [];
}
