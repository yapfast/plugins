import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const REMEMBERED = 500;
export function after_draft(draft, text) {
  if (h.is_empty(draft) || h.ends_with(draft, "\n")) {
    return text;
  } else {
    return `\n${text}`;
  }
}
export function bare(id) {
  return h.otherwise(h.strip_prefix(id, "e:"), () => h.strip_prefix(id, "t:")) ?? id;
}
export function text_for(message, format, space) {
  let name = `@${message.author.display_name ?? message.author.name}`;
  let mention = h.otherwise(textLib.user_mention(message.author.id), () => h.clone(name));
  let out1;
  {
    const value2 = format;
    if (value2 === "name") {
      out1 = name;
    } else if (value2 === "quote") {
      let quoted = h.collect(h.map(h.lines(message.body).take(4), (line) => `> ${line}`));
      out1 = `${quoted.join("\n")}\n${mention}`;
    } else {
      out1 = mention;
    }
  }
  if (space) {
    out1 = h.append(out1, " ");
  }

  return out1;
}
export class QuickMention {
  host = new hostLib.Host();
  room = "";
  seen = Object.create(null);
  order = [];
  pending = Object.create(null);
  $remember(message) {
    let id = h.clone(message.id);
    if (h.insert(this.seen, h.clone(id), message) == null) {
      this.order = h.append(this.order, id);
      if (h.len(this.order) > REMEMBERED) {
        let old = h.remove(this.order, 0);
        h.remove(this.seen, old);
      }
    }
  }
  $draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("mention", "at", "Quick Mention")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $mention(message) {
    if (message.author.own && this.host.boolean("skip_self")) {
      return;
    }

    let text = text_for(message, this.host.string("format"), this.host.boolean("space"));
    let room3;
    if (h.is_empty(message.room)) {
      room3 = h.clone(this.room);
    } else {
      room3 = h.clone(message.room);
    }

    if (this.host.boolean("reply")) {
      hostLib.post("discord.start_reply", { room: room3, message: message.id });
    }

    if (h.equal(this.host.string("format"), "quote")) {
      h.insert(this.pending, h.clone(room3), h.clone(text));
      this.$ask("composer.get_draft", { room: room3 }, `draft:${room3}`);
      return;
    }

    hostLib.post("composer.insert", { room: room3, text: text });
  }
  $clicked(subject) {
    let id = bare(subject);
    {
      let message = h.clone(h.get(this.seen, id));
      if (message != null) {
        this.$mention(message);
        return;
      }
    }
    let room = h.clone(this.room);
    this.$ask("messages.get", { room: room, message: id }, "get");
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    const value6 = [h.as_str(tag), answer];
    if (value6[0] === "get" && h.has(value6[1], "ok")) {
      let value = value6[1].ok;

      let value7;
      let message;
      if (((value7 = value), !h.failed(value7)) && ((message = value7), true)) {
        this.$remember(h.clone(message));
        this.$mention(message);
      }
    } else if (value6[0] === "history" && h.has(value6[1], "ok") && Array.isArray(value6[1].ok)) {
      let messages = value6[1].ok;

      for (const item8 of h.items(messages)) {
        let message = item8;
        {
          let value9;
          let message10;
          if (((value9 = message), !h.failed(value9)) && ((message10 = value9), true)) {
            this.$remember(message10);
          }
        }
      }
    } else if (
      true &&
      (() => {
        let tag11 = value6[0];
        let answer12 = value6[1];
        return h.starts_with(tag11, "draft:");
      })()
    ) {
      let tag11 = value6[0];
      let answer12 = value6[1];
      {
        let room = tag11.slice(h.len("draft:"), undefined);
        {
          let text = h.remove(this.pending, room);
          if (text != null) {
            let draft14;
            {
              const value15 = answer12;
              if (h.has(value15, "ok") && typeof value15.ok === "string") {
                let draft = value15.ok;
                draft14 = draft;
              } else {
                draft14 = "";
              }
            }
            hostLib.post("composer.insert", { room: room, text: after_draft(draft14, text) });
          }
        }
      }
    } else {
      let tag16 = value6[0];
      let other = value6[1];
      h.log_warn(`${tag16}: ${h.format(other, "?")}`);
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

    for (const item17 of h.items(answers.replies)) {
      let tag = item17[0];
      let answer = item17[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value18 = event;
      if (value18?.kind === "room_selected") {
        this.room = event.room ?? "";
        let room = h.clone(this.room);
        this.$ask("messages.history", { room: room, limit: 100 }, "history");
      } else if (value18?.kind === "message_create") {
        let value19;
        let message;
        if (((value19 = h.message(event)), value19 != null) && ((message = value19), true)) {
          this.$remember(message);
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value20 = input;
    if (
      value20?.kind === "widget" &&
      (() => {
        let id = value20.id;
        let subject = value20.subject;
        return h.equal(id, "mention");
      })()
    ) {
      let id = value20.id;
      let subject = value20.subject;
      this.$clicked(subject);
    } else if (
      value20?.kind === "menu" &&
      (() => {
        let action = value20.action;
        let target = value20.target;
        return h.equal(action, "mention");
      })()
    ) {
      let action = value20.action;
      let target = value20.target;
      this.$clicked(target);
    } else {
    }
  }
}
const plugin = new QuickMention();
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
