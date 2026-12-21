import { register, type Answer, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  clipboard_write as clipboardWrite,
  filter as filterValue,
  has as hasField,
  is_empty as isEmpty,
  is_ok as isOk,
  parse as parseInteger,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import { create_invite as createInvite, new_invite_answer as newInviteAnswer } from "../../kit/server";
import { server_id as serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const TRIES = 3;

/** What a setting holds as a whole number: a select keeps its option's value as a string. */
export function whole(value: Json) {
  if (typeof value === "string") return parseInteger(value.trim()) ?? 0;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  return 0;
}

/** The server a room belongs to (`discord:<guild>:<channel>`), if it is one. */
export function serverOfRoom(room: string) {
  const [network, guild, channel] = room.split(":");
  if (network === "discord" && guild && guild !== "@me" && channel) return guild;
}

/** A bare guild from a server menu's target (`discord:<guild>` also read). */
export function guildOf(target: string) {
  return serverId(target.trim());
}

/** The next channel in `rooms` (what `rooms.list` answers) that belongs to `guild`, is not in `tried`, and is not a voice channel, falling back to a voice one. */
export function nextRoom(rooms: Json[], guild: string, tried: string[]) {
  let fallback: string | undefined;
  for (const room of rooms) {
    if (
      !room ||
      typeof room !== "object" ||
      Array.isArray(room) ||
      room.server !== guild ||
      typeof room.id !== "string" ||
      tried.includes(room.id)
    )
      continue;
    if (room.voice !== true) return room.id;
    fallback ??= room.id;
  }
  return fallback;
}

/** What a refusal is said as. */
export function failure(why: string) {
  return `Couldn't make the invite: ${why}`;
}

const host = new Host();
/** The server a Quick Invite from a server row is for, while a refusal may still be retried. */
let currentGuild: string | undefined;
/** The channels already tried for it. */
let currentTried: string[] = [];
/** The room an invite is made for: the channel itself, the open room when it is in that server, else the server's first channel in the sidebar. */
function roomFor(kind: string, target: string, open: string | undefined) {
  if (kind !== "server") return filterValue(target.trim(), (room) => room.length !== 0);
  const guild = guildOf(target);
  const candidate = filterValue(open, (room) => serverOfRoom(room) === guild);
  if (candidate != null) {
    const room = candidate;
    return room;
  }
  return listedRoom(guild);
}
/** The next untried channel of `guild` the sidebar lists. */
function listedRoom(guild: string) {
  const reply = host.ask(
    "rooms.list",
    {
      limit: 400,
    },
    "rooms",
  );
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const rooms = reply.ok;
    return nextRoom(rooms, guild, currentTried);
  } else {
    return;
  }
}
/** A refused server row: try the next channel (the host's own pick skips channels that deny invites, which a room list can't show), at most `TRIES` in all. */
function retry() {
  const guild = filterValue(currentGuild, (item) => currentTried.length < TRIES);
  if (guild == null) return false;
  const room = listedRoom(guild);
  if (room == null) return false;
  send(room);
  return true;
}

function send(room: string) {
  currentTried.push(room);
  const age = whole(host.setting("invite_duration") ?? "");
  const uses = whole(host.setting("max_uses") ?? "");
  const temporary = host.boolean("temporary_membership");
  const answer = createInvite(room, age, uses, temporary).ask(host, "invite");
  if (answer != null) {
    finished(answer);
  }
}

function quick(kind: string, target: string, open: string | undefined) {
  currentTried = [];
  currentGuild = kind === "server" ? guildOf(target) : undefined;
  const room = roomFor(kind, target, open);
  if (room == null) {
    ui.toast_icon("Couldn't tell which channel to invite to.", "close");
    return;
  }
  send(room);
}

function finished(answer: Answer) {
  const invite = newInviteAnswer(answer);
  if (invite == null) {
    if (retry()) return;
    const why = refusal(answer) ?? "Discord said no";
    ui.toast_icon(failure(why), "close");
    return;
  }
  currentGuild = undefined;
  const link = isEmpty(invite.url) ? `https://discord.gg/${invite.code}` : invite.url;
  const copied = host.boolean("copy_link") && isOk(clipboardWrite(link));
  if (copied) {
    if (host.boolean("say_done")) {
      ui.toast_icon(`Invite link copied: ${link}`, "copy");
    }
  } else if (host.boolean("say_done") || host.boolean("copy_link")) {
    ui.toast_icon(`Invite made: ${link}`, "link");
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "quick") {
        const kind = serverOfRoom(target) != null ? "room" : "server";
        quick(kind, target, input.room);
      }
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    for (const [tag, answer] of host.absorb(batch).replies) {
      if (tag === "invite") {
        finished(answer);
      }
    }
  },
});
