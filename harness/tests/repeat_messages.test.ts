import { Builder, asString, denied, includes, isEmpty, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Repeat Messages in the helper: the menu rows send the text again, or reply.
function message() {
  return {
    id: "d:55",
    room: "discord:1:2",
    body: "hello there",
    at: 1,
    author: { id: "9", name: "ada" },
    attachments: [{ id: "3", name: "cat.png", bytes: 1, media: "discord://x" }],
  };
}

async function start() {
  const fake = await new Builder("repeat-messages").answer("messages.get", () => ok(message())).start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  return fake;
}

test("repeat_sends_the_same_text", async () => {
  const fake = await start();
  await fake.menu("repeat", "d:55");
  assert.deepEqual(fake.last("messages.get").room, "discord:1:2");
  assert.deepEqual(fake.last("messages.send").body, "hello there\nAttachments:\n - cat.png");
  fake.assert_clean();
});

test("reply_sets_the_reply_and_leaves_the_text_in_the_box", async () => {
  const fake = await start();
  await fake.menu("reply", "d:55");
  assert.deepEqual(fake.last("discord.start_reply").message, "d:55");
  assert(must(asString(fake.last("composer.insert").text)).startsWith("hello there"));
  assert(isEmpty(fake.called_with("messages.send")));
});

test("attachments_can_be_left_out_and_a_gone_message_says_so", async () => {
  const fake = await new Builder("repeat-messages")
    .answer("messages.get", () => ok(message()))
    .setting("attachments", false)
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.menu("repeat", "d:55");
  assert.deepEqual(fake.last("messages.send").body, "hello there");
  const gone = await new Builder("repeat-messages").answer("messages.get", () => denied("no such message")).start();
  await gone.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await gone.menu("repeat", "d:404");
  assert(isEmpty(gone.called_with("messages.send")));
  assert(
    gone.toasts.some((toast) => includes(toast, "no such message")),
    `the host's own reason: ${inspect(gone.toasts)}`,
  );
  gone.keep_drawings("repeat-messages");
  const missing = await new Builder("repeat-messages").answer("messages.get", () => ok(null)).start();
  await missing.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await missing.menu("repeat", "d:405");
  assert(
    missing.toasts.some((toast) => includes(toast, "isn't available")),
    `${inspect(missing.toasts)}`,
  );
});
