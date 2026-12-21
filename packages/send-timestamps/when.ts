import { civilFromDays, daysFromCivil } from "../../kit/calendar";
import {
  modulo,
  isAsciiAlphanumeric,
  isAsciiDigit,
  parseInteger,
  isAsciiUppercase,
  clone,
  isWhitespace,
  find as findItem,
  splitOnce,
  isFailure,
} from "../../kit/helpers";
export function daysInMonth(year: number, month: number) {
  if (month === 1 || month === 3 || month === 5 || month === 7 || month === 8 || month === 10 || month === 12)
    return 31;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) return 29;
  return 28;
}
export function validDate(year: number, month: number, day: number) {
  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= Number(daysInMonth(year, Math.trunc(month))) &&
    year >= 1 &&
    year <= 9999
  );
}

/** The calendar at `unix` seconds, `offset` minutes east of UTC. */
export function civil(unix: number, offset: number) {
  const local = unix + offset * 60;
  const days = Math.floor(local / 86_400);
  const secs = modulo(local, 86_400);
  const [year, month, day] = civilFromDays(days);
  return Object.assign(new Civil(), {
    year,
    month,
    day,
    hour: Math.trunc(secs / 3600),
    minute: Math.trunc((secs % 3600) / 60),
    second: Math.trunc(secs % 60),
    weekday: Math.trunc(modulo(days + 4, 7)),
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
    const secondsText = seconds ? `:${String(c.second).padStart(2, "0")}` : "";
    if (us) {
      const hour = c.hour % 12 === 0 ? 12 : c.hour % 12;
      return `${hour}:${String(c.minute).padStart(2, "0")}${secondsText} ${c.hour < 12 ? "AM" : "PM"}`;
    } else {
      return `${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}${secondsText}`;
    }
  };
  const shortDate = us
    ? `${String(c.month).padStart(2, "0")}/${String(c.day).padStart(2, "0")}/${c.year}`
    : `${String(c.day).padStart(2, "0")}/${String(c.month).padStart(2, "0")}/${c.year}`;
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
  const [n, unit] = relativeUnit(s);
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
  return isAsciiAlphanumeric(c) || c === "_";
}
export function digit(c: string | undefined) {
  return c != null && isAsciiDigit(c);
}

/** Up to `max` digits from `i`, at least `min`: how many. */
export function digits(s: string[], i: number, min: number, max: number) {
  let n = 0;
  while (n < max && digit(s[i + n])) {
    n += 1;
  }
  return n >= min ? n : undefined;
}
export function number(s: string[], i: number, n: number) {
  return parseInteger(s.slice(i, i + n).join("")) ?? 0;
}

/** BetterDiscord's time: `5:30`, `5 pm`, `5:30pm`; not `17` alone, not inside a word. */
export function timeAt(s: string[], i: number, prev: string | undefined) {
  if (prev != null && (word(prev) || prev === "." || prev === ":")) return;
  const hourDigits = digits(s, i, 1, 2);
  if (hourDigits == null) return;
  const hours = number(s, i, hourDigits);
  let k = i + hourDigits;
  let minutes = undefined;
  if (s[k] === ":" && digits(s, k + 1, 2, 2) != null) {
    const after = s[k + 3];
    const secondsFollow = after === ":" && digit(s[k + 4]);
    if (!digit(after) && !secondsFollow) {
      minutes = number(s, k + 1, 2);
      k += 3;
    }
  }
  let meridiem = undefined;
  let end = k;
  let q = k;
  const value = s[q];
  const spaced = value != null && ws(value);
  if (spaced) {
    q += 1;
  }
  const entry = [s[q], s[q + 1]] as const;
  if (entry[0] != null && entry[1] != null) {
    const [a, m] = entry;
    if (!!(["a", "A", "p"].includes(a) || a === "P") && !!(m === "m" || m === "M") && !word(s[q + 2])) {
      let r = q + 2;
      let greeting = false;
      if (spaced && a === "a" && m === "m" && ws(s[r])) {
        while (ws(s[r])) {
          r += 1;
        }
        const matchedValue = s[r];
        greeting =
          matchedValue != null &&
          (isAsciiUppercase(matchedValue) || !!["\u{c4}", "\u{d6}", "\u{dc}"].includes(matchedValue));
      }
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
}
export function sep(c: string | undefined) {
  return !!((c != null && c === ".") || (c != null && c === "/") || (c != null && c === "-"));
}

/** BetterDiscord's four date shapes, each tried in turn. */
export function dateAt(s: string[], i: number, prev: string | undefined) {
  if (prev != null && (word(prev) || prev === ".")) return;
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
  ] as const;
  for (const [groups, trailingDot] of SHAPES) {
    let nextAt = i;
    const parts = [];
    let ok = true;
    for (const nextItem of groups.entries()) {
      const index = nextItem[0];
      const min = nextItem[1][0];
      const max = nextItem[1][1];
      if (index > 0) {
        const c = s[nextAt];
        if (!(trailingDot ? c === "." : sep(c))) {
          ok = false;
          break;
        }
        nextAt += 1;
      }
      const selectedDigits = digits(s, nextAt, min, max);
      if (selectedDigits == null) {
        ok = false;
        break;
      }
      const n = selectedDigits;
      parts.push(s.slice(nextAt, nextAt + n).join(""));
      nextAt += n;
    }
    if (!ok) continue;
    if (trailingDot) {
      if (s[nextAt] !== ".") continue;
      nextAt += 1;
    }
    const next = s[nextAt];
    if ((next != null && word(next)) || (sep(next) && next !== "-" && digit(s[nextAt + 1]))) continue;
    const third = clone(parts[2]);
    return [
      nextAt,
      Object.assign(new Written(), {
        first: parts[0],
        second: parts[1],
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
  const w = Array.from(wordText);
  return (
    w.length !== 0 &&
    s.length >= i + w.length &&
    w.every((char, index) => s[i + index].toLowerCase() === char)
  );
}

/** One part of a length of time: `5 min`, `2h`, `3 days`. */
export function partAt(s: string[], i: number): [number, number, string] | undefined {
  const n = digits(s, i, 1, 12);
  if (n == null) return;
  const amount = number(s, i, n);
  let k = i + n;
  let spaces = k;
  while (ws(s[spaces])) {
    spaces += 1;
  }
  for (const [w, unit] of WORDS) {
    if (matchesWord(s, spaces, w) && !word(s[spaces + w.length])) return [spaces + w.length, amount, unit];
  }
  let nextUnit;
  const selectedAtChar = s[k];
  if (selectedAtChar != null && selectedAtChar === "s") {
    nextUnit = "Second";
  } else if (selectedAtChar != null && selectedAtChar === "m") {
    nextUnit = "Minute";
  } else if (selectedAtChar != null && selectedAtChar === "h") {
    nextUnit = "Hour";
  } else if (selectedAtChar != null && selectedAtChar === "d") {
    nextUnit = "Day";
  } else if (selectedAtChar != null && selectedAtChar === "w") {
    nextUnit = "Week";
  } else if (selectedAtChar != null && selectedAtChar === "y") {
    nextUnit = "Year";
  } else {
    return;
  }
  k += 1;
  const matchedValue2 = s[k];
  return !(matchedValue2 != null && word(matchedValue2)) ? [k, amount, nextUnit] : undefined;
}

/** What may sit between two parts: a comma, "and", or spaces. */
export function between(s: string[], i: number) {
  let k = i;
  while (ws(s[k])) {
    k += 1;
  }
  if (s[k] === ",") {
    k += 1;
    while (ws(s[k])) {
      k += 1;
    }
    return k;
  }
  if (k > i) {
    let a = k;
    if (matchesWord(s, a, "and") && ws(s[a + 3])) {
      a += 3;
      while (ws(s[a])) {
        a += 1;
      }
      return a;
    }
    return k;
  }
}
export function durationAt(s: string[], i: number) {
  const first = partAt(s, i);
  if (!first) return;
  let [end, amount, unit] = first;
  const parts: [number, string][] = [[amount, unit]];
  while (true) {
    const next = between(s, end);
    if (next == null) break;
    const part = partAt(s, next);
    if (!part) break;
    [end, amount, unit] = part;
    parts.push([amount, unit]);
  }
  return [end, parts] as const;
}
export function agoAt(s: string[], i: number) {
  let k = i;
  const matchedValue3 = s[k];
  if (!(matchedValue3 != null && ws(matchedValue3))) return;
  while (ws(s[k])) {
    k += 1;
  }
  return matchesWord(s, k, "ago") && !word(s[k + 3]) ? k + 3 : undefined;
}
export function addParts(now: number, offset: number, parts: [number, string][], sign: number) {
  let unix = now;
  for (const [amount, unit] of parts) {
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
      const [year, month] = [Math.floor(months / 12), Math.trunc(modulo(months, 12)) + 1] as const;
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
    if (!(hours >= 1 && hours < 12 + 1)) return;
    hours = (hours % 12) + (pm ? 12 : 0);
  } else if (hours > 24 || (hours === 24 && clock.minutes > 0)) return;
  if (clock.minutes > 59) return;
  const today = date ? undefined : civil(config.now, config.offset);
  const [y, m, d] = date ?? [today!.year, today!.month, today!.day];
  let unix = at(y, m, d, hours, clock.minutes, 0, config.offset);
  if (roll && date == null && unix < config.now) {
    unix += 86_400;
  }
  return unix;
}

/** The day a written date names, or None when it isn't a real one or the person turned yearless dates off. */
export function dateYmd(written: Written, config: Config): [number, number, number] | undefined {
  const thisYear = civil(config.now, config.offset).year;
  const parsed = parseInteger(written.first);
  if (parsed == null) return;
  const rawParsed = parseInteger(written.second);
  if (rawParsed == null) return;
  const [a, b] = [parsed, rawParsed] as const;
  const nextThird = written.third;
  if (nextThird == null) {
    if (!config.yearless) return;
    const [day, month] = config.month_first ? [b, a] : [a, b];
    return validDate(thisYear, month, day) ? [thisYear, month, day] : undefined;
  }
  const c = parseInteger(nextThird);
  if (c == null) return;
  const fullYear = nextThird.length === 2 ? c + (c + 2000 > thisYear + 20 ? 1900 : 2000) : c;
  const [year, month, day] =
    written.first.length === 4 ? [a, b, c] : config.month_first ? [fullYear, a, b] : [fullYear, b, a];
  return validDate(year, month, day) ? [year, month, day] : undefined;
}

/** Vencord's: a time in backticks, `18:30` or `6:30 pm`, becomes a timestamp. */
export function backticked(text: string, config: Config) {
  const s = Array.from(text);
  let out = "";
  let i = 0;
  while (i < s.length) {
    const match = s[i] === "`" ? backtickAt(s, i, config) : undefined;
    if (match) {
      const [end, replacement] = match;
      out += replacement;
      i = end;
      continue;
    }
    out += s[i];
    i += 1;
  }
  return out;
}
export function backtickAt(s: string[], i: number, config: Config): [number, string] | undefined {
  const hourDigits = digits(s, i + 1, 1, 2);
  if (hourDigits == null) return;
  let k = i + 1 + hourDigits;
  if (s[k] !== ":" || digits(s, k + 1, 2, 2) == null) return;
  const hours = number(s, i + 1, hourDigits);
  const minutes = number(s, k + 1, 2);
  k += 3;
  if (s[k] === " ") {
    k += 1;
  }
  let meridiem = undefined;
  const entry = [s[k], s[k + 1]] as const;
  if (entry[0] != null && entry[1] != null && (entry[1] === "m" || entry[1] === "M")) {
    const a = entry[0];
    if (!!(["a", "A", "p"].includes(a) || a === "P")) {
      meridiem = !!(a === "p" || a === "P");
      k += 2;
    }
  }
  if (s[k] !== "`") return;
  const end = k + 1;
  const clock = Object.assign(new Clock(), {
    hours,
    minutes,
    meridiem,
  });
  const unix = timeUnix(clock, config, undefined, config.roll);
  if (unix == null) return;
  return [end, markdown(unix, code(config, "Time"))];
}

/** A piece of the text that is left as typed: code, a link, a URL, a mention. */
export function skipped(s: string[], i: number) {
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
    if (s[i + 1] === "`" && s[i + 2] === "`") {
      let k = i + 3;
      while (k + 2 < s.length) {
        if (s[k] === "`" && s[k + 1] === "`" && s[k + 2] === "`") return k + 3;
        k += 1;
      }
    }
    const matchedValue4 = find(i + 1, (char: string) => char === "\n", "`");
    return matchedValue4 == null ? undefined : matchedValue4 + 1;
  } else if (c === "[") {
    const close = find(i + 1, (char: string) => char === "\n", "]");
    if (close == null) return;
    if (s[close + 1] !== "(") return;
    let k = close + 2;
    while (k < s.length && s[k] !== ")" && !isWhitespace(s[k])) {
      k += 1;
    }
    return s[k] === ")" ? k + 1 : undefined;
  } else if (c === "<") {
    let k = i + 1;
    while (k < s.length && !isWhitespace(s[k]) && s[k] !== "<" && s[k] !== ">") {
      k += 1;
    }
    return k > i + 1 && s[k] === ">" ? k + 1 : undefined;
  } else if (c === "h" || c === "H") {
    const rest = s
      .slice(i, Math.min(s.length, i + 8))
      .join("")
      .toLowerCase();
    if (rest.startsWith("http://") || rest.startsWith("https://")) {
      let k = i;
      while (k < s.length && !isWhitespace(s[k])) {
        k += 1;
      }
      return k;
    } else {
      return;
    }
  } else {
    return;
  }
}

/** The shorthand that starts at `i`, as the length it takes and what it becomes. `undefined` leaves the text alone. */
export function shorthandAt(
  s: string[],
  i: number,
  prev: string | undefined,
  config: Config,
): [number, string] | undefined {
  const combos = config.times && config.dates;
  if (combos) {
    const selectedTimeAt = timeAt(s, i, prev);
    if (selectedTimeAt != null) {
      const [tEnd, clock] = selectedTimeAt;
      const rawTEnd = s[tEnd];
      if (rawTEnd != null && ws(rawTEnd)) {
        let d = tEnd;
        while (ws(s[d])) {
          d += 1;
        }
        const nextDateAt = dateAt(s, d, " ");
        if (nextDateAt != null) {
          const [end, written] = nextDateAt;
          return [end - i, convertBoth(clock, written, config, s, i, end)];
        }
      }
    }
    const selectedDateAt = dateAt(s, i, prev);
    if (selectedDateAt != null) {
      const [dEnd, written] = selectedDateAt;
      const rawDEnd = s[dEnd];
      if (rawDEnd != null && ws(rawDEnd)) {
        let t = dEnd;
        while (ws(s[t])) {
          t += 1;
        }
        const nextTimeAt = timeAt(s, t, " ");
        if (nextTimeAt != null) {
          const [end, clock] = nextTimeAt;
          return [end - i, convertBoth(clock, written, config, s, i, end)];
        }
      }
    }
  }
  {
    const match = config.times ? timeAt(s, i, prev) : undefined;
    if (match) {
      const [end, clock] = match;
      const text = s.slice(i, end).join("");
      const matchedUnix = timeUnix(clock, config, undefined, config.roll);
      const replaced =
        (matchedUnix == null ? undefined : markdown(matchedUnix, code(config, "Time"))) ?? text;
      return [end - i, replaced];
    }
  }
  {
    const match = config.dates ? dateAt(s, i, prev) : undefined;
    if (match) {
      const [end, written] = match;
      const text = s.slice(i, end).join("");
      const matchedValue7 = dateYmd(written, config);
      const replaced =
        (matchedValue7 == null
          ? undefined
          : markdown(
              at(matchedValue7[0], matchedValue7[1], matchedValue7[2], 0, 0, 0, config.offset),
              code(config, "Date"),
            )) ?? text;
      return [end - i, replaced];
    }
  }
  if (config.relative && !(prev != null && word(prev))) {
    if (matchesWord(s, i, "in") && ws(s[i + 2])) {
      let k = i + 2;
      while (ws(s[k])) {
        k += 1;
      }
      const selectedDurationAt = durationAt(s, k);
      if (selectedDurationAt != null) {
        const [end, parts] = selectedDurationAt;
        if (agoAt(s, end) != null) {
          const stop = agoAt(s, end) ?? end;
          return [stop - i, s.slice(i, stop).join("")];
        }
        const unix = addParts(config.now, config.offset, parts, 1);
        return [end - i, markdown(unix, "R")];
      }
    } else {
      const duration = digit(s[i]) ? durationAt(s, i) : undefined;
      if (!duration) return;
      const [end, parts] = duration;
      const stop = agoAt(s, end);
      if (stop != null) {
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
  const text = s.slice(from, to).join("");
  const day = dateYmd(written, config);
  if (day == null) return text;
  const unix = timeUnix(clock, config, day, false);
  if (unix != null) {
    return markdown(unix, code(config, "DateTime"));
  } else return text;
}

/** BetterDiscord's: times, dates and relative times typed plainly. Code, links, URLs and mentions go as written, and a backslash in front of a time keeps it. */
export function plain(text: string, config: Config) {
  const s = Array.from(text);
  let out = "";
  let i = 0;
  while (i < s.length) {
    const end = skipped(s, i);
    if (end != null) {
      out += s.slice(i, end).join("");
      i = end;
      continue;
    }
    {
      const escaped = s[i] === "\\" ? shorthandAt(s, i + 1, "\\", config) : undefined;
      if (escaped) {
        const [len] = escaped;
        out += s.slice(i + 1, i + 1 + len).join("");
        i += 1 + len;
        continue;
      }
    }
    const prev = i === 0 ? undefined : s[i - 1];
    const selectedShorthandAt = shorthandAt(s, i, prev, config);
    if (selectedShorthandAt != null) {
      const [len, replacement] = selectedShorthandAt;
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
  while (true) {
    const start = rest.indexOf("<t:");
    if (start < 0) break;
    out += rest.slice(0, start);
    const after = rest.slice(start + 3);
    const match = findItem(after, ">");
    if (match == null) {
      out += rest.slice(start);
      return out;
    }
    const close = match;
    const [nextNumber, format] = splitOnce(after.slice(0, close), ":") ?? [after.slice(0, close), "f"];
    const unix = parseInteger(nextNumber);
    if (unix != null) {
      out += example(unix, format, offset, now, us);
    } else if (isFailure(unix)) {
      out += rest.slice(start, start + 3 + close + 1);
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

/** A time as the picker's field takes it: `18:30`, `18:30:15`, `6:30 pm`, `6pm`. */
export function parseClock(text: string): [number, number, number] | undefined {
  const s = Array.from(text.trim());
  const hourDigits = digits(s, 0, 1, 2);
  if (hourDigits == null) return;
  const hours = number(s, 0, hourDigits);
  let k = hourDigits;
  let [minutes, seconds] = [0, 0];
  const hasMinutes = s[k] === ":";
  if (hasMinutes) {
    const result = digits(s, k + 1, 2, 2);
    if (result == null) return;
    minutes = number(s, k + 1, 2);
    k += 3;
    if (s[k] === ":") {
      const result2 = digits(s, k + 1, 2, 2);
      if (result2 == null) return;
      seconds = number(s, k + 1, 2);
      k += 3;
    }
  }
  while (ws(s[k])) {
    k += 1;
  }
  const rest = s.slice(k).join("").toLowerCase();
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
    if (!(hours >= 1 && hours < 12 + 1)) return;
    nextHours = (hours % 12) + (nextPm ? 12 : 0);
  } else if (!hasMinutes || hours > 23) {
    return;
  } else {
    nextHours = hours;
  }
  return [nextHours, minutes, seconds];
}

/** A date as the picker's field takes it: `2026-12-24`, or day first / month first by the setting. */
export function parseDay(text: string, monthFirst: boolean): [number, number, number] | undefined {
  const s = Array.from(text.trim());
  const pair = dateAt(s, 0, undefined);
  if (pair == null) return;
  const [end, written] = pair;
  if (end !== s.length) return;
  const third = written.third;
  if (third == null) return;
  const a = parseInteger(written.first);
  const b = parseInteger(written.second);
  const c = parseInteger(third);
  if (a == null || b == null || c == null) return;
  const [year, month, day] = written.first.length === 4 ? [a, b, c] : monthFirst ? [c, a, b] : [c, b, a];
  const nextYear = third.length === 2 && written.first.length !== 4 ? year + 2000 : year;
  return validDate(nextYear, month, day) ? [nextYear, month, day] : undefined;
}
export function dayText(c: Civil) {
  return `${String(c.year).padStart(4, "0")}-${String(c.month).padStart(2, "0")}-${String(c.day).padStart(2, "0")}`;
}
export function clockText(c: Civil) {
  return `${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}`;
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
function relativeUnit(s: number): [number, string] {
  if (s < 90) return [1, "minute"];
  if (s < 45 * 60) return [Math.trunc((s + 30) / 60), "minute"];
  if (s < 90 * 60) return [1, "hour"];
  if (s < 22 * 3600) return [Math.trunc((s + 1800) / 3600), "hour"];
  if (s < 36 * 3600) return [1, "day"];
  if (s < 26 * 86_400) return [Math.trunc((s + 43_200) / 86_400), "day"];
  if (s < 45 * 86_400) return [1, "month"];
  if (s < 320 * 86_400) return [Math.trunc((s + 15 * 86_400) / (30 * 86_400)), "month"];
  return [Math.trunc((s + 182 * 86_400) / (365 * 86_400)), "year"];
}
