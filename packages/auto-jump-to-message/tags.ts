import { civilFromDays } from "../../kit/calendar";
import type { Json } from "@yapfast/sdk";
import type { Host } from "../../kit/host";
import { asString, getField, parseInteger, modulo } from "../../kit/helpers";

export function nameIn(found: Json) {
  if (!found || typeof found !== "object" || Array.isArray(found)) return;
  for (const field of [found.display_name, found.name]) if (typeof field === "string" && field) return field;
}
/** `unix` seconds in `style` (Discord's letter) as local words: "18:02", "28 Nov 2026" or "28 Nov 2026, 18:02". */
export function stamp(unix: number, style: string, offsetMinutes: number) {
  const seconds = unix + offsetMinutes * 60;
  const [days, day] = [Math.floor(seconds / 86_400), modulo(seconds, 86_400)] as const;
  const [year, month, date] = civilFromDays(days);
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    Math.trunc(month - 1)
  ];
  const time = `${String(Math.trunc(day / 3600)).padStart(2, "0")}:${String(Math.trunc((day % 3600) / 60)).padStart(2, "0")}`;
  const on = `${date} ${name} ${year}`;
  if (style === "t" || style === "T") return time;
  if (style === "d" || style === "D") return on;
  return `${on}, ${time}`;
}

/** `body` with each Discord tag as words; a person or channel not known reads `@user` / `#channel`. */
export function readable(body: string, names: Lookup) {
  return body.replace(/<([^>]*)>/g, (token, inner: string) => {
    if (/^@&\d+$/.test(inner)) return "@role";
    const user = /^@!?(\d+)$/.exec(inner);
    if (user) return "@" + (names.user(user[1]) ?? "user");
    if (/^#\d+$/.test(inner)) return "#" + (names.channel(inner.slice(1)) ?? "channel");
    if (inner.startsWith("t:")) {
      const [, seconds, style = "f"] = inner.split(":");
      const unix = parseInteger(seconds);
      if (unix != null) return stamp(unix, style, names.offset);
    }
    const emoji = /^a?:([^:]+):\d+$/.exec(inner);
    return emoji ? `:${emoji[1]}:` : token;
  });
}

export class Lookup {
  constructor(
    private host: Host,
    private users: Record<string, string>,
    private server: string | undefined,
    readonly offset: number,
  ) {}
  user(id: string) {
    if (Object.hasOwn(this.users, id)) return this.users[id];
    const reply = this.host.ask(
      "people.get",
      {
        person: id,
      },
      `person:${id}`,
    );
    if (!reply || reply === "unsupported" || !("ok" in reply)) return;
    const name = nameIn(reply.ok);
    if (name && Object.keys(this.users).length < 4000) this.users[id] = name;
    return name;
  }
  channel(id: string) {
    if (this.server == null) return;
    const room = `discord:${this.server}:${id}`;
    const reply = this.host.ask(
      "rooms.get",
      {
        room,
      },
      "channel",
    );
    if (!reply || reply === "unsupported" || !("ok" in reply)) return;
    return asString(getField(reply.ok, "name")) || undefined;
  }
}
