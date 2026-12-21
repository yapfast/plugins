import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  as_u64 as asUnsigned,
  chars,
  clone,
  collect,
  get as getField,
  has as hasField,
  hydrate,
  integer,
  is_empty as isEmpty,
  joinText,
  remove,
  retain,
  rsplit,
  split_once as splitOnce,
  splitn,
  starts_with as startsWith,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, ReactionChip, redecorate } from "../../kit/index";
import { Reaction, reaction_users, reactors_answer } from "../../kit/message";
import * as uiLib from "../../kit/ui";
export const PUMP = "pump";
export const GAP_MS = 250;
export const KEEP = 400;
export const FACE = 16;
export function bare(id: string) {
  return rsplit(id, ":").next() ?? id;
}

/** The words for a reaction's emoji: the character, or Discord's markup for a custom one (`<:name:id>`), which a plugin's text draws as its picture (host-r20). */
export function labelOf(key: string, emoji: string) {
  const splitOnceResult = splitOnce(emoji, ":");
  if (
    splitOnceResult != null &&
    (() => {
      const [, id] = splitOnceResult;
      return !isEmpty(id) && /^[0-9]*$/.test(id);
    })()
  ) {
    const [name, id] = splitOnceResult;
    return `<:${name}:${id}>`;
  }
  if (key.length !== 0) {
    return key;
  }
  return `:${emoji}:`;
}

/** "+3" for the people past the avatars, none when they all fit. */
export function rest(count: number, shown: number) {
  const more = Math.max(0, count - Math.trunc(shown));
  return more > 0 ? `+${more}` : undefined;
}

/** "Ada, Bob and 3 others": the people drawn, then how many more reacted. */
export function names(people: any[], shown: number, count: number) {
  const drawn = people.slice(0, shown).map((one) => {
    if (isEmpty(one.name)) return asString(one.username) ?? "";
    return asString(one.name) ?? "";
  });
  const more = Math.max(0, count - integer(drawn.length));
  const entry = [drawn.length, more] as const;
  if (entry[0] === 0) return "";
  if (entry[1] === 0 && drawn.length === 1) return drawn[0];
  if (entry[1] === 0) return `${drawn.slice(0, drawn.length - 1).join(", ")} and ${drawn[drawn.length - 1]}`;
  if (entry[1] === 1) return `${drawn.join(", ")} and 1 other`;
  const nextMore = entry[1];
  return `${drawn.join(", ")} and ${nextMore} others`;
}
export function answerId(answer: Answer) {
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    return asString(getField(value, "id")) ?? "";
  }
  return "";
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
const host = new Host();
let held: Record<string, Entry> = Object.create(null);
let order: string[] = [];
let queue: any[] = [];
let pumping = false;
let dirty = false;
let blocked: string[] = [];
let me = "";
function avatars() {
  return Math.trunc(Math.min(10, Math.max(1, integerSetting(host, "avatars"))));
}
function startPump() {
  if (!pumping && queue.length !== 0) {
    pumping = true;
    timersAfter(0, PUMP);
  }
}
function remember(entry: Entry) {
  const key = bare(entry.message);
  if (!Object.hasOwn(held, key)) {
    order.push(clone(key));
    while (order.length > KEEP) {
      const old = order.shift();
      if (old != null) {
        delete held[old];
      }
    }
  }
  held[key] = entry;
}
function run(job: any) {
  if (job?.variant === "Reactors") {
    const room = job.room;
    const message = job.message;
    const tag = `rx|${room}|${message}`;
    const answer = host.ask(
      "discord.reactors",
      {
        room,
        message,
      },
      tag,
    );
    if (answer != null) {
      handleReply(tag, answer);
    }
  } else if (job?.variant === "Users") {
    const room = job.room;
    const message = job.message;
    const emoji = job.emoji;
    const tag = `us|${room}|${message}|${emoji}`;
    const limit = Math.trunc(avatars() + 8);
    const answer = reaction_users(room, message, emoji).withLimit(limit).ask(host, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}
function handleReply(tag: string, answer: Answer) {
  const parts = collect(splitn(tag, 4, "|"));
  if (parts.length === 3 && parts[0] === "rx") {
    const room = parts[1];
    const message = parts[2];
    if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
    const list = answer.ok;
    const most = Math.trunc(Math.min(25, Math.max(1, integerSetting(host, "most_reactions"))));
    const entry = Object.assign(new Entry(), {
      room,
      message,
    });
    if (list.length > most) {
      entry.skipped = true;
    } else {
      for (const one of list) {
        if (!one || typeof one !== "object" || Array.isArray(one)) continue;
        const emoji = asString(one?.emoji) ?? "";
        if (isEmpty(emoji)) continue;
        const label = labelOf(asString(one?.key) ?? "", emoji);
        entry.chips.push(
          Object.assign(new Chip(), {
            emoji: clone(emoji),
            label,
            count: asUnsigned(one?.count) ?? 0,
            users: [],
          }),
        );
        queue.push({
          variant: "Users",
          room,
          message,
          emoji,
        });
      }
    }
    remember(entry);
    dirty = true;
  } else if (parts.length === 4 && parts[0] === "us") {
    const message = parts[2];
    const emoji = parts[3];
    const users = reactors_answer(answer);
    const chip = held[bare(message)]?.chips.find((item) => item.emoji === emoji);
    if (users != null && chip) {
      chip.users = users;
      dirty = true;
    }
  }
  startPump();
}
function forget(message: string) {
  if (remove(held, bare(message)) != null) {
    retain(order, (one) => one !== bare(message));
    dirty = true;
    startPump();
  }
}
function decorate(request: DecorateRequest) {
  const key = bare(request.message);
  const cached = held[key];
  if (cached == null) {
    remember(
      Object.assign(new Entry(), {
        room: request.room,
        message: request.message,
      }),
    );
    queue.push({
      variant: "Reactors",
      room: request.room,
      message: request.message,
    });
    startPump();
    return;
  }
  if (cached.skipped || isEmpty(cached.chips)) return;
  const shown = avatars();
  const hideBlocked = host.boolean("hide_blocked");
  const showOwn = host.boolean("show_own");
  const countRest = host.boolean("show_count");
  const onChip = host.string("place") !== "card";
  const rows = [];
  const chips = [];
  for (const chip of cached.chips) {
    const people = chip.users.filter(({ id }) => {
      if (!showOwn && bare(id) === bare(me)) return false;
      return !hideBlocked || !blocked.some((b) => bare(b) === bare(id));
    });
    if (!people.length) continue;
    const more = countRest ? rest(chip.count, Math.min(people.length, shown)) : undefined;
    if (onChip) {
      let on = ReactionChip.create(chip.emoji);
      for (const one of people.slice(0, shown)) {
        on = on.withAvatar(one.avatar);
      }
      if (more != null) on = on.withText(more);
      chips.push(on.withTooltip(names(people, shown, chip.count)));
      continue;
    }
    const cells = [uiLib.text(chip.label)];
    for (const one of people.slice(0, shown)) {
      const name = isEmpty(one.name) ? clone(one.username) : clone(one.name);
      if (startsWith(one.avatar, "https://")) {
        let face: import("@yapfast/sdk").Cell = {
          kind: "image",
          src: one.avatar,
          text: name,
          round: true,
          width: FACE,
          height: FACE,
        };
        face = uiLib.tip(face, name);
        cells.push(face);
      } else {
        cells.push(uiLib.tip(uiLib.muted(joinText(chars(name).take(1))), name));
      }
    }
    if (more != null) cells.push(uiLib.muted(more));
    rows.push(uiLib.row(cells));
  }
  if (onChip)
    return Object.assign(new Decoration(), {
      reactions: chips,
    }).intoAnswer();
  if (rows.length === 0) return;
  return Decoration.card(uiLib.tree(rows)).intoAnswer();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "me") {
      me = answerId(answer);
    } else if (tag === "blocked") {
      readBlocked(answer);
    } else {
      handleReply(tag, answer);
    }
  }
  if (answers.touched()) {
    held = Object.create(null);
    order = [];
    queue = [];
    redecorate();
  }
}
function handleEvent(event: Event) {
  if (event.kind !== "reaction_add" && event.kind !== "reaction_remove") return;
  const reaction = Reaction.read(event.payload);
  if (reaction) {
    forget(reaction.message);
    if (dirty) {
      dirty = false;
      redecorate();
    }
  }
}
function handleTimer(tag: string) {
  if (tag !== PUMP) return;
  const job = queue.shift();
  if (job != null) {
    run(job);
  }
  if (dirty) {
    dirty = false;
    redecorate();
  }
  if (queue.length === 0) {
    pumping = false;
  } else {
    timersAfter(GAP_MS, PUMP);
  }
}
function readBlocked(answer: Answer) {
  if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
    const list = answer.ok;
    blocked = list.map((one) => asString(getField(one, "id"))).filter((item) => item != null);
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    {
      const answer = host.ask("account.me", {}, "me");
      if (answer != null) {
        me = answerId(answer);
      }
    }
    {
      const answer = host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        readBlocked(answer);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
