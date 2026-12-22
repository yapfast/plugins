import { Builder, base64, includes, isEmpty, ok, range, size, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Wait For Slot in the real plugin helper: the queue, and the original's notification sound.
const SOUND = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/waitForSlot/notification.mp3";
const ROOM = "discord:1:5";
// A voice channel with a limit of two, holding as many people as `people` says.
async function makeFake(people, notification_sound) {
  return await new Builder("wait-for-slot")
    .setting("notification_sound", notification_sound)
    .answer("rooms.get", () => {
      const voice = range(0, people.value).map((n) => ({ id: stringify(n) }));
      return ok({ name: "Lounge", voice: voice, user_limit: 2 });
    })
    .start();
}

async function download(fake: Fake) {
  assert.deepEqual(fake.last("http.fetch").url, SOUND, `the original's NOTIFICATION_AUDIO_URL`);
  const body = Buffer.from("ID3 notification", "latin1");
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: SOUND, bytes: size(body), body_base64: base64(body) }),
  );
}

async function someone_leaves(fake: Fake) {
  await fake.event("voice_leave", ROOM, null, false, { person: "9", room: ROOM });
}

test("it_asks_for_its_sound_from_the_one_host_and_starts_clean", async () => {
  const people = { value: 2 };
  const fake = await makeFake(people, true);
  assert.deepEqual(fake.manifest.permissions?.network, ["raw.githubusercontent.com"]);
  await download(fake);
  fake.assert_clean();
});

test("a_full_channel_stays_quiet_and_a_free_spot_plays_the_sound", async () => {
  const people = { value: 2 };
  const fake = await makeFake(people, true);
  await download(fake);
  await fake.menu("vc-wait-for-slot", ROOM);
  await someone_leaves(fake);
  assert(isEmpty(fake.called_with("audio.play")), `somebody took the spot: still full`);
  people.value = 1;
  await someone_leaves(fake);
  assert.deepEqual(fake.last("audio.play"), { sound_base64: base64(Buffer.from("ID3 notification", "latin1")) });
  // The notice follows, as before.
  assert(includes(stringify(fake.slots.toast), "A spot may have opened in Lounge"));
});

test("the_setting_turns_the_sound_off_and_nothing_is_fetched", async () => {
  const people = { value: 1 };
  const fake = await makeFake(people, false);
  assert(isEmpty(fake.called_with("http.fetch")), `no sound wanted, none downloaded`);
  await fake.menu("vc-wait-for-slot", ROOM);
  await fake.change({ queue_any: true });
  await fake.menu("vc-wait-for-slot", ROOM);
  await someone_leaves(fake);
  assert(isEmpty(fake.called_with("audio.play")));
  assert(includes(stringify(fake.slots.toast), "A spot may have opened"));
});
