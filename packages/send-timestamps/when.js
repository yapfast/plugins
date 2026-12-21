import * as h from "../../kit/helpers";
export function days_from_civil(year, month, day) {
  let year1;
  if (month <= 2) {
    year1 = year - 1;
  } else {
    year1 = year;
  }

  let era = h.div_euclid(year1, 400);
  let yoe = year1 - era * 400;
  let doy = Math.trunc((153 * ((month + 9) % 12) + 2) / 5) + day - 1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function civil_from_days(days) {
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month2;
  if (mp < 10) {
    month2 = mp + 3;
  } else {
    month2 = mp - 9;
  }

  return [yoe + era * 400 + Number(month2 <= 2), h.integer(month2), h.integer(day)];
}
export function days_in_month(year, month) {
  const value3 = month;
  if (
    value3 === 1 ||
    value3 === 3 ||
    value3 === 5 ||
    value3 === 7 ||
    value3 === 8 ||
    value3 === 10 ||
    value3 === 12
  ) {
    return 31;
  } else if (value3 === 4 || value3 === 6 || value3 === 9 || value3 === 11) {
    return 30;
  } else if (true && (() => (h.equal(year % 4, 0) && !h.equal(year % 100, 0)) || h.equal(year % 400, 0))()) {
    return 29;
  } else {
    return 28;
  }
}
export function valid_date(year, month, day) {
  return (
    h.contains(h.range(1, 12 + 1), month) &&
    day >= 1 &&
    day <= Number(days_in_month(year, h.integer(month))) &&
    h.contains(h.range(1, 9999 + 1), year)
  );
}
export function civil(unix, offset) {
  let local = unix + offset * 60;
  let days = h.div_euclid(local, 86_400);
  let secs = h.rem_euclid(local, 86_400);
  let value4 = civil_from_days(days);
  let year = value4[0];
  let month = value4[1];
  let day = value4[2];
  return Object.assign(new Civil(), {
    year: year,
    month: month,
    day: day,
    hour: h.integer(Math.trunc(secs / 3600)),
    minute: h.integer(Math.trunc((secs % 3600) / 60)),
    second: h.integer(secs % 60),
    weekday: h.integer(h.rem_euclid(days + 4, 7)),
  });
}
export function at(year, month, day, hour, minute, second, offset) {
  return days_from_civil(year, month, day) * 86_400 + hour * 3600 + minute * 60 + second - offset * 60;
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
export function markdown(unix, format) {
  if (h.is_empty(format)) {
    return `<t:${unix}>`;
  } else {
    return `<t:${unix}:${format}>`;
  }
}
export function format_name(format) {
  const value5 = format;
  if (value5 === "R") {
    return "Relative time";
  } else if (value5 === "t") {
    return "Short time";
  } else if (value5 === "T") {
    return "Long time";
  } else if (value5 === "d") {
    return "Short date";
  } else if (value5 === "s") {
    return "Short date and time";
  } else if (value5 === "S") {
    return "Short date, long time";
  } else if (value5 === "D") {
    return "Long date";
  } else if (value5 === "f") {
    return "Long date, short time";
  } else if (value5 === "F") {
    return "Full date and time";
  } else {
    return "Timestamp";
  }
}
export function example(unix, format, offset, now, us) {
  let c = civil(unix, offset);
  let clock = (seconds) => {
    let s6;
    if (seconds) {
      s6 = `:${h.format(c.second, "02")}`;
    } else {
      s6 = "";
    }

    if (us) {
      let hour7;
      if (h.equal(c.hour % 12, 0)) {
        hour7 = 12;
      } else {
        hour7 = c.hour % 12;
      }

      return `${hour7}:${h.format(c.minute, "02")}${s6} ${(() => {
        if (c.hour < 12) {
          return "AM";
        } else {
          return "PM";
        }
      })()}`;
    } else {
      return `${h.format(c.hour, "02")}:${h.format(c.minute, "02")}${s6}`;
    }
  };
  let short_date8;
  if (us) {
    short_date8 = `${h.format(c.month, "02")}/${h.format(c.day, "02")}/${c.year}`;
  } else {
    short_date8 = `${h.format(c.day, "02")}/${h.format(c.month, "02")}/${c.year}`;
  }

  let long_date9;
  if (us) {
    long_date9 = `${MONTHS[h.integer(c.month) - 1]} ${c.day}, ${c.year}`;
  } else {
    long_date9 = `${c.day} ${MONTHS[h.integer(c.month) - 1]} ${c.year}`;
  }

  {
    const value10 = format;
    if (value10 === "t") {
      return clock(false);
    } else if (value10 === "T") {
      return clock(true);
    } else if (value10 === "d") {
      return short_date8;
    } else if (value10 === "s") {
      return `${short_date8}, ${clock(false)}`;
    } else if (value10 === "S") {
      return `${short_date8}, ${clock(true)}`;
    } else if (value10 === "D") {
      return long_date9;
    } else if (value10 === "F") {
      return `${DAYS[h.integer(c.weekday)]}, ${long_date9} ${clock(false)}`;
    } else if (value10 === "R") {
      return relative(unix - now);
    } else {
      return `${long_date9} ${clock(false)}`;
    }
  }
}
export function relative(seconds) {
  let future = seconds > 0;
  let s = Math.abs(seconds);
  if (s < 45) return future ? "in a few seconds" : "a few seconds ago";
  let value11 = (() => {
    if (s < 90) {
      return [1, "minute"];
    } else {
      if (s < 45 * 60) {
        return [Math.trunc((s + 30) / 60), "minute"];
      } else {
        if (s < 90 * 60) {
          return [1, "hour"];
        } else {
          if (s < 22 * 3600) {
            return [Math.trunc((s + 1800) / 3600), "hour"];
          } else {
            if (s < 36 * 3600) {
              return [1, "day"];
            } else {
              if (s < 26 * 86_400) {
                return [Math.trunc((s + 43_200) / 86_400), "day"];
              } else {
                if (s < 45 * 86_400) {
                  return [1, "month"];
                } else {
                  if (s < 320 * 86_400) {
                    return [Math.trunc((s + 15 * 86_400) / (30 * 86_400)), "month"];
                  } else {
                    return [Math.trunc((s + 182 * 86_400) / (365 * 86_400)), "year"];
                  }
                }
              }
            }
          }
        }
      }
    }
  })();
  let n = value11[0];
  let unit = value11[1];
  let words12;
  if (h.equal(n, 1)) {
    const value13 = unit;
    if (value13 === "hour") {
      words12 = "an hour";
    } else {
      let other = value13;
      words12 = `a ${other}`;
    }
  } else {
    words12 = `${n} ${unit}s`;
  }

  if (future) {
    return `in ${words12}`;
  } else {
    return `${words12} ago`;
  }
}
export function ws(c) {
  return h.equal(c, " ") || h.equal(c, "\t");
}
export function word(c) {
  return h.is_ascii_alphanumeric(c) || h.equal(c, "_");
}
export function at_char(s, i) {
  return h.get(s, i);
}
export function digit(c) {
  return h.is_some_and(c, (c14) => h.is_ascii_digit(c14));
}
export function digits(s, i, min, max) {
  let n = 0;
  while (n < max && digit(at_char(s, i + n))) {
    n += 1;
  }

  return n >= min ? n : undefined;
}
export function number(s, i, n) {
  return h.parse(h.joinText(h.iter(s.slice(i, i + n)))) ?? 0;
}
export function time_at(s, i, prev) {
  try {
    if (h.is_some_and(prev, (p) => word(p) || h.equal(p, ".") || h.equal(p, ":"))) {
      return undefined;
    }

    let h15 = h.requireValue(digits(s, i, 1, 2));
    let hours = number(s, i, h15);
    let k = i + h15;
    let minutes = undefined;
    if (h.equal(at_char(s, k), ":") && digits(s, k + 1, 2, 2) != null) {
      let after = at_char(s, k + 3);
      let seconds_follow = h.equal(after, ":") && digit(at_char(s, k + 4));
      if (!digit(after) && !seconds_follow) {
        minutes = number(s, k + 1, 2);
        k += 3;
      }
    }

    let meridiem = undefined;
    let end = k;
    let q = k;
    let spaced = h.is_some_and(at_char(s, q), ws);
    if (spaced) {
      q += 1;
    }

    {
      let value16;
      let a;
      let m;
      if (
        ((value16 = [at_char(s, q), at_char(s, q + 1)]), value16[0] != null && value16[1] != null) &&
        ((a = value16[0]), true) &&
        ((m = value16[1]), true) &&
        (() => {
          const value17 = a;
          if (value17 === "a" || value17 === "A" || value17 === "p" || value17 === "P") {
            return true;
          } else {
            return false;
          }
        })() &&
        (() => {
          const value18 = m;
          if (value18 === "m" || value18 === "M") {
            return true;
          } else {
            return false;
          }
        })() &&
        !h.is_some_and(at_char(s, q + 2), word)
      ) {
        let r = q + 2;
        let greeting =
          spaced &&
          h.equal(a, "a") &&
          h.equal(m, "m") &&
          h.is_some_and(at_char(s, r), ws) &&
          (() => {
            while (h.is_some_and(at_char(s, r), ws)) {
              r += 1;
            }

            return h.is_some_and(
              at_char(s, r),
              (c) =>
                h.is_ascii_uppercase(c) ||
                (() => {
                  const value19 = c;
                  if (value19 === "\u{c4}" || value19 === "\u{d6}" || value19 === "\u{dc}") {
                    return true;
                  } else {
                    return false;
                  }
                })(),
            );
          })();
        if (!greeting) {
          meridiem = (() => {
            const value20 = a;
            if (value20 === "p" || value20 === "P") {
              return true;
            } else {
              return false;
            }
          })();
          end = q + 2;
        }
      }
    }
    if (minutes == null && meridiem == null) {
      return undefined;
    }

    return [end, Object.assign(new Clock(), { hours: hours, minutes: minutes ?? 0, meridiem: meridiem })];
  } catch (error) {
    return h.propagate(error);
  }
}
export function sep(c) {
  return (() => {
    const value21 = c;
    if (
      (value21 != null && value21 === ".") ||
      (value21 != null && value21 === "/") ||
      (value21 != null && value21 === "-")
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function date_at(s, i, prev) {
  if (h.is_some_and(prev, (p) => word(p) || h.equal(p, "."))) {
    return undefined;
  }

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
  for (const item22 of h.items(SHAPES)) {
    let groups = item22[0];
    let trailing_dot = item22[1];
    let at23 = i;
    let parts = [];
    let ok = true;
    for (const item24 of h.items(h.enumerate(h.iter(groups)))) {
      let index = item24[0];
      let min = item24[1][0];
      let max = item24[1][1];
      if (index > 0) {
        let want_dot = trailing_dot;
        let c = at_char(s, at23);
        if (
          !(() => {
            if (want_dot) {
              return h.equal(c, ".");
            } else {
              return sep(c);
            }
          })()
        ) {
          ok = false;
          break;
        }

        at23 += 1;
      }

      let value25 = digits(s, at23, min, max);
      if (!(value25 != null)) {
        ok = false;
        break;
      }
      let n = value25;
      parts = h.append(parts, h.joinText(h.iter(s.slice(at23, at23 + n))));
      at23 += n;
    }
    if (!ok) {
      continue;
    }

    if (trailing_dot) {
      if (!h.equal(at_char(s, at23), ".")) {
        continue;
      }

      at23 += 1;
    }

    let next = at_char(s, at23);
    if (h.is_some_and(next, word) || (sep(next) && !h.equal(next, "-") && digit(at_char(s, at23 + 1)))) {
      continue;
    }

    let third = h.clone(h.get(parts, 2));
    return [
      at23,
      Object.assign(new Written(), { first: h.clone(parts[0]), second: h.clone(parts[1]), third: third }),
    ];
  }
  return undefined;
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
export function matches_word(s, i, word_text) {
  let w = h.collect(h.chars(word_text));
  return (
    !h.is_empty(w) &&
    h.len(s) >= i + h.len(w) &&
    h.all(h.zip(h.iter(s.slice(i, i + h.len(w))), w), (arg26) => {
      let a = arg26[0];
      let b = arg26[1];
      return h.equal(a.toLowerCase(), b);
    })
  );
}
export function part_at(s, i) {
  try {
    let n = h.requireValue(digits(s, i, 1, 12));
    let amount = number(s, i, n);
    let k = i + n;
    let spaces = k;
    while (h.is_some_and(at_char(s, spaces), ws)) {
      spaces += 1;
    }

    for (const item27 of h.items(WORDS)) {
      let w = item27[0];
      let unit = item27[1];
      if (matches_word(s, spaces, w) && !h.is_some_and(at_char(s, spaces + h.len(w)), word)) {
        return [spaces + h.len(w), amount, unit];
      }
    }
    let unit28;
    {
      const value29 = at_char(s, k);
      if (value29 != null && value29 === "s") {
        unit28 = "Second";
      } else if (value29 != null && value29 === "m") {
        unit28 = "Minute";
      } else if (value29 != null && value29 === "h") {
        unit28 = "Hour";
      } else if (value29 != null && value29 === "d") {
        unit28 = "Day";
      } else if (value29 != null && value29 === "w") {
        unit28 = "Week";
      } else if (value29 != null && value29 === "y") {
        unit28 = "Year";
      } else {
        return undefined;
      }
    }
    k += 1;
    return !h.is_some_and(at_char(s, k), word) ? [k, amount, unit28] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function between(s, i) {
  let k = i;
  while (h.is_some_and(at_char(s, k), ws)) {
    k += 1;
  }

  if (h.equal(at_char(s, k), ",")) {
    k += 1;
    while (h.is_some_and(at_char(s, k), ws)) {
      k += 1;
    }

    return k;
  }

  if (k > i) {
    let a = k;
    if (matches_word(s, a, "and") && h.is_some_and(at_char(s, a + 3), ws)) {
      a += 3;
      while (h.is_some_and(at_char(s, a), ws)) {
        a += 1;
      }

      return a;
    }

    return k;
  }

  return undefined;
}
export function duration_at(s, i) {
  try {
    let value30 = h.requireValue(part_at(s, i));
    let end = value30[0];
    let amount = value30[1];
    let unit = value30[2];
    let parts = [[amount, unit]];
    {
      let value31;
      let next;
      while (((value31 = between(s, end)), value31 != null) && ((next = value31), true)) {
        let value32 = part_at(s, next);
        if (!(value32 != null)) {
          break;
        }
        let after = value32[0];
        let amount33 = value32[1];
        let unit34 = value32[2];
        parts = h.append(parts, [amount33, unit34]);
        end = after;
      }
    }
    return [end, parts];
  } catch (error) {
    return h.propagate(error);
  }
}
export function ago_at(s, i) {
  let k = i;
  if (!h.is_some_and(at_char(s, k), ws)) {
    return undefined;
  }

  while (h.is_some_and(at_char(s, k), ws)) {
    k += 1;
  }

  return matches_word(s, k, "ago") && !h.is_some_and(at_char(s, k + 3), word) ? k + 3 : undefined;
}
export function add_parts(now, offset, parts, sign) {
  let unix = now;
  for (const item35 of h.items(parts)) {
    let amount = item35[0];
    let unit = item35[1];
    let amount36 = amount * sign;
    {
      const value37 = unit;
      if (value37 === "Second") {
        unix += amount36;
      } else if (value37 === "Minute") {
        unix += amount36 * 60;
      } else if (value37 === "Hour") {
        unix += amount36 * 3600;
      } else if (value37 === "Day") {
        unix += amount36 * 86_400;
      } else if (value37 === "Week") {
        unix += amount36 * 7 * 86_400;
      } else if (value37 === "Month" || value37 === "Year") {
        let c = civil(unix, offset);
        let months =
          c.year * 12 +
          Number(c.month) -
          1 +
          amount36 *
            (() => {
              if (h.equal(unit, "Year")) {
                return 12;
              } else {
                return 1;
              }
            })();
        let value38 = [h.div_euclid(months, 12), h.integer(h.rem_euclid(months, 12)) + 1];
        let year = value38[0];
        let month = value38[1];
        let day = Math.min(c.day, days_in_month(year, month));
        unix = at(
          year,
          Number(month),
          Number(day),
          Number(c.hour),
          Number(c.minute),
          Number(c.second),
          offset,
        );
      }
    }
  }
  return unix;
}
export function code(config, kind) {
  const value39 = [config.style, kind];
  if (value39[0] === "Short" && value39[1] === "Time") {
    return "t";
  } else if (value39[0] === "Short" && value39[1] === "Date") {
    return "d";
  } else if (value39[0] === "Short" && value39[1] === "DateTime") {
    return "s";
  } else if (value39[0] === "Long" && value39[1] === "Time") {
    return "T";
  } else if (value39[0] === "Long" && value39[1] === "Date") {
    return "D";
  } else if (value39[0] === "Long" && value39[1] === "DateTime") {
    return "F";
  } else if (value39[0] === "Relative") {
    return "R";
  }
}
export function time_unix(clock, config, date, roll) {
  let hours = clock.hours;
  {
    let pm = clock.meridiem;
    if (pm != null) {
      if (!h.contains(h.range(1, 12 + 1), hours)) {
        return undefined;
      }

      hours =
        (hours % 12) +
        (() => {
          if (pm) {
            return 12;
          } else {
            return 0;
          }
        })();
    } else {
      if (hours > 24 || (h.equal(hours, 24) && clock.minutes > 0)) {
        return undefined;
      }
    }
  }
  if (clock.minutes > 59) {
    return undefined;
  }

  let value43 = (() => {
    const value41 = date;
    if (value41 != null) {
      let date42 = value41;
      return date42;
    } else if (value41 == null) {
      let c = civil(config.now, config.offset);
      return [c.year, Number(c.month), Number(c.day)];
    }
  })();
  let y = value43[0];
  let m = value43[1];
  let d = value43[2];
  let unix = at(y, m, d, hours, clock.minutes, 0, config.offset);
  if (roll && date == null && unix < config.now) {
    unix += 86_400;
  }

  return unix;
}
export function date_ymd(written, config) {
  try {
    let this_year = civil(config.now, config.offset).year;
    let value44 = [
      h.requireValue(h.ok(h.parse(written.first))),
      h.requireValue(h.ok(h.parse(written.second))),
    ];
    let a = value44[0];
    let b = value44[1];
    let value45 = written.third;
    if (!(value45 != null)) {
      if (!config.yearless) {
        return undefined;
      }

      let value46 = (() => {
        if (config.month_first) {
          return [b, a];
        } else {
          return [a, b];
        }
      })();
      let day = value46[0];
      let month = value46[1];
      return valid_date(this_year, month, day) ? [this_year, month, day] : undefined;
    }
    let third = value45;
    let c = h.requireValue(h.ok(h.parse(third)));
    let value49 = (() => {
      if (h.equal(h.len(written.first), 4)) {
        return [a, b, c];
      } else {
        let value47 = (() => {
          if (config.month_first) {
            return [b, a];
          } else {
            return [a, b];
          }
        })();
        let day = value47[0];
        let month = value47[1];
        let year48;
        if (h.equal(h.len(third), 2)) {
          year48 =
            c +
            (() => {
              if (c + 2000 > this_year + 20) {
                return 1900;
              } else {
                return 2000;
              }
            })();
        } else {
          year48 = c;
        }

        return [year48, month, day];
      }
    })();
    let year = value49[0];
    let month = value49[1];
    let day = value49[2];
    return valid_date(year, month, day) ? [year, month, day] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function backticked(text, config) {
  let s = h.collect(h.chars(text));
  let out = "";
  let i = 0;
  while (i < h.len(s)) {
    {
      let value50;
      let end;
      let replacement;
      if (
        h.equal(s[i], "`") &&
        ((value50 = backtick_at(s, i, config)), value50 != null) &&
        ((end = value50[0]), true) &&
        ((replacement = value50[1]), true)
      ) {
        out += replacement;
        i = end;
        continue;
      }
    }
    out = h.append(out, s[i]);
    i += 1;
  }

  return out;
}
export function backtick_at(s, i, config) {
  try {
    let h51 = h.requireValue(digits(s, i + 1, 1, 2));
    let k = i + 1 + h51;
    if (!h.equal(at_char(s, k), ":") || digits(s, k + 1, 2, 2) == null) {
      return undefined;
    }

    let hours = number(s, i + 1, h51);
    let minutes = number(s, k + 1, 2);
    k += 3;
    if (h.equal(at_char(s, k), " ")) {
      k += 1;
    }

    let meridiem = undefined;
    {
      let value52;
      let a;
      if (
        ((value52 = [at_char(s, k), at_char(s, k + 1)]),
        value52[0] != null && value52[1] != null && (value52[1] === "m" || value52[1] === "M")) &&
        ((a = value52[0]), true) &&
        (() => {
          const value53 = a;
          if (value53 === "a" || value53 === "A" || value53 === "p" || value53 === "P") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        meridiem = (() => {
          const value54 = a;
          if (value54 === "p" || value54 === "P") {
            return true;
          } else {
            return false;
          }
        })();
        k += 2;
      }
    }
    if (!h.equal(at_char(s, k), "`")) {
      return undefined;
    }

    let end = k + 1;
    let clock = Object.assign(new Clock(), { hours: hours, minutes: minutes, meridiem: meridiem });
    let unix = h.requireValue(time_unix(clock, config, undefined, config.roll));
    return [end, markdown(unix, code(config, "Time"))];
  } catch (error) {
    return h.propagate(error);
  }
}
export function skipped(s, i) {
  try {
    let c = s[i];
    let find = (from, stop, want) => {
      let k = from;
      while (k < h.len(s)) {
        if (h.equal(s[k], want)) {
          return k;
        }

        if (stop(s[k])) {
          return undefined;
        }

        k += 1;
      }

      return undefined;
    };
    {
      const value55 = c;
      if (value55 === "`") {
        if (h.equal(h.get(s, i + 1), "`") && h.equal(h.get(s, i + 2), "`")) {
          let k = i + 3;
          while (k + 2 < h.len(s)) {
            if (h.equal(s[k], "`") && h.equal(s[k + 1], "`") && h.equal(s[k + 2], "`")) {
              return k + 3;
            }

            k += 1;
          }
        }

        return h.map(
          find(i + 1, (c56) => h.equal(c56, "\n"), "`"),
          (k) => k + 1,
        );
      } else if (value55 === "[") {
        let close = h.requireValue(find(i + 1, (c57) => h.equal(c57, "\n"), "]"));
        if (!h.equal(h.get(s, close + 1), "(")) {
          return undefined;
        }

        let k = close + 2;
        while (k < h.len(s) && !h.equal(s[k], ")") && !h.is_whitespace(s[k])) {
          k += 1;
        }

        return h.equal(h.get(s, k), ")") ? k + 1 : undefined;
      } else if (value55 === "<") {
        let k = i + 1;
        while (k < h.len(s) && !h.is_whitespace(s[k]) && !h.equal(s[k], "<") && !h.equal(s[k], ">")) {
          k += 1;
        }

        return k > i + 1 && h.equal(h.get(s, k), ">") ? k + 1 : undefined;
      } else if (value55 === "h" || value55 === "H") {
        let rest = h.joinText(h.iter(s.slice(i, Math.min(h.len(s), i + 8)))).toLowerCase();
        if (h.starts_with(rest, "http://") || h.starts_with(rest, "https://")) {
          let k = i;
          while (k < h.len(s) && !h.is_whitespace(s[k])) {
            k += 1;
          }

          return k;
        } else {
          return undefined;
        }
      } else {
        return undefined;
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function shorthand_at(s, i, prev, config) {
  let combos = config.times && config.dates;
  if (combos) {
    {
      let value58;
      let t_end;
      let clock;
      if (
        ((value58 = time_at(s, i, prev)), value58 != null) &&
        ((t_end = value58[0]), true) &&
        ((clock = value58[1]), true) &&
        h.is_some_and(at_char(s, t_end), ws)
      ) {
        let d = t_end;
        while (h.is_some_and(at_char(s, d), ws)) {
          d += 1;
        }

        {
          let value59;
          let end;
          let written;
          if (
            ((value59 = date_at(s, d, " ")), value59 != null) &&
            ((end = value59[0]), true) &&
            ((written = value59[1]), true)
          ) {
            return [end - i, convert_both(clock, written, config, s, i, end)];
          }
        }
      }
    }
    {
      let value60;
      let d_end;
      let written;
      if (
        ((value60 = date_at(s, i, prev)), value60 != null) &&
        ((d_end = value60[0]), true) &&
        ((written = value60[1]), true) &&
        h.is_some_and(at_char(s, d_end), ws)
      ) {
        let t = d_end;
        while (h.is_some_and(at_char(s, t), ws)) {
          t += 1;
        }

        {
          let value61;
          let end;
          let clock;
          if (
            ((value61 = time_at(s, t, " ")), value61 != null) &&
            ((end = value61[0]), true) &&
            ((clock = value61[1]), true)
          ) {
            return [end - i, convert_both(clock, written, config, s, i, end)];
          }
        }
      }
    }
  }

  {
    let value62;
    let end;
    let clock;
    if (
      config.times &&
      ((value62 = time_at(s, i, prev)), value62 != null) &&
      ((end = value62[0]), true) &&
      ((clock = value62[1]), true)
    ) {
      let text = h.joinText(h.iter(s.slice(i, end)));
      let replaced =
        h.map(time_unix(clock, config, undefined, config.roll), (unix) =>
          markdown(unix, code(config, "Time")),
        ) ?? text;
      return [end - i, replaced];
    }
  }
  {
    let value63;
    let end;
    let written;
    if (
      config.dates &&
      ((value63 = date_at(s, i, prev)), value63 != null) &&
      ((end = value63[0]), true) &&
      ((written = value63[1]), true)
    ) {
      let text = h.joinText(h.iter(s.slice(i, end)));
      let replaced =
        h.map(date_ymd(written, config), (arg64) => {
          let y = arg64[0];
          let m = arg64[1];
          let d = arg64[2];
          return markdown(at(y, m, d, 0, 0, 0, config.offset), code(config, "Date"));
        }) ?? text;
      return [end - i, replaced];
    }
  }
  if (config.relative && !h.is_some_and(prev, word)) {
    if (matches_word(s, i, "in") && h.is_some_and(at_char(s, i + 2), ws)) {
      let k = i + 2;
      while (h.is_some_and(at_char(s, k), ws)) {
        k += 1;
      }

      {
        let value65;
        let end;
        let parts;
        if (
          ((value65 = duration_at(s, k)), value65 != null) &&
          ((end = value65[0]), true) &&
          ((parts = value65[1]), true)
        ) {
          if (ago_at(s, end) != null) {
            let stop = ago_at(s, end) ?? end;
            return [stop - i, h.joinText(h.iter(s.slice(i, stop)))];
          }

          let unix = add_parts(config.now, config.offset, parts, 1);
          return [end - i, markdown(unix, "R")];
        }
      }
    } else {
      let value66;
      let end;
      let parts;
      let value67;
      let stop;
      if (
        digit(at_char(s, i)) &&
        ((value66 = duration_at(s, i)), value66 != null) &&
        ((end = value66[0]), true) &&
        ((parts = value66[1]), true) &&
        ((value67 = ago_at(s, end)), value67 != null) &&
        ((stop = value67), true)
      ) {
        let unix = add_parts(config.now, config.offset, parts, -1);
        return [stop - i, markdown(unix, "R")];
      }
    }
  }

  return undefined;
}
export function convert_both(clock, written, config, s, from, to) {
  let text = h.joinText(h.iter(s.slice(from, to)));
  let value68 = date_ymd(written, config);
  if (!(value68 != null)) {
    return text;
  }
  let day = value68;
  {
    const value69 = time_unix(clock, config, day, false);
    if (value69 != null) {
      let unix = value69;
      return markdown(unix, code(config, "DateTime"));
    } else if (value69 == null) {
      return text;
    }
  }
}
export function plain(text, config) {
  let s = h.collect(h.chars(text));
  let out = "";
  let i = 0;
  while (i < h.len(s)) {
    {
      let end = skipped(s, i);
      if (end != null) {
        out = h.extended(out, s.slice(i, end));
        i = end;
        continue;
      }
    }
    {
      let value71;
      let len;
      if (
        h.equal(s[i], "\\") &&
        ((value71 = shorthand_at(s, i + 1, "\\", config)), value71 != null) &&
        ((len = value71[0]), true)
      ) {
        out = h.extended(out, s.slice(i + 1, i + 1 + len));
        i += 1 + len;
        continue;
      }
    }
    let prev72;
    if (h.equal(i, 0)) {
      prev72 = undefined;
    } else {
      prev72 = s[i - 1];
    }

    {
      let value73;
      let len;
      let replacement;
      if (
        ((value73 = shorthand_at(s, i, prev72, config)), value73 != null) &&
        ((len = value73[0]), true) &&
        ((replacement = value73[1]), true)
      ) {
        out += replacement;
        i += Math.max(len, 1);
        continue;
      }
    }
    out = h.append(out, s[i]);
    i += 1;
  }

  return out;
}
export function spelled_out(text, offset, now, us) {
  let out = "";
  let rest = text;
  {
    let value74;
    let start;
    while (((value74 = h.find(rest, "<t:")), value74 != null) && ((start = value74), true)) {
      out += rest.slice(0, start);
      let after = rest.slice(start + 3, undefined);
      let value75 = h.find(after, ">");
      if (!(value75 != null)) {
        out += rest.slice(start, undefined);
        return out;
      }
      let close = value75;
      let value76 = h.split_once(after.slice(0, close), ":") ?? [after.slice(0, close), "f"];
      let number77 = value76[0];
      let format = value76[1];
      {
        const value78 = h.parse(number77);
        if (!h.failed(value78)) {
          let unix = value78;
          out += example(unix, format, offset, now, us);
        } else if (h.failed(value78)) {
          out += rest.slice(start, start + 3 + close + 1);
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export function parse_clock(text) {
  try {
    let s = h.collect(h.chars(text.trim()));
    let h79 = h.requireValue(digits(s, 0, 1, 2));
    let hours = number(s, 0, h79);
    let k = h79;
    let value80 = [0, 0];
    let minutes = value80[0];
    let seconds = value80[1];
    let has_minutes = h.equal(at_char(s, k), ":");
    if (has_minutes) {
      h.requireValue(digits(s, k + 1, 2, 2));
      minutes = number(s, k + 1, 2);
      k += 3;
      if (h.equal(at_char(s, k), ":")) {
        h.requireValue(digits(s, k + 1, 2, 2));
        seconds = number(s, k + 1, 2);
        k += 3;
      }
    }

    while (h.is_some_and(at_char(s, k), ws)) {
      k += 1;
    }

    let rest = h.joinText(h.iter(s.slice(k, undefined))).toLowerCase();
    let pm81;
    {
      const value82 = h.as_str(rest);
      if (value82 === "") {
        pm81 = undefined;
      } else if (value82 === "am") {
        pm81 = false;
      } else if (value82 === "pm") {
        pm81 = true;
      } else {
        return undefined;
      }
    }
    if (minutes > 59 || seconds > 59) {
      return undefined;
    }

    let hours83;
    {
      const value84 = pm81;
      if (value84 != null) {
        let pm85 = value84;

        if (!h.contains(h.range(1, 12 + 1), hours)) {
          return undefined;
        }

        hours83 =
          (hours % 12) +
          (() => {
            if (pm85) {
              return 12;
            } else {
              return 0;
            }
          })();
      } else if (value84 == null && (() => !has_minutes || hours > 23)()) {
        return undefined;
      } else if (value84 == null) {
        hours83 = hours;
      }
    }
    return [hours83, minutes, seconds];
  } catch (error) {
    return h.propagate(error);
  }
}
export function parse_day(text, month_first) {
  try {
    let s = h.collect(h.chars(text.trim()));
    let value86 = h.requireValue(date_at(s, 0, undefined));
    let end = value86[0];
    let written = value86[1];
    if (!h.equal(end, h.len(s))) {
      return undefined;
    }

    let third = h.requireValue(written.third);
    let value87 = [
      h.requireValue(h.ok(h.parse(written.first))),
      h.requireValue(h.ok(h.parse(written.second))),
      h.requireValue(h.ok(h.parse(third))),
    ];
    let a = value87[0];
    let b = value87[1];
    let c = value87[2];
    let value88 = (() => {
      if (h.equal(h.len(written.first), 4)) {
        return [a, b, c];
      } else {
        if (month_first) {
          return [c, a, b];
        } else {
          return [c, b, a];
        }
      }
    })();
    let year = value88[0];
    let month = value88[1];
    let day = value88[2];
    let year89;
    if (h.equal(h.len(third), 2) && !h.equal(h.len(written.first), 4)) {
      year89 = year + 2000;
    } else {
      year89 = year;
    }

    return valid_date(year89, month, day) ? [year89, month, day] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function day_text(c) {
  return `${h.format(c.year, "04")}-${h.format(c.month, "02")}-${h.format(c.day, "02")}`;
}
export function clock_text(c) {
  return `${h.format(c.hour, "02")}:${h.format(c.minute, "02")}`;
}
export class Config {
  offset = 0;
  now = 0;
  month_first = false;
  style = "Short";
  yearless = false;
  roll = false;
  times = false;
  dates = false;
  relative = false;
  static default_() {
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
  meridiem = undefined;
}
export class Written {
  first = "";
  second = "";
  third = undefined;
}
export class Style {
  static parse(text) {
    const value90 = text;
    if (value90 === "long") {
      return "Long";
    } else if (value90 === "relative") {
      return "Relative";
    } else {
      return "Short";
    }
  }
}
