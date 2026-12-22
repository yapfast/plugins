import { Builder, asString, includes, must, occurrences, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Ingtoninator in the helper: one word of a send gets its ending, the switch turns it off.
test("a_send_gets_one_word_changed", async () => {
  const fake = await new Builder("ingtoninator").start();
  assert(includes(words(fake.slots.composer), "Ingtoninator Enabled"));
  const outcome = await fake.send("discord:1:2", "the cat sat");
  const body = must(asString(outcome?.changed?.draft?.body));
  assert.deepEqual(occurrences(body, "ington").length, 1, `${body}`);
  assert(body.startsWith("the") || includes(body, "ington"));
  assert.deepEqual(await fake.send("discord:1:2", "a e `x`"), "unchanged");
  fake.assert_clean();
});

test("the_switch_and_settings_decide", async () => {
  const fake = await new Builder("ingtoninator").setting("suffix", "ing").setting("words", 2).start();
  const body = must(asString((await fake.send("discord:1:2", "red hat bat"))?.changed?.draft?.body));
  assert.deepEqual(occurrences(body, "ing").length, 2, `${body}`);
  await fake.click("composer", "toggle", "discord:1:2");
  assert.deepEqual(fake.last("settings.set"), { key: "is_enabled", value: false }, `the button flips Is Enabled`);
  assert.deepEqual(await fake.send("discord:1:2", "red hat"), "unchanged");
  fake.assert_clean();
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("ingtoninator").start();
  assert(Object.hasOwn(fake.slots, "composer"));
  let button = fake.slots.composer?.rows?.[0]?.cells?.[0];
  assert.deepEqual(button.icon, "star");
  assert(button.tone == null, `plain while on`);
  // The drawing the screenshots keep is the off one: the same star on a red wash.
  await fake.click("composer", "toggle", "discord:1:2");
  button = fake.slots.composer?.rows?.[0]?.cells?.[0];
  assert.deepEqual(
    [structuredClone(button.icon), structuredClone(button.selected), structuredClone(button.tone)],
    ["star", true, "danger"],
  );
  fake.assert_clean();
  fake.keep_drawings("ingtoninator");
});

test("the_old_stored_state_moves_into_is_enabled", async () => {
  let fake = await new Builder("ingtoninator").stored("on", false).start();
  assert.deepEqual(fake.last("settings.set"), { key: "is_enabled", value: false });
  assert(includes(words(fake.slots.composer), "Ingtoninator Disabled"));
  assert.deepEqual(await fake.send("discord:1:2", "red hat"), "unchanged");
  fake.assert_clean();
  fake = await new Builder("ingtoninator").setting("start_on", false).start();
  assert.deepEqual(
    fake.last("settings.set"),
    { key: "is_enabled", value: false },
    `or Start Enabled when nothing was stored`,
  );
  fake.assert_clean();
});
