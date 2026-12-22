import { Builder, asString, includes, isEmpty, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Quick Mention with the shapes the real host hands it: the text that lands
// in the composer is Discord's `<@snowflake>`, from either author id shape.
test("a_message_on_screen_names_its_author_bare", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", [real.Text("hi")]);
  assert.deepEqual(shown.author?.id, real.ALICE, `the timeline names a person by the bare id too`);
  const history = structuredClone(shown);
  const fake = await new Builder("quick-mention")
    .answer("messages.history", () => ok([structuredClone(history)]))
    .start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("mention", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("composer.insert"), { room: room, text: `<@${real.ALICE}> ` });
});

test("a_live_message_names_its_author_bare", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const live = real.message(room, real.MESSAGE, real.ALICE, "Alice", [real.Text("hi")]);
  const fake = await new Builder("quick-mention").start();
  await fake.event("room_selected", room, null, true, {});
  await fake.event("message_create", room, real.ALICE, false, live);
  await fake.click("message.actions", "mention", real.message_id(real.MESSAGE));
  assert.deepEqual(fake.last("composer.insert").text, `<@${real.ALICE}> `);
});

test("not_on_screen_it_asks_and_the_quote_format_ends_in_the_mention", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.BOB, "Bob", [real.Text("one\ntwo")]);
  const fake = await new Builder("quick-mention")
    .setting("format", "quote")
    .setting("space", false)
    .answer("messages.get", () => ok(structuredClone(shown)))
    .start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("mention", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get").message, real.message_id(real.MESSAGE));
  assert.deepEqual(fake.last("composer.insert").text, `> one\n> two\n<@${real.BOB}>`);
  for (const insert of fake.called_with("composer.insert")) {
    assert(!includes(must(asString(insert.text)), "discord:"), `${insert}`);
  }
});

test("a_reply_starts_with_the_item_id_and_own_messages_are_skipped", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const mine = real.timeline_message(room, real.message_id(real.MESSAGE), real.ME, "Me", [real.Text("x")]);
  const fake = await new Builder("quick-mention")
    .setting("reply", true)
    .answer("messages.get", () => ok(structuredClone(mine)))
    .start();
  await fake.event("room_selected", room, null, true, {});
  await fake.menu("mention", real.menu_message(real.MESSAGE));
  assert(isEmpty(fake.called_with("composer.insert")), `skip_self is on`);
  await fake.change({ skip_self: false });
  await fake.menu("mention", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("discord.start_reply"), { room: room, message: real.message_id(real.MESSAGE) });
  assert.deepEqual(fake.last("composer.insert").text, `<@${real.ME}> `);
});

test("a_quote_starts_its_own_line_when_the_draft_has_text", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.BOB, "Bob", [real.Text("one")]);
  for (const [draft, want] of [
    ["", "> one\n<@"],
    ["hello", "\n> one\n<@"],
    ["hello\n", "> one\n<@"],
  ] as const) {
    const fake = await new Builder("quick-mention")
      .setting("format", "quote")
      .answer("messages.get", () => ok(structuredClone(shown)))
      .answer("composer.get_draft", () => ok(structuredClone(draft)))
      .start();
    await fake.event("room_selected", room, null, true, {});
    await fake.menu("mention", real.menu_message(real.MESSAGE));
    const text = must(asString(fake.last("composer.insert").text));
    assert(text.startsWith(want), `${inspect(text)}`);
    assert.deepEqual(fake.last("composer.get_draft").room, room);
  }
});
