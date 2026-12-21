import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Edit Users with the real identity request and menu: person ids are BARE everywhere here
// (identity `person`, `user` menu target); the answer carries only what was set.
test("a_menu_edit_answers_for_the_bare_id_in_every_server_and_the_servers_setting_gates_it", async () => {
  const fake = await new Builder("edit-users")
    .answer("people.get", () =>
      ok({ id: real.BOB, name: "bob", display_name: "Bob", avatar: "https://cdn.discordapp.com/avatars/b.png" }),
    )
    .start();
  await fake.menu("edit", real.menu_person(real.BOB));
  await fake.set_widget("dialog", "name", "Bobby", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  await fake.set_widget("dialog", "pronouns", "he/him", "");
  await fake.set_widget("dialog", "avatar", "https://example.com/a.png", "");
  await fake.set_widget("dialog", "banner", "http://example.com/insecure.png", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.edits?.[real.BOB]?.name, "Bobby", `keyed by the bare snowflake`);
  const want = {
    display_name: "Bobby",
    name_colour: 0x00ff00,
    avatar: "https://example.com/a.png",
    pronouns: "he/him",
  };
  assert.deepEqual(await fake.identity(real.BOB, null, "bob"), want, `an insecure banner is dropped`);
  assert.deepEqual(await fake.identity(real.BOB, real.GUILD, "bob"), want, `in a server (bare guild)`);
  // Other people are untouched; Alice's timeline-prefixed id is never what identity gets.
  assert((await fake.identity(real.ALICE, null, "alice")) == null);
  await fake.change({ servers: false });
  assert((await fake.identity(real.BOB, real.GUILD, "bob")) == null, `off in servers`);
  assert.deepEqual(await fake.identity(real.BOB, null, "bob"), want, `still on in DMs`);
  await fake.change({ servers: true, dms: false });
  assert((await fake.identity(real.BOB, null, "bob")) == null, `off in DMs`);
  assert.deepEqual(await fake.identity(real.BOB, real.GUILD, "bob"), want, `still on in servers`);
});

test("people_typed_with_their_id_in_the_old_list_still_match_the_bare_identity", async () => {
  const fake = await new Builder("edit-users")
    .setting("people", [{ id: real.ALICE, name: "Countess", colour: "", avatar: "", banner: "", pronouns: "" }])
    .start();
  assert.deepEqual(await fake.identity(real.ALICE, null, "alice"), { display_name: "Countess" });
});

test("reset_removes_the_edit", async () => {
  const fake = await new Builder("edit-users")
    .setting("people", [{ id: real.ALICE, name: "Countess", colour: "", avatar: "", banner: "", pronouns: "" }])
    .start();
  await fake.menu("edit", real.ALICE);
  await fake.click("dialog", "reset", "");
  assert((await fake.identity(real.ALICE, null, "alice")) == null);
});
