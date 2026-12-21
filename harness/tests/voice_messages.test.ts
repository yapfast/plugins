import { Builder, denied, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Voice Messages in the helper: the button records, a second click stops,
// the recording is confirmed and sent as a voice message.
test("record_confirm_and_send", async () => {
  const fake = await new Builder("voice-messages").start();
  assert(Object.hasOwn(fake.slots, "composer"));
  await fake.click("composer", "record", "discord:1:2");
  assert.deepEqual(fake.waiting("microphone.start"), [{ format: "opus", max_seconds: 120 }]);
  assert(includes(stringify(fake.slots.composer), "Stop recording"));
  await fake.click("composer", "record", "discord:1:2");
  assert.deepEqual(size(fake.called_with("microphone.stop")), 1);
  await fake.finish(
    "microphone.start",
    ok({ recording: 4, format: "opus", duration_ms: 7200, bytes: 30000, waveform: "AAA=", stopped_by: "plugin" }),
  );
  assert(includes(words(fake.slots.dialog), "0:08"));
  fake.keep_drawings("voice-messages");
  await fake.click("dialog", "send", "discord:1:2");
  assert.deepEqual(fake.waiting("messages.voice"), [{ room: "discord:1:2", recording: 4 }]);
  await fake.finish("messages.voice", ok(true));
  assert.deepEqual(must(fake.toasts.at(-1)), "Voice message sent");
  fake.assert_clean();
});

test("straight_away_when_asked", async () => {
  const fake = await new Builder("voice-messages").setting("confirm", false).start();
  await fake.click("composer", "record", "discord:1:2");
  await fake.finish("microphone.start", ok({ recording: 9, duration_ms: 3000, stopped_by: "length" }));
  assert.deepEqual(size(fake.waiting("messages.voice")), 1);
});

test("a_second_recording_can_start_after_a_send_retry_or_refusal", async () => {
  const room = "discord:1:2";
  for (const action of ["send", "again", "denied", "short", "automatic"]) {
    const f = await new Builder("voice-messages").setting("confirm", action !== "automatic").start();
    await f.click("composer", "record", room);
    await f.finish(
      "microphone.start",
      action === "denied"
        ? denied("no permission")
        : ok({ recording: 1, duration_ms: action === "short" ? 120 : 4200 }),
    );
    if (["again", "send"].includes(action)) {
      await f.click("dialog", action, room);
    }
    if (!isEmpty(f.waiting("messages.voice"))) {
      await f.finish("messages.voice", ok(true));
    }
    if (action !== "again") {
      await f.click("composer", "record", room);
    }
    assert.deepEqual(size(f.called_with("microphone.start")), 2, `${action}`);
  }
});
