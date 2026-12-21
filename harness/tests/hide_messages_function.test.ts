import { Builder, asString, includes, must, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Hide Messages, function pass: ids the host really hands out hide the right row.
async function hidden(fake: Fake, room, item) {
  return Bun.deepEquals((await fake.decorate(room, item, "Alice", "hi", false))?.hide, true);
}

test("the_menu_and_hover_bar_hide_the_row_the_host_names", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("hide-messages").start();
  const other = real.message_id("1400000000000000009");
  assert(!(await hidden(fake, room, real.message_id(real.MESSAGE))));
  // message menu target = item `d:<snowflake>`
  await fake.menu("hide", real.menu_message(real.MESSAGE));
  assert(await hidden(fake, room, real.message_id(real.MESSAGE)), `decorate asks by the same item id`);
  assert(!(await hidden(fake, room, other)));
  // hover bar subject = item `d:<snowflake>`
  await fake.click("message.actions", "hide", other);
  assert(await hidden(fake, room, other));
  fake.assert_clean();
});

test("a_channel_or_dm_is_hidden_by_its_room_id", async () => {
  const channel = real.room(real.GUILD, real.CHANNEL);
  const dm = real.dm_room(real.DM_CHANNEL);
  const fake = await new Builder("hide-messages").start();
  await fake.menu("hide_room", channel);
  await fake.menu("hide_room", dm);
  assert(await hidden(fake, channel, real.message_id("1")));
  assert(await hidden(fake, dm, real.message_id("2")));
  assert(!(await hidden(fake, real.room(real.GUILD, real.THREAD), real.message_id("3"))));
  const count = must(asString((await fake.command("hidden", {}))?.notice?.text));
  assert(includes(count, "0 messages and 2 conversations"), `${count}`);
  assert(!includes(count, "discord:") && !includes(count, "d:"), `${count}`);
});

test("the_hover_button_setting_and_unhide", async () => {
  const fake = await new Builder("hide-messages").setting("hide_popover_button", true).start();
  assert(!Object.hasOwn(fake.slots, "message.actions"), `button off`);
  await fake.change({ hide_popover_button: false });
  assert(Object.hasOwn(fake.slots, "message.actions"));
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.menu("hide", real.menu_message(real.MESSAGE));
  await fake.command("unhide", {});
  assert(!(await hidden(fake, room, real.message_id(real.MESSAGE))));
});
