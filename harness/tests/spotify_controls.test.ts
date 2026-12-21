import { Builder, includes, isEmpty, must, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Spotify Controls in the helper: the player above the account panel, as
// Vencord's, its buttons and keybinds becoming Spotify calls, and
// spotify_state redrawing it.
test("controls_follow_spotify", async () => {
  // After the pause the player's own state says paused, track and all.
  const still = { value: false };
  const still_answer = still;
  const fake = await new Builder("spotify-controls")
    .setting("title", true)
    .setting("panel", true)
    .answer("spotify.now", () =>
      ok({
        playing: !still_answer.value,
        track: "Midnight City",
        artists: ["M83"],
        album: "Hurry Up, We're Dreaming",
        album_art: "https://i.scdn.co/image/ab67616d0000b273",
        uri: "spotify:track:6GyFP1nfCDB8lbD2bG0Hq9",
        duration_ms: 243000,
        position_ms: 61000,
        shuffle: true,
        repeat: "context",
        volume: 50,
      }),
    )
    .answer("spotify.play", () => ok(true))
    .answer("spotify.pause", () => ok(true))
    .answer("spotify.next", () => ok(true))
    .answer("spotify.seek", () => ok(true))
    .answer("spotify.volume", () => ok(true))
    .answer("spotify.repeat", () => ok(true))
    .answer("open.url", () => ok(true))
    .start();
  const player = structuredClone(fake.slots["account.panel"]);
  const info = player.rows?.[0]?.cells?.[0];
  assert.deepEqual(info.text, "Midnight City");
  assert.deepEqual(info.description, "M83\nHurry Up, We're Dreaming");
  assert.deepEqual(info.src, "https://i.scdn.co/image/ab67616d0000b273");
  assert(includes(stringify(player), '"4:03"'), `the song's length under the seek bar`);
  assert(includes(stringify(fake.slots["voice.panel"]), '"pause"'));
  assert.deepEqual(fake.last("window.set_title").suffix, "♪ Midnight City");
  fake.keep_drawings("spotify-controls");
  await fake.click("account.panel", "toggle", "discord:1:9");
  assert.deepEqual(fake.methods().filter((m) => m === "spotify.pause").length, 1);
  await fake.input({ kind: "keybind", action: "next" });
  assert(includes(fake.methods(), "spotify.next"));
  await fake.set_widget("account.panel", "seek", "120000", "discord:1:9");
  assert.deepEqual(fake.last("spotify.seek").position_ms, 120000);
  await fake.click("account.panel", "repeat", "discord:1:9");
  assert.deepEqual(fake.last("spotify.repeat").mode, "track");
  await fake.click("account.panel", "volume", "discord:1:9");
  await fake.set_widget("account.panel", "volume.set", "70", "discord:1:9");
  assert.deepEqual(fake.last("spotify.volume").percent, 70);
  await fake.click("account.panel", "song", "discord:1:9");
  assert.deepEqual(fake.last("open.url").url, "https://open.spotify.com/track/6GyFP1nfCDB8lbD2bG0Hq9");
  // BD's Share button copies the song's page.
  await fake.change({ share: true });
  assert(includes(stringify(fake.slots["account.panel"]), '"link"'), `Share shows`);
  await fake.click("account.panel", "share", "discord:1:9");
  assert.deepEqual(fake.last("clipboard.write").text, "https://open.spotify.com/track/6GyFP1nfCDB8lbD2bG0Hq9");
  assert.deepEqual(must(fake.toasts.at(-1)), "Song URL was copied to clipboard");
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["Controls", "Player", "Buttons", "Elsewhere", "hide_disabled", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("spotify-controls-page");
  // Vencord keeps the player while paused: the session's activity going is
  // a pause, so the song stays, with Play and a frozen bar.
  still.value = true;
  await fake.event("spotify_state", null, null, true, { playing: false });
  const paused = stringify(fake.slots["account.panel"]);
  assert(includes(paused, "Midnight City") && includes(paused, '"play"') && !includes(paused, '"pause"'), `${paused}`);
  assert(includes(paused, '"4:03"'), `the bar stays: ${paused}`);
  fake.keep_drawings("spotify-controls-paused");
  await fake.click("account.panel", "toggle", "discord:1:9");
  assert.deepEqual(fake.methods().filter((m) => m === "spotify.play").length, 1);
  fake.assert_clean();
});

test("premium_refusals_are_told", async () => {
  const fake = await new Builder("spotify-controls")
    .answer("spotify.now", () => ok({ playing: true, track: "x", artists: [] }))
    .answer("spotify.next", () => ({ error: { message: "Spotify Premium is needed" } }))
    .start();
  await fake.click("account.panel", "next", "discord:1:9");
  assert.deepEqual(must(fake.toasts.at(-1)), "Couldn't control Spotify: Spotify Premium is needed");
});

test("a_start_before_the_link_asks_again_quietly", async () => {
  // The first question comes before Discord has lent the Spotify link; the
  // second, after the timer, finds the paused song, which sends no change.
  const lent = { value: false };
  const seen = lent;
  const fake = await new Builder("spotify-controls")
    .answer("spotify.now", () => {
      return seen.value
        ? ok({ playing: false, track: "Midnight City", artists: ["M83"], duration_ms: 243000, position_ms: 1000 })
        : { error: { message: "this account has no Spotify linked in Discord" } };
    })
    .start();
  assert(isEmpty(fake.toasts), `a refusal nobody asked for isn't toasted`);
  assert(!Object.hasOwn(fake.slots, "account.panel"));
  assert.deepEqual(fake.last("timers.after").tag, "now");
  lent.value = true;
  await fake.tick("now");
  assert.deepEqual(fake.slots["account.panel"]?.rows?.[0]?.cells?.[0]?.text, "Midnight City");
});
