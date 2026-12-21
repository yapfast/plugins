import * as h from "./helpers";
import { Request } from "./request";
import * as uiLib from "./ui";
export const PERMISSIONS = [
  "create_instant_invite",
  "kick_members",
  "ban_members",
  "moderate_members",
  "manage_roles",
  "manage_channels",
  "manage_guild",
  "change_nickname",
  "manage_nicknames",
  "view_channel",
  "send_messages",
  "read_message_history",
  "manage_messages",
  "manage_threads",
  "connect",
  "mute_members",
  "deafen_members",
  "move_members",
  "view_audit_log",
  "manage_guild_expressions",
  "create_events",
];
export function is_permission(word) {
  return h.equal(word, "administrator") || h.contains(PERMISSIONS, word);
}
export function permission_for(action) {
  return (() => {
    const value1 = action;
    if (value1 === "timeout" || value1 === "end_timeout") {
      return "moderate_members";
    } else if (value1 === "kick") {
      return "kick_members";
    } else if (value1 === "ban" || value1 === "unban") {
      return "ban_members";
    } else if (value1 === "add_role" || value1 === "remove_role") {
      return "manage_roles";
    } else if (value1 === "mute" || value1 === "unmute") {
      return "mute_members";
    } else if (value1 === "deafen" || value1 === "undeafen") {
      return "deafen_members";
    } else if (value1 === "move" || value1 === "disconnect") {
      return "move_members";
    } else {
      return undefined;
    }
  })();
}
export function timeout(server, person, minutes) {
  let m = Moderate.create(server, person, "timeout");
  m.minutes = h.clamp(minutes, 1, Moderate.MAX_MINUTES);
  return m;
}
export function end_timeout(server, person) {
  return Moderate.create(server, person, "end_timeout");
}
export function kick(server, person) {
  return Moderate.create(server, person, "kick");
}
export function ban(server, person) {
  return Moderate.create(server, person, "ban");
}
export function unban(server, person) {
  return Moderate.create(server, person, "unban");
}
export function role(server, person, role2, add) {
  let m = Moderate.create(
    server,
    person,
    (() => {
      if (add) {
        return "add_role";
      } else {
        return "remove_role";
      }
    })(),
  );
  m.role = role2.trim();
  return m;
}
export function mute(server, person, on) {
  return Moderate.create(
    server,
    person,
    (() => {
      if (on) {
        return "mute";
      } else {
        return "unmute";
      }
    })(),
  );
}
export function deafen(server, person, on) {
  return Moderate.create(
    server,
    person,
    (() => {
      if (on) {
        return "deafen";
      } else {
        return "undeafen";
      }
    })(),
  );
}
export function move_to(server, person, channel) {
  let m = Moderate.create(server, person, "move");
  m.channel = channel.trim();
  return m;
}
export function disconnect(server, person) {
  return Moderate.create(server, person, "disconnect");
}
export class Moderate {
  server = "";
  person = "";
  action = "";
  minutes = undefined;
  delete_seconds = undefined;
  role = undefined;
  channel = undefined;
  reason = undefined;
  static MAX_MINUTES = 40_320;
  static MAX_DELETE_SECONDS = 604_800;
  static create(server, person, action) {
    return Object.assign(new Moderate(), {
      server: h.discord_server_id(server),
      person: h.discord_person_id(person),
      action: action,
      minutes: undefined,
      delete_seconds: undefined,
      role: undefined,
      channel: undefined,
      reason: undefined,
    });
  }
  withReason(reason) {
    let reason3 = uiLib.clip(reason.trim(), 512);
    this.reason = !h.is_empty(reason3) ? reason3 : undefined;
    return this;
  }
  deleteSeconds(seconds) {
    if (h.equal(this.action, "ban")) {
      this.delete_seconds = Math.min(seconds, Moderate.MAX_DELETE_SECONDS);
    }

    return this;
  }
  withAction() {
    return this.action;
  }
  request() {
    let payload = { server: this.server, person: this.person, action: this.action };
    let map = h.as_object_mut(payload);
    let put = (key, value) => {
      h.insert(map, key, value);
    };
    {
      let m = this.minutes;
      if (m != null) {
        put("minutes", m);
      }
    }
    {
      let s = this.delete_seconds;
      if (s != null) {
        put("delete_seconds", s);
      }
    }
    {
      let r = this.role;
      if (r != null) {
        put("role", h.as_str(r));
      }
    }
    {
      let c = this.channel;
      if (c != null) {
        put("channel", h.as_str(c));
      }
    }
    {
      let r = this.reason;
      if (r != null) {
        put("reason", h.as_str(r));
      }
    }
    return Request.create("discord.moderate", payload);
  }
}
