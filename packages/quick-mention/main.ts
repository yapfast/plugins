import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { user_mention } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const REMEMBERED = 500;

/** `text` as it must be written after `draft`: a quote starts its own line. */
export function afterDraft(draft: string, text: string) {
  if (draft.length === 0 || draft.endsWith("\n")) return text;
  return `\n${text}`;
}

/** The id a message is named by, whatever prefix the window gave it. */
export function bare(id: string) {
  return h.otherwise(h.strip_prefix(id, "e:"), () => h.strip_prefix(id, "t:")) ?? id;
}

/** What goes in the composer for `message`. */
export function textFor(message: MessageView, format: string, space: boolean) {
  const name = `@${message.author.display_name ?? message.author.name}`;
  const mention = h.otherwise(user_mention(message.author.id), () => name);
  let out;
  if (format === "name") {
    out = name;
  } else if (format === "quote") {
    const quoted = h.collect(h.map(h.lines(message.body).take(4), (line) => `> ${line}`));
    out = `${quoted.join("\n")}\n${mention}`;
  } else {
    out = mention;
  }
  if (space) {
    out = h.append(out, " ");
  }
  return out;
}

export class QuickMention {
  host = new Host();
  room = "";
  seen: Record<string, any> = Object.create(null);
  order: string[] = [];

  /** A quote waiting for the draft to be read, by room. */
  pending: Record<string, string> = Object.create(null);

  remember(message: MessageView) {
    const id = h.clone(message.id);
    if (h.insert(this.seen, h.clone(id), message) == null) {
      this.order.push(id);
      if (this.order.length > REMEMBERED) {
        const old = h.remove(this.order, 0);
        h.remove(this.seen, old);
      }
    }
  }

  draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("mention", "at", "Quick Mention")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  mention(message: MessageView) {
    if (message.author.own && this.host.boolean("skip_self")) return;
    const text = textFor(message, this.host.string("format"), this.host.boolean("space"));
    const room = h.is_empty(message.room) ? this.room : h.clone(message.room);
    if (this.host.boolean("reply")) {
      post("discord.start_reply", {
        room,
        message: message.id,
      });
    }
    if (this.host.string("format") === "quote") {
      h.insert(this.pending, h.clone(room), h.clone(text));
      this.ask(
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

  clicked(subject: string) {
    const id = bare(subject);
    {
      const message = h.clone(h.get(this.seen, id));
      if (message != null) {
        this.mention(message);
        return;
      }
    }
    const room = this.room;
    this.ask(
      "messages.get",
      {
        room,
        message: id,
      },
      "get",
    );
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "get" && h.has(entry[1], "ok")) {
      const value = entry[1].ok;
      if (h.isMessage(value)) {
        const message = value;
        this.remember(h.clone(message));
        this.mention(message);
      }
    } else if (entry[0] === "history" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
      const messages = entry[1].ok;
      for (const item of messages) {
        const message = item;
        if (h.isMessage(message)) {
          this.remember(message);
        }
      }
    } else if (
      (() => {
        const [nextTag] = entry;
        return h.starts_with(nextTag, "draft:");
      })()
    ) {
      const [nextTag, nextAnswer] = entry;
      const room = nextTag.slice("draft:".length, undefined);
      const text = h.remove(this.pending, room);
      if (text != null) {
        let nextDraft;
        if (h.has(nextAnswer, "ok") && typeof nextAnswer.ok === "string") {
          const draft = nextAnswer.ok;
          nextDraft = draft;
        } else {
          nextDraft = "";
        }
        post("composer.insert", {
          room,
          text: afterDraft(nextDraft, text),
        });
      }
    } else {
      const [nextTag, other] = entry;
      h.log_warn(`${nextTag}: ${h.format(other, "?")}`);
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
      const room = this.room;
      this.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        "history",
      );
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.remember(message);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.id === "mention") {
      const subject = input.subject;
      this.clicked(subject);
    } else if (input.kind === "menu" && input.action === "mention") {
      const target = input.target;
      this.clicked(target);
    }
  }
}

const plugin = new QuickMention();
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
