import { Builder, includes, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Universal Mention with the real host's shapes: /mention puts `<@snowflake>`
// in the composer, a typed `@<snowflake>` becomes one on its way out.
async function seen(fake: Fake) {
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.event(
    "message_create",
    room,
    real.ALICE,
    false,
    real.message(room, real.MESSAGE, real.ALICE, "Alice", [real.Text("hi")]),
  );
  const dm = real.dm_room(real.DM_CHANNEL);
  await fake.event(
    "message_create",
    dm,
    real.BOB,
    false,
    real.message(dm, "1400000000000000002", real.BOB, "Bob", [real.Text("yo")]),
  );
}

test("mention_command_inserts_the_snowflake_by_name", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).start();
  await seen(fake);
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.command_in("mention", { who: "ali" }, room);
  assert(includes(stringify(out), "Alice"), `${out}`);
  assert.deepEqual(fake.last("composer.insert"), { room: room, text: `<@${real.ALICE}> ` });
  // by id, and by a mention someone pasted
  await fake.command_in("mention", { who: real.BOB }, room);
  assert.deepEqual(fake.last("composer.insert").text, `<@${real.BOB}> `);
  await fake.command_in("mention", { who: `<@!${real.BOB}>` }, room);
  assert.deepEqual(fake.last("composer.insert").text, `<@${real.BOB}> `);
});

test("dm_only_remembers_only_dms", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).setting("dm_only", true).start();
  await seen(fake);
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.command_in("mention", { who: "alice" }, room);
  assert(includes(stringify(out), "Nobody"), `${out}`);
  await fake.command_in("mention", { who: "bob" }, room);
  assert.deepEqual(fake.last("composer.insert").text, `<@${real.BOB}> `);
});

test("a_typed_id_is_wired_when_sent", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.hook("message_pre_send", real.pre_send(room, `hey @${real.ALICE} and @Bob`, null));
  assert.deepEqual(out?.changed?.draft?.body, `hey <@${real.ALICE}> and @Bob`);
  // a raw mention already in it, and the setting off
  assert.deepEqual(await fake.hook("message_pre_send", real.pre_send(room, `<@${real.ALICE}>`, null)), "unchanged");
  await fake.change({ raw_ids: false });
  assert.deepEqual(await fake.hook("message_pre_send", real.pre_send(room, `@${real.ALICE}`, null)), "unchanged");
});
