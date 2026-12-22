import { Builder, includes, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// In Role in the helper: a role's, a server's and a message's menu and
// /inrole open a dialog of who in the open member list has the role.
async function makeFake() {
  return await new Builder("in-role")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1001:2001", name: "general", network: "discord", server: "1001" }),
    )
    .answer("servers.details", () =>
      ok({
        roles: [
          { id: "201", name: "Members", position: 1, permissions: "0", mentionable: false, managed: false },
          {
            id: "202",
            name: "Moderator",
            colour: 0x3498db,
            position: 5,
            permissions: "0",
            mentionable: true,
            managed: false,
          },
        ],
        emojis: [],
        stickers: [],
      }),
    )
    .answer("people.members", () =>
      ok([
        { id: "100", name: "Ada", roles: ["202", "201"], presence: "online" },
        { id: "101", name: "Bob", roles: ["201"], presence: "offline" },
        { id: "102", name: "Robo", bot: true, roles: ["201"] },
      ]),
    )
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:1001:2001",
        body: "ping @Moderator and @Members",
        body_raw: "ping <@&202> and <@&201>",
        at: 1,
        author: { id: "100", name: "Ada" },
      }),
    )
    .start();
}

test("who_has_a_role", async () => {
  const fake = await makeFake();
  await fake.menu("members", "1001:202");
  assert.deepEqual(fake.last("servers.details").server, "1001");
  let shown = words(fake.slots.dialog);
  assert(
    includes(shown, "Members of role") &&
      includes(shown, "@Moderator") &&
      includes(shown, "Ada") &&
      !includes(shown, "Bob"),
    `${shown}`,
  );
  assert(includes(stringify(fake.slots.dialog), "a part at a time"), `the warning, in the title's tooltip`);
  assert(!includes(shown, "a part at a time"), `not as a paragraph under a list that was found: ${shown}`);
  assert(includes(stringify(fake.slots.dialog), '"id":"open.100"'), `a row for her, with her id`);
  fake.keep_drawings("in-role");
  // A name opens that person's profile, in the role's server.
  await fake.click("dialog", "open.100", "discord:1001:2001");
  assert.deepEqual(fake.last("ui.open_profile"), { person: "100", server: "1001" });
  await fake.set_widget("dialog", "pick", "Members", "discord:1001:2001");
  shown = words(fake.slots.dialog);
  assert(includes(shown, "Ada") && includes(shown, "Bob") && includes(shown, "Robo"), `${shown}`);
  await fake.set_widget("dialog", "search", "bo", "discord:1001:2001");
  shown = words(fake.slots.dialog);
  assert(includes(shown, "Bob") && includes(shown, "Robo") && !includes(shown, "Ada"), `${shown}`);
  await fake.click("dialog", "copy-mentions", "discord:1001:2001");
  assert.deepEqual(fake.last("clipboard.write").text, "<@101> <@102>");
  await fake.click("dialog", "insert", "discord:1001:2001");
  assert.deepEqual(fake.last("composer.insert"), { room: "discord:1001:2001", text: "<@101> <@102> " });
  await fake.change({ bots: false, offline: false });
  await fake.set_widget("dialog", "search", "", "discord:1001:2001");
  shown = words(fake.slots.dialog);
  assert(includes(shown, "Ada") && !includes(shown, "Bob") && !includes(shown, "Robo"), `${shown}`);
  fake.assert_clean();
});

test("the_command_the_server_and_a_message", async () => {
  const fake = await makeFake();
  assert.deepEqual(await fake.command_in("inrole", { role: "mod" }, "discord:1001:2001"), "none");
  assert(includes(words(fake.slots.dialog), "@Moderator"));
  await fake.command_in("inrole", { role: "nobody" }, "discord:1001:2001");
  assert(includes(words(fake.slots.dialog), "No role is called"));
  const outcome = await fake.command_in("inrole", {}, "discord:@me:5");
  assert(includes(stringify(outcome), "Make sure that you are in a server."), `${outcome}`);
  await fake.change({ counts: true });
  await fake.menu("server", "1001");
  const dialog = stringify(fake.slots.dialog);
  assert(includes(dialog, "Moderator · 1") && includes(dialog, "Members · 3"), `${dialog}`);
  await fake.menu("message", "d:9");
  assert.deepEqual(fake.last("messages.get").message, "d:9");
  assert(includes(words(fake.slots.dialog), "@Moderator"));
  fake.assert_clean();
});

test("a_role_of_another_server_than_the_open_one", async () => {
  // The menu names the role's server, so the open one doesn't matter.
  const fake = await makeFake();
  await fake.menu("members", "1002:202");
  assert.deepEqual(fake.last("servers.details").server, "1002");
  assert(includes(words(fake.slots.dialog), "Open one of this server's channels"), `${words(fake.slots.dialog)}`);
  fake.assert_clean();
});
