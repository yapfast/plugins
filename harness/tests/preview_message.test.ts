import { Builder, includes, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Preview Message in the helper: the button reads the draft and opens a
// preview of it.
test("the_button_previews_the_draft", async () => {
  const fake = await new Builder("preview-message")
    .answer("composer.get_draft", () => ok("**Hello** _there_, see `code`"))
    .start();
  assert(Object.hasOwn(fake.slots, "composer"));
  await fake.click("composer", "preview", "discord:1:2");
  assert.deepEqual(fake.last("composer.get_draft"), { room: "discord:1:2" });
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "**Hello** _there_") && includes(dialog, "29 characters"), `${dialog}`);
  fake.keep_drawings("preview-message");
  fake.assert_clean();
});

test("a_banner_when_asked_and_a_toast_for_nothing", async () => {
  const fake = await new Builder("preview-message")
    .setting("where", "banner")
    .answer("composer.get_draft", () => ok(""))
    .start();
  await fake.click("composer", "preview", "discord:1:2");
  assert(!Object.hasOwn(fake.slots, "banner"));
  assert.deepEqual(fake.toasts, ["Nothing to preview yet"]);
});
