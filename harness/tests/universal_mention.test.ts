import { Builder, asString, includes, isEmpty, must, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Universal Mention in the helper: people are remembered, found and mentioned.
async function said(fake: Fake, id, name) {
  await fake.event("message_create", "discord:1:2", id, false, {
    id: "m1",
    room: "discord:1:2",
    body: "hi",
    at: 1,
    author: { id: id, name: name.toLowerCase(), display_name: name },
  });
}

test("a_seen_person_is_mentioned_by_name", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).start();
  await said(fake, "123456789012345678", "Ada");
  const outcome = await fake.command("mention", { who: "ada" });
  assert.deepEqual(outcome?.notice?.text, "Mentioning Ada", `${outcome}`);
  assert.deepEqual(fake.last("composer.insert").text, "<@123456789012345678> ");
  assert(includes(must(asString((await fake.command("mention", { who: "nobody" }))?.failed?.message)), "nobody"));
  fake.assert_clean();
});

test("a_typed_id_is_a_mention_when_sent", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).start();
  assert.deepEqual(
    (await fake.send("discord:1:2", "hey @223456789012345678"))?.changed?.draft?.body,
    "hey <@223456789012345678>",
  );
  const off = await new Builder("universal-mention").setting("remember", true).setting("raw_ids", false).start();
  assert.deepEqual(await off.send("discord:1:2", "hey @223456789012345678"), "unchanged");
});

test("many_matches_are_listed_not_guessed", async () => {
  const fake = await new Builder("universal-mention").setting("remember", true).start();
  await said(fake, "123456789012345671", "Sam");
  await said(fake, "123456789012345672", "Samantha");
  const outcome = await fake.command("mention", { who: "sam" });
  assert(includes(must(asString(outcome?.notice?.text)), "More than one"), `${outcome}`);
  assert(isEmpty(fake.called_with("composer.insert")));
});
