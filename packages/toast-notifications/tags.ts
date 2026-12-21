import { civilFromDays, twoDigits } from "../../kit/calendar";
import {
  asString,
  clone,
  getField,
  hasField,
  parseInteger,
  modulo as remEuclid,
  splitOnce,
  setField,
} from "../../kit/helpers";

/** The name in a `people.get` / `rooms.get` answer. */
export function nameIn(found: any) {
  return ["display_name", "name"]
    .map((key) => asString(found[key]))
    .filter((item) => item != null)
    .find((name) => name.length !== 0);
}

/** `unix` seconds in `style` (Discord's letter) as local words: "18:02", "28 Nov 2026" or "28 Nov 2026, 18:02". */
export function stamp(unix: number, style: string, offsetMinutes: number) {
  const seconds = unix + offsetMinutes * 60;
  const [days, day] = [Math.floor(seconds / 86_400), remEuclid(seconds, 86_400)] as const;
  const [year, month, date] = civilFromDays(days);
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    Math.trunc(month - 1)
  ];
  const time = `${twoDigits(Math.trunc(day / 3600))}:${twoDigits(Math.trunc((day % 3600) / 60))}`;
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
    const matchedValue = inner.startsWith("@&") ? inner.slice("@&".length) : undefined;
    if (matchedValue != null && digits(matchedValue)) {
      words = "@role";
    } else {
      const matchedId =
        (inner.startsWith("@!") ? inner.slice("@!".length) : undefined) ??
        (inner.startsWith("@") ? inner.slice("@".length) : undefined);
      const id = matchedId != null && digits(matchedId) ? matchedId : undefined;
      if (id != null) {
        const matchedName = names.user(id);
        words = matchedName == null ? "@user" : `@${matchedName}`;
      } else {
        const matchedId2 = inner.startsWith("#") ? inner.slice("#".length) : undefined;
        const id = matchedId2 != null && digits(matchedId2) ? matchedId2 : undefined;
        if (id != null) {
          const matchedName2 = names.channel(id);
          words = matchedName2 == null ? "#channel" : `#${matchedName2}`;
        } else {
          const time = inner.startsWith("t:") ? inner.slice("t:".length) : undefined;
          if (time != null) {
            const parts = time.split(":");
            const matchedUnix = parts[0] == null ? undefined : parseInteger(parts[0]);
            words = matchedUnix == null ? undefined : stamp(matchedUnix, parts[1] ?? "f", names.withOffset());
          } else {
            const matchedEmoji =
              (inner.startsWith("a:") ? inner.slice("a:".length) : undefined) ??
              (inner.startsWith(":") ? inner.slice(":".length) : undefined);
            const parts = matchedEmoji == null ? undefined : splitOnce(matchedEmoji, ":");
            words = parts?.[0] && digits(parts[1]) ? `:${parts[0]}:` : undefined;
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
    if (Object.keys(this.users).length < 4000) {
      setField(this.users, id, nextName);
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
      const matchedName3 = asString(getField(found, "name"));
      return matchedName3 != null && matchedName3.length !== 0 ? matchedName3 : undefined;
    }
    return;
  }
  withOffset() {
    return this.offset;
  }
}
