import { Builder, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// Sed Enhanced in the helper: s/find/replace/ edits the last message it saw
// of yours, deletes when nothing is left, and edits the one replied to.
function mine(id, body) {
  // `at` follows the id (d:1 is older than d:2): the plugin sorts a history page by time.
  const at = Number(id.replace(/^d:/, "")) ?? 1;
  return { id: id, room: "discord:1:2", body: body, at: at, author: { id: "7", name: "me", own: true } };
}

test("an_expression_edits_your_last_message", async () => {
  const fake = await new Builder("sed-enhanced")
    .answer("messages.history", () => ok([mine("d:2", "teh cat"), mine("d:1", "older")]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  let out = await fake.send("discord:1:2", "s/teh/the/");
  assert.deepEqual(out?.block?.reason, "Edited your message");
  assert.deepEqual(fake.last("messages.edit"), { room: "discord:1:2", message: "d:2", body: "the cat" });
  assert.deepEqual(await fake.send("discord:1:2", "just chatting"), "unchanged");
  await fake.event("message_create", "discord:1:2", "7", true, mine("d:3", "aaa"));
  await fake.send("discord:1:2", "s/a/b/g");
  assert.deepEqual(fake.last("messages.edit").body, "bbb");
  out = await fake.send("discord:1:2", "s/bbb//");
  assert.deepEqual(out?.block?.reason, "Deleted your message");
  assert.deepEqual(fake.last("messages.delete"), { room: "discord:1:2", message: "d:3" });
  const reply = await fake.hook("message_pre_send", {
    draft: { room: "discord:1:2", body: "s/older/newer/", reply_to: "d:1", attachments: [] },
  });
  assert.deepEqual(reply?.block?.reason, "Edited your message");
  assert.deepEqual(fake.last("messages.edit").message, "d:1");
  const note = await fake.command("sed", { expression: "s/cat/dog/" });
  assert.deepEqual(note.notice?.text, "Edited your message");
  fake.assert_clean();
});

test("substitutions_use_the_last_revision_and_javascript_capture_syntax", async () => {
  const room = "discord:1:2";
  for (const [expression, expected] of [
    ["s/old//", " revised"],
    ["s/(old)/$1!/r", "old! revised"],
    ["s/old/[$&]$$/rg", "[old]$ revised"],
  ] as const) {
    const f = await new Builder("sed-enhanced").answer("messages.history", () => ok([])).start();
    await f.event("room_selected", room, null, true, { id: room, name: "general" });
    for (const [event, text] of [
      ["message_create", "old"],
      ["message_update", "old revised"],
    ] as const) {
      await f.event(event, room, "7", true, {
        id: "d:1",
        room: room,
        body: text,
        body_raw: text,
        at: 1,
        author: { id: "7", name: "me", own: true },
      });
    }
    await f.send(room, expression);
    assert(isEmpty(f.called_with("messages.delete")));
    assert.deepEqual(f.last("messages.edit").body, expected);
  }
});

test("a Unicode substitution edits one complete emoji", async () => {
  const fake = await new Builder("sed-enhanced").answer("messages.history", () => ok([mine("d:2", "👍")])).start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.send("discord:1:2", "s/^.$/yes/ru");
  assert.equal(fake.last("messages.edit").body, "yes");
});
