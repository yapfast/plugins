import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  clamp,
  div_euclid as floorDivide,
  failed,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  isMessage,
  map as mapValue,
  map_or_else as mapOrElse,
  rem_euclid as modulo,
  strip_prefix as stripPrefix,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { Labels as ScopeLabels, Picker as ScopePicker } from "../../kit/scope";
import { is_snowflake, message_id, person_id, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const HELD = 2000;

/** A message link: the Yapfast room and the message. */
export function links(body: string) {
  const out: [string, string][] = [];
  for (const word of body.split(/[\s<>()]+/)) {
    const match = /^https:\/\/(?:(?:canary\.|ptb\.)?discord\.com|discordapp\.com)\/channels\/(.*)$/.exec(
      word,
    );
    if (!match) continue;
    const [server, channel, message] = match[1].split(/[/?#]/);
    if (!message || !is_snowflake(channel) || !is_snowflake(message)) continue;
    const room = "discord:" + server + ":" + channel;
    const last = out.at(-1);
    if (last?.[0] !== room || last[1] !== message) out.push([room, message]);
  }
  return out;
}

export const SECTIONS = [["Previews", ["automod_embeds", "most", "length", "author", "jump", "own"]]];
export const LIST_MODES = [
  ["blacklist", "Blacklist"],
  ["whitelist", "Whitelist"],
];

/** `at` (ms since 1970) as local "28 Nov 2026, 18:02", for the linked message's header. */
export function stamp(at: number, offsetMinutes: number) {
  const seconds = Math.trunc(at / 1000) + offsetMinutes * 60;
  const [days, day] = [floorDivide(seconds, 86_400), modulo(seconds, 86_400)] as const;
  const z = days + 719_468;
  const era = floorDivide(z, 146_097);
  const doe = modulo(z, 146_097);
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
  return `${date} ${name} ${year}, ${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc((day % 3600) / 60), "02")}`;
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

export function placeLabels() {
  return Object.assign(ScopeLabels.defaults(), {
    servers: "Servers",
    channels: "Channels and DMs",
  });
}

export function peopleLabels() {
  return Object.assign(PeopleLabels.defaults(), {
    list: "Users",
    add: "Add a user",
    search: "Search for a user",
  });
}

const host = new Host();

/** The original's ID list, as pickers: the linked message's server or channel, and who posted the link. */
let places = ScopePicker.defaults();
let people = PeoplePicker.defaults();
let held: Record<string, MessageView> = Object.create(null);
let order: string[] = [];

/** Which link each decorated message's Jump button goes to. */
let jumps: Record<string, [string, string]> = Object.create(null);
let asked: string[] = [];

/** Channel names by room id, from `rooms.list`, for the embed's top line. */
const channels: Record<string, string> = Object.create(null);

/** Server icons by id, from `servers.list`. */
const icons: Record<string, string> = Object.create(null);

/** Minutes the local clock is ahead of UTC, for the message's time. */
let currentOffset = 0;

/** Names of authors seen, by snowflake, to read a mention of them. */
const currentNames: Record<string, string> = Object.create(null);

function hold(message: MessageView) {
  const messageId = message_id(message.id);
  if (messageId == null) return;
  const id = messageId;
  const author = person_id(message.author.id);
  if (author.length !== 0) {
    const name =
      filterValue(message.author.display_name, (name) => (name.trim()?.length ?? 0) > 0) ??
      message.author.name;
    if ((name?.length ?? 0) > 0 && Object.keys(currentNames).length < 4000) {
      currentNames[author] = name;
    }
  }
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

function decorate(request: DecorateRequest) {
  if (request.own && !host.boolean("own")) return;
  const found = links(request.body);
  if (!found?.length) return;
  const most = Math.trunc(clamp(integerSetting(host, "most"), 1, 5));
  const length = Math.trunc(clamp(integerSetting(host, "length"), 40, 2000));
  const automod = host.string("automod_embeds") !== "never";
  const whitelist = host.string("list_mode") === "whitelist";
  const posterListed = people.people.listed(request.author);
  const rows = [];
  const nextFound = found
    .filter((item) => {
      const room = item[0];
      return (posterListed || places.scope.covers(room)) === whitelist;
    })
    .slice(0, most);
  for (const [room, message] of nextFound) {
    if (!Object.hasOwn(held, message) && !asked.includes(message)) {
      asked.push(message);
      ask(
        "messages.get",
        {
          room,
          message,
        },
        `get:${message}`,
      );
    }
    const linked = held[message];
    if (linked != null) {
      if ((rows?.length ?? 0) > 0) {
        rows.push(ui.row([ui.divider()]));
      }
      const [label, icon] = place(room);
      rows.push(
        !icon?.length
          ? ui.row([ui.muted(label)])
          : ui.row([
              {
                kind: "image",
                src: icon,
                text: label,
                width: 16,
                height: 16,
                round: true,
              },
              ui.muted(label),
            ]),
      );
      const actions = [];
      if (host.boolean("jump")) {
        jumps[request.message] = [room, message];
        actions.push(ui.ghost("jump", "Jump to message"));
      }
      const name = linked.author.display_name ?? linked.author.name;
      const when = linked.at > 0 ? stamp(linked.at, currentOffset) : "";
      if (host.boolean("author") && !automod) {
        const avatar = filterValue(linked.author.avatar, (src) => src.startsWith("https://")) ?? "";
        const author = ui.small(ui.list_row(avatar, name, when, true, actions));
        if ((avatar?.length ?? 0) > 0) {
          author.width = 24;
        }
        rows.push(ui.row([author]));
      } else if (actions.length !== 0) {
        rows.push(ui.end_buttons(actions));
      }
      const offset = currentOffset;
      const nextReadable = readable(linked.body, currentNames, (unix) =>
        stamp(Math.trunc(Math.max(unix, 0)) * 1000, offset),
      );
      const words = ui.clip(nextReadable, length);
      const nextWords = automod && host.boolean("author") ? `**${name}**: ${words}` : words;
      rows.push(ui.row([ui.text(nextWords)]));
    }
  }
  if (!rows?.length) return;
  return Decoration.card(ui.tree(rows)).intoAnswer();
}

/** The embed's top line, as Vencord's `getChannelLabelAndIconUrl` names it: "Server - #channel" with the server's icon, or "Direct Message". */
function place(room: string) {
  const channel = mapValue(channels[room], (name) => `#${name}`);
  const parts = room_parts(room);
  if (parts != null && parts[0] === "@me")
    return [
      mapOrElse(
        channel,
        () => "Direct Message",
        (name) => `Direct Message - ${trimStartMatches(name, "#")}`,
      ),
      "",
    ];
  if (parts != null) {
    const server = parts[0];
    const icon = icons[server] ?? "";
    return [
      mapOrElse(
        channel,
        () => "Server",
        (name) => `Server - ${name}`,
      ),
      icon,
    ];
  } else return ["Server", ""];
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (!hasField(answer, "ok")) return;
  const value = answer.ok;
  if (tag === "rooms") {
    for (const room of asArray(value) ?? []) {
      const entry = [asString(room?.id), asString(room?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        channels[id] = name;
      }
    }
  } else if (tag === "locale") {
    currentOffset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
  } else if (tag === "servers") {
    for (const server of asArray(value) ?? []) {
      const entry = [
        asString(server?.id),
        filterValue(asString(server?.icon), (icon) => icon.startsWith("https://")),
      ] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, icon] = entry;
        icons[id] = icon;
      }
    }
  } else if (tag === "history") {
    for (const message of asArray(value) ?? []) {
      if (!failed(message)) {
        hold(message);
      }
    }
  } else if (tag.startsWith("get:") && isMessage(value)) {
    hold(value);
  }
}

/** The settings page: the manifest's form in sections, then the lists and the cache. */
function page() {
  const empty =
    host.string("list_mode") === "whitelist"
      ? "None yet. With a whitelist, links are previewed only when something here is listed."
      : "None yet, so no links are left out.";
  places.labels.empty_only = empty;
  people.labels.empty_only = empty;
  const rows = formSections(SECTIONS);
  const words = LIST_MODES.map((item) => item[1]);
  const mode = host.string("list_mode");
  const chosen = (LIST_MODES.find((item) => {
    const value = item[0];
    return value === mode;
  }) ?? LIST_MODES[0])[1];
  rows.push(
    ...ui.group("Lists", [
      ui.row([ui.setting("List mode", "", ui.segmented("seg.list_mode", words, chosen))]),
    ]),
  );
  rows.push(...places.rows(""));
  rows.push(...people.rows("Who posted the link."));
  rows.push(
    ...ui.group("Cache", [
      ui.row([
        ui.setting(
          "Clear the linked message cache",
          "Linked messages are kept while Yapfast runs; cleared, each is read again.",
          ui.small(ui.secondary("clear", "Clear")),
        ),
      ]),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  places.refresh(host);
  people.refresh(host);
  page();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const late = answers.replies.some(
    ([tag, answer]) =>
      tag.startsWith("get:") ||
      ((tag === "rooms" || tag === "servers") &&
        hasField(answer, "ok") &&
        Array.isArray(answer.ok) &&
        answer.ok.length > 0),
  );
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    redraw = [places.handleResults(tag, answer), people.handleResults(tag, answer)].some(Boolean) || redraw;
  }
  if (answers.touched()) {
    redecorate();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (redraw) {
    page();
  }
  if (late) {
    redecorate();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    const room = event.room ?? "";
    ask(
      "messages.history",
      {
        room,
        limit: 200,
      },
      "history",
    );
  } else if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      const author = message.author;
      const name = author.display_name ?? author.name;
      people.seen(author.id, name, author.avatar ?? "");
      hold(message);
    }
  }
}

function handleInput(input: Input) {
  if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot === "settings.page") {
      if (id === "#opened") {
        refreshPage();
      } else if (id === "seg.list_mode") {
        const match = LIST_MODES.find((item) => {
          const words = item[1];
          return words === value;
        });
        if (match != null) {
          const mode = match[0];
          host.set("list_mode", mode);
          redecorate();
        }
        page();
      } else if (id === "clear") {
        held = Object.create(null);
        order = [];
        asked = [];
        jumps = Object.create(null);
        redecorate();
        ui.toast("Cleared the linked message cache");
      } else {
        const changed = places.handleInput(host, id, value) || people.handleInput(host, id, value);
        if (changed) {
          redecorate();
        }
        if ([changed, places.takeRedraw(), people.takeRedraw()].some(Boolean)) {
          page();
        }
      }
      return;
    }
  }
  if (input.kind !== "widget" || input.id !== "jump") return;
  const jump = jumps[stripPrefix(input.subject, "e:") ?? input.subject];
  if (jump) {
    const [room, message] = jump;
    post("messages.jump_to", { room, message });
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    places = ScopePicker.defaults().withLabels(placeLabels()).withFixed(true);
    people = PeoplePicker.defaults().withLabels(peopleLabels()).withFixed(true);
    places.load(host);
    people.load(host);
    refreshPage();
    ask(
      "rooms.list",
      {
        limit: 1000,
      },
      "rooms",
    );
    ask("servers.list", {}, "servers");
    ask("app.locale", {}, "locale");
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
