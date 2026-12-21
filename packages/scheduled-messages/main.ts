import { register, type Answer, type Batch, type Command } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, post, putStored } from "../../kit/host";
import { is_dm } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const LONGEST_MS = 3_600_000;
export const SPACING_MS = 2_000;
export const RETRY_MS = 30_000;
export const TRIES = 3;

/** The first due message whose conversation hasn't sent `most` this minute. */
export function nextAllowed(queue: Item[], fired: [number, string][], now: number, most: number) {
  const minute = Math.trunc(now / 60_000);
  return h.position(
    h.iter(queue),
    (item) =>
      item.at <= now &&
      h
        .filter(h.iter(fired), (nextItem) => {
          const [at, room] = nextItem;
          return at === minute && room === item.room;
        })
        .count() < most,
  );
}

/** Days since 1970-01-01 for a civil date. */
export function daysFromCivil(y: number, m: number, d: number) {
  const y2 = y - Number(m <= 2);
  const era = h.div_euclid(y2, 400);
  const yoe = h.rem_euclid(y2, 400);
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function parseWhen(text: string, now: number, offsetMinutes: number) {
  try {
    const shift = offsetMinutes * 60_000;
    const nextText = text.trim().toLowerCase();
    if (nextText.length === 0) return;
    const filterResult = h.filter(h.split_once(nextText, " "), (item) => {
      const date = item[0];
      return h.contains(date, "-");
    });
    if (filterResult != null) {
      const [date, time] = filterResult;
      const d = h.map(h.split(date, "-"), (p) => h.ok(h.parse(p)));
      const entry = [
        h.requireValue(h.requireValue(d.next())),
        h.requireValue(h.requireValue(d.next())),
        h.requireValue(h.requireValue(d.next())),
      ] as const;
      const y = entry[0];
      const m = entry[1];
      const day = entry[2];
      const requireValueResult = h.requireValue(clock(time));
      const [h8, min] = requireValueResult;
      if (!h.contains(h.range(1, 12 + 1), m) || !h.contains(h.range(1, 31 + 1), day)) return;
      const secs = daysFromCivil(y, m, day) * 86_400 + h8 * 3600 + min * 60;
      return h.ok(Number(secs * 1000 - shift));
    }
    if (h.contains(nextText, ":")) {
      const requireValueResult = h.requireValue(clock(nextText));
      const [h10, min] = requireValueResult;
      const localNow = Math.trunc(now) + shift;
      const today = h.div_euclid(localNow, 86_400_000) * 86_400_000;
      let at = today + (h10 * 3600 + min * 60) * 1000 - shift;
      if (at <= Math.trunc(now)) {
        at += 86_400_000;
      }
      return h.ok(Number(at));
    }
    let total = 0;
    let number = "";
    for (const c of h.items(h.chars(nextText))) {
      if (h.is_ascii_digit(c)) {
        number += c;
      } else {
        const n = h.requireValue(h.ok(h.parse(number)));
        number = h.clear(number);
        total +=
          n *
          (() => {
            if (c === "s") return 1;
            if (c === "m") return 60;
            if (c === "h") return 3600;
            if (c === "d") return 86_400;
            return 0;
          })();
      }
    }
    if (number.length !== 0 || total === 0) return;
    return now + total * 1000;
  } catch (error) {
    return h.propagate(error);
  }
}

export function clock(text: string) {
  try {
    const requireValueResult = h.requireValue(h.split_once(text.trim(), ":"));
    const [h14, m] = requireValueResult;
    const entry = [h.requireValue(h.ok(h.parse(h14))), h.requireValue(h.ok(h.parse(m)))] as const;
    const [h16, m17] = entry;
    return h.contains(h.range(0, 24), h16) && h.contains(h.range(0, 60), m17) ? [h16, m17] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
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
  const secs = Math.trunc(h.saturating_sub(at, now) / 1000);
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

export class Scheduled {
  host = new Host();

  /** Messages sent whose answer comes later, by their tag. */
  sending: Record<string, Item> = Object.create(null);

  /** The minute (since 1970) and conversation of each message sent lately, for Equicord's most-per-channel-per-minute. */
  fired: [number, string][] = [];

  /** What the dialog on screen is, for its buttons. */
  dialog:
    | "None"
    | "List"
    | {
        variant: "Form";
        room: string;
        specific: boolean;
        when: string;
        text: string;
      } = "None";

  queue() {
    return getStored(this.host, "queue") ?? [];
  }

  keep(queue: Item[]) {
    h.sort_by_key(queue, (item) => [item.at, item.n]);
    putStored(this.host, "queue", queue);
    this.arm(queue);
  }

  /** One timer, for the next message to come due. */
  arm(queue: Item[]) {
    const firstResult = h.first(queue);
    if (firstResult == null) {
      post("timers.cancel", {
        tag: "due",
      });
      return;
    }
    const first = firstResult;
    const wait = h.clamp(h.saturating_sub(first.at, appNowMs()), 1000, LONGEST_MS);
    post("timers.after", {
      interval_ms: wait,
      tag: "due",
    });
  }

  /** Sends the first message that is due; drops the ones too late to send. */
  sendDue() {
    const now = appNowMs();
    const grace = Math.trunc(Math.max(integerSetting(this.host, "grace"), 0)) * 60_000;
    const queue = this.queue();
    let dropped = 0;
    h.retain(queue, (item) => {
      const late = item.at + grace < now;
      dropped += Number(late);
      return !late;
    });
    if (dropped > 0) {
      uiLib.toast(
        `${dropped} scheduled message${dropped === 1 ? "" : "s"} came due while Yapfast was closed and ${dropped === 1 ? "was" : "were"} dropped`,
      );
    }
    const most = Math.trunc(h.clamp(integerSetting(this.host, "per_minute"), 1, 5));
    const minute = Math.trunc(now / 60_000);
    h.retain(this.fired, (item) => {
      const at = item[0];
      return at === minute;
    });
    const allowed = nextAllowed(queue, this.fired, now, most);
    if (allowed == null && h.is_some_and(h.first(queue), (item) => item.at <= now)) {
      putStored(this.host, "queue", queue);
      post("timers.after", {
        interval_ms: 60_000 - (now % 60_000) + 50,
        tag: "due",
      });
      return;
    }
    if (allowed != null) {
      const item = h.remove(queue, allowed);
      this.fired.push([minute, h.clone(item.room)]);
      putStored(this.host, "queue", queue);
      const tag = `sent:${item.n}`;
      const answer = this.host.ask(
        "messages.send",
        {
          room: item.room,
          body: item.text,
        },
        tag,
      );
      if (answer != null) {
        this.sent(item, answer);
      } else {
        h.insert(this.sending, tag, item);
      }
      const nextQueue = this.queue();
      const firstResult = h.first(nextQueue);
      if (firstResult != null && firstResult.at <= now) {
        post("timers.after", {
          interval_ms: SPACING_MS,
          tag: "due",
        });
      } else if (h.any(h.iter(nextQueue), (nextItem) => nextItem.at <= now)) {
        post("timers.after", {
          interval_ms: SPACING_MS,
          tag: "due",
        });
      } else {
        this.arm(nextQueue);
      }
    } else {
      this.keep(queue);
    }
  }

  /** The composer's calendar button. */
  draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "composer",
        uiLib.tree([uiLib.row([uiLib.icon_button("schedule", "calendar", "Schedule a message")])]),
      );
    } else {
      uiLib.clear_slot("composer");
    }
  }

  /** How far east of UTC the computer's clock is now (`app.locale`, as Custom Timestamps reads it); UTC when the application doesn't say. */
  offsetMinutes() {
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      return h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    } else {
      return 0;
    }
  }

  /** Adds a message to the queue; the words to answer with when it can't. */
  add(room: string, when: string, text: string) {
    const now = appNowMs();
    const parseWhenResult = parseWhen(when, now, this.offsetMinutes());
    if (parseWhenResult == null)
      return h.error("I couldn't read that time. Try 10m, 1h30m, 18:30 or 2026-12-24 09:00.");
    const at = parseWhenResult;
    if (at <= now) return h.error("That time has passed.");
    let queue = this.queue();
    const n = (h.max(h.map(h.iter(queue), (item) => item.n)) ?? 0) + 1;
    queue = h.append(
      queue,
      Object.assign(new Item(), {
        n,
        room,
        text,
        at,
        tries: 0,
      }),
    );
    this.keep(queue);
    return `Scheduled ${whenWords(at, now)}.`;
  }

  /** Equicord's "Scheduled Messages" modal: a card for each message with its Remove, Clear all, and what shows with none. */
  showList() {
    const now = appNowMs();
    const queue = this.queue();
    let rows = [uiLib.row([uiLib.title("Scheduled Messages")])];
    if (h.is_empty(queue)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "calendar",
            "No scheduled messages",
            "Schedule one with /schedule or the calendar button beside the message box.",
          ),
        ]),
      );
    }
    for (const item of h.items(queue)) {
      const sub = `${roomWords(item.room)} · ${whenWords(item.at, now)}`;
      rows.push(
        uiLib.row([
          uiLib.list_row("", uiLib.clip(item.text, 80), sub, false, [
            uiLib.small(uiLib.danger(`cancel.${item.n}`, "Remove")),
          ]),
        ]),
      );
    }
    let buttons = [];
    if (!h.is_empty(queue)) {
      buttons.push(uiLib.danger("clear", "Clear all"));
    }
    buttons.push(uiLib.primary("close", "Close"));
    rows.push(uiLib.end_buttons(buttons));
    this.dialog = "List";
    uiLib.dialog(uiLib.tree(rows));
  }

  /** Equicord's "Schedule Message" modal: who it is for, the schedule type (a delay in minutes or a specific time), its field, an error row when it can't be read, Cancel and Schedule. */
  showForm(room: string) {
    const result = (() => {
      const takeResult = h.take(this.dialog, (next) => (this.dialog = next));
      if (typeof takeResult !== "string" && takeResult?.variant === "Form") {
        const specific = takeResult.specific;
        const when = takeResult.when;
        const text = takeResult.text;
        return [specific, when, text];
      } else {
        return [false, "", ""];
      }
    })();
    const specific = result[0];
    const when = result[1];
    const text = result[2];
    this.drawForm(room, specific, when, text, "");
  }

  drawForm(room: string, specific: boolean, when: string, text: string, error: string) {
    const place = is_dm(room) ? "a direct message" : "this channel";
    let rows = [
      uiLib.row([uiLib.title("Schedule Message")]),
      uiLib.card([uiLib.text(`Scheduling for: **${place}**`)]),
      uiLib.row([uiLib.caption("Schedule type")]),
      uiLib.row([uiLib.segmented("mode", ["Delay", "Specific Time"], specific ? "Specific Time" : "Delay")]),
      uiLib.row([uiLib.caption(specific ? "Time" : "Delay (minutes)")]),
      uiLib.row([uiLib.input("when", specific ? "18:30 or 2026-12-24 09:00" : "5", when)]),
      uiLib.row([uiLib.caption("Message")]),
      uiLib.row([uiLib.input("text", "What to send", text)]),
    ];
    if (error.length !== 0) {
      rows.push(uiLib.row([uiLib.toned(uiLib.text(error), "danger")]));
    }
    rows.push(
      uiLib.end_buttons([uiLib.secondary("cancel", "Cancel"), uiLib.primary("schedule", "Schedule")]),
    );
    uiLib.dialog(uiLib.tree(rows));
    this.dialog = {
      variant: "Form",
      room,
      specific,
      when,
      text,
    };
  }

  /** A press or a typed value in the dialog. */
  dialogInput(id: string, value: string) {
    const dialog = this.dialog;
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
        this.drawForm(nextRoom, value === "Specific Time", "", nextText, "");
      } else if (id === "schedule") {
        const entry = [room, specific, when, text] as const;
        const nextRoom = entry[0];
        const nextSpecific = entry[1];
        const nextWhen = entry[2];
        const nextText = entry[3];
        const said =
          !nextSpecific &&
          h.all(h.chars(nextWhen.trim()), (c) => h.is_ascii_digit(c)) &&
          !h.is_empty(nextWhen.trim())
            ? `${nextWhen.trim()}m`
            : h.clone(nextWhen);
        let error;
        if (h.is_empty(nextText.trim())) {
          error = "Please type the message to schedule.";
        } else {
          const done = this.add(h.clone(nextRoom), said, h.clone(nextText));
          if (!h.failed(done)) {
            this.dialog = "None";
            uiLib.clear_slot("dialog");
            uiLib.toast(done);
            error = undefined;
          } else if (h.failed(done) && nextSpecific) {
            const why = done.failure;
            error = why;
          } else if (h.failed(done)) {
            error = "Please enter a valid delay (minimum 1 minute).";
          }
        }
        const nextError = error;
        if (nextError != null) {
          this.drawForm(nextRoom, nextSpecific, nextWhen, nextText, nextError);
        }
      } else if (id === "cancel") {
        this.dialog = "None";
        uiLib.clear_slot("dialog");
      }
    } else if (dialog === "List") {
      let queue = this.queue();
      if (id === "close") {
        this.dialog = "None";
        uiLib.clear_slot("dialog");
        return;
      }
      if (id === "clear") {
        queue = h.clear(queue);
      } else {
        const andThenResult = h.and_then(h.strip_prefix(id, "cancel."), (n) => h.ok(h.parse(n)));
        if (andThenResult != null) {
          const n = andThenResult;
          h.retain(queue, (item) => !h.equal(item.n, n));
        } else {
          return;
        }
      }
      this.keep(queue);
      this.showList();
    } else if (dialog === "None") {
    }
  }

  /** What became of a send: a toast if wanted, and a refused one tried again later, a few times, so it isn't lost to a moment's rate limit. */
  sent(item: Item, answer: Answer) {
    let why;
    if (h.has(answer, "ok")) {
      if (this.host.boolean("toast")) {
        uiLib.toast(`Sent a scheduled message: ${uiLib.clip(item.text, 60)}`);
      }
      return;
    } else if (h.has(answer, "denied")) {
      const reason = h.reason(answer);
      why = reason;
    } else if (h.has(answer, "error")) {
      const message = h.reason(answer);
      why = message;
    } else if (answer === "unsupported") {
      why = "this Yapfast can't send for plugins";
    } else if (h.has(answer, "pending")) return;
    item.tries += 1;
    if (item.tries >= TRIES) {
      uiLib.toast(
        `Failed to send scheduled message “${uiLib.clip(item.text, 120)}” after ${TRIES} tries: ${why}`,
      );
      return;
    }
    uiLib.toast(`Failed to send scheduled message, trying again in 30 seconds: ${why}`);
    item.at = appNowMs() + RETRY_MS;
    let queue = this.queue();
    queue = h.append(queue, item);
    this.keep(queue);
  }

  activate() {
    this.host.load(manifest);
    this.draw();
    this.sendDue();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const nextItem of answers.replies) {
      const [tag, answer] = nextItem;
      const item = h.remove(this.sending, tag);
      if (item != null) {
        this.sent(item, answer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "composer" && input.id === "schedule") {
      const subject = input.subject;
      if (subject.length === 0) {
        uiLib.toast("Open a conversation first.");
      } else {
        this.showForm(subject);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.dialogInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = "None";
    }
  }

  handleTimer(tag: string) {
    if (tag === "due") {
      this.sendDue();
    }
  }

  handleCommand(command: Command) {
    try {
      const asStrResult = command.name;
      if (asStrResult === "schedule") {
        const text = h.requireValue(command.options.text);
        const cloneResult = h.clone(command.room);
        if (cloneResult == null)
          return {
            failed: {
              message: "Open a conversation first.",
            },
          };
        const room = cloneResult;
        const when = h.requireValue(command.options.when);
        return (() => {
          const done = this.add(room, when, text);
          if (!h.failed(done)) {
            return {
              notice: {
                text: done,
              },
            };
          } else if (h.failed(done)) {
            const why = done.failure;
            return {
              failed: {
                message: why,
              },
            };
          }
        })();
      } else if (asStrResult === "scheduled") {
        this.showList();
        return "none";
      } else if (asStrResult === "unschedule") {
        const queue = this.queue();
        const number = Number(command.options.number ?? 0);
        if (number < 1 || Math.trunc(number) > h.len(queue))
          return {
            failed: {
              message: "There is no message with that number in /scheduled.",
            },
          };
        h.remove(queue, Math.trunc(number) - 1);
        this.keep(queue);
        return {
          notice: {
            text: "Cancelled.",
          },
        };
      } else {
        return "none";
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new Scheduled();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
