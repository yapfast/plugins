import { Builder, asObject, includes, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Better Plus Reacts, function test with real shapes: every message is `d:<id>`
// (own ones too); `messages.react` gets a message id, an emoji the host
// understands (`name:id`, unicode or `:name:`) and `add: true`.
function makeRoom() {
  return real.room(real.GUILD, real.CHANNEL);
}

async function start() {
  const room = makeRoom();
  const history = [
    real.timeline_message(room, "d:1400000000000000001", real.BOB, "Bob", [real.Text("first")]),
    real.timeline_message(room, "d:1400000000000000002", real.ME, "Me", [real.Text("mine")]),
    real.timeline_message(room, "d:1400000000000000003", real.ALICE, "Alice", [real.Text("last")]),
  ];
  const fake = await new Builder("better-plus-reacts")
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await fake.event("room_selected", room, null, true, { id: room, name: "general" });
  return fake;
}

test("the_message_id_and_emoji_reach_react_in_the_shapes_the_host_takes", async () => {
  const fake = await start();
  const room = makeRoom();
  const outcome = await fake.hook("message_pre_send", real.pre_send(room, "+😀", null));
  assert(asObject(outcome?.block) != null, `${outcome}`);
  assert.deepEqual(fake.last("messages.react"), {
    room: room,
    message: "d:1400000000000000003",
    emoji: "😀",
    add: true,
  });
  // Two up is the own message, `d:` as every message is.
  await fake.hook("message_pre_send", real.pre_send(room, "++😀", null));
  assert.deepEqual(fake.last("messages.react").message, "d:1400000000000000002");
  // A custom emoji typed raw reaches react as name:id, not as <:name:id>.
  const raw = `+++<:cat:${real.EMOJI}>`;
  await fake.hook("message_pre_send", real.pre_send(room, raw, null));
  assert.deepEqual(fake.last("messages.react"), {
    room: room,
    message: "d:1400000000000000001",
    emoji: `cat:${real.EMOJI}`,
    add: true,
  });
  for (const call of fake.called_with("messages.react")) {
    const text = stringify(call);
    assert((!includes(text, "<:") && !includes(text, "discord:")) || includes(text, room), `${text}`);
  }
  fake.assert_clean();
});

test("a_live_message_counts_and_own_can_be_left_out", async () => {
  const fake = await start();
  const room = makeRoom();
  const live = real.message(room, "1400000000000000004", real.BOB, "Bob", [real.Text("new")]);
  await fake.event("message_create", room, real.BOB, false, live);
  await fake.hook("message_pre_send", real.pre_send(room, "+😀", null));
  assert.deepEqual(fake.last("messages.react").message, "d:1400000000000000004");
  await fake.change({ own: false });
  await fake.hook("message_pre_send", real.pre_send(room, "++😀", null));
  assert.deepEqual(fake.last("messages.react").message, "d:1400000000000000003", `own skipped by the own flag`);
  // A reply draft and plain text pass through.
  const out = await fake.hook("message_pre_send", real.pre_send(room, "hello", "1400000000000000001"));
  assert.deepEqual(out, "unchanged");
  fake.assert_clean();
});

// A custom emoji PICKED in the composer reads `:name:` in the draft: the host
// finds it by name, so it goes on as it is.
test("a_picked_custom_emoji_reacts", async () => {
  const fake = await start();
  const room = makeRoom();
  const outcome = await fake.hook("message_pre_send", real.pre_send(room, "+:cat:", null));
  assert(asObject(outcome?.block) != null, `${outcome}`);
  assert.deepEqual(fake.last("messages.react"), {
    room: room,
    message: "d:1400000000000000003",
    emoji: ":cat:",
    add: true,
  });
});

test("works_in_a_room_that_was_open_before_the_plugin_started", async () => {
  const room = makeRoom();
  const history = [real.timeline_message(room, "d:1400000000000000001", real.BOB, "Bob", [real.Text("hi")])];
  const fake = await new Builder("better-plus-reacts")
    .answer("messages.history", () => ok(structuredClone(history)))
    .room_open(room)
    .start();
  // The room was open as the plugin started: the host said so first.
  const outcome = await fake.hook("message_pre_send", real.pre_send(room, "+😀", null));
  assert(asObject(outcome?.block) != null, `${outcome}`);
  assert.deepEqual(fake.last("messages.react").message, "d:1400000000000000001");
  fake.assert_clean();
});
