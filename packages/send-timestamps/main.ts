import { register, type Batch, type Event, type Hook, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  has as hasField,
  as_i64 as asInteger,
  get as getField,
  is_some_and as matchesValue,
  as_str as asString,
  eq_ignore_ascii_case as equalIgnoreCase,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import * as uiLib from "../../kit/ui";
import {
  Style,
  backticked,
  plain as whenPlain,
  FORMATS,
  civil,
  dayText,
  clockText,
  parseDay,
  parseClock,
  at,
  markdown,
  example,
  formatName,
  spelledOut,
} from "./when";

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
const host = new Host();

/** The conversation last opened, for the keybind. */
let currentRoom = "";
let offset = 0;
let us = false;
let zoneAt = 0;
let currentPicker: Picker | undefined;

/** What the page's Try it field holds. */
let test = "";

/** This computer's offset from UTC, read again when it is half an hour old (clocks change). */
function refreshZone(now: number) {
  if (zoneAt !== 0 && Math.max(0, now - zoneAt) < ZONE_FRESH_MS) return;
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    zoneAt = now;
    offset = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    us = matchesValue(asString(getField(locale, "locale")), (l) => equalIgnoreCase(l, "en-us"));
  }
}

/** What the shorthand needs, or None when the clock can't be read. */
function withConfig() {
  const now = appNowMs();
  if (now === 0) return;
  refreshZone(now);
  return {
    offset: offset,
    now: Math.trunc(now / 1000),
    month_first: host.string("date_order") === "month",
    style: Style.parse(host.string("style")),
    yearless: host.boolean("yearless_dates"),
    roll: false,
    times: host.boolean("plain_times"),
    dates: host.boolean("plain_dates"),
    relative: host.boolean("plain_relative"),
  };
}

/** A message as it will be sent. */
function rewrite(text: string) {
  const backticks = host.boolean("replace_message_contents");
  const plain = host.boolean("plain_shortcuts");
  if (!backticks && !plain) return text;
  const config = withConfig();
  if (config == null) return text;
  let out = text;
  if (backticks) {
    config.roll = host.boolean("roll_backtick");
    out = backticked(out, config);
  }
  if (plain) {
    config.roll = host.boolean("roll_plain");
    out = whenPlain(out, config);
  }
  return out;
}

function drawButton() {
  if (host.boolean("show_button")) {
    uiLib.set_slot(
      "composer",
      uiLib.tree([uiLib.row([uiLib.icon_button("open", "calendar", "Insert timestamp")])]),
    );
  } else {
    uiLib.clear_slot("composer");
  }
}

function formats() {
  const extra = host.boolean("extra_formats");
  return FORMATS.filter((f) => extra || !(f === "s" || f === "S"));
}

function openPicker(room: string) {
  const selectedConfig = withConfig();
  if (selectedConfig == null) {
    uiLib.toast("Yapfast couldn't read the time");
    return;
  }
  const config = selectedConfig;
  let start;
  const startAt = host.string("start_at");
  if (startAt === "hour") {
    start = (Math.trunc(config.now / 3600) + 1) * 3600;
  } else if (startAt === "tomorrow") {
    start = config.now + 86_400;
  } else {
    start = config.now;
  }
  const c = civil(start, offset);
  const wanted = host.string("default_format");
  const format = formats().includes(wanted) ? wanted : "f";
  const nextRoom = room.length === 0 ? currentRoom : room;
  currentPicker = Object.assign(new Picker(), {
    room: nextRoom,
    date: dayText(c),
    time: clockText(c),
    format,
  });
  drawPicker();
}

/** The moment the fields name, and what is wrong with them. A field that isn't a date or a time stands for now's, as Vencord's empty field does. */
function picked(picker: Picker, now: number): [number, string[]] {
  const here = civil(now, offset);
  const problems: string[] = [];
  const monthFirst = host.string("date_order") === "month";
  let nextDay;
  const day = parseDay(picker.date, monthFirst);
  if (day != null) {
    nextDay = day;
  } else {
    if (picker.date.trim().length !== 0) {
      problems.push("The date isn't one Yapfast can read (try 2026-12-24), so today stands in for it.");
    }
    nextDay = [here.year, Number(here.month), Number(here.day)];
  }
  let nextClock;
  const clock = parseClock(picker.time);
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
  return [at(nextDay[0], nextDay[1], nextDay[2], nextClock[0], nextClock[1], nextClock[2], offset), problems];
}

function drawPicker() {
  const saved: Picker | undefined = currentPicker;
  if (saved == null) return;
  const picker = saved;
  const now = withConfig()?.now ?? 0;
  const [unix, problems] = picked(picker, now);
  const formatted = markdown(unix, picker.format);
  const rows = [
    uiLib.row([uiLib.title("Timestamp Picker")]),
    uiLib.row([
      uiLib.setting("Date", "Year, month, day: 2026-12-24", uiLib.input("date", "YYYY-MM-DD", picker.date)),
    ]),
    uiLib.row([
      uiLib.setting("Time", "Hours and minutes: 18:30 or 6:30 pm", uiLib.input("time", "HH:MM", picker.time)),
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
  const buttons = formats().map((code) => {
    const words = example(unix, code, offset, now, us);
    const id = `fmt.${code}`;
    const button = code === picker.format ? uiLib.primary(id, words) : uiLib.secondary(id, words);
    return uiLib.tip(button, `${formatName(code)}: ${code}`);
  });
  rows.push(uiLib.row([uiLib.grid(2, buttons)]));
  if (host.boolean("show_raw")) {
    rows.push(uiLib.row([uiLib.muted("Raw Markdown"), uiLib.code(formatted)]));
  }
  rows.push(uiLib.end_buttons([uiLib.secondary("copy", "Copy"), uiLib.primary("insert", "Insert")]));
  uiLib.dialog(uiLib.tree(rows));
}

/** A click or a change in the picker. */
function pickerInput(id: string, value: string) {
  const saved: Picker | undefined = currentPicker;
  if (saved == null) return;
  const picker = saved;
  const now = withConfig()?.now ?? 0;
  if (id === "date") {
    picker.date = value;
  } else if (id === "time") {
    picker.time = value;
  } else if (["q.now", "q.hour", "q.day"].includes(id) || id === "q.week") {
    const selectedPicked = picked(picker, now);
    const unix = selectedPicked[0];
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
    const c = civil(moved, offset);
    picker.date = dayText(c);
    picker.time = clockText(c);
  } else if (id === "copy" || id === "insert") {
    const selectedPicked = picked(picker, now);
    const unix = selectedPicked[0];
    const text = markdown(unix, picker.format);
    if (id === "copy") {
      post("clipboard.write", {
        text,
      });
      uiLib.toast_icon("Copied", "check");
    } else if (picker.room.length === 0) {
      uiLib.toast("Open a conversation to insert it into");
    } else {
      const space = host.boolean("add_space") ? " " : "";
      post("composer.insert", {
        room: picker.room,
        text: `${text}${space}`,
      });
      currentPicker = undefined;
      uiLib.clear_slot("dialog");
    }
    return;
  } else {
    const code = stripPrefix(id, "fmt.");
    if (code != null) {
      const nextCode = FORMATS.find((f) => f === code);
      if (nextCode != null) {
        picker.format = nextCode;
      }
    } else {
      return;
    }
  }
  currentPicker = picker;
  drawPicker();
}

function page() {
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Write a time in backticks, like `18:30`, and it is sent as a timestamp that shows in each reader's own time zone. The calendar button beside the composer picks any date and format.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS.slice(0, 1)));
  rows.push(...tryIt());
  rows.push(...formSections(SECTIONS.slice(1)));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

/** Vencord's examples, and a field to try anything on. */
function tryIt() {
  const rows = [uiLib.row([uiLib.input("try", "Type a message to try the shortcuts on", test)])];
  const samples =
    test.length === 0
      ? ["`12:00`", "`3:51`", "`17:59`", "`24:00`", "`12:00 AM`", "`0:13PM`"].map((s) => s)
      : [test];
  const table = [];
  for (const sample of samples) {
    const sent = rewrite(sample);
    const now = Math.trunc(Math.trunc(appNowMs()) / 1000);
    const reads = spelledOut(sent, offset, now, us);
    table.push([`\`${sample}\``, sent === sample ? "sent as written" : reads]);
  }
  rows.push(uiLib.row([uiLib.table(["You write", "Readers see"], table)]));
  return uiLib.group("Try it", rows);
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    drawButton();
    page();
    if (currentPicker != null) {
      drawPicker();
    }
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

function handleHook(hook: Hook) {
  let wanted;
  const nextHook = hook.hook;
  if (nextHook === "message_pre_send") {
    wanted = true;
  } else if (nextHook === "message_pre_edit") {
    wanted = host.boolean("apply_to_edits");
  } else {
    wanted = false;
  }
  const match = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
  if (match == null) return "unchanged";
  const draft = match;
  const rewritten = rewrite(draft.body);
  if (rewritten === draft.body) return "unchanged";
  return {
    changed: {
      draft: {
        ...draft,
        body: rewritten,
      },
    },
  };
}

register({
  activate() {
    host.load(manifest);
    drawButton();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      if (slot === "composer" && id === "open") {
        openPicker(subject);
      } else if (slot === "dialog") {
        pickerInput(id, value);
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          page();
        } else if (id === "try") {
          test = value;
          page();
        }
      }
    } else if (input.kind === "menu" && input.action === "picker") {
      const target = input.target;
      openPicker(target);
    } else if (input.kind === "keybind" && input.action === "picker") {
      openPicker("");
    }
  },
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
