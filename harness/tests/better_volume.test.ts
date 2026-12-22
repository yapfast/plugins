import { Builder, asBool, includes, isEmpty, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Volume in the helper: a person's menu opens a number dialog for their
// voice or their stream, a typed number is set at once and kept, a saved
// number is set again when they are in a call, and the setting turns that off.
const ROOM = "discord:1:9";
const ADA = "1400000000000000012";
function person(id, name, own, streaming) {
  return {
    id: id,
    name: name,
    own: own,
    muted: false,
    deafened: false,
    speaking: false,
    streaming: streaming,
    video: false,
  };
}

function call(streaming) {
  return {
    room: ROOM,
    name: "Lounge",
    phase: "connected",
    people: [person("1400000000000000001", "Me", true, false), person(ADA, "Ada", false, streaming)],
  };
}

// Yapfast's levels: 100 for a voice, 54 for a stream, unless the answer is changed.
function levels(voice, stream) {
  return (payload) => ok({ percent: asBool(payload?.stream) === true ? stream : voice, muted: false });
}

async function makeFake() {
  return await new Builder("better-volume")
    .answer("voice.person_volume", levels(100, 54))
    .answer("voice.state", () => ok(call(false)))
    .start();
}

function sets(fake: Fake) {
  return fake.called_with("voice.set_person_volume");
}

test("starts_quietly", async () => {
  const fake = await new Builder("better-volume").start();
  assert(isEmpty(fake.slots) && isEmpty(sets(fake)));
  fake.assert_clean();
});

test("the_menu_opens_a_number_dialog_and_a_typed_value_is_set_and_kept", async () => {
  const fake = await makeFake();
  await fake.menu("user", ADA);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "User Volume") && includes(dialog, "Ada") && includes(dialog, "Volume (%)"), `${dialog}`);
  assert.deepEqual(fake.last("ui.open_dialog").subject, ADA);
  await fake.set_widget("dialog", "percent", "250", ADA);
  assert.deepEqual(must(sets(fake).at(-1)), { person: ADA, stream: false, percent: 250 });
  assert.deepEqual(fake.storage.saved, { [ADA]: { user: 250 } });
  // Over the top is Yapfast's 400; a half-typed field changes nothing.
  await fake.set_widget("dialog", "percent", "9999", ADA);
  assert.deepEqual(must(sets(fake).at(-1)).percent, 400);
  const before = size(sets(fake));
  await fake.set_widget("dialog", "percent", "", ADA);
  assert.deepEqual(size(sets(fake)), before);
  await fake.click("dialog", "done", ADA);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("the_stream_has_its_own_number_and_reset_goes_back_to_normal", async () => {
  const fake = await makeFake();
  await fake.menu("stream", ADA);
  assert(includes(words(fake.slots.dialog), "Stream Volume"));
  await fake.set_widget("dialog", "percent", "30", ADA);
  assert.deepEqual(must(sets(fake).at(-1)), { person: ADA, stream: true, percent: 30 });
  assert.deepEqual(fake.storage.saved, { [ADA]: { stream: 30 } });
  await fake.click("dialog", "reset", ADA);
  assert.deepEqual(must(sets(fake).at(-1)), { person: ADA, stream: true, percent: 54 });
  assert.deepEqual(fake.storage.saved, {}, `54 is a stream as it comes: nothing to keep`);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Stream Volume") && includes(dialog, "54 is as they come"),
    `the dialog stays for another number: ${dialog}`,
  );
  fake.keep_drawings("better-volume");
  fake.assert_clean();
});

test("outside_a_call_it_says_so", async () => {
  const fake = await new Builder("better-volume")
    .answer("voice.person_volume", () => ({ error: { message: "not in a call" } }))
    .start();
  await fake.menu("user", ADA);
  assert(!Object.hasOwn(fake.slots, "dialog"));
  assert(
    fake.toasts.some((t) => includes(t, "in your call")),
    `${inspect(fake.toasts)}`,
  );
});

test("saved_numbers_are_set_again_once_per_call", async () => {
  const fake = await new Builder("better-volume")
    .stored("saved", { [ADA]: { user: 180, stream: 20 } })
    .answer("voice.person_volume", levels(100, 54))
    .start();
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert.deepEqual(sets(fake), [{ person: ADA, stream: false, percent: 180 }], `no stream, no stream volume`);
  // Another change in the same call sets nothing again.
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert.deepEqual(size(sets(fake)), 1);
  // Their stream starts: its number is set.
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(must(sets(fake).at(-1)), { person: ADA, stream: true, percent: 20 });
  // The call ends and a new one begins: set again.
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert.deepEqual(size(sets(fake)), 3);
  fake.assert_clean();
});

test("the_setting_turns_setting_again_off", async () => {
  const fake = await new Builder("better-volume")
    .stored("saved", { [ADA]: { user: 180 } })
    .setting("reapply", false)
    .answer("voice.person_volume", levels(100, 54))
    .start();
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert(isEmpty(sets(fake)));
  await fake.change({ reapply: true });
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert.deepEqual(size(sets(fake)), 1);
  fake.assert_clean();
});

test("a_slider_moved_since_wins_over_the_saved_number", async () => {
  // Yapfast reports 130 for the voice (the slider was moved) and the stream at its 54 default.
  const fake = await new Builder("better-volume")
    .stored("saved", { [ADA]: { user: 180, stream: 20 } })
    .answer("voice.person_volume", levels(130, 54))
    .start();
  await fake.event("voice_state", ROOM, null, true, call(true));
  assert.deepEqual(sets(fake), [{ person: ADA, stream: true, percent: 20 }], `only the stream, still at its default`);
  assert.deepEqual(fake.storage.saved, { [ADA]: { stream: 20 } }, `the voice number is forgotten`);
  fake.assert_clean();
});

test("a_saved_number_the_host_still_has_is_not_a_slider_move", async () => {
  const fake = await new Builder("better-volume")
    .stored("saved", { [ADA]: { user: 180 } })
    .answer("voice.person_volume", levels(180, 54))
    .start();
  await fake.event("voice_state", ROOM, null, true, call(false));
  assert.deepEqual(fake.storage.saved, { [ADA]: { user: 180 } });
});
