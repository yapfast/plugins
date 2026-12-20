import * as h from "./helpers";
import * as requestLib from "./request";
export function add(person) {
  return requestLib.Request.new_("relationships.add", { person: person });
}
export function add_username(username) {
  return requestLib.Request.new_("relationships.add", {
    username: h.trim_start_matches(username.trim(), "@"),
  });
}
export function remove(person) {
  return requestLib.Request.new_("relationships.remove", { person: person });
}
export function invites() {
  return requestLib.Request.new_("friends.invites", {});
}
export function create_invite() {
  return requestLib.Request.new_("friends.invite_create", {});
}
export function revoke_invites() {
  return requestLib.Request.new_("friends.invites_revoke", {});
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
