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
export function civil(days) {
  let weekday = h.integer(h.rem_euclid(days + 4, 7));
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let day_of_era = h.rem_euclid(z, 146_097);
  let year_of_era = Math.trunc(
    (day_of_era -
      Math.trunc(day_of_era / 1460) +
      Math.trunc(day_of_era / 36_524) -
      Math.trunc(day_of_era / 146_096)) /
      365,
  );
  let day_of_year =
    day_of_era - (365 * year_of_era + Math.trunc(year_of_era / 4) - Math.trunc(year_of_era / 100));
  let mp = Math.trunc((5 * day_of_year + 2) / 153);
  let day = day_of_year - Math.trunc((153 * mp + 2) / 5) + 1;
  let month1;
  if (mp < 10) {
    month1 = mp + 3;
  } else {
    month1 = mp - 9;
  }

  let year = year_of_era + era * 400 + Number(month1 <= 2);
  return [year, h.integer(month1), day, weekday];
}
export function ordinal(day) {
  let suffix2;
  {
    const value3 = [day % 10, day % 100];
    if (value3[1] >= 11 && value3[1] <= 13) {
      suffix2 = "th";
    } else if (value3[0] === 1) {
      suffix2 = "st";
    } else if (value3[0] === 2) {
      suffix2 = "nd";
    } else if (value3[0] === 3) {
      suffix2 = "rd";
    } else {
      suffix2 = "th";
    }
  }
  return `${day}${suffix2}`;
}
export function format(local_secs, pattern) {
  let value4 = civil(h.div_euclid(local_secs, 86_400));
  let year = value4[0];
  let month = value4[1];
  let day = value4[2];
  let weekday = value4[3];
  let in_day = h.rem_euclid(local_secs, 86_400);
  let value5 = [Math.trunc(in_day / 3600), Math.trunc((in_day % 3600) / 60), in_day % 60];
  let hour = value5[0];
  let minute = value5[1];
  let second = value5[2];
  let twelve6;
  if (h.equal(hour % 12, 0)) {
    twelve6 = 12;
  } else {
    twelve6 = hour % 12;
  }

  let out = "";
  let rest = pattern;
  while (!h.is_empty(rest)) {
    {
      let inner = h.strip_prefix(rest, "[");
      if (inner != null) {
        let end = h.find(inner, "]") ?? h.len(inner);
        out += inner.slice(0, end);
        rest = h.get(inner, h.range(end + 1, undefined)) ?? "";
        continue;
      }
    }
    let value8 = h.find(h.iter(TOKENS), (token) => h.starts_with(rest, token));
    if (!(value8 != null)) {
      let chars = h.chars(rest);
      out = h.extended(out, chars.next());
      rest = h.as_str(chars);
      continue;
    }
    let token = value8;
    {
      const value9 = token;
      if (value9 === "YYYY") {
        out += `${h.format(year, "04")}`;
      } else if (value9 === "YY") {
        out += `${h.format(h.rem_euclid(year, 100), "02")}`;
      } else if (value9 === "MMMM") {
        out += MONTHS[month - 1];
      } else if (value9 === "MMM") {
        out += MONTHS[month - 1].slice(0, 3);
      } else if (value9 === "MM") {
        out += `${h.format(month, "02")}`;
      } else if (value9 === "M") {
        out += h.to_string(month);
      } else if (value9 === "Do") {
        out += ordinal(day);
      } else if (value9 === "DD") {
        out += `${h.format(day, "02")}`;
      } else if (value9 === "D") {
        out += h.to_string(day);
      } else if (value9 === "dddd") {
        out += DAYS[weekday];
      } else if (value9 === "ddd") {
        out += DAYS[weekday].slice(0, 3);
      } else if (value9 === "HH") {
        out += `${h.format(hour, "02")}`;
      } else if (value9 === "H") {
        out += h.to_string(hour);
      } else if (value9 === "hh") {
        out += `${h.format(twelve6, "02")}`;
      } else if (value9 === "h") {
        out += h.to_string(twelve6);
      } else if (value9 === "mm") {
        out += `${h.format(minute, "02")}`;
      } else if (value9 === "m") {
        out += h.to_string(minute);
      } else if (value9 === "ss") {
        out += `${h.format(second, "02")}`;
      } else if (value9 === "s") {
        out += h.to_string(second);
      } else if (value9 === "A") {
        out += (() => {
          if (hour < 12) {
            return "AM";
          } else {
            return "PM";
          }
        })();
      } else {
        out += (() => {
          if (hour < 12) {
            return "am";
          } else {
            return "pm";
          }
        })();
      }
    }
    rest = rest.slice(h.len(token), undefined);
  }

  return out;
}
