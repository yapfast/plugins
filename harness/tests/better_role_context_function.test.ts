import { Builder, includes, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Better Role Context with the real host's shapes: role menu `<guild>:<role>`
// (or a bare role), what is copied is Discord's own `<@&id>` / id / colour.
async function makeFake() {
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.room_view(room, "general");
  return await new Builder("better-role-context")
    .answer("rooms.selected", () => ok(structuredClone(view)))
    .answer("servers.details", () =>
      ok({
        permissions: "268435456",
        roles: [
          {
            id: real.ROLE,
            name: "Mods",
            colour: 0x3498db,
            position: 5,
            permissions: "0",
            mentionable: true,
            managed: false,
          },
        ],
        emojis: [],
        stickers: [],
      }),
    )
    .answer("servers.list", () => ok([{ id: real.GUILD, name: "Den" }]))
    .answer("people.members", () =>
      ok([
        { id: real.ALICE, name: "Alice", roles: [real.ROLE] },
        { id: real.BOB, name: "Bob", roles: [] },
      ]),
    )
    .start();
}

test("copies_and_edit_use_snowflakes", async () => {
  const fake = await makeFake();
  const target = real.menu_role(real.GUILD, real.ROLE);
  await fake.menu("copy-id", target);
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  assert.deepEqual(fake.last("clipboard.write").text, real.ROLE);
  await fake.menu("copy-mention", target);
  assert.deepEqual(fake.last("clipboard.write").text, `<@&${real.ROLE}>`);
  await fake.menu("copy-colour", target);
  assert.deepEqual(fake.last("clipboard.write").text, "#3498db");
  await fake.menu("edit", target);
  assert.deepEqual(fake.last("ui.open_role_settings"), { server: real.GUILD, role: real.ROLE });
  // @everyone's mention is the word, not the server id.
  await fake.menu("copy-mention", `${real.GUILD}:${real.GUILD}`);
  assert.deepEqual(fake.last("clipboard.write").text, "@everyone");
});

test("a_bare_role_is_looked_for_in_the_open_server", async () => {
  const fake = await makeFake();
  await fake.menu("copy-mention", real.menu_role(null, real.ROLE));
  assert.deepEqual(fake.last("servers.details").server, real.GUILD);
  assert.deepEqual(fake.last("clipboard.write").text, `<@&${real.ROLE}>`);
});

test("members_open_profiles_by_snowflake", async () => {
  const fake = await makeFake();
  await fake.menu("members", real.menu_role(real.GUILD, real.ROLE));
  const shown = stringify(fake.slots.dialog);
  assert(includes(shown, "Alice") && !includes(shown, "Bob"), `${shown}`);
  await fake.click("dialog", `open.${real.ALICE}`, "");
  assert.deepEqual(fake.last("ui.open_profile"), { person: real.ALICE, server: real.GUILD });
});
