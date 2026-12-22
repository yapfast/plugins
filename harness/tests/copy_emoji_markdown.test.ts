import { Builder, asString, includes, isEmpty, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Copy Emoji Markdown in the helper: a reaction's row finds its custom emoji
// in the servers' lists, a message's row lists the emoji in its text.
const ROOM = "discord:111111111111111111:222222222222222222";
function makeFake() {
  return new Builder("copy-emoji-markdown")
    .answer("servers.details", (payload) => {
      const emojis = (() => {
        const matchValue = asString(payload?.server);
        if (matchValue === "111111111111111111") {
          return [
            { id: "1026533070955872337", name: "blobcatcozy", animated: false, url: "", available: true },
            { id: "1026533070955872339", name: "dupe", animated: false, url: "", available: true },
          ];
        } else if (matchValue === "333333333333333333") {
          return [
            { id: "1026533070955872338", name: "party", animated: true, url: "", available: true },
            { id: "1026533070955872340", name: "dupe", animated: true, url: "", available: true },
          ];
        } else {
          return [];
        }
      })();
      return ok({ roles: [], emojis: emojis, stickers: [] });
    })
    .answer("servers.list", () => {
      return ok([
        { id: "111111111111111111", name: "Cozy Place", muted: false },
        { id: "333333333333333333", name: "Party Hall", muted: false },
      ]);
    })
    .answer("messages.get", () => {
      return ok({
        id: "d:9",
        room: ROOM,
        at: 1,
        author: { id: "5", name: "bo" },
        body: "look <:blobcatcozy:1026533070955872337> and <a:party:1026533070955872338> 👍🏽",
      });
    });
}

test("a_reaction_is_copied_as_markdown", async () => {
  const fake = await makeFake().start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  const emoji = (name, id, animated) => ({ key: `${name}:${id}`, id: id, name: name, animated: animated });
  await fake.menu_with(
    "reaction",
    "blobcatcozy:1026533070955872337",
    null,
    emoji("blobcatcozy", "1026533070955872337", false),
  );
  assert.deepEqual(fake.last("clipboard.write"), { text: "<:blobcatcozy:1026533070955872337>" });
  assert(
    isEmpty(fake.called_with("servers.list")) && isEmpty(fake.called_with("servers.details")),
    `the id came with the menu`,
  );
  assert(
    fake.toasts.some((t) => t === "Success! Copied emoji markdown."),
    `${inspect(fake.toasts)}`,
  );
  // An animated one, as the input says.
  await fake.menu_with("reaction", "party:1026533070955872338", null, emoji("party", "1026533070955872338", true));
  assert.deepEqual(fake.last("clipboard.write"), { text: "<a:party:1026533070955872338>" });
  // `:name:` says no id: copied by name, and said.
  await fake.menu("reaction", ":nowhere:");
  assert.deepEqual(fake.last("clipboard.write"), { text: ":nowhere:" });
  assert(fake.toasts.some((t) => includes(t, "no ID")));
  // A standard emoji: the character, or its name.
  await fake.menu("reaction", "👍");
  assert.deepEqual(fake.last("clipboard.write"), { text: "👍" });
  await fake.change({ copy_unicode: false });
  await fake.menu("reaction", "👍");
  assert.deepEqual(fake.last("clipboard.write"), { text: ":thumbsup:" });
  fake.assert_clean();
});

test("a_message_lists_its_emoji", async () => {
  // Woken by the menu: it asks which conversation is open.
  const fake = await makeFake()
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: "111111111111111111" }))
    .start();
  await fake.menu("message", "d:9");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" });
  const shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "<:blobcatcozy:1026533070955872337>") &&
      includes(shown, "<a:party:1026533070955872338>") &&
      includes(shown, "👍🏽"),
    `${shown}`,
  );
  fake.keep_drawings("copy-emoji-markdown");
  await fake.click("dialog", "copy.0", ROOM);
  assert.deepEqual(fake.last("clipboard.write"), { text: "<:blobcatcozy:1026533070955872337>" });
  await fake.click("dialog", "copy.all", ROOM);
  assert.deepEqual(fake.last("clipboard.write"), {
    text: "<:blobcatcozy:1026533070955872337> <a:party:1026533070955872338> 👍🏽",
  });
  // Links instead, and every one at once.
  await fake.change({ format: "url", size: "96", several: "all" });
  await fake.menu("message", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), {
    text: "https://cdn.discordapp.com/emojis/1026533070955872337.png?size=96\nhttps://cdn.discordapp.com/emojis/1026533070955872338.gif?size=96\n👍🏽",
  });
  fake.assert_clean();
});

test("the_settings_page_has_groups", async () => {
  const fake = await new Builder("copy-emoji-markdown").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["Emoji", "Messages", "copy_unicode", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("copy-emoji-markdown-page");
});
