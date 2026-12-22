import { Builder, asString, includes, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// Image Filename in the helper: pictures' names go under their message.
function message(id, files) {
  return { id: id, room: "discord:1:2", body: "look", at: 1, author: { id: "7", name: "ada" }, attachments: files };
}

function file(name, kind) {
  return { id: name, name: name, bytes: 3000, media: "discord://x", content_type: kind };
}

test("names_come_from_history_and_new_messages", async () => {
  const fake = await new Builder("image-filename")
    .answer("messages.history", () => ok([message("d:1", [file("cat.png", "image/png"), file("a.txt", "text/plain")])]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  const line = await fake.decorate("discord:1:2", "d:1", "7", "look", false);
  assert.deepEqual(line.annotation?.text, "cat.png");
  await fake.event("message_create", "discord:1:2", "7", false, message("d:2", [file("b.gif", "image/gif")]));
  assert.deepEqual((await fake.decorate("discord:1:2", "d:2", "7", "look", false))?.annotation?.text, "b.gif");
  const none = await fake.decorate("discord:1:2", "d:3", "7", "look", false);
  assert(none?.annotation == null || none?.annotation == null);
  fake.assert_clean();
});

test("settings_widen_and_size_it", async () => {
  const fake = await new Builder("image-filename")
    .setting("all_files", true)
    .setting("sizes", true)
    .answer("messages.history", () => ok([]))
    .start();
  await fake.event("message_create", "discord:1:2", "7", false, message("d:5", [file("a.txt", "text/plain")]));
  assert.deepEqual((await fake.decorate("discord:1:2", "d:5", "7", "look", false))?.annotation?.text, "a.txt (2 KB)");
});

test("a_row_of_pictures_for_the_screenshot", async () => {
  const files = [
    {
      id: "f1",
      name: "IMG_20261121_183455_holiday_in_the_mountains_with_everyone_final_v2.jpg",
      bytes: 4_812_000,
      media: "discord://f1",
      content_type: "image/jpeg",
    },
    { id: "f2", name: "cat.gif", bytes: 912_000, media: "discord://f2", content_type: "image/gif" },
    { id: "f3", name: "screenshot.png", bytes: 230_000, media: "discord://f3", content_type: "image/png" },
  ];
  const fake = await new Builder("image-filename")
    .setting("sizes", true)
    .answer("messages.history", () => ok([message("d:10", structuredClone(files))]))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  const line = await fake.decorate("discord:1:2", "d:10", "7", "look", false);
  const text = must(asString(line.annotation?.text));
  assert(includes(text, "cat.gif (890 KB)") && includes(text, "(4.6 MB)"), `${text}`);
  fake.keep_drawings("image-filename");
  fake.assert_clean();
});

test("full_addresses_when_asked_and_for_gifs", async () => {
  const files = [
    {
      id: "f1",
      name: "cat.png",
      bytes: 10,
      media: "https://cdn.discordapp.com/attachments/2/31/cat.png",
      content_type: "image/png",
    },
    {
      id: "f2",
      name: "dance.gif",
      bytes: 10,
      media: "https://cdn.discordapp.com/attachments/2/32/dance.gif",
      content_type: "image/gif",
    },
  ];
  const fake = await new Builder("image-filename").answer("messages.history", () => ok([])).start();
  await fake.event("message_create", "discord:1:2", "7", false, message("d:20", files));
  let text = structuredClone((await fake.decorate("discord:1:2", "d:20", "7", "look", false))?.annotation?.text);
  assert.deepEqual(
    text,
    "cat.png, https://cdn.discordapp.com/attachments/2/32/dance.gif",
    `a GIF by its address, as the original`,
  );
  await fake.change({ show_full_url: true });
  text = structuredClone((await fake.decorate("discord:1:2", "d:20", "7", "look", false))?.annotation?.text);
  assert.deepEqual(
    text,
    "https://cdn.discordapp.com/attachments/2/31/cat.png, https://cdn.discordapp.com/attachments/2/32/dance.gif",
  );
  fake.assert_clean();
});
