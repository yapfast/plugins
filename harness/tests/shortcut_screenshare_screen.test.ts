import { Builder, denied, includes, isEmpty, mapValue, ok, size, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Shortcut Screenshare Screen in the helper: each key starts, stops or switches a share through
// `voice.go_live` and `voice.stop_live` with the settings' source and sound, says what the original says
// in toasts, and does nothing outside a call.
const ROOM = "discord:1:9";
// A fake whose `voice.state` answers a call that is connected and sharing or not, as `streaming` says now.
function builder(streaming, in_call) {
  return new Builder("shortcut-screenshare-screen")
    .answer("voice.go_live", () => ok(true))
    .answer("voice.stop_live", () => ok(true))
    .answer("voice.state", () => {
      return in_call ? ok({ room: ROOM, phase: "connected", streaming: streaming.value }) : ok({ room: null });
    });
}

async function key(fake: Fake, action) {
  await fake.input({ kind: "keybind", action: action });
}

async function start(streaming) {
  const flag = { value: streaming };
  return [await builder(flag, true).start(), flag] as const;
}

test("starts_with_no_settings", async () => {
  const [fake] = await start(false);
  fake.assert_clean();
});

test("the_screen_key_shares_the_screen_with_sound", async () => {
  let [fake] = await start(false);
  await key(fake, "stream_screen");
  assert.deepEqual(fake.called_with("voice.go_live"), [{ source: { kind: "screen" }, audio: "all" }]);
  assert.deepEqual(fake.toasts, ["Screenshare started!"]);
  fake.assert_clean();
});

test("the_default_display_and_the_audio_setting_are_passed_on", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true).setting("screen_to_stream", " HDMI ").setting("share_audio", false).start();
  await key(fake, "stream_screen");
  assert.deepEqual(fake.called_with("voice.go_live"), [{ source: { kind: "screen", name: "HDMI" }, audio: "off" }]);
});

test("the_device_key_shares_the_default_camera", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true).setting("device_to_stream", "Capture").start();
  await key(fake, "stream_device");
  assert.deepEqual(fake.called_with("voice.go_live"), [{ source: { kind: "camera", name: "Capture" } }]);
});

test("the_game_key_shares_the_running_games_window", async () => {
  let [fake] = await start(false);
  await key(fake, "stream_game");
  assert(isEmpty(fake.called_with("voice.go_live")), `no game runs`);
  assert.deepEqual(fake.toasts, ["No available sources to start stream with for type game!"]);
  await fake.event("game_start", null, null, true, { name: "Doom", started_ms: 1 });
  await key(fake, "stream_game");
  assert.deepEqual(fake.called_with("voice.go_live"), [{ source: { kind: "window", name: "Doom" }, audio: "window" }]);
  await fake.event("game_stop", null, null, true, { name: "Doom" });
  await key(fake, "stream_game");
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1, `the game is gone again`);
});

test("no_call_means_no_share", async () => {
  const fake = await builder({ value: false }, false).start();
  await key(fake, "stream_screen");
  assert(isEmpty(fake.called_with("voice.go_live")));
  assert.deepEqual(fake.toasts, ["No active call to start screenshare!"]);
});

test("a_key_while_sharing_stops_by_default", async () => {
  let [fake] = await start(true);
  await key(fake, "stream_screen");
  assert.deepEqual(size(fake.called_with("voice.stop_live")), 1);
  assert(isEmpty(fake.called_with("voice.go_live")));
  assert.deepEqual(fake.toasts, ["Screenshare stopped!"]);
});

test("a_key_while_sharing_switches_the_source_when_asked", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true).setting("behavior_if_streaming", "toggle_source").start();
  await key(fake, "stream_screen");
  flag.value = true;
  // The same kind again goes to its other: screen to game, which needs a running game.
  await key(fake, "stream_screen");
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "No available sources to switch to for type game!");
  // Another kind goes to that kind.
  await key(fake, "stream_device");
  assert.deepEqual(fake.called_with("voice.go_live").at(-1), { source: { kind: "camera" } });
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Screenshare source switched to device!");
  assert(isEmpty(fake.called_with("voice.stop_live")));
});

test("the_stop_key_stops_or_warns", async () => {
  let [fake, flag] = await start(false);
  await key(fake, "stream_stop");
  assert(isEmpty(fake.called_with("voice.stop_live")));
  assert.deepEqual(fake.toasts, ["No active screenshare to stop!"]);
  flag.value = true;
  await key(fake, "stream_stop");
  assert.deepEqual(size(fake.called_with("voice.stop_live")), 1);
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Screenshare stopped!");
});

test("the_switch_key_goes_screen_to_game_to_screen", async () => {
  let [fake, flag] = await start(false);
  await key(fake, "toggle_switch_source");
  assert.deepEqual(fake.toasts, ["No active screenshare to switch source on!"]);
  await key(fake, "stream_screen");
  flag.value = true;
  await fake.event("game_start", null, null, true, { name: "Doom" });
  await key(fake, "toggle_switch_source");
  assert.deepEqual(fake.called_with("voice.go_live").at(-1), {
    source: { kind: "window", name: "Doom" },
    audio: "window",
  });
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Screenshare source switched to game!");
  await key(fake, "toggle_switch_source");
  assert.deepEqual(fake.called_with("voice.go_live").at(-1), { source: { kind: "screen" }, audio: "all" });
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Screenshare source switched to screen!");
});

test("the_audio_key_flips_the_setting_and_updates_the_share", async () => {
  let [fake, flag] = await start(false);
  await key(fake, "toggle_share_audio");
  assert.deepEqual(fake.toasts, ["No active screenshare to update!", "Stream Audio sharing disabled!"]);
  await key(fake, "stream_screen");
  flag.value = true;
  await key(fake, "toggle_share_audio");
  assert.deepEqual(fake.called_with("voice.go_live").at(-1), { source: { kind: "screen" }, audio: "all" });
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Stream Audio sharing enabled!");
});

test("toasts_can_be_turned_off", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true).setting("show_toast", false).start();
  await key(fake, "stream_screen");
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1);
  assert(isEmpty(fake.toasts));
});

test("a_refused_share_says_why_even_with_toasts_off", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true)
    .setting("show_toast", false)
    .answer("voice.go_live", () => denied("not allowed"))
    .start();
  await key(fake, "stream_screen");
  assert.deepEqual(fake.toasts, ["Couldn't start the share: not allowed"]);
});

test("a_source_that_is_not_there_says_what_the_original_says", async () => {
  const flag = { value: false };
  const fake = await builder(flag, true)
    .answer("voice.go_live", () => ({ error: { message: "no such camera" } }))
    .start();
  await key(fake, "stream_device");
  assert.deepEqual(fake.toasts, ["No available sources to start stream with for type device!"]);
});

test("the_settings_page_draws_every_setting", async () => {
  let [fake] = await start(false);
  const page = mapValue(fake.slots["settings.page"], stringify) ?? "";
  for (const word of [
    "screen_to_stream",
    "device_to_stream",
    "share_audio",
    "behavior_if_streaming",
    "show_toast",
    "Open keybinds",
  ]) {
    assert(includes(page, word), `${word} missing`);
  }
  fake.assert_clean();
});
