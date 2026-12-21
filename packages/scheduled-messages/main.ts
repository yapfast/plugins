import { register, post, type Answer, type Batch, type Command } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_i64 as asInteger,
  clamp,
  clone,
  div_euclid as divEuclid,
  error as failure,
  failed,
  get as getField,
  has as hasField,
  insert,
  is_ascii_digit as isAsciiDigit,
  is_some_and as matchesValue,
  parse as parseInteger,
  reason as answerReason,
  rem_euclid as remEuclid,
  remove,
  retain,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { is_dm } from "../../kit/text";
import * as ui from "../../kit/ui";

export const LONGEST_MS = 3_600_000;
export const SPACING_MS = 2_000;
export const RETRY_MS = 30_000;
export const TRIES = 3;

/** The first due message whose conversation hasn't sent `most` this minute. */
export function nextAllowed(queue: Item[], fired: [number, string][], now: number, most: number) {
  const minute = Math.trunc(now / 60_000);
  return foundIndex(
    queue.findIndex(
      (item) =>
        item.at <= now && fired.filter(([at, room]) => at === minute && room === item.room).length < most,
    ),
  );
}

/** Days since 1970-01-01 for a civil date. */
export function daysFromCivil(y: number, m: number, d: number) {
  const y2 = y - Number(m <= 2);
  const era = divEuclid(y2, 400);
  const yoe = remEuclid(y2, 400);
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

function clock(text: string) {
  const [hour, minute, ...extra] = text
    .trim()
    .split(":")
    .map((part) => parseInteger(part));
  if (extra.length || hour == null || minute == null || hour < 0 || hour >= 24 || minute < 0 || minute >= 60)
    return;
  return (hour * 60 + minute) * 60_000;
}

export function parseWhen(text: string, now: number, offsetMinutes: number) {
  const input = text.trim().toLowerCase();
  const shift = offsetMinutes * 60_000;
  const space = input.indexOf(" ");
  if (space >= 0 && input.slice(0, space).includes("-")) {
    const [year, month, day] = input
      .slice(0, space)
      .split("-")
      .map((part) => parseInteger(part));
    const time = clock(input.slice(space + 1));
    if (
      year == null ||
      month == null ||
      day == null ||
      time == null ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    )
      return;
    return daysFromCivil(year, month, day) * 86_400_000 + time - shift;
  }
  if (input.includes(":")) {
    const time = clock(input);
    if (time == null) return;
    const local = Math.trunc(now) + shift;
    const at = Math.floor(local / 86_400_000) * 86_400_000 + time - shift;
    return at <= Math.trunc(now) ? at + 86_400_000 : at;
  }
  const units: Record<string, number> = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
  };
  let seconds = 0,
    digits = "";
  for (const char of input) {
    if (/[0-9]/.test(char)) {
      digits += char;
      continue;
    }
    if (!digits) return;
    seconds += Number(digits) * (units[char] ?? 0);
    digits = "";
  }
  if (!digits && seconds) return now + seconds * 1000;
}

/** Where a message goes, for its card: a plugin has no read of a channel's name without `servers.read`, so it says what kind of conversation. */
export function roomWords(room: string) {
  if (is_dm(room)) return "In a direct message";
  return "In a channel";
}

/** `n` and the unit, the unit plural unless it is one. */
export function plural(n: number, unit: string) {
  if (n === 1) return `1 ${unit}`;
  return `${n} ${unit}s`;
}

export function whenWords(at: number, now: number) {
  const secs = Math.trunc(Math.max(0, at - now) / 1000);
  if (secs >= 0 && secs <= 59) return `in ${plural(secs, "second")}`;
  if (secs >= 60 && secs <= 3599) return `in ${plural(Math.trunc(secs / 60), "minute")}`;
  if (secs >= 3600 && secs <= 86_399)
    return `in ${plural(Math.trunc(secs / 3600), "hour")} ${plural(Math.trunc((secs % 3600) / 60), "minute")}`;
  return `in ${plural(Math.trunc(secs / 86_400), "day")} ${plural(Math.trunc((secs % 86_400) / 3600), "hour")}`;
}

export class Item {
  n = 0;
  room = "";
  text = "";
  at = 0;

  /** Times it was refused already. */
  tries = 0;
}
const host = new Host();

/** Messages sent whose answer comes later, by their tag. */
const sending: Record<string, Item> = Object.create(null);

/** The minute (since 1970) and conversation of each message sent lately, for Equicord's most-per-channel-per-minute. */
const currentFired: [number, string][] = [];

/** What the dialog on screen is, for its buttons. */
let currentDialog:
  | "None"
  | "List"
  | {
      variant: "Form";
      room: string;
      specific: boolean;
      when: string;
      text: string;
    } = "None";

function loadQueue(): Item[] {
  return getStored(host, "queue") ?? [];
}

function keep(queue: Item[]) {
  sortByKey(queue, (item) => [item.at, item.n]);
  putStored(host, "queue", queue);
  arm(queue);
}

/** One timer, for the next message to come due. */
function arm(queue: Item[]) {
  const first = queue?.[0];
  if (first == null) {
    post("timers.cancel", {
      tag: "due",
    });
    return;
  }

  const wait = clamp(Math.max(0, first.at - appNowMs()), 1000, LONGEST_MS);
  post("timers.after", {
    interval_ms: wait,
    tag: "due",
  });
}

/** Sends the first message that is due; drops the ones too late to send. */
function sendDue() {
  const now = appNowMs();
  const grace = Math.trunc(Math.max(integerSetting(host, "grace"), 0)) * 60_000;
  const queue = loadQueue();
  let dropped = 0;
  retain(queue, (item) => {
    const late = item.at + grace < now;
    dropped += Number(late);
    return !late;
  });
  if (dropped > 0) {
    ui.toast(
      `${dropped} scheduled message${dropped === 1 ? "" : "s"} came due while Yapfast was closed and ${dropped === 1 ? "was" : "were"} dropped`,
    );
  }
  const most = Math.trunc(clamp(integerSetting(host, "per_minute"), 1, 5));
  const minute = Math.trunc(now / 60_000);
  retain(currentFired, (item) => {
    const at = item[0];
    return at === minute;
  });
  const allowed = nextAllowed(queue, currentFired, now, most);
  if (allowed == null && matchesValue(queue?.[0], (item) => item.at <= now)) {
    putStored(host, "queue", queue);
    post("timers.after", {
      interval_ms: 60_000 - (now % 60_000) + 50,
      tag: "due",
    });
    return;
  }
  if (allowed != null) {
    const item = remove(queue, allowed);
    currentFired.push([minute, item.room]);
    putStored(host, "queue", queue);
    const tag = `sent:${item.n}`;
    const answer = host.ask(
      "messages.send",
      {
        room: item.room,
        body: item.text,
      },
      tag,
    );
    if (answer != null) {
      sent(item, answer);
    } else {
      insert(sending, tag, item);
    }
    const nextQueue = loadQueue();
    const first = nextQueue?.[0];
    if (first != null && first.at <= now) {
      post("timers.after", {
        interval_ms: SPACING_MS,
        tag: "due",
      });
    } else if (nextQueue.some((nextItem) => nextItem.at <= now)) {
      post("timers.after", {
        interval_ms: SPACING_MS,
        tag: "due",
      });
    } else {
      arm(nextQueue);
    }
  } else {
    keep(queue);
  }
}

/** The composer's calendar button. */
function draw() {
  if (host.boolean("button")) {
    ui.set_slot(
      "composer",
      ui.tree([ui.row([ui.icon_button("schedule", "calendar", "Schedule a message")])]),
    );
  } else {
    ui.clear_slot("composer");
  }
}

/** How far east of UTC the computer's clock is now (`app.locale`, as Custom Timestamps reads it); UTC when the application doesn't say. */
function localOffsetMinutes() {
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    return asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
  } else {
    return 0;
  }
}

/** Adds a message to the queue; the words to answer with when it can't. */
function add(room: string, when: string, text: string) {
  const now = appNowMs();
  const parseWhenValue = parseWhen(when, now, localOffsetMinutes());
  if (parseWhenValue == null)
    return failure("I couldn't read that time. Try 10m, 1h30m, 18:30 or 2026-12-24 09:00.");
  const at = parseWhenValue;
  if (at <= now) return failure("That time has passed.");
  const queue = loadQueue();
  const n = queue.reduce((max, item) => Math.max(max, item.n), 0) + 1;
  queue.push(
    Object.assign(new Item(), {
      n,
      room,
      text,
      at,
      tries: 0,
    }),
  );
  keep(queue);
  return `Scheduled ${whenWords(at, now)}.`;
}

/** Equicord's "Scheduled Messages" modal: a card for each message with its Remove, Clear all, and what shows with none. */
function showList() {
  const now = appNowMs();
  const queue = loadQueue();
  const rows = [ui.row([ui.title("Scheduled Messages")])];
  if (!queue?.length) {
    rows.push(
      ui.row([
        ui.empty_state(
          "calendar",
          "No scheduled messages",
          "Schedule one with /schedule or the calendar button beside the message box.",
        ),
      ]),
    );
  }
  for (const item of queue) {
    const sub = `${roomWords(item.room)} · ${whenWords(item.at, now)}`;
    rows.push(
      ui.row([
        ui.list_row("", ui.clip(item.text, 80), sub, false, [
          ui.small(ui.danger(`cancel.${item.n}`, "Remove")),
        ]),
      ]),
    );
  }
  const buttons = [];
  if (!!queue?.length) {
    buttons.push(ui.danger("clear", "Clear all"));
  }
  buttons.push(ui.primary("close", "Close"));
  rows.push(ui.end_buttons(buttons));
  currentDialog = "List";
  ui.dialog(ui.tree(rows));
}

/** Equicord's "Schedule Message" modal: who it is for, the schedule type (a delay in minutes or a specific time), its field, an error row when it can't be read, Cancel and Schedule. */
function showForm(room: string) {
  const form = typeof currentDialog === "string" ? undefined : currentDialog;
  drawForm(room, form?.specific ?? false, form?.when ?? "", form?.text ?? "", "");
}

function drawForm(room: string, specific: boolean, when: string, text: string, error: string) {
  const place = is_dm(room) ? "a direct message" : "this channel";
  const rows = [
    ui.row([ui.title("Schedule Message")]),
    ui.card([ui.text(`Scheduling for: **${place}**`)]),
    ui.row([ui.caption("Schedule type")]),
    ui.row([ui.segmented("mode", ["Delay", "Specific Time"], specific ? "Specific Time" : "Delay")]),
    ui.row([ui.caption(specific ? "Time" : "Delay (minutes)")]),
    ui.row([ui.input("when", specific ? "18:30 or 2026-12-24 09:00" : "5", when)]),
    ui.row([ui.caption("Message")]),
    ui.row([ui.input("text", "What to send", text)]),
  ];
  if (error.length !== 0) {
    rows.push(ui.row([ui.toned(ui.text(error), "danger")]));
  }
  rows.push(ui.end_buttons([ui.secondary("cancel", "Cancel"), ui.primary("schedule", "Schedule")]));
  ui.dialog(ui.tree(rows));
  currentDialog = {
    variant: "Form",
    room,
    specific,
    when,
    text,
  };
}

/** A press or a typed value in the dialog. */
function dialogInput(id: string, value: string) {
  const dialog = currentDialog;
  if (typeof dialog !== "string" && dialog?.variant === "Form") {
    const room = dialog.room;
    const specific = dialog.specific;
    const when = dialog.when;
    const text = dialog.text;
    if (id === "when") {
      dialog.when = value;
    } else if (id === "text") {
      dialog.text = value;
    } else if (id === "mode") {
      const entry = [room, text] as const;
      const [nextRoom, nextText] = entry;
      drawForm(nextRoom, value === "Specific Time", "", nextText, "");
    } else if (id === "schedule") {
      const nextRoom = room;
      const nextSpecific = specific;
      const nextWhen = when;
      const nextText = text;
      const said =
        !nextSpecific && [...nextWhen.trim()].every((c) => isAsciiDigit(c)) && !!nextWhen.trim()?.length
          ? `${nextWhen.trim()}m`
          : clone(nextWhen);
      let error;
      if (!nextText.trim()?.length) {
        error = "Please type the message to schedule.";
      } else {
        const done = add(nextRoom, said, clone(nextText));
        if (!failed(done)) {
          currentDialog = "None";
          ui.clear_slot("dialog");
          ui.toast(done);
          error = undefined;
        } else if (failed(done) && nextSpecific) {
          const why = done.failure;
          error = why;
        } else if (failed(done)) {
          error = "Please enter a valid delay (minimum 1 minute).";
        }
      }
      const nextError = error;
      if (nextError != null) {
        drawForm(nextRoom, nextSpecific, nextWhen, nextText, nextError);
      }
    } else if (id === "cancel") {
      currentDialog = "None";
      ui.clear_slot("dialog");
    }
  } else if (dialog === "List") {
    let queue = loadQueue();
    if (id === "close") {
      currentDialog = "None";
      ui.clear_slot("dialog");
      return;
    }
    if (id === "clear") {
      queue = [];
    } else {
      const n = andThen(stripPrefix(id, "cancel."), (n) => parseInteger(n));
      if (n != null) {
        retain(queue, (item) => item.n !== n);
      } else {
        return;
      }
    }
    keep(queue);
    showList();
  }
}

/** What became of a send: a toast if wanted, and a refused one tried again later, a few times, so it isn't lost to a moment's rate limit. */
function sent(item: Item, answer: Answer) {
  let why;
  if (hasField(answer, "ok")) {
    if (host.boolean("toast")) {
      ui.toast(`Sent a scheduled message: ${ui.clip(item.text, 60)}`);
    }
    return;
  } else if (hasField(answer, "denied")) {
    const reason = answerReason(answer);
    why = reason;
  } else if (hasField(answer, "error")) {
    const message = answerReason(answer);
    why = message;
  } else if (answer === "unsupported") {
    why = "this Yapfast can't send for plugins";
  } else if (hasField(answer, "pending")) return;
  item.tries += 1;
  if (item.tries >= TRIES) {
    ui.toast(`Failed to send scheduled message “${ui.clip(item.text, 120)}” after ${TRIES} tries: ${why}`);
    return;
  }
  ui.toast(`Failed to send scheduled message, trying again in 30 seconds: ${why}`);
  item.at = appNowMs() + RETRY_MS;
  const queue = loadQueue();
  queue.push(item);
  keep(queue);
}

function activate(): undefined {
  host.load(manifest);
  draw();
  sendDue();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    const item = remove(sending, tag);
    if (item != null) {
      sent(item, answer);
    }
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget" && input.slot === "composer" && input.id === "schedule") {
    const subject = input.subject;
    if (subject.length === 0) {
      ui.toast("Open a conversation first.");
    } else {
      showForm(subject);
    }
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const value = input.value;
    dialogInput(id, value);
  } else if (input.kind === "dismissed" && input.slot === "dialog") {
    currentDialog = "None";
  }
}

function handleTimer(tag: string) {
  if (tag === "due") {
    sendDue();
  }
}

function handleCommand({ name, room, options }: Command) {
  if (name === "schedule") {
    if (!room)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const { when, text } = options;
    if (typeof when !== "string" || typeof text !== "string") return "none";
    const result = add(room, when, text);
    return failed(result)
      ? {
          failed: {
            message: result.failure,
          },
        }
      : {
          notice: {
            text: result,
          },
        };
  }
  if (name === "scheduled") showList();
  if (name !== "unschedule") return "none";
  const queue = loadQueue();
  const number = Number(options.number ?? 0);
  if (number < 1 || Math.trunc(number) > queue.length)
    return {
      failed: {
        message: "There is no message with that number in /scheduled.",
      },
    };
  queue.splice(Math.trunc(number) - 1, 1);
  keep(queue);
  return {
    notice: {
      text: "Cancelled.",
    },
  };
}

register({
  activate,
  input: handleInput,
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});

function foundIndex(index: number) {
  return index < 0 ? undefined : index;
}
