import { Builder, includes, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Preview Message, function pass: the command / keybind / button read the draft of the open
// room (`composer.get_draft {room}`) and show it; the room is found even when the plugin never
// heard `room_selected`.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

test("the_command_and_keybind_read_the_open_rooms_draft", async () => {
  const fake = await new Builder("preview-message").answer("composer.get_draft", () => ok("hey @Bob :wave:")).start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await fake.command("preview", {});
  assert.deepEqual(fake.last("composer.get_draft"), { room: room() });
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "hey @Bob :wave:") && includes(dialog, "15 characters"), `${dialog}`);
  fake.clear();
  await fake.input({ kind: "keybind", action: "preview" });
  assert.deepEqual(fake.last("composer.get_draft"), { room: room() });
});

test("works_when_started_after_the_room_was_opened", async () => {
  const selected = room();
  const fake = await new Builder("preview-message")
    .answer("composer.get_draft", () => ok("draft text"))
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await fake.command("preview", {});
  assert.deepEqual(fake.last("composer.get_draft"), { room: room() }, `no room_selected was ever sent`);
});

test("settings_change_the_preview", async () => {
  const fake = await new Builder("preview-message").answer("composer.get_draft", () => ok("x".repeat(2500))).start();
  await fake.click("composer", "preview", room());
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "2 messages at 2000 each"), `${dialog}`);
  await fake.change({ limit: 4000, counts: false, where: "banner" });
  await fake.click("composer", "preview", room());
  const banner = words(fake.slots.banner);
  assert(!includes(banner, "characters"), `${banner}`);
});
