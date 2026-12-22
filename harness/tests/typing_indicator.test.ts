import { Builder, asString, isEmpty, must, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// typing-indicator in the helper: a server channel's typing event marks that channel's row (icon badge, count,
// tooltip), a message or the settings take it back, DMs are left to Yapfast's own dots.
const ROOM = "discord:1400000000000000001:1400000000000000002";
const DM = "discord:@me:900";
const ADA = "1400000000000000012";
const BO = "1400000000000000013";
async function typing(fake: Fake, room, person, name) {
  await fake.event("typing", room, person, false, { name: name });
}

function marks(fake: Fake, room) {
  return fake.called_with("ui.mark_row").filter((m) => m.room === room);
}

test("starts_with_nothing_drawn", async () => {
  const fake = await new Builder("typing-indicator").start();
  assert(isEmpty(fake.called_with("ui.mark_row")));
  fake.assert_clean();
});

test("a_channel_row_shows_the_icon_the_count_and_who", async () => {
  const fake = await new Builder("typing-indicator").start();
  await typing(fake, ROOM, ADA, "Ada");
  const mark = must(marks(fake, ROOM).pop(), "the row is marked");
  assert.deepEqual(mark?.badges?.[0]?.icon, "message");
  assert.deepEqual(mark?.badges?.[0]?.text, "1");
  assert.deepEqual(mark?.tooltip, "Ada is typing...");
  await typing(fake, ROOM, BO, "Bo");
  assert.deepEqual(must(marks(fake, ROOM).pop()).tooltip, "Ada and Bo are typing...");
  fake.assert_clean();
});

test("a_message_takes_the_mark_back", async () => {
  const fake = await new Builder("typing-indicator").start();
  await typing(fake, ROOM, ADA, "Ada");
  await fake.event("message_create", ROOM, ADA, false, {});
  assert(!isEmpty(fake.called_with("ui.clear_rows")));
  fake.assert_clean();
});

test("dms_and_the_account_itself_do_not_count", async () => {
  const fake = await new Builder("typing-indicator").start();
  await typing(fake, DM, ADA, "Ada");
  await fake.event("typing", ROOM, ADA, true, { name: "Me" });
  assert(isEmpty(fake.called_with("ui.mark_row")));
  fake.assert_clean();
});

test("the_open_channel_can_be_left_out", async () => {
  const fake = await new Builder("typing-indicator").setting("include_current_channel", false).start();
  await fake.event("room_selected", ROOM, null, false, {});
  await typing(fake, ROOM, ADA, "Ada");
  assert(isEmpty(marks(fake, ROOM)));
  fake.assert_clean();
});

test("ignored_people_and_the_mode_settings_change_the_mark", async () => {
  const fake = await new Builder("typing-indicator")
    .setting("indicator_mode", "dots")
    .setting("tooltip", false)
    .setting("ignored_people", [BO])
    .start();
  await typing(fake, ROOM, BO, "Bo");
  assert(isEmpty(marks(fake, ROOM)));
  await typing(fake, ROOM, ADA, "Ada");
  const mark = must(marks(fake, ROOM).pop());
  const value = asString(mark?.badges?.[0]?.text);
  assert(value == null || isEmpty(value));
  assert(mark?.tooltip == null);
  fake.assert_clean();
});

test("server_tiles_get_a_mark_when_asked", async () => {
  const fake = await new Builder("typing-indicator").setting("server_tiles", true).start();
  await typing(fake, ROOM, ADA, "Ada");
  assert(fake.place("server", "discord:1400000000000000001") != null);
  fake.assert_clean();
});
