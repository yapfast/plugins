import {
  Builder,
  append,
  asArray,
  asString,
  base64,
  folder,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  test,
  words,
} from "../src/helpers";
import { unzipSync } from "fflate";
import { crc32 } from "node:zlib";
function checkZip(bytes: Buffer) {
  const files = unzipSync(bytes);
  const end = bytes.lastIndexOf(Buffer.from("PK\x05\x06"));
  assert(end >= 0);
  const entries = bytes.readUInt16LE(end + 10);
  assert(entries > 0);
  assert.equal(entries, Object.keys(files).length);
  let at = bytes.readUInt32LE(end + 16);
  for (let i = 0; i < entries; i++) {
    assert.equal(bytes.readUInt32LE(at), 0x02014b50);
    const length = bytes.readUInt16LE(at + 28);
    const name = bytes.toString("utf8", at + 46, at + 46 + length);
    assert.equal(crc32(files[name]), bytes.readUInt32LE(at + 16));
    at += 46 + length + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  }
}
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Guild Picker Dumper in the helper: a server's menu reads its emoji and
// stickers and hands them to the save dialog as zip parts, a click each, or
// one file each.
const SERVER = "500000000000000005";
function png(size) {
  let bytes = Array.from(Buffer.from("\x89PNG\r\n\x1a\n", "latin1"));
  while (bytes.length < size) bytes.push(7);
  return bytes;
}

function decode(text) {
  return Buffer.from(text, "base64");
}
async function makeFake(packing) {
  return await new Builder("guild-picker-dumper")
    .setting("packing", packing)
    .setting("part_kb", 64)
    .setting("list", true)
    .answer("servers.list", () => ok([{ id: SERVER, name: "Cats", muted: false, muted_channels: [] }]))
    .answer("servers.details", () =>
      ok({
        roles: [],
        emojis: [
          { id: "1", name: "kekw", animated: false, url: "", available: true },
          { id: "2", name: "pog", animated: false, url: "", available: true },
          { id: "3", name: "blob", animated: true, url: "", available: true },
        ],
        stickers: [{ id: "10", name: "wave", format: 2, url: "" }],
      }),
    )
    .answer("media.get", (payload) => {
      const url = asString(payload?.url) ?? "";
      const bytes = includes(url, ".gif") ? Array.from(Buffer.from("GIF89a....", "latin1")) : png(40 << 10);
      return ok({ bytes: size(bytes), bytes_base64: base64(bytes) });
    })
    .start();
}

test("a_server_is_saved_in_zip_parts_a_click_each", async () => {
  const fake = await makeFake("zip");
  await fake.menu("both", SERVER);
  assert.deepEqual(fake.last("servers.details"), { server: SERVER });
  const reads = fake.called_with("media.get").map((p) => must(asString(p.url)));
  assert.deepEqual(reads[0], "https://cdn.discordapp.com/emojis/1.png?size=512&quality=lossless");
  await fake.wait_for("the first ZIP", (f) => words(f.slots.dialog).includes("Save Cats-emojis-and-stickers.zip"));
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Download Cats's emojis and stickers") && includes(dialog, "Save Cats-emojis-and-stickers.zip"),
    `${dialog}`,
  );
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const captions = sections_cover_every_setting(fake.slots["settings.page"], "guild-picker-dumper");
  assert.deepEqual(captions, ["Files", "Zip files", "Emoji", "Stickers"]);
  fake.keep_drawings("guild-picker-dumper");
  // Each click saves one part; the parts are zips with the files in folders.
  const names: any[] = [];
  let files = "";
  for (const _ of range(0, 10)) {
    if (!includes(words(fake.slots.dialog), "Save ")) {
      break;
    }
    await fake.click("dialog", "save", "");
    const saved = await fake.finish("files.save", ok({ saved: true, name: "x.zip" }));
    const bytes = decode(must(asString(saved.bytes_base64)));
    assert(
      bytes.subarray(0, 4).equals(Buffer.from("PK\x03\x04", "latin1")) && size(bytes) <= 64 << 10,
      `${size(bytes)}`,
    );
    // An independent ZIP reader checks the central directory and every CRC.
    checkZip(bytes);
    files += Buffer.from(bytes).toString();
    names.push(must(asString(saved.name)));
  }
  assert.deepEqual(names[0], "Cats-emojis-and-stickers.zip");
  assert.deepEqual(names[1], "Cats-emojis-and-stickers-2.zip");
  assert.deepEqual(size(names), 3, `${inspect(names)}`);
  for (const file of [
    "emojis/kekw_1.png",
    "emojis/pog_2.png",
    "emojis/blob_3.gif",
    "stickers/wave_10.apng",
    "Cats-emojis-and-stickers-list.json",
  ]) {
    assert(includes(files, file), `${file} missing`);
  }
  assert(includes(words(fake.slots.dialog), "Done:"), `${words(fake.slots.dialog)}`);
  fake.assert_clean();
});

test("one_file_each", async () => {
  const fake = await makeFake("files");
  await fake.change({ naming: "name" });
  await fake.menu("stickers", SERVER);
  await fake.click("dialog", "save", "");
  const saved = await fake.finish("files.save", ok({ saved: true, name: "wave.apng" }));
  assert.deepEqual(saved.name, "wave.apng");
  await fake.click("dialog", "save", "");
  assert.deepEqual((await fake.finish("files.save", ok({ saved: true })))?.name, "Cats-stickers-list.json");
  assert(includes(words(fake.slots.dialog), "Done: 2 files saved."));
  fake.assert_clean();
});

// Every manifest setting is drawn once, in a section's form under a caption,
// and the page has no catch-all form.
function sections_cover_every_setting(page, port) {
  const manifest = must(JSON.parse(must(fs.readFileSync(path.join(folder(port), "yapfast-plugin.json"), "utf8"))));
  const keys = must(asArray(manifest.settings)).map((s) => must(asString(s.key)));
  const drawn: any[] = [];
  const captions: any[] = [];
  for (const row of must(asArray(page.rows))) {
    for (const cell of must(asArray(row?.cells))) {
      {
        const matchValue = asString(cell.kind);
        if (matchValue === "caption") {
          captions.push(must(asString(cell.text)));
        } else if (matchValue === "settings_form") {
          {
            const options = must(asArray(cell.options));
            assert(!isEmpty(options), `a form of every setting: ${cell}`);
            append(
              drawn,
              options.map((key) => must(asString(key))),
            );
          }
        } else {
          {
          }
        }
      }
    }
  }
  const sorted = structuredClone(drawn);
  sorted.sort();
  keys.sort();
  assert.deepEqual(sorted, keys, `each setting drawn once`);
  return captions;
}
