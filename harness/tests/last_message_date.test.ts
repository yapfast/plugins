import { Builder, includes, isEmpty, must, ok, size, stringify, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Last Message Date in the helper: a full profile asks Discord's search once
// for the person's newest message, the section shows its date, and the lookup
// is kept.
const ADA = "discord:175928847299117063";
const SERVER = "175928847299117001";
const AT = 1_710_338_700_000;
function room() {
  return `discord:${SERVER}:42`;
}

function builder() {
  return new Builder("last-message-date")
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("rooms.get", (payload) => ok({ id: payload?.room, name: "general", network: "discord", dm: false }))
    .answer("rooms.selected", () => ok({ id: "discord:@me:900", name: "Ada", network: "discord", dm: true }));
}

function hit(message, at, body) {
  return { room: room(), message: message, author: ADA, body: body, at: at };
}

function found(hits) {
  return ok({ total: size(hits), hits: hits, indexing: false });
}

function section(fake: Fake) {
  return words(must(fake.person_slot("profile.section", ADA), "a section for Ada"));
}

test("a_full_profile_shows_the_last_message", async () => {
  const fake = await builder().start();
  assert(fake.slots["profile.section"] == null, `nothing for everyone`);
  const page = stringify(fake.slots["settings.page"]);
  for (const key of ["full", "card", "date_format", "relative", "keep", "live"]) {
    assert(includes(page, key), `${key} on the page: ${page}`);
  }
  assert(includes(page, "Servers and DMs") && includes(page, "scope.mode"), `the scope picker is on the page`);
  await fake.profile_open_full(ADA, SERVER);
  const asked = fake.waiting("messages.search");
  assert.deepEqual(size(asked), 1);
  assert.deepEqual(asked[0]?.place, SERVER);
  assert.deepEqual(asked[0]?.query, "from:175928847299117063");
  assert(includes(words(must(fake.person_slot("profile.section", ADA))), "Looking up"));
  await fake.finish("messages.search", found([hit("d:9", AT, "see you  tomorrow"), hit("d:8", AT - 1000, "old")]));
  const tree = stringify(must(fake.person_slot("profile.section", ADA)));
  const shown = section(fake);
  assert(includes(shown, "Last sent Message") && includes(shown, "Mar 13, 2024"), `${shown}`);
  assert(includes(tree, '"calendar"') && includes(tree, "#general, Wednesday, 13 March 2024, 14:05"), `${tree}`);
  assert(
    !includes(shown, "tomorrow") && !includes(shown, "general\n"),
    `the channel line and the snippet are off: ${shown}`,
  );
  fake.keep_drawings("last-message-date");
  // A press shows the message.
  await fake.click("profile.section", "open", ADA);
  assert.deepEqual(fake.last("messages.jump_to"), { room: room(), message: "d:9" });
  // Kept: the same profile again asks Discord nothing.
  fake.clear();
  await fake.profile_open_full(ADA, SERVER);
  assert(isEmpty(fake.called_with("messages.search")) && isEmpty(fake.waiting("messages.search")));
  assert(includes(section(fake), "Mar 13, 2024"));
  fake.assert_clean();
});

test("the_small_card_can_wait_for_a_press", async () => {
  const fake = await builder().setting("card", "button").start();
  await fake.profile_open(ADA, SERVER);
  assert(isEmpty(fake.waiting("messages.search")), `no automatic search from a card`);
  assert(includes(words(must(fake.person_slot("profile.section", ADA))), "Look up"));
  await fake.click("profile.section", "look", ADA);
  assert.deepEqual(size(fake.waiting("messages.search")), 1);
  await fake.finish("messages.search", found([hit("d:9", AT, "x")]));
  assert(includes(section(fake), "Mar 13, 2024"));
  fake.assert_clean();
});

test("the_card_and_full_settings_decide_what_is_asked", async () => {
  let fake = await builder().setting("card", "auto").start();
  await fake.profile_open(ADA, SERVER);
  assert.deepEqual(size(fake.waiting("messages.search")), 1, `card: automatically`);
  fake = await builder().setting("card", "off").start();
  await fake.profile_open(ADA, SERVER);
  assert(
    fake.person_slot("profile.section", ADA) == null && isEmpty(fake.waiting("messages.search")),
    `card: not shown`,
  );
  fake = await builder().setting("full", false).start();
  await fake.profile_open_full(ADA, SERVER);
  assert(
    fake.person_slot("profile.section", ADA) == null && isEmpty(fake.waiting("messages.search")),
    `full profile off`,
  );
  fake.assert_clean();
});

test("display_settings_change_the_line", async () => {
  const fake = await builder()
    .setting("date_format", "iso")
    .setting("weekday", true)
    .setting("time", "h24")
    .setting("relative", "after")
    .setting("channel", true)
    .setting("snippet", true)
    .setting("snippet_length", 12)
    .setting("title", "Last spoke")
    .running_clock()
    .start();
  await fake.profile_open_full(ADA, SERVER);
  await fake.finish("messages.search", found([hit("d:9", AT, "see you  tomorrow at nine")]));
  const shown = section(fake);
  assert(includes(shown, "Last spoke") && includes(shown, "Wed, 2024-03-13, 14:05"), `${shown}`);
  assert(includes(shown, "general") && includes(shown, "see you to"), `${shown}`);
  assert(includes(shown, "ago)"), `how long ago follows the date: ${shown}`);
  fake.assert_clean();
});

test("a_dm_searches_the_open_conversation", async () => {
  let fake = await builder().start();
  await fake.profile_open_full(ADA, null);
  assert.deepEqual(fake.waiting("messages.search")[0]?.place, "discord:@me:900");
  await fake.finish("messages.search", ok({ total: 0, hits: [], indexing: false }));
  const shown = section(fake);
  assert(includes(shown, "---"), `${shown}`);
  // Outside a DM and a server there is nowhere to search.
  fake = await builder()
    .answer("rooms.selected", () => ok({ id: "discord:5:6", name: "x", network: "discord", dm: false }))
    .start();
  await fake.profile_open_full(ADA, null);
  assert(fake.person_slot("profile.section", ADA) == null && isEmpty(fake.waiting("messages.search")));
  fake.assert_clean();
});

test("the_scope_leaves_a_server_out", async () => {
  const stored = { allow: false, servers: [{ id: SERVER, name: "Rust", icon: "" }], channels: [] };
  const fake = await builder().stored("scope", stored).start();
  await fake.profile_open_full(ADA, SERVER);
  assert(fake.person_slot("profile.section", ADA) == null && isEmpty(fake.waiting("messages.search")));
  await fake.profile_open_full(ADA, "175928847299117002");
  assert.deepEqual(size(fake.waiting("messages.search")), 1, `another server is covered`);
  fake.assert_clean();
});

test("a_failed_search_is_quiet_and_can_be_tried_again", async () => {
  const fake = await builder().start();
  await fake.profile_open_full(ADA, SERVER);
  await fake.finish("messages.search", { error: { message: "You are being rate limited" } });
  const shown = section(fake);
  assert(includes(shown, "Couldn't be looked up") && includes(shown, "Try again"), `${shown}`);
  assert(isEmpty(fake.called_with("ui.toast")), `no toast for a failed search`);
  await fake.click("profile.section", "look", ADA);
  assert.deepEqual(size(fake.waiting("messages.search")), 1);
  await fake.finish("messages.search", ok({ total: 0, hits: [], indexing: true }));
  assert(includes(section(fake), "still indexing"));
  await fake.click("profile.section", "look", ADA);
  await fake.finish("messages.search", found([hit("d:9", AT, "x")]));
  assert(includes(section(fake), "Mar 13, 2024"));
  fake.assert_clean();
});

test("one_search_at_a_time", async () => {
  const fake = await builder().start();
  const bob = "discord:175928847299117064";
  await fake.profile_open_full(ADA, SERVER);
  await fake.profile_open_full(bob, SERVER);
  assert.deepEqual(size(fake.waiting("messages.search")), 1, `Bob waits for Ada`);
  await fake.finish("messages.search", found([hit("d:9", AT, "x")]));
  assert.deepEqual(size(fake.waiting("messages.search")), 1);
  assert.deepEqual(fake.waiting("messages.search")[0]?.query, "from:175928847299117064");
});

test("kept_dates_follow_new_and_deleted_messages", async () => {
  const fake = await builder().start();
  await fake.profile_open_full(ADA, SERVER);
  await fake.finish("messages.search", found([hit("d:9", AT, "x")]));
  // A newer message from Ada in that server replaces the date.
  const newer = {
    id: "d:10",
    room: `discord:${SERVER}:43`,
    body: "later",
    at: AT + 86_400_000,
    author: { id: ADA, name: "Ada" },
  };
  await fake.event("message_create", `discord:${SERVER}:43`, ADA, false, newer);
  assert(includes(section(fake), "Mar 14, 2024"), `${section(fake)}`);
  // Someone else's message changes nothing.
  const other = {
    id: "d:11",
    room: `discord:${SERVER}:43`,
    body: "x",
    at: AT + 2 * 86_400_000,
    author: { id: "discord:175928847299117064", name: "Bob" },
  };
  await fake.event("message_create", `discord:${SERVER}:43`, "discord:175928847299117064", false, other);
  assert(includes(section(fake), "Mar 14, 2024"));
  // Deleting that last message clears the kept date: a profile opens to the button again.
  await fake.event("message_delete", `discord:${SERVER}:43`, null, false, { id: "d:10" });
  assert(includes(section(fake), "Look up"), `${section(fake)}`);
  fake.clear();
  await fake.profile_open_full(ADA, SERVER);
  assert.deepEqual(size(fake.waiting("messages.search")), 1, `asked afresh`);
  fake.assert_clean();
});

test("live_off_keeps_the_date", async () => {
  const fake = await builder().setting("live", false).start();
  await fake.profile_open_full(ADA, SERVER);
  await fake.finish("messages.search", found([hit("d:9", AT, "x")]));
  const newer = { id: "d:10", room: room(), body: "later", at: AT + 86_400_000, author: { id: ADA, name: "Ada" } };
  await fake.event("message_create", room(), ADA, false, newer);
  assert(includes(section(fake), "Mar 13, 2024"));
  fake.assert_clean();
});
