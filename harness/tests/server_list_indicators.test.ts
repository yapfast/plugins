import { Builder, must, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// server-list-indicators in the helper: the rail buttons carry the online friend count and the server count in their
// pills and tooltips; the mode hides the other; idle and Do Not Disturb count by setting.
const A = "1400000000000000012";
const B = "1400000000000000013";
const C = "1400000000000000014";
async function makeFake(mode) {
  return await new Builder("server-list-indicators")
    .setting("mode", mode)
    .answer("servers.list", () =>
      ok([
        { id: "discord:1", name: "One" },
        { id: "discord:2", name: "Two" },
        { id: "discord:3", name: "Three" },
      ]),
    )
    .answer("people.friends", () =>
      ok([
        { id: A, name: "Ada" },
        { id: B, name: "Bo" },
        { id: C, name: "Cy" },
      ]),
    )
    .answer("people.platforms", () =>
      ok([
        { id: A, platforms: { desktop: "online" } },
        { id: B, platforms: { mobile: "idle" } },
        { id: C, platforms: {} },
      ]),
    )
    .start();
}

function mark(fake: Fake, which) {
  return fake.place("rail_item", which);
}

test("the_friends_button_counts_whoever_is_online", async () => {
  const fake = await makeFake("friend");
  const friends = must(mark(fake, "friends"), "marked");
  assert.deepEqual(friends.tooltip, "2 online");
  assert.deepEqual(friends.badges?.[0]?.text, "2");
  assert.deepEqual(must(mark(fake, "servers")).hidden, true);
  fake.assert_clean();
});

test("the_servers_button_counts_servers", async () => {
  const fake = await makeFake("server");
  assert.deepEqual(must(mark(fake, "servers")).tooltip, "3 servers");
  assert.deepEqual(must(mark(fake, "friends")).hidden, true);
  fake.assert_clean();
});

test("both_shows_both", async () => {
  const fake = await makeFake("both");
  assert.deepEqual(must(mark(fake, "friends")).badges?.[0]?.text, "2");
  assert.deepEqual(must(mark(fake, "servers")).badges?.[0]?.text, "3");
  fake.assert_clean();
});

test("idle_friends_count_only_when_asked", async () => {
  const fake = await new Builder("server-list-indicators")
    .setting("count_idle", false)
    .answer("people.friends", () =>
      ok([
        { id: A, name: "Ada" },
        { id: B, name: "Bo" },
      ]),
    )
    .answer("people.platforms", () =>
      ok([
        { id: A, platforms: { desktop: "online" } },
        { id: B, platforms: { mobile: "idle" } },
      ]),
    )
    .start();
  assert.deepEqual(must(mark(fake, "friends")).badges?.[0]?.text, "1");
  fake.assert_clean();
});

test("a_failed_read_is_quiet", async () => {
  const fake = await new Builder("server-list-indicators").start();
  const value = mark(fake, "friends");
  assert(value != null && value.badges == null);
  fake.assert_clean();
});
