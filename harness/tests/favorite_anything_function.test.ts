import { Builder, asArray, includes, must, ok, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Favorite Anything, function pass: the message menu's `d:<snowflake>` target reaches
// `messages.get` on the open room, links are kept, and send/insert put clean text on the wire.
function on_screen(parts, files) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", parts);
  view.attachments = files;
  return view;
}

async function fake_with(view) {
  return await new Builder("favorite-anything").answer("messages.get", () => ok(structuredClone(view))).start();
}

function no_internal_ids(text) {
  for (const bad of ["discord:", "d:14", "n:", "e:14"]) {
    assert(!includes(text, bad), `\`${bad}\` leaked into ${text}`);
  }
}

test("the_menu_target_is_asked_by_the_open_room_and_item", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = on_screen(
    [real.Text("lol <https://tenor.com/view/cat-dance-123> "), { kind: "User", id: real.BOB, name: "Bob" }],
    [],
  );
  const fake = await fake_with(view);
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  await fake.menu("favourite", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get"), { room: room, message: real.message_id(real.MESSAGE) });
  assert.deepEqual(fake.storage.all, [{ text: "https://tenor.com/view/cat-dance-123", folder: "Favourites" }]);
  // Insert puts the link and a space in the composer of the room the tab is in.
  await fake.click("picker.tab", "use.0", room);
  assert.deepEqual(fake.last("composer.insert"), { room: room, text: "https://tenor.com/view/cat-dance-123 " });
  // "Sends it at once" sends exactly the link.
  await fake.change({ click: "send" });
  await fake.click("picker.tab", "use.0", room);
  assert.deepEqual(fake.last("messages.send"), { room: room, body: "https://tenor.com/view/cat-dance-123" });
  await fake.change({ copy_button: true });
  await fake.click("picker.tab", "copy.0", room);
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://tenor.com/view/cat-dance-123" });
  for (const call of fake.calls.filter(
    (c) => c.method === "messages.send" || c.method === "composer.insert" || c.method === "clipboard.write",
  )) {
    no_internal_ids(stringify(call.payload).replaceAll(real.room(real.GUILD, real.CHANNEL), "ROOM"));
  }
});

test("works_when_started_after_the_room_was_opened", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const selected = structuredClone(room);
  const view = on_screen([real.Text("https://tenor.com/view/x-1")], []);
  const fake = await new Builder("favorite-anything")
    .answer("messages.get", () => ok(structuredClone(view)))
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await fake.menu("favourite", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get").room, room, `no room_selected was ever sent`);
  const value = asArray(fake.storage.all);
  assert.deepEqual(value == null ? null : size(value), 1);
});

test("settings_whole_text_files_duplicates_and_folder", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const file = [
    {
      id: `${real.message_id(real.MESSAGE)}:0`,
      name: "cat.gif",
      bytes: 3,
      media: "https://cdn.discordapp.com/a/cat.gif",
    },
  ];
  const view = on_screen([real.Text("look https://example.test/a.gif here")], file);
  const fake = await fake_with(view);
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  await fake.change({ whole: "text", files: false, folder: "Memes" });
  await fake.menu("favourite", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.storage.all, [{ text: "look https://example.test/a.gif here", folder: "Memes" }]);
  await fake.menu("favourite", real.menu_message(real.MESSAGE));
  assert.deepEqual(size(must(asArray(fake.storage.all))), 1, `duplicates prevented`);
  assert.deepEqual(must(fake.toasts.at(-1)), "Already in your favourites");
  await fake.change({ prevent_duplicates: false, whole: "links", files: true });
  await fake.menu("favourite", real.menu_message(real.MESSAGE));
  const all = structuredClone(must(asArray(fake.storage.all)));
  assert.deepEqual(size(all), 3, `${inspect(all)}`);
  assert.deepEqual(all[1]?.media, "https://cdn.discordapp.com/a/cat.gif");
  assert.deepEqual(all[2]?.text, "https://example.test/a.gif");
});
