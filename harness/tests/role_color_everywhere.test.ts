import { Builder, asString, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// Role Color Everywhere in the helper: a member's colour is how their name
// is coloured, in the places Yapfast doesn't colour itself.
async function makeFake() {
  return await new Builder("role-color-everywhere")
    .answer("people.member", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "1") {
          return ok({ person: { id: "1", name: "a" }, roles: [], colour: 0x3498db });
        } else {
          return ok({ person: { id: "2", name: "b" }, roles: [], colour: null });
        }
      })(),
    )
    .start();
}

test("names_take_their_role_colour_where_yapfast_has_none", async () => {
  const fake = await makeFake();
  // Yapfast colours the author line and the member list itself: not here.
  assert.deepEqual(await fake.identity("1", "9", "a"), {
    name_colour: 0x3498db,
    places: ["mention", "voice", "typing", "profile"],
  });
  assert.deepEqual(await fake.identity("2", "9", "b"), null);
  assert.deepEqual(await fake.identity("1", null, "a"), null, `no server, no role colour`);
  fake.assert_clean();
});

test("lightening_changes_yapfasts_own_colour_too", async () => {
  const fake = await makeFake();
  await fake.change({ lighten: 50 });
  // 0x3498db mixed half toward white, on every place including the two Yapfast colours.
  assert.deepEqual(await fake.identity("1", "9", "a"), {
    name_colour: 0x99cbed,
    places: ["message", "mention", "member_list", "voice", "typing", "profile"],
  });
  fake.assert_clean();
});

test("each_place_has_its_own_switch", async () => {
  for (const [key, left] of [
    ["mentions", ["voice", "typing", "profile"]],
    ["voice", ["mention", "typing", "profile"]],
    ["typing", ["mention", "voice", "profile"]],
    ["profile", ["mention", "voice", "typing"]],
  ] as const) {
    const fake = await makeFake();
    await fake.change({ [key]: false });
    assert.deepEqual((await fake.identity("1", "9", "a"))?.places, left, `${key} off`);
    fake.assert_clean();
  }
});

test("every_switch_off_answers_nothing_even_when_lightening", async () => {
  const fake = await makeFake();
  await fake.change({ mentions: false, voice: false, typing: false, profile: false, lighten: 50 });
  assert.deepEqual(await fake.identity("1", "9", "a"), null);
  await fake.change({ voice: true });
  assert.deepEqual(
    (await fake.identity("1", "9", "a"))?.places,
    ["message", "member_list", "voice"],
    `lightening still takes the author line`,
  );
  fake.assert_clean();
});
