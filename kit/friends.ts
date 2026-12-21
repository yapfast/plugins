import { Request } from "./request";

export function remove(person: string) {
  return Request.create("relationships.remove", { person });
}
export function invites() {
  return Request.create("friends.invites", {});
}
export function createInvite() {
  return Request.create("friends.invite_create", {});
}
export function revokeInvites() {
  return Request.create("friends.invites_revoke", {});
}
