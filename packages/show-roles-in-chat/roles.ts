import type { Json } from "@yapfast/sdk";
import { asArray, getField, parseInteger } from "../../kit/helpers";
import { discordId } from "../../kit/text";

/** The bare Discord id in a Yapfast id, or the id as it is. */
export function bare(id: string) {
  return discordId(id) ?? id;
}

/** The roles of a `servers.details` answer, highest first; any it can't read are left out. */
export function rolesOf(details: Json) {
  const roles = asArray(getField(details, "roles")) ?? [];
  return roles.filter((role: Role) => role?.id).sort((a: Role, b: Role) => b.position - a.position);
}

/** `#rrggbb`. */
export function hex(colour: number) {
  return `#${(colour & 0xff_ffff).toString(16).padStart(6, "0")}`;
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
    return parseInteger(this.permissions.trim()) ?? 0;
  }
}
