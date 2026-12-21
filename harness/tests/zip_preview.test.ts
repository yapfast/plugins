import { Builder, append, base64, includes, intBytes, ok, pending, size as sizeOf, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Zip Preview in the helper: the menu row reads the message's ZIP attachment
// (from the picture store, or fetched from Discord) and lists what is inside.
// A stored-only ZIP of `files`, as bytes.
function zip(files) {
  const out: any[] = [];
  const directory: any[] = [];
  for (const [name, data] of files) {
    const offset = sizeOf(out);
    append(out, [0x50, 0x4b, 0x03, 0x04, 20, 0, 0, 0, 0, 0, 0, 0, 0x21, 0x00]);
    append(out, intBytes(0, 4, true));
    append(out, intBytes(sizeOf(data), 4, true));
    append(out, intBytes(sizeOf(data), 4, true));
    append(out, intBytes(sizeOf(name), 2, true));
    append(out, intBytes(0, 2, true));
    append(out, Buffer.from(name));
    append(out, data);
    append(directory, [0x50, 0x4b, 0x01, 0x02, 20, 0, 20, 0, 0, 0, 0, 0, 0x00, 0x60, 0x21, 0x58]);
    append(directory, intBytes(0, 4, true));
    append(directory, intBytes(sizeOf(data), 4, true));
    append(directory, intBytes(sizeOf(data), 4, true));
    append(directory, intBytes(sizeOf(name), 2, true));
    append(directory, Array(12).fill(0));
    append(directory, intBytes(offset, 4, true));
    append(directory, Buffer.from(name));
  }
  const start = sizeOf(out);
  append(out, directory);
  append(out, [0x50, 0x4b, 0x05, 0x06, 0, 0, 0, 0]);
  append(out, intBytes(sizeOf(files), 2, true));
  append(out, intBytes(sizeOf(files), 2, true));
  append(out, intBytes(sizeOf(directory), 4, true));
  append(out, intBytes(start, 4, true));
  append(out, [0, 0]);
  return out;
}

test("the_contents_are_listed", async () => {
  const bytes = zip([
    ["readme.txt", Buffer.from("hello", "latin1")],
    ["src/main.rs", Buffer.from("fn main() {}", "latin1")],
  ]);
  const encoded = base64(bytes);
  const fake = await new Builder("zip-preview")
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:1:2",
        body: "",
        at: 1,
        author: { id: "5", name: "bo" },
        attachments: [
          { id: "1", name: "pack.zip", bytes: 200, media: "discord://attachment/1" },
          { id: "2", name: "cat.png", bytes: 5, media: "discord://attachment/2" },
        ],
      }),
    )
    .answer("media.get", () => ok({ bytes: 100, bytes_base64: encoded }))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("zip", "d:9");
  assert.deepEqual(fake.last("media.get"), { url: "discord://attachment/1" });
  // Equicord's browser: the root's folders as links, its files with their size.
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "readme.txt") && includes(shown, "(5 B)") && includes(shown, "src/") && !includes(shown, "main.rs"),
    `${shown}`,
  );
  await fake.click("dialog", "dir.0", "");
  const inside = words(fake.slots.dialog);
  assert(includes(inside, "main.rs") && includes(inside, "(12 B)") && !includes(inside, "readme.txt"), `${inside}`);
  await fake.click("dialog", "crumb.0", "");
  assert(includes(words(fake.slots.dialog), "readme.txt"));
  // A file opens as text in Equicord's file view, with Copy and Back.
  await fake.click("dialog", "file.0", "");
  const file = words(fake.slots.dialog);
  assert(includes(file, "readme.txt") && includes(file, "hello") && includes(file, "Copy"), `${file}`);
  await fake.click("dialog", "copy.0", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "hello" });
  await fake.click("dialog", "back", "");
  assert(includes(words(fake.slots.dialog), "(5 B)"));
  fake.keep_drawings("zip-preview");
  fake.assert_clean();
});

test("something_that_is_not_a_zip_is_said", async () => {
  const encoded = base64(Buffer.from("this is not a zip file at all, no", "latin1"));
  const fake = await new Builder("zip-preview")
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:1:2",
        body: "",
        at: 1,
        author: { id: "5", name: "bo" },
        attachments: [{ id: "1", name: "pack.zip", bytes: 200, media: "discord://attachment/1" }],
      }),
    )
    .answer("media.get", () => ok({ bytes: 33, bytes_base64: encoded }))
    .start();
  await fake.menu("zip", "d:9");
  assert(includes(words(fake.slots.dialog), "isn't a ZIP"));
  fake.assert_clean();
});

// An attachment Yapfast hasn't drawn is fetched from Discord's CDN and
// answered later; the list opens when it comes.
test("a_file_fetched_later_is_listed_when_it_comes", async () => {
  const bytes = zip([["notes.md", Buffer.from("# hi", "latin1")]]);
  const fake = await new Builder("zip-preview")
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:1:2",
        body: "",
        at: 1,
        author: { id: "5", name: "bo" },
        attachments: [
          { id: "1", name: "pack.zip", bytes: 200, media: "https://cdn.discordapp.com/attachments/2/1/pack.zip" },
        ],
      }),
    )
    .answer("media.get", () => pending("media"))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("zip", "d:9");
  assert(!Object.hasOwn(fake.slots, "dialog") || !includes(words(fake.slots.dialog), "notes.md"));
  await fake.finish("media.get", ok({ bytes: sizeOf(bytes), bytes_base64: base64(bytes) }));
  assert(includes(words(fake.slots.dialog), "notes.md"));
  fake.assert_clean();
});

test("lists_a_zip_with_a_full_preview_sized_file", async () => {
  const bytes = zip([["full.txt", Array(65536).fill("x".charCodeAt(0))]]);
  const size = sizeOf(bytes);
  const encoded = base64(bytes);
  const room = "discord:1:2";
  const f = await new Builder("zip-preview")
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: room,
        body: "",
        at: 1,
        author: { id: "5", name: "me" },
        attachments: [{ id: "1", name: "pack.zip", bytes: size, media: "discord://attachment/1" }],
      }),
    )
    .answer("media.get", () => ok({ bytes: size, bytes_base64: encoded }))
    .start();
  await f.event("room_selected", room, null, true, {});
  await f.menu("zip", "d:9");
  assert(includes(words(f.slots.dialog), "full.txt"));
  f.assert_clean();
});

test("previews deflated text and refuses entries over the size limit", async () => {
  const { zipSync, strToU8 } = await import("fflate");
  const text = "Café 🌱".repeat(100);
  const bytes = zipSync({ "note.txt": strToU8(text), "big.txt": new Uint8Array(65_537) });
  const fake = await new Builder("zip-preview")
    .answer("messages.get", () =>
      ok({ attachments: [{ name: "notes.zip", media: "discord://attachment/1" }] }),
    )
    .answer("media.get", () => ok({ bytes: bytes.length, bytes_base64: base64(bytes) }))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("zip", "d:9");
  await fake.click("dialog", "file.0", "");
  assert(words(fake.slots.dialog).includes(text));
  await fake.click("dialog", "back", "");
  await fake.click("dialog", "file.1", "");
  assert.match(words(fake.slots.dialog), /too large to preview/i);
  assert.doesNotMatch(words(fake.slots.dialog), /Copy/);
  fake.assert_clean();
});
