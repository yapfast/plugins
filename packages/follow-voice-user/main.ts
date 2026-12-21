import { call, post, register, type Answer } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { discord_person_id as personId } from "../../kit/helpers";
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import * as ui from "../../kit/ui";

export function bare(id: string) {
  return personId(id);
}

const host = new Host();
let friends: Map<string, string> | undefined;
let following:
  | {
      id: string;
      name: string;
      room: string;
    }
  | undefined;
let waiting: string | undefined;

function askFriends() {
  const answer = host.ask("people.friends", {}, "friends");
  if (answer) readFriends(answer);
}

function readFriends(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return;
  friends = new Map();
  for (const friend of answer.ok) {
    if (!friend || typeof friend !== "object" || Array.isArray(friend) || typeof friend.id !== "string")
      continue;
    const id = bare(friend.id);
    if (!friends.has(id) || friends.get(id) === "them")
      friends.set(id, typeof friend.name === "string" ? friend.name : "them");
  }
  const person = waiting;
  waiting = undefined;
  if (person != null) toggle(person);
}

function toggle(person: string) {
  const id = bare(person);
  if (following?.id === id) {
    following = undefined;
    ui.toast_icon("Stopped following", "users");
    return;
  }
  if (!friends) {
    waiting = person;
    askFriends();
    return;
  }
  const name = friends.get(id);
  if (name == null) {
    ui.toast_icon("Only a friend can be followed", "users");
    return;
  }
  following = {
    id,
    name,
    room: "",
  };
  ui.toast_icon(`Following ${name} in voice`, "users");
}

function joined(room: string, name: string) {
  if (!following || following.room === room) return;
  following.room = room;
  if (name) following.name = name;
  if (host.boolean("only_when_in_voice")) {
    const state = call("voice.state");
    if (state === "unsupported" || !("ok" in state) || !state.ok) return;
  }
  const result = call("rooms.get", {
    room,
  });
  const title = (result !== "unsupported" && "ok" in result ? result.ok?.name : undefined) ?? "a call";
  const join = ui.small(ui.primary("join:" + room, "Join"));
  const text = ui.clip(`${following.name} moved to ${title}`, 80);
  ui.set_slot("toast", ui.tree([ui.row([ui.list_row("", text, "Follow them there", false, [join])])]));
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    askFriends();
  },
  event(batch) {
    for (const [tag, answer] of host.absorb(batch).replies) if (tag === "friends") readFriends(answer);
    for (const { kind, payload } of batch.events) {
      if (!following || !("person" in payload) || bare(payload.person) !== following.id) continue;
      if (kind === "voice_join") joined(payload.room, payload.name);
      if (kind === "voice_leave") {
        following.room = "";
        if (host.boolean("leave_when_user_leaves")) post("voice.leave");
      }
    }
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "fvu-follow-user") toggle(input.target);
    if (input.kind !== "widget" || input.slot !== "toast" || !input.id.startsWith("join:")) return;
    const room = input.id.slice(5);
    ui.clear_slot("toast");
    if (following) following.room = room;
    const message = refusal(
      call("voice.join", {
        room: room.trim(),
        video: false,
      }),
    );
    if (message != null) ui.toast_icon("Couldn't join: " + message, "close");
  },
});
