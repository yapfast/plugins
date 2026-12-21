import { Builder, asArray, includes, isEmpty, noneOr, ok, someValue, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// More User Tags in the helper: bots, roles, listed and picked people get
// their tags in the member list, and staff the original's tags.
test("tags_follow_the_settings", async () => {
  const fake = await new Builder("more-user-tags")
    .setting("roles", [{ role: "555555555555555555", tag: "MOD", tone: "warning" }])
    .setting("people", [{ id: "111111111111111111", tag: "BFF", tone: "success" }])
    .start();
  // Yapfast tags bots APP itself: no tag of ours on a bot with nothing else to say.
  assert.deepEqual(await fake.member("9", "a bot", true, []), null);
  assert.deepEqual(await fake.member("8", "mod", false, ["555555555555555555"]), { text: "MOD", tone: "warning" });
  assert.deepEqual(await fake.member("111111111111111111", "ada", false, []), { text: "BFF", tone: "success" });
  assert.deepEqual(await fake.member("7", "nobody", false, ["1"]), null);
  // Migrated people and role rows tag nobody from the menu.
  assert(
    noneOr(fake.storage.menu_tagged, (set) => someValue(asArray(set), isEmpty)),
    `${inspect(fake.storage)}`,
  );
  assert.deepEqual(await fake.member("777777777777777777", "tagged", false, []), null);
  await fake.menu("tag", "777777777777777777");
  assert.deepEqual(await fake.member("777777777777777777", "tagged", false, []), { text: "TAGGED", tone: "success" });
  fake.keep_drawings("more-user-tags");
  fake.assert_clean();
});

test("owners_admins_and_moderators_from_permissions", async () => {
  const fake = await new Builder("more-user-tags").start();
  // The owner has Yapfast's crown in the member list, so no tag there (not an Admin one either);
  // in chat, where Yapfast has no crown, the Owner tag shows once the list has shown them.
  assert.deepEqual(await fake.member_with("1", "o", false, [], [], true, "8"), null);
  assert.deepEqual((await fake.decorate("discord:s1:c1", "d:0", "1", "hi", false))?.author, [
    { text: "OWNER", tone: "accent" },
  ]);
  await fake.change({ owner_messages: false });
  assert.deepEqual((await fake.decorate("discord:s1:c1", "d:00", "1", "hi", false))?.author, [
    { text: "ADMIN", tone: "accent" },
  ]);
  await fake.change({ owner_messages: true });
  assert.deepEqual(await fake.member_with("2", "a", false, [], [], false, "8"), { text: "ADMIN", tone: "accent" });
  assert.deepEqual(await fake.member_with("3", "m", false, [], [], false, stringify(2 ** 40)), {
    text: "CHAT MOD",
    tone: "accent",
  });
  assert.deepEqual(await fake.member_with("5", "k", false, [], [], false, "2"), { text: "MOD", tone: "accent" });
  assert.deepEqual(await fake.member_with("6", "s", false, [], [], false, stringify(1 << 28)), {
    text: "STAFF",
    tone: "accent",
  });
  assert.deepEqual(await fake.member_with("7", "v", false, [], [], false, stringify(1 << 22)), {
    text: "VC MOD",
    tone: "accent",
  });
  assert.deepEqual(await fake.member_with("4", "n", false, [], [], false, "1024"), null);
});

test("old_lists_move_to_pickers_and_tags_show_in_chat", async () => {
  const fake = await new Builder("more-user-tags")
    .setting("roles", [{ role: "555555555555555555", tag: "MOD", tone: "warning" }])
    .answer("servers.list", () => ok([{ id: "s1", name: "Cats", muted: false }]))
    .answer("servers.details", () =>
      ok({
        roles: [
          { id: "s1", name: "@everyone", position: 0 },
          { id: "666666666666666666", name: "Artist", position: 2, colour: 3447003 },
        ],
      }),
    )
    .start();
  assert.deepEqual(fake.storage.tag_roles?.roles?.[0]?.id, "555555555555555555", `${inspect(fake.storage)}`);
  assert.deepEqual(fake.storage.tag_roles_looks?.["555555555555555555"], { tag: "MOD", tone: "warning" });
  // The member list shows an admin; their message gets the same tag.
  assert.deepEqual(await fake.member_with("2", "a", false, [], [], false, "8"), { text: "ADMIN", tone: "accent" });
  assert.deepEqual((await fake.decorate("discord:s1:c1", "d:1", "2", "hi", false))?.author, [
    { text: "ADMIN", tone: "accent" },
  ]);
  assert.deepEqual(await fake.member("8", "mod", false, ["555555555555555555"]), { text: "MOD", tone: "warning" });
  assert.deepEqual((await fake.decorate("discord:s1:c1", "d:2", "8", "hi", false))?.author?.[0]?.text, "MOD");
  // Show in messages off for Admin: the list keeps it, chat doesn't.
  await fake.change({ admin_messages: false });
  assert((await fake.decorate("discord:s1:c1", "d:3", "2", "hi", false))?.author == null);
  assert.deepEqual((await fake.member_with("2", "a", false, [], [], false, "8"))?.text, "ADMIN");
  // A bot with permissions gets their tags, unless asked not to; never a BOT tag.
  assert.deepEqual((await fake.member_with("9", "b", true, [], [], false, "8"))?.text, "ADMIN");
  await fake.change({ dont_show_for_bots: true });
  assert((await fake.member_with("9", "b", true, [], [], false, "8")) == null);
  // The page: a section per tag with its example, then the role list; a
  // role is picked by name and gets its name as its tag.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const title of ["Owner Tag", "Chat Mod Tag", "Preview", "Role Tags", "Tags for People"]) {
    assert(includes(page, title), `${title}: ${page}`);
  }
  assert(
    !includes(page, "owner_members") && !includes(page, '"bot"') && !includes(page, "bot_tone"),
    `no member-list owner tag, no bot tag: ${page}`,
  );
  assert(!includes(page, '"roles"') && !includes(page, '"people"'), `old lists hidden: ${page}`);
  await fake.set_widget("settings.page", "tag_roles.server", "Cats", "");
  assert(includes(stringify(fake.slots["settings.page"]), "Tag a role"));
  await fake.set_widget("settings.page", "tag_roles.pick", "Artist", "");
  await fake.click("settings.page", "tag_roles.add", "");
  assert.deepEqual(fake.storage.tag_roles?.roles?.[1]?.name, "Artist");
  assert.deepEqual(fake.storage.tag_roles_looks?.["666666666666666666"]?.tag, "ARTIST");
  await fake.set_widget("settings.page", "look.tag_roles.tag.1", "ART", "");
  await fake.set_widget("settings.page", "look.tag_roles.tone.1", "Green", "");
  assert.deepEqual(await fake.member("7", "artist", false, ["666666666666666666"]), { text: "ART", tone: "success" });
  fake.keep_drawings("more-user-tags-page");
  fake.assert_clean();
});

test("an_old_picked_id_set_is_dropped_and_the_old_label_becomes_tagged", async () => {
  const fake = await new Builder("more-user-tags")
    .stored("picked", ["1375166683429474405", "904798961783697408"])
    .start();
  assert.deepEqual(await fake.member("1375166683429474405", "a", false, []), null);
  assert.deepEqual(await fake.member("904798961783697408", "b", false, []), null);
  await fake.menu("tag", "904798961783697408");
  assert.deepEqual(await fake.member("904798961783697408", "b", false, []), { text: "TAGGED", tone: "success" });
  assert.deepEqual(await fake.member("1375166683429474405", "a", false, []), null);
  await fake.menu("tag", "904798961783697408");
  assert.deepEqual(await fake.member("904798961783697408", "b", false, []), null);
});
