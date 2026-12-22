import {
  Builder,
  asString,
  http_text,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// User Messages Pronouns in the helper: Discord's pronouns from profiles,
// PronounDB's in batches, beside names and on profile cards.
const ADA = "111111111111111111";
const BOB = "222222222222222222";
async function makeFake() {
  return await new Builder("user-messages-pronouns")
    .answer("people.profile", (payload) => {
      const pronouns = payload?.person === ADA ? "She/Her" : null;
      return ok({
        id: payload?.person,
        name: "x",
        username: "x",
        created_ms: 1,
        pronouns: pronouns,
        role_names: [],
        mutual_servers: [],
        mutual_friends: [],
        connections: [],
        activities: [],
      });
    })
    .answer("messages.get", (payload) => {
      const author = (asString(payload?.message) ?? "").split(".")[0] ?? "";
      return ok({ id: payload?.message, author: { id: author } });
    })
    .answer("people.get", (payload) => ok({ id: payload?.person, name: "x", bot: false }))
    .start();
}

// One row of `author`'s (the message id is `<author>.<n>`): the first draw asks for
// the profile, the next ones show it.
async function row(fake: Fake, room, n, author, own) {
  const id = `${author}.${n}`;
  await fake.decorate(room, id, author, "hi", own);
  await fake.decorate(room, id, author, "hi", own);
  return await fake.decorate(room, id, author, "hi", own);
}

test("discord_pronouns_beside_names", async () => {
  const fake = await makeFake();
  // The page: the manifest's form in two groups, the format first.
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"Pronouns"') &&
      includes(page, '"Where they show"') &&
      must(indexOf(page, '"format"')) < must(indexOf(page, '"self"')),
    `${page}`,
  );
  const first = `${ADA}.1`;
  assert((await fake.decorate("discord:1001:2001", first, ADA, "hi", false))?.author == null, `not known yet`);
  assert.deepEqual(fake.last("people.profile"), { person: ADA, server: "1001" });
  const ada = await row(fake, "discord:1001:2001", 2, ADA, false);
  assert.deepEqual(ada.author, [{ text: "she/her", tone: "muted", tooltip: "Pronouns" }]);
  // Paced: Bob's read waits for the pump timer, one profile at a time.
  await row(fake, "discord:1001:2001", 3, BOB, false);
  assert.deepEqual(size(fake.called_with("people.profile")), 1, `one read until the timer`);
  await fake.tick("pump");
  assert.deepEqual(fake.last("people.profile"), { person: BOB, server: "1001" });
  assert.deepEqual(size(fake.called_with("people.profile")), 2, `two authors, two reads spaced by the timer`);
  assert((await row(fake, "discord:1001:2001", 4, BOB, false))?.author == null, `Bob set none`);
  await fake.tick("pump");
  const dm = `${ADA}.5`;
  await fake.decorate("discord:@me:5", dm, ADA, "hi", false);
  assert.deepEqual(
    (await fake.decorate("discord:@me:5", dm, ADA, "hi", false))?.author?.[0]?.text,
    "she/her",
    `a DM asks without a server`,
  );
  assert.deepEqual(fake.last("people.profile"), { person: ADA });
  fake.keep_drawings("user-messages-pronouns");
  await fake.change({ format: "capitalized", self: false });
  assert.deepEqual((await row(fake, "discord:1001:2001", 6, ADA, false))?.author?.[0]?.text, "She/Her");
  assert((await row(fake, "discord:1001:2001", 7, ADA, true))?.author == null, `not your own`);
  // Discord's own pronouns are already on the card.
  assert((await fake.identity(ADA, "1001", "Ada")) == null);
  assert(isEmpty(fake.called_with("http.fetch")), `nothing goes to PronounDB unless it is chosen`);
  // A decoration of someone known asks Yapfast nothing, not even the time.
  fake.clear();
  await fake.decorate("discord:1001:2001", `${ADA}.6`, ADA, "hi", false);
  assert(isEmpty(fake.methods()), `${inspect(fake.methods())}`);
  fake.assert_clean();
});

test("pronoundb_when_chosen", async () => {
  const fake = await makeFake();
  await fake.change({ source: "prefer_pdb" });
  await row(fake, "discord:1001:2001", 1, ADA, false);
  await row(fake, "discord:1001:2001", 2, BOB, false);
  assert.deepEqual(
    (await row(fake, "discord:1001:2001", 3, ADA, false))?.author?.[0]?.text,
    "she/her",
    `Discord's until PronounDB answers`,
  );
  await fake.tick("pronoundb");
  const asked = fake.waiting("http.fetch");
  assert.deepEqual(size(asked), 1, `one request for everyone on screen`);
  const url = must(asString(asked[0]?.url));
  assert.deepEqual(url, `https://pronoundb.org/api/v2/lookup?platform=discord&ids=${ADA},${BOB}`);
  await fake.finish(
    "http.fetch",
    http_text(200, `{\"${ADA}\":{\"sets\":{\"en\":[\"they\"]}},\"${BOB}\":{\"sets\":{\"en\":[\"he\",\"they\"]}}}`),
  );
  const ada = await row(fake, "discord:1001:2001", 4, ADA, false);
  assert.deepEqual(ada.author?.[0]?.text, "they/them");
  assert(includes(must(asString(ada.author?.[0]?.tooltip)), "PronounDB"));
  assert.deepEqual((await row(fake, "discord:1001:2001", 5, BOB, false))?.author?.[0]?.text, "he/they");
  assert.deepEqual(await fake.identity(BOB, "1001", "Bob"), { pronouns: "he/they" });
  // Yapfast's card already has Discord's; this switch is only for PronounDB's.
  await fake.change({ profile: false });
  assert((await fake.identity(BOB, "1001", "Bob")) == null);
  assert.deepEqual(
    (await row(fake, "discord:1001:2001", 6, BOB, false))?.author?.[0]?.text,
    "he/they",
    `chat unchanged`,
  );
  fake.assert_clean();
});

test("a null PronounDB response keeps the Discord pronouns", async () => {
  const fake = await makeFake();
  await fake.change({ source: "prefer_pdb" });
  await row(fake, "discord:1001:2001", 1, ADA, false);
  await fake.tick("pronoundb");
  await fake.finish("http.fetch", http_text(200, "null"));
  assert.equal((await row(fake, "discord:1001:2001", 2, ADA, false))?.author?.[0]?.text, "she/her");
});
