import { Builder, asString, includes, isEmpty, must, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Message Link Embeds with the real host's shapes: messages are named
// `d:<snowflake>` (a link carries the bare snowflake), the decorate request
// gives the rendered body, and a link into a DM is `@me`.
function link(guild, channel, message) {
  return `https://discord.com/channels/${guild}/${channel}/${message}`;
}

test("a_linked_message_the_timeline_holds_is_previewed", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const linked = "1400000000000000050";
  const shown = real.timeline_message(room, real.message_id(linked), real.BOB, "Bob", [
    real.Text("the plan is "),
    { kind: "User", id: real.ALICE, name: "Alice" },
  ]);
  const history = [shown];
  const fake = await new Builder("message-link-embeds")
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await fake.event("room_selected", room, null, true, {});
  const body = `see ${link(real.GUILD, real.CHANNEL, linked)}`;
  const decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", body, false);
  assert(includes(words(decoration?.tree), "the plan is @Alice"), `the card shows the linked message: ${decoration}`);
  assert(isEmpty(fake.called_with("messages.get")), `held already, not asked again`);
});

test("a_live_message_is_held_by_its_snowflake", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const linked = "1400000000000000051";
  const fake = await new Builder("message-link-embeds").start();
  await fake.event(
    "message_create",
    room,
    real.BOB,
    false,
    real.message(room, linked, real.BOB, "Bob", [real.Text("hello there")]),
  );
  const body = link(real.GUILD, real.CHANNEL, linked);
  const decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", body, false);
  assert(includes(words(decoration?.tree), "hello there"), `${decoration}`);
});

test("an_unheld_link_is_asked_for_and_a_dm_link_is_at_me", async () => {
  const dm = real.dm_room(real.DM_CHANNEL);
  const linked = "1400000000000000052";
  const got = real.message(dm, linked, real.BOB, "Bob", [real.Text("secret")]);
  const fake = await new Builder("message-link-embeds").answer("messages.get", () => ok(structuredClone(got))).start();
  const body = link("@me", real.DM_CHANNEL, linked);
  await fake.decorate(real.room(real.GUILD, real.CHANNEL), real.message_id(real.MESSAGE), "Alice", body, false);
  assert.deepEqual(fake.last("messages.get"), { room: dm, message: linked });

  const again = await fake.decorate(
    real.room(real.GUILD, real.CHANNEL),
    real.message_id(real.MESSAGE),
    "Alice",
    body,
    false,
  );
  assert(includes(words(again.tree), "secret") && includes(words(again.tree), "Direct Message"), `${again}`);
});

test("jump_goes_to_the_linked_message_and_own_posts_can_be_skipped", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const linked = "1400000000000000053";
  const fake = await new Builder("message-link-embeds").setting("jump", true).setting("own", false).start();
  await fake.event(
    "message_create",
    room,
    real.BOB,
    false,
    real.message(room, linked, real.BOB, "Bob", [real.Text("x")]),
  );
  const body = link(real.GUILD, real.CHANNEL, linked);
  assert((await fake.decorate(room, real.message_id(real.MESSAGE), "Me", body, true)) == null, `own messages are off`);
  await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", body, false);
  await fake.click("message", "jump", real.message_id(real.MESSAGE));
  const jump = fake.last("messages.jump_to");
  assert.deepEqual(jump.room, room);
  assert(!includes(must(asString(jump.message)), "n:"), `${jump}`);
});

test("a_live_messages_text_reads_as_words_in_the_card", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const linked = "1400000000000000054";
  const fake = await new Builder("message-link-embeds").start();
  await fake.event(
    "message_create",
    room,
    real.ALICE,
    false,
    real.message(room, linked, real.ALICE, "Alice", [real.Text("hey")]),
  );
  await fake.event(
    "message_create",
    room,
    real.BOB,
    false,
    real.message(room, linked, real.BOB, "Bob", [
      real.Text("cc "),
      { kind: "User", id: real.ALICE, name: "Alice" },
      real.Text(" "),
      { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
      real.Text(" "),
      { kind: "Channel", id: real.CHANNEL, name: "general" },
    ]),
  );
  const decoration = await fake.decorate(
    room,
    real.message_id(real.MESSAGE),
    "Alice",
    link(real.GUILD, real.CHANNEL, linked),
    false,
  );
  const card = words(decoration?.tree);
  assert(includes(card, "cc @Alice :wave: #general"), `${card}`);
  assert(!includes(card, "<@") && !includes(card, "<:") && !includes(card, "<#"), `${card}`);
});
