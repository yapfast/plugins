import {
  Builder,
  asString,
  base64,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// Moyai in the helper: a moyai in the open conversation plays the sound.
const MP3 = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.mp3";
const WAV = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.wav";
function recording(url, bytes) {
  return ok({ status: 200, headers: [], url: url, bytes: bytes, body_base64: base64(Array(bytes).fill(7)) });
}

function message(body) {
  return { id: "m", room: "discord:1:2", body: body, at: 1, author: { id: "7", name: "ada" } };
}

// Has the recording downloaded, as after the first boom.
async function warm(fake: Fake) {
  await fake.command("moyai", {});
  await fake.finish("http.fetch", recording(MP3, 1000));
  fake.clear();
}

test("the_sound_plays_for_a_moyai", async () => {
  const fake = await new Builder("moyai").setting("cooldown", 0).start();
  assert.deepEqual(fake.manifest.permissions?.network, ["raw.githubusercontent.com"]);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("message_create", "discord:1:2", "7", false, message("hello"));
  assert(isEmpty(fake.called_with("audio.play")));
  await fake.event("message_create", "discord:1:2", "7", false, message("hello 🗿"));
  assert.deepEqual(fake.last("http.fetch").url, MP3, `the original's recording, fetched when it plays`);
  assert(isEmpty(fake.called_with("audio.play")), `nothing to play until it is here`);
  await fake.finish("http.fetch", recording(MP3, 74_000));
  assert.deepEqual(fake.last("audio.play"), { sound_base64: base64(Array(74_000).fill(7)), volume: 50 });
  await fake.event("message_create", "discord:1:9", "7", false, message("🗿"));
  assert.deepEqual(size(fake.called_with("audio.play")), 1, `another conversation is quiet`);
  await fake.event("reaction_add", "discord:1:2", null, false, { message: "d:1", key: "🗿", emoji: "🗿" });
  assert.deepEqual(size(fake.called_with("audio.play")), 2);
  await fake.command("moyai", {});
  assert.deepEqual(size(fake.called_with("audio.play")), 3);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1, `fetched once, kept`);
  fake.assert_clean();
});

test("the_pause_keeps_it_from_firing_twice", async () => {
  const fake = await new Builder("moyai").setting("cooldown", 2).start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  await fake.finish("http.fetch", recording(MP3, 1000));
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  assert.deepEqual(size(fake.called_with("audio.play")), 1);
});

// The HD recording, 776,686 bytes, is more than one answer carries: Yapfast
// keeps it (`body_id`) and `audio.play` plays it from there, as the original
// plays `moyai.wav`. A kept body that went is downloaded again.
test("hd_plays_the_wav_from_the_body_yapfast_kept", async () => {
  const fake = await new Builder("moyai").setting("quality", "HD").start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  assert.deepEqual(fake.last("http.fetch").url, WAV);
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: WAV, bytes: 776_686, body_id: 9 }));
  assert.deepEqual(fake.last("audio.play"), { body: 9, volume: 50 });
  assert.deepEqual(size(fake.called_with("http.fetch")), 1, `the normal recording isn't asked for`);
});

test("a_kept_hd_body_that_went_is_downloaded_again", async () => {
  const fake = await new Builder("moyai")
    .setting("quality", "HD")
    .answer("audio.play", () => ({ error: { message: "no answer is kept as body 9" } }))
    .start();
  await fake.command("moyai", {});
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: WAV, bytes: 776_686, body_id: 9 }));
  assert.deepEqual(size(fake.called_with("http.fetch")), 2, `asked again`);
});

test("a_hd_recording_that_fits_plays_as_it_is", async () => {
  const fake = await new Builder("moyai").setting("quality", "HD").start();
  await fake.command("moyai", {});
  await fake.finish("http.fetch", recording(WAV, 400_000));
  assert.deepEqual(size(must(asString(fake.last("audio.play").sound_base64))), size(base64(Array(400_000).fill(7))));
});

test("one_boom_for_each_moyai_up_to_ten", async () => {
  const fake = await new Builder("moyai").start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿🗿🗿"));
  await fake.finish("http.fetch", recording(MP3, 1000));
  assert.deepEqual(size(fake.called_with("audio.play")), 1);
  for (const n of range(2, 3 + 1)) {
    await fake.tick("boom");
    assert.deepEqual(size(fake.called_with("audio.play")), n);
  }
  await fake.tick("boom");
  assert.deepEqual(size(fake.called_with("audio.play")), 3, `no more than the message had`);
});

test("it_can_stay_quiet_in_the_background", async () => {
  const fake = await new Builder("moyai").setting("unfocused", false).start();
  await warm(fake);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("app_focus", null, null, false, { focused: false });
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  assert(isEmpty(fake.called_with("audio.play")), `the window is in the background`);
  await fake.event("app_focus", null, null, false, { focused: true });
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  assert.deepEqual(size(fake.called_with("audio.play")), 1);
});

test("blocked_people_are_ignored_and_the_page_is_grouped", async () => {
  const fake = await new Builder("moyai").answer("people.blocked", () => ok([{ id: "66", name: "Troll" }])).start();
  await warm(fake);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  const blocked = { id: "m", room: "discord:1:2", body: "🗿", at: 1, author: { id: "66", name: "troll" } };
  await fake.event("message_create", "discord:1:2", "66", false, blocked);
  assert(isEmpty(fake.called_with("audio.play")), `a blocked person's moyai is quiet`);
  await fake.event("message_create", "discord:1:2", "7", false, message("🗿"));
  assert.deepEqual(size(fake.called_with("audio.play")), 1);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"Moyai"') && includes(page, "ignore_blocked") && includes(page, "Added in this port"),
    `${page}`,
  );
  fake.keep_drawings("moyai-page");
  fake.assert_clean();
});
