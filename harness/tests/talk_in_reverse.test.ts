import { Builder, includes, isEmpty, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Talk In Reverse in the helper: the switch turns sending backwards on.
test("the_switch_reverses_what_is_sent", async () => {
  const fake = await new Builder("talk-in-reverse").start();
  assert(includes(words(fake.slots.composer), "Enable Reverse Message"));
  assert.deepEqual(await fake.send("discord:1:2", "hello"), "unchanged");
  await fake.click("composer", "toggle", "discord:1:2");
  assert(includes(words(fake.slots.composer), "Disable Reverse Message"));
  const button = fake.slots.composer?.rows?.[0]?.cells?.[0];
  assert.deepEqual(
    [structuredClone(button.selected), structuredClone(button.tone)],
    [true, "success"],
    `green wash when on`,
  );
  assert(isEmpty(fake.toasts), `the button shows the state, no toast`);
  assert(fake.storage.on == null, `the switch is not kept, as the original's`);
  assert.deepEqual((await fake.send("discord:1:2", "hello world"))?.changed?.draft?.body, "dlrow olleh");
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual(await fake.send("discord:1:2", "hello"), "unchanged");
  assert(fake.slots.composer?.rows?.[0]?.cells?.[0]?.tone == null, `plain when off`);
  // The drawing the screenshots keep is the lit one.
  await fake.click("composer", "toggle", "discord:1:2");
  fake.keep_drawings("talk-in-reverse");
  fake.assert_clean();
});

test("modes_and_kept_parts", async () => {
  const fake = await new Builder("talk-in-reverse").setting("mode", "each_word").setting("keep", true).start();
  await fake.click("composer", "toggle", "discord:1:2");
  const out = await fake.send("discord:1:2", "abc https://x.y `no`");
  assert.deepEqual(out?.changed?.draft?.body, "cba https://x.y `no`", `${out}`);
});
