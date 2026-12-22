import { Builder, asArray, includes, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Message Notifier in the helper: chosen people toast, others don't.
function message(id, room, author) {
  return { id: id, room: room, body: "hey", at: 1, author: { id: author, name: "bo", display_name: "Bo" } };
}

test("chosen_people_toast_and_the_menu_adds_more", async () => {
  const fake = await new Builder("message-notifier").setting("users", "5").start();
  await fake.event("message_create", "discord:@me:3", "9", false, message("m1", "discord:@me:3", "9"));
  assert(!Object.hasOwn(fake.slots, "toast"));
  await fake.event("message_create", "discord:@me:3", "5", false, message("m2", "discord:@me:3", "5"));
  assert(includes(words(fake.slots.toast), "Bo sent a message"));
  assert(includes(stringify(fake.slots.toast), "Click to jump to their dms"), `${fake.slots.toast}`);
  assert.deepEqual(fake.storage.watched?.people?.[0]?.id, "5", `typed ids moved into the list`);
  await fake.menu("watch", "9");
  assert(must(asArray(fake.storage.watched?.people)).some((p) => p.id === "9"));
  await fake.event("message_create", "discord:@me:3", "9", false, message("m3", "discord:@me:3", "9"));
  assert(includes(stringify(fake.slots.toast), "open.2"));
  await fake.click("toast", "open.2", "");
  assert.deepEqual(fake.last("messages.jump_to").message, "m3");
  await fake.menu("watch", "9");
  assert(!must(asArray(fake.storage.watched?.people)).some((p) => p.id === "9"));
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Users"), `${page}`);
  fake.keep_drawings("message-notifier-page");
  fake.assert_clean();
});

test("toasts_for_the_screenshot", async () => {
  const fake = await new Builder("message-notifier")
    .setting("users", "5, 6")
    .answer("servers.list", () => ok([{ id: "5", name: "Lantern", muted: false }]))
    .answer("rooms.get", () => ok({ id: "discord:5:77", name: "general", network: "discord" }))
    .start();
  const first = message("m1", "discord:5:77", "5");
  first.author.display_name = "Marcus";
  first.body = "pushed the fix for the login loop, can someone test it on Windows before I tag the release tonight?";
  await fake.event("message_create", "discord:5:77", "5", false, first);
  await fake.event("message_create", "discord:@me:3", "6", false, message("m2", "discord:@me:3", "6"));
  assert.deepEqual(size(must(asArray(fake.slots.toast?.rows))), 3, `a row each with a divider between`);
  assert(includes(stringify(fake.slots.toast), "Click to jump to Lantern \u{203a} #general"), `${fake.slots.toast}`);
  fake.keep_drawings("message-notifier");
  fake.assert_clean();
});

test("people_picked_from_menus_before_move_into_the_list", async () => {
  const fake = await new Builder("message-notifier").stored("picked", ["7"]).start();
  assert.deepEqual(fake.storage.watched?.people?.[0]?.id, "7");
  assert(fake.storage.picked == null);
  await fake.event("message_create", "discord:@me:3", "7", false, message("m1", "discord:@me:3", "7"));
  assert(includes(words(fake.slots.toast), "Bo sent a message"));
});
