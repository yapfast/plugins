import { Builder, asString, includes, must, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// I Remember You in the helper: people who write to you and the places are
// kept, shown, searched, exported and forgotten.
function message(id, author, name) {
  return {
    id: id,
    room: "discord:@me:55",
    body: "hi",
    at: 1_767_225_600_000,
    author: { id: author, name: name, display_name: name },
  };
}

test("people_are_remembered_searched_exported_and_forgotten", async () => {
  const fake = await new Builder("i-remember-you").start();
  await fake.event("message_create", "discord:@me:55", "11", false, message("d:1", "11", "ada"));
  await fake.event("message_create", "discord:@me:55", "11", false, message("d:2", "11", "ada"));
  await fake.event("message_create", "discord:@me:55", "22", false, message("d:3", "22", "bo"));
  await fake.event("message_create", "discord:@me:55", "7", true, {
    id: "d:4",
    room: "discord:@me:55",
    body: "yo",
    at: 5,
    author: { id: "7", name: "me", own: true },
  });
  await fake.event("message_create", "discord:900:56", "33", false, {
    id: "d:5",
    room: "discord:900:56",
    body: "hey",
    at: 6,
    author: { id: "33", name: "cy" },
  });
  await fake.tick("save");
  assert.deepEqual(fake.storage.people?.["11"]?.count, 2);
  // A server's "(id)" copies it.
  assert(includes(stringify(fake.slots["settings.page"]), "copy-server.900"));
  await fake.click("settings.page", "copy-server.900", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "900" });
  assert.deepEqual(fake.last("ui.toast").text, "Server ID copied to clipboard");
  assert(fake.storage.people?.["7"] == null, `not yourself`);
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "ada") && includes(page, "bo") && includes(page, "Direct Messages"), `${page}`);
  await fake.set_widget("settings.page", "search", "bo", "");
  const shown = words(fake.slots["settings.page"]);
  assert(
    includes(shown, "bo") && includes(stringify(fake.slots["settings.page"]), "updated at 2026-01-01"),
    `${shown}`,
  );
  // A click on a row copies the ID, as the original's ID does; the
  // profile button opens the profile.
  await fake.click("settings.page", "copy-user.11", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "11" });
  assert.deepEqual(fake.last("ui.toast").text, "User ID copied to clipboard");
  await fake.click("settings.page", "profile.11", "");
  assert.deepEqual(fake.last("ui.open_profile").person, "11");
  await fake.command("remember", { search: "ada" });
  assert(includes(words(fake.slots.dialog), "ada"));
  await fake.click("settings.page", "export", "");
  const saved = fake.last("files.save");
  assert(includes(must(asString(saved.text)), '"ada"'), `${saved}`);
  await fake.set_widget("settings.page", "search", "", "");
  // Everyone, grouped as the page is.
  await fake.command("remember", {});
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Direct Messages") && includes(dialog, "Server 900") && includes(dialog, "cy"), `${dialog}`);
  fake.keep_drawings("i-remember-you");
  await fake.click("settings.page", "forget", "");
  assert(fake.storage.people != null, `the first click asks`);
  assert(includes(stringify(fake.slots["settings.page"]), "can't be undone"));
  await fake.click("settings.page", "keep", "");
  assert(includes(words(fake.slots["settings.page"]), "Forget everything"));
  await fake.click("settings.page", "forget", "");
  await fake.click("settings.page", "forget", "");
  assert(fake.storage.people == null);
  fake.assert_clean();
});
