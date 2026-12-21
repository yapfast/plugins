import { Builder, base64, denied, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Copy File Contents with the real host's shapes: the menu hands `d:<snowflake>`,
// the open room comes from `rooms.selected`, attachments are timeline-shaped.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function with_files(files) {
  const view = real.timeline_message(room(), real.message_id(real.MESSAGE), real.ALICE, "Alice", []);
  view.attachments = files;
  return view;
}

function file(index, name, bytes) {
  return {
    id: real.menu_image(real.message_id(real.MESSAGE), index),
    name: name,
    bytes: bytes,
    media: `https://cdn.discordapp.com/attachments/${real.CHANNEL}/${real.MESSAGE}/${name}`,
  };
}

test("the_message_item_and_the_open_room_reach_messages_get_and_the_text_reaches_the_clipboard", async () => {
  const text = "line one\r\nline two\r\n";
  const encoded = base64(Buffer.from(text));
  const fake = await new Builder("copy-file-contents")
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("messages.get", () => ok(with_files([file(0, "pic.png", 5), file(1, "notes.txt", 20)])))
    .answer("media.get", () => ok({ bytes: 20, bytes_base64: encoded }))
    .start();
  // No room_selected event was ever seen (the plugin started with the room open).
  await fake.menu("copy", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get"), { room: room(), message: "d:1400000000000000001" });
  assert.deepEqual(
    fake.last("media.get").url,
    `https://cdn.discordapp.com/attachments/${real.CHANNEL}/${real.MESSAGE}/notes.txt`,
  );
  assert.deepEqual(fake.last("clipboard.write"), { text: text });
  // unix_lines setting.
  await fake.change({ unix_lines: true });
  await fake.menu("copy", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("clipboard.write"), { text: "line one\nline two\n" });
  // toast off: no toast.
  fake.toasts.length = 0;
  await fake.change({ toast: false });
  await fake.menu("copy", real.menu_message(real.MESSAGE));
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("settings_choose_which_files_count", async () => {
  const fake = await new Builder("copy-file-contents")
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("messages.get", () => ok(with_files([file(0, "level.xyz", 3)])))
    .answer("media.get", () => ok({ bytes: 3, bytes_base64: base64(Buffer.from("abc", "latin1")) }))
    .start();
  await fake.menu("copy", "d:1400000000000000001");
  assert(isEmpty(fake.called_with("clipboard.write")), `an unknown extension isn't a text file`);
  await fake.change({ extensions: ".xyz, pdq" });
  await fake.menu("copy", "d:1400000000000000001");
  assert.deepEqual(fake.last("clipboard.write"), { text: "abc" });
});

// An own message sent this session is `n:<nonce>` on the timeline but the menu hands its
// item `d:<snowflake>`, which `messages.get` on the open room doesn't find (seed #7):
// the port must say so rather than copy nothing in silence.
test("a_message_the_host_cannot_find_is_said", async () => {
  const fake = await new Builder("copy-file-contents")
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("messages.get", () => denied("no such message"))
    .start();
  await fake.menu("copy", "d:1400000000000000001");
  assert(
    fake.toasts.some((t) => t.startsWith("Couldn't read that message")),
    `${inspect(fake.toasts)}`,
  );
});
