import { register, type Message, type Answer, type Batch, type Command, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  div_euclid as floorDiv,
  is_some_and as matchesValue,
  get as getField,
  split_off as splitOff,
  entry,
  equal,
  map as mapValue,
  filter as filterValue,
  MIN,
  as_str as asString,
  insert,
  clone,
  values_mut as valuesMut,
  isMessage,
  as_i64 as asInteger,
  requireValue,
  is_empty as isEmpty,
  is_none_or as missingOrMatches,
  propagate,
  strip_prefix as stripPrefix,
  message as readMessage,
  retain,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { AuthorBadge, Decoration, redecorate } from "../../kit/index";
import { is_dm as isDm, person_id as personId } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const ROOMS = 400;

/** The day number of a Unix time in milliseconds, on a clock `offset_minutes` east of UTC (the computer's, from `app.locale`). */
export function dayOf(ms: number, offsetMinutes: number) {
  return floorDiv(Math.trunc(ms / 1000) + offsetMinutes * 60, 86_400);
}

export function prune(days: any, today: number) {
  const done = (d: number) => matchesValue(getField(days, d), ([me, them]) => me && them);
  let day = today - 1;
  while (done(day)) {
    day -= 1;
  }
  const keep = splitOff(days, day);
  days = keep;
}

/** The streak: consecutive days both wrote, ending today, or yesterday while today is still to come. Also whether today is done. */
export function streak(days: any, today: number) {
  const done = (d: number) => matchesValue(getField(days, d), ([me, them]) => me && them);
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
  if (days === 100) return ["Elite", "accent"];
  if (days === 60) return ["Diamond", "accent"];
  if (days === 45) return ["Platinum", "accent"];
  if (days === 30) return ["Gold", "danger"];
  if (days === 14) return ["Silver", "warning"];
  if (days === 7) return ["Bronze", "warning"];
  return ["", "warning"];
}

/** The plugin's page: the original's settings in its order, in sections. */
export function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Where it shows", [form(["own", "outside_dms", "every"])]);
  rows.push(
    ...uiLib.group("Colours", [
      form(["tiers"]),
      uiLib.row([
        uiLib.muted(
          "Yapfast draws a badge in one of its tones, so each tier takes the nearest tone to the original's colour: Elite #9b39fe, Diamond #f7409c, Platinum #856bfe, Gold #f75340, Silver #f57b0b, Bronze #b08d57, Default #f59e0b. They can't be changed yet.",
        ),
      ]),
    ]),
  );
  rows.push(...uiLib.group("Counting", [form(["min"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
const host = new Host();

/** The computer's clock, minutes east of UTC. */
let currentOffsetMinutes = 0;
let currentRooms: Record<string, any> | undefined;
let currentRoom = "";
let dirty = false;

/** room -> (my latest message, their latest message), as the surfaces name them. */
const currentLatest: Record<string, [string, string]> = Object.create(null);

/** person -> the DM with them, for their messages elsewhere. */
let currentPartners: Record<string, string> | undefined;

function withRooms() {
  return (currentRooms ??= getStored(host, "rooms") ?? Object.create(null));
}

function note(room: string, at: number, own: boolean) {
  readOffset();
  const day = dayOf(at, currentOffsetMinutes);
  const days = entry(withRooms(), room).orInsertWith(() => Object.create(null));
  const flags = entry(days, day).orInsert([false, false]);
  const side = own ? 0 : 1;
  if (!flags[side]) {
    flags[side] = true;
    dirty = true;
  }
  const rooms = withRooms();
  const keys = Object.keys(rooms);
  while (keys.length > ROOMS) {
    let oldest: string | undefined;
    for (const key of keys) {
      if (key === room) continue;
      if (
        oldest == null ||
        (Object.keys(rooms[key]).at(-1) ?? MIN) < (Object.keys(rooms[oldest]).at(-1) ?? MIN)
      )
        oldest = key;
    }
    if (!oldest) break;
    delete rooms[oldest];
    keys.splice(keys.indexOf(oldest), 1);
  }
}

function withPartners() {
  return (currentPartners ??= getStored(host, "partners") ?? Object.create(null));
}

/** Remembers whose DM `room` is, from a message they wrote in it. */
function partner(room: string, person: string) {
  const id = personId(person);
  if (mapValue(getField(withPartners(), id), asString) !== room) {
    insert(withPartners(), id, room);
    const partners = clone(withPartners());
    putStored(host, "partners", partners);
  }
}

function save() {
  if (dirty) {
    dirty = false;
    const today = getToday();
    for (const days of valuesMut(withRooms())) {
      prune(days, today);
    }
    putStored(host, "rooms", withRooms());
    redecorate();
  }
}

function history(room: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return;
  const messages = answer.ok;
  for (const message of messages) {
    if (isMessage(message)) {
      note(room, message.at, !!message.author.own);
      if (!message.author.own) {
        partner(room, message.author.id);
      }
      const latest = entry(currentLatest, room).orDefault();
      if (message.author.own) {
        latest[0] = message.id;
      } else {
        latest[1] = message.id;
      }
    }
  }
  dirty = true;
  save();
}

function getToday() {
  return dayOf(appNowMs(), currentOffsetMinutes);
}

/** How far east of UTC the computer's clock is (`app.locale`, as Custom Timestamps reads it); kept when the application doesn't say. */
function readOffset() {
  const reply = host.ask("app.locale", {}, "locale");
  if (reply && reply !== "unsupported" && "ok" in reply) {
    const offset = asInteger(getField(reply.ok, "utc_offset_minutes"));
    if (offset != null) {
      currentOffsetMinutes = offset;
    }
  }
}

function decorate(request: Message) {
  try {
    if (request.own && !host.boolean("own")) return;
    let nextRoom;
    if (isDm(request.room)) {
      nextRoom = request.room;
    } else if (host.boolean("outside_dms") && !request.own) {
      nextRoom = clone(
        requireValue(
          filterValue(getField(withPartners(), personId(request.author)), (room) => !isEmpty(room)),
        ),
      );
    } else {
      return;
    }
    const elsewhere = !equal(nextRoom, request.room);
    if (
      !elsewhere &&
      !host.boolean("every") &&
      missingOrMatches(
        getField(currentLatest, request.room),
        ([mine, theirs]) => !equal(request.own ? mine : theirs, request.message),
      )
    )
      return;
    const today = getToday();
    const days = requireValue(getField(withRooms(), nextRoom));
    const [count, todayDone] = streak(days, today);
    if (count < Math.trunc(Math.max(integerSetting(host, "min"), 1))) return;
    const [, tone] = tier(count);
    let nextTone;
    if (!todayDone) {
      nextTone = "muted";
    } else if (host.boolean("tiers")) {
      nextTone = tone;
    } else {
      nextTone = "warning";
    }
    return Decoration.author([
      AuthorBadge.create(`🔥 ${count}`, nextTone).tip(`${count} day streak`),
    ]).intoAnswer();
  } catch (error) {
    return propagate(error);
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const room = stripPrefix(tag, "history:");
    if (room != null) {
      history(room, answer);
    }
  }
  if (touched) {
    redecorate();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
    if (isDm(currentRoom)) {
      const room = currentRoom;
      const answer = host.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        `history:${room}`,
      );
      if (answer != null) {
        history(room, answer);
      }
    }
  } else if (event?.kind === "message_create") {
    const message = readMessage(event);
    if (message != null) {
      if (isDm(message.room)) {
        note(message.room, message.at, message.author.own);
        if (!message.author.own) {
          partner(message.room, message.author.id);
        }
        const latest = entry(currentLatest, message.room).orDefault();
        if (message.author.own) {
          latest[0] = message.id;
        } else {
          latest[1] = message.id;
        }
        dirty = true;
        save();
      }
    }
  }
}

function handleCommand(command: Command) {
  const room = command.room ?? currentRoom;
  const today = getToday();
  const days = getField(withRooms(), room);
  if (days == null)
    return {
      notice: {
        text: "No streak here yet",
      },
    };
  const [count, todayDone] = streak(days, today);
  return {
    notice: {
      text:
        count === 0
          ? "No streak here yet"
          : todayDone
            ? `🔥 ${count} days in a row, and today is done`
            : `🔥 ${count} days in a row; write to each other today to keep it going`,
    },
  };
}

register({
  decorate,
  activate() {
    host.load(manifest);
    host.read_all();
    readOffset();
    withRooms();
    const stale = Object.keys(withPartners()).some((key) => key.startsWith("n:"));
    if (stale) {
      retain(withPartners(), (key, item) => !key.startsWith("n:"));
      const partners = clone(withPartners());
      putStored(host, "partners", partners);
    }
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  },
  deactivate() {
    save();
  },
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
