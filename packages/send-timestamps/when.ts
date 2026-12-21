import * as h from "../../kit/helpers";

export function daysFromCivil(year: number, month: number, day: number) {
  const nextYear = month <= 2 ? year - 1 : year;
  const era = h.div_euclid(nextYear, 400);
  const yoe = nextYear - era * 400;
  const doy = Math.trunc((153 * ((month + 9) % 12) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(days: number) {
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return [yoe + era * 400 + Number(month <= 2), Math.trunc(month), Math.trunc(day)];
}

export function daysInMonth(year: number, month: number) {
  if (month === 1 || month === 3 || month === 5 || month === 7 || month === 8 || month === 10 || month === 12)
    return 31;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) return 29;
  return 28;
}

export function validDate(year: number, month: number, day: number) {
  return (
    h.contains(h.range(1, 12 + 1), month) &&
    day >= 1 &&
    day <= Number(daysInMonth(year, Math.trunc(month))) &&
    h.contains(h.range(1, 9999 + 1), year)
  );
}

/** The calendar at `unix` seconds, `offset` minutes east of UTC. */
export function civil(unix: number, offset: number) {
  const local = unix + offset * 60;
  const days = h.div_euclid(local, 86_400);
  const secs = h.rem_euclid(local, 86_400);
  const civilFromDaysResult = civilFromDays(days);
  const year = civilFromDaysResult[0];
  const month = civilFromDaysResult[1];
  const day = civilFromDaysResult[2];
  return Object.assign(new Civil(), {
    year,
    month,
    day,
    hour: Math.trunc(Math.trunc(secs / 3600)),
    minute: Math.trunc(Math.trunc((secs % 3600) / 60)),
    second: Math.trunc(secs % 60),
    weekday: Math.trunc(h.rem_euclid(days + 4, 7)),
  });
}

/** The moment of a local calendar time; an hour of 24 is the next day's 0. */
export function at(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  offset: number,
) {
  return daysFromCivil(year, month, day) * 86_400 + hour * 3600 + minute * 60 + second - offset * 60;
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
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const FORMATS = ["R", "t", "T", "d", "s", "S", "D", "f", "F"];

export function markdown(unix: number, format: string) {
  if (format.length === 0) return `<t:${unix}>`;
  return `<t:${unix}:${format}>`;
}

/** A short name of what a format shows, for a tooltip. */
export function formatName(format: string) {
  if (format === "R") return "Relative time";
  if (format === "t") return "Short time";
  if (format === "T") return "Long time";
  if (format === "d") return "Short date";
  if (format === "s") return "Short date and time";
  if (format === "S") return "Short date, long time";
  if (format === "D") return "Long date";
  if (format === "f") return "Long date, short time";
  if (format === "F") return "Full date and time";
  return "Timestamp";
}

/** How one format reads, as Discord shows it in English: the chat draws the real thing for each reader's own language and zone. */
export function example(unix: number, format: string, offset: number, now: number, us: boolean) {
  const c = civil(unix, offset);
  const clock = (seconds: boolean) => {
    const s6 = seconds ? `:${h.format(c.second, "02")}` : "";
    if (us) {
      const hour = c.hour % 12 === 0 ? 12 : c.hour % 12;
      return `${hour}:${h.format(c.minute, "02")}${s6} ${c.hour < 12 ? "AM" : "PM"}`;
    } else {
      return `${h.format(c.hour, "02")}:${h.format(c.minute, "02")}${s6}`;
    }
  };
  const shortDate = us
    ? `${h.format(c.month, "02")}/${h.format(c.day, "02")}/${c.year}`
    : `${h.format(c.day, "02")}/${h.format(c.month, "02")}/${c.year}`;
  const longDate = us
    ? `${MONTHS[Math.trunc(c.month) - 1]} ${c.day}, ${c.year}`
    : `${c.day} ${MONTHS[Math.trunc(c.month) - 1]} ${c.year}`;
  if (format === "t") return clock(false);
  if (format === "T") return clock(true);
  if (format === "d") return shortDate;
  if (format === "s") return `${shortDate}, ${clock(false)}`;
  if (format === "S") return `${shortDate}, ${clock(true)}`;
  if (format === "D") return longDate;
  if (format === "F") return `${DAYS[Math.trunc(c.weekday)]}, ${longDate} ${clock(false)}`;
  if (format === "R") return relative(unix - now);
  return `${longDate} ${clock(false)}`;
}

/** "in 2 hours", "3 days ago": how far `seconds` is from now. */
export function relative(seconds: number) {
  const future = seconds > 0;
  const s = Math.abs(seconds);
  if (s < 45) return future ? "in a few seconds" : "a few seconds ago";
  const result = (() => {
    if (s < 90) return [1, "minute"];
    if (s < 45 * 60) return [Math.trunc((s + 30) / 60), "minute"];
    if (s < 90 * 60) return [1, "hour"];
    if (s < 22 * 3600) return [Math.trunc((s + 1800) / 3600), "hour"];
    if (s < 36 * 3600) return [1, "day"];
    if (s < 26 * 86_400) return [Math.trunc((s + 43_200) / 86_400), "day"];
    if (s < 45 * 86_400) return [1, "month"];
    if (s < 320 * 86_400) return [Math.trunc((s + 15 * 86_400) / (30 * 86_400)), "month"];
    return [Math.trunc((s + 182 * 86_400) / (365 * 86_400)), "year"];
  })();
  const [n, unit] = result;
  let words;
  if (n === 1) {
    if (unit === "hour") {
      words = "an hour";
    } else {
      words = `a ${unit}`;
    }
  } else {
    words = `${n} ${unit}s`;
  }
  if (future) return `in ${words}`;
  return `${words} ago`;
}

export function ws(c: string) {
  return c === " " || c === "\t";
}

export function word(c: string) {
  return h.is_ascii_alphanumeric(c) || c === "_";
}

export function atChar(s: string[], i: number) {
  return h.get(s, i);
}

export function digit(c: string | undefined) {
  return h.is_some_and(c, (c14) => h.is_ascii_digit(c14));
}

/** Up to `max` digits from `i`, at least `min`: how many. */
export function digits(s: string[], i: number, min: number, max: number) {
  let n = 0;
  while (n < max && digit(atChar(s, i + n))) {
    n += 1;
  }
  return n >= min ? n : undefined;
}

export function number(s: string[], i: number, n: number) {
  return h.parse(h.joinText(h.iter(s.slice(i, i + n)))) ?? 0;
}

/** BetterDiscord's time: `5:30`, `5 pm`, `5:30pm`; not `17` alone, not inside a word. */
export function timeAt(s: string[], i: number, prev: string | undefined) {
  try {
    if (h.is_some_and(prev, (p) => word(p) || p === "." || p === ":")) return;
    const h15 = h.requireValue(digits(s, i, 1, 2));
    const hours = number(s, i, h15);
    let k = i + h15;
    let minutes = undefined;
    if (atChar(s, k) === ":" && digits(s, k + 1, 2, 2) != null) {
      const after = atChar(s, k + 3);
      const secondsFollow = after === ":" && digit(atChar(s, k + 4));
      if (!digit(after) && !secondsFollow) {
        minutes = number(s, k + 1, 2);
        k += 3;
      }
    }
    let meridiem = undefined;
    let end = k;
    let q = k;
    const spaced = h.is_some_and(atChar(s, q), ws);
    if (spaced) {
      q += 1;
    }
    const entry = [atChar(s, q), atChar(s, q + 1)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [a, m] = entry;
      if (
        !!(a === "a" || a === "A" || a === "p" || a === "P") &&
        !!(m === "m" || m === "M") &&
        !h.is_some_and(atChar(s, q + 2), word)
      ) {
        let r = q + 2;
        const greeting =
          spaced &&
          a === "a" &&
          m === "m" &&
          h.is_some_and(atChar(s, r), ws) &&
          (() => {
            while (h.is_some_and(atChar(s, r), ws)) {
              r += 1;
            }
            return h.is_some_and(
              atChar(s, r),
              (c) => h.is_ascii_uppercase(c) || !!(c === "\u{c4}" || c === "\u{d6}" || c === "\u{dc}"),
            );
          })();
        if (!greeting) {
          meridiem = !!(a === "p" || a === "P");
          end = q + 2;
        }
      }
    }
    if (minutes == null && meridiem == null) return;
    return [
      end,
      Object.assign(new Clock(), {
        hours,
        minutes: minutes ?? 0,
        meridiem,
      }),
    ] as const;
  } catch (error) {
    return h.propagate(error);
  }
}

export function sep(c: string | undefined) {
  return !!((c != null && c === ".") || (c != null && c === "/") || (c != null && c === "-"));
}

/** BetterDiscord's four date shapes, each tried in turn. */
export function dateAt(s: string[], i: number, prev: string | undefined) {
  if (h.is_some_and(prev, (p) => word(p) || p === ".")) return;
  const SHAPES = [
    [
      [
        [4, 4],
        [1, 2],
        [1, 2],
      ],
      false,
    ],
    [
      [
        [1, 2],
        [1, 2],
        [4, 4],
      ],
      false,
    ],
    [
      [
        [2, 2],
        [2, 2],
        [2, 2],
      ],
      false,
    ],
    [
      [
        [2, 2],
        [2, 2],
      ],
      true,
    ],
  ];
  for (const item of SHAPES) {
    const [groups, trailingDot] = item;
    let nextAt = i;
    let parts = [];
    let ok = true;
    for (const nextItem of h.items(h.enumerate(h.iter(groups)))) {
      const index = nextItem[0];
      const min = nextItem[1][0];
      const max = nextItem[1][1];
      if (index > 0) {
        const c = atChar(s, nextAt);
        if (!(trailingDot ? c === "." : sep(c))) {
          ok = false;
          break;
        }
        nextAt += 1;
      }
      const digitsResult = digits(s, nextAt, min, max);
      if (digitsResult == null) {
        ok = false;
        break;
      }
      const n = digitsResult;
      parts = h.append(parts, h.joinText(h.iter(s.slice(nextAt, nextAt + n))));
      nextAt += n;
    }
    if (!ok) continue;
    if (trailingDot) {
      if (atChar(s, nextAt) !== ".") continue;
      nextAt += 1;
    }
    const next = atChar(s, nextAt);
    if (h.is_some_and(next, word) || (sep(next) && next !== "-" && digit(atChar(s, nextAt + 1)))) continue;
    const third = h.clone(h.get(parts, 2));
    return [
      nextAt,
      Object.assign(new Written(), {
        first: h.clone(parts[0]),
        second: h.clone(parts[1]),
        third,
      }),
    ] as const;
  }
}
export const WORDS = [
  ["seconds", "Second"],
  ["second", "Second"],
  ["secs", "Second"],
  ["sec", "Second"],
  ["minutes", "Minute"],
  ["minute", "Minute"],
  ["mins", "Minute"],
  ["min", "Minute"],
  ["hours", "Hour"],
  ["hour", "Hour"],
  ["hrs", "Hour"],
  ["hr", "Hour"],
  ["days", "Day"],
  ["day", "Day"],
  ["weeks", "Week"],
  ["week", "Week"],
  ["wks", "Week"],
  ["wk", "Week"],
  ["months", "Month"],
  ["month", "Month"],
  ["mos", "Month"],
  ["mo", "Month"],
  ["years", "Year"],
  ["year", "Year"],
  ["yrs", "Year"],
  ["yr", "Year"],
];

export function matchesWord(s: string[], i: number, wordText: string) {
  const w = h.collect(h.chars(wordText));
  return (
    w.length !== 0 &&
    s.length >= i + w.length &&
    h.all(h.zip(h.iter(s.slice(i, i + w.length)), w), (item) => {
      const [a, b] = item;
      return a.toLowerCase() === b;
    })
  );
}

/** One part of a length of time: `5 min`, `2h`, `3 days`. */
export function partAt(s: string[], i: number) {
  try {
    const n = h.requireValue(digits(s, i, 1, 12));
    const amount = number(s, i, n);
    let k = i + n;
    let spaces = k;
    while (h.is_some_and(atChar(s, spaces), ws)) {
      spaces += 1;
    }
    for (const item of WORDS) {
      const [w, unit] = item;
      if (matchesWord(s, spaces, w) && !h.is_some_and(atChar(s, spaces + h.len(w)), word))
        return [spaces + h.len(w), amount, unit];
    }
    let nextUnit;
    const atCharResult = atChar(s, k);
    if (atCharResult != null && atCharResult === "s") {
      nextUnit = "Second";
    } else if (atCharResult != null && atCharResult === "m") {
      nextUnit = "Minute";
    } else if (atCharResult != null && atCharResult === "h") {
      nextUnit = "Hour";
    } else if (atCharResult != null && atCharResult === "d") {
      nextUnit = "Day";
    } else if (atCharResult != null && atCharResult === "w") {
      nextUnit = "Week";
    } else if (atCharResult != null && atCharResult === "y") {
      nextUnit = "Year";
    } else {
      return;
    }
    k += 1;
    return !h.is_some_and(atChar(s, k), word) ? [k, amount, nextUnit] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** What may sit between two parts: a comma, "and", or spaces. */
export function between(s: string[], i: number) {
  let k = i;
  while (h.is_some_and(atChar(s, k), ws)) {
    k += 1;
  }
  if (atChar(s, k) === ",") {
    k += 1;
    while (h.is_some_and(atChar(s, k), ws)) {
      k += 1;
    }
    return k;
  }
  if (k > i) {
    let a = k;
    if (matchesWord(s, a, "and") && h.is_some_and(atChar(s, a + 3), ws)) {
      a += 3;
      while (h.is_some_and(atChar(s, a), ws)) {
        a += 1;
      }
      return a;
    }
    return k;
  }
}

export function durationAt(s: string[], i: number) {
  try {
    const requireValueResult = h.requireValue(partAt(s, i));
    let end = requireValueResult[0];
    const amount = requireValueResult[1];
    const unit = requireValueResult[2];
    let parts = [[amount, unit]];
    let entry;
    let next;
    while (((entry = between(s, end)), entry != null) && ((next = entry), true)) {
      const partAtResult = partAt(s, next);
      if (partAtResult == null) break;
      const after = partAtResult[0];
      const nextAmount = partAtResult[1];
      const nextUnit = partAtResult[2];
      parts.push([nextAmount, nextUnit]);
      end = after;
    }
    return [end, parts] as const;
  } catch (error) {
    return h.propagate(error);
  }
}

export function agoAt(s: string[], i: number) {
  let k = i;
  if (!h.is_some_and(atChar(s, k), ws)) return;
  while (h.is_some_and(atChar(s, k), ws)) {
    k += 1;
  }
  return matchesWord(s, k, "ago") && !h.is_some_and(atChar(s, k + 3), word) ? k + 3 : undefined;
}

export function addParts(now: number, offset: number, parts: [number, string][], sign: number) {
  let unix = now;
  for (const item of parts) {
    const [amount, unit] = item;
    const nextAmount = amount * sign;
    if (unit === "Second") {
      unix += nextAmount;
    } else if (unit === "Minute") {
      unix += nextAmount * 60;
    } else if (unit === "Hour") {
      unix += nextAmount * 3600;
    } else if (unit === "Day") {
      unix += nextAmount * 86_400;
    } else if (unit === "Week") {
      unix += nextAmount * 7 * 86_400;
    } else if (unit === "Month" || unit === "Year") {
      const c = civil(unix, offset);
      const months = c.year * 12 + Number(c.month) - 1 + nextAmount * (unit === "Year" ? 12 : 1);
      const entry = [h.div_euclid(months, 12), Math.trunc(h.rem_euclid(months, 12)) + 1] as const;
      const [year, month] = entry;
      const day = Math.min(c.day, daysInMonth(year, month));
      unix = at(year, Number(month), Number(day), Number(c.hour), Number(c.minute), Number(c.second), offset);
    }
  }
  return unix;
}

export function code(config: Config, kind: string) {
  const entry = [config.style, kind] as const;
  if (entry[0] === "Short" && entry[1] === "Time") return "t";
  if (entry[0] === "Short" && entry[1] === "Date") return "d";
  if (entry[0] === "Short" && entry[1] === "DateTime") return "s";
  if (entry[0] === "Long" && entry[1] === "Time") return "T";
  if (entry[0] === "Long" && entry[1] === "Date") return "D";
  if (entry[0] === "Long" && entry[1] === "DateTime") return "F";
  return "R";
}

/** The moment a time of day names today (or tomorrow when `roll`), or None if it isn't a real time. */
export function timeUnix(
  clock: Clock,
  config: Config,
  date: [number, number, number] | undefined,
  roll: boolean,
) {
  let hours = clock.hours;
  const pm = clock.meridiem;
  if (pm != null) {
    if (!h.contains(h.range(1, 12 + 1), hours)) return;
    hours = (hours % 12) + (pm ? 12 : 0);
  } else if (hours > 24 || (hours === 24 && clock.minutes > 0)) return;
  if (clock.minutes > 59) return;
  const result = (() => {
    if (date != null) {
      return date;
    } else {
      const c = civil(config.now, config.offset);
      return [c.year, Number(c.month), Number(c.day)];
    }
  })();
  const y = result[0];
  const m = result[1];
  const d = result[2];
  let unix = at(y, m, d, hours, clock.minutes, 0, config.offset);
  if (roll && date == null && unix < config.now) {
    unix += 86_400;
  }
  return unix;
}

/** The day a written date names, or None when it isn't a real one or the person turned yearless dates off. */
export function dateYmd(written: Written, config: Config) {
  try {
    const thisYear = civil(config.now, config.offset).year;
    const entry = [
      h.requireValue(h.ok(h.parse(written.first))),
      h.requireValue(h.ok(h.parse(written.second))),
    ] as const;
    const [a, b] = entry;
    const nextThird = written.third;
    if (nextThird == null) {
      if (!config.yearless) return;
      const nextEntry = config.month_first ? [b, a] : [a, b];
      const [day, month] = nextEntry;
      return validDate(thisYear, month, day) ? [thisYear, month, day] : undefined;
    }
    const c = h.requireValue(h.ok(h.parse(nextThird)));
    const result = (() => {
      if (written.first.length === 4) return [a, b, c];
      {
        const nextEntry = config.month_first ? [b, a] : [a, b];
        const [day, month] = nextEntry;
        const nextYear = nextThird.length === 2 ? c + (c + 2000 > thisYear + 20 ? 1900 : 2000) : c;
        return [nextYear, month, day];
      }
    })();
    const year = result[0];
    const month = result[1];
    const day = result[2];
    return validDate(year, month, day) ? [year, month, day] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Vencord's: a time in backticks, `18:30` or `6:30 pm`, becomes a timestamp. */
export function backticked(text: string, config: Config) {
  const s = h.collect(h.chars(text));
  let out = "";
  let i = 0;
  while (i < s.length) {
    let entry;
    let end;
    let replacement;
    if (
      s[i] === "`" &&
      ((entry = backtickAt(s, i, config)), entry != null) &&
      ((end = entry[0]), true) &&
      ((replacement = entry[1]), true)
    ) {
      out += replacement;
      i = end;
      continue;
    }
    out += s[i];
    i += 1;
  }
  return out;
}

export function backtickAt(s: string[], i: number, config: Config) {
  try {
    const h51 = h.requireValue(digits(s, i + 1, 1, 2));
    let k = i + 1 + h51;
    if (atChar(s, k) !== ":" || digits(s, k + 1, 2, 2) == null) return;
    const hours = number(s, i + 1, h51);
    const minutes = number(s, k + 1, 2);
    k += 3;
    if (atChar(s, k) === " ") {
      k += 1;
    }
    let meridiem = undefined;
    const entry = [atChar(s, k), atChar(s, k + 1)] as const;
    if (entry[0] != null && entry[1] != null && (entry[1] === "m" || entry[1] === "M")) {
      const a = entry[0];
      if (!!(a === "a" || a === "A" || a === "p" || a === "P")) {
        meridiem = !!(a === "p" || a === "P");
        k += 2;
      }
    }
    if (atChar(s, k) !== "`") return;
    const end = k + 1;
    const clock = Object.assign(new Clock(), {
      hours,
      minutes,
      meridiem,
    });
    const unix = h.requireValue(timeUnix(clock, config, undefined, config.roll));
    return [end, markdown(unix, code(config, "Time"))];
  } catch (error) {
    return h.propagate(error);
  }
}

/** A piece of the text that is left as typed: code, a link, a URL, a mention. */
export function skipped(s: string[], i: number) {
  try {
    const c = s[i];
    const find = (from: number, stop: (c: string) => boolean, want: string) => {
      let k = from;
      while (k < s.length) {
        if (s[k] === want) return k;
        if (stop(s[k])) return;
        k += 1;
      }
    };
    if (c === "`") {
      if (h.get(s, i + 1) === "`" && h.get(s, i + 2) === "`") {
        let k = i + 3;
        while (k + 2 < s.length) {
          if (s[k] === "`" && s[k + 1] === "`" && s[k + 2] === "`") return k + 3;
          k += 1;
        }
      }
      return h.map(
        find(i + 1, (c56: string) => c56 === "\n", "`"),
        (k) => k + 1,
      );
    } else if (c === "[") {
      const close = h.requireValue(find(i + 1, (c57: string) => c57 === "\n", "]"));
      if (h.get(s, close + 1) !== "(") return;
      let k = close + 2;
      while (k < s.length && s[k] !== ")" && !h.is_whitespace(s[k])) {
        k += 1;
      }
      return h.get(s, k) === ")" ? k + 1 : undefined;
    } else if (c === "<") {
      let k = i + 1;
      while (k < s.length && !h.is_whitespace(s[k]) && s[k] !== "<" && s[k] !== ">") {
        k += 1;
      }
      return k > i + 1 && h.get(s, k) === ">" ? k + 1 : undefined;
    } else if (c === "h" || c === "H") {
      const rest = h.joinText(h.iter(s.slice(i, Math.min(s.length, i + 8)))).toLowerCase();
      if (rest.startsWith("http://") || rest.startsWith("https://")) {
        let k = i;
        while (k < s.length && !h.is_whitespace(s[k])) {
          k += 1;
        }
        return k;
      } else {
        return;
      }
    } else {
      return;
    }
  } catch (error) {
    return h.propagate(error);
  }
}

/** The shorthand that starts at `i`, as the length it takes and what it becomes. `undefined` leaves the text alone. */
export function shorthandAt(s: string[], i: number, prev: string | undefined, config: Config) {
  const combos = config.times && config.dates;
  if (combos) {
    const timeAtResult = timeAt(s, i, prev);
    if (timeAtResult != null) {
      const [tEnd, clock] = timeAtResult;
      if (h.is_some_and(atChar(s, tEnd), ws)) {
        let d = tEnd;
        while (h.is_some_and(atChar(s, d), ws)) {
          d += 1;
        }
        const nextDateAtResult = dateAt(s, d, " ");
        if (nextDateAtResult != null) {
          const [end, written] = nextDateAtResult;
          return [end - i, convertBoth(clock, written, config, s, i, end)];
        }
      }
    }
    const dateAtResult = dateAt(s, i, prev);
    if (dateAtResult != null) {
      const [dEnd, written] = dateAtResult;
      if (h.is_some_and(atChar(s, dEnd), ws)) {
        let t = dEnd;
        while (h.is_some_and(atChar(s, t), ws)) {
          t += 1;
        }
        const nextTimeAtResult = timeAt(s, t, " ");
        if (nextTimeAtResult != null) {
          const [end, clock] = nextTimeAtResult;
          return [end - i, convertBoth(clock, written, config, s, i, end)];
        }
      }
    }
  }
  {
    let entry;
    let end;
    let clock;
    if (
      config.times &&
      ((entry = timeAt(s, i, prev)), entry != null) &&
      ((end = entry[0]), true) &&
      ((clock = entry[1]), true)
    ) {
      const text = h.joinText(h.iter(s.slice(i, end)));
      const replaced =
        h.map(timeUnix(clock, config, undefined, config.roll), (unix) =>
          markdown(unix, code(config, "Time")),
        ) ?? text;
      return [end - i, replaced];
    }
  }
  {
    let entry;
    let end;
    let written;
    if (
      config.dates &&
      ((entry = dateAt(s, i, prev)), entry != null) &&
      ((end = entry[0]), true) &&
      ((written = entry[1]), true)
    ) {
      const text = h.joinText(h.iter(s.slice(i, end)));
      const replaced =
        h.map(dateYmd(written, config), (item) => {
          const y = item[0];
          const m = item[1];
          const d = item[2];
          return markdown(at(y, m, d, 0, 0, 0, config.offset), code(config, "Date"));
        }) ?? text;
      return [end - i, replaced];
    }
  }
  if (config.relative && !h.is_some_and(prev, word)) {
    if (matchesWord(s, i, "in") && h.is_some_and(atChar(s, i + 2), ws)) {
      let k = i + 2;
      while (h.is_some_and(atChar(s, k), ws)) {
        k += 1;
      }
      const durationAtResult = durationAt(s, k);
      if (durationAtResult != null) {
        const [end, parts] = durationAtResult;
        if (agoAt(s, end) != null) {
          const stop = agoAt(s, end) ?? end;
          return [stop - i, h.joinText(h.iter(s.slice(i, stop)))];
        }
        const unix = addParts(config.now, config.offset, parts, 1);
        return [end - i, markdown(unix, "R")];
      }
    } else {
      let entry;
      let end;
      let parts;
      let nextEntry;
      let stop;
      if (
        digit(atChar(s, i)) &&
        ((entry = durationAt(s, i)), entry != null) &&
        ((end = entry[0]), true) &&
        ((parts = entry[1]), true) &&
        ((nextEntry = agoAt(s, end)), nextEntry != null) &&
        ((stop = nextEntry), true)
      ) {
        const unix = addParts(config.now, config.offset, parts, -1);
        return [stop - i, markdown(unix, "R")];
      }
    }
  }
}

export function convertBoth(
  clock: Clock,
  written: Written,
  config: Config,
  s: string[],
  from: number,
  to: number,
) {
  const text = h.joinText(h.iter(s.slice(from, to)));
  const dateYmdResult = dateYmd(written, config);
  if (dateYmdResult == null) return text;
  const day = dateYmdResult;
  const unix = timeUnix(clock, config, day, false);
  if (unix != null) {
    return markdown(unix, code(config, "DateTime"));
  } else return text;
}

/** BetterDiscord's: times, dates and relative times typed plainly. Code, links, URLs and mentions go as written, and a backslash in front of a time keeps it. */
export function plain(text: string, config: Config) {
  const s = h.collect(h.chars(text));
  let out = "";
  let i = 0;
  while (i < s.length) {
    const end = skipped(s, i);
    if (end != null) {
      out = h.extended(out, s.slice(i, end));
      i = end;
      continue;
    }
    {
      let entry;
      let len;
      if (
        s[i] === "\\" &&
        ((entry = shorthandAt(s, i + 1, "\\", config)), entry != null) &&
        ((len = entry[0]), true)
      ) {
        out = h.extended(out, s.slice(i + 1, i + 1 + len));
        i += 1 + len;
        continue;
      }
    }
    const prev = i === 0 ? undefined : s[i - 1];
    const shorthandAtResult = shorthandAt(s, i, prev, config);
    if (shorthandAtResult != null) {
      const [len, replacement] = shorthandAtResult;
      out += replacement;
      i += Math.max(len, 1);
      continue;
    }
    out += s[i];
    i += 1;
  }
  return out;
}

/** A message with each `<t:N:F>` in it spelled out as Discord would show it. */
export function spelledOut(text: string, offset: number, now: number, us: boolean) {
  let out = "";
  let rest = text;
  let entry;
  let start;
  while (((entry = h.find(rest, "<t:")), entry != null) && ((start = entry), true)) {
    out += rest.slice(0, start);
    const after = rest.slice(start + 3);
    const findResult = h.find(after, ">");
    if (findResult == null) {
      out += rest.slice(start);
      return out;
    }
    const close = findResult;
    const nextEntry = h.split_once(after.slice(0, close), ":") ?? [after.slice(0, close), "f"];
    const [nextNumber, format] = nextEntry;
    const unix = h.parse(nextNumber);
    if (unix != null) {
      out += example(unix, format, offset, now, us);
    } else if (h.failed(unix)) {
      out += rest.slice(start, start + 3 + close + 1);
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

/** A time as the picker's field takes it: `18:30`, `18:30:15`, `6:30 pm`, `6pm`. */
export function parseClock(text: string) {
  try {
    const s = h.collect(h.chars(text.trim()));
    const h79 = h.requireValue(digits(s, 0, 1, 2));
    const hours = number(s, 0, h79);
    let k = h79;
    let [minutes, seconds] = [0, 0];
    const hasMinutes = atChar(s, k) === ":";
    if (hasMinutes) {
      h.requireValue(digits(s, k + 1, 2, 2));
      minutes = number(s, k + 1, 2);
      k += 3;
      if (atChar(s, k) === ":") {
        h.requireValue(digits(s, k + 1, 2, 2));
        seconds = number(s, k + 1, 2);
        k += 3;
      }
    }
    while (h.is_some_and(atChar(s, k), ws)) {
      k += 1;
    }
    const rest = h.joinText(h.iter(s.slice(k))).toLowerCase();
    let pm;
    if (rest === "") {
      pm = undefined;
    } else if (rest === "am") {
      pm = false;
    } else if (rest === "pm") {
      pm = true;
    } else {
      return;
    }
    if (minutes > 59 || seconds > 59) return;
    let nextHours;
    const nextPm = pm;
    if (nextPm != null) {
      if (!h.contains(h.range(1, 12 + 1), hours)) return;
      nextHours = (hours % 12) + (nextPm ? 12 : 0);
    } else if (nextPm == null && (!hasMinutes || hours > 23)) {
      return;
    } else if (nextPm == null) {
      nextHours = hours;
    }
    return [nextHours, minutes, seconds];
  } catch (error) {
    return h.propagate(error);
  }
}

/** A date as the picker's field takes it: `2026-12-24`, or day first / month first by the setting. */
export function parseDay(text: string, monthFirst: boolean) {
  try {
    const s = h.collect(h.chars(text.trim()));
    const requireValueResult = h.requireValue(dateAt(s, 0, undefined));
    const [end, written] = requireValueResult;
    if (!h.equal(end, s.length)) return;
    const third = h.requireValue(written.third);
    const entry = [
      h.requireValue(h.ok(h.parse(written.first))),
      h.requireValue(h.ok(h.parse(written.second))),
      h.requireValue(h.ok(h.parse(third))),
    ] as const;
    const a = entry[0];
    const b = entry[1];
    const c = entry[2];
    const result = (() => {
      if (h.len(written.first) === 4) return [a, b, c];
      if (monthFirst) return [c, a, b];
      return [c, b, a];
    })();
    const year = result[0];
    const month = result[1];
    const day = result[2];
    const nextYear = h.len(third) === 2 && h.len(written.first) !== 4 ? year + 2000 : year;
    return validDate(nextYear, month, day) ? [nextYear, month, day] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function dayText(c: Civil) {
  return `${h.format(c.year, "04")}-${h.format(c.month, "02")}-${h.format(c.day, "02")}`;
}

export function clockText(c: Civil) {
  return `${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
}

export class Config {
  offset = 0;

  /** Now, in seconds since the epoch. */
  now = 0;
  month_first = false;
  style = "Short";
  yearless = false;

  /** A time with no date that has passed today means tomorrow. */
  roll = false;
  times = false;
  dates = false;
  relative = false;

  static defaults() {
    return Object.assign(new Config(), {
      offset: 0,
      now: 0,
      month_first: false,
      style: "Short",
      yearless: true,
      roll: false,
      times: true,
      dates: true,
      relative: true,
    });
  }
}

export class Civil {
  year = 0;
  month = 0;
  day = 0;
  hour = 0;
  minute = 0;
  second = 0;
  weekday = 0;
}

export class Clock {
  hours = 0;
  minutes = 0;
  meridiem: boolean | undefined = undefined;
}

export class Written {
  first = "";
  second = "";
  third: string | undefined = undefined;
}

export class Style {
  static parse(text: string) {
    if (text === "long") return "Long";
    if (text === "relative") return "Relative";
    return "Short";
  }
}
