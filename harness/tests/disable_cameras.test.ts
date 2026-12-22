import { Builder, isEmpty, ok, pending, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Disable Cameras in the helper: a camera that is on in the call goes off
// (always, or only just after joining), and nothing else is touched.
const ROOM = "discord:1:9";
function call(video) {
  return call_in(video, "connected");
}

function call_in(video, phase) {
  return {
    room: ROOM,
    name: "Lounge",
    phase: phase,
    video: video,
    people: [
      { id: "1", name: "Me", own: true, video: video },
      { id: "2", name: "Ada", own: false, video: true },
    ],
  };
}

async function makeFake(mode) {
  return await new Builder("disable-cameras")
    .setting("mode", mode)
    .setting("hide_others", false)
    .answer("voice.set_camera", () => ok(true))
    .start();
}

test("a_camera_that_comes_on_goes_off_for_the_whole_call", async () => {
  const fake = await makeFake("always");
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert(isEmpty(fake.called_with("voice.set_camera")), `camera already off: nothing asked`);
  fake.clock_ms += 600_000;
  await fake.event("voice_state", ROOM, null, true, call(true));
  const asked = fake.called_with("voice.set_camera");
  assert.deepEqual(asked, [{ on: false }]);
  fake.assert_clean();
});

test("others_cameras_are_left_alone_and_leaving_is_quiet", async () => {
  const fake = await makeFake("always");
  await fake.event("voice_state", ROOM, null, false, call(false));
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert(isEmpty(fake.called_with("voice.set_camera")));
  fake.assert_clean();
});

test("join_mode_turns_it_off_only_just_after_joining", async () => {
  const fake = await new Builder("disable-cameras")
    .setting("mode", "join")
    .setting("join_seconds", 5)
    .answer("voice.set_camera", () => ok(true))
    .start();
  await fake.event("voice_state", ROOM, null, true, call_in(true, "connecting"));
  assert.deepEqual(size(fake.called_with("voice.set_camera")), 1, `camera on at the join goes off`);
  fake.clock_ms += 60_000;
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(size(fake.called_with("voice.set_camera")), 1, `turned on later by you: left on`);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  await fake.event("voice_state", "discord:1:10", null, true, call_in(true, "connecting"));
  assert.deepEqual(size(fake.called_with("voice.set_camera")), 2, `a new call starts the window again`);
  fake.assert_clean();
});

test("a_refusal_is_quiet_and_only_the_current_calls_success_is_announced", async () => {
  let first = true;
  const fake = await new Builder("disable-cameras")
    .setting("mode", "always")
    .setting("hide_others", false)
    .answer("voice.set_camera", () => {
      if (!first) return pending("camera");
      first = false;
      return { error: { message: "not in a call" } };
    })
    .start();
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(fake.called_with("voice.set_camera"), [{ on: false }]);
  assert.deepEqual(fake.toasts, []);
  fake.clock_ms += 5_000;
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(fake.waiting("voice.set_camera"), [{ on: false }]);
  assert.deepEqual(fake.toasts, []);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  await fake.finish("voice.set_camera", ok(true));
  assert.deepEqual(fake.toasts, [], "the old call ended before the answer arrived");
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(fake.toasts, []);
  await fake.finish("voice.set_camera", ok(true));
  assert.deepEqual(fake.toasts, ["Disable Cameras turned your camera off"]);
  fake.assert_clean();
});

test("join_mode_leaves_a_call_that_was_already_up_when_the_plugin_started", async () => {
  const fake = await new Builder("disable-cameras")
    .setting("mode", "join")
    .setting("join_seconds", 5)
    .answer("voice.set_camera", () => ok(true))
    .start();
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert(isEmpty(fake.called_with("voice.set_camera")), `enabled mid-call: not a join, camera left on`);
  fake.assert_clean();
});

test("the_first_switch_off_in_a_call_says_why_once", async () => {
  const fake = await makeFake("always");
  await fake.event("voice_state", ROOM, null, true, call(true));
  fake.clock_ms += 5_000;
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(size(fake.called_with("voice.set_camera")), 2);
  assert.deepEqual(fake.toasts, ["Disable Cameras turned your camera off"], `said once per call`);
  fake.assert_clean();
});

test("hiding_other_peoples_cameras_is_on_to_start_with_and_your_own_is_left_alone", async () => {
  const fake = await makeFake("always");
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert(isEmpty(fake.called_with("voice.hide_video")), `switched off here`);
  const alone = await new Builder("disable-cameras")
    .answer("voice.hide_video", () => ok(true))
    .answer("voice.set_camera", () => ok(true))
    .start();
  assert.deepEqual(
    alone.called_with("voice.hide_video"),
    [{ all: true, people: [] }],
    `on by default, as the original`,
  );
  await alone.event("voice_state", ROOM, null, true, call(true));
  assert(isEmpty(alone.called_with("voice.set_camera")), `your own camera is left alone by default`);
  const hiding = await new Builder("disable-cameras")
    .setting("hide_others", true)
    .answer("voice.hide_video", () => ok(true))
    .start();
  assert.deepEqual(hiding.called_with("voice.hide_video"), [{ all: true, people: [] }]);
  await hiding.change({ hide_others: false });
  assert.deepEqual(hiding.called_with("voice.hide_video").at(-1), { all: false, people: [] }, `shown again`);
  hiding.assert_clean();
});
