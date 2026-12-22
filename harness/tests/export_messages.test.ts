import { Builder, asString, includes, indexOf, must, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Export messages in the helper: the menu row and the command hand a file to the save dialog.
function message(id, at) {
  return {
    id: id,
    room: "discord:1:2",
    body: `body ${id}`,
    at: at,
    author: { id: "42", name: "ada", display_name: "Ada" },
  };
}

test("a_message_and_a_conversation_are_saved", async () => {
  const fake = await new Builder("export-messages")
    .answer("messages.get", (payload) => ok(message(must(asString(payload?.message)), 1_767_225_600_000)))
    .answer("messages.history", () => ok([message("2", 1_767_225_660_000), message("1", 1_767_225_600_000)]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("export", "d:5");
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, "message-5-2026-01-01.txt");
  assert.deepEqual(saved.text, "[2026-01-01 00:00:00] Ada: body d:5\n");
  await fake.finish("files.save", ok({ saved: true, name: "message-5-2026-01-01.txt" }));
  assert(
    fake.toasts.some((t) => t === "Message exported successfully as message-5-2026-01-01.txt"),
    `${inspect(fake.toasts)}`,
  );
  fake.keep_drawings("export-messages");
  await fake.command("export-messages", { count: 2 });
  assert.deepEqual(fake.last("messages.history").limit, 2);
  const all = fake.last("files.save");
  assert.deepEqual(all.name, "messages.txt");
  assert(
    must(indexOf(must(asString(all.text)), "body 1")) < must(indexOf(must(asString(all.text)), "body 2")),
    `oldest first`,
  );
  fake.assert_clean();
});

test("json_is_a_setting", async () => {
  const fake = await new Builder("export-messages")
    .setting("format", "json")
    .answer("messages.get", (payload) => ok(message(must(asString(payload?.message)), 1_767_225_600_000)))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("export", "7");
  assert.deepEqual(fake.last("files.save").name, "message-7-2026-01-01.json");
});

test("export_contacts_saves_the_friends_list", async () => {
  const fake = await new Builder("export-messages")
    .answer("people.friends", () =>
      ok([
        { id: "1", name: "ada" },
        { id: "2", name: "zed" },
      ]),
    )
    .answer("people.blocked", () => ok([{ id: "3", name: "troll" }]))
    .start();
  assert(!includes(stringify(fake.slots["settings.page"]), '"contacts"'), `only while Export Contacts is on`);
  await fake.change({ export_contacts: true });
  await fake.click("settings.page", "contacts", "");
  const saved = await fake.finish("files.save", ok({ saved: true }));
  assert.deepEqual(saved.name, "contacts.json");
  const list = must(JSON.parse(must(asString(saved.text))));
  assert.deepEqual(list.friendsAdded, ["ada", "zed"]);
  assert.deepEqual(list.blockedUsers, ["troll"]);
  assert(
    fake.toasts.some((toast) => toast === "Contacts exported successfully as contacts.json"),
    `${inspect(fake.toasts)}`,
  );
  fake.keep_drawings("export-messages-page");
  fake.assert_clean();
});
