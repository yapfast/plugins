import { Builder, isEmpty, ok, pending, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Toggle Video Bind in the helper: the bound key turns the camera on when it is off and off when
// it is on, says so only when asked, and is quiet and harmless outside a call.
const ROOM = "discord:1:9";
function call(video) {
  return {
    room: ROOM,
    name: "Lounge",
    phase: "connected",
    video: video,
    people: [
      { id: "1", name: "Me", own: true, video: video },
      { id: "2", name: "Ada", own: false, video: true },
    ],
  };
}

async function makeFake(state) {
  return await new Builder("toggle-video-bind")
    .answer("voice.state", () => ok(state))
    .answer("voice.set_camera", () => ok(true))
    .start();
}

async function press(fake: Fake) {
  await fake.input({ kind: "keybind", action: "toggle_camera" });
}

test("starts_with_no_settings", async () => {
  const fake = await new Builder("toggle-video-bind").start();
  assert(isEmpty(fake.called_with("voice.set_camera")));
  fake.assert_clean();
});

test("a_camera_that_is_off_goes_on", async () => {
  const fake = await makeFake(call(false));
  await press(fake);
  assert.deepEqual(fake.called_with("voice.set_camera"), [{ on: true }]);
  assert(isEmpty(fake.toasts), `silent unless asked: ${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_camera_that_is_on_goes_off_and_others_cameras_do_not_count", async () => {
  let fake = await makeFake(call(true));
  await press(fake);
  assert.deepEqual(fake.called_with("voice.set_camera"), [{ on: false }]);
  // Only Ada's camera is on: ours is off, so the key turns it on.
  fake = await makeFake({
    room: ROOM,
    people: [
      { own: true, video: false },
      { own: false, video: true },
    ],
  });
  await press(fake);
  assert.deepEqual(fake.called_with("voice.set_camera"), [{ on: true }]);
});

test("pressing_twice_flips_back_with_the_new_state", async () => {
  const fake = await makeFake(call(true));
  await press(fake);
  await press(fake);
  assert.deepEqual(size(fake.called_with("voice.set_camera")), 2);
});

test("an_unknown_key_action_does_nothing", async () => {
  const fake = await makeFake(call(false));
  await fake.input({ kind: "keybind", action: "something_else" });
  assert(isEmpty(fake.called_with("voice.state")) && isEmpty(fake.called_with("voice.set_camera")));
  fake.assert_clean();
});

test("say_result_toasts_the_new_state", async () => {
  const fake = await new Builder("toggle-video-bind")
    .setting("say_result", true)
    .answer("voice.state", () => ok(call(false)))
    .answer("voice.set_camera", () => ok(true))
    .start();
  await press(fake);
  assert.deepEqual(fake.toasts, ["Camera on"]);
});

test("outside_a_call_it_says_so_once_per_press_and_asks_for_nothing", async () => {
  const fake = await makeFake({ room: null, people: [] });
  await press(fake);
  assert(isEmpty(fake.called_with("voice.set_camera")));
  assert.deepEqual(fake.toasts, ["Join a call to turn a camera on"]);
  const quiet = await new Builder("toggle-video-bind")
    .setting("say_no_call", false)
    .answer("voice.state", () => ok({ room: null }))
    .start();
  await press(quiet);
  assert(isEmpty(quiet.toasts) && isEmpty(quiet.called_with("voice.set_camera")));
  quiet.assert_clean();
});

test("a_failed_camera_call_is_quiet", async () => {
  const fake = await new Builder("toggle-video-bind")
    .setting("say_result", true)
    .answer("voice.state", () => ok(call(false)))
    .answer("voice.set_camera", () => ({ error: { message: "not in a call" } }))
    .start();
  await press(fake);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
});

// The first camera asks the person, so Yapfast answers `voice.set_camera` late; the result is
// said when the answer comes.
test("a_camera_answered_later_is_said_when_it_comes", async () => {
  const fake = await new Builder("toggle-video-bind")
    .setting("say_result", true)
    .answer("voice.state", () => ok(call(false)))
    .answer("voice.set_camera", () => pending("camera"))
    .start();
  await press(fake);
  assert.deepEqual(fake.waiting("voice.set_camera"), [{ on: true }]);
  assert(isEmpty(fake.toasts));
  await fake.finish("voice.set_camera", ok(true));
  assert.deepEqual(fake.toasts, ["Camera on"]);
  fake.assert_clean();
});
