import { Builder, includes, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Signature in the helper: messages are signed while it is on, and the
// switch, the menu row and the keybind turn it off and on.
test("signs_until_switched_off", async () => {
  const fake = await new Builder("signature").setting("name", "sent from Yapfast").start();
  assert(includes(words(fake.slots.composer), "Disable Signature"));
  const on = stringify(fake.slots.composer);
  assert(includes(on, '"icon":"pencil-off"') && includes(on, '"selected":true'), `the pen on a wash: ${on}`);
  // The shot draws the new state: the pen on its wash.
  fake.keep_drawings("signature");
  assert.deepEqual((await fake.send("discord:1:2", "hello"))?.changed?.draft?.body, "hello\n> sent from Yapfast");
  assert.deepEqual(await fake.send("discord:1:2", "hello\n> sent from Yapfast"), "unchanged");
  await fake.click("composer", "toggle", "discord:1:2");
  const off = stringify(fake.slots.composer);
  assert(includes(off, '"icon":"pencil"') && !includes(off, "selected"), `the same pen, bare: ${off}`);
  assert(includes(off, "Enable Signature"));
  assert.deepEqual(await fake.send("discord:1:2", "hello"), "unchanged");
  await fake.menu("toggle", "discord:1:2");
  assert.deepEqual((await fake.send("discord:1:2", "hello"))?.changed?.draft?.body, "hello\n> sent from Yapfast");
  await fake.input({ kind: "keybind", action: "toggle" });
  assert.deepEqual(fake.storage.on, false);
  fake.assert_clean();
});
