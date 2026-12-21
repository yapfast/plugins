import { Builder, denied, includes, isEmpty, occurrences, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Friend Invites in the helper: the list on the page and in the dialog, Create, Copy and Revoke all, the three commands,
// every setting, and quiet failures.
function two() {
  return [
    { code: "abcDEF", expires_at: "2099-01-01T00:00:00+00:00", uses: 1, max_uses: 5 },
    { code: "zzz-1", expires_at: null, uses: 0, max_uses: 0 },
  ];
}

function start() {
  return new Builder("friend-invites")
    .answer("friends.invites", () => ok(two()))
    .answer("friends.invite_create", () =>
      ok({ code: "newone", expires_at: "2099-01-02T00:00:00Z", uses: 0, max_uses: 1 }),
    )
    .answer("friends.invites_revoke", () => ok(true))
    .answer("clipboard.write", () => ok(true))
    .answer("app.locale", () => ok({ utc_offset_minutes: 0 }));
}

test("starts_with_no_settings_and_asks_nothing", async () => {
  const fake = await new Builder("friend-invites").start();
  assert(isEmpty(fake.called_with("friends.invites")), `nothing is asked of Discord until the page is opened`);
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Friend codes") && includes(page, "Create"), `${page}`);
  const add = words(fake.slots["friends.add"]);
  assert(includes(add, "Friend Codes") && includes(add, "Press Refresh") && includes(add, "Create"), `${add}`);
  fake.assert_clean();
});

test("opening_the_page_lists_the_codes", async () => {
  const fake = await start().start();
  await fake.click("settings.page", "#opened", "");
  assert.deepEqual(size(fake.called_with("friends.invites")), 1);
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Friend codes \u{b7} 2"), `${page}`);
  assert(includes(page, "https://discord.gg/abcDEF") && includes(page, "https://discord.gg/zzz-1"), `${page}`);
  assert(
    includes(page, "Never expires") &&
      includes(page, "Expires in") &&
      includes(page, "Used 1/5") &&
      includes(page, "Used 0"),
    `${page}`,
  );
  assert(includes(page, "Copy") && includes(page, "Revoke all") && includes(page, "Refresh"), `${page}`);
  fake.keep_drawings("friend-invites");
  fake.assert_clean();
});

test("an_empty_list_says_so", async () => {
  const fake = await new Builder("friend-invites").answer("friends.invites", () => ok([])).start();
  await fake.click("settings.page", "#opened", "");
  assert(includes(words(fake.slots["settings.page"]), "You don't have any friend codes yet"));
  fake.assert_clean();
});

test("create_adds_a_code_toasts_and_copies", async () => {
  const fake = await start().start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "create", "");
  assert.deepEqual(size(fake.called_with("friends.invite_create")), 1);
  assert(
    fake.toasts.some((t) => includes(t, "https://discord.gg/newone")),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(fake.last("clipboard.write").text, "https://discord.gg/newone");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Friend codes \u{b7} 3") && includes(page, "NEW"), `${page}`);
  fake.assert_clean();
});

test("settings_change_the_links_and_the_copy", async () => {
  const fake = await start().setting("link_form", "short").setting("copy_new", false).start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "discord.gg/abcDEF") && !includes(page, "https://"), `${page}`);
  await fake.click("settings.page", "create", "");
  assert(isEmpty(fake.called_with("clipboard.write")), `copy_new off copies nothing`);
  assert(
    fake.toasts.some((t) => t === "Friend code made: discord.gg/newone"),
    `${inspect(fake.toasts)}`,
  );
  await fake.change({ link_form: "code", show_uses: false, time_style: "exact", clock: "12h" });
  await fake.click("settings.page", "refresh", "");
  await fake.click("settings.page", "copy.abcDEF", "");
  assert.deepEqual(fake.last("clipboard.write").text, "abcDEF");
  fake.assert_clean();
});

test("the_other_settings_show", async () => {
  const fake = await start().setting("show_uses", false).setting("time_style", "exact").setting("clock", "12h").start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(!includes(page, "Used"), `${page}`);
  assert(includes(page, "Expires Jan 1, 2099, 12:00:00 AM"), `${page}`);
  fake.assert_clean();
});

test("copy_a_row", async () => {
  const fake = await start().start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "copy.zzz-1", "");
  assert.deepEqual(fake.last("clipboard.write").text, "https://discord.gg/zzz-1");
  assert(fake.toasts.some((t) => includes(t, "copied")));
  await fake.click("settings.page", "copy.bad id", "");
  assert.deepEqual(size(fake.called_with("clipboard.write")), 1, `a code Discord could not have made is not copied`);
  fake.assert_clean();
});

test("revoke_all_asks_first_and_then_clears", async () => {
  const fake = await start().start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "revoke", "");
  assert(isEmpty(fake.called_with("friends.invites_revoke")));
  assert(includes(words(fake.slots.dialog), "Revoke all friend codes?"));
  await fake.click("dialog", "keep", "");
  assert(isEmpty(fake.called_with("friends.invites_revoke")));
  await fake.click("settings.page", "revoke", "");
  await fake.click("dialog", "revoke_yes", "");
  assert.deepEqual(size(fake.called_with("friends.invites_revoke")), 1);
  assert(
    fake.toasts.some((t) => t === "All friend invites have been revoked."),
    `${inspect(fake.toasts)}`,
  );
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Friend codes \u{b7} 0") && includes(page, "You don't have any"), `${page}`);
  fake.assert_clean();
});

test("revoke_without_the_question", async () => {
  const fake = await start().setting("confirm_revoke", false).start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "revoke", "");
  assert.deepEqual(size(fake.called_with("friends.invites_revoke")), 1);
  fake.assert_clean();
});

test("the_command_revokes_at_once_when_the_question_is_off", async () => {
  const fake = await start().setting("confirm_revoke", false).start();
  await fake.command("revoke-friend-invites", {});
  assert.deepEqual(size(fake.called_with("friends.invites_revoke")), 1);
  fake.assert_clean();
});

test("the_commands", async () => {
  const fake = await start().start();
  await fake.command("view-friend-invites", {});
  assert.deepEqual(size(fake.called_with("friends.invites")), 1);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Friend codes") && includes(dialog, "https://discord.gg/abcDEF"), `${dialog}`);
  await fake.command("create-friend-invite", {});
  assert(fake.toasts.some((t) => includes(t, "newone")));
  assert(includes(words(fake.slots.dialog), "newone"), `an open list shows the new code`);
  assert.deepEqual(
    occurrences(words(fake.slots.dialog), "Friend codes").length,
    1,
    `the dialog names itself once: ${words(fake.slots.dialog)}`,
  );
  await fake.command("revoke-friend-invites", {});
  assert(isEmpty(fake.called_with("friends.invites_revoke")), `the command asks first while the setting is on`);
  assert(includes(words(fake.slots.dialog), "Revoke all friend codes?"));
  await fake.click("dialog", "revoke_yes", "");
  assert.deepEqual(size(fake.called_with("friends.invites_revoke")), 1);
  assert(includes(words(fake.slots.dialog), "You don't have any"));
  fake.assert_clean();
});

test("waiting_answers_arrive_later", async () => {
  const fake = await new Builder("friend-invites").start();
  await fake.command("view-friend-invites", {});
  assert(includes(words(fake.slots.dialog), "Loading"));
  await fake.finish("friends.invites", ok(two()));
  assert(includes(words(fake.slots.dialog), "abcDEF"));
  await fake.command("create-friend-invite", {});
  await fake.finish("friends.invite_create", ok({ code: "later1", expires_at: null, uses: 0, max_uses: 0 }));
  assert(fake.toasts.some((t) => includes(t, "later1")));
  fake.assert_clean();
});

test("failures_are_quiet_but_said", async () => {
  const fake = await new Builder("friend-invites")
    .setting("confirm_revoke", false)
    .answer("friends.invites", () => denied("no"))
    .answer("friends.invite_create", () => denied("a click is needed"))
    .answer("friends.invites_revoke", () => denied("a click is needed"))
    .start();
  await fake.click("settings.page", "#opened", "");
  assert(includes(words(fake.slots["settings.page"]), "hasn't been allowed"));
  await fake.command("create-friend-invite", {});
  assert(
    fake.toasts.some((t) => t.startsWith("Couldn't make a friend code")),
    `${inspect(fake.toasts)}`,
  );
  await fake.command("revoke-friend-invites", {});
  assert(
    fake.toasts.some((t) => t.startsWith("Couldn't revoke")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("refresh_is_gentle", async () => {
  const fake = await start().start();
  await fake.click("settings.page", "#opened", "");
  await fake.click("settings.page", "refresh", "");
  assert.deepEqual(size(fake.called_with("friends.invites")), 1, `a second look inside the gap asks nothing`);
});

test("the_add_friend_page_lists_the_codes_after_refresh", async () => {
  const fake = await start().start();
  await fake.click("friends.add", "refresh", "");
  assert.deepEqual(size(fake.called_with("friends.invites")), 1);
  const add = words(fake.slots["friends.add"]);
  assert(includes(add, "https://discord.gg/abcDEF") && includes(add, "Revoke all") && includes(add, "Copy"), `${add}`);
  await fake.click("friends.add", "copy.abcDEF", "");
  assert.deepEqual(fake.last("clipboard.write").text, "https://discord.gg/abcDEF");
  fake.assert_clean();
});
