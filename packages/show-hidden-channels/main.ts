import { register, type Answer, type Batch, type Event, type Json, call } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  discord_server_id as serverId,
  requireValue,
  discord_room_parts as roomParts,
  propagate,
  as_u64 as asUnsigned,
  as_i64 as asInteger,
  split_once as splitOnce,
  as_array as asArray,
  get as getField,
  as_str as asString,
  parse as parseInteger,
  insert,
  clear,
  contains_key as hasKey,
  clone,
  sort_by_key as sortByKey,
  items,
  equal,
  contains,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { RowMark, clear as clearValue, SLOT } from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const VIEW_CHANNEL = 1 << 10;

/** What a channel type number is called. */
export function kindName(kind: number) {
  if (kind === 2) return "voice";
  if (kind === 5) return "announcement";
  if (kind === 13) return "stage";
  if (kind === 15) return "forum";
  return "text";
}

export function kindIcon(kind: number) {
  if (kind === 2 || kind === 13) return "volume";
  if (kind === 5) return "bell";
  if (kind === 15) return "message";
  return "hash";
}

/** Who an overwrite list lets see the channel: role ids and a count of members. An allow of View Channel counts; the server's own id is `@everyone`. */
export function whoCanSee(overwrites: [string, boolean, number, number][]) {
  const roles = [];
  let members = 0;
  for (const item of overwrites) {
    const id = item[0];
    const member = item[1];
    const allow = item[2];
    if ((allow & VIEW_CHANNEL) === 0) continue;
    if (member) {
      members += 1;
    } else {
      roles.push(id);
    }
  }
  return [roles, members] as const;
}

export function guildOf(server: string) {
  return serverId(server);
}

export function serverOfRoom(room: string) {
  try {
    const data = requireValue(roomParts(room));
    const server = data[0];
    return server !== "@me" ? `discord:${server}` : undefined;
  } catch (error) {
    return propagate(error);
  }
}

type Hidden = {
  room: string;
  name: string;
  kind: number;
  parent?: string;
  position: number;
  voice: boolean;
};

export function read(list: Json[]) {
  const channels: Hidden[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.room !== "string") continue;
    channels.push({
      room: item.room,
      name: typeof item.name === "string" ? item.name : "",
      kind: asUnsigned(item.kind) ?? 0,
      parent: typeof item.parent === "string" ? item.parent : undefined,
      position: asInteger(item.position) ?? 0,
      voice: item.voice === true,
    });
  }
  return channels;
}
const host = new Host();

/** The server the sidebar shows, as `discord:<guild>`. */
let currentServer = "";

/** Names of the account's servers by id, for the list's heading. */
let servers: Record<string, string> = Object.create(null);

/** The channels of the server the list is about. */
let currentListed: Hidden[] = [];
let listedServer = "";

/** The channels whose details are open, and what Discord said about their overwrites. */
let currentOpen: string[] = [];
let currentAccess: Record<string, [string, boolean, number, number][]> = Object.create(null);

/** Role names by role id, for the server the list is about. */
let currentRoles: Record<string, string> = Object.create(null);

function marking() {
  return (
    host.string("show_mode") !== "lock_icon" ||
    host.boolean("info_button") ||
    host.string("channel_style") === "muted"
  );
}

function getMark(hidden: Hidden[]) {
  const mode = host.string("show_mode");
  const muted = host.string("channel_style") === "muted";
  for (const channel of hidden) {
    let mark = RowMark.room(channel.room).withMuted(muted);
    if (mode === "eye_right") {
      mark = mark.badge(MemberBadge.create("", "muted").withIcon("eye-off")).withTooltip("Hidden channel");
    } else if (mode === "lock_right") {
      mark = mark.badge(MemberBadge.create("", "muted").withIcon("lock")).withTooltip("Hidden channel");
    }
    if (host.boolean("info_button")) {
      mark = mark.button("info", "eye", "What is known of this channel");
    }
    mark.send();
  }
}

function askHidden(server: string, tag: string) {
  const nextTag = `${tag}:${server}`;
  const answer = host.ask(
    "rooms.hidden",
    {
      server,
    },
    nextTag,
  );
  if (answer != null) {
    handleReply(nextTag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer)) return;
  const [what, rest] = splitOnce(tag, ":") ?? [tag, ""];
  const value = answer.ok;
  if (what === "mark") {
    if (rest === currentServer && Array.isArray(value)) getMark(read(value));
    return;
  }
  if (what === "list" && Array.isArray(value)) {
    currentListed = read(value);
    listedServer = rest;
    dialog();
    return;
  }
  if (what === "servers" && Array.isArray(value)) {
    servers = Object.create(null);
    for (const server of value) {
      if (!server || typeof server !== "object" || Array.isArray(server)) continue;
      if (typeof server.id === "string" && typeof server.name === "string")
        servers[guildOf(server.id)] = server.name;
    }
    return;
  }
  if (what === "overwrites") {
    const list: [string, boolean, number, number][] = [];
    for (const rule of asArray(getField(value, "overwrites")) ?? []) {
      if (typeof rule?.id !== "string") continue;
      list.push([
        rule.id,
        rule.kind === "member",
        parseInteger(asString(rule.allow) ?? "") ?? 0,
        parseInteger(asString(rule.deny) ?? "") ?? 0,
      ]);
    }
    insert(currentAccess, rest, list);
    dialog();
  } else if (what === "roles") {
    currentRoles = Object.create(null);
    for (const role of asArray(getField(value, "roles")) ?? []) {
      if (typeof role?.id === "string" && typeof role.name === "string") currentRoles[role.id] = role.name;
    }
    dialog();
  }
}

/** Opens the list for a server (`discord:<guild>` or the bare id). */
function show(server: string) {
  const nextServer = `discord:${guildOf(server)}`;
  currentOpen = [];
  currentAccess = clear(currentAccess);
  currentListed = [];
  listedServer = nextServer;
  askHidden(nextServer, "list");
  const answer = host.boolean("show_access")
    ? host.ask(
        "servers.details",
        {
          server: nextServer,
        },
        "roles:",
      )
    : undefined;
  if (answer != null) {
    handleReply("roles:", answer);
  }
  dialog();
}

/** Opens one channel's details in the list, from its row's button. */
function showRoom(room: string) {
  const server = serverOfRoom(room);
  if (server == null) return;
  show(server);
  toggle(room);
}

function toggle(room: string) {
  const at = currentOpen.indexOf(room);
  if (at >= 0) {
    currentOpen.splice(at, 1);
  } else {
    currentOpen.push(room);
    if (host.boolean("show_access") && !hasKey(currentAccess, room)) {
      const tag = `overwrites:${room}`;
      const answer = host.ask(
        "rooms.overwrites",
        {
          room,
        },
        tag,
      );
      if (answer != null) {
        handleReply(tag, answer);
      }
    }
  }
  dialog();
}

function categoryName(hidden: Hidden) {
  const nextParent = hidden.parent;
  if (nextParent == null) return "No category";
  const guild = guildOf(listedServer);
  const reply = call("rooms.get", {
    room: `discord:${guild}:${nextParent}`,
  });
  return (reply !== "unsupported" && "ok" in reply && reply.ok?.name) || "Category";
}

function connected(room: string) {
  const reply = call("rooms.get", {
    room,
  });
  if (reply === "unsupported" || !("ok" in reply)) return [];
  return reply.ok?.voice?.map((person) => person.name).filter((name) => name != null) ?? [];
}

function getDetails(channel: Hidden) {
  const kind = kindName(channel.kind);
  const rows = [uiLib.row([uiLib.muted(`This is a hidden ${kind} channel.`)])];
  if (!channel.voice) {
    const what = channel.kind === 15 ? "posts" : "messages";
    rows.push(uiLib.row([uiLib.muted(`You can not see the name or ${what} of this channel.`)]));
  }
  if (host.boolean("show_connected") && channel.voice) {
    const people = connected(channel.room);
    rows.push(
      uiLib.row([
        uiLib.muted(
          people.length === 0
            ? "Nobody is connected, as far as Yapfast knows."
            : `Connected: ${people.join(", ")}`,
        ),
      ]),
    );
  }
  if (host.boolean("show_access")) {
    const guild = guildOf(listedServer);
    let line;
    const list = getField(currentAccess, channel.room);
    if (list == null) {
      line = "Looking up who can see it...";
    } else {
      const [roles, members] = whoCanSee(list);
      const names = roles.map((id) => {
        if (id === guild) return "@everyone";
        return clone(getField(currentRoles, id)) ?? "a role";
      });
      if (members > 0) {
        names.push(members === 1 ? "1 person" : `${members} people`);
      }
      if (names.length === 0) {
        line = "Discord doesn't say who can see it.";
      } else {
        line = `Can be seen by ${names.join(", ")}`;
      }
    }
    rows.push(uiLib.row([uiLib.muted(line)]));
  }
  return rows;
}

function dialog() {
  const name = clone(getField(servers, guildOf(listedServer))) ?? "this server";
  const rows = [uiLib.row([uiLib.title("Hidden channels")])];
  const count = currentListed.length;
  const summary =
    count === 0
      ? `No channel of ${name} is hidden from you.`
      : count === 1
        ? `1 channel of ${name} is hidden from you.`
        : `${count} channels of ${name} are hidden from you.`;
  rows.push(uiLib.row([uiLib.muted(summary)]));
  if (count > 0) {
    rows.push(
      uiLib.row([
        uiLib.muted(
          "Discord only says that these channels exist: their names, topics and messages are not sent to you.",
        ),
      ]),
    );
  }
  const listed = clone(currentListed);
  sortByKey(listed, (channel) => [channel.parent, channel.voice, channel.position]);
  let last = undefined;
  for (const channel of items(listed)) {
    if (host.boolean("group_by_category") && !equal(last, channel.parent)) {
      rows.push(uiLib.row([uiLib.caption(categoryName(channel))]));
    }
    last = channel.parent;
    const open = contains(currentOpen, channel.room);
    const shown = !channel.name.trim() ? "No Access" : channel.name;
    rows.push(
      uiLib.row([
        uiLib.glyph(kindIcon(channel.kind), "muted"),
        uiLib.text(uiLib.clip(shown, 80)),
        uiLib.at_end(uiLib.small(uiLib.ghost(`toggle:${channel.room}`, open ? "Hide details" : "Details"))),
      ]),
    );
    if (open) {
      rows.push(...getDetails(channel));
    }
  }
  uiLib.set_slot("dialog", uiLib.tree(rows));
}

function roomSelected(room: string) {
  const server = serverOfRoom(room);
  if (server == null) return;
  if (server === currentServer) return;
  currentServer = server;
  if (marking()) {
    askHidden(server, "mark");
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    clearValue(undefined).post();
    if (marking() && currentServer.length !== 0) {
      const server = currentServer;
      askHidden(server, "mark");
    }
  }
}

function handleEvent(event: Event) {
  const room = event.kind === "room_selected" ? event.room : undefined;
  if (room != null) {
    const nextRoom = room;
    roomSelected(nextRoom);
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const answer = host.ask("servers.list", {}, "servers:");
    if (answer != null) {
      handleReply("servers:", answer);
    }
    const reply = call("rooms.selected");
    if (reply !== "unsupported" && "ok" in reply && reply.ok) roomSelected(reply.ok.id);
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "list") {
      const target = input.target;
      show(target);
    } else if (input.kind === "widget" && input.slot === SLOT && input.id === "info") {
      const subject = input.subject;
      showRoom(subject);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const room = stripPrefix(id, "toggle:");
      if (room != null) {
        toggle(room);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentOpen = [];
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
