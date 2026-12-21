import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, post } from "../../kit/host";
import { person_id } from "../../kit/text";

export const SECTIONS = [
  ["Which messages", ["ignore_blocked", "ignore_bots", "reply_own"]],
  ["Stepping", ["at_end", "jump"]],
];
export const INTRO =
  "Bind the four keys in Settings > Keybinds (Vencord uses Ctrl+Up / Ctrl+Down to reply and Ctrl+Shift+Up / Down to edit). A bound key works wherever Yapfast hears it, not only in the composer.";
export const KEPT = 300;

/** The id a step lands on among `ids` (oldest first). `undefined` means stay. With no cursor, or one that is gone, a step starts at the newest, as the original does in either direction. */
export function step(ids: string[], cursor: string | undefined, up: boolean, wrap: boolean) {
  try {
    const last = h.requireValue(h.checked_sub(ids.length, 1));
    const andThenResult = h.and_then(cursor, (id) => h.position(h.iter(ids), (one) => one === id));
    if (andThenResult == null) return ids[last];
    const at = andThenResult;
    let nextTo;
    if (up) {
      const to = h.checked_sub(at, 1);
      if (to != null) {
        nextTo = to;
      } else if (to == null && wrap) {
        nextTo = last;
      } else if (to == null) return;
    } else if (at < last) {
      nextTo = at + 1;
    } else if (wrap) {
      nextTo = 0;
    } else {
      return;
    }
    return !h.equal(nextTo, at) ? ids[nextTo] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export class QuickReply {
  host = new Host();
  room = "";

  /** The open room's messages, oldest first. */
  messages: any[] = [];
  blocked: string[] = [];

  /** Where the last reply / edit step stopped. */
  reply: string | undefined = undefined;
  edit: string | undefined = undefined;

  remember(message: MessageView) {
    if (!h.is_empty(message.room) && !h.equal(message.room, this.room)) return;
    const positionResult = h.position(h.iter(this.messages), (one) => h.equal(one.id, message.id));
    if (positionResult != null) {
      const at = positionResult;
      this.messages[at] = message;
    } else {
      this.messages.push(message);
      h.sort_by_key(this.messages, (one) => one.at);
      if (this.messages.length > KEPT) {
        h.remove(this.messages, 0);
      }
    }
  }

  /** The messages a step may land on, as ids, oldest first. */
  candidates(replying: boolean) {
    return h.collect(
      h.map(
        h.filter(
          h.filter(
            h.filter(
              h.filter(h.iter(this.messages), (m) => !m.deleted),
              (m) => {
                if (replying) return this.host.boolean("reply_own") || !m.author.own;
                return m.author.own;
              },
            ),
            (m) =>
              m.author.own ||
              !(this.host.boolean("ignore_blocked") && h.contains(this.blocked, person_id(m.author.id))),
          ),
          (m) => m.author.own || !(this.host.boolean("ignore_bots") && m.author.bot),
        ),
        (m) => h.clone(m.id),
      ),
    );
  }

  walk(replying: boolean, up: boolean) {
    if (this.room.length === 0) return;
    const ids = this.candidates(replying);
    const cursor = replying ? h.clone(this.reply) : h.clone(this.edit);
    const stepResult = step(ids, cursor, up, this.host.string("at_end") === "wrap");
    if (stepResult == null) return;
    const to = stepResult;
    const call = replying ? "discord.start_reply" : "discord.start_edit";
    post(call, {
      room: this.room,
      message: to,
    });
    if (this.host.boolean("jump")) {
      post("messages.jump_to", {
        room: this.room,
        message: to,
      });
    }
    if (replying) {
      this.reply = to;
    } else {
      this.edit = to;
    }
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.answer(tag, answer);
    }
  }

  answer(tag: string, answer: Answer) {
    const entry = [h.split_once(tag, ":"), answer] as const;
    if (
      entry[0] != null &&
      entry[0][0] === "history" &&
      h.has(entry[1], "ok") &&
      Array.isArray(entry[1].ok) &&
      h.equal(entry[0][1], this.room)
    ) {
      const list = entry[1].ok;
      for (const item of list) {
        const one = item;
        if (h.isMessage(one)) {
          this.remember(one);
        }
      }
    } else if (entry[0] == null && h.has(entry[1], "ok") && Array.isArray(entry[1].ok) && tag === "blocked") {
      const list = entry[1].ok;
      this.blocked = h.unique(h.filter_map(h.iter(list), (one) => h.as_str(h.get(one, "id"))));
    }
  }

  activate() {
    this.host.load(manifest);
    showForm(INTRO, SECTIONS);
    if (this.host.boolean("ignore_blocked")) {
      this.ask("people.blocked", {}, "blocked");
    }
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.answer(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      this.messages = h.clear(this.messages);
      this.reply = undefined;
      this.edit = undefined;
      const room = this.room;
      this.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        `history:${room}`,
      );
      if (this.host.boolean("ignore_blocked")) {
        this.ask("people.blocked", {}, "blocked");
      }
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        if (message.author.own && h.equal(message.room, this.room)) {
          this.reply = undefined;
          this.edit = undefined;
        }
        this.remember(message);
      }
    } else if (event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        if (message.author.own && h.equal(this.edit, h.as_str(message.id))) {
          this.edit = undefined;
        }
        this.remember(message);
      }
    } else if (event?.kind === "message_delete") {
      const id = h.as_str(h.get(event.payload, "id")) ?? "";
      h.retain(this.messages, (one) => !h.equal(one.id, id));
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind") {
      const action = input.action;
      if (action === "reply_up") {
        this.walk(true, true);
      } else if (action === "reply_down") {
        this.walk(true, false);
      } else if (action === "edit_up") {
        this.walk(false, true);
      } else if (action === "edit_down") {
        this.walk(false, false);
      }
    }
  }
}

const plugin = new QuickReply();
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
