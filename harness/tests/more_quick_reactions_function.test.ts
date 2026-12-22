import { Builder, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// More Quick Reactions, function pass: the hover-bar / menu button reacts with the message
// item and the emoji in a form `messages.react` takes (with `add: true`), in the open room,
// also when the plugin started after it was opened.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

test("a_button_reacts_to_the_message_in_the_open_room", async () => {
  const fake = await new Builder("more-quick-reactions")
    .setting("emojis", `👍 ❤️ wave:${real.EMOJI} <:party:${real.EMOJI}> <a:dance:${real.EMOJI}>`)
    .start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await fake.click("message.actions", "r0", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react"), {
    room: room(),
    message: "d:1400000000000000001",
    emoji: "👍",
    add: true,
  });
  await fake.click("menu.message", "r2", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, `wave:${real.EMOJI}`);
  await fake.click("menu.message", "r3", real.menu_message(real.MESSAGE));
  assert.deepEqual(
    fake.last("messages.react").emoji,
    `<:party:${real.EMOJI}>`,
    `a pasted <:name:id> goes as it is: the host takes it`,
  );
  await fake.click("menu.message", "r4", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, `<a:dance:${real.EMOJI}>`);
});

test("works_when_started_after_the_room_was_opened", async () => {
  const selected = room();
  const fake = await new Builder("more-quick-reactions")
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await fake.click("message.actions", "r1", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react"), {
    room: room(),
    message: "d:1400000000000000001",
    emoji: "❤️",
    add: true,
  });
});

test("settings_change_what_is_offered", async () => {
  const fake = await new Builder("more-quick-reactions").start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await fake.change({ emojis: "🎉 🥳", reaction_count: 2 });
  await fake.click("message.actions", "r0", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.react").emoji, "🎉");
  fake.clear();
  await fake.click("menu.message", "r2", real.menu_message(real.MESSAGE));
  assert(isEmpty(fake.called_with("messages.react")), `only two reactions are listed`);
});
