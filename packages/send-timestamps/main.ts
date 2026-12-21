import { register, type Batch, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";
import * as whenLib from "./when";

export const ZONE_FRESH_MS = 30 * 60_000;
export const SECTIONS = [
  [
    "Typed shortcuts",
    [
      "replace_message_contents",
      "roll_backtick",
      "plain_shortcuts",
      "plain_times",
      "plain_dates",
      "plain_relative",
      "roll_plain",
      "apply_to_edits",
    ],
  ],
  ["Reading dates", ["date_order", "yearless_dates", "style"]],
  [
    "Timestamp picker",
    ["show_button", "composer_menu", "start_at", "extra_formats", "default_format", "show_raw", "add_space"],
  ],
];

export class Picker {
  room = "";
  date = "";
  time = "";
  format = "";
}

export class SendTimestamps {
  host = new Host();

  /** The conversation last opened, for the keybind. */
  room = "";
  offset = 0;
  us = false;
  zone_at = 0;
  picker: Picker | undefined = undefined;

  /** What the page's Try it field holds. */
  test = "";

  /** This computer's offset from UTC, read again when it is half an hour old (clocks change). */
  refreshZone(now: number) {
    if (this.zone_at !== 0 && h.saturating_sub(now, this.zone_at) < ZONE_FRESH_MS) return;
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.zone_at = now;
      this.offset = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
      this.us = h.is_some_and(h.as_str(h.get(locale, "locale")), (l) => h.eq_ignore_ascii_case(l, "en-us"));
    }
  }

  /** What the shorthand needs, or None when the clock can't be read. */
  withConfig() {
    const now = appNowMs();
    if (now === 0) return;
    this.refreshZone(now);
    return {
      offset: this.offset,
      now: Math.trunc(Math.trunc(now / 1000)),
      month_first: this.host.string("date_order") === "month",
      style: whenLib.Style.parse(this.host.string("style")),
      yearless: this.host.boolean("yearless_dates"),
      roll: false,
      times: this.host.boolean("plain_times"),
      dates: this.host.boolean("plain_dates"),
      relative: this.host.boolean("plain_relative"),
    };
  }

  /** A message as it will be sent. */
  rewrite(text: string) {
    const backticks = this.host.boolean("replace_message_contents");
    const plain = this.host.boolean("plain_shortcuts");
    if (!backticks && !plain) return text;
    const configResult = this.withConfig();
    if (configResult == null) return text;
    const config = configResult;
    let out = text;
    if (backticks) {
      config.roll = this.host.boolean("roll_backtick");
      out = whenLib.backticked(out, config);
    }
    if (plain) {
      config.roll = this.host.boolean("roll_plain");
      out = whenLib.plain(out, config);
    }
    return out;
  }

  drawButton() {
    if (this.host.boolean("show_button")) {
      uiLib.set_slot(
        "composer",
        uiLib.tree([uiLib.row([uiLib.icon_button("open", "calendar", "Insert timestamp")])]),
      );
    } else {
      uiLib.clear_slot("composer");
    }
  }

  formats() {
    const extra = this.host.boolean("extra_formats");
    return whenLib.FORMATS.filter((f) => extra || !!!(f === "s" || f === "S"));
  }

  openPicker(room: string) {
    const configResult = this.withConfig();
    if (configResult == null) {
      uiLib.toast("Yapfast couldn't read the time");
      return;
    }
    const config = configResult;
    let start;
    const asStrResult = this.host.string("start_at");
    if (asStrResult === "hour") {
      start = (Math.trunc(config.now / 3600) + 1) * 3600;
    } else if (asStrResult === "tomorrow") {
      start = config.now + 86_400;
    } else {
      start = config.now;
    }
    const c = whenLib.civil(start, this.offset);
    const wanted = this.host.string("default_format");
    const format = h.contains(this.formats(), wanted) ? wanted : "f";
    const nextRoom = room.length === 0 ? this.room : room;
    this.picker = Object.assign(new Picker(), {
      room: nextRoom,
      date: whenLib.dayText(c),
      time: whenLib.clockText(c),
      format,
    });
    this.drawPicker();
  }

  /** The moment the fields name, and what is wrong with them. A field that isn't a date or a time stands for now's, as Vencord's empty field does. */
  picked(picker: Picker, now: number): [number, string[]] {
    const here = whenLib.civil(now, this.offset);
    let problems: string[] = [];
    const monthFirst = this.host.string("date_order") === "month";
    let nextDay;
    const parseDayResult = whenLib.parseDay(picker.date, monthFirst);
    if (parseDayResult != null) {
      const day = parseDayResult;
      nextDay = day;
    } else {
      if (picker.date.trim().length !== 0) {
        problems.push("The date isn't one Yapfast can read (try 2026-12-24), so today stands in for it.");
      }
      nextDay = [here.year, Number(here.month), Number(here.day)];
    }
    let nextClock;
    const clock = whenLib.parseClock(picker.time);
    if (clock != null) {
      nextClock = clock;
    } else {
      if (picker.time.trim().length !== 0) {
        problems.push(
          "The time isn't one Yapfast can read (try 18:30 or 6:30 pm), so the time now stands in for it.",
        );
      }
      nextClock = [Number(here.hour), Number(here.minute), 0];
    }
    return [
      whenLib.at(nextDay[0], nextDay[1], nextDay[2], nextClock[0], nextClock[1], nextClock[2], this.offset),
      problems,
    ];
  }

  drawPicker() {
    const cloneResult: Picker | undefined = h.clone(this.picker);
    if (cloneResult == null) return;
    const picker = cloneResult;
    const now = this.withConfig()?.now ?? 0;
    const pickedResult = this.picked(picker, now);
    const [unix, problems] = pickedResult;
    const formatted = whenLib.markdown(unix, picker.format);
    let rows = [
      uiLib.row([uiLib.title("Timestamp Picker")]),
      uiLib.row([
        uiLib.setting("Date", "Year, month, day: 2026-12-24", uiLib.input("date", "YYYY-MM-DD", picker.date)),
      ]),
      uiLib.row([
        uiLib.setting(
          "Time",
          "Hours and minutes: 18:30 or 6:30 pm",
          uiLib.input("time", "HH:MM", picker.time),
        ),
      ]),
      uiLib.row([
        uiLib.small(uiLib.secondary("q.now", "Now")),
        uiLib.small(uiLib.secondary("q.hour", "+1 hour")),
        uiLib.small(uiLib.secondary("q.day", "+1 day")),
        uiLib.small(uiLib.secondary("q.week", "+1 week")),
      ]),
    ];
    for (const problem of problems) {
      rows.push(uiLib.row([uiLib.toned(uiLib.icon_text("calendar", problem), "warning")]));
    }
    rows.push(uiLib.row([uiLib.caption("Format")]));
    const buttons = h.map(h.iter(this.formats()), (code) => {
      const words = whenLib.example(unix, code, this.offset, now, this.us);
      const id = `fmt.${code}`;
      const button = h.equal(code, picker.format) ? uiLib.primary(id, words) : uiLib.secondary(id, words);
      return uiLib.tip(button, `${whenLib.formatName(code)}: ${code}`);
    });
    rows.push(uiLib.row([uiLib.grid(2, buttons)]));
    if (this.host.boolean("show_raw")) {
      rows.push(uiLib.row([uiLib.muted("Raw Markdown"), uiLib.code(formatted)]));
    }
    rows.push(uiLib.end_buttons([uiLib.secondary("copy", "Copy"), uiLib.primary("insert", "Insert")]));
    uiLib.dialog(uiLib.tree(rows));
  }

  /** A click or a change in the picker. */
  pickerInput(id: string, value: string) {
    const cloneResult: Picker | undefined = h.clone(this.picker);
    if (cloneResult == null) return;
    const picker = cloneResult;
    const now = this.withConfig()?.now ?? 0;
    if (id === "date") {
      picker.date = value;
    } else if (id === "time") {
      picker.time = value;
    } else if (id === "q.now" || id === "q.hour" || id === "q.day" || id === "q.week") {
      const pickedResult = this.picked(picker, now);
      const unix = pickedResult[0];
      let moved;
      if (id === "q.now") {
        moved = now;
      } else if (id === "q.hour") {
        moved = unix + 3600;
      } else if (id === "q.day") {
        moved = unix + 86_400;
      } else {
        moved = unix + 7 * 86_400;
      }
      const c = whenLib.civil(moved, this.offset);
      picker.date = whenLib.dayText(c);
      picker.time = whenLib.clockText(c);
    } else if (id === "copy" || id === "insert") {
      const pickedResult = this.picked(picker, now);
      const unix = pickedResult[0];
      const text = whenLib.markdown(unix, picker.format);
      if (id === "copy") {
        post("clipboard.write", {
          text,
        });
        uiLib.toast_icon("Copied", "check");
      } else if (picker.room.length === 0) {
        uiLib.toast("Open a conversation to insert it into");
      } else {
        const space = this.host.boolean("add_space") ? " " : "";
        post("composer.insert", {
          room: picker.room,
          text: `${text}${space}`,
        });
        this.picker = undefined;
        uiLib.clear_slot("dialog");
      }
      return;
    } else {
      const code = h.strip_prefix(id, "fmt.");
      if (code != null) {
        const nextCode = whenLib.FORMATS.find((f) => f === code);
        if (nextCode != null) {
          picker.format = nextCode;
        }
      } else {
        return;
      }
    }
    this.picker = picker;
    this.drawPicker();
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Write a time in backticks, like `18:30`, and it is sent as a timestamp that shows in each reader's own time zone. The calendar button beside the composer picks any date and format.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS.slice(0, 1)));
    rows = h.extended(rows, this.tryIt());
    rows = h.extended(rows, formSections(SECTIONS.slice(1)));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Vencord's examples, and a field to try anything on. */
  tryIt() {
    let rows = [uiLib.row([uiLib.input("try", "Type a message to try the shortcuts on", this.test)])];
    const samples =
      this.test.length === 0
        ? ["`12:00`", "`3:51`", "`17:59`", "`24:00`", "`12:00 AM`", "`0:13PM`"].map((s) => s)
        : [this.test];
    let table = [];
    for (const sample of samples) {
      const sent = this.rewrite(sample);
      const now = Math.trunc(Math.trunc(appNowMs()) / 1000);
      const reads = whenLib.spelledOut(sent, this.offset, now, this.us);
      table.push([`\`${sample}\``, sent === sample ? "sent as written" : reads]);
    }
    rows.push(uiLib.row([uiLib.table(["You write", "Readers see"], table)]));
    return uiLib.group("Try it", rows);
  }

  activate() {
    this.host.load(manifest);
    this.drawButton();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawButton();
      this.page();
      if (this.picker != null) {
        this.drawPicker();
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      if (slot === "composer" && id === "open") {
        this.openPicker(subject);
      } else if (slot === "dialog") {
        this.pickerInput(id, value);
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.page();
        } else if (id === "try") {
          this.test = value;
          this.page();
        }
      }
    } else if (input.kind === "menu" && input.action === "picker") {
      const target = input.target;
      this.openPicker(target);
    } else if (input.kind === "keybind" && input.action === "picker") {
      this.openPicker("");
    }
  }

  handleHook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = this.host.boolean("apply_to_edits");
    } else {
      wanted = false;
    }
    const filterResult = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const rewritten = this.rewrite(draft.body);
    if (rewritten === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body: rewritten,
        }),
      },
    };
  }
}

const plugin = new SendTimestamps();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
