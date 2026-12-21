import { Builder, isEmpty, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Quick Reply, function pass: a step reaches `discord.start_reply` / `start_edit` with the
// message id the host gave; blocked people are skipped whichever id shape the history carries;
// it works when started with the room already open.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function shown(id, author, at) {
  const view = real.timeline_message(room(), real.message_id(id), author, "Someone", [real.Text("hi")]);
  view.at = at;
  return view;
}

async function keybind(fake: Fake, action) {
  await fake.input({ kind: "keybind", action: action });
}

const M1 = "1400000000000000011";
const M2 = "1400000000000000012";
const M3 = "1400000000000000013";
test("steps_through_the_timeline_with_item_ids", async () => {
  const history = [shown(M1, real.ALICE, 1), shown(M2, real.BOB, 2), shown(M3, real.ME, 3)];
  const fake = await new Builder("quick-reply")
    .setting("reply_own", false)
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await keybind(fake, "reply_up");
  // reply_own is off: the newest of the others is Bob's.
  assert.deepEqual(fake.last("discord.start_reply"), { room: room(), message: `d:${M2}` });
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M1}`);
  await keybind(fake, "edit_up");
  assert.deepEqual(fake.last("discord.start_edit"), { room: room(), message: `d:${M3}` });
});

test("a_blocked_person_is_skipped_in_both_id_shapes", async () => {
  // History of the open room names authors `discord:<id>`, live events bare; people.blocked is bare.
  const history = [shown(M1, real.ALICE, 1), shown(M2, real.BOB, 2)];
  const fake = await new Builder("quick-reply")
    .answer("messages.history", () => ok(structuredClone(history)))
    .answer("people.blocked", () => ok([{ id: real.BOB, name: "Bob" }]))
    .start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M1}`, `Bob is blocked`);
  const live = real.message(room(), M3, real.BOB, "Bob", [real.Text("yo")]);
  await fake.event("message_create", room(), real.BOB, false, live);
  fake.clear();
  await keybind(fake, "reply_down");
  assert(isEmpty(fake.called_with("discord.start_reply")), `Bob's live message is skipped too`);
  await fake.change({ ignore_blocked: false });
  await keybind(fake, "reply_down");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M2}`);
});

test("settings_change_who_and_how", async () => {
  const history = [shown(M1, real.ALICE, 1), shown(M2, real.ME, 2)];
  const fake = await new Builder("quick-reply")
    .setting("reply_own", true)
    .setting("jump", true)
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M2}`, `own messages allowed`);
  assert.deepEqual(fake.last("messages.jump_to"), { room: room(), message: `d:${M2}` });
  await keybind(fake, "reply_up");
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M1}`, `stays at the oldest`);
  await fake.change({ at_end: "wrap" });
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply").message, `d:${M2}`, `wraps`);
});

test("works_when_started_after_the_room_was_opened", async () => {
  const history = [shown(M1, real.ALICE, 1)];
  const open = room();
  const fake = await new Builder("quick-reply")
    .answer("rooms.selected", () => ok(real.room_view(open, "general")))
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await keybind(fake, "reply_up");
  assert.deepEqual(fake.last("discord.start_reply"), { room: room(), message: `d:${M1}` });
});
