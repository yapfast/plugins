import { register, type Answer, type Batch, type Command, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { AuthorBadge, Decoration, redecorate } from "../../kit/index";
import { is_dm, person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const ROOMS = 400;

/** The day number of a Unix time in milliseconds, on a clock `offset_minutes` east of UTC (the computer's, from `app.locale`). */
export function dayOf(ms: number, offsetMinutes: number) {
  return h.div_euclid(Math.trunc(Math.trunc(ms / 1000)) + offsetMinutes * 60, 86_400);
}

export function prune(days: any, today: number) {
  const done = (d: number) =>
    h.is_some_and(h.get(days, d), (item) => {
      const [me, them] = item;
      return me && them;
    });
  let day = today - 1;
  while (done(day)) {
    day -= 1;
  }
  const keep = h.split_off(days, day);
  days = keep;
}

/** The streak: consecutive days both wrote, ending today, or yesterday while today is still to come. Also whether today is done. */
export function streak(days: any, today: number) {
  const done = (d: number) =>
    h.is_some_and(h.get(days, d), (item) => {
      const [me, them] = item;
      return me && them;
    });
  const todayDone = done(today);
  let day = todayDone ? today : today - 1;
  let count = 0;
  while (done(day)) {
    count += 1;
    day -= 1;
  }
  return [count, todayDone] as const;
}

export function tier(days: number) {
  if (days >= 100 && days <= 100) return ["Elite", "accent"];
  if (days >= 60 && days <= 60) return ["Diamond", "accent"];
  if (days >= 45 && days <= 45) return ["Platinum", "accent"];
  if (days >= 30 && days <= 30) return ["Gold", "danger"];
  if (days >= 14 && days <= 14) return ["Silver", "warning"];
  if (days >= 7 && days <= 7) return ["Bronze", "warning"];
  return ["", "warning"];
}

/** The plugin's page: the original's settings in its order, in sections. */
export function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Where it shows", [form(["own", "outside_dms", "every"])]);
  rows = h.extended(
    rows,
    uiLib.group("Colours", [
      form(["tiers"]),
      uiLib.row([
        uiLib.muted(
          "Yapfast draws a badge in one of its tones, so each tier takes the nearest tone to the original's colour: Elite #9b39fe, Diamond #f7409c, Platinum #856bfe, Gold #f75340, Silver #f57b0b, Bronze #b08d57, Default #f59e0b. They can't be changed yet.",
        ),
      ]),
    ]),
  );
  rows = h.extended(rows, uiLib.group("Counting", [form(["min"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Streaks {
  host = new Host();

  /** The computer's clock, minutes east of UTC. */
  offset_minutes = 0;
  rooms: Record<string, any> | undefined = undefined;
  room = "";
  dirty = false;

  /** room -> (my latest message, their latest message), as the surfaces name them. */
  latest: Record<string, [string, string]> = Object.create(null);

  /** person -> the DM with them, for their messages elsewhere. */
  partners: Record<string, string> | undefined = undefined;

  withRooms() {
    if (this.rooms == null) {
      this.rooms = getStored(this.host, "rooms") ?? Object.create(null);
    }
    return this.rooms;
  }

  note(room: string, at: number, own: boolean) {
    this.readOffset();
    const day = dayOf(at, this.offset_minutes);
    const days = h.entry(this.withRooms(), room).orInsertWith(() => Object.create(null));
    const flags = h.entry(days, day).orInsert([false, false]);
    const before = [...flags];
    if (own) {
      flags[0] = true;
    } else {
      flags[1] = true;
    }
    const changed = !h.equal(flags, before);
    this.dirty ||= changed;
    while (h.len(this.withRooms()) > ROOMS) {
      const quietest = h.map(
        h.min_by_key(
          h.filter(h.iter(this.withRooms()), (item) => {
            const key = item[0];
            return !h.equal(key, room);
          }),
          (item) => {
            const nextDays = item[1];
            return h.next_back(h.keys(nextDays)) ?? h.MIN;
          },
        ),
        (item) => {
          const key = item[0];
          return h.clone(key);
        },
      );
      if (quietest != null) {
        h.remove(this.withRooms(), quietest);
      } else break;
    }
  }

  withPartners() {
    if (this.partners == null) {
      this.partners = getStored(this.host, "partners") ?? Object.create(null);
    }
    return this.partners;
  }

  /** Remembers whose DM `room` is, from a message they wrote in it. */
  partner(room: string, person: string) {
    const id = person_id(person);
    if (!h.equal(h.map(h.get(this.withPartners(), id), h.as_str), room)) {
      h.insert(this.withPartners(), id, room);
      const partners = h.clone(this.withPartners());
      putStored(this.host, "partners", partners);
    }
  }

  save() {
    if (this.dirty) {
      this.dirty = false;
      const today = this.today();
      for (const days of h.items(h.values_mut(this.withRooms()))) {
        prune(days, today);
      }
      const rooms = h.clone(this.withRooms());
      putStored(this.host, "rooms", rooms);
      redecorate();
    }
  }

  history(room: string, answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const messages = answer.ok;
    for (const message of h.items(messages)) {
      if (!h.failed(message)) {
        this.note(room, message.at, message.author.own);
        if (!message.author.own) {
          this.partner(room, message.author.id);
        }
        const latest = h.entry(this.latest, room).orDefault();
        if (message.author.own) {
          latest[0] = h.clone(message.id);
        } else {
          latest[1] = h.clone(message.id);
        }
      }
    }
    this.dirty = true;
    this.save();
  }

  today() {
    return dayOf(appNowMs(), this.offset_minutes);
  }

  /** How far east of UTC the computer's clock is (`app.locale`, as Custom Timestamps reads it); kept when the application doesn't say. */
  readOffset() {
    const askResult = this.host.ask("app.locale", {}, "locale");
    let entry;
    let minutes;
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      if (
        ((entry = h.as_i64(h.get(locale, "utc_offset_minutes"))), entry != null) &&
        ((minutes = entry), true)
      ) {
        this.offset_minutes = minutes;
      }
    }
  }

  decorate(request: any) {
    try {
      if (request.own && !this.host.boolean("own")) return;
      let nextRoom;
      if (is_dm(request.room)) {
        nextRoom = h.clone(request.room);
      } else if (this.host.boolean("outside_dms") && !request.own) {
        nextRoom = h.clone(
          h.requireValue(
            h.filter(h.get(this.withPartners(), person_id(request.author)), (room) => !h.is_empty(room)),
          ),
        );
      } else {
        return;
      }
      const elsewhere = !h.equal(nextRoom, request.room);
      if (
        !elsewhere &&
        !this.host.boolean("every") &&
        h.is_none_or(h.get(this.latest, request.room), (item) => {
          const [mine, theirs] = item;
          return !h.equal(request.own ? mine : theirs, request.message);
        })
      )
        return;
      const today = this.today();
      const days = h.requireValue(h.get(this.withRooms(), nextRoom));
      const streakResult = streak(days, today);
      const [count, todayDone] = streakResult;
      if (count < Math.trunc(Math.max(integerSetting(this.host, "min"), 1))) return;
      const tierResult = tier(count);
      const tone = tierResult[1];
      let nextTone;
      if (!todayDone) {
        nextTone = "muted";
      } else if (this.host.boolean("tiers")) {
        nextTone = tone;
      } else {
        nextTone = "warning";
      }
      return Decoration.author([
        AuthorBadge.create(`🔥 ${count}`, nextTone).tip(`${count} day streak`),
      ]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.readOffset();
    this.withRooms();
    const stale = h.any(h.keys(this.withPartners()), (key) => key.startsWith("n:"));
    if (stale) {
      h.retain(this.withPartners(), (key, item) => !key.startsWith("n:"));
      const partners = h.clone(this.withPartners());
      putStored(this.host, "partners", partners);
    }
    drawPage();
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const room = h.strip_prefix(tag, "history:");
      if (room != null) {
        this.history(room, answer);
      }
    }
    if (touched) {
      redecorate();
    }
  }

  deactivate() {
    this.save();
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      if (is_dm(this.room)) {
        const room = this.room;
        const answer = this.host.ask(
          "messages.history",
          {
            room,
            limit: 100,
          },
          `history:${room}`,
        );
        if (answer != null) {
          this.history(room, answer);
        }
      }
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        if (is_dm(message.room)) {
          this.note(message.room, message.at, message.author.own);
          if (!message.author.own) {
            this.partner(message.room, message.author.id);
          }
          const latest = h.entry(this.latest, h.clone(message.room)).orDefault();
          if (message.author.own) {
            latest[0] = h.clone(message.id);
          } else {
            latest[1] = h.clone(message.id);
          }
          this.dirty = true;
          this.save();
        }
      }
    }
  }

  handleCommand(command: Command) {
    const room = h.otherwise(h.clone(command.room), () => this.room);
    const today = this.today();
    const getResult = h.get(this.withRooms(), room);
    if (getResult == null)
      return {
        notice: {
          text: "No streak here yet",
        },
      };
    const days = getResult;
    const streakResult = streak(days, today);
    const [count, todayDone] = streakResult;
    return {
      notice: {
        text: (() => {
          const entry = [count, todayDone] as const;
          if (entry[0] === 0) return "No streak here yet";
          if (entry[1] === true) {
            const n = entry[0];
            return `🔥 ${n} days in a row, and today is done`;
          } else {
            const n = entry[0];
            return `🔥 ${n} days in a row; write to each other today to keep it going`;
          }
        })(),
      },
    };
  }
}

const plugin = new Streaks();
register({
  decorate(request) {
    return plugin.decorate(request);
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  deactivate() {
    plugin.deactivate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
