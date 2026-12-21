import type { Json } from "@yapfast/sdk";

import { discord_id as discordId } from "../../kit/text";

/** The bare Discord id in a Yapfast id, or the id as it is. */
export function bare(id: string) {
  return discordId(id) ?? id;
}

/** The roles of a `servers.details` answer, highest first; any it can't read are left out. */
export function rolesOf(details: Json) {
  const roles: Role[] = [];
  if (!details || typeof details !== "object" || Array.isArray(details) || !Array.isArray(details.roles))
    return roles;
  for (const role of details.roles) {
    if (!role || typeof role !== "object" || Array.isArray(role) || typeof role.id !== "string" || !role.id)
      continue;
    roles.push(Object.assign(new Role(), role));
  }
  return roles.sort((a, b) => b.position - a.position);
}

/** `#rrggbb`. */
export function hex(colour: number) {
  return `#${(colour & 0xffffff).toString(16).padStart(6, "0")}`;
}
export const PERMISSIONS: [number, string][] = [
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

/** The names of the permissions a bit field grants, most powerful first. */
export function permissionNames(bits: number) {
  return PERMISSIONS.filter(([bit]) => (bits & (1 << bit)) !== 0).map(([, name]) => name);
}

export class Role {
  id = "";
  name = "";
  colour: number | undefined = undefined;

  /** The address of its icon on Discord's CDN. */
  icon: string | undefined = undefined;
  position = 0;

  /** Discord's bit field, as a decimal string. */
  permissions = "";
  mentionable = false;
  managed = false;

  /** The role every member has, whose id is the server's. */
  static everyone(server: string) {
    return Object.assign(new Role(), {
      id: server,
      name: "@everyone",
    });
  }

  bits() {
    return /^[+-]?\d+$/.test(this.permissions.trim()) ? Number(this.permissions) : 0;
  }
}
