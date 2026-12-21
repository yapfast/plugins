import { Builder, asString, isEmpty, must, ok, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Auto Jump To Message in the helper: a mention while Yapfast is away puts
// up an offer that names its conversation, and nothing else does; a click on
// the offer shows the message.
function said(id, room, body, mentions_me) {
  return {
    id: id,
    room: room,
    body: body,
    at: 1_767_225_600_000,
    mentions_me: mentions_me,
    author: { id: "42", name: "ada", display_name: "Ada" },
  };
}

test("a_mention_in_front_is_a_toast_and_away_is_yapfasts_own", async () => {
  const fake = await new Builder("auto-jump-to-message")
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "general", network: "discord", server: "1" }))
    .start();
  assert.deepEqual(fake.last("timers.every").tag, "mutes");
  await fake.event("message_create", "discord:1:2", "42", false, said("d:1", "discord:1:2", "hi @you", true));
  let toast = fake.last("ui.toast");
  assert.deepEqual(toast.room, "discord:1:2");
  assert.deepEqual(toast.text, "Ada in #general: hi @you");
  assert(must(asString(toast.id)).startsWith("jump-"));
  // Away, Yapfast's own desktop notification tells the person: nothing from here.
  await fake.event("app_focus", null, null, false, { focused: false });
  await fake.event("message_create", "discord:1:5", "42", false, said("d:2", "discord:1:5", "hi @you", true));
  assert.deepEqual(size(fake.called_with("ui.toast")), 1, `away: Yapfast's own notification`);
  assert(isEmpty(fake.called_with("notify.send")), `this port sends no system notification`);
  await fake.change({ when_away: true });
  await fake.event("message_create", "discord:1:5", "42", false, said("d:2b", "discord:1:5", "hi @you", true));
  assert.deepEqual(size(fake.called_with("ui.toast")), 2, `asked for, away offers too`);
  await fake.change({ when_away: false });
  await fake.event("app_focus", null, null, false, { focused: true });
  await fake.event("message_create", "discord:1:2", "42", false, said("d:3", "discord:1:2", "again", true));
  assert.deepEqual(size(fake.called_with("ui.toast")), 2, `the conversation waits a moment`);
  await fake.event("message_create", "discord:1:4", "42", false, said("d:4", "discord:1:4", "no ping", false));
  assert.deepEqual(size(fake.called_with("ui.toast")), 2, `not a mention`);
  await fake.event("room_selected", "discord:1:7", null, true, {});
  await fake.event("message_create", "discord:1:7", "42", false, said("d:6", "discord:1:7", "here", true));
  assert.deepEqual(size(fake.called_with("ui.toast")), 2, `already open`);
  await fake.change({ preview: false });
  await fake.event("message_create", "discord:@me:9", "42", false, said("d:5", "discord:@me:9", "secret", false));
  toast = fake.last("ui.toast");
  assert.deepEqual(toast, { text: "New message from Ada.", room: "discord:@me:9", id: toast.id, icon: "message" });
  const first = must(asString(fake.called_with("ui.toast")[0]?.id));
  await fake.input({ kind: "clicked", from: "toast", id: first });
  assert.deepEqual(fake.last("messages.jump_to"), { room: "discord:1:2", message: "d:1" });
  await fake.change({ jump: false });
  await fake.input({ kind: "clicked", from: "toast", id: toast.id });
  assert.deepEqual(
    size(fake.called_with("messages.jump_to")),
    1,
    `without Show the message itself, only the conversation opens`,
  );
  fake.keep_drawings("auto-jump-to-message");
  fake.assert_clean();
});
