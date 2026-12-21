import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
  post,
} from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  clamp,
  clone,
  div_euclid as floorDivide,
  failed as dataFailed,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  isMessage,
  is_ascii as isAscii,
  is_control as isControl,
  rem_euclid as modulo,
  remove,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, Tooltip, redecorate } from "../../kit/index";
import { discord_id, is_snowflake, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const HELD = 2000;
export const FETCHES = 8;

/** The web addresses a text holds, cut where Yapfast cuts them when it makes them links: at a space or `<>"`, without a sentence's punctuation or a bracket it was written in. */
export function addresses(text: string) {
  const found: string[] = [];
  for (const match of text.matchAll(/https?:\/\/[^\s\p{Cc}<>"]*/giu)) {
    const at = match.index ?? 0;
    if (at && /[\p{L}\p{N}]$/u.test(text.slice(0, at))) continue;
    let url = match[0];
    const count = (char: string) => url.split(char).length - 1;
    while (url) {
      const last = url.at(-1);
      if (!last) break;
      if (
        ".,:;!?'*~|".includes(last) ||
        (last === ")" && count("(") < count(")")) ||
        (last === "]" && count("[") < count("]"))
      )
        url = url.slice(0, -1);
      else break;
    }
    if (url.length > url.indexOf("//") + 2) found.push(url);
  }
  return found;
}

export function links(body: string) {
  const out: Link[] = [];
  for (const url of addresses(body)) {
    const match =
      /^https:\/\/(?:(?:canary\.|ptb\.|www\.)?discord\.com|discordapp\.com)\/channels\/(.*)$/i.exec(url);
    if (!match) continue;
    const [server, channel, message] = match[1].split(/[/?#]/);
    if (
      !message ||
      !(server === "@me" || is_snowflake(server)) ||
      !is_snowflake(channel) ||
      !is_snowflake(message)
    )
      continue;
    if (!out.some((link) => link.url === url))
      out.push({
        url,
        room: "discord:" + server + ":" + channel,
        server,
        message,
      });
  }
  return out;
}

/** A message's id without its `d:`. */
export function bare(id: string) {
  return discord_id(id) ?? id;
}

/** Text as one line a tooltip may carry: breaks and control characters become spaces, characters that hide or turn text are dropped, and runs of space are one. */
export function oneLine(text: string) {
  const chars = [...text];
  let out = "";
  for (const [at, c] of chars.entries()) {
    if (isControl(c) || !!(c === "\u{2028}" || c === "\u{2029}")) {
      out += " ";
      continue;
    }
    const joins =
      c === "\u{200D}" &&
      at > 0 &&
      at + 1 < chars.length &&
      !isAscii(chars[at - 1]) &&
      !isAscii(chars[at + 1]);
    if (invisible(c) && !joins) continue;
    out += c;
  }
  return out.split(/\s+/u).filter(Boolean).join(" ");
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
  return ui.clip(text, Math.max(most, 1));
}

/** A Unix time in milliseconds as `12 Jan 2026, 14:03`, `offset` minutes east. */
export function when(atMs: number, offset: number) {
  const seconds = Math.trunc(atMs / 1000) + offset * 60;
  const days = floorDivide(seconds, 86_400);
  const ofDay = modulo(seconds, 86_400);
  const z = days + 719_468;
  const era = floorDivide(z, 146_097);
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
  return `${day} ${MONTHS[Math.trunc(month - 1)]} ${year}, ${format(Math.trunc(ofDay / 3600), "02")}:${format(Math.trunc((ofDay % 3600) / 60), "02")}`;
}

export function readable(text: string, names: Record<string, string>, time: (value: number) => string) {
  return text.replace(/<([^>]{0,64})>/g, (original, token: string) => {
    if (/^@&\d+$/.test(token)) return "@role";
    const user = /^@!?(\d+)$/.exec(token);
    if (user) return "@" + (names[user[1]] ?? "user");
    if (/^#\d+$/.test(token)) return "#channel";
    const emoji = /^a?:([^:]+):\d+$/.exec(token);
    if (emoji) return ":" + emoji[1] + ":";
    const clock = /^t:([+-]?\d+)(?::|$)/.exec(token);
    if (clock) return time(Number(clock[1]));
    return original;
  });
}

/** The tooltip's line for `message`. */
export function describe(message: MessageView, shape: Shape) {
  const head = [];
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
      filterValue(message.author.display_name, (name) => (name.trim()?.length ?? 0) > 0) ??
      message.author.name;
    const nextName = oneLine(name);
    if (nextName.length !== 0) {
      line += `${clip(nextName, 40)}: `;
    }
  }
  const body = oneLine(message.body);
  let files = "";
  if (shape.attachments && (message.attachments?.length ?? 0) > 0) {
    const names = (message.attachments ?? []).map((file) => oneLine(file.name));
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
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Tooltips", [form(["on_link", "own", "loading"])]);
  rows.push(
    ...ui.group("What a tooltip shows", [
      form(["length", "author", "channel", "server", "time", "attachments"]),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

export class Link {
  /** The address exactly as written, which is what a tooltip names. */
  url = "";

  /** The Yapfast room, `discord:<server or @me>:<channel>`. */
  room = "";
  server = "";
  message = "";
}

export interface Shape {
  length: number;
  author: boolean;
  place: string | undefined;
  time: string | undefined;
  attachments: boolean;
}

const host = new Host();
const held: Record<string, MessageView> = Object.create(null);
const order: string[] = [];

/** Asked for and not answered yet. */
const asked: string[] = [];

/** Linked messages waiting to be asked for, as (room, message). */
const currentWanted: [string, string][] = [];

/** Whether the timer that asks for them is set. */
let fetching = false;

/** Asked for and refused: deleted, or a conversation the account can't read. */
const failed: string[] = [];
const rooms: Record<string, string> = Object.create(null);
const servers: Record<string, string> = Object.create(null);

/** Names of authors seen, by snowflake, to read a mention of them. */
const currentNames: Record<string, string> = Object.create(null);

/** The open conversation, whose server needs no name. */
let currentOpen = "";
let currentOffset = 0;

function hold(message: MessageView) {
  const id = bare(message.id);
  const authorId = discord_id(message.author.id);
  if (authorId != null) {
    const author = authorId;
    const name =
      filterValue(message.author.display_name, (name) => (name.trim()?.length ?? 0) > 0) ??
      message.author.name;
    if ((name?.length ?? 0) > 0 && Object.keys(currentNames).length < 4000) {
      currentNames[author] = name;
    }
  }
  remove(asked, id);
  remove(failed, id);
  if (insert(held, id, message) == null) {
    order.push(id);
    while (order.length > HELD) {
      const old = order.shift();
      if (old != null) {
        delete held[old];
      }
    }
  }
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** An answer, at once or later; whether a linked message came with it. */
function handleReply(tag: string, answer: Answer) {
  const id = stripPrefix(tag, "get:");
  if (id != null) {
    if (hasField(answer, "ok") && isMessage(answer.ok)) hold(answer.ok);
    else {
      remove(asked, id);
      if (!failed.includes(id)) failed.push(id);
    }
    return true;
  }
  if (!hasField(answer, "ok")) return false;
  const value = answer.ok;
  if (tag === "history") {
    for (const message of asArray(value) ?? []) {
      if (!dataFailed(message)) {
        hold(message);
      }
    }
    return false;
  } else if (tag === "rooms") {
    for (const room of asArray(value) ?? []) {
      const entry = [asString(room?.id), asString(room?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        rooms[id] = name;
      }
    }
    return false;
  } else if (tag === "servers") {
    for (const server of asArray(value) ?? []) {
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        servers[id] = name;
      }
    }
    return true;
  } else if (tag === "locale") {
    currentOffset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    return false;
  } else {
    return false;
  }
}

/** Where a linked message is: `#general`, and the server's name when it isn't the open one. */
function place(link: Link) {
  const channel = host.boolean("channel");
  const server = host.boolean("server");
  const parts: string[] = [];
  if (channel) {
    const stored = rooms[link.room];
    if (stored != null && link.server === "@me") {
      const name = stored;
      parts.push(name);
    } else if (stored != null) {
      const name = stored;
      parts.push(`#${name}`);
    } else if (stored == null && link.server === "@me") {
      parts.push("a DM");
    } else if (stored == null) {
    }
  }
  const openServer = room_parts(currentOpen)?.[0] ?? "";
  if (server && link.server !== "@me" && link.server !== openServer) {
    const name = servers[link.server];
    if (name != null) {
      parts.push(name);
    } else {
      parts.push("another server");
    }
  }
  return parts.length !== 0 ? parts.join(" in ") : undefined;
}

function decorate(request: DecorateRequest) {
  if (!host.boolean("on_link") || (request.own && !host.boolean("own"))) return;
  const found = links(request.body);
  if (!found?.length) return;
  const shape = {
    place: undefined,
    time: undefined,
    length: Math.trunc(clamp(integerSetting(host, "length"), 20, 280)),
    author: host.boolean("author"),
    attachments: host.boolean("attachments"),
  } satisfies Shape;
  const time = host.boolean("time");
  const loading = host.boolean("loading");
  const tips = [];
  for (const link of found.slice(0, 16)) {
    if (!Object.hasOwn(held, link.message) && !failed.includes(link.message) && insert(asked, link.message)) {
      currentWanted.push([link.room, link.message]);
      if (!fetching) {
        fetching = true;
        post("timers.after", {
          interval_ms: 50,
          tag: "fetch",
        });
      }
    }
    let text;
    const linkedMessage = held[link.message];
    if (linkedMessage != null) {
      const message = linkedMessage;
      const nextShape = Object.assign(clone(shape), {
        place: place(link),
        time: time ? when(message.at, currentOffset) : undefined,
      });
      const offset = currentOffset;
      const shown = message;
      shown.body = readable(message.body, currentNames, (unix) =>
        when(Math.trunc(Math.max(unix, 0)) * 1000, offset),
      );
      text = describe(shown, nextShape);
    } else if (linkedMessage == null && failed.includes(link.message)) {
      text = "Yapfast can't read this message: it may be deleted, or somewhere this account can't see";
    } else if (linkedMessage == null && loading) {
      text = "Loading the linked message…";
    } else if (linkedMessage == null) continue;
    tips.push(Tooltip.link(link.url, text));
  }
  return Object.assign(new Decoration(), {
    tooltips: tips,
  }).intoAnswer();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let changed = answers.touched();
  for (const [tag, answer] of answers.replies) {
    changed = handleReply(tag, answer) || changed;
  }
  if (changed) {
    redecorate();
  }
}

function handleTimer(tag: string) {
  if (tag !== "fetch") return;
  fetching = false;
  let changed = false;
  for (let remaining = FETCHES; remaining > 0; remaining--) {
    const request = currentWanted.shift();
    if (request == null) break;
    const [room, message] = request;
    const nextTag = `get:${message}`;
    const answer = host.ask(
      "messages.get",
      {
        room,
        message,
      },
      nextTag,
    );
    if (answer != null) {
      changed = handleReply(nextTag, answer) || changed;
    }
  }
  if (currentWanted.length !== 0) {
    fetching = true;
    post("timers.after", {
      interval_ms: 50,
      tag: "fetch",
    });
  }
  if (changed) {
    redecorate();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentOpen = event.room ?? "";
    ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    const room = currentOpen;
    ask(
      "messages.history",
      {
        room,
        limit: 100,
      },
      "history",
    );
  } else if (event.kind === "message_create" || event.kind === "message_update") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      const linked = Object.hasOwn(held, bare(message.id));
      hold(message);
      if (linked && event.kind === "message_update") {
        redecorate();
      }
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
    ask("app.locale", {}, "locale");
    ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    ask("servers.list", {}, "servers");
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
