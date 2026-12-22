import { Builder, includes, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Silent Message Toggle in the helper: the switch draws, a click turns it on,
// the next send goes as @silent and the switch turns itself off.
test("a_click_makes_the_next_message_silent_once", async () => {
  const fake = await new Builder("silent-toggle").start();
  assert(includes(words(fake.slots.composer), "Enable Silent Message"));
  const off = stringify(fake.slots.composer);
  assert(
    includes(off, '"icon":"bell-off"') && includes(off, '"tone":"danger"') && includes(off, '"selected":true'),
    `off is the struck bell: ${off}`,
  );
  // The shot draws the struck bell, the state the original shows first.
  fake.keep_drawings("silent-toggle");
  assert.deepEqual(await fake.send("discord:1:2", "hi"), "unchanged");
  await fake.click("composer", "toggle", "discord:1:2");
  assert(includes(words(fake.slots.composer), "Disable Silent Message"));
  assert.deepEqual(fake.storage.on, true);
  const on = stringify(fake.slots.composer);
  assert(
    includes(on, '"icon":"bell"') && !includes(on, "selected") && !includes(on, "bell-off"),
    `the plain bell: ${on}`,
  );
  assert.deepEqual((await fake.send("discord:1:2", "hi"))?.changed?.draft?.body, "@silent hi");
  assert.deepEqual(await fake.send("discord:1:2", "again"), "unchanged", `it turned itself off`);
  assert(
    includes(stringify(fake.slots.composer), "selected"),
    `off is the struck bell in the danger ink (selected applies the tone)`,
  );
  fake.assert_clean();
});

test("it_can_stay_on_and_follow_a_keybind_per_conversation", async () => {
  const fake = await new Builder("silent-toggle").setting("after_send", "stay").setting("per_channel", true).start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual((await fake.send("discord:1:2", "a"))?.changed?.draft?.body, "@silent a");
  assert.deepEqual((await fake.send("discord:1:2", "b"))?.changed?.draft?.body, "@silent b");
  assert.deepEqual(await fake.send("discord:1:3", "c"), "unchanged", `another conversation`);
  assert.deepEqual(await fake.send("discord:1:2", "@silent d"), "unchanged", `already silent`);
  fake.assert_clean();
});

test("the_switch_resets_on_a_new_channel_unless_kept", async () => {
  const fake = await new Builder("silent-toggle").setting("auto_disable", false).start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.click("composer", "toggle", "discord:1:2");
  await fake.event("room_selected", "discord:1:3", null, true, { id: "discord:1:3", name: "memes" });
  assert.deepEqual(await fake.send("discord:1:3", "a"), "unchanged", `Don't persist: off in the new channel`);
  await fake.change({ persist: "channels" });
  await fake.click("composer", "toggle", "discord:1:3");
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  assert.deepEqual((await fake.send("discord:1:2", "b"))?.changed?.draft?.body, "@silent b");
  fake.assert_clean();
});

test("only_restarts_mode_brings_the_switch_back_after_a_restart", async () => {
  let fake = await new Builder("silent-toggle").stored("on", true).start();
  assert(includes(words(fake.slots.composer), "Enable Silent Message"));
  fake = await new Builder("silent-toggle").stored("on", true).setting("persist", "restarts").start();
  assert(includes(words(fake.slots.composer), "Disable Silent Message"));
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("silent-toggle").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"The switch"'), `${page}`);
  fake.keep_drawings("silent-toggle-settings");
});
