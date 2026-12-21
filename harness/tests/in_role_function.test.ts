import { Builder, asString, includes, must, ok, stringify, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// In Role with the real host's shapes: roles menu subject `<guild>:<role>`,
// server menu `discord:<guild>`, bare member ids; what it copies / inserts is
// Discord's own `<@snowflake>` text.
async function makeFake() {
  const room = real.room(real.GUILD, real.CHANNEL);
  const sent = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", [
    real.Text("ping "),
    { kind: "Role", id: real.ROLE, name: "Mods" },
  ]);
  const room_view = real.room_view(room, "general");
  return await new Builder("in-role")
    .answer("rooms.selected", () => ok(structuredClone(room_view)))
    .answer("servers.details", () =>
      ok({
        roles: [{ id: real.ROLE, name: "Mods", position: 5, permissions: "0", mentionable: true, managed: false }],
        emojis: [],
        stickers: [],
      }),
    )
    .answer("people.members", () =>
      ok([
        { id: real.ALICE, name: "Alice", roles: [real.ROLE], presence: "online" },
        { id: real.BOB, name: "Bob", roles: [real.ROLE], presence: "online" },
        { id: real.ME, name: "Me", roles: [], presence: "online" },
      ]),
    )
    .answer("messages.get", () => ok(sent))
    .start();
}

async function pressed(fake: Fake, button) {
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.click("dialog", button, room);
  return must(asString(fake.last(button === "insert" ? "composer.insert" : "clipboard.write").text));
}

test("the_role_menu_lists_and_copies_snowflakes", async () => {
  const fake = await makeFake();
  await fake.menu("members", real.menu_role(real.GUILD, real.ROLE));
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Alice") && includes(shown, "Bob") && !includes(shown, "Me "), `${shown}`);
  assert.deepEqual(await pressed(fake, "copy-mentions"), `<@${real.ALICE}> <@${real.BOB}>`);
  assert.deepEqual(await pressed(fake, "copy-ids"), `${real.ALICE}\n${real.BOB}`);
  const inserted = await pressed(fake, "insert");
  assert.deepEqual(inserted, `<@${real.ALICE}> <@${real.BOB}> `);
  assert.deepEqual(fake.last("composer.insert").room, real.room(real.GUILD, real.CHANNEL));
  // A name opens the person's profile with the bare ids.
  await fake.click("dialog", `open.${real.BOB}`, "");
  assert.deepEqual(fake.last("ui.open_profile"), { person: real.BOB, server: real.GUILD });
});

test("a_bare_role_target_uses_the_open_server", async () => {
  const fake = await makeFake();
  await fake.menu("members", real.ROLE);
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  assert(includes(words(fake.slots.dialog), "Alice"));
});

test("the_server_menu_target_is_prefixed", async () => {
  const fake = await makeFake();
  await fake.menu("server", real.menu_server(real.GUILD));
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  // @everyone is the server's own id: everyone in the list.
  await fake.set_widget("dialog", "pick", "@everyone", "");
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Alice") && includes(shown, "Bob") && includes(shown, "Me"), `${shown}`);
  assert.deepEqual((await pressed(fake, "copy-ids")).split(/\r?\n/).length, 3);
});

test("a_message_menu_finds_the_roles_it_mentions", async () => {
  const fake = await makeFake();
  await fake.menu("message", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("messages.get").message, real.message_id(real.MESSAGE));
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Members of role @Mods") && includes(shown, "Alice"), `${shown}`);
});

test("the_command_in_a_server_room_and_a_dm", async () => {
  const fake = await makeFake();
  await fake.command_in("inrole", { role: "<@&1300000000000000005>" }, real.room(real.GUILD, real.CHANNEL));
  assert(includes(words(fake.slots.dialog), "Members of role @Mods"));
  const out = await fake.command_in("inrole", { role: "mods" }, real.dm_room(real.DM_CHANNEL));
  assert(includes(stringify(out), "in a server"), `${out}`);
});
