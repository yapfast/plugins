import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export function bare(id) {
  return h.discord_person_id(id);
}
export class FollowVoiceUser {
  host = new hostLib.Host();
  friends = [];
  friends_known = false;
  followed = undefined;
  names = [];
  waiting = undefined;
  $ask_friends() {
    let answer = this.host.ask("people.friends", {}, "friends");
    if (answer != null) {
      this.$reply("friends", answer);
    }
  }
  $reply(tag, answer) {
    try {
      if (!h.equal(tag, "friends")) {
        return;
      }

      {
        let value2;
        let list;
        if (
          ((value2 = answer), h.has(value2, "ok") && Array.isArray(value2.ok)) &&
          ((list = value2.ok), true)
        ) {
          this.friends = h.collect(
            h.map(
              h.filter_map(h.iter(list), (f) => h.as_str(f?.["id"])),
              (id) => bare(id),
            ),
          );
          this.friends_known = true;
          this.names = h.collect(
            h.filter_map(h.iter(list), (f) => {
              try {
                return [bare(h.requireValue(h.as_str(f?.["id"]))), h.requireValue(h.as_str(f?.["name"]))];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          {
            let person = h.take(this.waiting, (v) => (this.waiting = undefined));
            if (person != null) {
              this.$toggle(person);
            }
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $toggle(person) {
    let id = bare(person);
    if (h.is_some_and(this.followed, (f) => h.equal(bare(f.person), id))) {
      this.followed = undefined;
      uiLib.toast_icon("Stopped following", "users");
      return;
    }

    if (!this.friends_known) {
      this.waiting = person;
      this.$ask_friends();
      return;
    }

    if (!h.contains(this.friends, id)) {
      uiLib.toast_icon("Only a friend can be followed", "users");
      return;
    }

    let name = this.$friend_name(id);
    this.followed = Object.assign(new Followed(), { person: person, name: h.clone(name), last_room: "" });
    uiLib.toast_icon(`Following ${name} in voice`, "users");
  }
  $friend_name(id) {
    return h.otherwise(
      h.map(
        h.find(h.iter(this.names), (arg5) => {
          let i = arg5[0];
          return h.equal(i, id);
        }),
        (arg4) => {
          let n = arg4[1];
          return h.clone(n);
        },
      ),
      () => "them",
    );
  }
  $in_call() {
    return (() => {
      const value6 = requestLib.Request.new_("voice.state", {}).$call();
      if (
        h.has(value6, "ok") &&
        (() => {
          let v = value6.ok;
          return !(v == null);
        })()
      ) {
        let v = value6.ok;
        return true;
      } else {
        return false;
      }
    })();
  }
  $joined(person, name, room) {
    let value7 = this.followed;
    if (!(value7 != null)) {
      return;
    }
    let f = value7;
    if (!h.equal(bare(person), bare(f.person)) || h.equal(room, f.last_room)) {
      return;
    }

    f.last_room = room;
    if (!h.is_empty(name)) {
      f.name = name;
    }

    let who = h.clone(f.name);
    if (this.host.boolean("only_when_in_voice") && !this.$in_call()) {
      return;
    }

    let room_name8;
    {
      const value9 = requestLib.Request.new_("rooms.get", { room: room }).$call();
      if (h.has(value9, "ok")) {
        let v = value9.ok;
        room_name8 = h.as_str(v?.["name"]) ?? "a call";
      } else {
        room_name8 = "a call";
      }
    }
    uiLib.set_slot(
      "toast",
      uiLib.tree([
        uiLib.row([
          uiLib.list_row("", uiLib.clip(`${who} moved to ${room_name8}`, 80), "Follow them there", false, [
            uiLib.small(uiLib.primary(`join:${room}`, "Join")),
          ]),
        ]),
      ]),
    );
  }
  $left(person) {
    let value10 = this.followed;
    if (!(value10 != null)) {
      return;
    }
    let f = value10;
    if (!h.equal(bare(person), bare(f.person))) {
      return;
    }

    f.last_room = h.clear(f.last_room);
    if (this.host.boolean("leave_when_user_leaves")) {
      requestLib.Request.new_("voice.leave", {}).$post();
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$ask_friends();
    return undefined;
  }
  $answered(ctx) {
    for (const item11 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item11[0];
      let answer = item11[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    let p = event.payload;
    let person = h.as_str(p?.["person"]) ?? "";
    {
      const value12 = h.as_str(h.to_string(event.kind));
      if (value12 === "voice_join") {
        let value13 = [h.as_str(p?.["name"]) ?? "", h.as_str(p?.["room"]) ?? ""];
        let name = value13[0];
        let room = value13[1];
        this.$joined(person, name, room);
      } else if (value12 === "voice_leave") {
        this.$left(person);
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value14 = input;
    if (
      value14?.kind === "menu" &&
      (() => {
        let action = value14.action;
        let target = value14.target;
        return h.equal(action, "fvu-follow-user");
      })()
    ) {
      let action = value14.action;
      let target = value14.target;
      this.$toggle(target);
    } else if (
      value14?.kind === "widget" &&
      (() => {
        let slot = value14.slot;
        let id = value14.id;
        return h.equal(slot, "toast");
      })()
    ) {
      let slot = value14.slot;
      let id = value14.id;

      let room = h.strip_prefix(id, "join:");
      if (room != null) {
        uiLib.clear_slot("toast");
        {
          let f = this.followed;
          if (f != null) {
            f.last_room = room;
          }
        }
        {
          let message = requestLib.refusal(voiceLib.join(room, false).$call());
          if (message != null) {
            uiLib.toast_icon(`Couldn't join: ${message}`, "close");
          }
        }
      }
    } else {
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
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
