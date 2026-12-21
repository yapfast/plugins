import { Builder, asString, isEmpty, mapValue, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Blur NSFW, function test with real room ids: `rooms.get` says `nsfw`; lists
// hold bare channel ids; the channel menu target is the room id
// `discord:<guild>:<channel>`; a thread is its own channel id.
async function start() {
  return await new Builder("blur-nsfw")
    .answer("rooms.get", (payload) => {
      const room = asString(payload?.room) ?? "";
      const view = real.room_view(room, "x");
      view.nsfw = room.endsWith(real.THREAD);
      return ok(view);
    })
    .answer("rooms.list", () => ok([]))
    .answer("servers.list", () => ok([]))
    .start();
}

async function blurred(fake: Fake, room, own) {
  const out = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", "look", own);
  return Bun.deepEquals(out?.blur_media, true);
}

test("nsfw_rooms_dms_own_and_the_channel_menu_use_the_right_ids", async () => {
  const fake = await start();
  const chan = real.room(real.GUILD, real.CHANNEL);
  const nsfw = real.room(real.GUILD, real.THREAD);
  const dm = real.dm_room(real.DM_CHANNEL);
  assert(!(await blurred(fake, chan, false)));
  assert(await blurred(fake, nsfw, false), `an age-restricted room is covered`);
  assert(!(await blurred(fake, nsfw, true)), `own pictures are left by default`);
  await fake.change({ own: true });
  assert(await blurred(fake, nsfw, true));
  assert(!(await blurred(fake, dm, false)));
  await fake.change({ dms: true });
  assert(await blurred(fake, dm, false));
  // The menu on a channel: a room id in, the bare channel id in the setting.
  await fake.menu("channel", chan);
  assert(!isEmpty(fake.toasts));
  const stored =
    mapValue(
      fake
        .called_with("settings.set")
        .toReversed()
        .find((call) => call.key === "channels"),
      (call) => asString(call.value) ?? "",
    ) ?? "";
  assert.deepEqual(stored, real.CHANNEL, `bare channel id, not the room id: ${stored}`);
  assert(await blurred(fake, chan, false));
  // And again takes it off the list.
  await fake.menu("channel", chan);
  assert(!(await blurred(fake, chan, false)));
  // Ignored channels are compared by the bare channel id too.
  await fake.change({ ignored: real.THREAD });
  assert(!(await blurred(fake, nsfw, false)));
  await fake.change({ ignored: "", where: "all" });
  assert(await blurred(fake, chan, false));
  fake.assert_clean();
});
