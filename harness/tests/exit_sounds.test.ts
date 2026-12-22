import { Builder, includes, isEmpty, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Exit Sounds in the helper: leaving a call plays a sound here, the page's
// switches pick which, and a server's or channel's rule changes it or keeps
// it quiet.
function joined(room, deafened) {
  return {
    room: room,
    name: "Lounge",
    server: "1",
    phase: "connected",
    muted: false,
    deafened: deafened,
    streaming: false,
    video: false,
    people: [],
  };
}

function ended() {
  return { room: null, people: [] };
}

function leaving_hook(room) {
  return { voice_leave: { room: room } };
}

async function call_and_leave(fake: Fake, room, deafened) {
  await fake.event("voice_state", room, null, true, joined(room, deafened));
  await fake.event("voice_state", null, null, true, ended());
}

// As the original's `disconnect()` patch: before the call closes
// (`voice_pre_leave`) the sound named by its ID and server goes into the
// call, and the call ending after doesn't send it again.
test("leaving_sends_the_named_soundboard_sound_into_the_call_before_it_closes", async () => {
  const fake = await new Builder("exit-sounds")
    .setting("sound_id", "555")
    .setting("sound_guild", "1")
    .answer("voice.state", () => ok(null))
    .answer("servers.list", () => ok([{ id: "1", name: "Book Club", muted: false, muted_channels: [] }]))
    .start();
  assert(fake.has("voice.soundboard"));
  await fake.event("voice_state", "discord:1:9", null, true, joined("discord:1:9", false));
  await fake.hook("voice_pre_leave", leaving_hook("discord:1:9"));
  assert.deepEqual(fake.last("voice.soundboard_play"), { sound: "555", server: "1" });
  await fake.event("voice_state", null, null, true, ended());
  assert.deepEqual(size(fake.called_with("voice.soundboard_play")), 1, `sent once, before the call closed`);
  assert(isEmpty(fake.called_with("audio.play")), `nothing made up in its place`);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  // A call that ends without a leave (moved out, disconnected) can't take it.
  await call_and_leave(fake, "discord:1:9", false);
  assert.deepEqual(size(fake.called_with("voice.soundboard_play")), 1);
  // Deafened: quiet, as the original returns while `isDeaf()`.
  await fake.event("voice_state", "discord:1:9", null, true, joined("discord:1:9", true));
  await fake.hook("voice_pre_leave", leaving_hook("discord:1:9"));
  assert.deepEqual(size(fake.called_with("voice.soundboard_play")), 1);
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "everyone there hears it") && includes(page, "Soundboard sound 555") && includes(page, "Book Club"),
    `${page}`,
  );
  assert(includes(page, "Lounge · Book Club"), `the call you were in is offered: ${page}`);
  fake.keep_drawings("exit-sounds");
  await fake.click("settings.page", "add.server", "");
  assert.deepEqual(fake.storage.rules?.[0]?.sound, "silent");
  await fake.event("voice_state", "discord:1:8", null, true, joined("discord:1:8", false));
  await fake.hook("voice_pre_leave", leaving_hook("discord:1:8"));
  assert.deepEqual(size(fake.called_with("voice.soundboard_play")), 1, `the server's rule is silence`);
  fake.assert_clean();
});

// Discord, or Yapfast for it, refusing the sound: the original's toast.
test("a_refused_sound_says_what_the_original_says", async () => {
  const fake = await new Builder("exit-sounds")
    .setting("sound_id", "555")
    .answer("voice.state", () => ok(null))
    .answer("voice.soundboard_play", () => ({
      error: { message: "the soundboard doesn't offer sound 555 in this call" },
    }))
    .start();
  await fake.event("voice_state", "discord:@me:9", null, true, joined("discord:@me:9", false));
  await fake.hook("voice_pre_leave", leaving_hook("discord:@me:9"));
  assert.deepEqual(fake.last("voice.soundboard_play"), { sound: "555" }, `no server: one of Discord's own`);
  assert.deepEqual(fake.toasts, ["Oops! Something went wrong."]);
});

// Preview, as the original's button: the sound's file from Discord's CDN,
// played here at 50.
test("preview_plays_the_sounds_file_from_discords_cdn", async () => {
  const fake = await new Builder("exit-sounds")
    .setting("sound_id", "555")
    .answer("voice.state", () => ok(null))
    .start();
  await fake.click("settings.page", "play.s_board", "");
  const asked = await fake.finish(
    "http.fetch",
    ok({
      status: 200,
      url: "https://cdn.discordapp.com/soundboard-sounds/555",
      bytes: 4,
      body_base64: "UklGRg==",
    }),
  );
  assert.deepEqual(asked.url, "https://cdn.discordapp.com/soundboard-sounds/555");
  await fake.settle();
  assert.deepEqual(fake.last("audio.play"), { sound_base64: "UklGRg==", volume: 50 });
  assert(isEmpty(fake.called_with("voice.soundboard_play")), `a preview stays here`);
});

test("nothing_is_asked_for_until_a_sound_id_is_set", async () => {
  const fake = await new Builder("exit-sounds").answer("voice.state", () => ok(null)).start();
  await fake.event("voice_state", "discord:1:9", null, true, joined("discord:1:9", false));
  await fake.hook("voice_pre_leave", leaving_hook("discord:1:9"));
  await fake.event("voice_state", null, null, true, ended());
  assert(
    isEmpty(fake.toasts) &&
      isEmpty(fake.called_with("audio.play")) &&
      isEmpty(fake.called_with("voice.soundboard_play")),
    `as the original, which does nothing without a sound`,
  );
});

// A file is asked for, checked, read in with `http.read` (which needs no
// capability: the body `files.open` kept is the plugin's own), kept and
// played; one too long is refused and let go.
test("a_file_is_asked_for_checked_read_and_played", async () => {
  let fake = await new Builder("exit-sounds")
    .answer("voice.state", () => ok(null))
    .answer("files.open", () => ok({ opened: true, body: 7, name: "long.ogg", bytes: 900000, type: "audio/ogg" }))
    .start();
  await fake.click("settings.page", "import", "");
  const asked = fake.last("files.open");
  assert.deepEqual(asked.extensions, ["wav", "ogg", "mp3"]);
  assert(includes(must(fake.toasts.at(-1)), "up to 744 KB"), `${inspect(fake.toasts)}`);
  assert.deepEqual(fake.last("http.release"), { body: 7 }, `the copy is let go`);
  assert(isEmpty(fake.called_with("http.read")));
  fake = await new Builder("exit-sounds")
    .answer("voice.state", () => ok(null))
    .answer("files.open", () => ok({ opened: true, body: 8, name: "bye.wav", bytes: 4, type: "audio/wav" }))
    .answer("http.read", () => ok({ data_base64: "UklGRg==", offset: 0, bytes: 4, eof: true }))
    .start();
  await fake.click("settings.page", "import", "");
  assert.deepEqual(fake.last("http.read").body, 8);
  assert.deepEqual(fake.last("http.release"), { body: 8 });
  assert.deepEqual(fake.storage["file.1"], "UklGRg==");
  assert.deepEqual(fake.storage.pool, ["s:board", "f:1"]);
  assert(includes(must(fake.toasts.at(-1)), "Added bye"), `${inspect(fake.toasts)}`);
  await fake.click("settings.page", "play.f_1", "");
  assert.deepEqual(fake.last("audio.play"), { sound_base64: "UklGRg==", volume: 70 });
  fake.assert_clean();
});

// Yapfast lets an idle plugin go; the call ending starts it again, after
// the call is gone, and the call it kept says there was one to leave: a
// file of the person's still plays, the soundboard sound can't go.
test("a_plugin_started_again_by_the_leave_still_plays", async () => {
  const fake = await new Builder("exit-sounds")
    .answer("voice.state", () => ok(null))
    .stored("call", { room: "discord:1:9", name: "Lounge", server: "1", deafened: false })
    .stored("files", [{ id: 1, name: "bye" }])
    .stored("file.1", "UklGRg==")
    .stored("pool", ["f:1"])
    .setting("sound_id", "555")
    .start();
  await fake.event("voice_state", null, null, true, ended());
  assert.deepEqual(fake.last("audio.play"), { sound_base64: "UklGRg==", volume: 70 });
  assert(isEmpty(fake.called_with("voice.soundboard_play")));
  assert(!Object.hasOwn(fake.storage, "call"), `forgotten once left`);
  await fake.event("voice_state", "discord:1:9", null, true, joined("discord:1:9", false));
  assert.deepEqual(fake.storage.call?.room, "discord:1:9");
  fake.assert_clean();
});

test("random pools can reach every sound even at powers of two", async () => {
  for (const size of [2, 4, 8]) {
    const files = Array.from({ length: size }, (_, i) => ({ id: i + 1, name: "sound" + i }));
    const builder = new Builder("exit-sounds").stored("files", files).stored(
      "pool",
      files.map(({ id }) => "f:" + id),
    );
    for (const { id } of files) builder.stored("file." + id, Buffer.from([id]).toString("base64"));
    const fake = await builder.start();
    const played = new Set<string>();
    for (let i = 0; i < 300 && played.size < size; i++) {
      await call_and_leave(fake, "discord:1:9", false);
      played.add(fake.last("audio.play").sound_base64);
    }
    assert.equal(played.size, size);
  }
});
