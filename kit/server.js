import * as h from "./helpers";
import * as requestLib from "./request";
export function details(server) {
  return requestLib.Request.new_("servers.details", { server: server });
}
export function about_answer(answer_) {
  return requestLib.answer(answer_);
}
export function overwrites(room) {
  return requestLib.Request.new_("rooms.overwrites", { room: room });
}
export function overwrites_answer(answer_) {
  const result = requestLib.answer(answer_);
  if (result?.overwrites) result.overwrites = result.overwrites.map((o) => h.hydrate(new Overwrite(), o));
  return result;
}
export function hidden_rooms(server) {
  return requestLib.Request.new_("rooms.hidden", { server: server });
}
export function hidden_answer(answer_) {
  return requestLib.answer(answer_);
}
export function created_room(answer_) {
  const value1 = answer_;
  if (h.has(value1, "ok")) {
    let value = value1.ok;
    return h.map(h.as_str(value?.["room"]), h.to_owned);
  } else {
    return undefined;
  }
}
export function delete_channel(room) {
  return requestLib.Request.new_("channels.delete", { room: room });
}
export function create_invite(room, max_age, max_uses, temporary) {
  return requestLib.Request.new_("invites.create", {
    room: room,
    max_age: max_age,
    max_uses: max_uses,
    temporary: temporary,
  });
}
export function new_invite_answer(answer_) {
  return requestLib.answer(answer_);
}
export function invite_code(text) {
  let text2 = h.trim_end_matches(text.trim(), "/");
  let text3 = h.split(text2, ["?", "#"]).next() ?? "";
  return h.rsplit(text3, "/").next() ?? "";
}
export function invite(code_or_link) {
  return requestLib.Request.new_("invites.get", { code: invite_code(code_or_link) });
}
export function invite_answer(answer_) {
  return requestLib.answer(answer_);
}
export function set_invites_disabled(server, disabled) {
  return requestLib.Request.new_("servers.set_invites_disabled", { server: server, disabled: disabled });
}
export class ServerAbout {
  owner = undefined;
  created_ms = 0;
  joined_ms = undefined;
  member_count = undefined;
  banner = undefined;
  boosts = 0;
  boost_tier = 0;
  verified = false;
  community = false;
  invites_disabled = false;
  invites_paused_until = undefined;
  age_restricted = false;
  mfa = false;
  text_channels = 0;
  voice_channels = 0;
  categories = 0;
  role_count = 0;
  rules_channel = undefined;
  afk_channel = undefined;
  permissions = "";
  $is_owner(person) {
    return h.equal(this.owner, person);
  }
}
export class Overwrite {
  id = "";
  kind = "";
  allow = "";
  deny = "";
  $allow_bits() {
    return h.parse(this.allow) ?? 0;
  }
  $deny_bits() {
    return h.parse(this.deny) ?? 0;
  }
  $is_role() {
    return h.equal(this.kind, "role");
  }
}
export class RoomAccess {
  overwrites = [];
  permissions = "";
  hidden = false;
}
export class HiddenRoom {
  room = "";
  name = "";
  kind = "";
  parent = undefined;
  position = 0;
  voice = false;
}
export class NewChannel {
  toJSON() {
    const result = { ...this };
    if (this.parent == null) delete result.parent;
    if (this.topic == null) delete result.topic;
    if (h.is_empty(this.overwrites)) delete result.overwrites;
    return result;
  }
  server = "";
  name = "";
  kind = "";
  parent = undefined;
  topic = undefined;
  overwrites = [];
  static new_(server, name) {
    return Object.assign(new NewChannel(), {
      server: server,
      name: h.joinText(h.chars(name.trim()).take(100)),
      kind: h.enumName("Text"),
      parent: undefined,
      topic: undefined,
      overwrites: [],
    });
  }
  $kind(kind) {
    this.kind = h.enumName(kind);
    return this;
  }
  $parent(category) {
    this.parent = !h.is_empty(category) ? (() => category)() : undefined;
    return this;
  }
  $topic(topic) {
    this.topic = !h.is_empty(topic) ? (() => h.joinText(h.chars(topic).take(1024)))() : undefined;
    return this;
  }
  $overwrites(overwrites4) {
    this.overwrites = overwrites4;
    return this;
  }
  $request() {
    return requestLib.Request.new_("channels.create", this);
  }
}
export class NewInvite {
  code = "";
  url = "";
}
export class InviteInfo {
  code = "";
  server = undefined;
  server_name = "";
  features = [];
  channel = undefined;
  channel_name = "";
  inviter = undefined;
  inviter_name = "";
  expires_at = undefined;
  members = undefined;
  online = undefined;
}
export class ChannelKind {
  $name() {
    const value5 = this;
    if (value5 === "Text") {
      return "text";
    } else if (value5 === "Voice") {
      return "voice";
    } else if (value5 === "Category") {
      return "category";
    } else if (value5 === "Announcement") {
      return "announcement";
    } else if (value5 === "Stage") {
      return "stage";
    } else if (value5 === "Forum") {
      return "forum";
    }
  }
}
