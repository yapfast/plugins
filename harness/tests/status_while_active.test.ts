import { Builder, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// Status While Active in the helper: joining a call changes the status,
// leaving puts back the one you had.
test("the_status_follows_the_call", async () => {
  const fake = await new Builder("status-while-active")
    .answer("account.me", () => ok({ id: "1", name: "me", status: "idle" }))
    .start();
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:9",
    name: "Lounge",
    phase: "connected",
    people: [],
  });
  assert.deepEqual(fake.last("discord.set_status"), { status: "dnd" });
  assert.deepEqual(fake.storage.saved, "idle");
  fake.clear();
  await fake.event("voice_state", null, null, true, {
    room: "discord:1:9",
    name: "Lounge",
    phase: "connected",
    people: [{ id: "2" }],
  });
  assert(isEmpty(fake.called_with("discord.set_status")), `once per call`);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert.deepEqual(fake.last("discord.set_status"), { status: "idle" });
  assert(fake.storage.saved == null);
  fake.assert_clean();
});
