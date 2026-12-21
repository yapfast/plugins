import { Builder, asString, isEmpty, ok, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// fast-delete-channels in the real plugin helper: the switch marks the open server's channel rows with a trash button;
// a press on one asks Yapfast to delete that channel (channels.delete); with Ask before deleting on, a dialog comes first.
function rooms() {
  return ok([
    { id: "discord:1:10", name: "general", network: "discord", server: "discord:1" },
    { id: "discord:2:20", name: "other", network: "discord", server: "discord:2" },
    { id: "discord:@me:30", name: "ann", network: "discord", dm: true },
  ]);
}

async function start(confirm) {
  return await new Builder("fast-delete-channels")
    .answer("rooms.list", () => rooms())
    .answer("rooms.selected", () =>
      ok({ id: "discord:1:10", name: "general", network: "discord", server: "discord:1" }),
    )
    .setting("confirm", confirm)
    .start();
}

test("starts_clean", async () => {
  const fake = await new Builder("fast-delete-channels").start();
  fake.assert_clean();
});

test("the_switch_marks_only_the_open_servers_channels_and_a_press_deletes", async () => {
  const fake = await start(false);
  await fake.change({ show_trash: true });
  const marks = fake.called_with("ui.mark_row").map((m) => asString(m.room) ?? "");
  assert.deepEqual(marks, ["discord:1:10"], `${inspect(marks)}`);
  await fake.input({ kind: "widget", slot: "channel.rows", id: "trash", value: "", subject: "discord:1:10" });
  assert.deepEqual(fake.called_with("channels.delete"), [{ room: "discord:1:10" }]);
  fake.assert_clean();
});

test("ask_before_deleting_waits_for_the_dialog", async () => {
  const fake = await start(true);
  await fake.input({ kind: "widget", slot: "channel.rows", id: "trash", value: "", subject: "discord:1:10" });
  assert(isEmpty(fake.called_with("channels.delete")));
  await fake.click("dialog", "delete_yes", "");
  assert.deepEqual(size(fake.called_with("channels.delete")), 1);
  fake.assert_clean();
});
