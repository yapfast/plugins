import { Builder, includes, isEmpty, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Decode Base64 with the real shapes: the hover button's subject and the menu target are
// `d:<snowflake>`, `messages.get` of the open room answers the TIMELINE view (rendered body),
// and the room may never have been announced to the plugin.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function message() {
  return ok(
    real.timeline_message(room(), real.message_id(real.MESSAGE), real.ALICE, "Alice", [
      real.Text("hey "),
      { kind: "User", id: real.BOB, name: "Bob" },
      real.Text(" aGVsbG8gdGhlcmUsIGZyaWVuZA== and "),
      { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    ]),
  );
}

test("the_hover_button_and_the_menu_row_decode_the_open_message_even_without_room_selected", async () => {
  const fake = await new Builder("decode-base64")
    .answer("messages.get", () => message())
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .start();
  await fake.click("message.actions", "decode", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get"), { room: room(), message: "d:1400000000000000001" });
  assert(includes(words(fake.slots.dialog), "hello there, friend"));
  await fake.change({ action: "copy" });
  await fake.menu("decode", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("clipboard.write"), { text: "hello there, friend" });
});

test("only_readable_pieces_and_the_length_setting_decide", async () => {
  let fake = await new Builder("decode-base64")
    .setting("action", "copy")
    .answer("messages.get", () => message())
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .start();
  await fake.change({ min_length: 40 });
  fake.toasts.length = 0;
  await fake.menu("decode", "d:1400000000000000001");
  assert(
    fake.toasts.some((t) => t.startsWith("No Base64")),
    `${inspect(fake.toasts)}`,
  );
  // A snowflake in the body is digits, which are valid base64 but not text: never offered.
  fake = await new Builder("decode-base64")
    .setting("action", "copy")
    .setting("min_length", 8)
    .answer("messages.get", () =>
      ok(
        real.timeline_message(real.room(real.GUILD, real.CHANNEL), "d:1", real.ALICE, "Alice", [
          real.Text("ids 1206166457415639042 1300000000000000001"),
        ]),
      ),
    )
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .start();
  await fake.menu("decode", "d:1");
  assert(isEmpty(fake.called_with("clipboard.write")), `${inspect(fake.called_with("clipboard.write"))}`);
});

test("the_button_setting_shows_or_hides_the_hover_row", async () => {
  const fake = await new Builder("decode-base64").start();
  assert(Object.hasOwn(fake.slots, "message.actions"));
  await fake.change({ button: false });
  assert(!Object.hasOwn(fake.slots, "message.actions") || fake.slots["message.actions"] == null);
});
