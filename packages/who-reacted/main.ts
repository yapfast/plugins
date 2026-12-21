import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, ReactionChip, redecorate } from "../../kit/index";
import { Reaction, reaction_users, reactors_answer } from "../../kit/message";
import * as uiLib from "../../kit/ui";

export const PUMP = "pump";
export const GAP_MS = 250;
export const KEEP = 400;
export const FACE = 16;

export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

/** The words for a reaction's emoji: the character, or Discord's markup for a custom one (`<:name:id>`), which a plugin's text draws as its picture (host-r20). */
export function labelOf(key: string, emoji: string) {
  const splitOnceResult = h.split_once(emoji, ":");
  if (
    splitOnceResult != null &&
    (() => {
      const [, id] = splitOnceResult;
      return !h.is_empty(id) && /^[0-9]*$/.test(id);
    })()
  ) {
    const [name, id] = splitOnceResult;
    return `<:${name}:${id}>`;
  } else if (key.length !== 0) {
    return key;
  } else {
    return `:${emoji}:`;
  }
}

/** "+3" for the people past the avatars, none when they all fit. */
export function rest(count: number, shown: number) {
  const more = h.saturating_sub(count, Math.trunc(shown));
  return more > 0 ? `+${more}` : undefined;
}

/** "Ada, Bob and 3 others": the people drawn, then how many more reacted. */
export function names(people: any[], shown: number, count: number) {
  const drawn = h.collect(
    h.map(h.iter(people).take(shown), (one) => {
      if (h.is_empty(one.name)) return h.as_str(one.username);
      return h.as_str(one.name);
    }),
  );
  const more = h.saturating_sub(count, h.integer(drawn.length));
  const entry = [drawn.length, more] as const;
  if (entry[0] === 0) return "";
  if (entry[1] === 0 && drawn.length === 1) return drawn[0];
  if (entry[1] === 0) return `${drawn.slice(0, drawn.length - 1).join(", ")} and ${drawn[drawn.length - 1]}`;
  if (entry[1] === 1) return `${drawn.join(", ")} and 1 other`;
  const nextMore = entry[1];
  return `${drawn.join(", ")} and ${nextMore} others`;
}

export function answerId(answer: Answer) {
  if (h.has(answer, "ok")) {
    const value = answer.ok;
    return h.as_str(h.get(value, "id")) ?? "";
  } else {
    return "";
  }
}

export class Chip {
  /** The emoji as Discord writes it in a request (`name:id`, or the character). */
  emoji = "";
  label = "";
  count = 0;
  users: any[] = [];
}

export class Entry {
  room = "";
  message = "";
  chips: Chip[] = [];

  /** Too many reactions: nothing is drawn. */
  skipped = false;
}

export class WhoReacted {
  host = new Host();
  held: Record<string, Entry> = Object.create(null);
  order: string[] = [];
  queue: any[] = [];
  pumping = false;
  dirty = false;
  blocked: string[] = [];
  me = "";

  avatars() {
    return Math.trunc(h.clamp(integerSetting(this.host, "avatars"), 1, 10));
  }

  startPump() {
    if (!this.pumping && this.queue.length !== 0) {
      this.pumping = true;
      h.timers_after(0, PUMP);
    }
  }

  remember(entry: Entry) {
    const key = bare(entry.message);
    if (!h.contains_key(this.held, key)) {
      h.push_back(this.order, h.clone(key));
      while (this.order.length > KEEP) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.held, old);
        }
      }
    }
    h.insert(this.held, key, entry);
  }

  run(job: any) {
    if (job?.variant === "Reactors") {
      const room = job.room;
      const message = job.message;
      const tag = `rx|${room}|${message}`;
      const answer = this.host.ask(
        "discord.reactors",
        {
          room,
          message,
        },
        tag,
      );
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    } else if (job?.variant === "Users") {
      const room = job.room;
      const message = job.message;
      const emoji = job.emoji;
      const tag = `us|${room}|${message}|${emoji}`;
      const limit = Math.trunc(this.avatars() + 8);
      const answer = reaction_users(room, message, emoji).withLimit(limit).ask(this.host, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    const parts = h.collect(h.splitn(tag, 4, "|"));
    if (parts.length === 3 && parts[0] === "rx") {
      const room = parts[1];
      const message = parts[2];
      if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
      const list = answer.ok;
      const most = Math.trunc(h.clamp(integerSetting(this.host, "most_reactions"), 1, 25));
      const entry = Object.assign(new Entry(), {
        room,
        message,
      });
      if (list.length > most) {
        entry.skipped = true;
      } else {
        for (const one of h.items(list)) {
          const emoji = h.as_str(one?.emoji) ?? "";
          if (h.is_empty(emoji)) continue;
          const label = labelOf(h.as_str(one?.key) ?? "", emoji);
          entry.chips = h.append(
            entry.chips,
            Object.assign(new Chip(), {
              emoji: h.clone(emoji),
              label,
              count: h.as_u64(one?.count) ?? 0,
              users: [],
            }),
          );
          h.push_back(this.queue, {
            variant: "Users",
            room,
            message,
            emoji,
          });
        }
      }
      this.remember(entry);
      this.dirty = true;
    } else if (parts.length === 4 && parts[0] === "us") {
      const message = parts[2];
      const emoji = parts[3];
      const reactorsAnswerResult = reactors_answer(answer);
      let nextEntry;
      let entry;
      let value14;
      let chip;
      if (reactorsAnswerResult != null) {
        const users = reactorsAnswerResult;
        if (
          ((nextEntry = h.get_mut(this.held, bare(message))), nextEntry != null) &&
          ((entry = nextEntry), true) &&
          ((value14 = h.find(h.iter(entry.chips), (chip) => h.equal(chip.emoji, emoji))), value14 != null) &&
          ((chip = value14), true)
        ) {
          chip.users = users;
          this.dirty = true;
        }
      }
    }
    this.startPump();
  }

  forget(message: string) {
    if (h.remove(this.held, bare(message)) != null) {
      h.retain(this.order, (one) => one !== bare(message));
      this.dirty = true;
      this.startPump();
    }
  }

  decorate(request: DecorateRequest) {
    const key = bare(request.message);
    const cloneResult = h.clone(h.get(this.held, key));
    if (cloneResult == null) {
      this.remember(
        Object.assign(new Entry(), {
          room: request.room,
          message: request.message,
        }),
      );
      h.push_back(this.queue, {
        variant: "Reactors",
        ...{
          room: request.room,
          message: request.message,
        },
      });
      this.startPump();
      return;
    }
    if (cloneResult.skipped || h.is_empty(cloneResult.chips)) return;
    const shown = this.avatars();
    const hideBlocked = this.host.boolean("hide_blocked");
    const showOwn = this.host.boolean("show_own");
    const countRest = this.host.boolean("show_count");
    const onChip = this.host.string("place") !== "card";
    let rows = [];
    let chips = [];
    for (const chip of h.items(cloneResult.chips)) {
      const people = h.collect(
        h.filter(
          h.filter(
            h.iter(chip.users),
            (one) => !(hideBlocked && this.blocked.some((b) => h.equal(bare(b), bare(one.id)))),
          ),
          (one) => showOwn || !h.equal(bare(one.id), bare(this.me)),
        ),
      );
      if (people.length === 0) continue;
      if (onChip) {
        let on = ReactionChip.create(chip.emoji);
        for (const nextItem of h.items(h.iter(people).take(shown))) {
          const one = nextItem;
          on = on.withAvatar(one.avatar);
        }
        let nextEntry;
        let more;
        if (
          countRest &&
          ((nextEntry = rest(chip.count, Math.min(people.length, shown))), nextEntry != null) &&
          ((more = nextEntry), true)
        ) {
          on = on.withText(more);
        }
        chips.push(on.withTooltip(names(people, shown, chip.count)));
        continue;
      }
      let cells = [uiLib.text(chip.label)];
      for (const nextItem of h.items(h.iter(people).take(shown))) {
        const one = nextItem;
        const name = h.is_empty(one.name) ? h.clone(one.username) : h.clone(one.name);
        if (h.starts_with(one.avatar, "https://")) {
          let face = {
            kind: "image",
            src: one.avatar,
            text: name,
            round: true,
            width: FACE,
            height: FACE,
          };
          face = uiLib.tip(face, name);
          cells = h.append(cells, face);
        } else {
          cells = h.append(cells, uiLib.tip(uiLib.muted(h.joinText(h.chars(name).take(1))), name));
        }
      }
      {
        let nextEntry;
        let more;
        if (
          countRest &&
          ((nextEntry = rest(chip.count, Math.min(people.length, shown))), nextEntry != null) &&
          ((more = nextEntry), true)
        ) {
          cells = h.append(cells, uiLib.muted(more));
        }
      }
      rows.push(uiLib.row(cells));
    }
    if (onChip)
      return Object.assign(new Decoration(), {
        reactions: chips,
      }).intoAnswer();
    if (rows.length === 0) return;
    return Decoration.card(uiLib.tree(rows)).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    {
      const answer = this.host.ask("account.me", {}, "me");
      if (answer != null) {
        this.me = answerId(answer);
      }
    }
    {
      const answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        this.readBlocked(answer);
      }
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "me") {
        this.me = answerId(answer);
      } else if (asStrResult === "blocked") {
        this.readBlocked(answer);
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (answers.touched()) {
      this.held = h.clear(this.held);
      this.order = h.clear(this.order);
      this.queue = h.clear(this.queue);
      redecorate();
    }
  }

  handleEvent(event: Event) {
    let entry;
    let reaction;
    if (
      (event.kind === "reaction_add" || event.kind === "reaction_remove") &&
      ((entry = Reaction.read(event.payload)), entry != null) &&
      ((reaction = entry), true)
    ) {
      this.forget(reaction.message);
      if (this.dirty) {
        this.dirty = false;
        redecorate();
      }
    }
  }

  handleTimer(tag: string) {
    if (tag !== PUMP) return;
    const job = h.pop_front(this.queue);
    if (job != null) {
      this.run(job);
    }
    if (this.dirty) {
      this.dirty = false;
      redecorate();
    }
    if (this.queue.length === 0) {
      this.pumping = false;
    } else {
      h.timers_after(GAP_MS, PUMP);
    }
  }

  readBlocked(answer: Answer) {
    if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
      const list = answer.ok;
      this.blocked = h.collect(h.filter_map(h.iter(list), (one) => h.as_str(h.get(one, "id"))));
    }
  }
}

const plugin = new WhoReacted();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
