import { Builder, includes, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// More Quick Reactions in the helper: the hover bar and the menu react.
test("buttons_react", async () => {
  const fake = await new Builder("more-quick-reactions").start();
  assert(includes(words(fake.slots["message.actions"]), "👍"));
  assert(includes(words(fake.slots["menu.message"]), "😂"));
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "r1", "d:77");
  assert.deepEqual(fake.last("messages.react"), { room: "discord:1:2", message: "d:77", emoji: "❤️", add: true });
  await fake.click("menu.message", "r4", "d:77");
  assert.deepEqual(fake.last("messages.react").emoji, "😢");
  // Vencord's five by default: the sixth isn't offered.
  assert(!includes(words(fake.slots["menu.message"]), "🔥"));
  await fake.change({ reaction_count: 6 });
  assert(includes(words(fake.slots["menu.message"]), "🔥"));
  fake.keep_drawings("more-quick-reactions");
  fake.assert_clean();
});

test("the_list_is_a_setting", async () => {
  const fake = await new Builder("more-quick-reactions").setting("emojis", "🗿 🎉").setting("menu", false).start();
  assert(!Object.hasOwn(fake.slots, "menu.message"));
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "r0", "d:1");
  assert.deepEqual(fake.last("messages.react").emoji, "🗿");
});
