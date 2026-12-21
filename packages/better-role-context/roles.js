import * as h from "../../kit/helpers";
import * as textLib from "../../kit/text";
export function bare(id) {
  return textLib.discord_id(id) ?? id;
}
export function roles_of(details) {
  let roles = h.collect(
    h.filter(
      h.filter_map(h.iter(h.as_array(details?.["roles"])), (role) => h.ok(h.clone(role))),
      (role) => !h.is_empty(role.id),
    ),
  );
  h.sort_by(roles, (a, b) => h.cmp(b.position, a.position));
  return roles;
}
export function hex(colour) {
  return `#${h.format(colour & 0xff_ffff, "06x")}`;
}
export const PERMISSIONS = [
  [3, "Administrator"],
  [5, "Manage Server"],
  [28, "Manage Roles"],
  [4, "Manage Channels"],
  [1, "Kick Members"],
  [2, "Ban Members"],
  [40, "Timeout Members"],
  [13, "Manage Messages"],
  [27, "Manage Nicknames"],
  [29, "Manage Webhooks"],
  [30, "Manage Expressions"],
  [33, "Manage Events"],
  [34, "Manage Threads"],
  [7, "View Audit Log"],
  [19, "View Server Insights"],
  [41, "View Creator Monetization Analytics"],
  [17, "Mention @everyone, @here and All Roles"],
  [22, "Mute Members"],
  [23, "Deafen Members"],
  [24, "Move Members"],
  [8, "Priority Speaker"],
  [0, "Create Invite"],
  [26, "Change Nickname"],
  [10, "View Channels"],
  [11, "Send Messages"],
  [38, "Send Messages in Threads"],
  [35, "Create Public Threads"],
  [36, "Create Private Threads"],
  [12, "Send Text-to-Speech Messages"],
  [14, "Embed Links"],
  [15, "Attach Files"],
  [16, "Read Message History"],
  [6, "Add Reactions"],
  [18, "Use External Emoji"],
  [37, "Use External Stickers"],
  [43, "Create Expressions"],
  [44, "Create Events"],
  [31, "Use Application Commands"],
  [50, "Use External Apps"],
  [49, "Create Polls"],
  [46, "Send Voice Messages"],
  [39, "Use Activities"],
  [20, "Connect"],
  [21, "Speak"],
  [9, "Video"],
  [25, "Use Voice Activity"],
  [42, "Use Soundboard"],
  [45, "Use External Sounds"],
  [32, "Request to Speak"],
];
export function permission_names(bits) {
  return h.collect(
    h.map(
      h.filter(h.iter(PERMISSIONS), (arg2) => {
        let bit = arg2[0];
        return !h.equal(h.bitAnd(bits, 2 ** bit), 0);
      }),
      (arg1) => {
        let name = arg1[1];
        return name;
      },
    ),
  );
}
export class Role {
  id = "";
  name = "";
  colour = undefined;
  icon = undefined;
  position = 0;
  permissions = "";
  mentionable = false;
  managed = false;
  static everyone(server) {
    return Object.assign(new Role(), { id: server, name: "@everyone" });
  }
  $bits() {
    return h.parse(this.permissions.trim()) ?? 0;
  }
}
