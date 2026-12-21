import { Builder, includes, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Hide Media in the helper: the button hides and shows a message's media.
const ID = "d:123456789012345678";
function plain(d) {
  return ["tree", "annotation", "marks", "hide", "hide_media"].every((k) => d?.[k] == null);
}

test("the_hover_button_hides_and_shows_again", async () => {
  const fake = await new Builder("hide-media").start();
  assert(Object.hasOwn(fake.slots, "message.actions"));
  assert(plain(await fake.decorate("discord:1:2", ID, "9", "look", false)));
  await fake.click("message.actions", "toggle", ID);
  assert.deepEqual(fake.storage.ids, ["123456789012345678"]);
  const hidden = await fake.decorate("discord:1:2", ID, "9", "look", false);
  assert.deepEqual(hidden.hide_media, true, `${hidden}`);
  assert(includes(words(hidden.tree), "Media Hidden"));
  await fake.click("message", "toggle", ID);
  assert(plain(await fake.decorate("discord:1:2", ID, "9", "look", false)));
  assert(includes(fake.methods(), "ui.redecorate"));
  fake.assert_clean();
});

test("the_command_clears_everything_and_the_line_can_go", async () => {
  const fake = await new Builder("hide-media")
    .stored("ids", ["111111111111111111", "222222222222222222", "333333333333333333"])
    .setting("placeholder", false)
    .setting("button", false)
    .start();
  assert(!Object.hasOwn(fake.slots, "message.actions"));
  const hidden = await fake.decorate("discord:1:2", "d:222222222222222222", "9", "x", false);
  assert.deepEqual(hidden.hide_media, true);
  assert(hidden.tree == null);
  assert.deepEqual((await fake.command("unhide-media", {}))?.notice?.text, "Showing the media of 3 messages again");
  assert.deepEqual(fake.storage.ids, []);
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("hide-media").start();
  await fake.click("message.actions", "toggle", "d:1");
  await fake.decorate("discord:1:2", "d:1", "9", "look at this", false);
  fake.assert_clean();
  fake.keep_drawings("hide-media");
});
