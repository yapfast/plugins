import { Builder, asString, includes, isEmpty, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Custom Sounds in the helper: nothing is replaced until a sound is switched
// on, as the original; switched on, Yapfast is told what it plays
// (`sounds.replace`) at its volume, a file of the person's when Custom, and
// off puts it back (`sounds.clear`). Export writes the original's file.
test("nothing_is_replaced_until_a_sound_is_switched_on", async () => {
  const fake = await new Builder("custom-sounds").start();
  assert(fake.manifest.sounds == null && fake.manifest.assets == null, `no sound of its own`);
  assert(fake.has("sounds.replace"));
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  for (const name of ["Message", "Mention", "User Join", "Stream Started", "Import", "Export", "Reset all"]) {
    assert(includes(page, name), `${name}: ${page}`);
  }
  assert(isEmpty(fake.called_with("sounds.replace")));
  fake.keep_drawings("custom-sounds");
  fake.assert_clean();
});

test("a_sound_switched_on_plays_at_its_volume_and_off_puts_it_back", async () => {
  const fake = await new Builder("custom-sounds").start();
  await fake.click("settings.page", "#opened", "");
  await fake.set_widget("settings.page", "on.message1", "true", "");
  assert.deepEqual(fake.last("sounds.replace"), { event: "message", volume: 100 });
  assert.deepEqual(fake.storage["o.message1"]?.enabled, true);
  await fake.set_widget("settings.page", "volume.message1", "40", "");
  assert.deepEqual(fake.last("sounds.replace"), { event: "message", volume: 40 });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Sound source") && includes(page, "Preview"), `${page}`);
  await fake.click("settings.page", "preview.message1", "");
  assert.deepEqual(fake.last("audio.play_builtin"), { sound: "message" });
  // Custom with no file yet: the sound is Yapfast's own.
  await fake.set_widget("settings.page", "source.message1", "Custom", "");
  assert.deepEqual(fake.last("sounds.clear"), { event: "message" });
  await fake.set_widget("settings.page", "on.message1", "false", "");
  assert.deepEqual(size(fake.called_with("sounds.clear")), 2);
});

test("a_custom_file_is_handed_over_as_it_starts", async () => {
  const fake = await new Builder("custom-sounds")
    .stored("files", [{ id: "1", name: "ding.wav", chunks: 1 }])
    .stored("file.1.0", "UklGRg==")
    .stored("o.user_join", { enabled: true, selectedSound: "custom", volume: 70, selectedFileId: "1" })
    .start();
  assert.deepEqual(fake.last("sounds.replace"), { event: "join", sound_base64: "UklGRg==", volume: 70 });
  assert.deepEqual(size(fake.called_with("sounds.replace")), 1, `only what is on`);
  await fake.click("settings.page", "#opened", "");
  assert(includes(words(fake.slots["settings.page"]), "ding.wav"));
  await fake.click("settings.page", "preview.user_join", "");
  assert.deepEqual(fake.last("audio.play"), { sound_base64: "UklGRg==", volume: 70 });
  await fake.click("settings.page", "delete.user_join", "");
  assert(fake.storage["file.1.0"] == null || fake.storage["file.1.0"] == null);
  assert.deepEqual(fake.last("sounds.replace"), { event: "join", volume: 70 }, `back to its own sound`);
});

test("upload_new_reads_the_file_and_plays_it", async () => {
  const fake = await new Builder("custom-sounds")
    .answer("http.read", () => ok({ data_base64: "UklGRgAAAABXQVZF", offset: 0, bytes: 12, eof: true }))
    .start();
  await fake.click("settings.page", "#opened", "");
  await fake.set_widget("settings.page", "on.mute", "true", "");
  await fake.set_widget("settings.page", "source.mute", "Custom", "");
  await fake.click("settings.page", "upload.mute", "");
  await fake.finish("files.open", ok({ opened: true, body: 4, name: "click.wav", bytes: 12, type: "audio/wav" }));
  await fake.settle();
  assert.deepEqual(fake.last("sounds.replace"), { event: "mute", sound_base64: "UklGRgAAAABXQVZF", volume: 100 });
  assert(
    fake.toasts.some((toast) => toast === "File uploaded successfully: click.wav"),
    `${inspect(fake.toasts)}`,
  );
});

test("export_writes_the_originals_file_and_reset_puts_everything_back", async () => {
  const fake = await new Builder("custom-sounds")
    .stored("o.stream_started", { enabled: true, selectedSound: "default", volume: 30 })
    .start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "export", "");
  const saved = await fake.finish("files.save", ok({ saved: true, name: "customSounds-settings.json" }));
  assert.deepEqual(saved.name, "customSounds-settings.json");
  const file = must(JSON.parse(must(asString(saved.text))));
  assert.deepEqual(file.overrides?.[0]?.id, "stream_started");
  assert.deepEqual(file.overrides?.[0]?.volume, 30);
  await fake.click("settings.page", "reset", "");
  assert.deepEqual(size(fake.called_with("sounds.clear")), 12);
  assert.deepEqual(fake.storage["o.stream_started"]?.enabled, false);
});
