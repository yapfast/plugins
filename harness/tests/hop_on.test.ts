import { Builder, includes, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Hop On in the helper: a matching message in the open room offers a button,
// and the button opens the address.
function message(body) {
  return { id: "d:9", room: "discord:1:2", body: body, at: 1, author: { id: "7", name: "ada", display_name: "Ada" } };
}

test("a_match_offers_the_link", async () => {
  const fake = await new Builder("hop-on").setting("url", "https://example.test/play").start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.event("message_create", "discord:1:3", "7", false, message("hop on fn"));
  assert(!Object.hasOwn(fake.slots, "toast"), `another room`);
  await fake.event("message_create", "discord:1:2", "7", false, message("nothing"));
  assert(!Object.hasOwn(fake.slots, "toast"));
  await fake.event("message_create", "discord:1:2", "7", false, message("Hop on FN"));
  const toast = words(fake.slots.toast);
  assert(includes(toast, "Ada: Hop on FN") && includes(toast, "Open"), `${toast}`);
  assert(includes(stringify(fake.slots.toast), "Opens example.test"), `what the button opens`);
  fake.keep_drawings("hop-on");
  await fake.click("toast", "hop", "discord:1:2");
  assert.deepEqual(fake.last("open.url"), { url: "https://example.test/play" });
  assert(!Object.hasOwn(fake.slots, "toast"), `the toast goes once used`);
  fake.assert_clean();
});

test("a_blocked_person_is_skipped_as_in_the_original", async () => {
  const fake = await new Builder("hop-on")
    .setting("url", "https://example.test/play")
    .answer("people.blocked", () => ok([{ id: "discord:7", name: "ada" }]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  await fake.event("message_create", "discord:1:2", "7", false, message("Hop on FN"));
  assert(!Object.hasOwn(fake.slots, "toast"), `someone blocked offers nothing`);
  fake.assert_clean();
});
