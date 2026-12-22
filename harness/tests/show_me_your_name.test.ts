import {
  Builder,
  asObject,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Show Me Your Name in the helper: the name Yapfast shows is made from the
// names the plugin knows, the settings change it, and nothing else is asked.
const ADA = "111111111111111111";
const BO = "222222222222222222";
const SERVER = "999999999999999999";
// Gives `person` the custom nickname `nickname` through their menu.
async function nickname(fake: Fake, person, nickname) {
  await fake.menu("nickname", person);
  await fake.set_widget("dialog", "name", nickname, "");
  await fake.click("dialog", "save", "");
}

function name(answer) {
  return asString(answer?.display_name) ?? "";
}

test("starts_with_no_settings_and_changes_nothing_alone", async () => {
  const fake = await new Builder("show-me-your-name").start();
  const page = words(fake.slots["settings.page"]);
  for (const part of ["Format", "Preview", "Where it shows", "Whose names", "Streamer mode", "Custom nicknames"]) {
    assert(includes(page, part), `${part}: ${page}`);
  }
  // The sample: nickname, [display name], (@username), in the default format.
  assert(includes(page, "Ada [Ada Lovelace] (@ada_l)"), `${page}`);
  // Yapfast's own name, the username and the display name are one name: no change.
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  assert((await fake.identity(ADA, null, "Ada")) == null);
  assert(
    fake.calls.every((call) => !call.method.startsWith("people.")),
    `nothing asked: ${inspect(fake.methods())}`,
  );
  fake.assert_clean();
});

test("a_custom_nickname_is_shown_with_the_username_after_it", async () => {
  const fake = await new Builder("show-me-your-name")
    .answer("people.get", () =>
      ok({ id: ADA, name: "Ada", display_name: "ada", avatar: "https://cdn.discordapp.com/avatars/a.png" }),
    )
    .start();
  await fake.menu("nickname", ADA);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "SMYN Nickname") && includes(dialog, "{custom}") && includes(dialog, "Reset SMYN nickname"),
    `${dialog}`,
  );
  await fake.set_widget("dialog", "name", "  Boss ", "");
  fake.keep_drawings("show-me-your-name-dialog");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.names?.[ADA], "Boss");
  assert(!Object.hasOwn(fake.slots, "dialog"), `the window closes`);
  assert(
    fake.toasts.some((toast) => includes(toast, "Saved your nickname for Ada")),
    `${inspect(fake.toasts)}`,
  );
  assert(!isEmpty(fake.called_with("identity.refresh")), `everyone is asked again`);
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Custom nicknames \u{b7} 1") &&
      includes(page, "Boss") &&
      includes(page, '"Edit"') &&
      includes(page, '"Remove"'),
    `${page}`,
  );
  fake.keep_drawings("show-me-your-name-page");
  const answer = await fake.identity(ADA, SERVER, "Ada");
  assert.deepEqual(name(answer), "Boss (@Ada)");
  assert.deepEqual(answer?.places, ["message", "mention", "member_list", "voice", "typing", "profile"]);
  assert((await fake.identity(BO, SERVER, "Bo")) == null, `others stay as they are`);
  // Reset takes it back.
  await fake.menu("nickname", ADA);
  await fake.click("dialog", "reset", "");
  assert(isEmpty(must(asObject(fake.storage.names))));
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  assert(includes(words(fake.slots["settings.page"]), "Nobody yet"));
  fake.assert_clean();
});

test("the_format_the_separator_and_the_template_change_the_name", async () => {
  const fake = await new Builder("show-me-your-name").stored("names", { [ADA]: "Boss" }).start();
  const show = async (fake) => name(await fake.identity(ADA, SERVER, "Ada"));
  assert.deepEqual(await show(fake), "Boss (@Ada)");
  for (const [format, wanted] of [
    ["user_nick", "Ada (Boss)"],
    ["nick_user", "Boss (Ada)"],
    ["nick_at_user", "Boss (@Ada)"],
    ["nick", "Boss"],
  ] as const) {
    await fake.change({ format: format });
    assert.deepEqual(await show(fake), wanted, `${format}`);
  }
  // The username alone is Yapfast's own name here: nothing to change.
  await fake.change({ format: "user" });
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  // Equicord's template, as typed.
  await fake.change({ format: "custom", template: "{custom} |{user}" });
  assert.deepEqual(await show(fake), "Boss |Ada");
  // One that isn't valid falls back on the default, and the page says so.
  await fake.change({ template: "{boss} nobody" });
  assert.deepEqual(await show(fake), "Boss (@Ada)");
  assert(includes(words(fake.slots["settings.page"]), "isn't a name"), `${words(fake.slots["settings.page"])}`);
  await fake.change({ format: "everything" });
  // Separators.
  for (const [separator, wanted] of [
    ["none", "Boss(@Ada)"],
    ["dot", "Boss \u{b7} (@Ada)"],
    ["bar", "Boss | (@Ada)"],
    ["comma", "Boss, (@Ada)"],
  ] as const) {
    await fake.change({ separator: separator });
    assert.deepEqual(await show(fake), wanted, `${separator}`);
  }
  await fake.change({ separator: "custom", separator_text: " ~ " });
  assert.deepEqual(await show(fake), "Boss ~ (@Ada)");
  await fake.change({ separator: "space" });
  // Repeated names: kept when asked, left out otherwise.
  await fake.change({ remove_duplicates: false });
  assert.deepEqual(await show(fake), "Boss [Ada] (@Ada)");
  await fake.change({ remove_duplicates: true });
  assert.deepEqual(await show(fake), "Boss (@Ada)");
  assert(!isEmpty(fake.called_with("identity.refresh")), `a changed setting asks again`);
  fake.assert_clean();
});

test("it_shows_only_where_it_is_switched_on", async () => {
  const fake = await new Builder("show-me-your-name").stored("names", { [ADA]: "Boss" }).start();
  await fake.change({ messages: false, voice: false });
  assert.deepEqual((await fake.identity(ADA, SERVER, "Ada"))?.places, ["mention", "member_list", "typing", "profile"]);
  await fake.change({ mentions: false, member_list: false, typing: false, profiles: false });
  assert((await fake.identity(ADA, SERVER, "Ada")) == null, `no place, no answer`);
  await fake.change({ messages: true });
  assert.deepEqual((await fake.identity(ADA, null, "Ada"))?.places, ["message"]);
  fake.assert_clean();
});

test("people_can_be_left_out_and_nicknames_kept_to_dms", async () => {
  const fake = await new Builder("show-me-your-name").stored("names", { [ADA]: "Boss", [BO]: "Bobby" }).start();
  await fake.change({ skip_people: [ADA] });
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  assert.deepEqual(name(await fake.identity(BO, SERVER, "Bo")), "Bobby (@Bo)");
  await fake.change({ skip_people: [], custom_only_dms: true });
  // In a server the nickname isn't used; in a DM it is.
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  assert.deepEqual(name(await fake.identity(ADA, null, "Ada")), "Boss (@Ada)");
  fake.assert_clean();
});

test("streamer_mode_cuts_the_names", async () => {
  const fake = await new Builder("show-me-your-name").stored("names", { [ADA]: "Boss" }).start();
  await fake.change({ streamer: "usernames" });
  assert.deepEqual(name(await fake.identity(ADA, SERVER, "Ada")), "Boss (@A...)");
  await fake.change({ streamer: "all" });
  assert.deepEqual(name(await fake.identity(ADA, SERVER, "Ada")), "B... (@A...)");
  await fake.change({ streamer: "off" });
  assert.deepEqual(name(await fake.identity(ADA, SERVER, "Ada")), "Boss (@Ada)");
  fake.assert_clean();
});

test("a_name_longer_than_yapfast_takes_is_cut", async () => {
  const long = "x".repeat(40);
  const fake = await new Builder("show-me-your-name").stored("names", { [ADA]: long }).start();
  await fake.change({ format: "custom", template: "{custom} [{custom}] ({user})" });
  const shown = await fake.identity(ADA, SERVER, "Ada");
  assert(Array.from(must(asString(shown.display_name))).length <= 64, `${shown}`);
  fake.assert_clean();
});

test("tell_nicknames_from_display_names_asks_once_per_person_and_server", async () => {
  const fake = await new Builder("show-me-your-name")
    .answer("people.profile", (payload) => pending(stringify(payload)))
    .start();
  // Off by default: the profile isn't fetched.
  await fake.identity(ADA, SERVER, "Addie");
  assert(isEmpty(fake.called_with("people.profile")));
  await fake.change({ split_names: true });
  const first = await fake.identity(ADA, SERVER, "Addie");
  assert.deepEqual(name(first), "", `until the profile answers`);
  await fake.identity(ADA, SERVER, "Addie");
  assert.deepEqual(size(fake.called_with("people.profile")), 1, `once`);
  assert.deepEqual(fake.last("people.profile"), { person: ADA, server: SERVER });
  // A DM has no server nickname: not asked.
  await fake.identity(BO, null, "Bo");
  assert.deepEqual(size(fake.called_with("people.profile")), 1);
  fake.clear();
  await fake.finish(
    "people.profile",
    ok({
      id: ADA,
      name: "Ada Lovelace",
      username: "ada_l",
      mutual_servers: [
        { id: "1", nick: "Other" },
        { id: SERVER, nick: "Addie" },
      ],
    }),
  );
  assert(
    fake.called_with("identity.refresh").some((call) => call.person === ADA),
    `${inspect(fake.methods())}`,
  );
  // Yapfast's name is the username here (the harness sends it as both).
  const split = await fake.identity(ADA, SERVER, "ada_l");
  assert.deepEqual(name(split), "Addie [Ada Lovelace] (@ada_l)");
  fake.assert_clean();
});

test("a_missing_username_is_found_once_from_the_member_list_then_one_by_one", async () => {
  const fake = await new Builder("show-me-your-name")
    .answer("people.members", () => pending("members"))
    .answer("people.get", (payload) => pending(stringify(payload)))
    .stored("names", {})
    .start();
  // An author with no name and no username yet: nothing to say.
  assert((await fake.identity(ADA, SERVER, "")) == null);
  assert.deepEqual(size(fake.called_with("people.members")), 1);
  // More questions in a hurry don't ask again.
  assert((await fake.identity(BO, SERVER, "")) == null);
  assert.deepEqual(size(fake.called_with("people.members")), 1, `once per 25 questions`);
  fake.clear();
  await fake.finish("people.members", ok([{ id: ADA, name: "Ada", display_name: "ada_l", roles: [] }]));
  // Ada's username is known; Bo, who isn't listed, is asked about alone.
  assert(
    fake.called_with("identity.refresh").some((call) => call.person == null),
    `${inspect(fake.methods())}`,
  );
  assert.deepEqual(fake.called_with("people.get"), [{ person: BO }]);
  assert.deepEqual(name(await fake.identity(ADA, SERVER, "")), "ada_l");
  // A friend outside the list: people.get's display name is the nickname.
  fake.clear();
  await fake.finish("people.get", ok({ id: BO, name: "Bo", display_name: "Bobby", own: false }));
  assert(fake.called_with("identity.refresh").some((call) => call.person === BO));
  assert.deepEqual(name(await fake.identity(BO, null, "")), "Bobby");
  await fake.change({ friend_only_dms: true });
  assert.deepEqual(name(await fake.identity(BO, null, "")), "Bobby", `in a DM`);
  assert((await fake.identity(BO, SERVER, "")) == null, `not in a server`);
  fake.assert_clean();
});

test("a_failed_lookup_is_quiet", async () => {
  const fake = await new Builder("show-me-your-name")
    .answer("people.members", () => ({ error: { message: "no member list is open" } }))
    .start();
  assert((await fake.identity(ADA, SERVER, "")) == null);
  assert((await fake.identity(ADA, SERVER, "Ada")) == null);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  fake.assert_clean();
});

test("the_page_picks_people_by_name_and_removes_their_nicknames", async () => {
  const fake = await new Builder("show-me-your-name")
    .answer("people.friends", () =>
      ok([{ id: BO, name: "Bo", username: "bo", avatar: "https://cdn.discordapp.com/avatars/b.png" }]),
    )
    .answer("people.get", () =>
      ok({ id: BO, name: "Bo", display_name: "bo", avatar: "https://cdn.discordapp.com/avatars/b.png" }),
    )
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  assert(includes(words(fake.slots["settings.page"]), "Give someone a nickname"));
  await fake.set_widget("settings.page", "named.pick", "Bo", "");
  await fake.click("settings.page", "named.add", "");
  assert(includes(words(fake.slots.dialog), "SMYN Nickname"));
  await fake.set_widget("dialog", "name", "Bobby", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.names?.[BO], "Bobby");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Custom nicknames \u{b7} 1") && includes(page, "Bobby"), `${page}`);
  assert.deepEqual(name(await fake.identity(BO, SERVER, "Bo")), "Bobby (@Bo)");
  // Remove takes the nickname with the person.
  await fake.click("settings.page", "named.remove.0", "");
  assert(isEmpty(must(asObject(fake.storage.names))));
  assert((await fake.identity(BO, SERVER, "Bo")) == null);
  // An empty save is a reset.
  await nickname(fake, BO, "   ");
  assert(isEmpty(must(asObject(fake.storage.names))));
  fake.keep_drawings("show-me-your-name");
  fake.assert_clean();
});

test("saving a nickname before the profile arrives", async () => {
  const fake = await new Builder("show-me-your-name").answer("people.get", () => pending("later")).start();
  await fake.menu("nickname", ADA);
  await fake.set_widget("dialog", "name", "Boss", "");
  await fake.click("dialog", "save", "");
  assert.equal(fake.storage.names[ADA], "Boss");
});
