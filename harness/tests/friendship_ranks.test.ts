import { Builder, asString, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Friendship Ranks in the helper: a friend's rank after their name, in the
// member list and on their profile, from when the friendship began, asked
// once per friend and kept.
const ADA = "175928847299117063";
const BOB = "275928847299117063";
const EVE = "375928847299117063";
// The harness's clock is 2026-01-01; Ada has been a friend 12 days, Bob two
// years and a day.
const ADA_SINCE = 1_766_188_800_000;
const BOB_SINCE = 1_704_067_200_000;
test("friends_wear_their_rank", async () => {
  const fake = await new Builder("friendship-ranks")
    .answer("people.friends", () =>
      ok([
        { id: ADA, name: "Ada", avatar: "" },
        { id: BOB, name: "Bob", avatar: "", since: BOB_SINCE },
      ]),
    )
    .answer("people.profile", (payload) => {
      const since = payload?.person === ADA ? ADA_SINCE : BOB_SINCE;
      return ok({ id: "1", name: "x", username: "x", created_ms: 0, friend_since_ms: since });
    })
    .setting("chat", "rank")
    .setting("members", true)
    .start();
  let page = words(fake.slots["settings.page"]);
  assert(includes(page, "🌱 Sprout") && includes(page, "💞 Besties"), `${page}`);
  assert(fake.slots["profile.badges"] == null, `nothing for everyone`);
  assert.deepEqual(size(fake.called_with("people.friends")), 1);
  // The friends list dated Bob's friendship: no profile is read for him.
  assert.deepEqual(fake.storage.since?.["275928847299117063"], BOB_SINCE);
  // The first message asks when the friendship began; the answer redraws.
  assert((await fake.decorate("discord:1:2", "d:1", ADA, "hi", false))?.author == null);
  // The lookup leaves after the decoration's answer.
  await fake.settle();
  assert.deepEqual(fake.last("people.profile").person, ADA);
  assert(size(fake.called_with("ui.redecorate")) >= 1);
  const ada = await fake.decorate("discord:1:2", "d:1", ADA, "hi", false);
  assert.deepEqual(ada.author?.[0]?.text, "🌱 Sprout", `${ada}`);
  assert(includes(must(asString(ada.author?.[0]?.tooltip)), "friends for 12 days (since 20 Dec 2025)"), `${ada}`);
  // Kept, so it's asked for once.
  assert.deepEqual(fake.storage.since?.["175928847299117063"], ADA_SINCE);
  fake.clear();
  await fake.decorate("discord:1:2", "d:2", ADA, "again", false);
  assert.deepEqual(size(fake.called_with("people.profile")), 0, `kept, so asked for once`);
  assert(isEmpty(fake.called_with("app.now")), `a decoration takes the clock as last read`);
  // Someone who isn't a friend gets nothing, and isn't looked up.
  assert((await fake.decorate("discord:1:2", "d:3", EVE, "hey", false))?.author == null);
  assert(isEmpty(fake.called_with("people.profile")));
  // The member list: Bob's date came with the friends list.
  const bob = await fake.member(BOB, "Bob", false, []);
  assert.deepEqual(size(fake.called_with("people.profile")), 0, `Bob was never asked for`);
  assert.deepEqual(bob.text, "Royal", `the member list shows the name alone by default: ${bob}`);
  // A profile that opens gets its person's rank as a badge, the original's
  // picture, for them alone; a click opens the rank's dialog.
  await fake.profile_open(BOB, "1");
  const badge = structuredClone(must(fake.person_slot("profile.badges", BOB), "Bob's badge"));
  assert(includes(words(badge), "Royal") && includes(stringify(badge), "asset:assets/ranks/royal.png"), `${badge}`);
  await fake.click("profile.badges", "rank", BOB);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Royal") && includes(dialog, "thick and thin"), `${dialog}`);
  await fake.profile_open(EVE, "1");
  assert(fake.person_slot("profile.badges", EVE) == null, `not a friend: nothing`);
  assert(fake.slots["profile.badges"] == null);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  page = words(fake.slots["settings.page"]);
  assert(includes(page, "2 friends, 2 of them with a date"), `${page}`);
  fake.keep_drawings("friendship-ranks");
  // Ranks are the person's: renamed, and only the mark shown.
  await fake.change({
    style: "mark",
    ranks: [
      { mark: "🐣", name: "New", days: 0, description: "" },
      { mark: "🦉", name: "Old", days: 700, description: "" },
    ],
  });
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", BOB, "hi", false))?.author?.[0]?.text, "🦉");
  await fake.change({ chat: "friend" });
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", ADA, "hi", false))?.author?.[0]?.text, "Friend");
  await fake.menu("rank", BOB);
  assert(includes(words(fake.slots.dialog), "Old"));
  fake.assert_clean();
});
