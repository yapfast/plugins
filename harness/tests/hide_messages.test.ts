import { Builder, asObject, asString, includes, must, size, someValue, test } from "../src/helpers";
import assert from "node:assert/strict";
// Hide Messages in the helper: a message or a whole conversation is hidden
// from the menu or the hover bar, /unhide brings it back.
function quiet(answer) {
  return answer == null || someValue(asObject(answer), (o) => Object.keys(o).every((key) => key === "body"));
}

test("hiding_and_unhiding", async () => {
  const fake = await new Builder("hide-messages").start();
  assert(quiet(await fake.decorate("discord:1:2", "d:1", "7", "hi", false)));
  await fake.click("message.actions", "hide", "d:1");
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", "7", "hi", false))?.hide, true);
  assert(quiet(await fake.decorate("discord:1:2", "d:2", "7", "hi", false)));
  await fake.menu("hide", "3");
  assert.deepEqual(
    (await fake.decorate("discord:1:2", "d:3", "7", "hi", false))?.hide,
    true,
    `a bare id is the same message`,
  );
  await fake.menu("hide_room", "discord:1:9");
  assert.deepEqual((await fake.decorate("discord:1:9", "d:50", "7", "hi", false))?.hide, true);
  fake.keep_drawings("hide-messages");
  assert(includes(must(asString((await fake.command("hidden", {}))?.notice?.text)), "2 messages and 1 conversations"));
  await fake.command("unhide", {});
  assert(quiet(await fake.decorate("discord:1:2", "d:1", "7", "hi", false)));
  assert(size(fake.called_with("ui.redecorate")) >= 4);
  fake.assert_clean();
});
