import { Builder, includes, ok, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// I Remember You with real shapes: authors of live messages are bare, servers of rooms are bare
// and match `servers.list`; copied ids are snowflakes; nothing shows a prefixed id.
async function start() {
  return await new Builder("i-remember-you")
    .answer("servers.list", () => ok([{ id: real.GUILD, name: "The Hangout", muted_channels: [] }]))
    .start();
}

async function said(fake: Fake, room, author, name) {
  const view = real.message(room, real.MESSAGE, author, name, [
    real.Text("hi "),
    { kind: "User", id: real.BOB, name: "Bob" },
  ]);
  await fake.event("message_create", room, author, false, view);
}

test("people_are_grouped_under_their_server_and_ids_copy_as_snowflakes", async () => {
  const fake = await start();
  await said(fake, real.room(real.GUILD, real.CHANNEL), real.ALICE, "Alice");
  await said(fake, real.dm_room(real.DM_CHANNEL), real.BOB, "Bob");
  await fake.command("remember", {});
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "The Hangout") &&
      includes(shown, "Direct Messages") &&
      includes(shown, "Alice") &&
      includes(shown, "Bob"),
    `${shown}`,
  );
  assert(!includes(shown, "discord:") && !includes(shown, "<@"), `${shown}`);
  await fake.click("dialog", `copy-user.${real.ALICE}`, "");
  assert.deepEqual(fake.last("clipboard.write"), { text: real.ALICE });
  await fake.click("dialog", `copy-server.${real.GUILD}`, "");
  assert.deepEqual(fake.last("clipboard.write"), { text: real.GUILD });
  await fake.click("dialog", `profile.${real.ALICE}`, "");
  assert.deepEqual(fake.last("ui.open_profile").person, real.ALICE);
});

test("own_bots_and_the_dms_only_setting_change_who_is_kept", async () => {
  const fake = await start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const own = real.message(room, real.MESSAGE, real.ME, "Me", [real.Text("x")]);
  own.author.own = true;
  await fake.event("message_create", room, real.ME, true, own);
  await fake.change({ dms_only: true });
  await said(fake, room, real.ALICE, "Alice");
  await fake.command("remember", {});
  const shown = words(fake.slots.dialog);
  assert(!includes(shown, "Alice") && !includes(shown, "Me"), `${shown}`);
  await fake.change({ dms_only: false });
  await said(fake, room, real.ALICE, "Alice");
  await fake.command("remember", {});
  assert(includes(words(fake.slots.dialog), "Alice"));
});
