import {
  register,
  post,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  has as hasField,
  isMessage,
  reason as answerReason,
  split_once as splitOnce,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as ui from "../../kit/ui";

/** What a repeat says: the text, then the attachments' names if wanted. */
export function repeated(message: MessageView, listAttachments: boolean) {
  let text = !message.body_raw?.length ? message.body : message.body_raw;
  if (listAttachments && !!message.attachments?.length) {
    if (!!text?.length) {
      text += "\n";
    }
    text += "Attachments:";
    for (const file of message.attachments) {
      text += `\n - ${file.name}`;
    }
  }
  return text;
}
const host = new Host();
let currentRoom = "";

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  const parts = splitOnce(tag, ":");
  if (parts == null) return;
  const [how, id] = parts;
  if (!hasField(answer, "ok") || answer.ok == null) {
    const reason = answerReason(answer) ?? "the message isn't available any more";
    ui.toast_icon(`Couldn't repeat: ${reason}`, "close");
    return;
  }
  const message = answer.ok;
  if (!isMessage(message)) return;
  const text = repeated(message, host.boolean("attachments"));
  if (!text.trim()?.length) {
    ui.toast_icon("Couldn't repeat: the message has nothing in it to repeat", "close");
    return;
  }
  const room = message.room || currentRoom;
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
function draw() {
  if (host.boolean("hover_button")) {
    ui.set_slot("message.actions", ui.tree([ui.row([ui.icon_button("repeat", "repeat", "Repeat")])]));
  } else {
    ui.clear_slot("message.actions");
  }
}

function activate(): undefined {
  host.load(manifest);
  draw();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function handleInput(input: Input): undefined {
  let action: string, target: string;
  if (input.kind === "menu" && (input.action === "repeat" || input.action === "reply")) {
    action = input.action;
    target = input.target;
  } else if (input.kind === "widget" && input.id === "repeat") {
    action = "repeat";
    target = input.subject;
  } else return;
  const message = target.replace(/^[et]:/, "");
  ask(
    "messages.get",
    {
      room: currentRoom,
      message,
    },
    `${action}:${message}`,
  );
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
