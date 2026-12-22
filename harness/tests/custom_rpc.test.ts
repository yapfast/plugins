import {
  Builder,
  asArray,
  asNumber,
  includes,
  local_offset_minutes,
  must,
  ok,
  size,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Custom RPC in the helper: the activity is set from the settings, follows
// a settings change, and /rpc turns it off and on.
test("the_activity_follows_the_settings", async () => {
  const fake = await new Builder("custom-rpc")
    .setting("name", "Roblox Studio")
    .setting("details", "Building Launch a Pet")
    .setting("timer", "since_start")
    .setting("button1", "Play")
    .setting("url1", "https://roblox.com")
    .start();
  await fake.event("account_ready", null, null, true, {});
  const set = await fake.finish("activity.set", ok(true));
  assert.deepEqual(set.name, "Roblox Studio");
  assert.deepEqual(set.details, "Building Launch a Pet");
  assert.deepEqual(set.start_ms, 1_767_225_600_000);
  assert.deepEqual(set.buttons, [{ label: "Play", url: "https://roblox.com" }]);
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Discord Developer Portal"));
  for (const words of ["Preview", "Playing Roblox Studio", "Activity", "Images", "Buttons", "Time", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("custom-rpc");
  await fake.change({ state: "Pet pipeline" });
  assert.deepEqual((await fake.finish("activity.set", ok(true)))?.state, "Pet pipeline");
  assert.deepEqual(
    (await fake.command("rpc", { on: false }))?.notice?.text,
    "Your custom activity is hidden until /rpc on",
  );
  assert.deepEqual(size(fake.waiting("activity.clear")), 1);
  await fake.command("rpc", { on: true });
  assert.deepEqual(size(fake.waiting("activity.set")), 1);
  fake.assert_clean();
});

test("streaming_and_a_party", async () => {
  const fake = await new Builder("custom-rpc")
    .setting("kind", "streaming")
    .setting("stream_url", "https://twitch.tv/someone")
    .setting("party_size", 2)
    .setting("party_max", 4)
    .start();
  const set = await fake.finish("activity.set", ok(true));
  assert.deepEqual(set.kind, "streaming");
  assert.deepEqual(set.url, "https://twitch.tv/someone");
  assert.deepEqual(set.party, { size: [2, 4] });
});

test("the_time_of_day_mode", async () => {
  const fake = await new Builder("custom-rpc").setting("name", "Clock").setting("timer", "time").start();
  const set = await fake.finish("activity.set", ok(true));
  const start = must(asNumber(set.start_ms));
  const now = 1_767_225_600_000;
  const local = now + local_offset_minutes() * 60_000;
  assert.deepEqual(start, now - (((local % 86400000) + 86400000) % 86400000), `today's midnight on this clock`);
});

test("vencords_profiles", async () => {
  const fake = await new Builder("custom-rpc").setting("name", "Factorio").setting("details", "Belts").start();
  await fake.finish("activity.set", ok(true));
  // The settings became the "Default" profile, named after the application.
  assert.deepEqual(fake.storage.profiles?.[0]?.label, "Factorio");
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Select a profile") && includes(page, "Add profile") && includes(page, "Delete profile"),
    `${page}`,
  );
  await fake.set_widget("settings.page", "profile.pick", "Add profile", "");
  assert.deepEqual(size(must(asArray(fake.storage.profiles))), 2);
  const sets = fake.called_with("settings.set");
  assert(
    includes(sets, { key: "name", value: "Yapfast" }) && includes(sets, { key: "details", value: "" }),
    `a new profile starts at the defaults: ${inspect(sets)}`,
  );
  await fake.set_widget("settings.page", "profile.name", "Minecraft", "");
  assert.deepEqual(fake.storage.profiles?.[1]?.label, "Minecraft");
  await fake.set_widget("settings.page", "profile.pick", "Factorio", "");
  assert(
    fake.called_with("settings.set").some((c) => Bun.deepEquals(c, { key: "details", value: "Belts" })),
    `the first profile's fields come back`,
  );
  await fake.click("settings.page", "profile.delete", "");
  assert(includes(stringify(fake.slots.dialog), 'Delete \\"Factorio\\"?'), `${fake.slots.dialog}`);
  await fake.click("dialog", "profile.confirm", "");
  assert.deepEqual(size(must(asArray(fake.storage.profiles))), 1);
  assert.deepEqual(fake.storage.profiles?.[0]?.label, "Minecraft");
  fake.keep_drawings("custom-rpc-profiles");
});
