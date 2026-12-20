import * as h from "../../kit/helpers";
export function name_in(found) {
  return h.map(
    h.find(
      h.iter(["display_name", "name"]).filter_map((key) => h.as_str(found[key])),
      (name) => !h.is_empty(name),
    ),
    h.to_owned,
  );
}
export function stamp(unix, style, offset_minutes) {
  let seconds = unix + offset_minutes * 60;
  let value1 = [h.div_euclid(seconds, 86_400), h.rem_euclid(seconds, 86_400)];
  let days = value1[0];
  let day = value1[1];
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month2;
  if (mp < 10) {
    month2 = mp + 3;
  } else {
    month2 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month2 <= 2);
  let name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    h.integer(month2 - 1)
  ];
  let time = `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}`;
  let on = `${date} ${name} ${year}`;
  {
    const value3 = style;
    if (value3 === "t" || value3 === "T") {
      return time;
    } else if (value3 === "d" || value3 === "D") {
      return on;
    } else {
      return `${on}, ${time}`;
    }
  }
}
export function readable(body, names) {
  let out = "";
  let rest = body;
  {
    let value4;
    let open;
    while (((value4 = h.find(rest, "<")), value4 != null) && ((open = value4), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value5 = h.find(after, ">");
      if (!(value5 != null)) {
        out += rest.slice(open, undefined);
        return out;
      }
      let close = value5;
      let inner = after.slice(0, close);
      let digits = (text) => !h.is_empty(text) && h.bytes(text).all((b) => h.is_ascii_digit(b));
      let words6;
      if (h.is_some_and(h.strip_prefix(inner, "@&"), digits)) {
        words6 = "@role";
      } else {
        let value7;
        let id;
        if (
          ((value7 = h.filter(
            h.otherwise(h.strip_prefix(inner, "@!"), () => h.strip_prefix(inner, "@")),
            (id) => digits(id),
          )),
          value7 != null) &&
          ((id = value7), true)
        ) {
          words6 = h.map_or_else(
            names.$user(id),
            () => "@user",
            (name) => `@${name}`,
          );
        } else {
          let value8;
          let id;
          if (
            ((value8 = h.filter(h.strip_prefix(inner, "#"), (id) => digits(id))), value8 != null) &&
            ((id = value8), true)
          ) {
            words6 = h.map_or_else(
              names.$channel(id),
              () => "#channel",
              (name) => `#${name}`,
            );
          } else {
            let time = h.strip_prefix(inner, "t:");
            if (time != null) {
              let parts = h.split(time, ":");
              words6 = h.map(
                h.and_then(parts.next(), (unix) => h.ok(h.parse(unix))),
                (unix) => stamp(unix, parts.next() ?? "f", names.$offset()),
              );
            } else {
              words6 = h.map(
                h.filter(
                  h.and_then(
                    h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":")),
                    (emoji) => h.split_once(emoji, ":"),
                  ),
                  (arg11) => {
                    let name = arg11[0];
                    let id = arg11[1];
                    return !h.is_empty(name) && digits(id);
                  },
                ),
                (arg10) => {
                  let name = arg10[0];
                  return `:${name}:`;
                },
              );
            }
          }
        }
      }

      {
        const value12 = words6;
        if (value12 != null) {
          let words13 = value12;
          out += words13;
        } else if (value12 == null) {
          out += rest.slice(open, open + close + 2);
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export class Lookup {
  host = undefined;
  users = undefined;
  server = undefined;
  offset = 0;
  $user(id) {
    try {
      {
        let name = h.get(this.users, id);
        if (name != null) {
          return h.clone(name);
        }
      }
      let answer = this.host.ask("people.get", { person: id }, `person:${id}`);
      let name15;
      {
        const value16 = answer;
        if (value16 != null && h.has(value16, "ok")) {
          let found = value16.ok;
          name15 = h.requireValue(name_in(found));
        } else {
          return undefined;
        }
      }
      if (h.len(this.users) < 4000) {
        h.insert(this.users, id, h.clone(name15));
      }

      return name15;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $channel(id) {
    try {
      let room = `discord:${h.requireValue(this.server)}:${id}`;
      {
        const value17 = this.host.ask("rooms.get", { room: room }, "channel");
        if (value17 != null && h.has(value17, "ok")) {
          let found = value17.ok;
          return h.map(
            h.filter(h.as_str(found?.["name"]), (name) => !h.is_empty(name)),
            h.to_owned,
          );
        } else {
          return undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $offset() {
    return this.offset;
  }
}
