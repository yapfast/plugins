import type { Json } from "@yapfast/sdk";

import { discordId } from "../../kit/text";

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
