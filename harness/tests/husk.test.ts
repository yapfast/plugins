import { Builder, includes, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Husk in the helper: the hover bar button and the menu row react.
test("the_button_reacts_with_the_emoji", async () => {
  const fake = await new Builder("husk").start();
  assert(includes(words(fake.slots["message.actions"]), "Husk"));
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.click("message.actions", "react", "d:555");
  assert.deepEqual(fake.last("messages.react"), {
    room: "discord:1:2",
    message: "d:555",
    emoji: "husk:1026532993923293184",
    add: true,
  });
  fake.keep_drawings("husk");
  await fake.change({ emoji_name: "🗿", emoji_id: "" });
  await fake.menu("husk", "d:556");
  assert.deepEqual(fake.last("messages.react").emoji, "🗿");
  fake.assert_clean();
});

test("find_in_server_and_the_page_picker", async () => {
  const fake = await new Builder("husk")
    .answer("servers.list", () => ok([{ id: "1", name: "Vencord", muted: false }]))
    .answer("servers.details", () =>
      ok({
        roles: [],
        stickers: [],
        permissions: "0",
        emojis: [
          { id: "999", name: "husk", animated: false, url: "u", available: true },
          { id: "888", name: "moyai", animated: true, url: "u", available: true },
        ],
      }),
    )
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.click("message.actions", "react", "d:1");
  assert.deepEqual(fake.last("messages.react").emoji, "husk:999", `the server's own husk first`);
  await fake.change({ find_in_server: false });
  await fake.click("message.actions", "react", "d:2");
  assert.deepEqual(fake.last("messages.react").emoji, "husk:1026532993923293184");
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, ":moyai:") && includes(page, "cdn.discordapp.com/emojis/888.gif"), `${page}`);
  await fake.set_widget("settings.page", "emoji", ":moyai:", "");
  await fake.click("settings.page", "use", "");
  const set = fake.called_with("settings.set");
  assert.deepEqual(set[size(set) - 2], { key: "emoji_name", value: "moyai" });
  assert.deepEqual(set[size(set) - 1], { key: "emoji_id", value: "888" });
  fake.keep_drawings("husk-page");
  fake.assert_clean();
});
