import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Client Side Block against the shapes the real host hands out: does a listed
// person's row get hidden, and do the id lists compare in one shape?
function plain(d) {
  return ["tree", "annotation", "marks", "hide", "hide_media"].every((k) => d?.[k] == null);
}

function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

// What the host SHOULD put in `author` (its doc says "by id"): the timeline's
// person id, `discord:<snowflake>`. The hide works for this and the bare id.
test("a_listed_person_is_hidden_by_either_id_shape", async () => {
  const fake = await new Builder("client-side-block").setting("users", real.ALICE).start();
  const prefixed = real.person_id(real.ALICE);
  assert.deepEqual((await fake.decorate(room(), real.message_id(real.MESSAGE), prefixed, "hi", false))?.hide, true);
  assert.deepEqual((await fake.decorate(room(), "d:2", real.ALICE, "hi", false))?.hide, true);
  assert(plain(await fake.decorate(room(), "d:3", real.person_id(real.BOB), "hi", false)));
  // Never your own.
  assert(plain(await fake.decorate(room(), "d:4", prefixed, "hi", true)));
});

// What the real host sends: `author` is the author's bare id and
// `author_name` the display name, so a person listed by id is hidden.
test("a_listed_person_is_hidden_when_the_host_sends_their_id", async () => {
  const fake = await new Builder("client-side-block").setting("users", real.ALICE).start();
  const request = real.decorate_request(room(), real.MESSAGE, real.ALICE, "Alice", [real.Text("hi")]);
  const hidden = await fake.decorate_request(request);
  assert.deepEqual(hidden.hide, true, `${hidden}`);
});

test("the_menu_target_is_bare_and_servers_compare_bare", async () => {
  // The user menu hands a BARE snowflake; room ids carry the BARE guild.
  const fake = await new Builder("client-side-block").setting("servers_off", real.server_id(real.GUILD)).start();
  await fake.menu("hide", real.menu_person(real.BOB));
  assert.deepEqual(fake.storage.blocked?.people?.[0]?.id, real.BOB, `stored bare, not discord:<id>`);
  // A server pasted the way `server_join` writes it still matches the room's bare guild.
  assert(plain(await fake.decorate(room(), "d:1", real.person_id(real.BOB), "x", false)), `server is switched off`);
  const other = real.room("1300000000000000099", real.CHANNEL);
  assert.deepEqual((await fake.decorate(other, "d:2", real.person_id(real.BOB), "x", false))?.hide, true);
  // A DM is `discord:@me:<channel>`; the DM switch decides.
  const dm = real.dm_room(real.DM_CHANNEL);
  assert.deepEqual((await fake.decorate(dm, "d:3", real.person_id(real.BOB), "x", false))?.hide, true);
  await fake.change({ dms: false });
  assert(plain(await fake.decorate(dm, "d:4", real.person_id(real.BOB), "x", false)));
  fake.assert_clean();
});
