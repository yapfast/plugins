import { Builder, includes, isEmpty, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// New Server Settings in the helper: a joined server is muted.
test("a_new_server_is_muted", async () => {
  const fake = await new Builder("new-guild-settings").start();
  await fake.event("server_join", null, null, true, { server: "111", name: "Frogs" });
  assert.deepEqual(fake.last("discord.set_mute"), { room: "111", muting: "always" });
  assert(fake.toasts.some((t) => includes(t, "Frogs")));
  fake.keep_drawings("new-guild-settings");
  // The server's menu row mutes a server already joined, the same way.
  await fake.menu("apply", "discord:222");
  assert.deepEqual(fake.last("discord.set_mute"), { room: "discord:222", muting: "always" });
  assert.deepEqual(size(fake.called_with("discord.set_mute")), 2);
  fake.assert_clean();
});

test("it_can_mute_for_a_while_or_not_at_all", async () => {
  let fake = await new Builder("new-guild-settings").setting("mute", "hour").start();
  await fake.event("server_join", null, null, true, { server: "1", name: "A" });
  assert.deepEqual(fake.last("discord.set_mute").muting, { minutes: 60 });
  fake = await new Builder("new-guild-settings").setting("mute", "off").start();
  await fake.event("server_join", null, null, true, { server: "1", name: "A" });
  assert(isEmpty(fake.called_with("discord.set_mute")));
});
