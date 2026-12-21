import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Message Click Actions in the helper: a click or double-click with the keys held does what the settings say.
const ROOM = "discord:111111111111111111:222222222222222222";
const MSG = "d:333333333333333333";
function message(pinned) {
  return {
    id: MSG,
    room: ROOM,
    body: "hello\nthere",
    body_raw: "hello <@444>\nthere",
    at: 1,
    pinned: pinned,
    author: { id: "444444444444444444", name: "ann", own: false },
  };
}

async function makeFake(settings) {
  let builder = new Builder("message-click-actions").running_clock().answer("messages.get", () => ok(message(false)));
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  const fake = await builder.start();
  await fake.event("room_selected", ROOM, null, true, {});
  fake.clear();
  return fake;
}

async function clicked(fake: Fake, clicks, own, keys) {
  await fake.message_click(ROOM, MSG, clicks, own, keys);
}

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await new Builder("message-click-actions").start();
  assert(Object.hasOwn(fake.slots, "settings.page"));
  fake.keep_drawings("message-click-actions");
  fake.assert_clean();
});

test("double_click_edits_your_message_and_replies_to_others", async () => {
  const fake = await makeFake([]);
  await clicked(fake, 2, true, []);
  assert.deepEqual(fake.last("discord.start_edit"), { room: ROOM, message: MSG });
  assert(isEmpty(fake.called_with("discord.start_reply")));
  await clicked(fake, 2, false, []);
  assert.deepEqual(fake.last("discord.start_reply"), { room: ROOM, message: MSG });
  assert.deepEqual(size(fake.called_with("discord.start_edit")), 1);
  fake.assert_clean();
});

test("keys_must_match_exactly_and_a_plain_click_does_nothing", async () => {
  const fake = await makeFake([]);
  await clicked(fake, 1, false, []);
  await clicked(fake, 2, false, ["shift"]);
  await clicked(fake, 2, false, ["ctrl"]);
  await clicked(fake, 1, false, ["alt"]);
  // the default click action is none
  assert(
    fake.calls.every((call) => call.method.startsWith("app.") || call.method.startsWith("settings.")),
    `${inspect(fake.methods())}`,
  );
  fake.assert_clean();
});

test("the_double_click_keys_move", async () => {
  const fake = await makeFake([["double_click_modifier", "shift"]]);
  await clicked(fake, 2, false, []);
  assert(isEmpty(fake.called_with("discord.start_reply")));
  await clicked(fake, 2, false, ["shift"]);
  assert.deepEqual(size(fake.called_with("discord.start_reply")), 1);
});

test("double_click_actions_can_be_turned_off_or_swapped", async () => {
  const fake = await makeFake([
    ["double_click_action", "none"],
    ["double_click_others_action", "pin"],
  ]);
  await clicked(fake, 2, true, []);
  assert(isEmpty(fake.called_with("discord.start_edit")));
  await clicked(fake, 2, false, []);
  await fake.finish("messages.pin", ok(true));
  assert.deepEqual(fake.last("messages.pin"), { room: ROOM, message: MSG, pinned: true });
});

test("edit_leaves_others_messages_alone", async () => {
  const fake = await makeFake([["double_click_others_action", "edit"]]);
  await clicked(fake, 2, false, []);
  assert(isEmpty(fake.called_with("discord.start_edit")));
});

test("edit_reply_picks_by_owner", async () => {
  const fake = await makeFake([
    ["double_click_action", "edit_reply"],
    ["double_click_others_action", "edit_reply"],
  ]);
  await clicked(fake, 2, true, []);
  await clicked(fake, 2, false, []);
  assert.deepEqual(size(fake.called_with("discord.start_edit")), 1);
  assert.deepEqual(size(fake.called_with("discord.start_reply")), 1);
});

test("a_click_with_keys_held_runs_at_once_when_no_double_click_shares_them", async () => {
  const fake = await makeFake([
    ["single_click_others_action", "copy_id"],
    ["single_click_others_modifier", "alt"],
  ]);
  await clicked(fake, 1, false, ["alt"]);
  assert.deepEqual(fake.last("clipboard.write"), { text: "333333333333333333" });
  assert.deepEqual(fake.toasts, ["Message ID copied"]);
});

test("delete_goes_at_once_and_says_so", async () => {
  const fake = await makeFake([
    ["single_click_action", "delete"],
    ["single_click_modifier", "shift"],
  ]);
  await clicked(fake, 1, true, ["shift"]);
  assert.deepEqual(fake.last("messages.delete"), { room: ROOM, message: MSG });
  assert.deepEqual(fake.toasts, ["Message deleted"]);
});

test("the_page_warns_while_a_click_deletes", async () => {
  let fake = await makeFake([]);
  const before = words(fake.slots["settings.page"]);
  assert(!includes(before, "goes at once"));
  fake = await makeFake([["double_click_others_action", "delete"]]);
  await fake.change({ double_click_others_action: "delete" });
  assert(includes(words(fake.slots["settings.page"]), "goes at once"), `${words(fake.slots["settings.page"])}`);
  fake.keep_drawings("message-click-actions-delete-warning");
});

test("toasts_can_be_turned_off", async () => {
  const fake = await makeFake([
    ["single_click_action", "copy_link"],
    ["single_click_modifier", "alt"],
    ["toasts", false],
  ]);
  await clicked(fake, 1, true, ["alt"]);
  assert.deepEqual(fake.last("clipboard.write"), {
    text: "https://discord.com/channels/111111111111111111/222222222222222222/333333333333333333",
  });
  assert(isEmpty(fake.toasts));
});

test("copies_read_the_message", async () => {
  const fake = await makeFake([
    ["single_click_others_action", "copy_text"],
    ["single_click_others_modifier", "alt"],
  ]);
  await clicked(fake, 1, false, ["alt"]);
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: MSG });
  assert.deepEqual(fake.last("clipboard.write"), { text: "hello\nthere" });
  await fake.change({ single_click_others_action: "copy_raw" });
  await clicked(fake, 1, false, ["alt"]);
  assert.deepEqual(fake.last("clipboard.write"), { text: "hello <@444>\nthere" });
  await fake.change({ single_click_others_action: "copy_user_id" });
  await clicked(fake, 1, false, ["alt"]);
  assert.deepEqual(fake.last("clipboard.write"), { text: "444444444444444444" });
  assert.deepEqual(fake.toasts, ["Text copied", "Raw text copied", "User ID copied"]);
});

test("pin_toggles_by_what_the_message_is", async () => {
  const fake = await makeFake([
    ["single_click_others_action", "pin"],
    ["single_click_others_modifier", "ctrl+alt"],
  ]);
  await clicked(fake, 1, false, ["ctrl", "alt"]);
  assert.deepEqual(fake.last("messages.pin"), { room: ROOM, message: MSG, pinned: true });
  await fake.finish("messages.pin", ok(true));
  assert.deepEqual(fake.toasts, ["Message pinned"]);
});

test("pin_unpins_a_pinned_message", async () => {
  const fake = await new Builder("message-click-actions")
    .answer("messages.get", () => ok(message(true)))
    .setting("single_click_others_action", "pin")
    .setting("single_click_others_modifier", "ctrl+alt")
    .start();
  await fake.message_click(ROOM, MSG, 1, false, ["ctrl", "alt"]);
  assert.deepEqual(fake.last("messages.pin"), { room: ROOM, message: MSG, pinned: false });
  await fake.finish("messages.pin", ok(true));
  assert.deepEqual(fake.toasts, ["Message unpinned"]);
});

test("a_failed_pin_is_quiet", async () => {
  const fake = await makeFake([
    ["single_click_others_action", "pin"],
    ["single_click_others_modifier", "ctrl+alt"],
  ]);
  await clicked(fake, 1, false, ["ctrl", "alt"]);
  await fake.finish("messages.pin", denied("no"));
  assert(isEmpty(fake.toasts));
  fake.assert_clean();
});

test("quote_writes_the_lines_and_replies", async () => {
  const fake = await makeFake([
    ["single_click_others_action", "quote"],
    ["single_click_others_modifier", "shift"],
  ]);
  await clicked(fake, 1, false, ["shift"]);
  assert.deepEqual(fake.last("composer.insert"), { room: ROOM, text: "> hello\n> there\n" });
  assert.deepEqual(fake.last("discord.start_reply"), { room: ROOM, message: MSG });
  await fake.change({ quote_with_reply: false });
  fake.clear();
  await clicked(fake, 1, false, ["shift"]);
  assert(isEmpty(fake.called_with("discord.start_reply")));
  assert.deepEqual(size(fake.called_with("composer.insert")), 1);
});

test("react_toggles_the_first_emoji_and_adds_the_rest_a_pause_apart", async () => {
  const fake = await makeFake([
    ["double_click_action", "react"],
    ["react_emoji", "<:pog:123>"],
    ["add_additional_reacts", true],
    ["additional_react_emojis", "👍, 🔥 <:pog:123>"],
  ]);
  await clicked(fake, 2, true, []);
  assert.deepEqual(fake.called_with("messages.react"), [{ room: ROOM, message: MSG, emoji: "pog:123" }]);
  await fake.tick("react");
  assert.deepEqual(fake.last("messages.react"), { room: ROOM, message: MSG, emoji: "👍", add: true });
  await fake.tick("react");
  assert.deepEqual(fake.last("messages.react"), { room: ROOM, message: MSG, emoji: "🔥", add: true });
  assert.deepEqual(size(fake.called_with("messages.react")), 3);
  fake.assert_clean();
});

test("the_extra_emoji_stay_off_until_asked", async () => {
  const fake = await makeFake([
    ["double_click_action", "react"],
    ["additional_react_emojis", "👍"],
  ]);
  await clicked(fake, 2, true, []);
  assert.deepEqual(fake.called_with("messages.react"), [{ room: ROOM, message: MSG, emoji: "💀" }]);
  await fake.tick("react");
  assert.deepEqual(size(fake.called_with("messages.react")), 1);
});

test("rows_map_more_clicks_and_win_over_the_settings", async () => {
  const extra = [
    { clicks: "double", keys: "ctrl+alt", whose: "any", action: "copy_link", on: true },
    { clicks: "double", keys: "none", whose: "own", action: "copy_id", on: true },
    { clicks: "double", keys: "shift", whose: "others", action: "pin", on: false },
  ];
  const fake = await makeFake([["extra", extra]]);
  await clicked(fake, 2, false, ["ctrl", "alt"]);
  assert(must(asString(fake.last("clipboard.write").text)).endsWith("/333333333333333333"));
  await clicked(fake, 2, true, []);
  assert.deepEqual(fake.last("clipboard.write"), { text: "333333333333333333" });
  assert(isEmpty(fake.called_with("discord.start_edit")), `the row beat the setting`);
  await clicked(fake, 2, false, ["shift"]);
  assert(isEmpty(fake.called_with("messages.pin")), `an off row does nothing`);
});

test("a_click_waits_for_a_double_click_on_the_same_keys_and_gives_way_to_it", async () => {
  const extra = [
    { clicks: "single", keys: "alt", whose: "any", action: "copy_id", on: true },
    { clicks: "double", keys: "alt", whose: "any", action: "copy_link", on: true },
  ];
  const fake = await makeFake([["extra", extra]]);
  // a click alone: the timer decides
  await clicked(fake, 1, false, ["alt"]);
  assert(isEmpty(fake.called_with("clipboard.write")));
  await fake.tick("click:1");
  assert.deepEqual(size(fake.called_with("clipboard.write")), 1);
  // a double-click as the window sends it: 1, 2, 1
  fake.clear();
  await clicked(fake, 1, false, ["alt"]);
  await clicked(fake, 2, false, ["alt"]);
  await clicked(fake, 1, false, ["alt"]);
  await fake.tick("click:2");
  await fake.tick("click:3");
  const writes = fake.called_with("clipboard.write");
  assert.deepEqual(size(writes), 1, `${inspect(writes)}`);
  assert(must(asString(writes[0]?.text)).startsWith("https://discord.com/channels/"));
});

test("a_stale_timer_does_nothing", async () => {
  const fake = await makeFake([]);
  fake.clear();
  await fake.tick("click:99");
  await fake.tick("react");
  assert.deepEqual(fake.methods(), []);
  fake.assert_clean();
});

test("direct_messages_can_be_left_out", async () => {
  const dm = "discord:@me:555555555555555555";
  const fake = await makeFake([]);
  await fake.message_click(dm, MSG, 2, false, []);
  assert.deepEqual(size(fake.called_with("discord.start_reply")), 1);
  await fake.change({ disable_in_dms: true });
  await fake.message_click(dm, MSG, 2, false, []);
  assert.deepEqual(size(fake.called_with("discord.start_reply")), 1);
  await fake.message_click(ROOM, MSG, 2, false, []);
  assert.deepEqual(size(fake.called_with("discord.start_reply")), 2);
});

test("the_keybind_clears_the_message_box", async () => {
  const fake = await makeFake([]);
  await fake.input({ kind: "keybind", action: "clear_draft" });
  assert.deepEqual(fake.last("composer.set_draft"), { room: ROOM, body: "" });
});

test("an_unknown_setting_value_does_nothing", async () => {
  const fake = await makeFake([["double_click_action", "fly"]]);
  await clicked(fake, 2, true, []);
  assert(isEmpty(fake.called_with("discord.start_edit")));
  fake.assert_clean();
});

test("only_four_extra_emoji_are_sent", async () => {
  const fake = await makeFake([
    ["double_click_action", "react"],
    ["react_emoji", "💀"],
    ["add_additional_reacts", true],
    ["additional_react_emojis", "a:1 b:2 c:3 d:4 e:5 f:6"],
  ]);
  await clicked(fake, 2, true, []);
  for (const _ of range(0, 8)) {
    await fake.tick("react");
  }
  assert.deepEqual(size(fake.called_with("messages.react")), 5);
  fake.assert_clean();
});
