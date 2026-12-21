import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  range,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { AT } from "../src/real";
// Ghosted in the helper: a DM whose last message is someone else's marks the plugin's rail button,
// your own message or Unghost takes it back, the button's press lists the ghosts, and each setting
// changes what is drawn.
const DM = "discord:@me:1300000000000000004";
const DM2 = "discord:@me:1300000000000000010";
const SERVER = "discord:1300000000000000001:1300000000000000002";
const DAY = 86_400_000;
async function makeFake() {
  return await new Builder("ghosted").start();
}

async function said(fake: Fake, room, from, name, text) {
  await said_at(fake, room, from, name, text, AT, false);
}

async function said_at(fake: Fake, room, from, name, text, at, bot) {
  const view = real.message(room, real.MESSAGE, from, name, [real.Text(text)]);
  view.at = at;
  view.author.bot = bot;
  await fake.event("message_create", room, from, from === real.ME, view);
}

function button(fake: Fake) {
  return must(fake.place("rail_item", "ghosts"), "the button is marked");
}

function badge(fake: Fake) {
  return asString(button(fake).badges?.[0]?.text) ?? "";
}

function tip(fake: Fake) {
  return asString(button(fake).tooltip) ?? "";
}

test("starts_with_the_button_off_the_rail_and_no_calls_of_its_own", async () => {
  const fake = await makeFake();
  assert.deepEqual(button(fake).hidden, true);
  const value = asArray(button(fake).badges);
  assert(value == null || isEmpty(value));
  assert(isEmpty(fake.called_with("messages.send")));
  fake.assert_clean();
});

test("an_unanswered_dm_is_counted_and_named_until_you_answer", async () => {
  const fake = await makeFake();
  await said(fake, DM, real.ALICE, "Alice", "hello there");
  assert.deepEqual(badge(fake), "1");
  assert.deepEqual(tip(fake), "Alice");
  assert.notDeepEqual(button(fake).unread, true, `no question mark, no dot`);
  await said(fake, DM2, real.BOB, "Bob", "hi");
  assert.deepEqual(badge(fake), "2");
  assert.deepEqual(tip(fake), "Alice, Bob");
  // a second message of Alice's is the same ghost
  await said(fake, DM, real.ALICE, "Alice", "you there");
  assert.deepEqual(badge(fake), "2");
  // your reply clears that DM only
  await said(fake, DM, real.ME, "me", "yes!");
  assert.deepEqual(badge(fake), "1");
  assert.deepEqual(tip(fake), "Bob");
  await said(fake, DM2, real.ME, "me", "hey");
  assert.deepEqual(button(fake).hidden, true, `nobody waiting: the ghost goes`);
  const matchedValue = asArray(button(fake).badges);
  assert(matchedValue == null || isEmpty(matchedValue));
  fake.assert_clean();
});

test("servers_and_the_outside_world_are_not_dms", async () => {
  const fake = await makeFake();
  await said(fake, SERVER, real.ALICE, "Alice", "anyone?");
  assert.deepEqual(button(fake).hidden, true);
  fake.assert_clean();
});

test("a_question_lights_the_dot_and_an_edit_can_take_it_away", async () => {
  const fake = await makeFake();
  await said(fake, DM, real.ALICE, "Alice", "are you there?");
  assert.deepEqual(button(fake).unread, true);
  const view = real.message(DM, real.MESSAGE, real.ALICE, "Alice", [real.Text("are you there")]);
  view.at = AT;
  await fake.event("message_update", DM, real.ALICE, false, view);
  assert.notDeepEqual(button(fake).unread, true);
  // with the setting off a question stays quiet
  const off = await new Builder("ghosted").setting("question_dot", false).start();
  await said(off, DM, real.ALICE, "Alice", "why?");
  assert.notDeepEqual(button(off).unread, true);
  assert.deepEqual(badge(off), "1");
});

test("bots_are_left_out_unless_asked_for", async () => {
  const fake = await makeFake();
  await said_at(fake, DM, real.ALICE, "Botty", "beep", AT, true);
  assert.deepEqual(button(fake).hidden, true);
  const withValue = await new Builder("ghosted").setting("ignore_bots", false).start();
  await said_at(withValue, DM, real.ALICE, "Botty", "beep", AT, true);
  assert.deepEqual(badge(withValue), "1");
  // a bot writing last takes a human's ghost away: its message is the last one
  await said(withValue, DM2, real.BOB, "Bob", "hi");
  assert.deepEqual(badge(withValue), "2");
});

test("chosen_people_never_ghost", async () => {
  const fake = await new Builder("ghosted").setting("exempt_people", [real.ALICE]).start();
  await said(fake, DM, real.ALICE, "Alice", "hi");
  assert.deepEqual(button(fake).hidden, true);
  await said(fake, DM2, real.BOB, "Bob", "hi");
  assert.deepEqual(tip(fake), "Bob");
});

test("old_messages_stop_counting_and_a_timer_checks_while_there_are_ghosts", async () => {
  const fake = await new Builder("ghosted").setting("max_inactive", "86400000").start();
  await said(fake, DM, real.ALICE, "Alice", "hi");
  assert.deepEqual(badge(fake), "1");
  fake.clock_ms += 2 * DAY;
  await fake.tick("expire");
  assert.deepEqual(button(fake).hidden, true);
  // a message older than the limit never counts at all
  fake.clock_ms += DAY;
  const old = fake.clock_ms - 3 * DAY;
  await said_at(fake, DM2, real.BOB, "Bob", "long ago", old, false);
  assert.deepEqual(button(fake).hidden, true);
  fake.assert_clean();
});

test("the_tooltip_counts_past_five_and_can_stay_unnamed", async () => {
  const fake = await makeFake();
  for (const n of range(0, 6)) {
    const room = `discord:@me:13000000000000001${String(n).padStart(2, "0")}`;
    await said(fake, room, `12061664574156390${String(n).padStart(2, "0")}`, `P${n}`, "hi");
  }
  assert.deepEqual(tip(fake), "6 Ghosted Users");
  assert.deepEqual(badge(fake), "6");
  const quiet = await new Builder("ghosted").setting("tooltip_names", false).start();
  await said(quiet, DM, real.ALICE, "Alice", "hi");
  assert.deepEqual(tip(quiet), "1 Ghosted Users");
});

test("badge_and_icon_settings_change_the_button", async () => {
  const fake = await new Builder("ghosted").setting("badge", false).setting("icon", "bell").start();
  await said(fake, DM, real.ALICE, "Alice", "hi");
  const matchedValue2 = asArray(button(fake).badges);
  assert(matchedValue2 == null || isEmpty(matchedValue2));
  assert.deepEqual(button(fake).icon, "bell");
  assert.deepEqual(tip(fake), "Alice");
});

test("the_button_opens_a_list_with_open_and_clear", async () => {
  const fake = await makeFake();
  await said(fake, DM, real.ALICE, "Alice", "hello?");
  await said(fake, DM2, real.BOB, "Bob", "hi");
  await fake.menu("ghosts", "");
  const tree = structuredClone(fake.slots.dialog);
  fake.keep_drawings("ghosted");
  const text = stringify(tree);
  assert(
    includes(text, "Ghosted Users (2)") &&
      includes(text, "Alice") &&
      includes(text, "Bob") &&
      includes(text, "Asked something"),
    `${text}`,
  );
  await fake.click("dialog", `clear.${real.DM_CHANNEL}`, "");
  assert.deepEqual(tip(fake), "Bob");
  assert(includes(stringify(fake.slots.dialog), "Ghosted Users (1)"));
  await fake.click("dialog", "open.1300000000000000010", "");
  assert.deepEqual(must(fake.called_with("discord.open_room").at(-1)).room, DM2);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  await fake.menu("ghosts", "");
  await fake.click("dialog", "clear_all", "");
  assert.deepEqual(button(fake).hidden, true);
  assert(includes(stringify(fake.slots.dialog), "No ghosts here!"));
  await fake.click("dialog", "close", "");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("unghost_from_a_dms_menu", async () => {
  const fake = await makeFake();
  await said(fake, DM, real.ALICE, "Alice", "hi");
  await fake.menu("unghost", DM);
  assert.deepEqual(button(fake).hidden, true);
  assert.deepEqual(must(fake.toasts.at(-1)), "Unghosted");
  await fake.menu("unghost", DM);
  assert(must(fake.toasts.at(-1)).startsWith("Nobody is waiting"));
  // they write again: a ghost again
  await said(fake, DM, real.ALICE, "Alice", "hello??");
  assert.deepEqual(badge(fake), "1");
  fake.assert_clean();
});

test("ghosts_survive_a_restart", async () => {
  const first = await makeFake();
  await said(first, DM, real.ALICE, "Alice", "hi");
  const kept = structuredClone(first.storage.ghosts);
  const second = await new Builder("ghosted").stored("ghosts", kept).start();
  assert.deepEqual(badge(second), "1");
  assert.deepEqual(tip(second), "Alice");
});

test("the_indicator_switch_takes_the_button_away", async () => {
  const fake = await new Builder("ghosted").setting("show_indicator", false).start();
  await said(fake, DM, real.ALICE, "Alice", "hi");
  assert.deepEqual(button(fake).hidden, true);
  const shown = await new Builder("ghosted").start();
  await said(shown, DM, real.ALICE, "Alice", "hi");
  assert.notDeepEqual(button(shown).hidden, true);
});

test("group_dms_are_left_out_when_asked", async () => {
  const fake = await new Builder("ghosted")
    .setting("exclude_groups", true)
    .answer("rooms.get", (asked) =>
      ok({ id: asked.room, name: "Gang", network: "discord", dm: true, group: asked.room === DM2 }),
    )
    .start();
  await said(fake, DM2, real.BOB, "Bob", "hi all");
  assert.deepEqual(button(fake).hidden, true, `a group chat does not count`);
  await said(fake, DM, real.ALICE, "Alice", "hi");
  assert.deepEqual(badge(fake), "1");
  assert.deepEqual(tip(fake), "Alice");
  fake.assert_clean();
});
