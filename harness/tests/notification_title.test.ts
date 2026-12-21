import { Builder, asString, includes, mapValue, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { ALICE, CHANNEL, DM_CHANNEL, GUILD } from "../src/real";
// Notification Title in the helper: a message notification's title is put together as the settings say (name,
// reply, place), the scope limits where, DND and held-back state stay as Yapfast gave them, and errors are quiet.
function server() {
  return `discord:${GUILD}:${CHANNEL}`;
}

function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

// d:3 is a plain message, d:4 a reply to Bob, d:6 a reply to Cy, whatever room it is in.
function builder() {
  return new Builder("notification-title");
}

async function note(fake: Fake, room, message) {
  const direct = room.startsWith("discord:@me");
  const title = direct ? "Ann" : "Ann in #general (Friends)";
  const [reply, name] = (() => {
    const matchValue = message;
    if (matchValue === "d:4") {
      return ["77", "Bob"];
    } else if (matchValue === "d:6") {
      return ["78", "Cy"];
    } else {
      return ["", ""];
    }
  })();
  return await fake.notification({
    room: room,
    message: message,
    author: ALICE,
    title: title,
    direct: direct,
    reply_author: reply,
    reply_author_name: name,
  });
}

function title(outcome) {
  return mapValue(asString(outcome?.changed?.notification?.title), String);
}

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await builder().start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Title") && includes(page, "Where titles are changed"), `${page}`);
  assert.deepEqual(title(await note(fake, server(), "d:3")), "Ann\n(#general, Friends)");
  fake.keep_drawings("notification-title");
  fake.assert_clean();
});

test("a_dm_has_no_place_and_nothing_to_change", async () => {
  const fake = await builder().start();
  assert.deepEqual(await note(fake, dm(), "d:3"), "unchanged");
  fake.assert_clean();
});

test("a_reply_names_who_it_answers", async () => {
  const fake = await builder().start();
  assert.deepEqual(title(await note(fake, server(), "d:4")), "Ann replied to Bob\n(#general, Friends)");
  assert.deepEqual(title(await note(fake, dm(), "d:4")), "Ann replied to Bob", `a DM reply has no place`);
  assert.deepEqual(title(await note(fake, server(), "d:6")), "Ann replied to Cy\n(#general, Friends)");
  fake.assert_clean();
});

test("a_reply_in_a_room_that_is_not_open_still_names_who_it_answers", async () => {
  const fake = await builder().start();
  const other = `discord:${GUILD}:999`;
  assert.deepEqual(title(await note(fake, other, "d:4")), "Ann replied to Bob\n(#general, Friends)");
  assert(!fake.calls.some((c) => c.method === "messages.get" || c.method === "rooms.selected"), `no reads at all`);
  fake.assert_clean();
});

test("a_show_through_in_do_not_disturb_is_kept", async () => {
  const fake = await builder().start();
  const out = await fake.notification({
    room: server(),
    message: "d:3",
    author: ALICE,
    title: "Ann in #general (Friends)",
    dnd: true,
    show: true,
  });
  assert.deepEqual(out?.changed?.notification?.show, true, `another plugin's show-through stays`);
  assert.deepEqual(out?.changed?.notification?.title, "Ann\n(#general, Friends)");
});

test("every_setting_changes_the_title", async () => {
  const one = await builder().setting("layout", "one_line").start();
  assert.deepEqual(title(await note(one, server(), "d:3")), "Ann (#general, Friends)");
  const no_server = await builder().setting("show_server", false).start();
  assert.deepEqual(title(await note(no_server, server(), "d:3")), "Ann\n(#general)");
  const no_place = await builder().setting("show_place", false).start();
  assert.deepEqual(title(await note(no_place, server(), "d:3")), "Ann");
  const no_reply = await builder().setting("show_reply", false).start();
  assert.deepEqual(title(await note(no_reply, server(), "d:4")), "Ann\n(#general, Friends)");
});

test("dnd_and_held_back_stay_as_yapfast_gave_them", async () => {
  const fake = await builder().start();
  const dnd = await fake.notification({
    room: server(),
    message: "d:3",
    author: ALICE,
    title: "Ann in #general (Friends)",
    dnd: true,
    show: false,
  });
  assert.deepEqual(dnd.changed?.notification?.show, false, `held in Do Not Disturb`);
  assert.deepEqual(dnd.changed?.notification?.title, "Ann\n(#general, Friends)");
  const shown = await note(fake, server(), "d:3");
  assert.deepEqual(shown.changed?.notification?.show, true);
  assert.deepEqual(shown.changed?.notification?.body, "hi", `the body is not touched`);
});

test("the_scope_limits_where_titles_change", async () => {
  const except = await builder()
    .stored("scope", { allow: false, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
  assert.deepEqual(await note(except, server(), "d:3"), "unchanged", `a server left out`);
  const only = await builder()
    .stored("scope", { allow: true, servers: [{ id: GUILD, name: "Guild" }], channels: [] })
    .start();
  assert(title(await note(only, server(), "d:3")) != null);
  assert.deepEqual(await note(only, dm(), "d:4"), "unchanged", `only the listed server`);
});

test("an_unknown_title_or_a_garbled_notification_is_quiet", async () => {
  const fake = await builder().start();
  assert.deepEqual(await fake.notification({ title: "Something else entirely" }), "unchanged");
  assert.deepEqual(
    await fake.notification({ room: "", message: "", author: "", author_name: "", title: "" }),
    "unchanged",
  );
  assert(
    title(await fake.notification({ message: "n:abc" })) != null,
    `a message that is not Discord's still gets its title`,
  );
  fake.assert_clean();
});
