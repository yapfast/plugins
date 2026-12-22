import { Builder, http_text, includes, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// File Upload, function pass: what the host is told to fetch and what lands in the composer.
// (No ids are involved but the room: uploads are keyed by the host's number.)
async function up(settings) {
  let builder = new Builder("file-upload")
    .setting("service", "catbox")
    .setting("insert", true)
    .setting("auto_copy", false)
    .setting("when", "always");
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

test("the_link_is_inserted_in_the_composer_with_the_angle_spoiler_and_proxy_settings", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const cases = [
    [[], "https://files.catbox.moe/a.mp4 "],
    [[["angle", true]], "<https://files.catbox.moe/a.mp4> "],
    [
      [
        ["spoiler", true],
        ["angle", true],
      ],
      "||<https://files.catbox.moe/a.mp4>|| ",
    ],
    [[["embed_proxy", true]], "https://discord.nfp.is/?v=https%3A%2F%2Ffiles.catbox.moe%2Fa.mp4 "],
  ];
  for (const [settings, want] of cases) {
    const fake = await up(settings);
    const held = await fake.upload(room, "clip.mp4", 5_000_000, 21);
    assert.deepEqual(held.changed?.attachment?.hold, true);
    await fake.finish("http.fetch", http_text(200, "https://files.catbox.moe/a.mp4"));
    assert.deepEqual(
      fake.last("uploads.finish"),
      { upload: 21, send: "nothing", insert: want },
      `${inspect(settings)}`,
    );
  }
});

test("name_sent_as_and_strip_query", async () => {
  const room = real.dm_room(real.DM_CHANNEL);
  let fake = await up([
    ["service", "0x0"],
    ["original_name", false],
    ["strip_query", true],
  ]);
  await fake.upload(room, "My Holiday.PNG", 10, 3);
  let request = await fake.finish("http.fetch", http_text(200, "https://0x0.st/abc.png?token=1\n"));
  assert.deepEqual(request.body_upload?.form?.filename, "upload.png", `the real name is not sent unless asked`);
  assert.deepEqual(fake.last("uploads.finish").insert, "https://0x0.st/abc.png ");
  fake = await up([
    ["service", "0x0"],
    ["original_name", true],
  ]);
  await fake.upload(room, "My Holiday.PNG", 10, 3);
  request = await fake.finish("http.fetch", http_text(200, "https://0x0.st/abc.png"));
  assert.deepEqual(request.body_upload?.form?.filename, "My Holiday.PNG");
});

test("only_big_files_when_set_to_over", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await up([
    ["when", "over"],
    ["over_mb", 10],
  ]);
  assert.deepEqual(await fake.upload(room, "a.zip", 9 * 1024 * 1024, 1), "unchanged");
  assert.deepEqual((await fake.upload(room, "b.zip", 11 * 1024 * 1024, 2))?.changed?.attachment?.hold, true);
});

test("no_internal_ids_are_in_any_request_or_toast", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await up([
    ["auto_copy", true],
    ["insert", false],
  ]);
  await fake.upload(room, "a.txt", 3, 4);
  const request = await fake.finish("http.fetch", http_text(200, "https://files.catbox.moe/z.txt"));
  assert(!includes(stringify(request), "discord:"), `${request}`);
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://files.catbox.moe/z.txt" });
  assert.deepEqual(fake.last("uploads.finish"), { upload: 4, send: "nothing" });
});
