import { Builder, asObject, asString, isEmpty, must, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Auto DND While Playing, function test: `game_start`/`game_stop` as the host
// sends them, `account.me` as the real host answers it (id is the literal
// "Discord"), and what reaches `discord.set_status`.
async function boot(status) {
  const now = { value: status };
  const seen = now;
  const fake = await new Builder("auto-dnd-while-playing")
    .setting("startup_online", false)
    .answer("account.me", () =>
      ok({ id: real.ACCOUNT_ID, name: "Me", username: "me", status: structuredClone(seen.value), trusted: true }),
    )
    .start();
  return [fake, now] as const;
}

function set_to(fake: Fake) {
  return fake.called_with("discord.set_status").map((call) => must(asString(call.status)));
}

test("a_game_sets_the_status_the_setting_names_and_never_an_id", async () => {
  let [fake, now] = await boot("online");
  await fake.event("game_start", null, null, true, { name: "Valorant", started_ms: 1_767_225_600_000 });
  assert.deepEqual(set_to(fake), ["dnd"]);
  for (const call of fake.called_with("discord.set_status")) {
    assert.deepEqual(size(must(asObject(call))), 1, `only the status: ${call}`);
  }
  fake.clear();
  now.value = "dnd";
  await fake.event("game_stop", null, null, true, { name: "Valorant" });
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["online"], `back to the one it replaced`);
  fake.assert_clean();
});

test("invisible_is_left_alone_unless_asked", async () => {
  let [fake, _now] = await boot("invisible");
  await fake.event("game_start", null, null, true, { name: "Doom", started_ms: 1 });
  assert(isEmpty(set_to(fake)), `Leave Invisible alone is on by default`);
  await fake.change({ skip_invisible: false });
  await fake.event("game_stop", null, null, true, { name: "Doom" });
  await fake.event("game_start", null, null, true, { name: "Doom", started_ms: 2 });
  assert.deepEqual(set_to(fake), ["dnd"]);
  fake.assert_clean();
});
