import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export function bare(id: string) {
  return h.discord_person_id(id);
}

export class FollowVoiceUser {
  host = new Host();

  /** Bare ids of the account's friends, from `people.friends`. */
  friends: string[] = [];
  friends_known = false;

  /** The friend being followed and the channel they were last seen in. */
  followed: Followed | undefined = undefined;

  /** Friends' names as the friends list gave them, by bare id. */
  names: [string, string][] = [];

  /** A follow asked for before the friends list arrived: the person. */
  waiting: string | undefined = undefined;

  askFriends() {
    const answer = this.host.ask("people.friends", {}, "friends");
    if (answer != null) {
      this.handleReply("friends", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (tag !== "friends") return;
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        this.friends = h.collect(
          h.map(
            h.filter_map(h.iter(list), (f) => h.as_str(h.get(f, "id"))),
            (id) => bare(id),
          ),
        );
        this.friends_known = true;
        this.names = h.collect(
          h.filter_map(h.iter(list), (f) => {
            try {
              return [
                bare(h.requireValue(h.as_str(h.get(f, "id")))),
                h.requireValue(h.as_str(h.get(f, "name"))),
              ];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        const person = h.take(this.waiting, (v) => (this.waiting = undefined));
        if (person != null) {
          this.toggle(person);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Follow Equicord's menu check: choosing it again on the same person stops following. */
  toggle(person: string) {
    const id = bare(person);
    if (h.is_some_and(this.followed, (f) => bare(f.person) === id)) {
      this.followed = undefined;
      uiLib.toast_icon("Stopped following", "users");
      return;
    }
    if (!this.friends_known) {
      this.waiting = person;
      this.askFriends();
      return;
    }
    if (!h.contains(this.friends, id)) {
      uiLib.toast_icon("Only a friend can be followed", "users");
      return;
    }
    const name = this.friendName(id);
    this.followed = Object.assign(new Followed(), {
      person,
      name: h.clone(name),
      last_room: "",
    });
    uiLib.toast_icon(`Following ${name} in voice`, "users");
  }

  friendName(id: string) {
    return h.otherwise(
      h.map(
        this.names.find((item) => {
          const i = item[0];
          return i === id;
        }),
        (item) => {
          const n = item[1];
          return h.clone(n);
        },
      ),
      () => "them",
    );
  }

  inCall() {
    return (() => {
      const callResult = Request.create("voice.state", {}).call();
      if (h.has(callResult, "ok") && callResult.ok != null) {
        return true;
      } else {
        return false;
      }
    })();
  }

  joined(person: string, name: string, room: string) {
    const followed = this.followed;
    if (followed == null) return;
    if (bare(person) !== bare(followed.person) || room === followed.last_room) return;
    followed.last_room = room;
    if (name.length !== 0) {
      followed.name = name;
    }
    const who = followed.name;
    if (this.host.boolean("only_when_in_voice") && !this.inCall()) return;
    let roomName;
    const callResult = Request.create("rooms.get", {
      room,
    }).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      roomName = h.as_str(h.get(v, "name")) ?? "a call";
    } else {
      roomName = "a call";
    }
    uiLib.set_slot(
      "toast",
      uiLib.tree([
        uiLib.row([
          uiLib.list_row("", uiLib.clip(`${who} moved to ${roomName}`, 80), "Follow them there", false, [
            uiLib.small(uiLib.primary(`join:${room}`, "Join")),
          ]),
        ]),
      ]),
    );
  }

  left(person: string) {
    const followed = this.followed;
    if (followed == null) return;
    if (bare(person) !== bare(followed.person)) return;
    followed.last_room = h.clear(followed.last_room);
    if (this.host.boolean("leave_when_user_leaves")) {
      Request.create("voice.leave", {}).post();
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.askFriends();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    const p = event.payload;
    const person = h.as_str(h.get(p, "person")) ?? "";
    const kind = event.kind;
    if (kind === "voice_join") {
      const entry = [h.as_str(h.get(p, "name")) ?? "", h.as_str(h.get(p, "room")) ?? ""] as const;
      const [name, room] = entry;
      this.joined(person, name, room);
    } else if (kind === "voice_leave") {
      this.left(person);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "fvu-follow-user") {
      const target = input.target;
      this.toggle(target);
    } else if (input.kind === "widget" && input.slot === "toast") {
      const id = input.id;
      const room = h.strip_prefix(id, "join:");
      if (room != null) {
        uiLib.clear_slot("toast");
        const f = this.followed;
        if (f != null) {
          f.last_room = room;
        }
        const message = refusal(voiceLib.join(room, false).call());
        if (message != null) {
          uiLib.toast_icon(`Couldn't join: ${message}`, "close");
        }
      }
    }
  }
}

export class Followed {
  person = "";
  name = "";
  last_room = "";
}

const plugin = new FollowVoiceUser();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
