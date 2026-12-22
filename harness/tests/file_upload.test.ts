import { Builder, asString, http_text, includes, must, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// File Upload in the helper: a big file is held, streamed to Catbox as a
// form, and its link put in the composer; a small one goes to Discord.
test("a_big_file_goes_to_catbox", async () => {
  const fake = await new Builder("file-upload")
    .setting("service", "catbox")
    .setting("insert", true)
    .setting("auto_copy", false)
    .start();
  assert.deepEqual(await fake.upload("discord:1:2", "small.png", 1000, 3), "unchanged");
  const held = await fake.upload("discord:1:2", "video.mp4", 50 * 1024 * 1024, 7);
  assert.deepEqual(held.changed?.attachment?.hold, true);
  const request = await fake.finish("http.fetch", http_text(200, "https://files.catbox.moe/x1y2.mp4"));
  assert.deepEqual(request.url, "https://catbox.moe/user/api.php");
  assert.deepEqual(request.body_upload?.upload, 7);
  assert.deepEqual(request.body_upload?.form?.field, "fileToUpload");
  assert.deepEqual(fake.last("uploads.finish"), {
    upload: 7,
    send: "nothing",
    insert: "https://files.catbox.moe/x1y2.mp4 ",
  });
  fake.assert_clean();
});

test("a_failed_upload_lets_the_file_go_to_discord", async () => {
  const fake = await new Builder("file-upload").setting("service", "catbox").setting("when", "always").start();
  await fake.upload("discord:1:2", "a.txt", 10, 8);
  await fake.finish("http.fetch", http_text(500, "oops"));
  assert.deepEqual(fake.last("uploads.finish"), { upload: 8, send: "original" });
});

test("a_zipline_server_with_a_token", async () => {
  const fake = await new Builder("file-upload")
    .setting("when", "always")
    .setting("service", "custom")
    .setting("url", "https://zip.example/api/upload")
    .setting("header", "authorization")
    .setting("token", "secret")
    .setting("path", "files.0.url")
    .setting("insert", true)
    .start();
  await fake.upload("discord:1:2", "a.png", 10, 9);
  const request = await fake.finish("http.fetch", http_text(200, '{"files":[{"url":"https://zip.example/u/a.png"}]}'));
  assert(includes(stringify(request.headers), "secret"));
  assert.deepEqual(fake.last("uploads.finish").insert, "https://zip.example/u/a.png ");
});

test("equicords_zipline_with_its_headers", async () => {
  const fake = await new Builder("file-upload")
    .setting("when", "always")
    .setting("service", "zipline")
    .setting("zipline_url", "https://zip.example/")
    .setting("zipline_token", "tok")
    .setting("zipline_folder", "f1")
    .setting("zipline_strip_extension", true)
    .setting("original_name", false)
    .setting("insert", true)
    .start();
  await fake.upload("discord:1:2", "holiday.png", 10, 11);
  const request = await fake.finish(
    "http.fetch",
    http_text(200, '{"files":[{"url":"https://zip.example/u/x?sig=1"}]}'),
  );
  assert.deepEqual(request.url, "https://zip.example/api/upload");
  const headers = stringify(request.headers);
  assert(
    includes(headers, "tok") && includes(headers, "x-zipline-folder") && includes(headers, "x-zipline-extensionless"),
    `${headers}`,
  );
  assert.deepEqual(request.body_upload?.form?.filename, "upload.png", `Preserve Original Filename off`);
  assert.deepEqual(fake.last("uploads.finish").insert, "https://zip.example/u/x?sig=1 ");
});

test("a_nextcloud_share_link_copied_not_inserted", async () => {
  const fake = await new Builder("file-upload")
    .setting("when", "always")
    .setting("service", "webdav")
    .setting("webdav_url", "https://cloud.example/remote.php/dav/files/ada")
    .setting("webdav_username", "ada")
    .setting("webdav_password", "pw")
    .setting("webdav_directory", "up")
    .setting("insert", false)
    .setting("auto_copy", true)
    .setting("strip_query", true)
    .start();
  await fake.upload("discord:1:2", "a b.txt", 10, 12);
  const put = await fake.finish("http.fetch", http_text(201, ""));
  assert.deepEqual(
    [asString(put.method), asString(put.url)],
    ["PUT", "https://cloud.example/remote.php/dav/files/ada/up/a%20b.txt"],
  );
  const share = await fake.finish(
    "http.fetch",
    http_text(200, '{"ocs":{"data":{"token":"T0k","url":"https://cloud.example/s/T0k?x=1"}}}'),
  );
  assert.deepEqual(share.url, "https://cloud.example/ocs/v2.php/apps/files_sharing/api/v1/shares?format=json");
  assert.deepEqual(fake.last("clipboard.write").text, "https://cloud.example/s/T0k");
  assert.deepEqual(fake.last("uploads.finish"), { upload: 12, send: "nothing" });
  assert.deepEqual(must(fake.toasts.at(-1)), "Upload successful, URL copied to clipboard");
});

test("a_filtered_type_goes_to_discord_and_the_page_has_groups", async () => {
  const fake = await new Builder("file-upload").setting("when", "always").setting("allowed_types", "png, jpg").start();
  assert.deepEqual(await fake.upload("discord:1:2", "a.exe", 10, 13), "unchanged");
  assert.deepEqual(must(fake.toasts.at(-1)), "File type not allowed by current filter");
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["Upload service", "Upload behavior", "Discord integration", "zipline_url", "allowed_types"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("file-upload-page");
  fake.assert_clean();
});

test("filebin names are twelve unsigned hex digits", async () => {
  const fake = await new Builder("file-upload").setting("service", "filebin").setting("when", "always").start();
  await fake.upload("discord:1:2", "a.txt", 10, 8);
  assert.match(fake.last("http.fetch").url, /^https:\/\/filebin\.net\/[0-9a-f]{12}\/a.txt$/);
});
