import { Builder, asString, denied, includes, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Badges (lite), function test: the user menu target is a BARE snowflake (or
// `discord:<snowflake>` from a timeline row); `people.get`/`people.badges`
// must get the bare one.
async function makeFake() {
  return await new Builder("badges-lite")
    .answer("people.get", (payload) => {
      const id = asString(payload?.person) ?? "";
      return id === real.ALICE ? ok({ id: id, name: "alice", display_name: "Alice", own: false }) : denied("nobody");
    })
    .answer("people.badges", () =>
      ok([{ id: "x", description: "Active Developer", icon: "https://cdn.discordapp.com/b.png" }]),
    )
    .start();
}

test("both_id_shapes_reach_the_host_bare", async () => {
  for (const target of [real.ALICE, real.person_id(real.ALICE)]) {
    const fake = await makeFake();
    await fake.menu("badges", target);
    for (const method of ["people.get", "people.badges"]) {
      assert.deepEqual(fake.last(method), { person: real.ALICE }, `${method} for ${target}`);
    }
    const shown = words(fake.slots.dialog);
    assert(shown.startsWith("Alice's Badges") && includes(shown, "Active Developer"), `${shown}`);
    assert(!includes(shown, "discord:") && !includes(shown, real.ALICE), `${shown}`);
    fake.assert_clean();
  }
});
