import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function repeated(message, list_attachments) {
  let text1;
  if (h.is_empty(message.body_raw)) {
    text1 = h.clone(message.body);
  } else {
    text1 = h.clone(message.body_raw);
  }

  if (list_attachments && !h.is_empty(message.attachments)) {
    if (!h.is_empty(text1)) {
      text1 = h.append(text1, "\n");
    }

    text1 += "Attachments:";
    for (const item2 of h.items(message.attachments)) {
      let file = item2;
      text1 += `\n - ${file.name}`;
    }
  }

  return text1;
}
export class Repeat {
  host = new hostLib.Host();
  room = "";
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value4 = h.split_once(tag, ":");
    if (!(value4 != null)) {
      return;
    }
    let how = value4[0];
    let id = value4[1];
    let value5;
    {
      const value6 = answer;
      if (h.has(value6, "ok")) {
        let value = value6.ok;
        value5 = value;
      } else if (h.has(value6, "denied")) {
        let reason = value6.error?.message ?? value6.denied?.reason;

        uiLib.toast_icon(`Couldn't repeat: ${reason}`, "close");
        return;
      } else if (h.has(value6, "error")) {
        let message = value6.error?.message ?? value6.denied?.reason;

        uiLib.toast_icon(`Couldn't repeat: ${message}`, "close");
        return;
      } else {
        uiLib.toast_icon("Couldn't repeat: the message isn't available any more", "close");
        return;
      }
    }
    if (value5 == null) {
      uiLib.toast_icon("Couldn't repeat: the message isn't available any more", "close");
      return;
    }

    let value7 = value5;
    if (!!h.failed(value7)) {
      return;
    }
    let message = value7;
    let text = repeated(message, this.host.boolean("attachments"));
    if (h.is_empty(text.trim())) {
      uiLib.toast_icon("Couldn't repeat: the message has nothing in it to repeat", "close");
      return;
    }

    let room8;
    if (h.is_empty(message.room)) {
      room8 = h.clone(this.room);
    } else {
      room8 = h.clone(message.room);
    }

    if (h.equal(how, "reply")) {
      hostLib.post("discord.start_reply", { room: room8, message: id });
      hostLib.post("composer.insert", { room: room8, text: text });
      return;
    }

    hostLib.post("messages.send", { room: room8, body: text });
  }
  $draw() {
    if (this.host.boolean("hover_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("repeat", "repeat", "Repeat")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let answer = item9[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value10;
      if (((value10 = event), value10?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value12 = (() => {
      const value11 = input;
      if (
        value11?.kind === "menu" &&
        (() => {
          let action = value11.action;
          let target = value11.target;
          return h.equal(action, "repeat") || h.equal(action, "reply");
        })()
      ) {
        let action = value11.action;
        let target = value11.target;
        return [action, target];
      } else if (
        value11?.kind === "widget" &&
        (() => {
          let id = value11.id;
          let subject = value11.subject;
          return h.equal(id, "repeat");
        })()
      ) {
        let id = value11.id;
        let subject = value11.subject;
        return ["repeat", subject];
      } else {
        return;
      }
    })();
    let action = value12[0];
    let target = value12[1];
    let target13 = h.otherwise(h.strip_prefix(target, "e:"), () => h.strip_prefix(target, "t:")) ?? target;
    let room = h.clone(this.room);
    this.$ask("messages.get", { room: room, message: target13 }, `${action}:${target13}`);
  }
}
const plugin = new Repeat();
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
