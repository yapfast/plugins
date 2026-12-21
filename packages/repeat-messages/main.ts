import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** What a repeat says: the text, then the attachments' names if wanted. */
export function repeated(message: MessageView, listAttachments: boolean) {
  let text = h.is_empty(message.body_raw) ? h.clone(message.body) : h.clone(message.body_raw);
  if (listAttachments && !h.is_empty(message.attachments)) {
    if (!h.is_empty(text)) {
      text = h.append(text, "\n");
    }
    text += "Attachments:";
    for (const file of h.items(message.attachments)) {
      text += `\n - ${file.name}`;
    }
  }
  return text;
}

export class Repeat {
  host = new Host();
  room = "";

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [how, id] = splitOnceResult;
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (h.has(answer, "denied")) {
      const reason = h.reason(answer);
      uiLib.toast_icon(`Couldn't repeat: ${reason}`, "close");
      return;
    } else if (h.has(answer, "error")) {
      const message = h.reason(answer);
      uiLib.toast_icon(`Couldn't repeat: ${message}`, "close");
      return;
    } else {
      uiLib.toast_icon("Couldn't repeat: the message isn't available any more", "close");
      return;
    }
    if (entry == null) {
      uiLib.toast_icon("Couldn't repeat: the message isn't available any more", "close");
      return;
    }
    if (!h.isMessage(entry)) return;
    const message = entry;
    const text = repeated(message, this.host.boolean("attachments"));
    if (h.is_empty(text.trim())) {
      uiLib.toast_icon("Couldn't repeat: the message has nothing in it to repeat", "close");
      return;
    }
    const room = h.is_empty(h.get(message, "room")) ? this.room : h.clone(h.get(message, "room"));
    if (how === "reply") {
      post("discord.start_reply", {
        room,
        message: id,
      });
      post("composer.insert", {
        room,
        text,
      });
      return;
    }
    post("messages.send", {
      room,
      body: text,
    });
  }

  /** The hover bar's Repeat button, when wanted. */
  draw() {
    if (this.host.boolean("hover_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("repeat", "repeat", "Repeat")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  activate() {
    this.host.load(manifest);
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    const result = (() => {
      if (input.kind === "menu" && (input.action === "repeat" || input.action === "reply")) {
        const action = input.action;
        const target = input.target;
        return [action, target];
      } else if (input.kind === "widget" && input.id === "repeat") {
        const subject = input.subject;
        return ["repeat", subject];
      } else {
        return;
      }
    })();
    if (!result) return;
    const [action, target] = result;
    const nextTarget =
      h.otherwise(h.strip_prefix(target, "e:"), () => h.strip_prefix(target, "t:")) ?? target;
    const room = this.room;
    this.ask(
      "messages.get",
      {
        room,
        message: nextTarget,
      },
      `${action}:${nextTarget}`,
    );
  }
}

const plugin = new Repeat();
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
