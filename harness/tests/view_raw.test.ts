import {
  Builder,
  asString,
  denied,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  range,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// ViewRaw in the helper: each menu row reads its subject and shows its raw
// data in a dialog; the buttons copy.
const ROOM = "discord:111111111111111111:222222222222222222";
function message() {
  return ok({
    id: "d:9",
    room: ROOM,
    body: "hi @Ann",
    body_raw: "hi <@5>",
    at: 1,
    author: { id: "5", name: "ann", email: "ann@example.test" },
    deleted: true,
  });
}

test("a_message_shows_and_copies", async () => {
  const fake = await new Builder("view-raw").answer("messages.get", () => message()).start();
  const button = stringify(fake.slots["message.actions"]);
  assert(includes(button, "View raw"), `${button}`);
  assert(
    includes(stringify(fake.slots["settings.page"]), "Remove sensitive data") ||
      includes(stringify(fake.slots["settings.page"]), "strip_sensitive_data"),
  );
  await fake.event("room_selected", ROOM, null, true, {});
  await fake.menu("message", "d:9");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" });
  const shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "Raw Message Data") &&
      includes(shown, "Message Content") &&
      includes(shown, "hi <@5>") &&
      includes(shown, "Copy Message Data"),
    `${shown}`,
  );
  assert(
    !includes(shown, "ann@example.test") && !includes(shown, "deleted"),
    `sensitive data and logger fields are stripped: ${shown}`,
  );
  // Keys are alphabetical.
  assert(must(indexOf(shown, "author")) < must(indexOf(shown, "body")));
  fake.keep_drawings("view-raw");
  await fake.click("dialog", "copy_data", "");
  const copied = must(asString(fake.last("clipboard.write").text));
  assert(includes(copied, '"body_raw": "hi <@5>"') && !includes(copied, "email"), `${copied}`);
  // Discord's ids: bare snowflakes, the room as channel_id and guild_id.
  assert(
    includes(copied, '"id": "9"') &&
      includes(copied, '"channel_id": "222222222222222222"') &&
      includes(copied, '"guild_id": "111111111111111111"'),
    `${copied}`,
  );
  assert(!includes(copied, "discord:") && !includes(copied, "d:9"), `${copied}`);
  await fake.click("dialog", "copy_content", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "hi <@5>" });
  // The menu's second row copies the content at once.
  await fake.menu("message_copy", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "hi <@5>" });
  fake.assert_clean();
});

test("settings_change_behaviour", async () => {
  const fake = await new Builder("view-raw").answer("messages.get", () => message()).start();
  await fake.event("room_selected", ROOM, null, true, {});
  await fake.change({ strip_sensitive_data: false });
  await fake.menu("message", "d:9");
  assert(includes(stringify(fake.slots.dialog), "ann@example.test"));
  // The toolbar button follows its setting.
  await fake.change({ click_method: "copy" });
  assert(includes(stringify(fake.slots["message.actions"]), "Copy raw content"));
  await fake.click("message.actions", "raw", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "hi <@5>" });
  assert(
    fake.toasts.some((t) => includes(t, "Content copied")),
    `${inspect(fake.toasts)}`,
  );
  await fake.change({ hover_button: false });
  assert(!Object.hasOwn(fake.slots, "message.actions"));
  await fake.change({ hover_button: true, click_method: "view" });
  await fake.click("message.actions", "raw", "d:9");
  assert(includes(stringify(fake.slots.dialog), "Raw Message Data"));
  fake.assert_clean();
});

test("an_empty_message_and_a_failed_read_are_quiet", async () => {
  const fake = await new Builder("view-raw")
    .answer("messages.get", () => ok({ id: "d:9", body: "", author: { id: "5" } }))
    .answer("people.get", () => denied("no"))
    .start();
  await fake.menu("message_copy", "d:9");
  assert(isEmpty(fake.called_with("clipboard.write")));
  assert(
    fake.toasts.some((t) => t === "Can't copy empty message."),
    `${inspect(fake.toasts)}`,
  );
  await fake.menu("user", "5");
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't read")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("people_conversations_servers_and_roles", async () => {
  const fake = await new Builder("view-raw")
    .answer("people.get", () => ok({ id: "5", name: "ann", phone: "1", display_name: "Ann" }))
    .answer("people.profile", () => ok({ id: "5", name: "ann", bio: "hello", role_names: ["Mod"] }))
    .answer("rooms.get", () => ok({ id: "x", name: "general", network: "discord" }))
    .answer("servers.list", () =>
      ok([
        { id: "111111111111111111", name: "Den", muted: false },
        { id: "3", name: "Other" },
      ]),
    )
    .answer("servers.details", () =>
      ok({ roles: [{ id: "7", name: "Mod", position: 2 }], emojis: [{ id: "8", name: "ok" }], stickers: [] }),
    )
    .start();
  await fake.event("room_selected", ROOM, null, true, {});
  await fake.menu("user", "5");
  let shown = stringify(fake.slots.dialog);
  assert(includes(shown, "Raw User Data") && includes(shown, "Ann") && !includes(shown, "phone"), `${shown}`);
  await fake.menu("profile", "5");
  assert.deepEqual(fake.last("people.profile"), { person: "5", server: "111111111111111111" });
  assert(includes(stringify(fake.slots.dialog), "Raw Profile Data") && includes(stringify(fake.slots.dialog), "hello"));
  await fake.menu("channel", ROOM);
  assert(
    includes(stringify(fake.slots.dialog), "Raw Channel Data") && includes(stringify(fake.slots.dialog), "general"),
  );
  await fake.menu("server", "111111111111111111");
  shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "Raw Server Data") && includes(shown, "Den") && includes(shown, "emojis") && includes(shown, "Mod"),
    `${shown}`,
  );
  await fake.menu("role", "111111111111111111:7");
  shown = stringify(fake.slots.dialog);
  assert(
    includes(shown, "Raw Role Data") && includes(shown, '\\"position\\": 2') && !includes(shown, "emojis"),
    `${shown}`,
  );
  await fake.menu("role", "7");
  assert(fake.toasts.some((t) => includes(t, "Open the role from a server")));

  fake.assert_clean();
});

test("a_long_json_is_cut_into_cells", async () => {
  const body = "x".repeat(300);
  const fake = await new Builder("view-raw")
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        body: structuredClone(body),
        body_raw: structuredClone(body),
        attachments: range(0, 4000).map((i) => ({ name: `file-${i}.png` })),
      }),
    )
    .start();
  await fake.menu("message", "d:9");
  await fake.wait_for("the raw message dialog", (f) => Object.hasOwn(f.slots, "dialog"));
  const shown = stringify(fake.slots.dialog);
  assert(includes(shown, "cut short"), `the 4000 files don't fit`);
  await fake.click("dialog", "copy_data", "");
  await fake.wait_for("the full JSON copy", (f) => f.calls.some((c) => c.method === "clipboard.write"));
  assert(includes(must(asString(fake.last("clipboard.write").text)), "file-3999.png"), `copy holds everything`);
  fake.assert_clean();
});
