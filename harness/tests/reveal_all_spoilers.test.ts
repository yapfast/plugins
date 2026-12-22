import { Builder, isEmpty, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Reveal All Spoilers in the helper: a key-click on a message asks for its spoilers to be uncovered.
const ROOM = "discord:111111111111111111:222222222222222222";
const MSG = "d:333333333333333333";
function reveals(fake: Fake) {
  return fake.calls
    .filter((call) => call.method === "messages.reveal_spoilers")
    .map((call) => structuredClone(call.payload));
}

test("ctrl_click_uncovers_that_message_only", async () => {
  const fake = await new Builder("reveal-all-spoilers").start();
  await fake.message_click(ROOM, MSG, 1, false, ["ctrl"]);
  assert.deepEqual(reveals(fake), [{ room: ROOM, message: MSG }]);
  fake.assert_clean();
});

test("ctrl_shift_click_uncovers_the_whole_conversation", async () => {
  const fake = await new Builder("reveal-all-spoilers").start();
  await fake.message_click(ROOM, MSG, 1, true, ["ctrl", "shift"]);
  assert.deepEqual(reveals(fake), [{ room: ROOM }]);
});

test("plain_and_other_keys_do_nothing", async () => {
  const fake = await new Builder("reveal-all-spoilers").start();
  await fake.message_click(ROOM, MSG, 1, false, []);
  await fake.message_click(ROOM, MSG, 1, false, ["shift"]);
  await fake.message_click(ROOM, MSG, 1, false, ["alt"]);
  await fake.message_click(ROOM, MSG, 1, false, ["ctrl", "alt"]);
  await fake.message_click(ROOM, MSG, 2, false, []);
  assert(isEmpty(reveals(fake)));
  fake.assert_clean();
});

test("the_key_setting_picks_the_key", async () => {
  const fake = await new Builder("reveal-all-spoilers").setting("key", "alt").start();
  await fake.message_click(ROOM, MSG, 1, false, ["ctrl"]);
  assert(isEmpty(reveals(fake)));
  await fake.message_click(ROOM, MSG, 1, false, ["alt"]);
  assert.deepEqual(size(reveals(fake)), 1);
});

test("the_conversation_reach_can_go", async () => {
  const fake = await new Builder("reveal-all-spoilers").setting("chat", false).start();
  await fake.message_click(ROOM, MSG, 1, false, ["ctrl", "shift"]);
  assert.deepEqual(reveals(fake), [{ room: ROOM, message: MSG }]);
});

test("a_double_click_works_only_when_asked", async () => {
  let fake = await new Builder("reveal-all-spoilers").start();
  await fake.message_click(ROOM, MSG, 2, false, []);
  assert(isEmpty(reveals(fake)));
  fake = await new Builder("reveal-all-spoilers").setting("double", true).start();
  await fake.message_click(ROOM, MSG, 2, false, []);
  assert.deepEqual(reveals(fake), [{ room: ROOM, message: MSG }]);
  fake.assert_clean();
});
