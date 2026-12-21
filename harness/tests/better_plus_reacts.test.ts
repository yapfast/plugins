import { Builder, asObject, includes, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Plus Reacts in the helper: +emoji reacts and stops the message.
function message(id, own) {
  return { id: id, room: "discord:1:2", body: "x", at: 1, author: { id: "9", name: "a", own: own } };
}

async function start() {
  const fake = await new Builder("better-plus-reacts")
    .answer("messages.history", () => ok([message("d:1", false), message("d:2", true), message("d:3", false)]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  return fake;
}

test("plus_emoji_reacts_and_blocks_the_send", async () => {
  const fake = await start();
  let outcome = await fake.send("discord:1:2", "+😀");
  await fake.settle();
  await fake.settle();
  assert(typeof outcome?.block?.reason === "string", `${outcome}`);
  const react = fake.last("messages.react");
  assert.deepEqual(react.message, "d:3");
  assert.deepEqual(react.emoji, "😀");
  assert(isEmpty(fake.called_with("composer.set_draft")), `a send is no gesture: the box is left alone`);
  assert(
    fake.toasts.some((toast) => includes(toast, "😀")),
    `${inspect(fake.toasts)}`,
  );
  outcome = await fake.send("discord:1:2", "+++<:cat:42>");
  await fake.settle();
  assert(asObject(outcome?.block) != null);
  assert.deepEqual(fake.last("messages.react").message, "d:1");
  assert.deepEqual(fake.last("messages.react").emoji, "cat:42");
  fake.assert_clean();
  fake.keep_drawings("better-plus-reacts");
});

test("new_messages_count_and_ordinary_text_goes_through", async () => {
  const fake = await start();
  await fake.event("message_create", "discord:1:2", "7", false, message("d:4", false));
  await fake.send("discord:1:2", "++😀");
  await fake.settle();
  assert.deepEqual(fake.last("messages.react").message, "d:3");
  assert.deepEqual(await fake.send("discord:1:2", "+1"), "unchanged");
  assert.deepEqual(await fake.send("discord:1:2", "hello +😀"), "unchanged");
});

test("own_messages_can_be_skipped_and_too_far_is_refused", async () => {
  const fake = await new Builder("better-plus-reacts")
    .answer("messages.history", () => ok([message("d:1", false), message("d:2", true)]))
    .setting("own", false)
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.send("discord:1:2", "+😀");
  await fake.settle();
  assert.deepEqual(fake.last("messages.react").message, "d:1");
  fake.clear();
  const outcome = await fake.send("discord:1:2", "++😀");
  await fake.settle();
  assert(asObject(outcome?.block) != null);
  assert(isEmpty(fake.called_with("messages.react")));
});
