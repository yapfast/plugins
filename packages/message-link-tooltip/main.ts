import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { DecorateRequest, Decoration, Tooltip, redecorate } from "../../kit/index";
import { discord_id, is_snowflake, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const HELD = 2000;
export const FETCHES = 8;

/** The web addresses a text holds, cut where Yapfast cuts them when it makes them links: at a space or `<>"`, without a sentence's punctuation or a bracket it was written in. */
export function addresses(text: string) {
  const lower = text.toLowerCase();
  let found = [];
  let from = 0;
  let entry;
  let offset;
  while (((entry = h.find(lower.slice(from), "http")), entry != null) && ((offset = entry), true)) {
    const start = from + offset;
    const scheme = ["https://", "http://"].find((scheme) => h.starts_with(lower.slice(start), scheme));
    const inWord = h.is_some_and(h.next_back(h.chars(text.slice(0, start))), h.is_alphanumeric);
    const filterResult = h.filter(scheme, (item) => !inWord);
    if (filterResult == null) {
      from = start + 4;
      continue;
    }
    const length =
      h.find(
        text.slice(start),
        (c) => h.is_whitespace(c) || h.is_control(c) || !!(c === "<" || c === ">" || c === '"'),
      ) ?? text.length - start;
    let end = start + length;
    const count = (slice: string, wanted: string) => h.matches(slice, wanted).count();
    let nextEntry;
    let last;
    while (
      ((nextEntry = h.next_back(h.chars(text.slice(start, end)))), nextEntry != null) &&
      ((last = nextEntry), true)
    ) {
      const slice = text.slice(start, end);
      if (
        last === "." ||
        last === "," ||
        last === ":" ||
        last === ";" ||
        last === "!" ||
        last === "?" ||
        last === "'" ||
        last === "*" ||
        last === "~" ||
        last === "|" ||
        (last === ")" && count(slice, "(") < count(slice, ")")) ||
        (last === "]" && count(slice, "[") < count(slice, "]"))
      ) {
        end -= h.len_utf8(last);
      } else {
        break;
      }
    }
    if (end > start + h.len(filterResult)) {
      found = h.append(found, text.slice(start, end));
    }
    from = Math.max(end, start + h.len(filterResult));
  }
  return found;
}

/** The links to Discord messages a text holds, once each. */
export function links(body: string) {
  let out = [];
  for (const item of h.items(addresses(body))) {
    const url = item;
    const lower = url.toLowerCase();
    const rest = h.map(
      [
        "https://discord.com/channels/",
        "https://canary.discord.com/channels/",
        "https://ptb.discord.com/channels/",
        "https://discordapp.com/channels/",
        "https://www.discord.com/channels/",
      ].find((prefix) => h.starts_with(lower, prefix)),
      (prefix) => url.slice(h.len(prefix), undefined),
    );
    if (rest == null) continue;
    const parts = h.collect(h.split(rest, ["/", "?", "#"]));
    if (
      parts.length < 3 ||
      !(parts[0] === "@me" || is_snowflake(parts[0])) ||
      !is_snowflake(parts[1]) ||
      !is_snowflake(parts[2])
    )
      continue;
    if (h.any(h.iter(out), (link) => h.equal(link.url, url))) continue;
    out = h.append(
      out,
      Object.assign(new Link(), {
        url,
        room: `discord:${parts[0]}:${parts[1]}`,
        server: parts[0],
        message: parts[2],
      }),
    );
  }
  return out;
}

/** A message's id without its `d:`. */
export function bare(id: string) {
  return discord_id(id) ?? id;
}

/** Text as one line a tooltip may carry: breaks and control characters become spaces, characters that hide or turn text are dropped, and runs of space are one. */
export function oneLine(text: string) {
  const chars = h.collect(h.chars(text));
  let out = "";
  for (const item of h.items(h.enumerate(h.iter(chars)))) {
    const [at, c] = item;
    if (h.is_control(c) || !!(c === "\u{2028}" || c === "\u{2029}")) {
      out += " ";
      continue;
    }
    const joins =
      c === "\u{200D}" &&
      at > 0 &&
      at + 1 < chars.length &&
      !h.is_ascii(chars[at - 1]) &&
      !h.is_ascii(chars[at + 1]);
    if (invisible(c) && !joins) continue;
    out += c;
  }
  return h.collect(h.split_whitespace(out)).join(" ");
}

export function invisible(c: string) {
  return !!(
    c === "\u{00AD}" ||
    c === "\u{034F}" ||
    c === "\u{061C}" ||
    c === "\u{115F}" ||
    c === "\u{1160}" ||
    c === "\u{17B4}" ||
    c === "\u{17B5}" ||
    c === "\u{180E}" ||
    (c >= "\u{200B}" && c <= "\u{200F}") ||
    (c >= "\u{202A}" && c <= "\u{202E}") ||
    (c >= "\u{2060}" && c <= "\u{2064}") ||
    (c >= "\u{2066}" && c <= "\u{206F}") ||
    c === "\u{3164}" ||
    c === "\u{FEFF}" ||
    c === "\u{FFA0}" ||
    (c >= "\u{FFF9}" && c <= "\u{FFFB}") ||
    (c >= "\u{E0000}" && c <= "\u{E007F}")
  );
}

/** At most `most` characters, cut with an ellipsis. */
export function clip(text: string, most: number) {
  return uiLib.clip(text, Math.max(most, 1));
}

/** A Unix time in milliseconds as `12 Jan 2026, 14:03`, `offset` minutes east. */
export function when(atMs: number, offset: number) {
  const seconds = Math.trunc(Math.trunc(atMs / 1000)) + offset * 60;
  const days = h.div_euclid(seconds, 86_400);
  const ofDay = h.rem_euclid(seconds, 86_400);
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${day} ${MONTHS[Math.trunc(month - 1)]} ${year}, ${h.format(Math.trunc(ofDay / 3600), "02")}:${h.format(Math.trunc((ofDay % 3600) / 60), "02")}`;
}

export function readable(text: string, names: Record<string, string>, time: (value: number) => string) {
  let out = "";
  let rest = text;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const filterResult = h.filter(h.find(after, ">"), (close) => close <= 64);
    if (filterResult == null) {
      out += "<";
      rest = after;
      continue;
    }
    const close = filterResult;
    const inside = after.slice(0, close);
    const digits = (s: string) => s.length !== 0 && /^[0-9]*$/.test(s);
    let replaced;
    const nextFilterResult = h.filter(h.strip_prefix(inside, "@&"), (id) => digits(id));
    if (nextFilterResult != null) {
      replaced = "@role";
    } else {
      const value19 = h.filter(
        h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
        (id) => digits(id),
      );
      if (value19 != null) {
        const id = value19;
        replaced = h.map_or_else(
          h.get(names, id),
          () => "@user",
          (name) => `@${name}`,
        );
      } else if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
        replaced = "#channel";
      } else {
        const emoji = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"));
        if (emoji != null) {
          replaced = h.map(
            h.filter(h.split_once(emoji, ":"), (item) => {
              const [name, id] = item;
              return !h.is_empty(name) && digits(id);
            }),
            (item) => {
              const name = item[0];
              return `:${name}:`;
            },
          );
        } else {
          const stamp = h.strip_prefix(inside, "t:");
          if (stamp != null) {
            replaced = h.map(
              h.and_then(h.split(stamp, ":").next(), (unix) => h.ok(h.parse(unix))),
              time,
            );
          } else {
            replaced = undefined;
          }
        }
      }
    }
    const words = replaced;
    if (words != null) {
      out += words;
    } else {
      out += "<";
      out += inside;
      out += ">";
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}

/** The tooltip's line for `message`. */
export function describe(message: MessageView, shape: Shape) {
  let head = [];
  const nextPlace = shape.place;
  if (nextPlace != null) {
    head.push(oneLine(nextPlace));
  }
  const nextTime = shape.time;
  if (nextTime != null) {
    head.push(nextTime);
  }
  let line = "";
  if (head.length !== 0) {
    line += `[${head.join(" · ")}] `;
  }
  if (shape.author) {
    const name =
      h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
      h.clone(message.author.name);
    const nextName = oneLine(name);
    if (nextName.length !== 0) {
      line += `${clip(nextName, 40)}: `;
    }
  }
  const body = oneLine(message.body);
  let files = "";
  if (shape.attachments && !h.is_empty(message.attachments)) {
    const names = h.collect(h.map(h.iter(message.attachments), (file) => oneLine(file.name)));
    files = `📎 ${clip(names.join(", "), 80)}`;
  }
  if (body.length === 0 && files.length === 0) {
    line += "(no text)";
  } else {
    line += clip(body, shape.length);
    if (files.length !== 0) {
      if (body.length !== 0) {
        line += " ";
      }
      line += files;
    }
  }
  return clip(line.trim(), 280);
}

/** The settings page: the manifest's form in two groups. */
export function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Tooltips", [form(["on_link", "own", "loading"])]);
  rows = h.extended(
    rows,
    uiLib.group("What a tooltip shows", [
      form(["length", "author", "channel", "server", "time", "attachments"]),
    ]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Link {
  /** The address exactly as written, which is what a tooltip names. */
  url = "";

  /** The Yapfast room, `discord:<server or @me>:<channel>`. */
  room = "";
  server = "";
  message = "";
}

export class Shape {
  length = 0;
  author = false;
  place: string | undefined = undefined;
  time: string | undefined = undefined;
  attachments = false;
}

export class Tooltips {
  host = new Host();
  held: Record<string, any> = Object.create(null);
  order: string[] = [];

  /** Asked for and not answered yet. */
  asked: string[] = [];

  /** Linked messages waiting to be asked for, as (room, message). */
  wanted: [string, string][] = [];

  /** Whether the timer that asks for them is set. */
  fetching = false;

  /** Asked for and refused: deleted, or a conversation the account can't read. */
  failed: string[] = [];
  rooms: Record<string, string> = Object.create(null);
  servers: Record<string, string> = Object.create(null);

  /** Names of authors seen, by snowflake, to read a mention of them. */
  names: Record<string, string> = Object.create(null);

  /** The open conversation, whose server needs no name. */
  open = "";
  offset = 0;

  hold(message: MessageView) {
    const id = bare(message.id);
    const discordIdResult = discord_id(message.author.id);
    if (discordIdResult != null) {
      const author = discordIdResult;
      const name =
        h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
        h.clone(message.author.name);
      if (!h.is_empty(name) && h.len(this.names) < 4000) {
        h.insert(this.names, author, name);
      }
    }
    h.remove(this.asked, id);
    h.remove(this.failed, id);
    if (h.insert(this.held, h.clone(id), message) == null) {
      h.push_back(this.order, id);
      while (this.order.length > HELD) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.held, old);
        }
      }
    }
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** An answer, at once or later; whether a linked message came with it. */
  handleReply(tag: string, answer: Answer) {
    const id = h.strip_prefix(tag, "get:");
    if (id != null) {
      if (h.has(answer, "ok") && h.isMessage(answer.ok)) this.hold(answer.ok);
      else {
        h.remove(this.asked, id);
        h.insert(this.failed, id);
      }
      return true;
    }
    if (!h.has(answer, "ok")) return false;
    const value = answer.ok;
    if (tag === "history") {
      for (const item of h.items(h.clone(h.as_array(value)) ?? [])) {
        const message = item;
        if (!h.failed(message)) {
          this.hold(message);
        }
      }
      return false;
    } else if (tag === "rooms") {
      for (const room of h.items(h.iter(h.as_array(value)))) {
        const entry = [h.as_str(room?.id), h.as_str(room?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          h.insert(this.rooms, id, name);
        }
      }
      return false;
    } else if (tag === "servers") {
      for (const server of h.items(h.iter(h.as_array(value)))) {
        const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, name] = entry;
          h.insert(this.servers, id, name);
        }
      }
      return true;
    } else if (tag === "locale") {
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      return false;
    } else {
      return false;
    }
  }

  /** Where a linked message is: `#general`, and the server's name when it isn't the open one. */
  place(link: Link) {
    const channel = this.host.boolean("channel");
    const server = this.host.boolean("server");
    let parts: string[] = [];
    if (channel) {
      const getResult = h.get(this.rooms, link.room);
      if (getResult != null && link.server === "@me") {
        const name = getResult;
        parts.push(h.clone(name));
      } else if (getResult != null) {
        const name = getResult;
        parts.push(`#${name}`);
      } else if (getResult == null && link.server === "@me") {
        parts.push("a DM");
      } else if (getResult == null) {
      }
    }
    const openServer = h.map(room_parts(this.open), (item) => item[0]) ?? "";
    if (server && link.server !== "@me" && link.server !== openServer) {
      const name = h.get(this.servers, link.server);
      if (name != null) {
        parts.push(h.clone(name));
      } else {
        parts.push("another server");
      }
    }
    return parts.length !== 0 ? parts.join(" in ") : undefined;
  }

  decorate(request: DecorateRequest) {
    if (!this.host.boolean("on_link") || (request.own && !this.host.boolean("own"))) return;
    const found = links(request.body);
    if (h.is_empty(found)) return;
    const shape = Object.assign(new Shape(), {
      length: Math.trunc(h.clamp(integerSetting(this.host, "length"), 20, 280)),
      author: this.host.boolean("author"),
      attachments: this.host.boolean("attachments"),
    });
    const time = this.host.boolean("time");
    const loading = this.host.boolean("loading");
    let tips = [];
    for (const item of h.items(h.iter(found).take(16))) {
      const link = item;
      if (
        !h.contains_key(this.held, link.message) &&
        !h.contains(this.failed, link.message) &&
        h.insert(this.asked, h.clone(link.message))
      ) {
        h.push_back(this.wanted, [h.clone(link.room), h.clone(link.message)]);
        if (!this.fetching) {
          this.fetching = true;
          post("timers.after", {
            interval_ms: 50,
            tag: "fetch",
          });
        }
      }
      let text;
      const getResult = h.get(this.held, link.message);
      if (getResult != null) {
        const message = getResult;
        const nextShape = Object.assign(h.clone(shape), {
          place: this.place(link),
          time: time ? when(message.at, this.offset) : undefined,
        });
        const offset = this.offset;
        const shown = h.clone(message);
        shown.body = readable(message.body, this.names, (unix) =>
          when(Math.trunc(Math.max(unix, 0)) * 1000, offset),
        );
        text = describe(shown, nextShape);
      } else if (getResult == null && h.contains(this.failed, link.message)) {
        text = "Yapfast can't read this message: it may be deleted, or somewhere this account can't see";
      } else if (getResult == null && loading) {
        text = "Loading the linked message…";
      } else if (getResult == null) continue;
      tips.push(Tooltip.link(link.url, text));
    }
    return Object.assign(new Decoration(), {
      tooltips: tips,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    page();
    this.ask("app.locale", {}, "locale");
    this.ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    this.ask("servers.list", {}, "servers");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      changed = this.handleReply(tag, answer) || changed;
    }
    if (changed) {
      redecorate();
    }
  }

  handleTimer(tag: string) {
    if (tag !== "fetch") return;
    this.fetching = false;
    let changed = false;
    for (let remaining = FETCHES; remaining > 0; remaining--) {
      const popFrontResult = h.pop_front(this.wanted);
      if (popFrontResult == null) break;
      const [room, message] = popFrontResult;
      const nextTag = `get:${message}`;
      const answer = this.host.ask(
        "messages.get",
        {
          room,
          message,
        },
        nextTag,
      );
      if (answer != null) {
        changed = this.handleReply(nextTag, answer) || changed;
      }
    }
    if (this.wanted.length !== 0) {
      this.fetching = true;
      post("timers.after", {
        interval_ms: 50,
        tag: "fetch",
      });
    }
    if (changed) {
      redecorate();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.open = event.room ?? "";
      this.ask(
        "rooms.list",
        {
          limit: 1000,
        },
        "rooms",
      );
      const room = this.open;
      this.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        "history",
      );
    } else if (event?.kind === "message_create" || event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        const linked = h.contains_key(this.held, bare(message.id));
        this.hold(message);
        if (linked && event?.kind === "message_update") {
          redecorate();
        }
      }
    }
  }
}

const plugin = new Tooltips();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
