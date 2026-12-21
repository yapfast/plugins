import { Builder, isEmpty, must, ok, pending, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Audio Options in the helper: the settings become `ui.media_options`.
test("starts_with_nothing_set", async () => {
  const fake = await new Builder("audio-options").start();
  assert.deepEqual(fake.media_options, null);
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("each_setting_changes_its_own_field", async () => {
  const fake = await new Builder("audio-options").setting("set_speed", true).start();
  assert.deepEqual(fake.media_options, { voice_speed: 1 });
  await fake.change({ voice_speed: 0.75 });
  assert.deepEqual(must(fake.media_options).voice_speed, 0.75);
  await fake.change({ loop_sounds: true });
  assert.deepEqual(fake.media_options, { voice_speed: 0.75, video_loop: true, voice_loop: true });
  await fake.change({ loop_sounds: false });
  assert.deepEqual(fake.media_options, { voice_speed: 0.75 });
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("speed_off_takes_it_back_and_loop_alone_sets_only_loop", async () => {
  const fake = await new Builder("audio-options").start();
  assert.deepEqual(fake.media_options, null);
  await fake.change({ loop_sounds: true });
  assert.deepEqual(fake.media_options, { video_loop: true, voice_loop: true });
  await fake.change({ set_speed: true });
  assert.deepEqual(fake.media_options, { voice_speed: 1, video_loop: true, voice_loop: true });
  await fake.change({ set_speed: false, loop_sounds: false });
  assert.deepEqual(fake.media_options, null);
  assert(isEmpty(fake.refusals));
  fake.assert_clean();
});

test("draws_nothing", async () => {
  const fake = await new Builder("audio-options").setting("set_speed", true).start();
  assert(isEmpty(fake.slots));
  fake.assert_clean();
});

test("the_voice_message_menu_copies_the_address_and_saves_the_file", async () => {
  const url = "https://cdn.discordapp.com/attachments/2/1/voice-message.ogg";
  const fake = await new Builder("audio-options")
    .answer("rooms.selected", () => ok({ id: "discord:10:11", name: "general", network: "discord" }))
    .answer("messages.get", () =>
      ok({
        id: "d:9",
        room: "discord:10:11",
        body: "",
        at: 1,
        author: { id: "1", name: "a" },
        attachments: [{ id: "d:9:0", name: "voice-message.ogg", bytes: 4, media: url }],
      }),
    )
    .answer("media.get", () => ok({ bytes: 4, bytes_base64: "T2dnUw==" }))
    .answer("clipboard.write", () => ok(true))
    .answer("files.save", () => pending("later"))
    .start();
  assert.deepEqual(fake.manifest.menus?.[0]?.target, "voice_message");
  await fake.menu("copy_url", "d:9:0");
  assert.deepEqual(fake.called_with("clipboard.write"), [{ text: url }]);
  await fake.menu("download", "d:9:0");
  assert.deepEqual(fake.called_with("media.get"), [{ url: url }]);
  assert.deepEqual(fake.called_with("files.save"), [{ name: "voice-message.ogg", bytes_base64: "T2dnUw==" }]);
  fake.assert_clean();
});
