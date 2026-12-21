import { Builder, asObject, includes, stringify, test, type Fake } from "../src/helpers";
import { menu_person, menu_server } from "../src/real";
import assert from "node:assert/strict";
import { ALICE, BOB, CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// Bypass Status in the helper: while the status is Do Not Disturb a listed person's DM, a listed server's or
// channel's mention and a listed group chat's messages are shown, nothing else is; every setting changes what is
// let through; the lists and the menu rows; start-up and errors.
function server() {
  return `discord:${GUILD}:${CHANNEL}`;
}

function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

// A notification as the host holds it in Do Not Disturb (`dnd`, `show: false`) unless `extra` says otherwise.
async function note(fake: Fake, room, author, mention, extra) {
  const direct = room.startsWith("discord:@me");
  const subject = {
    room: room,
    message: "d:7",
    author: author,
    author_name: "Ann",
    title: "Ann",
    direct: direct,
    mention: mention,
    dnd: true,
    show: false,
  };
  for (const [key, value] of Object.entries(asObject(extra) ?? "")) {
    subject[key] = value;
  }
  return await fake.notification(subject);
}

function shown(outcome) {
  return Bun.deepEquals(outcome?.changed?.notification?.show, true);
}

async function with_alice() {
  return await new Builder("bypass-status")
    .stored("people", { allow: true, people: [{ id: ALICE, name: "Ann" }] })
    .start();
}

async function with_server() {
  return await new Builder("bypass-status")
    .stored("places", { allow: true, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
}

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await new Builder("bypass-status").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "What breaks through") &&
      includes(page, "People who break through") &&
      includes(page, "Servers that break through"),
    `${page}`,
  );
  assert.deepEqual(await note(fake, dm(), ALICE, true, {}), "unchanged", `nobody is listed yet`);
  fake.assert_clean();
});

test("a_listed_persons_dm_shows_through_do_not_disturb_and_nobody_elses", async () => {
  const fake = await with_alice();
  assert(shown(await note(fake, dm(), ALICE, false, {})), `their DM, mention or not`);
  assert.deepEqual(await note(fake, dm(), BOB, false, { author_name: "Bob" }), "unchanged", `someone else`);
  assert.deepEqual(
    await note(fake, server(), ALICE, true, {}),
    "unchanged",
    `their mention in a server stays held by default`,
  );
  assert.deepEqual(
    await note(fake, dm(), ALICE, false, { dnd: false, show: true }),
    "unchanged",
    `outside Do Not Disturb nothing is changed`,
  );
  fake.assert_clean();
});

test("people_in_servers_lets_their_mentions_through", async () => {
  const people = { allow: true, people: [{ id: ALICE, name: "Ann" }] };
  const fake = await new Builder("bypass-status").setting("people_in_servers", true).stored("people", people).start();
  assert(shown(await note(fake, server(), ALICE, true, {})));
  assert.deepEqual(
    await note(fake, server(), ALICE, false, {}),
    "unchanged",
    `a plain message in a server is still held`,
  );
});

test("a_listed_server_lets_mentions_through_or_everything", async () => {
  const mentions = await with_server();
  assert(shown(await note(mentions, server(), BOB, true, {})), `a mention anywhere in the server`);
  assert.deepEqual(await note(mentions, server(), BOB, false, {}), "unchanged", `no mention`);
  assert.deepEqual(await note(mentions, dm(), BOB, true, {}), "unchanged", `a DM is not in the server`);
  const all = await new Builder("bypass-status")
    .setting("places_what", "all")
    .stored("places", { allow: true, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
  assert(shown(await note(all, server(), BOB, false, {})), `every notification of the server`);
});

test("a_listed_channel_or_group_chat_is_covered", async () => {
  const fake = await new Builder("bypass-status")
    .stored("places", {
      allow: true,
      servers: [],
      channels: [
        { id: server(), name: "general" },
        { id: dm(), name: "Group" },
      ],
    })
    .start();
  assert(shown(await note(fake, server(), BOB, true, {})));
  assert.deepEqual(await note(fake, server(), BOB, false, {}), "unchanged");
  assert(shown(await note(fake, dm(), BOB, false, {})), `a listed group chat lets every message through`);
});

test("the_menu_rows_add_and_remove", async () => {
  const fake = await new Builder("bypass-status").start();
  await fake.menu("person", menu_person(ALICE));
  assert(shown(await note(fake, dm(), ALICE, false, {})), `added from the person's menu`);
  await fake.menu("person", menu_person(ALICE));
  assert.deepEqual(await note(fake, dm(), ALICE, false, {}), "unchanged", `the same row takes them off`);
  await fake.menu("server", menu_server(GUILD));
  assert(shown(await note(fake, server(), BOB, true, {})), `a server added from its menu`);
  await fake.menu("server", menu_server(GUILD));
  assert.deepEqual(await note(fake, server(), BOB, true, {}), "unchanged");
  await fake.menu("place", dm());
  assert(shown(await note(fake, dm(), BOB, false, {})), `a group chat added from its menu`);
  await fake.menu("place", dm());
  assert.deepEqual(await note(fake, dm(), BOB, false, {}), "unchanged");
  fake.assert_clean();
});

test("a_bad_menu_target_is_quiet", async () => {
  const fake = await new Builder("bypass-status").start();
  await fake.menu("person", "not-an-id");
  await fake.menu("nothing", "x");
  assert.deepEqual(fake.toasts, []);
  assert.deepEqual(fake.called_with("storage.set"), []);
  fake.assert_clean();
});

async function alice_with(setting, value) {
  return await new Builder("bypass-status")
    .setting(setting, value)
    .stored("people", { allow: true, people: [{ id: ALICE, name: "Ann" }] })
    .start();
}

test("silent_messages_stay_held_unless_asked", async () => {
  const fake = await with_alice();
  assert.deepEqual(await note(fake, dm(), ALICE, false, { silent: true }), "unchanged");
  const loud = await alice_with("respect_silent", false);
  assert(shown(await note(loud, dm(), ALICE, false, { silent: true })));
});

test("the_sound_setting_answers_quiet", async () => {
  const fake = await with_alice();
  assert.notDeepEqual((await note(fake, dm(), ALICE, false, {}))?.changed?.notification?.quiet, true);
  const hushed = await alice_with("play_sound", false);
  assert.deepEqual((await note(hushed, dm(), ALICE, false, {}))?.changed?.notification?.quiet, true);
});

test("the_status_to_use_picks_what_holds_notifications_back", async () => {
  const idle = await alice_with("status_to_use", "idle");
  assert.deepEqual(await note(idle, dm(), ALICE, false, {}), "unchanged", `Do Not Disturb is not the chosen status`);
  assert(shown(await note(idle, dm(), ALICE, false, { dnd: false, status: "idle" })));
});
