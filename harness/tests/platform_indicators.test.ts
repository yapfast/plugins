import { Builder, asArray, asString, includes, isEmpty, must, ok, pending, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { ALICE, BOB } from "../src/real";
// Platform Indicators in the helper: where someone is signed in (people.platforms, answered later) becomes a badge
// on the author line, one badge in the member list and a mark on the friends page, as the switches say.
const ROOM = "discord:1:2";
function answer(payload) {
  const people = asArray(payload?.people) ?? [];
  return ok(
    people.map((id) => {
      const platforms = id === ALICE ? { desktop: "online", mobile: "idle" } : id === BOB ? { web: "dnd" } : {};
      return { id, platforms };
    }),
  );
}

function builder() {
  return new Builder("platform-indicators").answer("people.platforms", answer).answer("people.friends", () =>
    ok([
      { id: ALICE, name: "Alice" },
      { id: BOB, name: "Bob" },
    ]),
  );
}

function texts(decoration) {
  return asArray(decoration?.author)?.map((badge) => asString(badge?.text) ?? "") ?? [];
}

test("an_author_gets_one_badge_per_platform_in_the_status_tone", async () => {
  const fake = await builder().start();
  const decoration = await fake.decorate(ROOM, "d:1", ALICE, "hi", false);
  assert.deepEqual(texts(decoration), ["Desktop", "Mobile"], `${decoration}`);
  assert.deepEqual(decoration?.author?.[0]?.tone, "success");
  assert.deepEqual(decoration?.author?.[1]?.tone, "warning");
  assert(includes(must(asString(decoration?.author?.[1]?.tooltip)), "Mobile (idle)"));
  assert(
    fake
      .called_with("people.platforms")
      .some((call) => {
      const matchedPeople = asArray(call.people);
      return matchedPeople != null && includes(matchedPeople, ALICE);
    }),
  );
  fake.keep_drawings("platform-indicators");
  fake.assert_clean();
});

test("the_member_list_gets_one_joined_badge", async () => {
  const fake = await builder().start();
  const badge = await fake.member(ALICE, "Alice", false, []);
  assert.deepEqual(badge?.text, "PC Mob", `${badge}`);
  assert.deepEqual(badge?.tone, "success");
  const web = await fake.member(BOB, "Bob", false, []);
  assert.deepEqual(web.icon, "globe");
  fake.keep_drawings("platform-indicators");
  fake.assert_clean();
});

test("a_late_answer_draws_the_row_again", async () => {
  const fake = await new Builder("platform-indicators").answer("people.platforms", () => pending("p")).start();
  assert(isEmpty(texts(await fake.decorate(ROOM, "d:1", ALICE, "hi", false))), `nothing yet`);
  fake.clear();
  await fake.finish("people.platforms", answer({ people: [ALICE] }));
  assert(includes(fake.methods(), "ui.redecorate"), `${inspect(fake.methods())}`);
  assert(includes(fake.methods(), "ui.redecorate_members"));
  fake.keep_drawings("platform-indicators");
  fake.assert_clean();
});

test("switches_hide_platforms_surfaces_and_bots", async () => {
  let fake = await builder().setting("show_mobile", false).start();
  assert.deepEqual(texts(await fake.decorate(ROOM, "d:1", ALICE, "hi", false)), ["Desktop"]);
  fake = await builder().setting("messages", false).setting("list", false).start();
  assert((await fake.decorate(ROOM, "d:1", ALICE, "hi", false))?.author == null);
  assert((await fake.member(ALICE, "Alice", false, [])) == null);
  fake = await builder().start();
  assert((await fake.member(ALICE, "Alice", true, [])) == null, `bots are left out by default`);
  fake = await builder().setting("show_bots", true).start();
  assert(!((await fake.member(ALICE, "Alice", true, [])) == null));
});

test("the_icon_style_is_an_icon_alone_for_web", async () => {
  const fake = await builder().setting("style", "icons").start();
  const decoration = await fake.decorate(ROOM, "d:1", BOB, "hi", false);
  assert.deepEqual(decoration?.author?.[0]?.icon, "globe", `${decoration}`);
  const value = asString(decoration?.author?.[0]?.text);
  assert(value == null || isEmpty(value));
});

test("friends_are_marked_on_the_friends_page", async () => {
  const fake = await builder().start();
  const mark = must(fake.place("friend", ALICE), "alice is marked");
  assert.deepEqual(mark?.badges?.[0]?.text, "PC Mob", `${mark}`);
  assert(includes(must(asString(mark?.tooltip)), "Desktop (online)"));
  assert(fake.place("friend", BOB) != null);
  fake.assert_clean();
});

test("the_friends_switch_takes_the_marks_back", async () => {
  const fake = await builder().start();
  assert(fake.place("friend", ALICE) != null);
  await fake.change({ friends: false });
  assert(fake.place("friend", ALICE) == null);
  fake.assert_clean();
});

test("a_presence_change_asks_again", async () => {
  const fake = await builder().start();
  await fake.decorate(ROOM, "d:1", ALICE, "hi", false);
  fake.clear();
  await fake.event("presence", null, ALICE, false, { person: ALICE, name: "Alice", presence: "idle", friend: true });
  assert.deepEqual(size(fake.called_with("people.platforms")), 1);
  fake.keep_drawings("platform-indicators");
  fake.assert_clean();
});
