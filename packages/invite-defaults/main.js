import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const TRIES = 3;
export function whole(value) {
  const value1 = value;
  if (typeof value1 === "string") {
    let text = value1;
    return h.parse(text.trim()) ?? 0;
  } else if (typeof value1 === "number") {
    let number = value1;
    return h.and_then(h.as_u64(number), (n) => h.ok(Number(n))) ?? 0;
  } else {
    return 0;
  }
}
export function server_of_room(room) {
  try {
    let parts = h.split(room, ":");
    h.requireValue(h.equal(parts.next(), "discord") ? true : undefined);
    let guild = h.requireValue(
      h.filter(parts.next(), (guild) => !h.is_empty(guild) && !h.equal(guild, "@me")),
    );
    h.requireValue(h.filter(parts.next(), (channel) => !h.is_empty(channel)));
    return guild;
  } catch (error) {
    return h.propagate(error);
  }
}
export function guild_of(target) {
  return textLib.server_id(target.trim());
}
export function next_room(rooms, guild, tried) {
  try {
    let fresh = (room) =>
      h.equal(room?.["server"], guild) &&
      h.is_some_and(h.as_str(room?.["id"]), (id) => !h.any(h.iter(tried), (t) => h.equal(t, id)));
    let pick = h.requireValue(
      h.otherwise(
        h.find(h.filter(h.iter(rooms), fresh), (room) => !h.equal(room?.["voice"], true)),
        () => h.find(h.iter(rooms), fresh),
      ),
    );
    return h.map(h.as_str(pick?.["id"]), h.to_owned);
  } catch (error) {
    return h.propagate(error);
  }
}
export function failure(why) {
  return `Couldn't make the invite: ${why}`;
}
export class InviteDefaults {
  host = new hostLib.Host();
  guild = undefined;
  tried = [];
  $room_for(kind, target, open) {
    if (!h.equal(kind, "server")) {
      return h.filter(target.trim(), (room) => !h.is_empty(room));
    }

    let guild = guild_of(target);
    {
      let value2;
      let room;
      if (
        ((value2 = h.filter(open, (room) => h.equal(server_of_room(room), guild))), value2 != null) &&
        ((room = value2), true)
      ) {
        return room;
      }
    }
    return this.$listed_room(guild);
  }
  $listed_room(guild) {
    const value3 = this.host.ask("rooms.list", { limit: 400 }, "rooms");
    if (value3 != null && h.has(value3, "ok") && Array.isArray(value3.ok)) {
      let rooms = value3.ok;
      return next_room(rooms, guild, this.tried);
    } else {
      return undefined;
    }
  }
  $retry() {
    let value5 = h.filter(h.clone(this.guild), (arg4) => h.len(this.tried) < TRIES);
    if (!(value5 != null)) {
      return false;
    }
    let guild = value5;
    let value6 = this.$listed_room(guild);
    if (!(value6 != null)) {
      return false;
    }
    let room = value6;
    this.$send(room);
    return true;
  }
  $send(room) {
    this.tried = h.append(this.tried, room);
    let age = whole(this.host.setting("invite_duration") ?? "");
    let uses = whole(this.host.setting("max_uses") ?? "");
    let temporary = this.host.boolean("temporary_membership");
    {
      let answer = serverLib.create_invite(room, age, uses, temporary).$ask(this.host, "invite");
      if (answer != null) {
        this.$finished(answer);
      }
    }
  }
  $quick(kind, target, open) {
    this.tried = h.clear(this.tried);
    this.guild = h.equal(kind, "server") ? (() => guild_of(target))() : undefined;
    let value8 = this.$room_for(kind, target, open);
    if (!(value8 != null)) {
      uiLib.toast_icon("Couldn't tell which channel to invite to.", "close");
      return;
    }
    let room = value8;
    this.$send(room);
  }
  $finished(answer) {
    let value9 = serverLib.new_invite_answer(answer);
    if (!(value9 != null)) {
      if (this.$retry()) {
        return;
      }

      let why = h.otherwise(requestLib.refusal(answer), () => "Discord said no");
      uiLib.toast_icon(failure(why), "close");
      return;
    }
    let invite = value9;
    this.guild = undefined;
    let link10;
    if (h.is_empty(invite.url)) {
      link10 = `https://discord.gg/${invite.code}`;
    } else {
      link10 = invite.url;
    }

    let copied = this.host.boolean("copy_link") && h.is_ok(h.clipboard_write(link10));
    if (copied) {
      if (this.host.boolean("say_done")) {
        uiLib.toast_icon(`Invite link copied: ${link10}`, "copy");
      }
    } else {
      if (this.host.boolean("say_done") || this.host.boolean("copy_link")) {
        uiLib.toast_icon(`Invite made: ${link10}`, "link");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item11 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item11[0];
      let answer = item11[1];
      if (h.equal(tag, "invite")) {
        this.$finished(answer);
      }
    }
  }
  $input(ctx, input) {
    let value12;
    let action;
    let target;
    if (
      ((value12 = input), value12?.kind === "menu") &&
      ((action = value12.action), true) &&
      ((target = value12.target), true) &&
      h.equal(action, "quick")
    ) {
      let kind13;
      if (server_of_room(target) != null) {
        kind13 = "room";
      } else {
        kind13 = "server";
      }

      this.$quick(kind13, target, ctx.room);
    }
  }
}
const plugin = new InviteDefaults();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
