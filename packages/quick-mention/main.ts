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
  format as kitFormat,
  get as getField,
  has as hasField,
  isMessage,
  log_warn as logWarn,
  message as eventMessage,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { user_mention } from "../../kit/text";
import * as ui from "../../kit/ui";

export const REMEMBERED = 500;

/** `text` as it must be written after `draft`: a quote starts its own line. */
export function afterDraft(draft: string, text: string) {
  if (draft.length === 0 || draft.endsWith("\n")) return text;
  return `\n${text}`;
}

/** The id a message is named by, whatever prefix the window gave it. */
export function bare(id: string) {
  return stripPrefix(id, "e:") ?? stripPrefix(id, "t:") ?? id;
}

/** What goes in the composer for `message`. */
export function textFor(message: MessageView, format: string, space: boolean) {
  const name = `@${message.author.display_name ?? message.author.name}`;
  const mention = user_mention(message.author.id) ?? name;
  let out;
  if (format === "name") {
    out = name;
  } else if (format === "quote") {
    const quoted = message.body
      ? message.body
          .replace(/\r?\n$/, "")
          .split(/\r?\n/, 4)
          .map((line) => `> ${line}`)
      : [];
    out = `${quoted.join("\n")}\n${mention}`;
  } else {
    out = mention;
  }
  if (space) {
    out += " ";
  }
  return out;
}
const host = new Host();
let currentRoom = "";
const seen: Record<string, MessageView> = Object.create(null);
const order: string[] = [];

/** A quote waiting for the draft to be read, by room. */
const pending: Record<string, string> = Object.create(null);

function remember(message: MessageView) {
  const id = message.id;
  if (!Object.hasOwn(seen, id)) {
    order.push(id);
    if (order.length > REMEMBERED) delete seen[order.shift()!];
  }
  seen[id] = message;
}

function draw() {
  if (host.boolean("button")) {
    ui.set_slot("message.actions", ui.tree([ui.row([ui.icon_button("mention", "at", "Quick Mention")])]));
  } else {
    ui.clear_slot("message.actions");
  }
}

function insertMention(message: MessageView) {
  if (message.author.own && host.boolean("skip_self")) return;
  const text = textFor(message, host.string("format"), host.boolean("space"));
  const room = !message.room?.length ? currentRoom : message.room;
  if (host.boolean("reply")) {
    post("discord.start_reply", {
      room,
      message: message.id,
    });
  }
  if (host.string("format") === "quote") {
    pending[room] = text;
    ask(
      "composer.get_draft",
      {
        room,
      },
      `draft:${room}`,
    );
    return;
  }
  post("composer.insert", {
    room,
    text,
  });
}

function clicked(subject: string) {
  const id = bare(subject);
  {
    const message = getField(seen, id);
    if (message != null) {
      insertMention(message);
      return;
    }
  }
  const room = currentRoom;
  ask(
    "messages.get",
    {
      room,
      message: id,
    },
    "get",
  );
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag.startsWith("draft:")) {
    const room = tag.slice("draft:".length);
    const text = pending[room];
    delete pending[room];
    if (text == null) return;
    const draft = hasField(answer, "ok") && typeof answer.ok === "string" ? answer.ok : "";
    post("composer.insert", {
      room,
      text: afterDraft(draft, text),
    });
    return;
  }
  if (tag === "get" && hasField(answer, "ok")) {
    if (isMessage(answer.ok)) {
      remember(answer.ok);
      insertMention(answer.ok);
    }
  } else if (tag === "history" && hasField(answer, "ok") && Array.isArray(answer.ok)) {
    for (const message of answer.ok) if (isMessage(message)) remember(message);
  } else logWarn(`${tag}: ${kitFormat(answer, "?")}`);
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
    const room = currentRoom;
    ask(
      "messages.history",
      {
        room,
        limit: 100,
      },
      "history",
    );
  } else if (event.kind === "message_create") {
    const message = eventMessage(event);
    if (message != null) {
      remember(message);
    }
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget" && input.id === "mention") {
    const subject = input.subject;
    clicked(subject);
  } else if (input.kind === "menu" && input.action === "mention") {
    const target = input.target;
    clicked(target);
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
