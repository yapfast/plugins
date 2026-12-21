import { post, register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  collect,
  discord_snowflake_ms as discordSnowflakeMs,
  equal,
  filter as filterValue,
  get as getField,
  has as hasField,
  integer as integerValue,
  lines,
  map as mapValue,
  parse as parseInteger,
  rem_euclid as modulo,
  replace as replaceText,
  replacen,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  to_string as stringify,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import {
  channel_link as channelLink,
  channel_mention as channelMention,
  colour as textColour,
  discord_id as discordId,
  message_link as messageLink,
  role_target as roleTarget,
  room_parts as roomParts,
  user_mention as userMention,
} from "../../kit/text";
import * as ui from "../../kit/ui";

/** Copier's replacements in a Custom Format, longest name first so `$authorId` isn't read as `$author` + `Id`. */
export function format(template: string, vars: [string, string][]) {
  const sorted = [...vars];
  sortByKey(sorted, (item) => {
    const name = item[0];
    return -name.length;
  });
  let out = replaceText(template, "\\n", "\n");
  for (const [name, value] of sorted) {
    out = replaceText(out, `\$${name}`, value);
  }
  return out;
}

/** A message's text with `> ` before each line. */
export function quote(text: string) {
  return collect(mapValue(lines(text), (line) => `> ${line}`)).join("\n");
}

/** A date as Copier's `Intl.DateTimeFormat` with `dateStyle: "full"`, `timeStyle: "short"` in English: "Friday, 28 November 2026 at 21:05". */
export function fullDate(ms: number, offsetMinutes: number) {
  const local = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const [days, seconds] = [Math.floor(local / 86_400), modulo(local, 86_400)] as const;
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const MONTHS = [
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
  const DAYS = ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
  return `${DAYS[Math.trunc(modulo(days, 7))]}, ${day} ${MONTHS[Math.trunc(month - 1)]} ${year} at ${String(Math.trunc(seconds / 3600)).padStart(2, "0")}:${String(Math.trunc((seconds % 3600) / 60)).padStart(2, "0")}`;
}

/** When a Discord id was made. */
export function snowflakeMs(id: string) {
  return discordSnowflakeMs(id);
}

export function bare(id: string) {
  return discordId(id) ?? id;
}

const host = new Host();

let currentRoom = "";
/** What the open list offers: (label, what it copies). */
let options: [string, string][] = [];
let title = "";
/** The open subject's Custom Format setting and its replacements. */
let currentTemplate = "";
let currentVars: [string, string][] = [];
/** Minutes east of UTC, for dates. */
let currentOffsetMinutes = 0;
/** A message the hover bar's Copy button waits on. */

function linkSite() {
  const site = host.string("site");
  if (site.length === 0) return "discord.com";
  return site;
}
/** Whether the links are canary's or ptb's: Yapfast's own Copy link rows always give discord.com, so only these are worth a row here. */
function otherSite() {
  return linkSite() !== "discord.com";
}
/** The open subject's Custom Format, filled with what is known so far. */
function customOptions() {
  const template = host.string(currentTemplate);
  return currentTemplate.length !== 0 && template.trim().length !== 0
    ? format(template, currentVars)
    : undefined;
}

function setVariable(name: string, value: string) {
  const slot = currentVars.find((item) => {
    const n = item[0];
    return n === name;
  });
  if (slot != null) {
    slot[1] = value;
  } else {
    currentVars.push([name, value]);
  }
}

function formatDate(ms: number) {
  return fullDate(ms, currentOffsetMinutes);
}

function show() {
  const rows = [ui.row([ui.title(title)])];
  for (const item of options.entries()) {
    const i = item[0];
    const label = item[1][0];
    const text = item[1][1];
    rows.push(
      ui.row([ui.list_choice(`c${i}`, "", label, ui.clip(replaceText(text, "\n", " "), 100), false, false)]),
    );
  }
  const custom = customOptions();
  if (custom != null) {
    rows.push(
      ui.row([
        ui.list_choice(
          "custom",
          "",
          "Custom Format",
          ui.clip(replaceText(custom, "\n", " "), 100),
          false,
          false,
        ),
      ]),
    );
  }
  ui.dialog(ui.tree(rows));
}
/** The hover bar's Copy button (Copier's Toolbar Button). */
function drawButton() {
  if (host.boolean("show_button")) {
    ui.set_slot(
      "message.actions",
      ui.tree([ui.row([ui.tip(ui.icon_button("raw", "copy", "Copy raw message"), "Copy raw message")])]),
    );
  } else {
    ui.clear_slot("message.actions");
  }
}
/** The page: the switch, then each Custom Format with its replacements. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Custom formats", [
    form(["user_custom", "message_custom", "guild_custom", "channel_custom", "voice_custom", "role_custom"]),
  ]);
  rows.push(...ui.group("Links and text", [form(["show_button", "site"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function open(kind: string, target: string) {
  options = [];
  currentVars = [];
  currentTemplate = `${kind === "server" ? "guild" : kind}_custom`;
  const site = linkSite();
  if (kind === "message") {
    title = "Copy from this message";
    const id = bare(target);
    setVariable("id", id);
    const at = snowflakeMs(id);
    if (at != null) {
      const date = formatDate(at);
      setVariable("timestamp", date);
    }
    const parts = roomParts(currentRoom);
    if (parts != null) {
      const channel = parts[1];
      const link = otherSite() ? messageLink(currentRoom, target) : undefined;
      if (link != null) {
        options.push(["Message link", replacen(link, "https://discord.com/", `https://${site}/`, 1)]);
      }
      const [nextChannel, mention] = [channel, channelMention(currentRoom) ?? ""] as const;
      setVariable("channelId", nextChannel);
      setVariable("channelMention", mention);
    }
    const room = currentRoom;
    ask(
      "messages.get",
      {
        room,
        message: target,
      },
      `message:${target}`,
    );
  } else if (kind === "user") {
    title = "Copy from this person";
    const id = bare(target);
    setVariable("id", id);
    const at = snowflakeMs(id);
    if (at != null) {
      const date = formatDate(at);
      setVariable("creation", date);
    }
    setVariable("discriminator", "0");
    options.push(["Mention", userMention(id) ?? `<@${id}>`]);
    options.push(["Profile link", `https://${site}/users/${id}`]);
    ask(
      "people.get",
      {
        person: id,
      },
      `person:${id}`,
    );
  } else if (kind === "channel") {
    title = "Copy from this conversation";
    const parts = roomParts(target);
    if (parts != null) {
      const [server, channel] = parts;
      const [id, mention] = [channel, channelMention(target) ?? ""] as const;
      setVariable("id", id);
      setVariable("channelMention", mention);
      setVariable("type", "Text");
      if (server !== "@me") {
        setVariable("serverId", server);
      }
      const at = snowflakeMs(channel);
      if (at != null) {
        const date = formatDate(at);
        setVariable("creation", date);
      }
      options.push(["Mention", channelMention(target) ?? ""]);
      const link = otherSite() ? channelLink(target) : undefined;
      if (link != null) {
        options.push(["Channel link", replacen(link, "https://discord.com/", `https://${site}/`, 1)]);
      }
    }
    ask(
      "rooms.get",
      {
        room: target,
      },
      `room:${target}`,
    );
    const match = filterValue(roomParts(target), (item) => {
      const server = item[0];
      return server !== "@me";
    });
    if (match != null) {
      const server = match[0];
      ask("servers.list", {}, `servers:${server}`);
    }
  } else if (kind === "server") {
    title = "Copy from this server";
    const id = bare(target);
    setVariable("id", id);
    const at = snowflakeMs(id);
    if (at != null) {
      const date = formatDate(at);
      setVariable("creation", date);
    }
    if (otherSite()) {
      options.push(["Server link", `https://${site}/channels/${id}`]);
    }
    ask("servers.list", {}, `server:${id}`);
  } else {
    title = "Copy from this role";
    const [server, role] = roleTarget(target);
    const id = bare(role);
    setVariable("id", id);
    options.push(["Role ID", id]);
    options.push(["Mention", `<@&${id}>`]);
    if (server != null) {
      const serverId = bare(server);
      ask(
        "servers.details",
        {
          server: serverId,
        },
        `roles:${id}`,
      );
    }
  }
  show();
}

function ask(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const value = answer.ok;
  if (tag === "locale") {
    currentOffsetMinutes = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    return;
  }
  if (tag.startsWith("raw:")) {
    const entry = asString(getField(value, "body_raw")) ?? asString(getField(value, "body"));
    if (entry != null) {
      post("clipboard.write", {
        text: entry,
      });
      ui.toast("Copied raw message content");
    }
    return;
  }
  const Id = stripPrefix(tag, "person:");
  if (Id != null) {
    const text = asString(getField(value, "name"));
    if (text != null) {
      const name = text;
      options.push(["Username", name]);
      setVariable("tag", name);
      setVariable("name", name);
    }
    const display = asString(getField(value, "display_name")) || undefined;
    if (display != null) {
      options.push(["Display name", display]);
      setVariable("name", display);
    }
    const avatar = asString(getField(value, "avatar"));
    if (avatar != null) {
      setVariable("avatar", avatar);
    }
  } else if (tag.startsWith("room:")) {
    const text = asString(getField(value, "name"));
    if (text != null) {
      const name = text;
      options.push(["Name", name]);
      setVariable("name", name);
    }
    const people = asArray(getField(value, "voice"));
    if (people != null) {
      currentTemplate = "voice_custom";
      setVariable("type", "Voice");
      setVariable("usersConnected", String(people.length));
    }
  } else {
    const server = stripPrefix(tag, "servers:") ?? stripPrefix(tag, "server:");
    if (server != null) {
      const found = mapValue(asArray(value), (all) => all.find((s) => equal(asString(s?.id), server)));
      if (found == null) return;
      const name = asString(found?.name) ?? "";
      if (tag.startsWith("servers:")) {
        setVariable("server", name);
      } else {
        options.push(["Name", name]);
        setVariable("name", name);
        const icon = asString(found?.icon);
        if (icon != null) {
          setVariable("icon", icon);
        }
      }
    } else {
      const role = stripPrefix(tag, "roles:");
      if (role != null) {
        const found = mapValue(asArray(getField(value, "roles")), (all) =>
          all.find((r) => equal(asString(r?.id), role)),
        );
        if (found == null) return;
        setVariable("name", asString(found?.name) ?? "");
        setVariable("position", stringify(asInteger(found?.position) ?? 0));
        const colour =
          mapValue(asString(found?.colour), textColour) ??
          mapValue(asUnsigned(found?.colour), (c) => integerValue(c)) ??
          0;
        setVariable("colorHEX", `#${colour.toString(16).padStart(6, "0")}`);
        setVariable("colorRGB", `rgb(${(colour >> 16) & 0xff}, ${(colour >> 8) & 0xff}, ${colour & 0xff})`);
        setVariable("colorINT", stringify(colour));
      } else if (tag.startsWith("message:")) {
        const match =
          (asString(getField(value, "body_raw")) ?? asString(getField(value, "body"))) || undefined;
        if (match != null) {
          const body = match;
          options.push(["Text as a quote", quote(body)]);
          setVariable("message", body);
        }
        const author = asString(getField(value, "author")?.id);
        if (author != null) {
          const mention = userMention(author) ?? author;
          options.push(["Author's ID", author]);
          options.push(["Author's mention", mention]);
          setVariable("authorId", author);
          setVariable("authorMention", mention);
        }
        const name = asString(getField(value, "author")?.name) ?? "";
        const shown = (asString(getField(value, "author")?.display_name) || undefined) ?? name;
        setVariable("authorTag", name);
        setVariable("author", shown);
        const candidate = filterValue(asUnsigned(getField(value, "at")), (at) => at > 0);
        if (candidate != null) {
          const date = formatDate(candidate);
          setVariable("timestamp", date);
        }
      } else {
        return;
      }
    }
  }
  show();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  if (answers.touched()) {
    drawButton();
    page();
    if (options.length !== 0) {
      show();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
    const reply = host.ask("app.locale", {}, "locale");
    if (reply != null && hasField(reply, "ok")) {
      const locale = reply.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
    drawButton();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      open(action, target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      }
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "raw") {
      const subject = input.subject;
      const message = bare(subject);
      const room = currentRoom;
      ask(
        "messages.get",
        {
          room,
          message: subject,
        },
        `raw:${message}`,
      );
    } else if (input.kind === "widget" && input.id === "custom") {
      const custom = customOptions();
      if (custom != null) {
        post("clipboard.write", {
          text: custom,
        });
        ui.toast("Copied with custom format");
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      const index = parseInteger(stripPrefix(id, "c"));
      if (index != null) {
        const option = options[index];
        if (option) {
          const [label, text] = option;
          post("clipboard.write", {
            text,
          });
          ui.toast(`Copied the ${label.toLowerCase()}`);
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
