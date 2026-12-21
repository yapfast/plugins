import { Request } from "./request";

export function remove(person: string) {
  return Request.create("relationships.remove", { person });
}
export function invites() {
  return Request.create("friends.invites", {});
}
export function create_invite() {
  return Request.create("friends.invite_create", {});
}
export function revoke_invites() {
  return Request.create("friends.invites_revoke", {});
}
