import { Builder, asNumber, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// IRC Colors with real shapes: identity `person` is the bare snowflake, `server` bare or null.
// The colour must be the same whether or not the id carries `discord:` (Vencord hashes the snowflake).
test("the_colour_is_made_from_the_snowflake_in_either_shape", async () => {
  const fake = await new Builder("irc-colors").start();
  const bare = await fake.identity(real.ALICE, real.GUILD, "Alice");
  const prefixed = await fake.identity(real.person_id(real.ALICE), real.GUILD, "Alice");
  assert(must(asNumber(bare.name_colour)) > 0);
  assert.deepEqual(bare, prefixed);
  assert.notDeepEqual(bare, await fake.identity(real.BOB, real.GUILD, "Bob"));
});

test("only_dms_and_only_uncoloured_use_bare_server_ids", async () => {
  const fake = await new Builder("irc-colors")
    .answer("people.member", (p) => {
      assert.deepEqual(p.server, real.GUILD, `people.member takes the bare server`);
      return p.person === real.BOB
        ? ok({ id: real.BOB, name: "bob", roles: ["1"], colour: 0xff0000 })
        : ok({ id: real.ALICE, name: "a", roles: [] });
    })
    .start();
  await fake.change({ only_uncoloured: true });
  assert((await fake.identity(real.BOB, real.GUILD, "Bob")) == null, `role colour stays`);
  assert(!((await fake.identity(real.ALICE, real.GUILD, "Alice")) == null));
  await fake.change({ only_uncoloured: false, only_dms: true });
  assert((await fake.identity(real.ALICE, real.GUILD, "Alice")) == null);
  assert(!((await fake.identity(real.ALICE, null, "Alice")) == null));
});
