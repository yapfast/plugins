import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** The id of the message a history page's end names: the first page's first message, the newest page's last. */
export function pick(page: Json, which: string) {
  try {
    const list = h.requireValue(h.as_array(page));
    const message = h.requireValue(
      (() => {
        if (which === "First") return h.first(list);
        if (which === "Last") return h.last(list);
      })(),
    );
    return h.filter(h.as_str(message?.id), (id) => !h.is_empty(id));
  } catch (error) {
    return h.propagate(error);
  }
}

/** A search answer's hit: `hits` come newest first. */
export function pickHit(answer: Json, which: string) {
  try {
    const hits = h.requireValue(h.as_array(h.get(answer, "hits")));
    const hit = h.requireValue(
      (() => {
        if (which === "First") return h.last(hits);
        if (which === "Last") return h.first(hits);
      })(),
    );
    return h.filter(h.as_str(hit?.message), (id) => !h.is_empty(id));
  } catch (error) {
    return h.propagate(error);
  }
}

export class JumpTo {
  host = new Host();

  jump(room: string, message: string) {
    post("messages.jump_to", {
      room,
      message,
    });
  }

  /** The conversation a menu row is about: the room itself for a channel, thread or group chat, the open conversation for a DM's person and for the header. */
  roomOf(ctx: Input, target: string) {
    if (target.startsWith("discord:")) return target;
    return h.otherwise(ctx.room, () => {
      const callSendResult = h.call_send("rooms.selected");
      if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
        const view = callSendResult.ok;
        return view?.id;
      } else {
        return;
      }
    });
  }

  go(room: string, which: string) {
    let payload;
    if (which === "First") {
      payload = {
        room,
        after: "0",
        limit: 1,
      };
    } else {
      payload = {
        room,
        limit: 1,
      };
    }
    const tag = `${which === "First" ? "first" : "last"}:${room}`;
    const answer = this.host.ask("messages.history", payload, tag);
    if (answer != null) {
      this.arrived(tag, answer);
    }
  }

  /** Someone's first or last message in `room`, by Discord's search. */
  goPerson(room: string, message: string, which: string) {
    let author;
    const callSendResult = h.call_send("messages.get", {
      room,
      message,
    });
    if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
      const view = callSendResult.ok;
      author = h.map(view?.author?.id, (id) => person_id(id));
    } else {
      author = undefined;
    }
    const filterResult = h.filter(author, (id) => !h.is_empty(id));
    if (filterResult == null) return uiLib.toast("Couldn't tell who wrote that message");
    const tag = `person:${which === "First" ? "first" : "last"}:${filterResult}:${room}`;
    const answer = this.host.ask(
      "messages.search",
      {
        place: room,
        query: `from:${filterResult}`,
      },
      tag,
    );
    if (answer != null) {
      this.arrived(tag, answer);
    }
  }

  arrived(tag: string, answer: Answer) {
    const entry = h.split_once(tag, ":") ?? [tag, ""];
    const [kind, rest] = entry;
    if (!h.has(answer, "ok")) return uiLib.toast("Couldn't reach Discord for that message");
    const value = answer.ok;
    if (kind === "first" || kind === "last") {
      const which = kind === "first" ? "First" : "Last";
      const pickResult = pick(value, which);
      if (pickResult != null) {
        const message = pickResult;
        this.jump(rest, message);
      } else {
        uiLib.toast("There are no messages here");
      }
    } else if (kind === "person") {
      const parts = h.splitn(rest, 3, ":");
      const which = parts.next() === "first" ? "First" : "Last";
      parts.next();
      const room = parts.next() ?? "";
      const total = h.as_u64(h.get(value, "total")) ?? 0;
      if (total === 0) return uiLib.toast("No messages found from this person in this conversation");
      if (
        which === "First" &&
        total > h.map_or(h.as_array(h.get(value, "hits")), 0, (hits) => h.integer(hits.length))
      ) {
        const author = h.nth(h.split(tag, ":"), 2) ?? "";
        const again = `personend:${author}:${room}`;
        const nextAnswer = this.host.ask(
          "messages.search",
          {
            place: room,
            query: `from:${author}`,
            offset: total - 1,
          },
          again,
        );
        if (nextAnswer != null) {
          this.arrived(again, nextAnswer);
        }
        return;
      }
      const pickHitResult = pickHit(value, which);
      if (pickHitResult != null) {
        const message = pickHitResult;
        this.jump(room, message);
      } else {
        uiLib.toast("No messages found from this person in this conversation");
      }
    } else if (kind === "personend") {
      const room = h.map(h.split_once(rest, ":"), (item) => item[1]) ?? "";
      const pickHitResult = pickHit(value, "First");
      if (pickHitResult != null) {
        const message = pickHitResult;
        this.jump(room, message);
      } else {
        uiLib.toast("No messages found from this person in this conversation");
      }
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.arrived(tag, answer);
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "first" || action === "last") {
        const room = this.roomOf(ctx, target);
        if (room != null) {
          this.go(room, action === "first" ? "First" : "Last");
        }
      } else if (action === "first-user" || action === "last-user") {
        const room = this.roomOf(ctx, "");
        if (room != null) {
          this.goPerson(room, target, action === "first-user" ? "First" : "Last");
        }
      }
    } else if (input.kind === "keybind" && (input.action === "first" || input.action === "last")) {
      const action = input.action;
      const room = this.roomOf(ctx, "");
      if (room != null) {
        this.go(room, action === "first" ? "First" : "Last");
      }
    }
  }
}

const plugin = new JumpTo();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
