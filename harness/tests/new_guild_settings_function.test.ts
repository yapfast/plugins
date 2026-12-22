import { Builder, includes, isEmpty, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// New Server Settings, function pass: `server_join` (server as `discord:<guild>`) and the
// server menu target mute the server the way `discord.set_mute` takes it.
test("a_joined_server_is_muted_by_its_prefixed_id", async () => {
  const fake = await new Builder("new-guild-settings").start();
  await fake.event("server_join", null, null, false, real.server_join(real.GUILD, "Cool Server"));
  assert.deepEqual(fake.last("discord.set_mute"), { room: real.server_id(real.GUILD), muting: "always" });
  assert(
    fake.called_with("ui.toast").some((t) => includes(stringify(t), "Muted Cool Server")),
    `${inspect(fake.methods())}`,
  );
  await fake.change({ mute: "hour", toast: false });
  fake.clear();
  await fake.event("server_join", null, null, false, real.server_join(real.GUILD, "Cool Server"));
  assert.deepEqual(fake.last("discord.set_mute").muting, { minutes: 60 });
  assert(isEmpty(fake.called_with("ui.toast")));
  await fake.change({ mute: "day" });
  await fake.event("server_join", null, null, false, real.server_join(real.GUILD, "x"));
  assert.deepEqual(fake.last("discord.set_mute").muting, { minutes: 1440 });
  fake.assert_clean();
});

test("never_mutes_nothing_and_the_menu_row_applies", async () => {
  const fake = await new Builder("new-guild-settings").setting("mute", "off").start();
  await fake.event("server_join", null, null, false, real.server_join(real.GUILD, "S"));
  assert(isEmpty(fake.called_with("discord.set_mute")));
  await fake.menu("apply", real.menu_server(real.GUILD));
  assert(isEmpty(fake.called_with("discord.set_mute")));
  await fake.change({ mute: "always" });
  await fake.menu("apply", real.menu_server(real.GUILD));
  assert.deepEqual(fake.last("discord.set_mute"), { room: real.server_id(real.GUILD), muting: "always" });
  // A server leaving is not a join.
  fake.clear();
  await fake.event("server_remove", null, null, false, real.server_join(real.GUILD, "S"));
  assert(isEmpty(fake.called_with("discord.set_mute")));
});
