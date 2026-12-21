import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const LONGEST_MS = 3_600_000;
export const SPACING_MS = 2_000;
export const RETRY_MS = 30_000;
export const TRIES = 3;
export function next_allowed(queue, fired, now, most) {
  let minute = Math.trunc(now / 60_000);
  return h.position(
    h.iter(queue),
    (item) =>
      item.at <= now &&
      h
        .filter(h.iter(fired), (arg1) => {
          let at = arg1[0];
          let room = arg1[1];
          return h.equal(at, minute) && h.equal(room, item.room);
        })
        .count() < most,
  );
}
export function days_from_civil(y, m, d) {
  let y2 = y - Number(m <= 2);
  let era = h.div_euclid(y2, 400);
  let yoe = h.rem_euclid(y2, 400);
  let doy =
    Math.trunc(
      (153 *
        (() => {
          if (m > 2) {
            return m - 3;
          } else {
            return m + 9;
          }
        })() +
        2) /
        5,
    ) +
    d -
    1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function parse_when(text, now, offset_minutes) {
  try {
    let shift = offset_minutes * 60_000;
    let text3 = text.trim().toLowerCase();
    if (h.is_empty(text3)) {
      return undefined;
    }

    {
      let value4;
      let date;
      let time;
      if (
        ((value4 = h.filter(h.split_once(text3, " "), (arg5) => {
          let date = arg5[0];
          return h.contains(date, "-");
        })),
        value4 != null) &&
        ((date = value4[0]), true) &&
        ((time = value4[1]), true)
      ) {
        let d = h.map(h.split(date, "-"), (p) => h.ok(h.parse(p)));
        let value6 = [
          h.requireValue(h.requireValue(d.next())),
          h.requireValue(h.requireValue(d.next())),
          h.requireValue(h.requireValue(d.next())),
        ];
        let y = value6[0];
        let m = value6[1];
        let day = value6[2];
        let value7 = h.requireValue(clock(time));
        let h8 = value7[0];
        let min = value7[1];
        if (!h.contains(h.range(1, 12 + 1), m) || !h.contains(h.range(1, 31 + 1), day)) {
          return undefined;
        }

        let secs = days_from_civil(y, m, day) * 86_400 + h8 * 3600 + min * 60;
        return h.ok(Number(secs * 1000 - shift));
      }
    }
    if (h.contains(text3, ":")) {
      let value9 = h.requireValue(clock(text3));
      let h10 = value9[0];
      let min = value9[1];
      let local_now = h.integer(now) + shift;
      let today = h.div_euclid(local_now, 86_400_000) * 86_400_000;
      let at = today + (h10 * 3600 + min * 60) * 1000 - shift;
      if (at <= h.integer(now)) {
        at += 86_400_000;
      }

      return h.ok(Number(at));
    }

    let total = 0;
    let number = "";
    for (const item11 of h.items(h.chars(text3))) {
      let c = item11;
      if (h.is_ascii_digit(c)) {
        number = h.append(number, c);
      } else {
        let n = h.requireValue(h.ok(h.parse(number)));
        number = h.clear(number);
        total +=
          n *
          (() => {
            const value12 = c;
            if (value12 === "s") {
              return 1;
            } else if (value12 === "m") {
              return 60;
            } else if (value12 === "h") {
              return 3600;
            } else if (value12 === "d") {
              return 86_400;
            } else {
              return undefined;
            }
          })();
      }
    }
    if (!h.is_empty(number) || h.equal(total, 0)) {
      return undefined;
    }

    return now + total * 1000;
  } catch (error) {
    return h.propagate(error);
  }
}
export function clock(text) {
  try {
    let value13 = h.requireValue(h.split_once(text.trim(), ":"));
    let h14 = value13[0];
    let m = value13[1];
    let value15 = [h.requireValue(h.ok(h.parse(h14))), h.requireValue(h.ok(h.parse(m)))];
    let h16 = value15[0];
    let m17 = value15[1];
    return h.contains(h.range(0, 24), h16) && h.contains(h.range(0, 60), m17) ? [h16, m17] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function room_words(room) {
  if (textLib.is_dm(room)) {
    return "In a direct message";
  } else {
    return "In a channel";
  }
}
export function plural(n, unit) {
  if (h.equal(n, 1)) {
    return `1 ${unit}`;
  } else {
    return `${n} ${unit}s`;
  }
}
export function when_words(at, now) {
  let secs = Math.trunc(h.saturating_sub(at, now) / 1000);
  {
    const value18 = secs;
    if (value18 >= 0 && value18 <= 59) {
      return `in ${plural(secs, "second")}`;
    } else if (value18 >= 60 && value18 <= 3599) {
      return `in ${plural(Math.trunc(secs / 60), "minute")}`;
    } else if (value18 >= 3600 && value18 <= 86_399) {
      return `in ${plural(Math.trunc(secs / 3600), "hour")} ${plural(Math.trunc((secs % 3600) / 60), "minute")}`;
    } else {
      return `in ${plural(Math.trunc(secs / 86_400), "day")} ${plural(Math.trunc((secs % 86_400) / 3600), "hour")}`;
    }
  }
}
export class Item {
  n = 0;
  room = "";
  text = "";
  at = 0;
  tries = 0;
}
export class Scheduled {
  host = new hostLib.Host();
  sending = Object.create(null);
  fired = [];
  dialog = "None";
  $queue() {
    return hostLib.get(this.host, "queue") ?? [];
  }
  $keep(queue) {
    h.sort_by_key(queue, (item) => [item.at, item.n]);
    hostLib.put(this.host, "queue", queue);
    this.$arm(queue);
  }
  $arm(queue) {
    let value19 = h.first(queue);
    if (!(value19 != null)) {
      hostLib.post("timers.cancel", { tag: "due" });
      return;
    }
    let first = value19;
    let wait = h.clamp(h.saturating_sub(first.at, hostLib.now_ms()), 1000, LONGEST_MS);
    hostLib.post("timers.after", { interval_ms: wait, tag: "due" });
  }
  $send_due() {
    let now = hostLib.now_ms();
    let grace = h.integer(Math.max(hostLib.integer(this.host, "grace"), 0)) * 60_000;
    let queue = this.$queue();
    let dropped = 0;
    h.retain(queue, (item) => {
      let late = item.at + grace < now;
      dropped += Number(late);
      return !late;
    });
    if (dropped > 0) {
      uiLib.toast(
        `${dropped} scheduled message${(() => {
          if (h.equal(dropped, 1)) {
            return "";
          } else {
            return "s";
          }
        })()} came due while Yapfast was closed and ${(() => {
          if (h.equal(dropped, 1)) {
            return "was";
          } else {
            return "were";
          }
        })()} dropped`,
      );
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "per_minute"), 1, 5));
    let minute = Math.trunc(now / 60_000);
    h.retain(this.fired, (arg20) => {
      let at = arg20[0];
      return h.equal(at, minute);
    });
    let allowed = next_allowed(queue, this.fired, now, most);
    if (allowed == null && h.is_some_and(h.first(queue), (item) => item.at <= now)) {
      hostLib.put(this.host, "queue", queue);
      hostLib.post("timers.after", { interval_ms: 60_000 - (now % 60_000) + 50, tag: "due" });
      return;
    }

    {
      let index = allowed;
      if (index != null) {
        let item = h.remove(queue, index);
        this.fired = h.append(this.fired, [minute, h.clone(item.room)]);
        hostLib.put(this.host, "queue", queue);
        let tag = `sent:${item.n}`;
        {
          const value22 = this.host.ask("messages.send", { room: item.room, body: item.text }, tag);
          if (value22 != null) {
            let answer = value22;
            this.$sent(item, answer);
          } else if (value22 == null) {
            h.insert(this.sending, tag, item);
          }
        }
        let queue23 = this.$queue();
        {
          const value24 = h.first(queue23);
          if (
            value24 != null &&
            (() => {
              let next = value24;
              return next.at <= now;
            })()
          ) {
            let next = value24;
            hostLib.post("timers.after", { interval_ms: SPACING_MS, tag: "due" });
          } else if (true && (() => h.any(h.iter(queue23), (item25) => item25.at <= now))()) {
            hostLib.post("timers.after", { interval_ms: SPACING_MS, tag: "due" });
          } else {
            this.$arm(queue23);
          }
        }
      } else {
        this.$keep(queue);
      }
    }
  }
  $draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "composer",
        uiLib.tree([uiLib.row([uiLib.icon_button("schedule", "calendar", "Schedule a message")])]),
      );
    } else {
      uiLib.clear_slot("composer");
    }
  }
  $offset_minutes() {
    const value26 = this.host.ask("app.locale", {}, "locale");
    if (value26 != null && h.has(value26, "ok")) {
      let locale = value26.ok;
      return h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
    } else {
      return 0;
    }
  }
  $add(room, when, text) {
    let now = hostLib.now_ms();
    let value27 = parse_when(when, now, this.$offset_minutes());
    if (!(value27 != null)) {
      return h.error("I couldn't read that time. Try 10m, 1h30m, 18:30 or 2026-12-24 09:00.");
    }
    let at = value27;
    if (at <= now) {
      return h.error("That time has passed.");
    }

    let queue = this.$queue();
    let n = (h.max(h.map(h.iter(queue), (item) => item.n)) ?? 0) + 1;
    queue = h.append(queue, Object.assign(new Item(), { n: n, room: room, text: text, at: at, tries: 0 }));
    this.$keep(queue);
    return `Scheduled ${when_words(at, now)}.`;
  }
  $show_list() {
    let now = hostLib.now_ms();
    let queue = this.$queue();
    let rows = [uiLib.row([uiLib.title("Scheduled Messages")])];
    if (h.is_empty(queue)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "calendar",
            "No scheduled messages",
            "Schedule one with /schedule or the calendar button beside the message box.",
          ),
        ]),
      );
    }

    for (const item28 of h.items(queue)) {
      let item = item28;
      let sub = `${room_words(item.room)} · ${when_words(item.at, now)}`;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", uiLib.clip(item.text, 80), sub, false, [
            uiLib.small(uiLib.danger(`cancel.${item.n}`, "Remove")),
          ]),
        ]),
      );
    }
    let buttons = [];
    if (!h.is_empty(queue)) {
      buttons = h.append(buttons, uiLib.danger("clear", "Clear all"));
    }

    buttons = h.append(buttons, uiLib.primary("close", "Close"));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    this.dialog = "List";
    uiLib.dialog(uiLib.tree(rows));
  }
  $show_form(room) {
    let value30 = (() => {
      const value29 = h.take(this.dialog, (next) => (this.dialog = next));
      if (value29?.variant === "Form") {
        let specific = value29.specific;
        let when = value29.when;
        let text = value29.text;
        return [specific, when, text];
      } else {
        return [false, "", ""];
      }
    })();
    let specific = value30[0];
    let when = value30[1];
    let text = value30[2];
    this.$draw_form(room, specific, when, text, "");
  }
  $draw_form(room, specific, when, text, error) {
    let place31;
    if (textLib.is_dm(room)) {
      place31 = "a direct message";
    } else {
      place31 = "this channel";
    }

    let rows = [
      uiLib.row([uiLib.title("Schedule Message")]),
      uiLib.card([uiLib.text(`Scheduling for: **${place31}**`)]),
      uiLib.row([uiLib.caption("Schedule type")]),
      uiLib.row([
        uiLib.segmented(
          "mode",
          ["Delay", "Specific Time"],
          (() => {
            if (specific) {
              return "Specific Time";
            } else {
              return "Delay";
            }
          })(),
        ),
      ]),
      uiLib.row([
        uiLib.caption(
          (() => {
            if (specific) {
              return "Time";
            } else {
              return "Delay (minutes)";
            }
          })(),
        ),
      ]),
      uiLib.row([
        uiLib.input(
          "when",
          (() => {
            if (specific) {
              return "18:30 or 2026-12-24 09:00";
            } else {
              return "5";
            }
          })(),
          when,
        ),
      ]),
      uiLib.row([uiLib.caption("Message")]),
      uiLib.row([uiLib.input("text", "What to send", text)]),
    ];
    if (!h.is_empty(error)) {
      rows = h.append(rows, uiLib.row([uiLib.toned(uiLib.text(error), "danger")]));
    }

    rows = h.append(
      rows,
      uiLib.end_buttons([uiLib.secondary("cancel", "Cancel"), uiLib.primary("schedule", "Schedule")]),
    );
    uiLib.dialog(uiLib.tree(rows));
    this.dialog = { variant: "Form", ...{ room: room, specific: specific, when: when, text: text } };
  }
  $dialog_input(id, value) {
    const value32 = this.dialog;
    if (value32?.variant === "Form") {
      let room = value32.room;
      let specific = value32.specific;
      let when = value32.when;
      let text = value32.text;
      {
        const value33 = id;
        if (value33 === "when") {
          value32.when = value;
        } else if (value33 === "text") {
          value32.text = value;
        } else if (value33 === "mode") {
          let value34 = [h.clone(room), h.clone(text)];
          let room35 = value34[0];
          let text36 = value34[1];
          this.$draw_form(room35, h.equal(value, "Specific Time"), "", text36, "");
        } else if (value33 === "schedule") {
          let value37 = [h.clone(room), specific, h.clone(when), h.clone(text)];
          let room38 = value37[0];
          let specific39 = value37[1];
          let when40 = value37[2];
          let text41 = value37[3];
          let said42;
          if (
            !specific39 &&
            h.all(h.chars(when40.trim()), (c) => h.is_ascii_digit(c)) &&
            !h.is_empty(when40.trim())
          ) {
            said42 = `${when40.trim()}m`;
          } else {
            said42 = h.clone(when40);
          }

          let error43;
          if (h.is_empty(text41.trim())) {
            error43 = "Please type the message to schedule.";
          } else {
            const value44 = this.$add(h.clone(room38), said42, h.clone(text41));
            if (!h.failed(value44)) {
              let done = value44;

              this.dialog = "None";
              uiLib.clear_slot("dialog");
              uiLib.toast(done);
              error43 = undefined;
            } else if (
              h.failed(value44) &&
              (() => {
                let why = value44.failure;
                return specific39;
              })()
            ) {
              let why = value44.failure;
              error43 = why;
            } else if (h.failed(value44)) {
              error43 = "Please enter a valid delay (minimum 1 minute).";
            }
          }

          {
            let error46 = error43;
            if (error46 != null) {
              this.$draw_form(room38, specific39, when40, text41, error46);
            }
          }
        } else if (value33 === "cancel") {
          this.dialog = "None";
          uiLib.clear_slot("dialog");
        } else {
        }
      }
    } else if (value32 === "List") {
      let queue = this.$queue();
      if (h.equal(id, "close")) {
        this.dialog = "None";
        uiLib.clear_slot("dialog");
        return;
      }

      if (h.equal(id, "clear")) {
        queue = h.clear(queue);
      } else {
        let value47;
        let n;
        if (
          ((value47 = h.and_then(h.strip_prefix(id, "cancel."), (n) => h.ok(h.parse(n)))), value47 != null) &&
          ((n = value47), true)
        ) {
          h.retain(queue, (item) => !h.equal(item.n, n));
        } else {
          return;
        }
      }

      this.$keep(queue);
      this.$show_list();
    } else if (value32 === "None") {
    }
  }
  $sent(item, answer) {
    let why48;
    {
      const value49 = answer;
      if (h.has(value49, "ok")) {
        if (this.host.boolean("toast")) {
          uiLib.toast(`Sent a scheduled message: ${uiLib.clip(item.text, 60)}`);
        }

        return;
      } else if (h.has(value49, "denied")) {
        let reason = value49.error?.message ?? value49.denied?.reason;
        why48 = reason;
      } else if (h.has(value49, "error")) {
        let message = value49.error?.message ?? value49.denied?.reason;
        why48 = message;
      } else if (value49 === "unsupported") {
        why48 = "this Yapfast can't send for plugins";
      } else if (h.has(value49, "pending")) {
        return;
      }
    }
    item.tries += 1;
    if (item.tries >= TRIES) {
      uiLib.toast(
        `Failed to send scheduled message “${uiLib.clip(item.text, 120)}” after ${TRIES} tries: ${why48}`,
      );
      return;
    }

    uiLib.toast(`Failed to send scheduled message, trying again in 30 seconds: ${why48}`);
    item.at = hostLib.now_ms() + RETRY_MS;
    let queue = this.$queue();
    queue = h.append(queue, item);
    this.$keep(queue);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    this.$send_due();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item50 of h.items(answers.replies)) {
      let tag = item50[0];
      let answer = item50[1];
      {
        let item = h.remove(this.sending, tag);
        if (item != null) {
          this.$sent(item, answer);
        }
      }
    }
  }
  $input(_ctx, input) {
    const value52 = input;
    if (
      value52?.kind === "widget" &&
      (() => {
        let slot = value52.slot;
        let id = value52.id;
        let subject = value52.subject;
        return h.equal(slot, "composer") && h.equal(id, "schedule");
      })()
    ) {
      let slot = value52.slot;
      let id = value52.id;
      let subject = value52.subject;

      if (h.is_empty(subject)) {
        uiLib.toast("Open a conversation first.");
      } else {
        this.$show_form(subject);
      }
    } else if (
      value52?.kind === "widget" &&
      (() => {
        let slot = value52.slot;
        let id = value52.id;
        let value = value52.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value52.slot;
      let id = value52.id;
      let value = value52.value;
      this.$dialog_input(id, value);
    } else if (
      value52?.kind === "dismissed" &&
      (() => {
        let slot = value52.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value52.slot;
      this.dialog = "None";
    } else {
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "due")) {
      this.$send_due();
    }

    return undefined;
  }
  $command(_ctx, command) {
    try {
      const value53 = h.as_str(command.name);
      if (value53 === "schedule") {
        let text = h.requireValue(command.options["text"]);
        let value54 = h.clone(command.room);
        if (!(value54 != null)) {
          return { failed: { message: "Open a conversation first." } };
        }
        let room = value54;
        let when = h.requireValue(command.options["when"]);
        return (() => {
          const value55 = this.$add(room, when, text);
          if (!h.failed(value55)) {
            let done = value55;
            return { notice: { text: done } };
          } else if (h.failed(value55)) {
            let why = value55.failure;
            return { failed: { message: why } };
          }
        })();
      } else if (value53 === "scheduled") {
        this.$show_list();
        return "none";
      } else if (value53 === "unschedule") {
        let queue = this.$queue();
        let number = command.options["number"] ?? 0;
        if (number < 1 || h.integer(number) > h.len(queue)) {
          return { failed: { message: "There is no message with that number in /scheduled." } };
        }

        h.remove(queue, h.integer(number) - 1);
        this.$keep(queue);
        return { notice: { text: "Cancelled." } };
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
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
