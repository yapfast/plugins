import { Builder, asString, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Image Filename, function pass: history (timeline shape) and live events (live shape) both
// reach decorate, which asks by the `d:<snowflake>` item.
const CDN = "https://cdn.discordapp.com/attachments/1/2/cat.png?ex=1&is=2&hm=3";
function timeline(row, files) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.timeline_message(room, row, real.ALICE, "Alice", [real.Text("look")]);
  view.attachments = files;
  return view;
}

function live(snowflake, files) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.message(room, snowflake, real.ALICE, "Alice", [real.Text("look")]);
  view.attachments = files;
  return view;
}

function text(decoration) {
  return asString(decoration?.annotation?.text);
}

test("history_of_the_open_room_names_pictures_under_their_message", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const row = real.message_id(real.MESSAGE);
  const files = [
    { id: `${row}:0`, name: "cat.png", bytes: 3000, media: CDN, content_type: "image/png" },
    {
      id: `${row}:1`,
      name: "notes.txt",
      bytes: 5,
      media: "https://cdn.discordapp.com/x/notes.txt",
      content_type: "text/plain",
    },
  ];
  const answer = timeline(row, files);
  const fake = await new Builder("image-filename").answer("messages.history", () => ok([answer])).start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  assert.deepEqual(fake.last("messages.history").room, room);
  const d = await fake.decorate(room, row, "Alice", "look", false);
  assert.deepEqual(text(d), "cat.png", `${d}`);
  // Show-full-url / sizes / all files switch the line.
  await fake.change({ all_files: true, sizes: true });
  assert.deepEqual(text(await fake.decorate(room, row, "Alice", "look", false)), "cat.png (2 KB), notes.txt (5 B)");
  await fake.change({ show_full_url: true, sizes: false, all_files: false });
  assert.deepEqual(
    text(await fake.decorate(room, row, "Alice", "look", false)),
    CDN,
    `the full address on the wire is what the host gave`,
  );
  fake.assert_clean();
});

test("live_messages_with_live_attachment_ids_decorate_by_item", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("image-filename").answer("messages.history", () => ok([])).start();
  const files = [real.live_attachment(real.MESSAGE, 0, "dog.gif", "https://cdn.discordapp.com/a/dog.gif")];
  const view = live(real.MESSAGE, files);
  view.attachments[0].content_type = "image/gif";
  await fake.event("message_create", room, real.ALICE, false, view);
  const item = real.message_id(real.MESSAGE);
  assert.deepEqual(
    text(await fake.decorate(room, item, "Alice", "look", false)),
    "https://cdn.discordapp.com/a/dog.gif",
    `a GIF shows its address`,
  );
  // An edit that removes the files clears the line.
  await fake.event("message_update", room, real.ALICE, false, live(real.MESSAGE, []));
  assert((await fake.decorate(room, item, "Alice", "look", false)) == null);
});

test("min_setting_and_other_messages", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("image-filename")
    .setting("min", 2)
    .answer("messages.history", () => ok([]))
    .start();
  const one = [{ id: "1400000000000000001:0", name: "a.png", bytes: 1, media: CDN, content_type: "image/png" }];
  await fake.event("message_create", room, real.ALICE, false, live(real.MESSAGE, one));
  assert(
    (await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", "x", false)) == null,
    `one picture is under min 2`,
  );
  assert((await fake.decorate(room, real.message_id("1400000000000000777"), "Alice", "x", false)) == null);
});
