import { Builder, asString, includes, isEmpty, must, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Friendship Ranks, function pass. The real host asks `decorate` with the author's bare id
// (and the display name beside it), the friends list and members hold BARE snowflakes, and
// `profile_open` is bare.
const BOB_SINCE = 1_704_067_200_000;
// two years before the harness clock
async function makeFake(extra) {
  let builder = new Builder("friendship-ranks")
    .answer("people.friends", () =>
      ok([
        { id: real.ALICE, name: "Alice", avatar: "", since: BOB_SINCE },
        { id: real.BOB, name: "Twin", avatar: "" },
        { id: "1206166457415639099", name: "Twin", avatar: "" },
      ]),
    )
    .answer("people.profile", () =>
      ok({ id: "1", name: "x", username: "x", created_ms: 0, friend_since_ms: BOB_SINCE }),
    )
    .setting("chat", "rank");
  for (const [key, value] of extra) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

test("a_friends_messages_get_their_badge_by_the_authors_id", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake([]);
  const row = async (fake, n, author, name, own) => {
    const request = real.decorate_request(room, n, author, name, [real.Text("hi")]);
    request.own = own;
    return await fake.decorate_request(request);
  };
  const d = await row(fake, real.MESSAGE, real.ALICE, "Alice", false);
  assert.deepEqual(d?.author?.[0]?.text, "👑 Royal", `the badge comes from the id the host sends: ${d}`);
  // A stranger gets nothing and costs no lookup.
  fake.clear();
  assert((await row(fake, "1400000000000000002", real.CHANNEL, "Stranger", false))?.author == null);
  assert(isEmpty(fake.called_with("people.profile")));
  // Two friends sharing a name are told apart by their ids: this one is looked up.
  await row(fake, "1400000000000000003", "1206166457415639099", "Twin", false);
  assert.deepEqual(fake.last("people.profile").person, "1206166457415639099");
  // Own messages never wear one.
  assert((await row(fake, "1400000000000000004", real.ALICE, "Alice", true))?.author == null);
});

test("the_chat_setting_switches_badge_style_and_off", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await makeFake([["chat", "friend"]]);
  const row = async (fake) =>
    await fake.decorate_request(real.decorate_request(room, real.MESSAGE, real.ALICE, "Alice", [real.Text("hi")]));
  assert.deepEqual((await row(fake))?.author?.[0]?.text, "Friend");
  await fake.change({ chat: "off" });
  assert((await row(fake))?.author == null);
  await fake.change({ chat: "rank", style: "name" });
  assert.deepEqual((await row(fake))?.author?.[0]?.text, "Royal");
});

test("members_and_profiles_use_bare_ids", async () => {
  const fake = await makeFake([["members", true]]);
  const bare = await fake.member(real.ALICE, "Alice", false, []);
  assert.deepEqual(bare.text, "Royal", `${bare}`);
  assert((await fake.member(real.CHANNEL, "Nobody", false, [])) == null);
  await fake.profile_open(real.ALICE, real.GUILD);
  const badge = structuredClone(must(fake.person_slot("profile.badges", real.ALICE), "Alice's badge"));
  assert(includes(stringify(badge), "royal.png"), `${badge}`);
  // Ask for a friend with no date from the friends list: the profile call names them in a shape the host strips.
  await fake.profile_open(real.BOB, real.GUILD);
  const asked = must(asString(fake.last("people.profile").person));
  assert(asked === real.BOB || asked === `discord:${real.BOB}`, `${asked}`);
  const text = words(fake.slots["settings.page"]);
  assert(!includes(text, "discord:"), `${text}`);
});
