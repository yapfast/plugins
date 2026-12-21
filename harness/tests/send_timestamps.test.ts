import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  mapValue,
  must,
  ok,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Send Timestamps in the helper: typed times become timestamps on their way
// out, the composer button opens a picker whose Insert and Copy do what they
// say, and every setting changes what it promises.
//
// The fake's clock is 2026-01-01 00:00 UTC and its computer is an hour east of
// UTC (the `app.locale` answer), so it is 01:00 on 1 January there.
const ROOM = "discord:10:11";
// 2026-01-01 00:00 local, as the fake's computer counts it.
const MIDNIGHT = 1_767_225_600 - 3600;
async function fake_with(settings) {
  let builder = new Builder("send-timestamps").answer("app.locale", () =>
    ok({ locale: "en-GB", utc_offset_minutes: 60 }),
  );
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

async function makeFake() {
  return await fake_with([]);
}

async function sent(fake: Fake, body) {
  const outcome = await fake.send(ROOM, body);
  return mapValue(asString(outcome?.changed?.draft?.body), String) ?? (() => "unchanged")();
}

function local(hours, minutes) {
  return MIDNIGHT + hours * 3600 + minutes * 60;
}

function dialog(fake: Fake) {
  return words(fake.slots.dialog);
}

test("it_starts_with_no_settings_and_changes_nothing_unasked", async () => {
  const fake = await makeFake();
  const button = stringify(fake.slots.composer);
  assert(includes(button, '"icon":"calendar"') && includes(button, "Insert timestamp"), `${button}`);
  assert(Object.hasOwn(fake.slots, "settings.page"));
  assert.deepEqual(await sent(fake, "no times here"), "unchanged");
  // Plain times are off until asked for.
  assert.deepEqual(await sent(fake, "at 5pm, 17.11.2003, in 5 min"), "unchanged");
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices) && !Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("vencords_backtick_times_are_timestamps", async () => {
  const fake = await makeFake();
  assert.deepEqual(await sent(fake, "see you `18:30`!"), `see you <t:${local(18, 30)}:t>!`);
  assert.deepEqual(await sent(fake, "`6:30 PM` and `6:30pm`"), `<t:${local(18, 30)}:t> and <t:${local(18, 30)}:t>`);
  assert.deepEqual(await sent(fake, "`12:00 AM`"), `<t:${local(0, 0) + 86_400}:t>`, `midnight passed: tomorrow's`);
  // Not times: sent as written, backticks and all.
  for (const kept of ["`0:13PM`", "`25:00`", "`12:60`", "12:30 without ticks"]) {
    assert.deepEqual(await sent(fake, kept), "unchanged", `${kept}`);
  }
  fake.assert_clean();
});

test("the_switch_and_the_rolling_follow_their_settings", async () => {
  const fake = await fake_with([["roll_backtick", false]]);
  assert.deepEqual(await sent(fake, "`00:30`"), `<t:${local(0, 30)}:t>`, `kept on today`);
  const off = await fake_with([["replace_message_contents", false]]);
  assert.deepEqual(await sent(off, "`18:30`"), "unchanged");
  // The style setting picks the format letter.
  const long = await fake_with([["style", "long"]]);
  assert.deepEqual(await sent(long, "`18:30`"), `<t:${local(18, 30)}:T>`);
  const relative = await fake_with([["style", "relative"]]);
  assert.deepEqual(await sent(relative, "`18:30`"), `<t:${local(18, 30)}:R>`);
});

test("plain_shortcuts_are_opt_in_and_each_has_its_switch", async () => {
  const fake = await fake_with([["plain_shortcuts", true]]);
  assert.deepEqual(await sent(fake, "at 5pm"), `at <t:${local(17, 0)}:t>`);
  assert.deepEqual(await sent(fake, "on 17.11.2003"), `on <t:${date_offset(2003, 11, 17)}:d>`);
  assert.deepEqual(await sent(fake, "2003-11-17 17:30"), `<t:${local_at(2003, 11, 17, 17, 30)}:s>`);
  assert.deepEqual(await sent(fake, "in 5 min"), `<t:${1_767_225_600 + 300}:R>`);
  assert.deepEqual(await sent(fake, "3 days ago"), `<t:${1_767_225_600 - 3 * 86_400}:R>`);
  // Code, links and mentions stay as typed; a backslash keeps one.
  assert.deepEqual(
    await sent(fake, "`abc 17:30` <@1> https://x.y/17:30 \\5pm"),
    "`abc 17:30` <@1> https://x.y/17:30 5pm",
  );
  // A plain time that has passed stays on today unless asked.
  assert.deepEqual(await sent(fake, "at 00:30"), `at <t:${local(0, 30)}:t>`);
  const tomorrow = await fake_with([
    ["plain_shortcuts", true],
    ["roll_plain", true],
  ]);
  assert.deepEqual(await sent(tomorrow, "at 00:30"), `at <t:${local(0, 30) + 86_400}:t>`);
  const no_times = await fake_with([
    ["plain_shortcuts", true],
    ["plain_times", false],
  ]);
  assert.deepEqual(
    await sent(no_times, "at 5pm, 17.11.2003 17:30"),
    `at 5pm, <t:${date_offset(2003, 11, 17)}:d> 17:30`,
  );
  const no_dates = await fake_with([
    ["plain_shortcuts", true],
    ["plain_dates", false],
  ]);
  assert.deepEqual(await sent(no_dates, "17.11.2003"), "unchanged");
  const no_relative = await fake_with([
    ["plain_shortcuts", true],
    ["plain_relative", false],
  ]);
  assert.deepEqual(await sent(no_relative, "in 5 min"), "unchanged");
  // Only the plain shortcuts: backticks off.
  const only_plain = await fake_with([
    ["plain_shortcuts", true],
    ["replace_message_contents", false],
  ]);
  assert.deepEqual(await sent(only_plain, "`17:30` 5pm"), `\`17:30\` <t:${local(17, 0)}:t>`);
});

function date_offset(y, m, d) {
  return local_at(y, m, d, 0, 0);
}

// A local calendar time of the fake's computer (UTC+1), as seconds.
function local_at(y, m, d, h, min) {
  return Date.UTC(y, m - 1, d, h - 1, min) / 1000;
}

test("dates_follow_their_order_year_and_style_settings", async () => {
  const month_first = [
    ["plain_shortcuts", true],
    ["date_order", "month"],
  ];
  const fake = await fake_with(month_first);
  assert.deepEqual(await sent(fake, "11/17/2003"), `<t:${date_offset(2003, 11, 17)}:d>`);
  const yearless = await fake_with([["plain_shortcuts", true]]);
  assert.deepEqual(await sent(yearless, "17.11."), `<t:${date_offset(2026, 11, 17)}:d>`);
  const no_year = await fake_with([
    ["plain_shortcuts", true],
    ["yearless_dates", false],
  ]);
  assert.deepEqual(await sent(no_year, "v 17.11."), "unchanged");
  const long = await fake_with([
    ["plain_shortcuts", true],
    ["style", "long"],
  ]);
  assert.deepEqual(await sent(long, "2003-11-17"), `<t:${date_offset(2003, 11, 17)}:D>`);
  assert.deepEqual(await sent(long, "2003-11-17 17:30"), `<t:${local_at(2003, 11, 17, 17, 30)}:F>`);
  // Impossible dates and times are sent as typed.
  assert.deepEqual(await sent(long, "31.02.2003 and 25:00"), "unchanged");
});

test("edits_follow_their_switch", async () => {
  const edit = async (fake) => {
    return await fake.hook("message_pre_edit", { draft: { room: ROOM, body: "`18:30`", attachments: [] } });
  };
  const fake = await makeFake();
  assert.deepEqual((await edit(fake))?.changed?.draft?.body, `<t:${local(18, 30)}:t>`);
  const off = await fake_with([["apply_to_edits", false]]);
  assert.deepEqual(await edit(off), "unchanged");
  assert.deepEqual(await sent(off, "`18:30`"), `<t:${local(18, 30)}:t>`, `sends still convert`);
});

test("a_failed_locale_call_is_quiet_and_uses_utc", async () => {
  const fake = await new Builder("send-timestamps").answer("app.locale", () => denied("no")).start();
  assert.deepEqual(await sent(fake, "`18:30`"), `<t:${1_767_225_600 + 18 * 3600 + 1800}:t>`);
  fake.assert_clean();
});

test("the_button_opens_the_picker_and_insert_writes_the_timestamp", async () => {
  const fake = await makeFake();
  await fake.click("composer", "open", ROOM);
  const first = dialog(fake);
  assert(includes(first, "Timestamp Picker") && includes(first, "2026-01-01") && includes(first, "01:00"), `${first}`);
  // Vencord starts on f, the long date with the short time.
  assert(includes(first, `<t:${1_767_225_600}:f>`), `${first}`);
  assert(includes(first, "1 January 2026 01:00") && includes(first, "a few seconds ago"), `${first}`);
  // The review's picture of the picker: composer button, dialog and page together.
  fake.keep_drawings("send-timestamps");
  await fake.set_widget("dialog", "date", "2026-12-24", "");
  await fake.set_widget("dialog", "time", "6:30 pm", "");
  await fake.click("dialog", "fmt.R", "");
  const moment = local_at(2026, 12, 24, 18, 30);
  assert(includes(dialog(fake), `<t:${moment}:R>`), `${dialog(fake)}`);
  await fake.click("dialog", "fmt.T", "");
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.last("composer.insert"), { room: ROOM, text: `<t:${moment}:T> ` });
  assert(!Object.hasOwn(fake.slots, "dialog"), `the dialog closes after Insert`);
  assert(isEmpty(fake.toasts));
  fake.assert_clean();
});

test("copy_keeps_the_dialog_and_the_quick_buttons_move_the_moment", async () => {
  const fake = await makeFake();
  await fake.click("composer", "open", ROOM);
  await fake.click("dialog", "q.hour", "");
  await fake.click("dialog", "q.day", "");
  await fake.click("dialog", "q.week", "");
  const moved = 1_767_225_600 + 3600 + 86_400 + 7 * 86_400;
  assert(includes(dialog(fake), `<t:${moved}:f>`), `${dialog(fake)}`);
  await fake.click("dialog", "copy", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: `<t:${moved}:f>` });
  assert.deepEqual(fake.toasts, ["Copied"]);
  assert(Object.hasOwn(fake.slots, "dialog") && isEmpty(fake.called_with("composer.insert")));
  await fake.click("dialog", "q.now", "");
  assert(includes(dialog(fake), `<t:${1_767_225_600}:f>`));
});

test("unreadable_fields_say_so_and_stand_in_for_now", async () => {
  const fake = await makeFake();
  await fake.click("composer", "open", ROOM);
  await fake.set_widget("dialog", "date", "someday", "");
  await fake.set_widget("dialog", "time", "25:99", "");
  const page = dialog(fake);
  assert(
    includes(page, "The date isn't one Yapfast can read") && includes(page, "The time isn't one Yapfast can read"),
    `${page}`,
  );
  assert(includes(page, `<t:${1_767_225_600}:f>`), `now stands in: ${page}`);
  // Cleared fields are Vencord's empty field: now, with no complaint.
  await fake.set_widget("dialog", "date", "", "");
  await fake.set_widget("dialog", "time", "", "");
  assert(!includes(dialog(fake), "isn't one Yapfast can read"));
});

test("the_picker_settings_change_what_it_offers", async () => {
  const fake = await fake_with([
    ["start_at", "hour"],
    ["default_format", "D"],
    ["extra_formats", false],
    ["show_raw", false],
    ["add_space", false],
  ]);
  await fake.click("composer", "open", ROOM);
  const picker = dialog(fake);
  assert(includes(picker, "02:00"), `the next full hour: ${picker}`);
  assert(!includes(picker, "fmt.s") && !includes(picker, "Raw Markdown"), `${picker}`);
  const tree = stringify(fake.slots.dialog);
  assert(!includes(tree, '"fmt.s"') && !includes(tree, '"fmt.S"') && includes(tree, '"fmt.D"'), `${tree}`);
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.last("composer.insert"), { room: ROOM, text: `<t:${1_767_225_600 + 3600}:D>` });
  const tomorrow = await fake_with([
    ["start_at", "tomorrow"],
    ["default_format", "s"],
  ]);
  await tomorrow.click("composer", "open", ROOM);
  const page = dialog(tomorrow);
  assert(includes(page, "2026-01-02") && includes(page, "Raw Markdown"), `${page}`);
  // A default format that the switches hide falls back to f.
  const hidden = await fake_with([
    ["default_format", "S"],
    ["extra_formats", false],
  ]);
  await hidden.click("composer", "open", ROOM);
  assert(includes(dialog(hidden), `<t:${1_767_225_600}:f>`));
});

test("month_first_reads_the_pickers_date_field_too", async () => {
  const fake = await fake_with([["date_order", "month"]]);
  await fake.click("composer", "open", ROOM);
  await fake.set_widget("dialog", "date", "12/24/2026", "");
  await fake.set_widget("dialog", "time", "18:30", "");
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.last("composer.insert").text, `<t:${local_at(2026, 12, 24, 18, 30)}:f> `);
});

test("the_menu_row_and_the_keybind_open_it_and_the_button_can_go", async () => {
  const fake = await makeFake();
  await fake.menu("picker", "discord:20:21");
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.last("composer.insert").room, "discord:20:21");
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general" });
  await fake.input({ kind: "keybind", action: "picker" });
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.last("composer.insert").room, ROOM);
  const manifest = must(
    JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dir, "../../packages/send-timestamps/yapfast-plugin.json"), "utf8"),
    ),
  );
  const menu = manifest.menus?.[0];
  assert(menu.target === "composer" && menu.icon === "calendar" && menu.when?.setting?.setting === "composer_menu");
  assert.deepEqual(manifest.keybinds?.[0]?.action, "picker");
  const gone = await fake_with([["show_button", false]]);
  assert(!Object.hasOwn(gone.slots, "composer"), `${inspect(gone.slots.composer)}`);
});

test("insert_with_no_conversation_says_so", async () => {
  const fake = await makeFake();
  await fake.input({ kind: "keybind", action: "picker" });
  await fake.click("dialog", "insert", "");
  assert.deepEqual(fake.toasts, ["Open a conversation to insert it into"]);
  assert(isEmpty(fake.called_with("composer.insert")));
});

test("the_page_tries_things_and_spells_them_out", async () => {
  const fake = await makeFake();
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "Try it") &&
      includes(page, "`12:00`") &&
      includes(page, "`0:13PM`") &&
      includes(page, "sent as written"),
    `${page}`,
  );
  assert(
    includes(page, "Typed shortcuts") && includes(page, "Reading dates") && includes(page, "Timestamp picker"),
    `${page}`,
  );
  await fake.set_widget("settings.page", "try", "meet `18:30`", "");
  const tried = words(fake.slots["settings.page"]);
  assert(includes(tried, "meet 18:30"), `the timestamp spelled out in its reader's words: ${tried}`);
});
