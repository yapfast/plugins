import { Builder, asNumber, includes, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// Notification Volume in the helper: a message notification's answer sets how loud its sound plays, as the
// settings say (one slider, or one per kind), the scope limits where, and a notification the plugin leaves alone
// comes back unchanged.
function server() {
  return `discord:${GUILD}:${CHANNEL}`;
}

function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

async function note(fake: Fake, room, mention) {
  const direct = room.startsWith("discord:@me");
  return await fake.notification({
    room: room,
    direct: direct,
    mention: mention,
    title: direct ? "Ann" : "Ann in #general (Friends)",
  });
}

function volume(outcome) {
  return asNumber(outcome?.changed?.notification?.volume);
}

test("starts_at_a_hundred_and_leaves_sounds_alone", async () => {
  const fake = await new Builder("notification-volume").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Different volumes") && includes(page, "Where the volume is changed"), `${page}`);
  assert.deepEqual(await note(fake, server(), false), "unchanged");
  fake.keep_drawings("notification-volume");
  fake.assert_clean();
});

test("one_slider_sets_the_volume_of_every_message", async () => {
  const fake = await new Builder("notification-volume").setting("notification_volume", 35).start();
  assert.deepEqual(volume(await note(fake, server(), false)), 35);
  assert.deepEqual(volume(await note(fake, dm(), false)), 35);
  assert.deepEqual(volume(await note(fake, dm(), true)), 35);
  fake.keep_drawings("notification-volume");
  fake.assert_clean();
});

test("zero_mutes_the_sound_but_the_notification_still_shows", async () => {
  const fake = await new Builder("notification-volume").setting("notification_volume", 0).start();
  const outcome = await note(fake, server(), false);
  assert.deepEqual(volume(outcome), 0);
  assert.deepEqual(outcome?.changed?.notification?.show, true, `${outcome}`);
  fake.keep_drawings("notification-volume");
  fake.assert_clean();
});

test("each_kind_has_its_own_volume_when_asked", async () => {
  const fake = await new Builder("notification-volume")
    .setting("per_kind", true)
    .setting("dm_volume", 20)
    .setting("mention_volume", 80)
    .setting("server_volume", 50)
    .start();
  assert.deepEqual(volume(await note(fake, dm(), false)), 20);
  assert.deepEqual(volume(await note(fake, server(), false)), 50);
  assert.deepEqual(volume(await note(fake, server(), true)), 80);
  fake.keep_drawings("notification-volume");
  fake.assert_clean();
});

test("a_held_back_notification_is_left_as_it_is", async () => {
  const fake = await new Builder("notification-volume").setting("notification_volume", 10).start();
  const outcome = await fake.notification({ show: false });
  assert.deepEqual(outcome, "unchanged");
  const quiet = await fake.notification({ quiet: true });
  assert.deepEqual(quiet, "unchanged");
  fake.keep_drawings("notification-volume");
  fake.assert_clean();
});
