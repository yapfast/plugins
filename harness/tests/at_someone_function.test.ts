import { Builder, asString, includes, must, ok, range, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// At Someone with the real host's shapes: the person it picks is Discord's
// `<@snowflake>` whether they were seen on the timeline (`discord:<id>`) or
// live (bare), and one person seen both ways is one person.
test("a_timeline_author_becomes_a_snowflake_mention", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const history = [
    real.timeline_message(room, real.message_id("1400000000000000010"), real.ALICE, "Alice", [real.Text("a")]),
    real.timeline_message(room, real.message_id("1400000000000000011"), real.ME, "Me", [real.Text("b")]),
  ];
  const fake = await new Builder("at-someone").answer("messages.history", () => ok(structuredClone(history))).start();
  await fake.event("room_selected", room, null, true, {});
  const out = await fake.send(room, "hello @someone");
  assert.deepEqual(out?.changed?.draft?.body, `hello <@${real.ALICE}>`, `${out}`);
});

test("a_live_author_is_the_same_person_as_the_timeline_one", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const history = [
    real.timeline_message(room, real.message_id("1400000000000000010"), real.ALICE, "Alice", [real.Text("a")]),
  ];
  const fake = await new Builder("at-someone").answer("messages.history", () => ok(structuredClone(history))).start();
  await fake.event("room_selected", room, null, true, {});
  await fake.event(
    "message_create",
    room,
    real.BOB,
    false,
    real.message(room, real.MESSAGE, real.BOB, "Bob", [real.Text("hi")]),
  );
  // Alice speaks live too: still two people, never `discord:` in a mention.
  await fake.event(
    "message_create",
    room,
    real.ALICE,
    false,
    real.message(room, "1400000000000000012", real.ALICE, "Alice", [real.Text("hi")]),
  );
  const seen = new Set<string>();
  for (const _ of range(0, 40)) {
    const body = must(asString((await fake.send(room, "@someone"))?.changed?.draft?.body));
    assert(!includes(body, "discord:"), `${body}`);
    seen.add(body);
  }
  assert.deepEqual([...seen].sort(), [`<@${real.ALICE}>`, `<@${real.BOB}>`]);
});

test("settings_and_nobody_to_pick", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const history = [
    real.timeline_message(room, real.message_id("1400000000000000010"), real.ME, "Me", [real.Text("a")]),
  ];
  const fake = await new Builder("at-someone").answer("messages.history", () => ok(structuredClone(history))).start();
  await fake.event("room_selected", room, null, true, {});
  assert.deepEqual(await fake.send(room, "@someone"), "unchanged", `only you spoke and yourself is off`);
  await fake.change({ yourself: true });
  assert.deepEqual((await fake.send(room, "@someone"))?.changed?.draft?.body, `<@${real.ME}>`);
});
