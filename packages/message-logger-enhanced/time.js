import * as h from "../../kit/helpers";
export function civil(ms) {
  let secs = Math.trunc(ms / 1000);
  let value1 = [Math.trunc(secs / 86_400), secs % 86_400];
  let days = value1[0];
  let rest = value1[1];
  let z = h.integer(days) + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = h.integer(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  let month = h.integer(
    (() => {
      if (mp < 10) {
        return mp + 3;
      } else {
        return mp - 9;
      }
    })(),
  );
  let year = yoe + era * 400 + Number(month <= 2);
  return Object.assign(new Civil(), {
    year: year,
    month: month,
    day: day,
    hour: h.integer(Math.trunc(rest / 3600)),
    minute: h.integer(Math.trunc((rest % 3600) / 60)),
    second: h.integer(rest % 60),
    milli: h.integer(ms % 1000),
  });
}
export function days_from_civil(year, month, day) {
  let y = year - Number(month <= 2);
  let era = h.div_euclid(y, 400);
  let yoe = y - era * 400;
  let mp = Number(
    (() => {
      if (month > 2) {
        return month - 3;
      } else {
        return month + 9;
      }
    })(),
  );
  let doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function iso(ms) {
  let c = civil(ms);
  return `${h.format(c.year, "04")}-${h.format(c.month, "02")}-${h.format(c.day, "02")}T${h.format(c.hour, "02")}:${h.format(c.minute, "02")}:${h.format(c.second, "02")}.${h.format(c.milli, "03")}Z`;
}
export function parse_iso(text) {
  try {
    let text2 = text.trim();
    let value4 = (() => {
      const value3 = h.split_once(text2, ["T", " "]);
      if (value3 != null) {
        let date = value3[0];
        let time = value3[1];
        return [date, time];
      } else if (value3 == null) {
        return [text2, undefined];
      }
    })();
    let date = value4[0];
    let time = value4[1];
    let parts = h.split(date, ["-", "/"]);
    let year = h.requireValue(h.ok(h.parse(h.requireValue(parts.next()))));
    let month = h.requireValue(h.map_or(parts.next(), 1, (m) => h.ok(h.parse(m))));
    let day = h.requireValue(h.map_or(parts.next(), 1, (d) => h.ok(h.parse(d))));
    if (
      parts.next() != null ||
      !h.contains(h.range(1, 12 + 1), month) ||
      !h.contains(h.range(1, 31 + 1), day) ||
      year < 1970
    ) {
      return undefined;
    }

    let seconds = days_from_civil(year, month, day) * 86_400;
    let milli = 0;
    {
      let time6 = time;
      if (time6 != null) {
        let value8 = (() => {
          const value7 = h.otherwise(h.find(time6, ["Z", "z", "+"]), () => h.rfind(time6, "-"));
          if (value7 != null) {
            let at = value7;
            return [time6.slice(0, at), time6.slice(at, undefined)];
          } else if (value7 == null) {
            return [time6, ""];
          }
        })();
        let clock = value8[0];
        let offset = value8[1];
        let value9 = h.split_once(clock, ".") ?? [clock, ""];
        let clock10 = value9[0];
        let fraction = value9[1];
        let hms = h.split(clock10, ":");
        let hour = h.requireValue(h.ok(h.parse(h.requireValue(hms.next()))));
        let minute = h.requireValue(h.map_or(hms.next(), 0, (m) => h.ok(h.parse(m))));
        let second = h.requireValue(h.map_or(hms.next(), 0, (s) => h.ok(h.parse(s))));
        if (hour > 24 || minute > 59 || second > 60) {
          return undefined;
        }

        seconds += hour * 3600 + minute * 60 + second;
        if (!h.is_empty(fraction)) {
          let digits = h.joinText(h.chars(fraction).take(3));
          milli = h.requireValue(h.ok(h.parse(digits))) * h.pow(10, 3 - h.integer(h.len(digits)));
        }

        {
          let value11;
          let sign;
          if (
            ((value11 = h.filter(h.chars(offset).next(), (c) => h.equal(c, "+") || h.equal(c, "-"))),
            value11 != null) &&
            ((sign = value11), true)
          ) {
            let value12 = h.split_once(offset.slice(1, undefined), ":") ?? [offset.slice(1, undefined), "0"];
            let h13 = value12[0];
            let m = value12[1];
            let shift = h.requireValue(h.ok(h.parse(h13))) * 3600 + h.requireValue(h.ok(h.parse(m))) * 60;
            seconds -= (() => {
              if (h.equal(sign, "+")) {
                return shift;
              } else {
                return -shift;
              }
            })();
          }
        }
      }
    }
    return h.ok(Number(seconds * 1000 + milli));
  } catch (error) {
    return h.propagate(error);
  }
}
export function local_text(ms, offset_minutes) {
  let shifted = h.integer(Math.max(h.integer(ms) + offset_minutes * 60_000, 0));
  let c = civil(shifted);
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
