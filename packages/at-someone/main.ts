import { register, type Batch, type Event, type Hook, type Json, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { discord_id, user_mention } from "../../kit/text";

/** `text` with each trigger replaced by a mention the picker returns for it. */
export function replace(text: string, trigger: string, every: boolean, pick: () => string | undefined) {
  if (trigger.length === 0 || !h.contains(text, trigger)) return;
  let out = "";
  let rest = text;
  let first = undefined;
  let changed = false;
  let entry;
  let at;
  while (((entry = h.find(rest, trigger)), entry != null) && ((at = entry), true)) {
    const after = rest.slice(at + trigger.length, undefined);
    const wordGoesOn = h.is_some_and(h.chars(after).next(), (c) => h.is_alphanumeric(c) || c === "_");
    out += rest.slice(0, at);
    if (wordGoesOn) {
      out += trigger;
    } else {
      const chosen: string | undefined = every ? pick() : h.otherwise(h.clone(first), pick);
      if (chosen != null) {
        const id: string = chosen;
        out += h.otherwise(user_mention(id), () => `<@${id}>`);
        first = id;
        changed = true;
      } else {
        out += trigger;
      }
    }
    rest = after;
  }
  out += rest;
  return changed ? out : undefined;
}

export class Someone {
  host = new Host();

  /** Per room: who spoke, with whether they are a bot or the account's own. */
  seen: Record<string, Record<string, [boolean, boolean]>> = Object.create(null);
  seed = 0;

  note(message: MessageView) {
    const id = discord_id(message.author.id) ?? message.author.id;
    const room = h.entry(this.seen, h.clone(message.room)).orInsertWith(() => Object.create(null));
    if (h.len(room) < 400 || h.contains_key(room, id)) {
      h.insert(room, id, [message.author.bot, message.author.own]);
    }
  }

  next(bound: number) {
    if (this.seed === 0) {
      this.seed = appNowMs() | 1;
    }
    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >> 7;
    this.seed ^= this.seed << 17;
    return Math.trunc((this.seed >>> 0) % Math.trunc(Math.max(bound, 1)));
  }

  candidates(room: string) {
    const entry = [this.host.boolean("bots"), this.host.boolean("yourself")] as const;
    const [bots, yourself] = entry;
    return (
      h.map(h.get(this.seen, room), (people) =>
        h.collect(
          h.map(
            h.filter(h.iter(people), (item) => {
              const bot = item[1][0];
              const own = item[1][1];
              return (bots || !bot) && (yourself || !own);
            }),
            (item) => {
              const id = item[0];
              return h.clone(id);
            },
          ),
        ),
      ) ?? []
    );
  }

  history(value: Json) {
    const list = h.clone(h.get(value, "messages")) ?? value;
    for (const message of h.items(list ?? [])) {
      this.note(message);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const entry = [tag === "history", answer] as const;
      if (entry[0] === true && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        this.history(value);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      const answer = this.host.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        "history",
      );
      if (answer != null) {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.history(value);
        }
      }
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.note(message);
      }
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const trigger = this.host.string("trigger");
    if (!h.contains(draft.body, trigger)) return "unchanged";
    const people = this.candidates(draft.room);
    let picks = [];
    for (
      let remaining = Math.max(Math.min(h.len(people), 1), h.matches(draft.body, trigger).count());
      remaining > 0;
      remaining--
    ) {
      picks.push(h.is_empty(people) ? undefined : h.clone(people[this.next(h.len(people))]));
    }
    const nextPicks = h.iter(picks);
    const body = replace(draft.body, trigger, this.host.boolean("every"), () => nextPicks.next());
    return (() => {
      if (body != null) {
        return {
          changed: {
            draft: Object.assign(h.clone(draft), {
              body,
            }),
          },
        };
      } else return "unchanged";
    })();
  }
}

const plugin = new Someone();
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
