import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function emoji_list(text, count) {
  return h.collect(h.map(h.split_whitespace(text).take(Math.min(count, 6)), h.to_owned));
}
export class Quick {
  host = new hostLib.Host();
  room = "";
  $open_room() {
    return h.clone(this.room);
  }
  $emojis() {
    return emoji_list(
      this.host.string("emojis"),
      h.integer(h.clamp(hostLib.integer(this.host, "reaction_count"), 0, 6)),
    );
  }
  $draw() {
    let all = this.$emojis();
    let bar = h.collect(
      h.map(h.enumerate(h.iter(all).take(2)), (arg1) => {
        let i = arg1[0];
        let e = arg1[1];
        return uiLib.tip(uiLib.button(`r${i}`, e), "React");
      }),
    );
    let menu = h.collect(
      h.map(h.enumerate(h.skip(h.iter(all), 2)), (arg2) => {
        let i = arg2[0];
        let e = arg2[1];
        let row = uiLib.button(`r${i + 2}`, `React ${e}`);
        row["icon"] = "smile";
        return row;
      }),
    );
    if (this.host.boolean("bar") && !h.is_empty(bar)) {
      uiLib.set_slot("message.actions", uiLib.tree([uiLib.row(bar)]));
    } else {
      uiLib.clear_slot("message.actions");
    }

    if (this.host.boolean("menu") && !h.is_empty(menu)) {
      uiLib.set_slot("menu.message", uiLib.tree(h.map(h.iter(menu), (b) => uiLib.row([b]))));
    } else {
      uiLib.clear_slot("menu.message");
    }
  }
  $react(id, message) {
    let value3 = h.and_then(h.strip_prefix(id, "r"), (n) => h.ok(h.parse(n)));
    if (!(value3 != null)) {
      return;
    }
    let index = value3;
    let value4 = h.clone(h.get(this.$emojis(), index));
    if (!(value4 != null)) {
      return;
    }
    let emoji = value4;
    let room = this.$open_room();
    if (h.is_empty(room)) {
      return;
    }

    hostLib.post("messages.react", { room: room, message: message, emoji: emoji, add: true });
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      let value5;
      if (((value5 = event), value5?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value6;
    let id;
    let subject;
    if (
      ((value6 = input), value6?.kind === "widget") &&
      ((id = value6.id), true) &&
      ((subject = value6.subject), true)
    ) {
      this.$react(id, subject);
    }
  }
}
const plugin = new Quick();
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
