import { Builder, asObject, denied, includes, isEmpty, pending, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Message Burst in the helper: a quick follow-up becomes an edit of your last message.
function message(id, body, own, at) {
  return { id: id, room: "discord:1:2", body: body, at: at, author: { id: "7", name: "me", own: own } };
}

function with_file(id, at) {
  const m: Record<string, any> = message(id, "look", true, at);
  m.attachments = [{ id: "a1", name: "cat.png", bytes: 1200, media: "discord://a1" }];
  return m;
}

const NOW = 1_767_225_600_000;
test("a_follow_up_is_merged", async () => {
  const fake = await new Builder("message-burst").start();
  assert.deepEqual(await fake.send("discord:1:2", "first"), "unchanged", `nothing before it`);
  await fake.event("message_create", "discord:1:2", "7", true, message("m1", "first", true, NOW - 1_000));
  const out = await fake.send("discord:1:2", "second");
  assert(typeof out?.block?.reason === "string", `${out}`);
  assert.deepEqual(fake.last("messages.edit"), { room: "discord:1:2", message: "m1", body: "first\nsecond" });
  const again = await fake.send("discord:1:2", "third");
  assert(asObject(again.block) != null, `${again} ${inspect(fake.logs)}`);
  assert.deepEqual(fake.last("messages.edit").body, "first\nsecond\nthird");
  fake.assert_clean();
});

test("someone_else_speaking_or_time_passing_stops_it", async () => {
  const fake = await new Builder("message-burst").start();
  await fake.event("message_create", "discord:1:2", "7", true, message("m1", "first", true, NOW - 5_000));
  await fake.event("message_create", "discord:1:2", "8", false, message("m2", "hello", false, NOW - 4_000));
  assert.deepEqual(await fake.send("discord:1:2", "second"), "unchanged");
  await fake.event("message_create", "discord:1:2", "7", true, message("m3", "mine", true, NOW - 120_000));
  assert.deepEqual(await fake.send("discord:1:2", "late"), "unchanged", `outside the window`);
  assert(isEmpty(fake.called_with("messages.edit")));
});

test("a_refused_edit_lets_the_message_go_and_a_late_failure_sends_it", async () => {
  let fake = await new Builder("message-burst").answer("messages.edit", () => denied("five in ten seconds")).start();
  await fake.event("message_create", "discord:1:2", "7", true, message("m1", "first", true, NOW - 1_000));
  assert.deepEqual(await fake.send("discord:1:2", "second"), "unchanged", `refused at once: sent as it is`);
  fake = await new Builder("message-burst").answer("messages.edit", () => pending("e")).start();
  await fake.event("message_create", "discord:1:2", "7", true, message("m1", "first", true, NOW - 1_000));
  assert(asObject((await fake.send("discord:1:2", "second"))?.block) != null);
  await fake.finish("messages.edit", denied("the message is gone"));
  await fake.settle();
  assert.deepEqual(fake.last("messages.send"), { room: "discord:1:2", body: "second" });
  assert(fake.toasts.some((t) => includes(t, "on its own")));
});

test("a_message_with_a_file_is_left_alone_unless_asked", async () => {
  let fake = await new Builder("message-burst").start();
  await fake.event("message_create", "discord:1:2", "7", true, with_file("m1", NOW - 1_000));
  assert.deepEqual(await fake.send("discord:1:2", "second"), "unchanged");
  fake = await new Builder("message-burst").setting("attachments", true).setting("toast", true).start();
  await fake.event("message_create", "discord:1:2", "7", true, with_file("m1", NOW - 1_000));
  assert(asObject((await fake.send("discord:1:2", "second"))?.block) != null);
  fake.keep_drawings("message-burst");
  fake.assert_clean();
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("message-burst").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"Merging"'), `${page}`);
  fake.keep_drawings("message-burst-settings");
});
