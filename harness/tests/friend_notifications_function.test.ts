import { Builder, asArray, asString, includes, isEmpty, must, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Friend Notifications, function pass: real presence payloads (bare ids, friend flag, member-list
// room) and the text of the notification that reaches `notify.send`.
function friend(person, presence, name) {
  return { person: person, presence: presence, name: name, friend: true };
}

function member(person, presence, name) {
  return { person: person, presence: presence, name: name };
}

async function makeFake(settings) {
  let builder = new Builder("friend-notifications")
    .stored("observed", { allow: true, people: [{ id: real.ALICE, name: "Alice" }] })
    .setting("quiet", 0)
    .answer("people.get", (payload) => {
      assert(!includes(must(asString(payload?.person)), "discord:"), `people.get finds bare ids only: ${payload}`);
      return ok({ id: real.BOB, name: "Bob" });
    });
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

function texts(fake: Fake) {
  return fake.called_with("notify.send").map((c) => must(asString(c.text)));
}

test("a_listed_friends_status_is_announced_in_words", async () => {
  const fake = await makeFake([["dnd", true]]);
  await fake.event("presence", null, null, false, friend(real.ALICE, "online", "Alice"));
  assert.deepEqual(texts(fake), ["Alice changed status to online"]);
  // The same person from the open server's member list (room set, no friend flag): same bare id, still listed.
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.event("presence", room, null, false, member(real.ALICE, "dnd", "Alice"));
  assert.deepEqual(must(texts(fake).at(-1)), "Alice changed status to do not disturb", `${inspect(texts(fake))}`);
  for (const text of texts(fake)) {
    assert(!includes(text, real.ALICE) && !includes(text, "discord:"), `${text}`);
  }
  // Someone not listed says nothing.
  await fake.event("presence", null, null, false, friend(real.BOB, "online", "Bob"));
  assert.deepEqual(size(texts(fake)), 2);
});

test("the_status_toggles_and_everyone_switch_what_is_announced", async () => {
  const fake = await makeFake([
    ["offline", false],
    ["idle", true],
    ["everyone", true],
  ]);
  await fake.event("presence", null, null, false, friend(real.ALICE, "offline", "Alice"));
  assert(isEmpty(texts(fake)), `offline off`);
  await fake.event("presence", null, null, false, friend(real.ALICE, "idle", "Alice"));
  assert.deepEqual(texts(fake), ["Alice changed status to idle"]);
  // Everyone: Bob is not listed but is announced by the name the event carries.
  await fake.event("presence", null, null, false, friend(real.BOB, "online", "Bob"));
  assert.deepEqual(must(texts(fake).at(-1)), "Bob changed status to online");
  // A stranger without a name: looked up with a bare id, never `User <id>` shown when the lookup works.
  const stranger = "1206166457415639077";
  await fake.event("presence", null, null, false, member(stranger, "online", ""));
  assert.deepEqual(fake.last("people.get"), { person: stranger });
  assert(!includes(must(texts(fake).at(-1)), stranger), `${inspect(texts(fake))}`);
});

test("friends_anywhere_and_how_and_the_words", async () => {
  const fake = await makeFake([
    ["friends_anywhere", false],
    ["how", "toast"],
  ]);
  await fake.event("presence", null, null, false, friend(real.ALICE, "online", "Alice"));
  assert(isEmpty(texts(fake)) && isEmpty(fake.toasts), `friends anywhere off: the friend feed with no room is ignored`);
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.event("presence", room, null, false, member(real.ALICE, "online", "Alice"));
  assert(isEmpty(texts(fake)), `how = toast: no notification`);
  assert(
    fake.toasts.some((toast) => includes(toast, "Alice changed status to online")),
    `${inspect(fake.toasts)}`,
  );
  await fake.change({ dnd: true, how: "notify", words: "$user is now $status", friends_anywhere: true });
  await fake.event("presence", null, null, false, friend(real.ALICE, "dnd", "Alice"));
  assert.deepEqual(texts(fake), ["Alice is now do not disturb"]);
});

test("the_user_menu_target_is_a_bare_id_and_adds_then_removes", async () => {
  const fake = await makeFake([]);
  await fake.menu("watch", real.menu_person(real.BOB));
  assert.deepEqual(size(must(asArray(fake.storage.observed?.people))), 2);
  await fake.event("presence", null, null, false, friend(real.BOB, "online", "Bob"));
  assert.deepEqual(must(texts(fake).at(-1)), "Bob changed status to online");
  await fake.menu("watch", real.menu_person(real.BOB));
  assert.deepEqual(size(must(asArray(fake.storage.observed?.people))), 1);
});
