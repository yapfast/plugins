import {
  Builder,
  denied,
  includes,
  isEmpty,
  mapValue,
  ok,
  pending,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Instant Screenshare in the helper: joining a call starts a share through `voice.go_live`, once per call;
// every setting changes what is asked; the key starts and stops a share; the scope limits where; errors are quiet
// at start-up and said once when a share is refused.
const ROOM = "discord:1:9";
function call(room, phase, streaming) {
  return (() => {
    const matchValue = room;
    if (matchValue != null) {
      const room = matchValue;
      return { room: room, name: "Lounge", phase: phase, streaming: streaming, people: [] };
    } else if (matchValue == null) {
      return { room: null, people: [] };
    }
  })();
}

function create() {
  return new Builder("instant-screenshare")
    .answer("voice.go_live", () => ok(true))
    .answer("voice.stop_live", () => ok(true));
}

async function makeFake() {
  return await create().start();
}

// A fake that has already heard one voice_state (outside a call), so the next join is a real join.
async function ready(builder) {
  const fake = await builder.start();
  await fake.event("voice_state", null, null, true, call(null, "", false));
  return fake;
}

async function join(fake: Fake, room, streaming) {
  await fake.event("voice_state", room, null, true, call(room, "connected", streaming));
}

test("starts_with_no_settings", async () => {
  const fake = await makeFake();
  fake.assert_clean();
});

test("joining_a_call_starts_a_share_once_until_you_leave", async () => {
  const fake = await ready(create());
  await fake.event("voice_state", ROOM, null, true, call(ROOM, "joining", false));
  assert(isEmpty(fake.called_with("voice.go_live")), `not before the call is connected`);
  await join(fake, ROOM, false);
  assert.deepEqual(fake.called_with("voice.go_live"), [{}], `the last pick, the last quality`);
  await join(fake, ROOM, false);
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1, `once per call`);
  await fake.event("voice_state", null, null, true, call(null, "", false));
  await join(fake, "discord:1:10", false);
  assert.deepEqual(size(fake.called_with("voice.go_live")), 2, `a new call starts again`);
  fake.assert_clean();
});

test("a_call_that_was_up_when_the_plugin_started_is_not_a_join", async () => {
  const fake = await makeFake();
  await join(fake, ROOM, false);
  assert(isEmpty(fake.called_with("voice.go_live")));
  fake.assert_clean();
});

test("a_share_already_running_is_stopped_as_the_original_does", async () => {
  const fake = await ready(create());
  await join(fake, ROOM, true);
  assert(isEmpty(fake.called_with("voice.go_live")));
  assert.deepEqual(size(fake.called_with("voice.stop_live")), 1);
});

test("a_stage_channel_never_starts_a_share", async () => {
  const fake = await ready(create().answer("rooms.list", () => ok([{ room: ROOM, kind: "stage", name: "Stage" }])));
  await join(fake, ROOM, false);
  assert(isEmpty(fake.called_with("voice.go_live")));
  fake.assert_clean();
});

test("the_switch_turns_the_automatic_start_off", async () => {
  const fake = await ready(create().setting("instant_screenshare", false));
  await join(fake, ROOM, false);
  assert(isEmpty(fake.called_with("voice.go_live")));
  fake.assert_clean();
});

test("quality_settings_are_passed_on", async () => {
  const fake = await ready(create().setting("resolution", "720").setting("fps", 144));
  await join(fake, ROOM, false);
  assert.deepEqual(fake.called_with("voice.go_live"), [{ resolution: "720", fps: 120 }]);
});

test("source_resolution_and_a_set_rate", async () => {
  const fake = await ready(create().setting("resolution", "source").setting("fps", 30));
  await join(fake, ROOM, false);
  assert.deepEqual(fake.called_with("voice.go_live"), [{ resolution: "source", fps: 30 }]);
});

test("a_chosen_source_and_sound_are_passed_on", async () => {
  const fake = await ready(
    create().setting("source_kind", "window").setting("source_name", " Game ").setting("audio", "window"),
  );
  await join(fake, ROOM, false);
  assert.deepEqual(fake.called_with("voice.go_live"), [{ source: { kind: "window", name: "Game" }, audio: "window" }]);
  const screen = await ready(create().setting("source_kind", "screen").setting("audio", "off"));
  await join(screen, ROOM, false);
  assert.deepEqual(screen.called_with("voice.go_live"), [{ source: { kind: "screen" }, audio: "off" }]);
});

test("the_scope_limits_where_a_share_starts", async () => {
  const scope = (allow) => ({ allow: allow, servers: [{ id: "1", name: "Guild" }], channels: [] });
  let fake = await ready(create().stored("scope", scope(false)));
  await join(fake, ROOM, false);
  assert(isEmpty(fake.called_with("voice.go_live")), `a listed server is left out`);
  fake = await ready(create().stored("scope", scope(true)));
  await join(fake, ROOM, false);
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1, `a listed server is the only one`);
  await fake.event("voice_state", null, null, true, call(null, "", false));
  await join(fake, "discord:2:9", false);
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1, `another server is left out`);
});

test("the_key_starts_and_stops_a_share", async () => {
  let fake = await ready(
    create()
      .setting("keybind_screenshare", true)
      .setting("instant_screenshare", false)
      .answer("voice.state", () => ok({ streaming: false })),
  );
  await fake.input({ kind: "keybind", action: "share" });
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1);
  fake = await ready(
    create()
      .setting("keybind_screenshare", true)
      .answer("voice.state", () => ok({ streaming: true })),
  );
  await fake.input({ kind: "keybind", action: "share" });
  assert.deepEqual(size(fake.called_with("voice.stop_live")), 1);
  assert(isEmpty(fake.called_with("voice.go_live")));
});

test("the_key_explains_while_its_setting_is_off", async () => {
  const fake = await ready(create().answer("voice.state", () => ok({ streaming: false })));
  await fake.input({ kind: "keybind", action: "share" });
  assert(isEmpty(fake.called_with("voice.go_live")));
  assert.deepEqual(fake.toasts, ['Turn on "Use a key to start and stop a share" in Instant Screenshare\'s settings']);
  fake.assert_clean();
});

test("the_toggle_key_turns_the_automatic_start_on_and_off", async () => {
  const fake = await ready(create());
  await fake.input({ kind: "keybind", action: "toggle" });
  await join(fake, ROOM, false);
  assert(isEmpty(fake.called_with("voice.go_live")), `off now`);
  await fake.event("voice_state", null, null, true, call(null, "", false));
  await fake.input({ kind: "keybind", action: "toggle" });
  await join(fake, ROOM, false);
  assert.deepEqual(size(fake.called_with("voice.go_live")), 1, `on again`);
  assert.deepEqual(fake.toasts, ["Instant Screenshare is off", "Instant Screenshare is on"]);
  fake.assert_clean();
});

test("a_refused_share_says_why_once", async () => {
  const fake = await ready(create().answer("voice.go_live", () => denied("nothing to share")));
  await join(fake, ROOM, false);
  assert.deepEqual(fake.toasts, ["Couldn't start the share: nothing to share"]);
  await join(fake, ROOM, false);
  assert.deepEqual(size(fake.toasts), 1);
});

test("the_settings_page_draws_every_setting_and_the_scope", async () => {
  const fake = await makeFake();
  await fake.set_widget("settings.page", "#opened", "", "");
  const page = mapValue(fake.slots["settings.page"], (v) => stringify(v)) ?? "";
  for (const word of ["instant_screenshare", "resolution", "fps", "keybind_screenshare", "Where a share starts"]) {
    assert(includes(page, word), `${word} missing`);
  }
  fake.assert_clean();
});

// The first share asks the person, so Yapfast answers `voice.go_live` late. 1.0.2 dropped that
// answer: a refusal said nothing, and a second press meanwhile asked for a second share.
test("a_share_answered_later_is_finished_when_it_comes", async () => {
  const fake = await ready(
    create()
      .setting("keybind_screenshare", true)
      .setting("instant_screenshare", false)
      .answer("voice.state", () => ok({ streaming: false }))
      .answer("voice.go_live", () => pending("share")),
  );
  await fake.input({ kind: "keybind", action: "share" });
  assert.deepEqual(size(fake.waiting("voice.go_live")), 1);
  await fake.input({ kind: "keybind", action: "share" });
  assert.deepEqual(
    size(fake.called_with("voice.go_live")),
    1,
    `a second press while the first is on its way asks for nothing`,
  );
  await fake.finish("voice.go_live", denied("you said no"));
  assert.deepEqual(fake.toasts, ["Couldn't start the share: you said no"]);
  await fake.input({ kind: "keybind", action: "share" });
  assert.deepEqual(size(fake.called_with("voice.go_live")), 2, `after the answer a press starts one again`);
  fake.assert_clean();
});

test("a_share_on_joining_answered_later_is_quiet_when_it_starts", async () => {
  const fake = await ready(create().answer("voice.go_live", () => pending("share")));
  await join(fake, ROOM, false);
  assert.deepEqual(size(fake.waiting("voice.go_live")), 1);
  await fake.finish("voice.go_live", ok(true));
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});
