import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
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
  host = new hostLib.Host();
  room = "";
  offset = 0;
  us = false;
  zone_at = 0;
  picker = undefined;
  test = "";
  $refresh_zone(now) {
    if (!h.equal(this.zone_at, 0) && h.saturating_sub(now, this.zone_at) < ZONE_FRESH_MS) {
      return;
    }

    {
      let value1;
      let locale;
      if (
        ((value1 = this.host.ask("app.locale", {}, "locale")), value1 != null && h.has(value1, "ok")) &&
        ((locale = value1.ok), true)
      ) {
        this.zone_at = now;
        this.offset = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
        this.us = h.is_some_and(h.as_str(locale?.["locale"]), (l) => h.eq_ignore_ascii_case(l, "en-us"));
      }
    }
  }
  $config() {
    let now = hostLib.now_ms();
    if (h.equal(now, 0)) {
      return undefined;
    }

    this.$refresh_zone(now);
    return {
      offset: this.offset,
      now: h.integer(Math.trunc(now / 1000)),
      month_first: h.equal(this.host.string("date_order"), "month"),
      style: whenLib.Style.parse(this.host.string("style")),
      yearless: this.host.boolean("yearless_dates"),
      roll: false,
      times: this.host.boolean("plain_times"),
      dates: this.host.boolean("plain_dates"),
      relative: this.host.boolean("plain_relative"),
    };
  }
  $rewrite(text) {
    let backticks = this.host.boolean("replace_message_contents");
    let plain = this.host.boolean("plain_shortcuts");
    if (!backticks && !plain) {
      return text;
    }

    let value2 = this.$config();
    if (!(value2 != null)) {
      return text;
    }
    let config = value2;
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
  $draw_button() {
    if (this.host.boolean("show_button")) {
      uiLib.set_slot(
        "composer",
        uiLib.tree([uiLib.row([uiLib.icon_button("open", "calendar", "Insert timestamp")])]),
      );
    } else {
      uiLib.clear_slot("composer");
    }
  }
  $formats() {
    let extra = this.host.boolean("extra_formats");
    return h.collect(
      h.filter(
        h.iter(whenLib.FORMATS),
        (f) =>
          extra ||
          !(() => {
            const value3 = f;
            if (value3 === "s" || value3 === "S") {
              return true;
            } else {
              return false;
            }
          })(),
      ),
    );
  }
  $open_picker(room) {
    let value4 = this.$config();
    if (!(value4 != null)) {
      uiLib.toast("Yapfast couldn't read the time");
      return;
    }
    let config = value4;
    let start5;
    {
      const value6 = h.as_str(this.host.string("start_at"));
      if (value6 === "hour") {
        start5 = (Math.trunc(config.now / 3600) + 1) * 3600;
      } else if (value6 === "tomorrow") {
        start5 = config.now + 86_400;
      } else {
        start5 = config.now;
      }
    }
    let c = whenLib.civil(start5, this.offset);
    let wanted = this.host.string("default_format");
    let format7;
    if (h.contains(this.$formats(), h.as_str(wanted))) {
      format7 = wanted;
    } else {
      format7 = "f";
    }

    let room8;
    if (h.is_empty(room)) {
      room8 = h.clone(this.room);
    } else {
      room8 = room;
    }

    this.picker = Object.assign(new Picker(), {
      room: room8,
      date: whenLib.day_text(c),
      time: whenLib.clock_text(c),
      format: format7,
    });
    this.$draw_picker();
  }
  $picked(picker, now) {
    let here = whenLib.civil(now, this.offset);
    let problems = [];
    let month_first = h.equal(this.host.string("date_order"), "month");
    let day9;
    {
      const value10 = whenLib.parse_day(picker.date, month_first);
      if (value10 != null) {
        let day = value10;
        day9 = day;
      } else if (value10 == null) {
        if (!h.is_empty(picker.date.trim())) {
          problems = h.append(
            problems,
            "The date isn't one Yapfast can read (try 2026-12-24), so today stands in for it.",
          );
        }

        day9 = [here.year, Number(here.month), Number(here.day)];
      }
    }
    let clock11;
    {
      const value12 = whenLib.parse_clock(picker.time);
      if (value12 != null) {
        let clock = value12;
        clock11 = clock;
      } else if (value12 == null) {
        if (!h.is_empty(picker.time.trim())) {
          problems = h.append(
            problems,
            "The time isn't one Yapfast can read (try 18:30 or 6:30 pm), so the time now stands in for it.",
          );
        }

        clock11 = [Number(here.hour), Number(here.minute), 0];
      }
    }
    return [whenLib.at(day9[0], day9[1], day9[2], clock11[0], clock11[1], clock11[2], this.offset), problems];
  }
  $draw_picker() {
    let value13 = h.clone(this.picker);
    if (!(value13 != null)) {
      return;
    }
    let picker = value13;
    let now = h.map(this.$config(), (c) => c.now) ?? 0;
    let value14 = this.$picked(picker, now);
    let unix = value14[0];
    let problems = value14[1];
    let formatted = whenLib.markdown(unix, picker.format);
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
    for (const item15 of h.items(problems)) {
      let problem = item15;
      rows = h.append(rows, uiLib.row([uiLib.toned(uiLib.icon_text("calendar", problem), "warning")]));
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("Format")]));
    let buttons = h.map(h.iter(this.$formats()), (code) => {
      let words = whenLib.example(unix, code, this.offset, now, this.us);
      let id = `fmt.${code}`;
      let button16;
      if (h.equal(code, picker.format)) {
        button16 = uiLib.primary(id, words);
      } else {
        button16 = uiLib.secondary(id, words);
      }

      return uiLib.tip(button16, `${whenLib.format_name(code)}: ${code}`);
    });
    rows = h.append(rows, uiLib.row([uiLib.grid(2, buttons)]));
    if (this.host.boolean("show_raw")) {
      rows = h.append(rows, uiLib.row([uiLib.muted("Raw Markdown"), uiLib.code(formatted)]));
    }

    rows = h.append(
      rows,
      uiLib.end_buttons([uiLib.secondary("copy", "Copy"), uiLib.primary("insert", "Insert")]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $picker_input(id, value) {
    let value17 = h.clone(this.picker);
    if (!(value17 != null)) {
      return;
    }
    let picker = value17;
    let now = h.map(this.$config(), (c) => c.now) ?? 0;
    {
      const value18 = id;
      if (value18 === "date") {
        picker.date = value;
      } else if (value18 === "time") {
        picker.time = value;
      } else if (value18 === "q.now" || value18 === "q.hour" || value18 === "q.day" || value18 === "q.week") {
        let value19 = this.$picked(picker, now);
        let unix = value19[0];
        let moved20;
        {
          const value21 = id;
          if (value21 === "q.now") {
            moved20 = now;
          } else if (value21 === "q.hour") {
            moved20 = unix + 3600;
          } else if (value21 === "q.day") {
            moved20 = unix + 86_400;
          } else {
            moved20 = unix + 7 * 86_400;
          }
        }
        let c = whenLib.civil(moved20, this.offset);
        picker.date = whenLib.day_text(c);
        picker.time = whenLib.clock_text(c);
      } else if (value18 === "copy" || value18 === "insert") {
        let value22 = this.$picked(picker, now);
        let unix = value22[0];
        let text = whenLib.markdown(unix, picker.format);
        if (h.equal(id, "copy")) {
          hostLib.post("clipboard.write", { text: text });
          uiLib.toast_icon("Copied", "check");
        } else {
          if (h.is_empty(picker.room)) {
            uiLib.toast("Open a conversation to insert it into");
          } else {
            let space23;
            if (this.host.boolean("add_space")) {
              space23 = " ";
            } else {
              space23 = "";
            }

            hostLib.post("composer.insert", { room: picker.room, text: `${text}${space23}` });
            this.picker = undefined;
            uiLib.clear_slot("dialog");
          }
        }

        return;
      } else {
        let code = h.strip_prefix(id, "fmt.");
        if (code != null) {
          let value25;
          let code26;
          if (
            ((value25 = h.find(h.iter(whenLib.FORMATS), (f) => h.equal(f, code))), value25 != null) &&
            ((code26 = value25), true)
          ) {
            picker.format = code26;
          }
        } else {
          return;
        }
      }
    }
    this.picker = picker;
    this.$draw_picker();
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Write a time in backticks, like `18:30`, and it is sent as a timestamp that shows in each reader's own time zone. The calendar button beside the composer picks any date and format.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS.slice(0, 1)));
    rows = h.extended(rows, this.$try_it());
    rows = h.extended(rows, formLib.sections(SECTIONS.slice(1, undefined)));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $try_it() {
    let rows = [uiLib.row([uiLib.input("try", "Type a message to try the shortcuts on", this.test)])];
    let samples27;
    if (h.is_empty(this.test)) {
      samples27 = h.collect(
        h.map(h.iter(["`12:00`", "`3:51`", "`17:59`", "`24:00`", "`12:00 AM`", "`0:13PM`"]), (s) => s),
      );
    } else {
      samples27 = [h.clone(this.test)];
    }

    let table = [];
    for (const item28 of h.items(samples27)) {
      let sample = item28;
      let sent = this.$rewrite(sample);
      let now = Math.trunc(h.integer(hostLib.now_ms()) / 1000);
      let reads = whenLib.spelled_out(sent, this.offset, now, this.us);
      table = h.append(table, [
        `\`${sample}\``,
        (() => {
          if (h.equal(sent, sample)) {
            return "sent as written";
          } else {
            return reads;
          }
        })(),
      ]);
    }
    rows = h.append(rows, uiLib.row([uiLib.table(["You write", "Readers see"], table)]));
    return uiLib.group("Try it", rows);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw_button();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_button();
      this.$page();
      if (this.picker != null) {
        this.$draw_picker();
      }
    }
  }
  $event(_ctx, event) {
    {
      let value29;
      if (((value29 = event), value29?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value30 = input;
    if (value30?.kind === "widget") {
      let slot = value30.slot;
      let id = value30.id;
      let value = value30.value;
      let subject = value30.subject;
      {
        const value31 = h.as_str(slot);
        if (value31 === "composer" && (() => h.equal(id, "open"))()) {
          this.$open_picker(subject);
        } else if (value31 === "dialog") {
          this.$picker_input(id, value);
        } else if (value31 === "settings.page") {
          const value32 = h.as_str(id);
          if (value32 === "#opened") {
            this.$page();
          } else if (value32 === "try") {
            this.test = value;
            this.$page();
          } else {
          }
        } else {
        }
      }
    } else if (
      value30?.kind === "menu" &&
      (() => {
        let action = value30.action;
        let target = value30.target;
        return h.equal(action, "picker");
      })()
    ) {
      let action = value30.action;
      let target = value30.target;
      this.$open_picker(target);
    } else if (
      value30?.kind === "keybind" &&
      (() => {
        let action = value30.action;
        return h.equal(action, "picker");
      })()
    ) {
      let action = value30.action;
      this.$open_picker("");
    } else {
    }
  }
  $hook(_ctx, hook) {
    let wanted33;
    {
      const value34 = hook.hook;
      if (value34 === "message_pre_send") {
        wanted33 = true;
      } else if (value34 === "message_pre_edit") {
        wanted33 = this.host.boolean("apply_to_edits");
      } else {
        wanted33 = false;
      }
    }
    let value36 = h.filter(hook.subject.draft, (arg35) => wanted33);
    if (!(value36 != null)) {
      return "unchanged";
    }
    let draft = value36;
    let rewritten = this.$rewrite(draft.body);
    if (h.equal(rewritten, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: rewritten }) } };
  }
}
const plugin = new SendTimestamps();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
