import { Builder, base64, denied, includes, isEmpty, ok, pending, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Copy File Contents in the helper: the message's row reads its text file
// (held, or fetched later from Discord's CDN) and copies it.
const ROOM = "discord:111111111111111111:222222222222222222";
function message(files) {
  return ok({ id: "d:9", room: ROOM, body: "", at: 1, author: { id: "5", name: "bo" }, attachments: files });
}

test("a_text_file_is_copied", async () => {
  const text = 'fn main() {\r\n    println!("hi");\r\n}\r\n';
  const encoded = base64(Buffer.from(text));
  const fake = await new Builder("copy-file-contents")
    .answer("messages.get", () => {
      return message([
        {
          id: "d:9:0",
          name: "cat.png",
          bytes: 5,
          media: "https://cdn.discordapp.com/attachments/2/1/cat.png",
          content_type: "image/png",
        },
        { id: "d:9:1", name: "main.rs", bytes: 40, media: "https://cdn.discordapp.com/attachments/2/2/main.rs" },
      ]);
    })
    .answer("media.get", () => ok({ bytes: 40, bytes_base64: encoded }))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("copy", "d:9");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" });
  assert.deepEqual(fake.last("media.get"), { url: "https://cdn.discordapp.com/attachments/2/2/main.rs" });
  assert.deepEqual(fake.last("clipboard.write"), { text: text });
  assert(
    fake.toasts.some((t) => t === "Copied to clipboard!"),
    `${inspect(fake.toasts)}`,
  );
  // Shown first, with plain line endings, then copied from the window.
  await fake.change({ preview: true, unix_lines: true });
  await fake.menu("copy", "d:9");
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "println!") && includes(shown, "main.rs") && includes(shown, "Copy File Contents"),
    `${shown}`,
  );
  fake.keep_drawings("copy-file-contents");
  await fake.click("dialog", "copy.ready", ROOM);
  assert.deepEqual(fake.last("clipboard.write"), { text: 'fn main() {\n    println!("hi");\n}\n' });
  fake.assert_clean();
});

test("copying a file consumes the whole byte order mark", async () => {
  let bytes = Buffer.from([0xef, 0xbb, 0xbf, 0xc3, 0xa9]);
  const fake = await new Builder("copy-file-contents")
    .answer("messages.get", () =>
      message([{ id: "d:9:0", name: "text.txt", bytes: bytes.length, media: "https://cdn.discordapp.com/attachments/2/1/text.txt" }]),
    )
    .answer("media.get", () => ok({ bytes: bytes.length, bytes_base64: base64(bytes) }))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("copy", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "é" });
  bytes = Buffer.from([0xff, 0xfe, 0x13, 0x27]);
  await fake.menu("copy", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "✓" });
  bytes = Buffer.from([0xfe, 0xff, 0x26, 0x03]);
  await fake.menu("copy", "d:9");
  assert.deepEqual(fake.last("clipboard.write"), { text: "☃" });
  fake.assert_clean();
});

test("several_files_ask_and_a_late_one_still_copies", async () => {
  const fake = await new Builder("copy-file-contents")
    .answer("messages.get", () => {
      return message([
        { id: "d:9:0", name: "a.log", bytes: 10, media: "https://cdn.discordapp.com/attachments/2/1/a.log" },
        { id: "d:9:1", name: "b.json", bytes: 10, media: "https://cdn.discordapp.com/attachments/2/2/b.json" },
        {
          id: "d:9:2",
          name: "huge.txt",
          bytes: 5_000_000,
          media: "https://cdn.discordapp.com/attachments/2/3/huge.txt",
        },
        { id: "d:9:3", name: "blob.bin", bytes: 3, media: "https://cdn.discordapp.com/attachments/2/4/blob.bin" },
      ]);
    })
    .answer("media.get", () => pending("media"))
    .start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("copy", "d:9");
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "a.log") &&
      includes(shown, "b.json") &&
      includes(shown, "huge.txt") &&
      !includes(shown, "blob.bin"),
    `${shown}`,
  );
  await fake.click("dialog", "file.1", ROOM);
  await fake.finish("media.get", ok({ bytes: 8, bytes_base64: base64(Buffer.from('{"a":1}', "latin1")) }));
  assert.deepEqual(fake.last("clipboard.write"), { text: '{"a":1}' });
  // Too big for one answer: said, nothing read.
  fake.clear();
  await fake.click("dialog", "file.2", ROOM);
  assert(isEmpty(fake.called_with("media.get")));
  assert(includes(words(fake.slots.dialog), "can't be copied from here"));
  fake.assert_clean();
});

test("a_refused_copy_offers_a_button", async () => {
  const fake = await new Builder("copy-file-contents")
    .answer("messages.get", () =>
      message([{ id: "d:9:0", name: "a.txt", bytes: 2, media: "https://cdn.discordapp.com/attachments/2/1/a.txt" }]),
    )
    .answer("media.get", () => ok({ bytes: 2, bytes_base64: base64(Buffer.from("hi", "latin1")) }))
    .answer("clipboard.write", () => denied("`clipboard.write` needs a recent click"))
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord" }))
    .start();
  await fake.menu("copy", "d:9");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" }, `the open room, asked for`);
  assert(includes(words(fake.slots.dialog), "Copy"));
  assert(includes(stringify(fake.slots.dialog), "copy.ready"));
  fake.assert_clean();
});

test("the_settings_page_has_groups", async () => {
  const fake = await new Builder("copy-file-contents").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["Which files", "Copying", "extensions", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("copy-file-contents-page");
});
