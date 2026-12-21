import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import { create_invite, new_invite_answer } from "../../kit/server";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const TRIES = 3;

/** What a setting holds as a whole number: a select keeps its option's value as a string. */
export function whole(value: Json) {
  if (typeof value === "string") {
    const text = value;
    return h.parse(text.trim()) ?? 0;
  } else if (typeof value === "number") {
    const number = value;
    return h.and_then(h.as_u64(number), (n) => h.ok(Number(n))) ?? 0;
  } else {
    return 0;
  }
}

/** The server a room belongs to (`discord:<guild>:<channel>`), if it is one. */
export function serverOfRoom(room: string) {
  try {
    const parts = h.split(room, ":");
    h.requireValue(parts.next() === "discord" ? true : undefined);
    const guild = h.requireValue(h.filter(parts.next(), (guild) => !h.is_empty(guild) && guild !== "@me"));
    h.requireValue(h.filter(parts.next(), (channel) => !h.is_empty(channel)));
    return guild;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A bare guild from a server menu's target (`discord:<guild>` also read). */
export function guildOf(target: string) {
  return server_id(target.trim());
}

/** The next channel in `rooms` (what `rooms.list` answers) that belongs to `guild`, is not in `tried`, and is not a voice channel, falling back to a voice one. */
export function nextRoom(rooms: Json[], guild: string, tried: string[]) {
  try {
    const fresh = (room: Json) =>
      h.equal(h.get(room, "server"), guild) &&
      h.is_some_and(h.as_str(h.get(room, "id")), (id) => !tried.some((t) => t === id));
    const pick = h.requireValue(
      h.otherwise(
        h.find(h.filter(h.iter(rooms), fresh), (room) => h.get(room, "voice") !== true),
        () => h.find(h.iter(rooms), fresh),
      ),
    );
    return h.as_str(pick?.id);
  } catch (error) {
    return h.propagate(error);
  }
}

/** What a refusal is said as. */
export function failure(why: string) {
  return `Couldn't make the invite: ${why}`;
}

export class InviteDefaults {
  host = new Host();

  /** The server a Quick Invite from a server row is for, while a refusal may still be retried. */
  guild: string | undefined = undefined;

  /** The channels already tried for it. */
  tried: string[] = [];

  /** The room an invite is made for: the channel itself, the open room when it is in that server, else the server's first channel in the sidebar. */
  roomFor(kind: string, target: string, open: string | undefined) {
    if (kind !== "server") return h.filter(target.trim(), (room) => room.length !== 0);
    const guild = guildOf(target);
    const filterResult = h.filter(open, (room) => h.equal(serverOfRoom(room), guild));
    if (filterResult != null) {
      const room = filterResult;
      return room;
    }
    return this.listedRoom(guild);
  }

  /** The next untried channel of `guild` the sidebar lists. */
  listedRoom(guild: string) {
    const askResult = this.host.ask(
      "rooms.list",
      {
        limit: 400,
      },
      "rooms",
    );
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const rooms = askResult.ok;
      return nextRoom(rooms, guild, this.tried);
    } else {
      return;
    }
  }

  /** A refused server row: try the next channel (the host's own pick skips channels that deny invites, which a room list can't show), at most `TRIES` in all. */
  retry() {
    const filterResult = h.filter(h.clone(this.guild), (item) => this.tried.length < TRIES);
    if (filterResult == null) return false;
    const guild = filterResult;
    const listedRoomResult = this.listedRoom(guild);
    if (listedRoomResult == null) return false;
    const room = listedRoomResult;
    this.send(room);
    return true;
  }

  send(room: string) {
    this.tried.push(room);
    const age = whole(this.host.setting("invite_duration") ?? "");
    const uses = whole(this.host.setting("max_uses") ?? "");
    const temporary = this.host.boolean("temporary_membership");
    const answer = create_invite(room, age, uses, temporary).ask(this.host, "invite");
    if (answer != null) {
      this.finished(answer);
    }
  }

  quick(kind: string, target: string, open: string | undefined) {
    this.tried = h.clear(this.tried);
    this.guild = kind === "server" ? guildOf(target) : undefined;
    const roomForResult = this.roomFor(kind, target, open);
    if (roomForResult == null) {
      uiLib.toast_icon("Couldn't tell which channel to invite to.", "close");
      return;
    }
    const room = roomForResult;
    this.send(room);
  }

  finished(answer: Answer) {
    const newInviteAnswerResult = new_invite_answer(answer);
    if (newInviteAnswerResult == null) {
      if (this.retry()) return;
      const why = h.otherwise(refusal(answer), () => "Discord said no");
      uiLib.toast_icon(failure(why), "close");
      return;
    }
    const invite = newInviteAnswerResult;
    this.guild = undefined;
    const link = h.is_empty(invite.url) ? `https://discord.gg/${invite.code}` : invite.url;
    const copied = this.host.boolean("copy_link") && h.is_ok(h.clipboard_write(link));
    if (copied) {
      if (this.host.boolean("say_done")) {
        uiLib.toast_icon(`Invite link copied: ${link}`, "copy");
      }
    } else if (this.host.boolean("say_done") || this.host.boolean("copy_link")) {
      uiLib.toast_icon(`Invite made: ${link}`, "link");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      if (tag === "invite") {
        this.finished(answer);
      }
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "quick") {
        const kind = serverOfRoom(target) != null ? "room" : "server";
        this.quick(kind, target, ctx.room);
      }
    }
  }
}

const plugin = new InviteDefaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
