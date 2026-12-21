import * as h from "../../kit/helpers";

/** The name in a `people.get` / `rooms.get` answer. */
export function nameIn(found: any) {
  return h.find(
    h.filter_map(h.iter(["display_name", "name"]), (key) => h.as_str(found[key])),
    (name) => !h.is_empty(name),
  );
}

/** `unix` seconds in `style` (Discord's letter) as local words: "18:02", "28 Nov 2026" or "28 Nov 2026, 18:02". */
export function stamp(unix: number, style: string, offsetMinutes: number) {
  const seconds = unix + offsetMinutes * 60;
  const entry = [h.div_euclid(seconds, 86_400), h.rem_euclid(seconds, 86_400)] as const;
  const [days, day] = entry;
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    Math.trunc(month - 1)
  ];
  const time = `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}`;
  const on = `${date} ${name} ${year}`;
  if (style === "t" || style === "T") return time;
  if (style === "d" || style === "D") return on;
  return `${on}, ${time}`;
}

/** `body` with each Discord tag as words; a person or channel not known reads `@user` / `#channel`. */
export function readable(body: string, names: any) {
  let out = "";
  let rest = body;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const findResult = h.find(after, ">");
    if (findResult == null) {
      out += rest.slice(open);
      return out;
    }
    const close = findResult;
    const inner = after.slice(0, close);
    const digits = (text: string) => text.length !== 0 && /^[0-9]*$/.test(text);
    let words;
    if (h.is_some_and(h.strip_prefix(inner, "@&"), digits)) {
      words = "@role";
    } else {
      const filterResult = h.filter(
        h.otherwise(h.strip_prefix(inner, "@!"), () => h.strip_prefix(inner, "@")),
        (id) => digits(id),
      );
      if (filterResult != null) {
        const id = filterResult;
        words = h.map_or_else(
          names.user(id),
          () => "@user",
          (name) => `@${name}`,
        );
      } else {
        const nextFilterResult = h.filter(h.strip_prefix(inner, "#"), (id) => digits(id));
        if (nextFilterResult != null) {
          const id = nextFilterResult;
          words = h.map_or_else(
            names.channel(id),
            () => "#channel",
            (name) => `#${name}`,
          );
        } else {
          const time = h.strip_prefix(inner, "t:");
          if (time != null) {
            const parts = h.split(time, ":");
            words = h.map(
              h.and_then(parts.next(), (unix) => h.ok(h.parse(unix))),
              (unix) => stamp(unix, parts.next() ?? "f", names.withOffset()),
            );
          } else {
            words = h.map(
              h.filter(
                h.and_then(
                  h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":")),
                  (emoji) => h.split_once(emoji, ":"),
                ),
                (item) => {
                  const [name, id] = item;
                  return !h.is_empty(name) && digits(id);
                },
              ),
              (item) => {
                const name = item[0];
                return `:${name}:`;
              },
            );
          }
        }
      }
    }
    const nextWords = words;
    if (nextWords != null) {
      out += nextWords;
    } else {
      out += rest.slice(open, open + close + 2);
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

export class Lookup {
  host: any = undefined;
  users: any = undefined;

  /** The server the message came from, bare, for a channel's room id. */
  server: string | undefined = undefined;
  offset = 0;

  user(id: string) {
    try {
      const name = h.get(this.users, id);
      if (name != null) return h.clone(name);
      const answer = this.host.ask(
        "people.get",
        {
          person: id,
        },
        `person:${id}`,
      );
      let nextName;
      if (answer != null && h.has(answer, "ok")) {
        const found = answer.ok;
        nextName = h.requireValue(nameIn(found));
      } else {
        return;
      }
      if (h.len(this.users) < 4000) {
        h.insert(this.users, id, h.clone(nextName));
      }
      return nextName;
    } catch (error) {
      return h.propagate(error);
    }
  }

  channel(id: string) {
    try {
      const room = `discord:${h.requireValue(this.server)}:${id}`;
      const askResult = this.host.ask(
        "rooms.get",
        {
          room,
        },
        "channel",
      );
      if (askResult != null && h.has(askResult, "ok")) {
        const found = askResult.ok;
        return h.filter(h.as_str(h.get(found, "name")), (name) => !h.is_empty(name));
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  withOffset() {
    return this.offset;
  }
}
