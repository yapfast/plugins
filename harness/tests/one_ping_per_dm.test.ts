import {
  Builder,
  asArray,
  asObject,
  includes,
  isEmpty,
  must,
  noneOr,
  range,
  stringify,
  test,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { ALICE, BOB, CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// One Ping Per DM in the helper: the first message of a DM conversation pings, the rest stay quiet until it is
// opened; every setting changes what is let through; the people list and the user menu row; start-up and errors.
function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

function group() {
  return "discord:@me:1300000000000000099";
}

// A message id made `minutes` after the first (a snowflake's time is its top bits).
function msg(minutes) {
  return `d:${BigInt(1_000_000_000 + minutes * 60_000) << 22n}`;
}

function kept_back(outcome) {
  return Bun.deepEquals(outcome?.changed?.notification?.show, false);
}

async function dm_note(fake: Fake, message, extra) {
  let subject = { room: dm(), message: message, author: ALICE, author_name: "Ann", title: "Ann", direct: true };
  for (const [key, value] of Object.entries(asObject(extra) ?? "")) {
    subject[key] = value;
  }
  return await fake.notification(subject);
}

async function group_note(fake: Fake, message, extra) {
  const subject = {
    room: group(),
    message: message,
    author: ALICE,
    author_name: "Ann",
    title: "Ann in Study group",
    direct: true,
  };
  for (const [key, value] of Object.entries(asObject(extra) ?? "")) {
    subject[key] = value;
  }
  return await fake.notification(subject);
}

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Which DMs") &&
      includes(page, "Still ping for") &&
      includes(page, "Starting over") &&
      includes(page, "Always ping for"),
    `${page}`,
  );
  fake.assert_clean();
});

test("only_the_first_message_of_a_dm_pings", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  assert.deepEqual(await dm_note(fake, msg(0), {}), "unchanged", `the first message pings as Yapfast would`);
  assert(kept_back(await dm_note(fake, msg(1), {})), `the second is kept back`);
  assert(kept_back(await dm_note(fake, msg(2), { author: BOB, author_name: "Bob", title: "Bob" })), `whoever writes`);
  assert.deepEqual(fake.storage.pinged?.[dm()], 1_000_000_000 + 1_420_070_400_000, `the conversation is remembered`);
  fake.assert_clean();
});

test("other_conversations_servers_and_do_not_disturb_are_left_alone", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  assert.deepEqual(await dm_note(fake, msg(0), {}), "unchanged");
  const other = `discord:@me:${"1300000000000000077"}`;
  assert.deepEqual(await dm_note(fake, msg(1), { room: other }), "unchanged", `another DM pings once too`);
  for (const n of range(0, 3)) {
    const server = await fake.notification({ room: `discord:${GUILD}:${CHANNEL}`, message: msg(n), direct: false });
    assert.deepEqual(server, "unchanged", `a server's message is never touched`);
  }
  assert.deepEqual(
    await dm_note(fake, msg(3), { room: "discord:@me:1300000000000000055", show: false, dnd: true }),
    "unchanged",
    `a notification that wasn't to show doesn't count as a ping`,
  );
  assert.deepEqual(
    await dm_note(fake, msg(4), { room: "discord:@me:1300000000000000055" }),
    "unchanged",
    `so the next one still pings`,
  );
  fake.assert_clean();
});

test("opening_the_conversation_resets_the_limit", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  await dm_note(fake, msg(0), {});
  assert(kept_back(await dm_note(fake, msg(1), {})));
  await fake.select_room(dm());
  assert(
    noneOr(fake.storage.pinged, (p) => p[dm()] == null),
    `forgotten`,
  );
  await fake.select_room("discord:@me:1300000000000000088");
  assert.deepEqual(await dm_note(fake, msg(2), {}), "unchanged", `the next message pings again`);
  assert(kept_back(await dm_note(fake, msg(3), {})));
});

test("a_conversation_on_screen_is_read_as_it_comes", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  await fake.select_room(dm());
  for (const n of range(0, 3)) {
    assert.deepEqual(await dm_note(fake, msg(n), {}), "unchanged");
  }
  await fake.select_room("discord:@me:1300000000000000088");
  assert.deepEqual(await dm_note(fake, msg(5), {}), "unchanged", `nothing was remembered while it was open`);
});

test("a_conversation_left_open_in_a_background_window_still_limits", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  await fake.select_room(dm());
  await fake.event("app_focus", null, null, false, { focused: false });
  assert.deepEqual(await dm_note(fake, msg(0), {}), "unchanged", `the first pings`);
  assert(kept_back(await dm_note(fake, msg(1), {})), `the open but unfocused DM is not read`);
  assert(fake.storage.pinged?.[dm()] != null);
  await fake.event("app_focus", null, null, false, { focused: true });
  assert(fake.storage.pinged?.[dm()] == null, `focus reads the open conversation`);
  assert.deepEqual(await dm_note(fake, msg(2), {}), "unchanged", `focused: read as it comes`);
  assert(fake.storage.pinged?.[dm()] == null);
  fake.assert_clean();
});

test("which_dms_are_affected", async () => {
  const users = await new Builder("one-ping-per-dm").setting("channel_to_affect", "user_dm").start();
  await dm_note(users, msg(0), {});
  assert(kept_back(await dm_note(users, msg(1), {})));
  await group_note(users, msg(2), {});
  assert.deepEqual(await group_note(users, msg(3), {}), "unchanged", `group DMs ping every time`);
  const groups = await new Builder("one-ping-per-dm").setting("channel_to_affect", "group_dm").start();
  await dm_note(groups, msg(0), {});
  assert.deepEqual(await dm_note(groups, msg(1), {}), "unchanged", `user DMs ping every time`);
  await group_note(groups, msg(2), {});
  assert(kept_back(await group_note(groups, msg(3), {})));
});

test("mentions_and_everyone_follow_their_settings", async () => {
  const off = await new Builder("one-ping-per-dm").start();
  await dm_note(off, msg(0), {});
  assert(
    kept_back(await dm_note(off, msg(1), { mention: true })),
    `mentions are throttled by default, as the original`,
  );
  await group_note(off, msg(2), {});
  assert(kept_back(await group_note(off, msg(3), { mention: true, body: "@everyone hi" })));
  const on = await new Builder("one-ping-per-dm").setting("allow_mentions", true).start();
  await dm_note(on, msg(0), {});
  assert(kept_back(await dm_note(on, msg(1), {})));
  assert.deepEqual(await dm_note(on, msg(2), { mention: true }), "unchanged", `a mention still pings`);
  await group_note(on, msg(3), {});
  assert(
    kept_back(await group_note(on, msg(4), { mention: true, body: "@here now" })),
    `@here is not a mention unless allowed`,
  );
  const every = await new Builder("one-ping-per-dm").setting("allow_everyone", true).start();
  await group_note(every, msg(0), {});
  assert.deepEqual(await group_note(every, msg(1), { mention: true, body: "@everyone hi" }), "unchanged");
  assert(
    kept_back(await group_note(every, msg(2), { mention: false, body: "@everyone in words only" })),
    `no mention, no ping`,
  );
});

test("a_conversation_pings_again_after_the_time_given", async () => {
  const fake = await new Builder("one-ping-per-dm").setting("forget_after", 30).start();
  await dm_note(fake, msg(0), {});
  assert(kept_back(await dm_note(fake, msg(29), {})));
  assert.deepEqual(await dm_note(fake, msg(31), {}), "unchanged", `31 minutes after the ping`);
  assert(kept_back(await dm_note(fake, msg(40), {})), `and quiet again after that`);
});

test("people_who_always_ping_come_from_the_menu", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  await fake.menu("always", real.menu_person(ALICE));
  assert.deepEqual(fake.storage.always?.people?.[0]?.id, ALICE);
  assert(fake.calls.some((c) => c.method === "ui.toast"));
  await dm_note(fake, msg(0), {});
  assert.deepEqual(await dm_note(fake, msg(1), {}), "unchanged", `listed: pings every time`);
  assert(
    kept_back(await dm_note(fake, msg(2), { author: BOB, author_name: "Bob", title: "Bob" })),
    `others stay limited`,
  );
  await fake.menu("always", real.menu_person(ALICE));
  assert(isEmpty(must(asArray(fake.storage.always?.people))), `the same row takes them off`);
  assert(kept_back(await dm_note(fake, msg(3), {})));
  fake.assert_clean();
});

test("a_garbled_notification_is_quiet", async () => {
  const fake = await new Builder("one-ping-per-dm").start();
  assert.deepEqual(await fake.notification({ room: "", message: "", direct: true }), "unchanged");
  assert.deepEqual(await fake.notification({ room: "x", message: "n:abc", direct: true, author: "" }), "unchanged");
  fake.assert_clean();
});
