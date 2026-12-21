import * as h from "./helpers";
import { Request } from "./request";
export function add(person) {
  return Request.create("relationships.add", { person: person });
}
export function add_username(username) {
  return Request.create("relationships.add", {
    username: h.trim_start_matches(username.trim(), "@"),
  });
}
export function remove(person) {
  return Request.create("relationships.remove", { person: person });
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
export function invite_link(answer) {
  const value1 = answer;
  if (h.has(value1, "ok")) {
    let value = value1.ok;
    return h.map(
      h.filter(h.as_str(value?.["code"]), (code) => !h.is_empty(code)),
      (code) => `https://discord.gg/${code}`,
    );
  } else {
    return undefined;
  }
}
