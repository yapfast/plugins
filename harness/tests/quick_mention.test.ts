import { Builder, asString, includes, must, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Quick Mention in the helper: its hover bar button inserts the author's
// mention, from a message it saw or one it asks the timeline for.
function message(id, author) {
  return { id: id, room: "discord:1:2", body: "hey", at: 1, author: { id: author, name: "ada", display_name: "Ada" } };
}

test("the_button_inserts_a_mention", async () => {
  const fake = await new Builder("quick-mention")
    .answer("messages.get", (payload) => ok(message(must(asString(payload?.message)), "discord:120616645741563977")))
    .answer("messages.history", () => ok([message("d:5", "discord:120616645741563955")]))
    .start();
  assert(includes(stringify(fake.slots["message.actions"]), '"icon":"at"'), `${fake.slots["message.actions"]}`);
  assert(includes(words(fake.slots["message.actions"]), "Quick Mention"));
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "mention", "e:d:5");
  assert.deepEqual(fake.last("composer.insert"), { room: "discord:1:2", text: "<@120616645741563955> " });
  await fake.click("message.actions", "mention", "e:d:9");
  assert.deepEqual(fake.last("messages.get").message, "d:9");
  assert.deepEqual(fake.last("composer.insert").text, "<@120616645741563977> ");
  for (const text of fake.called_with("composer.insert")) {
    assert(!includes(must(asString(text.text)), "discord:"), `an internal id reached the composer: ${text}`);
  }
  fake.keep_drawings("quick-mention");
  fake.assert_clean();
});

test("names_replies_and_the_menu_row", async () => {
  const fake = await new Builder("quick-mention")
    .setting("format", "name")
    .setting("reply", true)
    .answer("messages.history", () => ok([message("d:5", "discord:120616645741563955")]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("mention", "d:5");
  assert.deepEqual(fake.last("composer.insert").text, "@Ada ");
  assert.deepEqual(fake.last("discord.start_reply"), { room: "discord:1:2", message: "d:5" });
});
