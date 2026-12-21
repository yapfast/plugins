import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";

test("restores_once_and_only_remembers_a_manual_selection", async () => {
  const saved = "discord:1:2";
  const fake = await new Builder("keep-current-channel")
    .stored("previous_room", saved)
    .answer("discord.open_room", () => ok(true))
    .start();
  await fake.event("account_ready", null, null, false, {});
  assert.deepEqual(fake.called_with("discord.open_room"), [{ room: saved }]);
  await fake.event("room_selected", "discord:1:3", null, false, { start: true });
  assert.equal(fake.storage.previous_room, saved);
  await fake.select_room("discord:1:4");
  assert.equal(fake.storage.previous_room, "discord:1:4");
  fake.assert_clean();
});
