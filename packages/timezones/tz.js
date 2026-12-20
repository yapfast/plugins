import * as h from "../../kit/helpers";
import * as zonesLib from "./zones";
export function short_name(name1, offset) {
  if (h.starts_with(name1, ["+", "-"]) || h.bytes(name1).all((byte) => h.is_ascii_digit(byte))) {
    return utc_offset(offset);
  }

  return name1;
}
export function utc_offset(seconds) {
  if (h.equal(seconds, 0)) {
    return "UTC";
  }

  let sign2;
  if (seconds < 0) {
    sign2 = "-";
  } else {
    sign2 = "+";
  }

  let minutes = Math.trunc(Math.abs(seconds) / 60);
  if (h.equal(minutes % 60, 0)) {
    return `UTC${sign2}${Math.trunc(minutes / 60)}`;
  } else {
    return `UTC${sign2}${Math.trunc(minutes / 60)}:${h.format(minutes % 60, "02")}`;
  }
}
export function leap(year) {
  return (h.equal(year % 4, 0) && !h.equal(year % 100, 0)) || h.equal(year % 400, 0);
}
export function month_days(year, month) {
  const value3 = month;
  if (value3 === 2 && (() => leap(year))()) {
    return 29;
  } else if (value3 === 2) {
    return 28;
  } else if (value3 === 4 || value3 === 6 || value3 === 9 || value3 === 11) {
    return 30;
  } else {
    return 31;
  }
}
export function days_from(year, month, day) {
  let year4;
  if (month <= 2) {
    year4 = year - 1;
  } else {
    year4 = year;
  }

  let era = h.div_euclid(year4, 400);
  let yoe = year4 - era * 400;
  let mp = (Number(month) + 9) % 12;
  let doy = Math.trunc((153 * mp + 2) / 5) + Number(day) - 1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function day_of(year, day) {
  let first = days_from(year, 1, 1);
  {
    const value5 = day;
    if (value5?.variant === "Julian") {
      let n = value5.data;
      return first + Number(n) - 1 + Number(leap(year) && n >= 60);
    } else if (value5?.variant === "Zero") {
      let n = value5.data;
      return first + Number(n);
    } else if (value5?.variant === "Month") {
      let month = value5.data[0];
      let week = value5.data[1];
      let weekday = value5.data[2];
      {
        let start = days_from(year, Number(month), 1);
        let first_weekday = h.rem_euclid(start + 4, 7);
        let date = 1 + h.rem_euclid(Number(weekday) - first_weekday, 7) + (Number(week) - 1) * 7;
        let last = Number(month_days(year, Number(month)));
        while (date > last) {
          date -= 7;
        }

        return start + date - 1;
      }
    }
  }
}
export function civil(seconds) {
  let days = h.div_euclid(seconds, 86_400);
  let rest = h.rem_euclid(seconds, 86_400);
  let z = days + 719_468;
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
  let weekday = h.integer(h.rem_euclid(days + 4, 7));
  return [
    year,
    month,
    day,
    h.integer(Math.trunc(rest / 3600)),
    h.integer(Math.trunc((rest % 3600) / 60)),
    h.integer(rest % 60),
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
export function clock(seconds, style) {
  let value6 = civil(seconds);
  let hour = value6[3];
  let minute = value6[4];
  let second = value6[5];
  let tail7;
  if (style.seconds) {
    tail7 = `:${h.format(second, "02")}`;
  } else {
    tail7 = "";
  }

  if (style.twenty_four) {
    return `${h.format(hour, "02")}:${h.format(minute, "02")}${tail7}`;
  } else {
    let half8;
    if (hour < 12) {
      half8 = "AM";
    } else {
      half8 = "PM";
    }

    let twelve9;
    {
      const value10 = hour % 12;
      if (value10 === 0) {
        twelve9 = 12;
      } else {
        let other = value10;
        twelve9 = other;
      }
    }
    return `${twelve9}:${h.format(minute, "02")}${tail7} ${half8}`;
  }
}
export function long(seconds, style) {
  let value11 = civil(seconds);
  let year = value11[0];
  let month = value11[1];
  let day = value11[2];
  let weekday = value11[6];
  return `${WEEKDAYS[h.integer(weekday)]} ${day} ${MONTHS[h.integer(month) - 1]} ${year}, ${clock(seconds, style)}`;
}
export function find(name12) {
  return h.ok(
    h.binary_search_by(zonesLib.ZONES, (arg13) => {
      let zone = arg13[0];
      return h.cmp(zone, name12);
    }),
  );
}
export function name(index) {
  return h.map_or(h.get(zonesLib.ZONES, index), "UTC", (arg14) => {
    let name15 = arg14[0];
    return name15;
  });
}
export function at(index, utc) {
  let rule = h.and_then(h.get(zonesLib.ZONES, index), (arg16) => {
    let rule = arg16[1];
    return h.get(zonesLib.RULES, Number(rule));
  });
  {
    const value17 = h.and_then(rule, (text) => Rule.parse(text));
    if (value17 != null) {
      let rule18 = value17;
      return rule18.$at(utc);
    } else if (value17 == null) {
      return Object.assign(new Local(), { offset: 0, short: "UTC" });
    }
  }
}
export function city(index) {
  let name19 = name(index);
  {
    let hours = h.strip_prefix(name19, "Etc/GMT");
    if (hours != null) {
      let hours21 = h.parse(hours) ?? 0;
      return utc_offset(-hours21 * 3600);
    }
  }
  {
    const value22 = h.split_once(name19, "/");
    if (value22 != null) {
      let city23 = value22[1];
      return h.replace(city23, "_", " ");
    } else if (value22 == null) {
      return h.replace(name19, "_", " ");
    }
  }
}
export function regions() {
  let areas = [];
  for (const item24 of h.items(h.iter(zonesLib.ZONES).enumerate())) {
    let index = item24[0];
    let name25 = item24[1][0];
    let offered = item24[1][2];
    if (!offered) {
      continue;
    }

    let area26;
    {
      const value27 = h.split_once(name25, "/");
      if ((value27 != null && value27[0] === "Etc") || value27 == null) {
        area26 = "UTC offsets";
      } else if (value27 != null) {
        let area = value27[0];
        area26 = area;
      }
    }
    {
      const value28 = h.find(h.iter(areas), (arg29) => {
        let name30 = arg29[0];
        return h.equal(name30, area26);
      });
      if (value28 != null) {
        let zones = value28[1];
        zones = h.append(zones, index);
      } else if (value28 == null) {
        areas = h.append(areas, [area26, [index]]);
      }
    }
  }
  let regions31 = [];
  for (const item32 of h.items(areas)) {
    let area = item32[0];
    let zones = item32[1];
    if (h.equal(area, "UTC offsets")) {
      h.sort_by_key(zones, (index) => at(index, 0).offset);
      regions31 = h.append(regions31, Object.assign(new Region(), { label: area, zones: zones }));
      continue;
    }

    h.sort_by_key(zones, (index) => city(index));
    let parts = h.div_ceil(h.len(zones), 50);
    if (parts <= 1) {
      regions31 = h.append(regions31, Object.assign(new Region(), { label: area, zones: zones }));
      continue;
    }

    let size = h.div_ceil(h.len(zones), parts);
    for (const item33 of h.items(h.chunks(zones, size))) {
      let chunk = item33;
      let first = city(chunk[0]);
      let last = city(chunk[h.len(chunk) - 1]);
      regions31 = h.append(
        regions31,
        Object.assign(new Region(), {
          label: `${area} (${initial(first)}–${initial(last)})`,
          zones: h.clone(chunk),
        }),
      );
    }
  }
  return regions31;
}
export function initial(city34) {
  return h.joinText(h.chars(city34).take(3));
}
export function search(query, most) {
  let words = h.collect(h.map(h.split_whitespace(query), (word) => h.replace(word.toLowerCase(), " ", "_")));
  if (h.is_empty(words)) {
    return [];
  }

  let found = h.collect(
    h.map(
      h.filter(h.iter(zonesLib.ZONES).enumerate(), (arg36) => {
        let index = arg36[0];
        let name37 = arg36[1][0];
        let name38 = name37.toLowerCase();
        let city39 = city(index).toLowerCase();
        return h
          .iter(words)
          .all((word) => h.contains(name38, h.as_str(word)) || h.contains(city39, h.replace(word, "_", " ")));
      }),
      (arg35) => {
        let index = arg35[0];
        let offered = arg35[1][2];
        return [!offered, index];
      },
    ),
  );
  found.sort();
  return h.collect(
    h.map(h.iter(found).take(most), (arg40) => {
      let index = arg40[1];
      return index;
    }),
  );
}
export class Summer {
  name = "";
  offset = 0;
  start = [];
  end = [];
  $covers(standard, utc) {
    let year = civil(utc + Number(standard))[0];
    let start = day_of(year, this.start[0]) * 86_400 + Number(this.start[1]) - Number(standard);
    let end = day_of(year, this.end[0]) * 86_400 + Number(this.end[1]) - Number(this.offset);
    if (start < end) {
      return start <= utc && utc < end;
    } else {
      return !(end <= utc && utc < start);
    }
  }
}
export class Rule {
  name = "";
  offset = 0;
  summer = undefined;
  static parse(text) {
    try {
      let reader = Object.assign(new Reader(), { text: h.as_bytes(text), at: 0 });
      let name41 = h.requireValue(reader.$name());
      let offset = -h.requireValue(reader.$time());
      if (reader.$peek() == null) {
        return Object.assign(new Rule(), { name: name41, offset: offset, summer: undefined });
      }

      let summer_name = h.requireValue(reader.$name());
      let summer_offset42;
      {
        const value43 = reader.$peek();
        if ((value43 != null && value43 === ",".charCodeAt(0)) || value43 == null) {
          summer_offset42 = offset + 3600;
        } else {
          summer_offset42 = -h.requireValue(reader.$time());
        }
      }
      let value44 = (() => {
        if (reader.$eat(",".charCodeAt(0))) {
          let start = h.requireValue(reader.$day());
          h.requireValue(reader.$eat(",".charCodeAt(0)) ? true : undefined);
          return [start, h.requireValue(reader.$day())];
        } else {
          return [
            [{ variant: "Month", data: [3, 2, 0] }, 7200],
            [{ variant: "Month", data: [11, 1, 0] }, 7200],
          ];
        }
      })();
      let start = value44[0];
      let end = value44[1];
      return Object.assign(new Rule(), {
        name: name41,
        offset: offset,
        summer: Object.assign(new Summer(), {
          name: summer_name,
          offset: summer_offset42,
          start: start,
          end: end,
        }),
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $at(utc) {
    let value46 = (() => {
      const value45 = this.summer;
      if (
        value45 != null &&
        (() => {
          let summer = value45;
          return summer.$covers(this.offset, utc);
        })()
      ) {
        let summer = value45;
        return [summer.offset, h.as_str(summer.name)];
      } else {
        return [this.offset, h.as_str(this.name)];
      }
    })();
    let offset = value46[0];
    let name47 = value46[1];
    return Object.assign(new Local(), { offset: offset, short: short_name(name47, offset) });
  }
}
export class Local {
  offset = 0;
  short = "";
}
export class Reader {
  text = [];
  at = 0;
  $peek() {
    return h.get(this.text, this.at);
  }
  $eat(byte) {
    if (h.equal(this.$peek(), byte)) {
      this.at += 1;
      return true;
    } else {
      return false;
    }
  }
  $name() {
    try {
      if (this.$eat("<".charCodeAt(0))) {
        let start = this.at;
        while (!h.equal(h.requireValue(this.$peek()), ">".charCodeAt(0))) {
          this.at += 1;
        }

        let name48 = h.requireValue(h.ok(h.from_utf8(this.text.slice(start, this.at))));
        this.at += 1;
        return name48;
      }

      let start = this.at;
      while (h.is_some_and(this.$peek(), (byte) => h.is_ascii_alphabetic(byte))) {
        this.at += 1;
      }

      return this.at - start >= 3 ? (() => h.from_utf8_lossy(this.text.slice(start, this.at)))() : undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $number() {
    try {
      let start = this.at;
      while (h.is_some_and(this.$peek(), (byte) => h.is_ascii_digit(byte))) {
        this.at += 1;
      }

      return h.ok(h.parse(h.requireValue(h.ok(h.from_utf8(this.text.slice(start, this.at))))));
    } catch (error) {
      return h.propagate(error);
    }
  }
  $time() {
    try {
      let sign49;
      if (this.$eat("-".charCodeAt(0))) {
        sign49 = -1;
      } else {
        this.$eat("+".charCodeAt(0));
        sign49 = 1;
      }

      let seconds = h.requireValue(this.$number()) * 3600;
      if (this.$eat(":".charCodeAt(0))) {
        seconds += h.requireValue(this.$number()) * 60;
        if (this.$eat(":".charCodeAt(0))) {
          seconds += h.requireValue(this.$number());
        }
      }

      return sign49 * seconds;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $day() {
    try {
      let day50;
      if (this.$eat("J".charCodeAt(0))) {
        day50 = { variant: "Julian", data: h.integer(h.clamp(h.requireValue(this.$number()), 1, 365)) };
      } else {
        if (this.$eat("M".charCodeAt(0))) {
          let month = h.requireValue(this.$number());
          h.requireValue(this.$eat(".".charCodeAt(0)) ? true : undefined);
          let week = h.requireValue(this.$number());
          h.requireValue(this.$eat(".".charCodeAt(0)) ? true : undefined);
          let weekday = h.requireValue(this.$number());
          day50 = {
            variant: "Month",
            data: [
              h.integer(h.clamp(month, 1, 12)),
              h.integer(h.clamp(week, 1, 5)),
              h.integer(h.clamp(weekday, 0, 6)),
            ],
          };
        } else {
          day50 = { variant: "Zero", data: h.integer(h.clamp(h.requireValue(this.$number()), 0, 365)) };
        }
      }

      let time51;
      if (this.$eat("/".charCodeAt(0))) {
        time51 = h.requireValue(this.$time());
      } else {
        time51 = 7200;
      }

      return [day50, time51];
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
  zones = [];
}
