import { Builder, asArray, asObject, includes, isEmpty, must, stringify, test, type Fake } from "../src/helpers";
import { menu_person } from "../src/real";
import assert from "node:assert/strict";
import { ALICE, BOB, CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// Silence Users in the helper: a silenced person's notifications are kept back, nobody else's; every setting
// changes what is let through; the people list, the scope and the user menu row; start-up and errors.
function server() {
  return `discord:${GUILD}:${CHANNEL}`;
}

function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

async function note(fake: Fake, room, author, extra) {
  const direct = room.startsWith("discord:@me");
  const subject = {
    room: room,
    message: "d:7",
    author: author,
    author_name: "Ann",
    title: "Ann",
    direct: direct,
    mention: !direct,
  };
  for (const [key, value] of Object.entries(asObject(extra) ?? "")) {
    subject[key] = value;
  }
  return await fake.notification(subject);
}

function kept_back(outcome) {
  return Bun.deepEquals(outcome?.changed?.notification?.show, false);
}

async function with_alice() {
  return await new Builder("silence-users")
    .stored("silenced", { allow: true, people: [{ id: ALICE, name: "Ann" }] })
    .start();
}

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await new Builder("silence-users").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "What stays quiet") &&
      includes(page, "Silenced people") &&
      includes(page, "Where they are silenced"),
    `${page}`,
  );
  assert.deepEqual(await note(fake, server(), ALICE, {}), "unchanged", `nobody is silenced yet`);
  fake.assert_clean();
});

test("only_the_silenced_person_is_kept_back", async () => {
  const fake = await with_alice();
  assert(kept_back(await note(fake, server(), ALICE, {})), `their mention in a server`);
  assert(kept_back(await note(fake, dm(), ALICE, {})), `their DM, as the original's code does`);
  assert.deepEqual(await note(fake, server(), BOB, { author_name: "Bob" }), "unchanged", `someone else`);
  assert.deepEqual(
    await note(fake, server(), ALICE, { show: false, dnd: true }),
    "unchanged",
    `a notification not to show is left alone`,
  );
  fake.assert_clean();
});

test("what_to_silence_and_dms_follow_their_settings", async () => {
  const people = { allow: true, people: [{ id: ALICE, name: "Ann" }] };
  const mentions = await new Builder("silence-users")
    .setting("what", "mentions")
    .stored("silenced", structuredClone(people))
    .start();
  assert(kept_back(await note(mentions, server(), ALICE, { mention: true })));
  assert.deepEqual(
    await note(mentions, server(), ALICE, { mention: false }),
    "unchanged",
    `a plain message still notifies`,
  );
  assert.deepEqual(await note(mentions, dm(), ALICE, { mention: false }), "unchanged");
  const no_dms = await new Builder("silence-users").setting("in_dms", false).stored("silenced", people).start();
  assert.deepEqual(await note(no_dms, dm(), ALICE, {}), "unchanged", `DMs untouched`);
  assert(kept_back(await note(no_dms, server(), ALICE, {})));
});

test("the_scope_limits_where_they_are_silenced", async () => {
  const people = { allow: true, people: [{ id: ALICE, name: "Ann" }] };
  const except = await new Builder("silence-users")
    .stored("silenced", structuredClone(people))
    .stored("scope", { allow: false, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
  assert.deepEqual(await note(except, server(), ALICE, {}), "unchanged", `a server left out`);
  assert(kept_back(await note(except, dm(), ALICE, {})));
  const only = await new Builder("silence-users")
    .stored("silenced", people)
    .stored("scope", { allow: true, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
  assert(kept_back(await note(only, server(), ALICE, {})));
  assert.deepEqual(await note(only, dm(), ALICE, {}), "unchanged", `only the listed server`);
});

test("the_user_menu_row_silences_and_unsilences", async () => {
  const fake = await new Builder("silence-users").start();
  await fake.menu("toggle", menu_person(ALICE));
  assert.deepEqual(fake.storage.silenced?.people?.[0]?.id, ALICE);
  assert(fake.calls.some((c) => c.method === "ui.toast"));
  assert(kept_back(await note(fake, server(), ALICE, {})));
  await fake.menu("toggle", menu_person(ALICE));
  assert(isEmpty(must(asArray(fake.storage.silenced?.people))), `the same row takes them off`);
  assert.deepEqual(await note(fake, server(), ALICE, {}), "unchanged");
  fake.assert_clean();
});

test("a_garbled_notification_is_quiet", async () => {
  const fake = await with_alice();
  assert.deepEqual(await fake.notification({ room: "", message: "", author: "" }), "unchanged");
  assert.deepEqual(await fake.notification({ room: "x", message: "n:abc", direct: true }), "unchanged");
  fake.assert_clean();
});
