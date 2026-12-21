import { register, type Answer, type Batch, type Event, type Hook, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const KEPT = 60;

/** How many pluses, and the emoji as `messages.react` wants it: a character, `name:id`, or `:name:` as the composer shows a picked custom emoji (the host finds the emoji by name). */
export function parse(body: string) {
  try {
    const nextBody = body.trim();
    const pluses = h.take_while(h.bytes(nextBody), (b) => b === "+".charCodeAt(0)).count();
    if (pluses === 0) return;
    const rest = nextBody.slice(pluses).trim();
    if (rest.startsWith("<")) {
      const emoji = h.requireValue(
        h.filter(h.discord_Emoji_parse(rest), (emoji) => "id" in emoji && emoji.id != null),
      );
      return [pluses, emoji.key];
    }
    const name = h.and_then(h.strip_prefix(rest, ":"), (r) => h.strip_suffix(r, ":"));
    if (name != null) {
      const valid =
        h.contains(h.range(2, 32 + 1), h.len(name)) &&
        h.all(h.chars(name), (c) => h.is_alphanumeric(c) || c === "_");
      return valid ? [pluses, rest] : undefined;
    }
    const single =
      rest.length !== 0 &&
      h.chars(rest).count() <= 8 &&
      h.all(h.chars(rest), (c) => !h.is_ascii(c) || c === "\u{2764}") &&
      !h.any(h.chars(rest), h.is_whitespace);
    return single ? [pluses, rest] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export class Plus {
  host = new Host();

  /** room -> (message id, whether it is mine), oldest first. */
  recent: Record<string, [string, boolean][]> = Object.create(null);

  note(room: string, id: string, own: boolean) {
    let list = h.entry(this.recent, room).orDefault();
    if (
      !h.any(h.iter(list), (item) => {
        const known = item[0];
        return h.equal(known, id);
      })
    ) {
      list = h.append(list, [id, own]);
      if (h.len(list) > KEPT) {
        h.remove(list, 0);
      }
    }
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const room = h.strip_prefix(tag, "history:");
    let messages;
    if (room != null) {
      if (h.has(answer, "ok") && Array.isArray(answer.ok) && ((messages = answer.ok), true)) {
        let seen = [];
        for (const message of h.items(messages)) {
          if (!h.failed(message)) {
            seen.push([message.id, message.author.own]);
          }
        }
        const list = h.entry(this.recent, room).orDefault();
        for (const item of h.items(h.rev(h.iter(seen)))) {
          const [id, own] = item;
          if (
            !h.any(h.iter(list), (nextItem) => {
              const known = nextItem[0];
              return h.equal(known, id);
            })
          ) {
            h.insert(list, 0, [id, own]);
          }
        }
        const over = h.saturating_sub(h.len(list), KEPT);
        h.drain(list, h.range(0, over));
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of h.items(this.host.absorb(ctx).replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      this.ask(
        "messages.history",
        {
          room,
          limit: 50,
        },
        `history:${room}`,
      );
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.note(message.room, message.id, message.author.own);
      }
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const parseResult = parse(draft.body);
    if (parseResult == null) return "unchanged";
    const [pluses, emoji] = parseResult;
    const own = this.host.boolean("own");
    const candidates =
      h.map(h.get(this.recent, draft.room), (list) =>
        h.collect(
          h.filter(h.iter(list), (item) => {
            const mine = item[1];
            return own || !mine;
          }),
        ),
      ) ?? [];
    if (pluses > Math.trunc(Math.max(integerSetting(this.host, "most"), 1)) || pluses > h.len(candidates))
      return {
        block: {
          reason: "Nothing that far up to react to",
        },
      };
    const target = h.clone(candidates[h.len(candidates) - pluses][0]);
    post("messages.react", {
      room: draft.room,
      message: target,
      emoji,
      add: true,
    });
    if (this.host.boolean("say")) {
      uiLib.toast(
        `Reacted ${h.split(h.trim_matches(emoji, ":"), ":").next() ?? emoji} to the message ${pluses} up`,
      );
    }
    return {
      block: {
        reason: "Reacted instead of sending",
      },
    };
  }
}

const plugin = new Plus();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
