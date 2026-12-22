import { Builder, includes, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Decode Base64 in the helper: the button and the menu row decode what the
// message holds, into a dialog or onto the clipboard.
function answer() {
  return ok({
    id: "d:9",
    room: "discord:1:2",
    body: "see aGVsbG8gdGhlcmUsIGZyaWVuZA== ok",
    at: 1,
    author: { id: "5", name: "bo" },
  });
}

test("the_message_is_decoded", async () => {
  const fake = await new Builder("decode-base64").answer("messages.get", () => answer()).start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "decode", "d:9");
  assert(includes(words(fake.slots.dialog), "hello there, friend"));
  await fake.click("dialog", "copy0", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "hello there, friend" });
  await fake.change({ action: "copy" });
  await fake.menu("decode", "d:9");
  assert.deepEqual(fake.last("clipboard.write").text, "hello there, friend");
  fake.keep_drawings("decode-base64");
  fake.assert_clean();
});
