import { Builder, asString, includes, isEmpty, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Husk, function pass: the exact `messages.react` payload for real item ids and rooms.
test("the_react_call_carries_name_colon_id_and_the_item", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("husk").start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  await fake.click("message.actions", "react", real.message_id(real.MESSAGE));
  // The host wants `name:id` (never `<:name:id>` or `:name:`).
  assert.deepEqual(fake.last("messages.react"), {
    room: room,
    message: "d:1400000000000000001",
    emoji: "husk:1026532993923293184",
    add: true,
  });
  await fake.menu("husk", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").message, "d:1400000000000000001");
  const emoji = must(asString(fake.last("messages.react").emoji));
  assert(!includes(emoji, "<") && !emoji.startsWith(":"), `${emoji}`);
});

test("a_dm_room_and_a_plain_emoji", async () => {
  const dm = real.dm_room(real.DM_CHANNEL);
  let fake = await new Builder("husk").setting("emoji_name", "🗿").setting("emoji_id", "").start();
  await fake.event("room_selected", dm, null, false, real.room_view(dm, "Bob"));
  await fake.menu("husk", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react"), { room: dm, message: "d:1400000000000000001", emoji: "🗿", add: true });
  // find_in_server in a DM: no server to look in, falls back to the id from settings.
  fake = await new Builder("husk").start();
  await fake.event("room_selected", dm, null, false, real.room_view(dm, "Bob"));
  await fake.menu("husk", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, "husk:1026532993923293184");
  assert(isEmpty(fake.called_with("servers.details")));
});

test("find_in_server_uses_the_bare_guild_and_the_servers_own_id", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("husk")
    .answer("servers.details", () =>
      ok({
        roles: [],
        stickers: [],
        permissions: "0",
        emojis: [{ id: "999", name: "husk", animated: false, url: "u", available: true }],
      }),
    )
    .start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  assert.deepEqual(
    fake.last("servers.details"),
    { server: real.GUILD },
    `bare guild, which \`servers.details\` accepts`,
  );
  await fake.menu("husk", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, "husk:999");
  await fake.change({ find_in_server: false });
  await fake.menu("husk", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, "husk:1026532993923293184");
});

test("started_after_the_room_was_opened", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const selected = structuredClone(room);
  const fake = await new Builder("husk")
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await fake.click("message.actions", "react", real.message_id(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").room, room);
});
