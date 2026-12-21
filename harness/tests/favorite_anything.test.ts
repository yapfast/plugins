import {
  Builder,
  asArray,
  asString,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Favorite Anything in the helper: a message's link is favourited from its
// menu, drawn in the picker tab, inserted on a click, and removed.
test("favourites_are_kept_and_used", async () => {
  const fake = await new Builder("favorite-anything")
    .answer("messages.get", () =>
      ok({
        id: "7",
        room: "discord:1:2",
        body: "lol https://tenor.com/view/cat-dance-123",
        at: 0,
        author: { id: "1", name: "zoe" },
      }),
    )
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("favourite", "7");
  assert.deepEqual(must(fake.toasts.at(-1)), "Added 1 to Favourites");
  await fake.command("fav", { what: "¯\\_(ツ)_/¯", folder: "Faces" });
  const tab = words(fake.slots["picker.tab"]);
  assert(includes(tab, "tenor.com/view/cat-dance-123") && includes(tab, "Faces"), `${tab}`);
  fake.keep_drawings("favorite-anything");
  await fake.click("picker.tab", "use.0", "discord:1:2");
  assert.deepEqual(fake.last("composer.insert"), {
    room: "discord:1:2",
    text: "https://tenor.com/view/cat-dance-123 ",
  });
  await fake.click("picker.tab", "del.0", "discord:1:2");
  await fake.click("dialog", "confirm.ok", "");
  assert.deepEqual(size(must(asArray(fake.storage.all))), 1);
  fake.assert_clean();
});

test("files_are_favourited_and_sent_again", async () => {
  const fake = await new Builder("favorite-anything")
    .answer("messages.get", () =>
      ok({
        id: "d:8",
        room: "discord:1:2",
        body: "",
        at: 0,
        author: { id: "1", name: "zoe" },
        attachments: [{ id: "a", name: "cat.gif", bytes: 3, media: "discord://att/a" }],
      }),
    )
    .answer("media.get", () => ok({ bytes: 3, bytes_base64: "R0lG" }))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("favourite", "d:8");
  assert(includes(words(fake.slots["picker.tab"]), "cat.gif"));
  await fake.click("picker.tab", "use.0", "discord:1:2");
  const sent = fake.last("messages.send");
  assert.deepEqual(sent.attachments, [{ name: "cat.gif", bytes_base64: "R0lG" }]);
});

test("remove_asks_first_and_the_page_imports_exports_and_resets", async () => {
  const fake = await new Builder("favorite-anything")
    .stored("all", [
      { text: "https://a.example/1", folder: "B" },
      { text: "https://a.example/2", folder: "A" },
    ])
    .answer("files.save", () => ok({ saved: true, name: "favourites.json" }))
    .answer("files.open", () => ok({ opened: true, body: 9, name: "f.json", bytes: 60, type: "application/json" }))
    .answer("http.read", () =>
      ok({ data_base64: "eyJmYXZvdXJpdGVzIjpbeyJ0ZXh0IjoiaHR0cHM6Ly9iIiwiZm9sZGVyIjoiRiJ9XX0=", eof: true }),
    )
    .start();
  // GifCollections asks before a delete unless told to skip it.
  await fake.click("picker.tab", "del.0", "discord:1:2");
  assert(includes(words(fake.slots.dialog), "Are you sure?"));
  assert.deepEqual(size(must(asArray(fake.storage.all))), 2);
  await fake.click("dialog", "confirm.ok", "");
  assert.deepEqual(size(must(asArray(fake.storage.all))), 1);
  // The page: the manifest's form, then Import / Export / Reset.
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, "Export collections"), `${page}`);
  await fake.click("settings.page", "export", "");
  assert(includes(must(asString(fake.last("files.save").text)), "https://a.example/2"));
  await fake.click("settings.page", "import", "");
  assert(includes(words(fake.slots.dialog), "overwrite"));
  await fake.click("dialog", "confirm.ok", "");
  assert.deepEqual(fake.storage.all, [{ text: "https://b", folder: "F" }]);
  assert(!isEmpty(fake.called_with("http.release")));
  await fake.click("settings.page", "reset", "");
  await fake.click("dialog", "confirm.ok", "");
  assert.deepEqual(fake.storage.all, []);
  fake.keep_drawings("favorite-anything-page");
  fake.assert_clean();
});

test("folders_sort_and_duplicates_follow_the_settings", async () => {
  const fake = await new Builder("favorite-anything")
    .setting("prevent_duplicates", false)
    .setting("folder_order", "desc")
    .setting("copy_button", true)
    .setting("skip_confirm", true)
    .start();
  await fake.command("fav", { what: "x", folder: "Alpha" });
  await fake.command("fav", { what: "x", folder: "Beta" });
  const tab = words(fake.slots["picker.tab"]);
  assert(must(indexOf(tab, "Beta")) < must(indexOf(tab, "Alpha")), `${tab}`);
  assert(includes(tab, "Copy link"));
  await fake.click("picker.tab", "copy.0", "discord:1:2");
  assert.deepEqual(fake.last("clipboard.write"), { text: "x" });
  await fake.click("picker.tab", "del.0", "discord:1:2");
  assert.deepEqual(size(must(asArray(fake.storage.all))), 1, `skipped the dialog`);
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("favorite-anything").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"The tab"'), `${page}`);
  fake.keep_drawings("favorite-anything-settings");
});
