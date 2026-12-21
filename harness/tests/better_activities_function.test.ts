import { Builder, includes, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Better Activities, function test with real shapes: `people.members` rows
// carry BARE ids and the activity line the host builds (a custom status wins
// over a game); member decorate requests and the user menu carry bare ids;
// the ignore list must match whichever shape it was stored in.
async function start() {
  return await new Builder("better-activities")
    .answer("people.members", () => {
      return ok([
        { id: real.ALICE, name: "alice", display_name: "Alice", roles: [], activity: "Playing Factorio" },
        {
          id: real.BOB,
          name: "bob",
          display_name: "Bob",
          roles: [],
          activity: "<:pog:1500000000000000001> Playing hard to get",
        },
        { id: real.ME, name: "me", roles: [], activity: "Listening to Spotify" },
      ]);
    })
    .answer("people.friends", () => ok([{ id: real.BOB, name: "Bob", avatar: "" }]))
    .start();
}

test("marks_follow_the_bare_member_ids_and_a_status_with_an_emoji_is_no_game", async () => {
  const fake = await start();
  assert.deepEqual((await fake.member(real.ALICE, "Alice", false, []))?.icon, "gamepad");
  assert(
    (await fake.member(real.BOB, "Bob", false, [])) == null,
    `a custom status that starts with an emoji is not a game`,
  );
  assert.deepEqual((await fake.member(real.ME, "Me", false, []))?.icon, "music");
  // The prefixed form (a timeline id) of the same person finds the same row.
  assert.deepEqual((await fake.member(real.person_id(real.ALICE), "Alice", false, []))?.icon, "gamepad");
  fake.assert_clean();
});

test("hiding_someone_works_from_either_id_shape_and_toggles", async () => {
  for (const target of [real.ALICE, real.person_id(real.ALICE)]) {
    const fake = await start();
    assert.deepEqual((await fake.member(real.ALICE, "Alice", false, []))?.icon, "gamepad");
    await fake.menu("hide", target);
    assert((await fake.member(real.ALICE, "Alice", false, [])) == null, `hidden from ${target}`);
    assert(
      fake.toasts.some((toast) => includes(toast, "Alice")),
      `${inspect(fake.toasts)}`,
    );
    assert(
      !fake.toasts.some((toast) => includes(toast, "discord:") || includes(toast, real.ALICE)),
      `${inspect(fake.toasts)}`,
    );
    await fake.menu("hide", real.ALICE);
    assert.deepEqual(
      (await fake.member(real.ALICE, "Alice", false, []))?.icon,
      "gamepad",
      `the same menu again shows them once more`,
    );
    fake.assert_clean();
  }
});

test("the_kind_switches_and_bots_apply", async () => {
  const fake = await start();
  await fake.change({ playing: false });
  assert((await fake.member(real.ALICE, "Alice", false, [])) == null);
  await fake.change({ member_list: false, playing: true });
  assert((await fake.member(real.ALICE, "Alice", false, [])) == null);
  await fake.change({ member_list: true, names: true });
  assert.deepEqual((await fake.member(real.ALICE, "Alice", false, []))?.text, "Factorio");
  fake.assert_clean();
});
