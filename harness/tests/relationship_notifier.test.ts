import { Builder, asString, includes, isEmpty, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Relationship Notifier in the helper: a friend going is told and logged.
test("a_removed_friend_is_told_and_logged", async () => {
  const fake = await new Builder("relationship-notifier")
    .answer("people.get", () => ok({ id: "5", name: "cy" }))
    .start();
  await fake.event("relationship_remove", null, null, false, { person: "5", was: "friend" });
  assert.deepEqual(fake.last("notify.send").text, "cy removed you as a friend.");
  await fake.event("relationship_add", null, null, false, { person: "5" });
  assert.deepEqual(size(fake.called_with("notify.send")), 1, `additions are off by default`);
  assert(includes(words(fake.slots.toast), "cy removed you as a friend."));
  await fake.click("toast", "profile", "");
  assert.deepEqual(fake.last("ui.open_profile").person, "5");
  await fake.command("relationships", {});
  assert(includes(words(fake.slots.dialog), "cy removed you as a friend."));
  const dialog = stringify(fake.slots.dialog);
  assert(
    includes(dialog, '"kind":"item"') && includes(dialog, '"width":32'),
    `each change a row with its picture's box and time: ${dialog}`,
  );
  assert(includes(stringify(fake.slots.toast), '"width":40'), `${fake.slots.toast}`);
  fake.keep_drawings("relationship-notifier");
  fake.assert_clean();
});

test("leaving_a_server_or_a_group_is_told", async () => {
  const fake = await new Builder("relationship-notifier").start();
  await fake.event("server_remove", null, null, false, { server: "9", name: "Lantern" });
  assert.deepEqual(fake.last("notify.send").text, "You were removed from the server Lantern.");
  await fake.event("group_dm_remove", null, null, false, { room: "discord:@me:4", name: "trip crew" });
  assert.deepEqual(fake.last("notify.send").text, "You were removed from the group trip crew.");
  await fake.event("relationship_remove", null, null, false, { person: "5", name: "cy", was: "friend" });
  assert.deepEqual(fake.last("notify.send").text, "cy removed you as a friend.");
  assert(isEmpty(fake.called_with("people.get")), `the name came with the event`);
});

test("offline_removals_are_told_at_start", async () => {
  const fake = await new Builder("relationship-notifier")
    .stored("snapshot", {
      friends: { "1": { name: "ada" }, "2": { name: "bo" } },
      servers: { "10": { name: "Fox Den" }, "11": { name: "Old" } },
    })
    .answer("people.friends", () => ok([{ id: "2", name: "bo" }]))
    .answer("servers.list", () => ok([{ id: "10", name: "Fox Den", muted: false }]))
    .start();
  assert(fake.called_with("timers.after").some((timer) => timer.tag === "offline"));
  await fake.tick("offline");
  const told = fake.called_with("notify.send").map((n) => asString(n.text) ?? "");
  assert.deepEqual(told, ["You are no longer friends with ada.", "You are no longer in the server Old."]);
  assert.deepEqual(fake.storage.snapshot?.friends, { "2": { name: "bo" } });
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "offline_removals") && includes(page, "Added"), `${page}`);
  fake.keep_drawings("relationship-notifier-page");
  fake.assert_clean();
});

test("offline_removals_off_tells_nothing", async () => {
  const fake = await new Builder("relationship-notifier")
    .setting("offline_removals", false)
    .stored("snapshot", { friends: { "1": { name: "ada" } }, servers: {} })
    .answer("people.friends", () => ok([{ id: "2", name: "bo" }]))
    .answer("servers.list", () => ok([]))
    .start();
  await fake.tick("offline");
  assert(isEmpty(fake.called_with("notify.send")));
});
