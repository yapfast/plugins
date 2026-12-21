import {
  Builder,
  asObject,
  asString,
  denied,
  includes,
  isEmpty,
  mapValue,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Limitless Screenshare in the helper: a button opens the quality dialog, Go live sends the picked
// resolution and frame rate, the settings change what is offered, and a failed call is quiet.
function live(fake: Fake) {
  return fake.called_with("voice.go_live");
}

async function opened(fake: Fake) {
  await fake.click("voice.panel", "open", "");
}

test("starts_with_a_button_and_no_calls", async () => {
  const fake = await new Builder("limitless-screenshare").start();
  assert(includes(words(fake.slots["voice.panel"]), "Stream quality"));
  assert(!Object.hasOwn(fake.slots, "dialog") && isEmpty(live(fake)));
  fake.assert_clean();
});

test("the_dialog_offers_presets_and_go_live_sends_the_pick", async () => {
  const fake = await new Builder("limitless-screenshare").answer("voice.go_live", () => ok(true)).start();
  await opened(fake);
  const dialog = words(fake.slots.dialog) + stringify(fake.slots.dialog);
  for (const want of ["Resolution", "Frame rate", "15 fps", "30 fps", "60 fps", "Go live"]) {
    assert(includes(dialog, want), `${want}: ${dialog}`);
  }
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)), { resolution: "1080", fps: 60 });
  assert(!Object.hasOwn(fake.slots, "dialog"));
  await opened(fake);
  await fake.set_widget("dialog", "preset", "30 fps", "");
  await fake.set_widget("dialog", "resolution", "1440p", "");
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)), { resolution: "1440", fps: 30 });
  // It is remembered for the next time.
  await opened(fake);
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)), { resolution: "1440", fps: 30 });
  fake.assert_clean();
});

test("a_typed_rate_is_clamped_to_the_max_and_half_typed_waits", async () => {
  const fake = await new Builder("limitless-screenshare").setting("max_fps", 90).setting("remember", false).start();
  await opened(fake);
  await fake.set_widget("dialog", "fps", "144", "");
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)).fps, 90);
  await opened(fake);
  await fake.set_widget("dialog", "fps", "45", "");
  await fake.set_widget("dialog", "fps", "", "");
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)).fps, 45);
  fake.assert_clean();
});

// The number the dialog's frame rate field is drawn with.
function drawn_fps(fake: Fake) {
  function find(value) {
    return (() => {
      const matchValue = value;
      if (asObject(matchValue) != null && mapValue(matchValue.kind, asString) === "number") {
        const map = matchValue;
        {
          return mapValue(mapValue(map.value, asString), String);
        }
      } else if (asObject(matchValue) != null) {
        const map = matchValue;
        return Object.values(map)
          .map(find)
          .find((x) => x != null);
      } else if (Array.isArray(matchValue)) {
        const items = matchValue;
        return items.map(find).find((x) => x != null);
      } else {
        return null;
      }
    })();
  }
  return must(find(fake.slots.dialog), "a number field in the dialog");
}

test("the_frame_rate_field_is_drawn_with_the_rate_the_plugin_holds", async () => {
  const fake = await new Builder("limitless-screenshare").setting("remember", false).start();
  await opened(fake);
  assert.deepEqual(drawn_fps(fake), "60");
  // A rate typed or stepped to is drawn at once, so a preset of the rate the
  // field was drawn with ("60 fps" again) moves the field back too.
  await fake.set_widget("dialog", "fps", "90", "");
  assert.deepEqual(drawn_fps(fake), "90");
  await fake.set_widget("dialog", "fps", "144", "");
  assert.deepEqual(drawn_fps(fake), "120", `past the max it is drawn at the max`);
  await fake.set_widget("dialog", "fps", "", "");
  assert.deepEqual(drawn_fps(fake), "120", `half typed waits`);
  await fake.set_widget("dialog", "fps", "45", "");
  assert.deepEqual(drawn_fps(fake), "45");
  await fake.set_widget("dialog", "preset", "60 fps", "");
  assert.deepEqual(drawn_fps(fake), "60");
  await fake.click("dialog", "golive", "");
  fake.assert_clean();
});

test("the_settings_change_the_presets_the_resolutions_and_the_button", async () => {
  const fake = await new Builder("limitless-screenshare")
    .setting("fps_presets", "24, 144")
    .setting("show_480", false)
    .setting("show_source", false)
    .setting("default_resolution", "720")
    .setting("default_fps", 30)
    .setting("button", "call")
    .start();
  assert(Object.hasOwn(fake.slots, "call.actions") && !Object.hasOwn(fake.slots, "voice.panel"));
  await fake.click("call.actions", "open", "");
  const dialog = words(fake.slots.dialog) + stringify(fake.slots.dialog);
  assert(includes(dialog, "24 fps") && !includes(dialog, "144 fps") && !includes(dialog, "60 fps"), `${dialog}`);
  const raw = stringify(fake.slots.dialog);
  assert(includes(dialog, "720p") && includes(raw, '"options":["720p","1080p","1440p"]'), `${raw}`);
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)), { resolution: "720", fps: 30 });
  const off = await new Builder("limitless-screenshare").setting("button", "off").start();
  assert(!Object.hasOwn(off.slots, "voice.panel") && !Object.hasOwn(off.slots, "call.actions"));
  off.assert_clean();
  fake.assert_clean();
});

test("failures_are_a_toast_and_the_dialog_stays", async () => {
  const fake = await new Builder("limitless-screenshare")
    .answer("voice.go_live", () => denied("not in a call"))
    .start();
  await opened(fake);
  await fake.click("dialog", "golive", "");
  assert(Object.hasOwn(fake.slots, "dialog"), `the dialog stays when the share didn't start`);
  assert(isEmpty(fake.called_with("voice.stop_live")));
  fake.assert_clean();
});

test("go_live_during_a_share_stops_it_first", async () => {
  const fake = await new Builder("limitless-screenshare")
    .answer("voice.state", () => ok({ streaming: true, people: [] }))
    .answer("voice.go_live", () => ok(true))
    .answer("voice.stop_live", () => ok(true))
    .start();
  await opened(fake);
  assert(includes(words(fake.slots.dialog), "Restart live"));
  await fake.click("dialog", "golive", "");
  assert.deepEqual(size(fake.called_with("voice.stop_live")), 1);
  assert.deepEqual(size(live(fake)), 1);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

// test12 on Windows: Go live faulted the plugin ("yf_input: timeout") when Yapfast answered the
// share late, as it does the first time, when it asks the person. A late answer is finished when
// it comes: the dialog closes then, the pick is remembered, and a second click meanwhile sends
// nothing more.
test("a_go_live_answered_later_closes_the_dialog_when_it_comes", async () => {
  const fake = await new Builder("limitless-screenshare").answer("voice.go_live", () => pending("share")).start();
  await opened(fake);
  await fake.set_widget("dialog", "preset", "30 fps", "");
  await fake.click("dialog", "golive", "");
  assert.deepEqual(fake.waiting("voice.go_live"), [{ resolution: "1080", fps: 30 }]);
  assert(Object.hasOwn(fake.slots, "dialog"), `the dialog waits for the answer`);
  await fake.click("dialog", "golive", "");
  assert.deepEqual(size(live(fake)), 1, `a second click while the first is on its way sends nothing`);
  await fake.finish("voice.go_live", ok(true));
  assert(!Object.hasOwn(fake.slots, "dialog"), `the share started: the dialog closes`);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  await opened(fake);
  assert(includes(words(fake.slots.dialog), "Go live"));
  await fake.click("dialog", "golive", "");
  assert.deepEqual(must(live(fake).at(-1)), { resolution: "1080", fps: 30 }, `the pick was remembered`);
  fake.assert_clean();
});

test("a_refusal_that_comes_later_is_a_toast_and_the_dialog_stays", async () => {
  const fake = await new Builder("limitless-screenshare").answer("voice.go_live", () => pending("share")).start();
  await opened(fake);
  await fake.click("dialog", "golive", "");
  await fake.finish("voice.go_live", denied("you said no"));
  assert(Object.hasOwn(fake.slots, "dialog"));
  assert(
    fake.toasts.some((toast) => includes(toast, "Couldn't go live: you said no")),
    `${inspect(fake.toasts)}`,
  );
  await fake.click("dialog", "golive", "");
  assert.deepEqual(size(live(fake)), 2, `after the answer a click goes live again`);
  fake.assert_clean();
});

test("a_restart_whose_stop_is_answered_later_goes_live_once_it_is", async () => {
  const fake = await new Builder("limitless-screenshare")
    .answer("voice.state", () => ok({ streaming: true, people: [] }))
    .answer("voice.stop_live", () => pending("stop"))
    .answer("voice.go_live", () => ok(true))
    .start();
  await opened(fake);
  await fake.click("dialog", "golive", "");
  assert.deepEqual(size(fake.waiting("voice.stop_live")), 1);
  assert(isEmpty(live(fake)), `the new share waits for the old one to stop`);
  await fake.finish("voice.stop_live", ok(true));
  assert.deepEqual(size(live(fake)), 1);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});
