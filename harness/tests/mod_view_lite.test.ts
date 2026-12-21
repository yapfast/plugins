import {
  Builder,
  asString,
  includes,
  indexOf,
  isEmpty,
  must,
  occurrences,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Mod View in the helper: the "Open in Mod View" row on a person's menu
// (drawn only where the account can moderate), and the panel it opens in the
// `aside` slot: the member's timeout, signals, activity counts, moderation
// permissions, roles and join dates, and the moderation buttons (Kick, Ban,
// Time out, quick timeouts, Remove timeout, roles) with their confirmations.
const ADA = "discord:175928847299117063";
const SERVER = "10";
const ROOM = "discord:10:20";
// Permission bits as Discord numbers them.
const KICK = 1 << 1;
const BAN = 1 << 2;
const ADMIN = 1 << 3;
const MANAGE_ROLES = 1 << 28;
const VIEW = 1 << 10;
const SEND = 1 << 11;
// 2026-01-01 00:00 UTC, the fixture's clock.
const NOW = 1_767_225_600_000;
function roles() {
  return [
    {
      id: "50",
      name: "Admin",
      colour: 0xe74c3c,
      position: 3,
      permissions: stringify(ADMIN),
      mentionable: false,
      managed: false,
    },
    {
      id: "40",
      name: "Mods",
      colour: 0x2ecc71,
      position: 2,
      permissions: stringify(KICK | BAN | MANAGE_ROLES),
      mentionable: false,
      managed: false,
    },
    { id: "30", name: "Helpers", position: 1, permissions: "0", mentionable: false, managed: false },
    {
      id: "10",
      name: "@everyone",
      position: 0,
      permissions: stringify(VIEW | SEND),
      mentionable: false,
      managed: false,
    },
  ];
}

// A moderator's account, Ada a Mod and a Helper who joined on 2025-07-30.
function fake_with(account_bits, member) {
  return new Builder("mod-view-lite")
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: SERVER, dm: false }))
    .answer("rooms.list", () => ok([{ id: ROOM, name: "general", network: "discord", server: SERVER, dm: false }]))
    .answer("servers.list", () =>
      ok([{ id: SERVER, name: "Rustaceans", muted: false, permissions: stringify(account_bits) }]),
    )
    .answer("servers.details", () => ok({ roles: roles(), emojis: [], stickers: [], permissions: "0" }))
    .answer("people.member", () => ok(structuredClone(member)))
    .answer("people.profile", () => {
      return ok({
        id: "175928847299117063",
        name: "Ada",
        username: "ada",
        created_ms: 1_753_876_800_000,
        joined_ms: 1_757_894_400_000,
        role_names: ["Mods", "Helpers"],
        mutual_servers: [],
      });
    });
}

function ada() {
  return {
    id: ADA,
    name: "Ada",
    display_name: "Ada L.",
    avatar: "https://cdn.discordapp.com/avatars/1/a.png",
    roles: ["10", "40", "30"],
    server: SERVER,
    presence: "online",
  };
}

function search_answer(payload) {
  const query = asString(payload?.query) ?? "";
  const total = query.endsWith("has:link") ? 4 : query.endsWith("has:image") ? 2 : query.endsWith("has:video") ? 1 : 18;
  return ok({ total: total, hits: [], indexing: false });
}

async function moderator() {
  return await fake_with(KICK | BAN, ada())
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
}

// Whether the tree has a caption (a section heading) with these words.
function caption(tree, text) {
  return includes(stringify(tree), `\"kind\":\"caption\",\"text\":\"${text}\"`);
}

function row_drawn(fake: Fake) {
  return fake.slots["menu.user"] != null && includes(words(fake.slots["menu.user"]), "Open in Mod View");
}

async function open(fake: Fake) {
  await fake.click("menu.user", "open", ADA);
  return words(fake.slots.aside);
}

test("a_moderators_person_menu_gets_the_row_and_the_page_is_in_sections", async () => {
  const fake = await moderator();
  assert(row_drawn(fake), `Kick and Ban let the account open it`);
  const row = stringify(fake.slots["menu.user"]);
  assert(includes(row, '"icon":"shield"') && includes(row, '"id":"open"'), `${row}`);
  assert(fake.slots.aside == null, `nothing opens by itself`);
  assert(
    isEmpty(fake.called_with("people.profile")) && isEmpty(fake.called_with("messages.search")),
    `nothing is read until the row is used`,
  );
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  for (const caption of ["Where it shows", "What the panel shows", "Dates", "Servers"]) {
    assert(includes(page, caption), `${caption}: ${page}`);
  }
  assert(includes(page, "settings_form"), `${page}`);
  fake.assert_clean();
});

test("the_row_follows_what_the_account_may_do_where_it_is", async () => {
  for (const [bits, shown] of [
    [0, false],
    [VIEW | SEND, false],
    [ADMIN, true],
    [KICK, true],
    [BAN, true],
    [2 ** 40, true],
    [MANAGE_ROLES, true],
    [1 << 27, true],
    [1 << 5, true],
  ] as const) {
    let fake = await fake_with(bits, ada()).start();
    assert.deepEqual(row_drawn(fake), shown, `permissions ${bits}`);
  }
  // A DM has no moderators; the row goes.
  let fake = await fake_with(ADMIN, ada())
    .answer("rooms.selected", () => ok({ id: "discord:@me:5", name: "Ada", network: "discord", dm: true }))
    .start();
  assert(!row_drawn(fake));
  fake.assert_clean();
  // Moving between servers re-reads the permissions.
  const bits = { value: 0 };
  const seen = bits;
  fake = await new Builder("mod-view-lite")
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: SERVER, dm: false }))
    .answer("servers.list", () =>
      ok([{ id: SERVER, name: "Rustaceans", muted: false, permissions: stringify(seen.value) }]),
    )
    .start();
  assert(!row_drawn(fake));
  bits.value = KICK;
  await fake.event("room_selected", ROOM, null, false, {
    id: ROOM,
    name: "general",
    network: "discord",
    server: SERVER,
    dm: false,
  });
  assert(row_drawn(fake), `a role was given: the next room shows the row`);
  fake.assert_clean();
});

test("only_where_you_can_moderate_can_be_turned_off_and_the_row_can_go", async () => {
  const fake = await fake_with(0, ada()).setting("only_mods", false).start();
  assert(row_drawn(fake), `off: every server shows it`);
  await fake.change({ menu_row: false });
  assert(!row_drawn(fake), `the row is a setting`);
  await fake.change({ menu_row: true });
  assert(row_drawn(fake));
  fake.assert_clean();
});

test("servers_can_be_left_out_by_the_picker", async () => {
  const fake = await fake_with(ADMIN, ada())
    .stored("scope", { allow: false, servers: [{ id: SERVER, name: "Rustaceans" }], channels: [] })
    .start();
  assert(!row_drawn(fake), `a server on the 'except' list has no row`);
  const fake2 = await fake_with(ADMIN, ada())
    .stored("scope", { allow: true, servers: [{ id: SERVER, name: "Rustaceans" }], channels: [] })
    .start();
  assert(row_drawn(fake2), `a server on the 'only' list has it`);
  fake.assert_clean();
  fake2.assert_clean();
});

test("the_dialog_shows_who_they_are_and_what_the_server_knows", async () => {
  const fake = await moderator();
  const shown = await open(fake);
  for (const want of [
    "Mod View",
    "Ada L.",
    "ada",
    "Signals",
    "Server activity",
    "Messages",
    "Links",
    "Media",
    "Mod permissions",
    "Kick, Approve, and Reject Members",
    "Ban Members",
    "Manage Roles",
    "All Granted Permissions",
    "Roles",
    "Mods",
    "Helpers",
    "Account",
    "Discord Join Date",
    "30 July 2025",
    "Server Join Date",
    "15 September 2025",
  ]) {
    if (want === "Signals") {
      continue;
      // nothing flagged: no heading
    }
    assert(includes(shown, want), `${want}: ${shown}`);
  }
  assert(!includes(shown, "Signals"), `no signal flagged, no empty heading: ${shown}`);
  assert(
    !includes(shown, "Admin") && !includes(shown, "@everyone"),
    `roles they don't hold or @everyone aren't chips: ${shown}`,
  );
  assert(must(indexOf(shown, "Mods")) < must(indexOf(shown, "Helpers")), `highest role first: ${shown}`);
  // Opening asks one search; Links and Media wait for their Count button.
  let tree = stringify(fake.slots.aside);
  assert(includes(tree, '"text":"18"') && includes(tree, '"id":"count"'), `${tree}`);
  assert.deepEqual(size(fake.called_with("messages.search")), 1, `one search on open`);
  await fake.click("aside", "count", ADA);
  // The counts: messages 18, links 4, media = 2 pictures + 1 video.
  tree = stringify(fake.slots.aside);
  assert(includes(tree, '"text":"18"') && includes(tree, '"text":"4"') && includes(tree, '"text":"3"'), `${tree}`);
  // Elevated permissions are red, the rest are not.
  assert(includes(tree, '"tone":"danger"'));
  // Roles are dots of their colours; a role with none is Discord's grey.
  assert(includes(tree, "#2ecc71") && includes(tree, "#99aab5"), `${tree}`);
  // The avatar is a round 80 px picture.
  assert(
    includes(tree, "https://cdn.discordapp.com/avatars/1/a.png") &&
      includes(tree, '"round":true') &&
      includes(tree, '"width":80'),
    `${tree}`,
  );
  // Their menu's subject is who it is about.
  const asked = fake.called_with("people.member");
  assert.deepEqual(asked, [{ server: SERVER, person: ADA }]);
  assert.deepEqual(fake.called_with("people.profile"), [{ person: ADA, server: SERVER }]);
  assert.deepEqual(fake.called_with("servers.details"), [{ server: SERVER }]);
  // The searches: place is the server, who is by id.
  const queries = fake.called_with("messages.search").map((call) => must(asString(call.query)));
  assert.deepEqual(
    queries,
    [
      "from:175928847299117063",
      "from:175928847299117063 has:link",
      "from:175928847299117063 has:image",
      "from:175928847299117063 has:video",
    ],
    `the Count press asks the other three`,
  );
  assert(fake.called_with("messages.search").every((call) => call.place === SERVER));
  fake.assert_clean();
});

test("the_counts_are_asked_one_at_a_time_and_say_so_while_they_wait", async () => {
  const fake = await fake_with(KICK, ada()).start();
  await fake.click("menu.user", "open", ADA);
  assert.deepEqual(size(fake.waiting("messages.search")), 1, `one search at a time`);
  assert(includes(words(fake.slots.aside), "…"), `waiting counts say so`);
  await fake.finish("messages.search", ok({ total: 18, hits: [], indexing: false }));
  assert(isEmpty(fake.waiting("messages.search")), `Links and Media wait for the button`);
  await fake.click("aside", "count", ADA);
  assert.deepEqual(size(fake.waiting("messages.search")), 1);
  // Links are still being indexed by Discord.
  await fake.finish("messages.search", ok({ total: 0, hits: [], indexing: true }));
  await fake.finish("messages.search", total_of(2));
  await fake.finish("messages.search", total_of(1));
  const tree = stringify(fake.slots.aside);
  assert(includes(tree, "Indexing") && includes(tree, '"text":"18"') && includes(tree, '"text":"3"'), `${tree}`);
  assert(isEmpty(fake.waiting("messages.search")));
  fake.assert_clean();
});

function total_of(total) {
  return ok({ total: total, hits: [], indexing: false });
}

test("a_failed_call_is_quiet_and_the_rest_still_draws", async () => {
  const fake = await new Builder("mod-view-lite")
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: SERVER, dm: false }))
    .answer("servers.list", () => ok([{ id: SERVER, name: "Rustaceans", muted: false, permissions: stringify(KICK) }]))
    .answer("servers.details", () => ({ error: { message: "no such server" } }))
    .answer("people.member", () => ok(null))
    .answer("people.profile", () => ({ error: { message: "profile refused" } }))
    .answer("messages.search", () => ({ error: { message: "rate limited" } }))
    .start();
  const shown = await open(fake);
  assert(
    includes(shown, "Mod View") && includes(shown, "175928847299117063"),
    `named by their id when nothing else is known: ${shown}`,
  );
  assert(includes(shown, "Their permissions couldn't be read") && includes(shown, "Unknown"), `${shown}`);
  assert(includes(shown, "Discord Join Date"), `an account's age comes from its id: ${shown}`);
  const tree = stringify(fake.slots.aside);
  assert(includes(tree, "rate limited") && includes(tree, "profile refused"), `the reasons are in tooltips: ${tree}`);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices), `a failed call says nothing aloud`);
  fake.assert_clean();
});

test("a_new_account_is_flagged_and_the_age_is_a_setting", async () => {
  // An account made two days before the fixture's clock.
  const made = NOW - 2 * 86_400_000;
  const id = String((BigInt(made - 1_420_070_400_000) << 22n) + 1n);
  const person = `discord:${id}`;
  const [profile_id, subject] = [id, structuredClone(person)];
  const fake = await new Builder("mod-view-lite")
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: SERVER, dm: false }))
    .answer("servers.list", () => ok([{ id: SERVER, name: "Rustaceans", muted: false, permissions: stringify(ADMIN) }]))
    .answer("servers.details", () => ok({ roles: roles(), emojis: [], stickers: [] }))
    .answer("people.member", () => ok({ id: subject, name: "Newbie", roles: [], server: SERVER }))
    .answer("people.profile", () =>
      ok({ id: profile_id, name: "Newbie", username: "newbie", created_ms: made, mutual_servers: [] }),
    )
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  await fake.click("menu.user", "open", person);
  const shown = words(fake.slots.aside);
  assert(includes(shown, "Signals") && includes(shown, "New account") && includes(shown, "2 days ago"), `${shown}`);
  assert(includes(stringify(fake.slots.aside), '"tone":"warning"'));
  assert(includes(shown, "No Mod Permissions") && includes(shown, "No Roles"), `${shown}`);
  await fake.change({ new_account_days: 1 });
  await fake.click("aside", "refresh", person);
  assert(!includes(words(fake.slots.aside), "New account"), `two days is not under one`);
  await fake.change({ new_account_days: 0 });
  await fake.click("aside", "refresh", person);
  assert(!includes(words(fake.slots.aside), "New account"));
  await fake.change({ new_account_days: 7, signals: false });
  await fake.click("aside", "refresh", person);
  assert(!includes(words(fake.slots.aside), "Signals"));
  fake.assert_clean();
});

test("a_timeout_counts_down_while_the_panel_is_open", async () => {
  const until = NOW + 2 * 3_600_000 + 3 * 60_000 + 10_000;
  let fake = await fake_with(KICK, { id: ADA, name: "Ada", roles: ["40"], server: SERVER, timed_out_until: until })
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  let shown = await open(fake);
  assert(includes(shown, "Timed Out · 2h 3m 10s left"), `${shown}`);
  assert(includes(stringify(fake.slots.aside), '"tone":"danger"'));
  assert.deepEqual(
    fake.called_with("timers.every"),
    [{ interval_ms: 1000, tag: "tick" }],
    `one timer, only while it's open`,
  );
  await fake.tick("tick");
  assert(includes(words(fake.slots.aside), "Timed Out"), `drawn again on a tick`);
  await fake.event("room_selected", "discord:99:1", null, false, real.room_view("discord:99:1", "other"));
  assert(fake.slots.aside == null, `another server's channel takes the panel away`);
  assert.deepEqual(size(fake.called_with("timers.cancel")), 1, `and the timer`);
  fake.assert_clean();
  // Counting down is a setting; the time is still shown once.
  fake = await fake_with(KICK, { id: ADA, name: "Ada", roles: [], server: SERVER, timed_out_until: until })
    .setting("live_timeout", false)
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  shown = await open(fake);
  assert(includes(shown, "Timed Out · 2h 3m 10s left"));
  assert(isEmpty(fake.called_with("timers.every")), `no countdown, no timer`);
  // The timeout line can go altogether.
  await fake.change({ timeout: false });
  await fake.click("aside", "refresh", ADA);
  assert(!includes(words(fake.slots.aside), "Timed Out"));
  fake.assert_clean();
  // A timeout already over isn't shown.
  fake = await fake_with(KICK, { id: ADA, name: "Ada", roles: [], server: SERVER, timed_out_until: NOW - 1000 })
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  assert(!includes(await open(fake), "Timed Out"));
  fake.assert_clean();
});

test("closing_the_panel_stops_the_countdown", async () => {
  const until = NOW + 600_000;
  const fake = await fake_with(KICK, { id: ADA, name: "Ada", roles: [], server: SERVER, timed_out_until: until })
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  await open(fake);
  assert.deepEqual(size(fake.called_with("timers.every")), 1);
  await fake.input({ kind: "dismissed", slot: "aside" });
  assert.deepEqual(fake.called_with("timers.cancel"), [{ tag: "tick" }]);
  await fake.tick("tick");
  fake.assert_clean();
});

test("every_permission_they_hold_is_on_its_own_page_with_what_gives_it", async () => {
  const fake = await moderator();
  await open(fake);
  await fake.click("aside", "perms", ADA);
  const page = structuredClone(fake.slots.aside);
  const shown = words(page);
  assert(includes(shown, "All Granted Permissions") && includes(shown, "Mod View · Ada L\\."), `${shown}`);
  const tree = stringify(page);
  // Kick comes from Mods alone; Send Messages only from @everyone.
  assert(
    includes(tree, "Kick, Approve, and Reject Members") && includes(tree, "Allows members to permanently ban"),
    `${tree}`,
  );
  assert(includes(tree, "Membership Permissions · Elevated · Moderator"), `${tree}`);
  assert(includes(tree, "Send Messages and Create Posts") && includes(tree, "@everyone"), `${tree}`);
  assert(includes(tree, "1 Role") && includes(tree, '"id":"back"'), `${tree}`);
  assert(!includes(tree, "Administrator"), `not an administrator: ${tree}`);
  await fake.click("aside", "back", ADA);
  assert(includes(words(fake.slots.aside), "Discord Join Date"), `Back returns to the panel`);
  assert.deepEqual(size(fake.called_with("people.profile")), 1, `going back asks nothing again`);
  fake.assert_clean();
});

test("an_administrator_holds_every_permission_and_every_role_is_named_for_it", async () => {
  const fake = await fake_with(ADMIN, { id: ADA, name: "Ada", roles: ["50", "40"], server: SERVER })
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  const shown = await open(fake);
  assert(
    includes(shown, "Administrator") && includes(shown, "Create Events"),
    `every mod permission is listed: ${shown}`,
  );
  await fake.click("aside", "perms", ADA);
  const tree = stringify(fake.slots.aside);
  assert(includes(tree, "Request to Speak") && includes(tree, "Use Soundboard"), `${tree}`);
  // Every role holding Administrator is named for each permission, highest first, @everyone last.
  assert(includes(tree, "Admin, Mods") && includes(tree, "Admin, @everyone"), `${tree}`);
  // 51 rows of permissions, each one list row.
  assert.deepEqual(occurrences(tree, '"kind":"item"').length, 51);
  fake.assert_clean();
});

test("each_section_is_a_setting", async () => {
  const fake = await moderator();
  const full = await open(fake);
  for (const [key, heading] of [
    ["activity", "Server activity"],
    ["mod_permissions", "Mod permissions"],
    ["roles", "Roles"],
    ["account", "Account"],
  ] as const) {
    await fake.change({ [key]: false });
    await fake.click("aside", "refresh", ADA);
    let shown = words(fake.slots.aside);
    assert(!caption(fake.slots.aside, heading), `${key} off: ${shown}`);
    assert(includes(shown, "Mod View") && size(shown) < size(full), `${key}`);
    await fake.change({ [key]: true });
  }
  // Without All granted permissions the row and the page go, the chips stay.
  await fake.change({ all_permissions: false });
  await fake.click("aside", "refresh", ADA);
  let shown = words(fake.slots.aside);
  assert(!includes(shown, "All Granted Permissions") && includes(shown, "Ban Members"), `${shown}`);
  await fake.change({ all_permissions: true, date_format: "iso" });
  await fake.click("aside", "refresh", ADA);
  shown = words(fake.slots.aside);
  assert(includes(shown, "2025-07-30") && includes(shown, "2025-09-15"), `${shown}`);
  await fake.change({ date_format: "mdy_long" });
  await fake.click("aside", "refresh", ADA);
  assert(includes(words(fake.slots.aside), "July 30, 2025"));
  fake.assert_clean();
});

test("without_server_activity_no_search_is_made", async () => {
  const fake = await fake_with(KICK, ada()).setting("activity", false).start();
  await open(fake);
  assert(isEmpty(fake.called_with("messages.search")), `the four searches are the setting's cost`);
  assert(!includes(words(fake.slots.aside), "Server activity"));
  fake.assert_clean();
});

test("the_buttons_copy_open_the_profile_and_ask_again", async () => {
  const fake = await moderator();
  await open(fake);
  await fake.click("aside", "copy_id", ADA);
  assert.deepEqual(must(fake.called_with("clipboard.write").at(-1)).text, "175928847299117063");
  assert(includes(must(fake.toasts.at(-1)), "Copied their ID"));
  await fake.click("aside", "copy_mention", ADA);
  assert.deepEqual(must(fake.called_with("clipboard.write").at(-1)).text, "<@175928847299117063>");
  fake.clear();
  await fake.click("aside", "refresh", ADA);
  assert.deepEqual(size(fake.called_with("people.profile")), 1);
  assert.deepEqual(size(fake.called_with("messages.search")), 1, `a refresh asks Discord again, once`);
  assert(Object.hasOwn(fake.slots, "aside"));
  await fake.click("aside", "profile", ADA);
  assert.deepEqual(fake.last("ui.open_profile"), { person: ADA, server: SERVER });
  assert(
    Object.hasOwn(fake.slots, "aside"),
    `the panel stays beside the channel while the profile opens over the window`,
  );
  assert(isEmpty(fake.called_with("messages.send")), `it sends nothing, ever`);
  fake.assert_clean();
});

test("a_late_answer_for_a_panel_that_was_replaced_is_ignored", async () => {
  const fake = await fake_with(KICK, ada()).start();
  await fake.click("menu.user", "open", ADA);
  await fake.click("menu.user", "open", "discord:222222222222222222");
  assert.deepEqual(size(fake.waiting("messages.search")), 2, `each panel asked its first count`);
  await fake.finish("messages.search", ok({ total: 99, hits: [], indexing: false }));
  assert(!includes(stringify(fake.slots.aside), '"text":"99"'), `the old panel's answer is dropped`);
  fake.assert_clean();
});

test("a_person_without_the_permission_gets_a_word_not_a_panel", async () => {
  // "Only where you can moderate" is on and the account can't: a stray click says why.
  const fake = await fake_with(VIEW, ada()).start();
  assert(!row_drawn(fake));
  await fake.click("menu.user", "open", ADA);
  assert(fake.slots.aside == null);
  const matchedToast = fake.toasts.at(-1);
  assert(
    matchedToast != null && includes(matchedToast, "needs a moderation permission"),
    `${inspect(fake.toasts)}`,
  );
  assert(isEmpty(fake.called_with("people.profile")));
  fake.assert_clean();
});

test("it_starts_with_no_settings_and_names_no_one_unasked", async () => {
  // The host answers every call `true` here, which is no room and no servers: nothing is drawn but the page.
  const fake = await new Builder("mod-view-lite").start();
  assert(!row_drawn(fake), `no room, no row`);
  assert(
    isEmpty(fake.called_with("messages.send")) &&
      isEmpty(fake.called_with("people.profile")) &&
      isEmpty(fake.called_with("messages.search")),
  );
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  fake.assert_clean();
});

// What the review's pictures draw: a timed-out, new account with moderation permissions, the panel and its second page.
test("drawings_for_the_review", async () => {
  const made = NOW - 3 * 86_400_000;
  const fake = await fake_with(KICK | BAN, {
    id: ADA,
    name: "Ada",
    display_name: "Ada L.",
    avatar: "https://cdn.discordapp.com/avatars/1/a.png",
    roles: ["10", "40", "30"],
    server: SERVER,
    timed_out_until: NOW + 2 * 3_600_000 + 185_000,
  })
    .answer("people.profile", () => {
      return ok({
        id: "175928847299117063",
        name: "Ada",
        username: "ada",
        created_ms: made,
        joined_ms: NOW - 86_400_000,
        role_names: ["Mods", "Helpers"],
        mutual_servers: [],
      });
    })
    .answer("messages.search", (payload) => search_answer(payload))
    .start();
  await fake.click("settings.page", "#opened", "");
  const shown = await open(fake);
  assert(includes(shown, "New account") && includes(shown, "Timed Out") && includes(shown, "Mods"), `${shown}`);
  fake.keep_drawings("mod-view-lite");
  await fake.click("aside", "perms", ADA);
  fake.keep_drawings("mod-view-lite-permissions");
  fake.assert_clean();
});

// ---- Moderating ----
const ME = "1000";
const OWNER = "999";
const MODS_BITS = (KICK | BAN | MANAGE_ROLES) + 2 ** 40;
function mod_roles() {
  return [
    { id: "50", name: "Admin", colour: 0xe74c3c, position: 3, permissions: stringify(ADMIN), managed: false },
    {
      id: "40",
      name: "Mods",
      colour: 0x2ecc71,
      position: 2,
      permissions: stringify(KICK | BAN | MANAGE_ROLES),
      managed: false,
    },
    { id: "30", name: "Helpers", position: 1, permissions: "0", managed: false },
    { id: "20", name: "Guests", position: 1, permissions: "0", managed: false },
    { id: "15", name: "Booster", position: 1, permissions: "0", managed: true },
    { id: "10", name: "@everyone", position: 0, permissions: stringify(VIEW | SEND), managed: false },
  ];
}

// The account (a Mod) moderating `target`'s roles, in a server `owner` owns.
function moderating(bits, target_roles, owner, timed_out) {
  const target = target_roles.map((r) => stringify(r));

  return fake_with(bits, ada())
    .answer("account.me", () => ok({ id: ME, name: "Me" }))
    .answer("servers.details", () => {
      return ok({ roles: mod_roles(), emojis: [], stickers: [], permissions: stringify(bits), owner: owner });
    })
    .answer("people.member", (payload) => {
      return payload?.person === ME
        ? ok({ id: ME, name: "Me", roles: ["10", "40"], server: SERVER })
        : (() => {
            const member: Record<string, any> = {
              id: ADA,
              name: "Ada",
              display_name: "Ada L.",
              roles: target,
              server: SERVER,
            };
            {
              const until = timed_out;
              if (until != null) {
                member.timed_out_until = until;
              }
            }
            return ok(member);
          })();
    })
    .answer("messages.search", (payload) => search_answer(payload));
}

function ids(tree) {
  return stringify(tree);
}

function panel(fake: Fake) {
  return ids(fake.slots.aside);
}

test("the_panel_is_beside_the_channel_and_its_buttons_follow_what_the_account_may_do", async () => {
  let fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  let tree = panel(fake);
  // Kick, Ban, Timeout, six one-click times, an x on a role below theirs, an Add row for a free one.
  for (const id of ["profile", "kick", "ban", "timeout", "quick:0", "quick:5", "rm:30", "add:20"]) {
    assert(includes(tree, `\"id\":\"${id}\"`), `${id}: ${tree}`);
  }
  for (const words of ["60s", "5m", "10m", "1h", "1d", "1w", "Time out for", "Add Guests"]) {
    assert(includes(tree, words), `${words}: ${tree}`);
  }
  // Not above the account's rank, not managed: Admin and Mods can't be given, nor Booster.
  assert(!includes(tree, "add:50") && !includes(tree, "add:40") && !includes(tree, "add:15"), `${tree}`);
  assert(fake.slots.dialog == null, `no dialog until a button`);
  assert(isEmpty(fake.api.moderated), `opening acts on nobody`);
  fake.assert_clean();
  // Without Ban and Time Out Members, there are no such buttons; without Manage Roles, no role edits.
  fake = await moderating(KICK, ["10", "30"], OWNER, null).start();
  await open(fake);
  tree = panel(fake);
  assert(
    includes(tree, '"id":"kick"') &&
      !includes(tree, '"id":"ban"') &&
      !includes(tree, '"id":"timeout"') &&
      !includes(tree, "rm:30"),
    `${tree}`,
  );
  fake.assert_clean();
  // Someone at or above the account's rank: nothing to do to them.
  fake = await moderating(MODS_BITS, ["10", "40"], OWNER, null).start();
  await open(fake);
  tree = panel(fake);
  assert(
    !includes(tree, '"id":"kick"') &&
      !includes(tree, '"id":"ban"') &&
      !includes(tree, '"id":"timeout"') &&
      !includes(tree, "rm:"),
    `${tree}`,
  );
  assert(includes(tree, '"id":"profile"'), `their profile is still one click away`);
  fake.assert_clean();
  // The Moderation buttons setting turns every act off; the panel only reads.
  fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).setting("actions", false).start();
  await open(fake);
  tree = panel(fake);
  for (const id of ["kick", "ban", "timeout", "quick:0", "rm:30", "add:20"]) {
    assert(!includes(tree, `\"id\":\"${id}\"`), `${id}: ${tree}`);
  }
  fake.assert_clean();
});

test("kick_asks_first_then_calls_discord_with_the_reason_and_closes_the_panel", async () => {
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "kick", ADA);
  const dialog = structuredClone(fake.slots.dialog);
  const shown = words(dialog);
  assert(
    includes(shown, "Kick Ada L.?") &&
      includes(shown, "can join again with a new invite. The reason goes in the server's audit log."),
    `${shown}`,
  );
  const tree = stringify(dialog);
  assert(
    includes(tree, "Reason (optional)") &&
      includes(tree, '"id":"confirm"') &&
      includes(tree, '"id":"cancel"') &&
      includes(tree, '"variant":"danger"'),
    `${tree}`,
  );
  assert(isEmpty(fake.api.moderated), `the dialog acts on nobody`);
  // Cancel does nothing.
  await fake.click("dialog", "cancel", ADA);
  assert(fake.slots.dialog == null && isEmpty(fake.api.moderated));
  await fake.click("aside", "kick", ADA);
  await fake.set_widget("dialog", "reason", "spam links", ADA);
  assert(isEmpty(fake.api.moderated));
  await fake.click("dialog", "confirm", ADA);
  assert(fake.slots.dialog == null, `the dialog goes on confirm`);
  assert.deepEqual(fake.api.moderated, [
    { server: SERVER, person: "175928847299117063", action: "kick", reason: "spam links" },
  ]);
  // Discord answers later; then the person is told and the panel, about someone no longer there, goes.
  assert(isEmpty(fake.toasts), `nothing is claimed before Discord answers`);
  await fake.finish("discord.moderate", ok(true));
  const matchedToast2 = fake.toasts.at(-1);
  assert(matchedToast2 != null && includes(matchedToast2, "Kicked Ada L."), `${inspect(fake.toasts)}`);
  assert(fake.slots.aside == null, `the panel closes after a kick`);
  fake.assert_clean();
});

test("ban_offers_discords_message_history_and_defaults_to_deleting_none", async () => {
  let fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "ban", ADA);
  const tree = stringify(fake.slots.dialog);
  for (const want of [
    "Ban Ada L.?",
    "can't join again until unbanned",
    "DELETE THEIR MESSAGES FROM",
    "Don't delete any",
    "The last hour",
    "The last 6 hours",
    "The last 12 hours",
    "The last 24 hours",
    "The last 3 days",
    "The last 7 days",
    "Reason (optional)",
  ]) {
    assert(includes(tree, want), `${want}: ${tree}`);
  }
  await fake.click("dialog", "confirm", ADA);
  assert.deepEqual(fake.api.moderated, [
    { server: SERVER, person: "175928847299117063", action: "ban", delete_seconds: 0 },
  ]);
  await fake.finish("discord.moderate", ok(true));
  const matchedToast3 = fake.toasts.at(-1);
  assert(matchedToast3 != null && includes(matchedToast3, "Banned Ada L."));
  assert(fake.slots.aside == null);
  fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "ban", ADA);
  await fake.set_widget("dialog", "choice", "The last 3 days", ADA);
  await fake.set_widget("dialog", "reason", "raid", ADA);
  await fake.click("dialog", "confirm", ADA);
  assert.deepEqual(fake.api.moderated, [
    { server: SERVER, person: "175928847299117063", action: "ban", delete_seconds: 259_200, reason: "raid" },
  ]);
  fake.assert_clean();
});

test("timeout_asks_for_a_duration_and_the_panel_counts_it_down_once_discord_agrees", async () => {
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "timeout", ADA);
  const tree = stringify(fake.slots.dialog);
  for (const want of [
    "Time out Ada L.",
    "can read the server but can't send messages, react, or join voice",
    "DURATION",
    "60 seconds",
    "5 minutes",
    "10 minutes",
    "1 hour",
    "1 day",
    "1 week",
  ]) {
    assert(includes(tree, want), `${want}: ${tree}`);
  }
  await fake.set_widget("dialog", "choice", "1 week", ADA);
  await fake.set_widget("dialog", "reason", "cooling off", ADA);
  await fake.click("dialog", "confirm", ADA);
  assert.deepEqual(fake.api.moderated, [
    { server: SERVER, person: "175928847299117063", action: "timeout", minutes: 10_080, reason: "cooling off" },
  ]);
  assert(!includes(words(fake.slots.aside), "Timed Out"), `not before Discord says yes`);
  await fake.finish("discord.moderate", ok(true));
  let shown = words(fake.slots.aside);
  assert(includes(shown, "Timed Out · 7d 0h 0m 0s") && includes(shown, "Remove"), `${shown}`);
  const matchedToast4 = fake.toasts.at(-1);
  assert(
    matchedToast4 != null && includes(matchedToast4, "Timed out Ada L. for 1 week"),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(size(fake.called_with("timers.every")), 1, `the countdown starts`);
  assert(Object.hasOwn(fake.slots, "aside"));
  // Remove ends it, without a question.
  await fake.click("aside", "end_timeout", ADA);
  assert.deepEqual(must(fake.api.moderated.at(-1)), {
    server: SERVER,
    person: "175928847299117063",
    action: "end_timeout",
  });
  await fake.finish("discord.moderate", ok(true));
  shown = words(fake.slots.aside);
  assert(!includes(shown, "Timed Out") && includes(shown, "Timeout"), `${shown}`);
  assert.deepEqual(size(fake.called_with("timers.cancel")), 1);
  fake.assert_clean();
});

test("a_timed_out_member_shows_remove_and_no_new_timeout", async () => {
  const until = NOW + 600_000;
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, until).start();
  await open(fake);
  const tree = panel(fake);
  assert(includes(tree, "Timed Out · 10m 0s left") && includes(tree, '"id":"end_timeout"'), `${tree}`);
  assert(!includes(tree, '"id":"timeout"') && !includes(tree, "quick:0"), `${tree}`);
  fake.assert_clean();
});

test("the_quick_timeouts_act_at_once_for_each_time", async () => {
  let fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  for (const [at, minutes] of [
    [0, 1],
    [1, 5],
    [2, 10],
    [3, 60],
    [4, 1440],
    [5, 10_080],
  ] as const) {
    await fake.click("aside", `quick:${at}`, ADA);
    assert(fake.slots.dialog == null, `one click, no question`);
    assert.deepEqual(must(fake.api.moderated.at(-1)), {
      server: SERVER,
      person: "175928847299117063",
      action: "timeout",
      minutes: minutes,
    });
    // Refused each time here: the panel keeps asking for the next.
    await fake.finish("discord.moderate", { error: { message: "Missing Permissions" } });
  }
  assert.deepEqual(size(fake.api.moderated), 6);
  fake.assert_clean();
  // The setting takes the buttons away.
  fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).setting("quick_timeouts", false).start();
  await open(fake);
  const tree = panel(fake);
  assert(includes(tree, '"id":"timeout"') && !includes(tree, "quick:0") && !includes(tree, "Time out for"), `${tree}`);
  fake.assert_clean();
});

test("a_refusal_is_discords_own_sentence_and_changes_nothing", async () => {
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  const before = panel(fake);
  await fake.click("aside", "quick:2", ADA);
  await fake.finish("discord.moderate", { error: { message: "Missing Permissions" } });
  const matchedToast5 = fake.toasts.at(-1);
  assert(matchedToast5 != null && includes(matchedToast5, "Missing Permissions"), `${inspect(fake.toasts)}`);
  assert.deepEqual(panel(fake), before, `nothing was done, nothing is shown as done`);
  fake.assert_clean();
});

test("roles_are_taken_and_given_at_once_and_shown_as_changed_when_discord_agrees", async () => {
  let fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "rm:30", ADA);
  assert(fake.slots.dialog == null);
  assert.deepEqual(must(fake.api.moderated.at(-1)), {
    server: SERVER,
    person: "175928847299117063",
    action: "remove_role",
    role: "30",
  });
  await fake.finish("discord.moderate", ok(true));
  let tree = panel(fake);
  assert(!includes(tree, "rm:30") && includes(tree, "add:30") && includes(tree, "No Roles"), `${tree}`);
  const matchedToast6 = fake.toasts.at(-1);
  assert(
    matchedToast6 != null && includes(matchedToast6, "Took Helpers from Ada L."),
    `${inspect(fake.toasts)}`,
  );
  await fake.click("aside", "add:20", ADA);
  assert.deepEqual(must(fake.api.moderated.at(-1)), {
    server: SERVER,
    person: "175928847299117063",
    action: "add_role",
    role: "20",
  });
  await fake.finish("discord.moderate", ok(true));
  tree = panel(fake);
  assert(includes(tree, "rm:20") && !includes(tree, "add:20"), `${tree}`);
  const matchedToast7 = fake.toasts.at(-1);
  assert(matchedToast7 != null && includes(matchedToast7, "Gave Ada L. Guests"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
  // Role edits are their own setting.
  fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).setting("role_edits", false).start();
  await open(fake);
  tree = panel(fake);
  assert(
    !includes(tree, "rm:") && !includes(tree, "add:") && includes(tree, "Helpers") && includes(tree, '"id":"kick"'),
    `${tree}`,
  );
  fake.assert_clean();
});

test("the_owner_wears_a_crown_holds_everything_and_cannot_be_moderated", async () => {
  const fake = await moderating(MODS_BITS, ["10"], ADA.replace(/^discord:/, ""), null).start();
  await open(fake);
  const tree = panel(fake);
  assert(includes(tree, "Server Owner") && includes(tree, '"icon":"crown"'), `${tree}`);
  assert(
    includes(tree, "Administrator") && includes(tree, "Ban Members"),
    `every mod permission, from owning the server: ${tree}`,
  );
  for (const id of ["kick", "ban", "timeout", "quick:0", "rm:", "add:"]) {
    assert(!includes(tree, `\"id\":\"${id}`), `${id}: ${tree}`);
  }
  await fake.click("aside", "perms", ADA);
  const page = panel(fake);
  assert(includes(page, "Server Owner") && occurrences(page, '"kind":"item"').length >= 51, `${page}`);
  fake.assert_clean();
});

test("the_server_owner_account_may_moderate_anyone_below_the_owner", async () => {
  // The account owns the server: ranks don't matter, and its own roles are not needed.
  const fake = await moderating(ADMIN, ["10", "40", "50"], ME, null)
    .answer("people.member", (payload) => {
      return payload?.person === ME ? ok(null) : ok({ id: ADA, name: "Ada", roles: ["10", "50"], server: SERVER });
    })
    .start();
  await open(fake);
  const tree = panel(fake);
  assert(includes(tree, '"id":"kick"') && includes(tree, '"id":"ban"') && includes(tree, "rm:50"), `${tree}`);
  // An administrator can't be timed out.
  assert(!includes(tree, '"id":"timeout"'), `${tree}`);
  fake.assert_clean();
});

test("a_channels_overwrites_are_on_the_permissions_page_and_cost_one_local_read", async () => {
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null)
    .room_overwrites(
      [
        { id: SERVER, kind: "role", allow: "0", deny: stringify(SEND) },
        { id: "30", kind: "role", allow: stringify(1 << 38), deny: "0" },
      ],
      "0",
      false,
    )
    .start();
  await open(fake);
  assert(isEmpty(fake.called_with("rooms.overwrites")), `nothing is read until the page opens`);
  await fake.click("aside", "perms", ADA);
  assert.deepEqual(fake.called_with("rooms.overwrites"), [{ room: ROOM }]);
  const shown = words(fake.slots.aside);
  assert(
    includes(shown, "In #general") &&
      includes(shown, "Denied here") &&
      includes(shown, "Allowed here") &&
      includes(shown, "In the server"),
    `${shown}`,
  );
  assert(includes(shown, "Send Messages and Create Posts"), `${shown}`);
  await fake.click("aside", "back", ADA);
  await fake.change({ channel_access: false });
  fake.clear();
  await fake.click("aside", "perms", ADA);
  assert(isEmpty(fake.called_with("rooms.overwrites")) && !includes(words(fake.slots.aside), "In #general"));
  fake.assert_clean();
});

test("closing_the_panel_or_leaving_the_server_takes_a_dialog_with_it", async () => {
  const fake = await moderating(MODS_BITS, ["10", "30"], OWNER, null).start();
  await open(fake);
  await fake.click("aside", "ban", ADA);
  assert(Object.hasOwn(fake.slots, "dialog"));
  await fake.input({ kind: "dismissed", slot: "aside" });
  assert(fake.slots.dialog == null, `a confirmation for a closed panel can't be pressed`);
  fake.assert_clean();
});
