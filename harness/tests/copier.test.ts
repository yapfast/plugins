import { Builder, asString, includes, must, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Copier in the helper: each menu opens a list, the names arrive into it and
// a click copies.
test("the_list_fills_and_copies", async () => {
  const fake = await new Builder("copier")
    .answer("people.get", () => ok({ id: "343383572805058560", name: "ada", display_name: "Ada" }))
    .answer("servers.list", () => ok([{ id: "111111111111111111", name: "Den" }]))
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:111111111111111111:222222222222222222",
        body: "hello\nthere",
        at: 1,
        author: { id: "5", name: "bo" },
      }),
    )
    .start();
  await fake.menu("user", "343383572805058560");
  let shown = stringify(fake.slots.dialog);
  assert(includes(shown, "<@343383572805058560>") && includes(shown, "Display name"), `${shown}`);
  assert(
    !includes(shown, "User ID") && !includes(shown, '"description":"343383572805058560"'),
    `Yapfast's own person menu has Copy ID: ${shown}`,
  );
  assert(
    includes(shown, "Profile link") && includes(shown, "https://discord.com/users/343383572805058560"),
    `${shown}`,
  );
  await fake.click("dialog", "c0", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "<@343383572805058560>" });
  await fake.event("room_selected", "discord:111111111111111111:222222222222222222", null, true, {});
  await fake.menu("message", "d:333333333333333333");
  shown = stringify(fake.slots.dialog);
  assert(includes(shown, "Text as a quote") && includes(shown, "> hello"), `${shown}`);
  for (const built_in of ["Message ID", "Message link", "Channel ID", "channels/111111111111111111"]) {
    assert(!includes(shown, built_in), `Yapfast's own message menu has ${built_in}: ${shown}`);
  }
  // canary and ptb are the links Yapfast doesn't give.
  await fake.change({ site: "ptb.discord.com" });
  await fake.menu("message", "d:333333333333333333");
  shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "https://ptb.discord.com/channels/111111111111111111/222222222222222222/333333333333333333"),
    `${shown}`,
  );
  await fake.change({ site: "discord.com" });
  fake.keep_drawings("copier");
  await fake.menu("role", "111111111111111111:123456789012345678");
  shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "<@&123456789012345678>") && includes(shown, "Role ID") && !includes(shown, "Server ID"),
    `${shown}`,
  );
  await fake.menu("channel", "discord:@me:5");
  shown = stringify(fake.slots.dialog);
  assert(includes(shown, "<#5>") && !includes(shown, "Channel ID") && !includes(shown, "Channel link"), `${shown}`);
  await fake.menu("server", "discord:111111111111111111");
  shown = stringify(fake.slots.dialog);
  assert(!includes(shown, "Server ID") && !includes(shown, "Server link") && includes(shown, "Den"), `${shown}`);
  fake.assert_clean();
});

test("custom_formats_and_the_toolbar_button", async () => {
  const fake = await new Builder("copier")
    .answer("people.get", () => ok({ id: "343383572805058560", name: "ada", display_name: "Ada" }))
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:1:2",
        body: "hello",
        body_raw: "**hello**",
        at: 1,
        author: { id: "5", name: "bo", display_name: "Bo" },
      }),
    )
    .answer("servers.details", () =>
      ok({
        roles: [{ id: "123456789012345678", name: "Mod", colour: "#ff8800", position: 3 }],
        emojis: [],
        stickers: [],
      }),
    )
    .start();
  assert(includes(stringify(fake.slots["message.actions"]), "Copy raw message"), `Toolbar Button is on by default`);
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Custom formats") && includes(page, "role_custom"), `${page}`);
  fake.keep_drawings("copier-page");
  await fake.menu("user", "343383572805058560");
  const shown = stringify(fake.slots.dialog);
  assert(includes(shown, "Custom Format") && includes(shown, "**Ada** - Created at: `"), `${shown}`);
  await fake.click("dialog", "custom", "");
  assert(must(asString(fake.last("clipboard.write").text)).startsWith("**Ada** - Created at: `"));
  await fake.menu("role", "111111111111111111:123456789012345678");
  assert(includes(stringify(fake.slots.dialog), "**Mod** - `#ff8800`"), `${fake.slots.dialog}`);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "raw", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "**hello**" });
  await fake.change({ show_button: false });
  assert(!Object.hasOwn(fake.slots, "message.actions"));
  fake.assert_clean();
});
