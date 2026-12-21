import {
  and_then as andThen,
  as_str as asString,
  clone,
  div_euclid as divEuclid,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  len as lengthOf,
  map as mapValue,
  map_or_else as mapOrElse,
  ok as success,
  parse as parseInteger,
  rem_euclid as remEuclid,
  split as splitText,
  split_once as splitOnce,
} from "../../kit/helpers";

/** The name in a `people.get` / `rooms.get` answer. */
export function nameIn(found: any) {
  return ["display_name", "name"]
    .map((key) => asString(found[key]))
    .filter((item) => item != null)
    .find((name) => !isEmpty(name));
}

/** `unix` seconds in `style` (Discord's letter) as local words: "18:02", "28 Nov 2026" or "28 Nov 2026, 18:02". */
export function stamp(unix: number, style: string, offsetMinutes: number) {
  const seconds = unix + offsetMinutes * 60;
  const [days, day] = [divEuclid(seconds, 86_400), remEuclid(seconds, 86_400)] as const;
  const z = days + 719_468;
  const era = divEuclid(z, 146_097);
  const doe = remEuclid(z, 146_097);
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
  const time = `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc((day % 3600) / 60), "02")}`;
  const on = `${date} ${name} ${year}`;
  if (style === "t" || style === "T") return time;
  if (style === "d" || style === "D") return on;
  return `${on}, ${time}`;
}

/** `body` with each Discord tag as words; a person or channel not known reads `@user` / `#channel`. */
export function readable(body: string, names: any) {
  let out = "";
  let rest = body;
  while (rest) {
    const open = rest.indexOf("<");
    if (open < 0) break;
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const match = after.indexOf(">");
    if (match < 0) {
      out += rest.slice(open);
      return out;
    }
    const inner = after.slice(0, match);
    const digits = (text: string) => text.length !== 0 && /^[0-9]*$/.test(text);
    let words;
    if (matchesValue(inner.startsWith("@&") ? inner.slice("@&".length) : undefined, digits)) {
      words = "@role";
    } else {
      const id = filterValue(
        (inner.startsWith("@!") ? inner.slice("@!".length) : undefined) ??
          (inner.startsWith("@") ? inner.slice("@".length) : undefined),
        (id) => digits(id),
      );
      if (id != null) {
        words = mapOrElse(
          names.user(id),
          () => "@user",
          (name) => `@${name}`,
        );
      } else {
        const id = filterValue(inner.startsWith("#") ? inner.slice("#".length) : undefined, (id) =>
          digits(id),
        );
        if (id != null) {
          words = mapOrElse(
            names.channel(id),
            () => "#channel",
            (name) => `#${name}`,
          );
        } else {
          const time = inner.startsWith("t:") ? inner.slice("t:".length) : undefined;
          if (time != null) {
            const parts = splitText(time, ":");
            words = mapValue(
              andThen(parts.next(), (unix) => success(parseInteger(unix))),
              (unix) => stamp(unix, parts.next() ?? "f", names.withOffset()),
            );
          } else {
            words = mapValue(
              filterValue(
                andThen(
                  (inner.startsWith("a:") ? inner.slice("a:".length) : undefined) ??
                    (inner.startsWith(":") ? inner.slice(":".length) : undefined),
                  (emoji) => splitOnce(emoji, ":"),
                ),
                (item) => {
                  const [name, id] = item;
                  return !isEmpty(name) && digits(id);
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
      out += rest.slice(open, open + match + 2);
    }
    rest = after.slice(match + 1);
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
    const name = getField(this.users, id);
    if (name != null) return clone(name);
    const answer = this.host.ask(
      "people.get",
      {
        person: id,
      },
      `person:${id}`,
    );
    let nextName;
    if (answer != null && hasField(answer, "ok")) {
      const found = answer.ok;
      const namein = nameIn(found);
      if (namein == null) return;
      nextName = namein;
    } else {
      return;
    }
    if (lengthOf(this.users) < 4000) {
      insert(this.users, id, clone(nextName));
    }
    return nextName;
  }
  channel(id: string) {
    const value = this.server;
    if (value == null) return;
    const room = `discord:${value}:${id}`;
    const reply = this.host.ask(
      "rooms.get",
      {
        room,
      },
      "channel",
    );
    if (reply != null && hasField(reply, "ok")) {
      const found = reply.ok;
      return filterValue(asString(getField(found, "name")), (name) => !isEmpty(name));
    }
    return;
  }
  withOffset() {
    return this.offset;
  }
}
