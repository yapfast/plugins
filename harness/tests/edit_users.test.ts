import {
  Builder,
  asArray,
  asObject,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Edit Users in the helper: listed and menu-edited people are answered with
// their new looks; everyone else is left alone.
const ADA = "111111111111111111";
const BO = "222222222222222222";
test("edits_are_how_people_look", async () => {
  const fake = await new Builder("edit-users")
    .setting("people", [{ id: ADA, name: "Countess", colour: "#ff8800", avatar: "", banner: "", pronouns: "she/her" }])
    .answer("people.get", () =>
      ok({ id: BO, name: "bo", display_name: "Bo", avatar: "https://cdn.discordapp.com/avatars/b.png" }),
    )
    .start();
  assert.deepEqual(await fake.identity(ADA, null, "ada"), {
    display_name: "Countess",
    name_colour: 0xff8800,
    pronouns: "she/her",
  });
  assert.deepEqual(await fake.identity(BO, null, "bo"), null);
  await fake.menu("edit", BO);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Local user settings") && includes(dialog, "Bo") && !includes(dialog, BO), `${dialog}`);
  await fake.set_widget("dialog", "name", "Bobby", "discord:1:2");
  await fake.set_widget("dialog", "colour", "#00ff00", "discord:1:2");
  fake.keep_drawings("edit-users");
  await fake.click("dialog", "save", "discord:1:2");
  assert.deepEqual(fake.storage.edits?.[BO]?.name, "Bobby");
  assert.deepEqual(await fake.identity(BO, "9", "bo"), { display_name: "Bobby", name_colour: 0x00ff00 });
  // The old list moved into the edits once, and both are Changed Users.
  assert.deepEqual(fake.storage.edits?.[ADA]?.name, "Countess");
  const listed = must(asArray(fake.storage.changed?.people)).map((p) => must(asString(p.id)));
  assert.deepEqual(listed, [ADA, BO]);
  fake.assert_clean();
});

test("the_page_lists_changed_users_and_picks_people_by_name", async () => {
  const fake = await new Builder("edit-users")
    .answer("people.friends", () =>
      ok([{ id: BO, name: "bo", display_name: "Bo", avatar: "https://cdn.discordapp.com/avatars/b.png" }]),
    )
    .answer("people.get", () =>
      ok({ id: BO, name: "bo", display_name: "Bo", avatar: "https://cdn.discordapp.com/avatars/b.png" }),
    )
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"options":["servers","dms"]') &&
      includes(page, "in_voice") &&
      includes(words(fake.slots["settings.page"]), "Change users in") &&
      !includes(page, '"people"'),
    `${page}`,
  );
  assert(includes(words(fake.slots["settings.page"]), "Edit a person"));
  // Picking Bo opens Local user settings; saved, Bo is a Changed User.
  await fake.set_widget("settings.page", "changed.pick", "Bo", "");
  await fake.click("settings.page", "changed.add", "");
  assert(includes(words(fake.slots.dialog), "Local user settings"));
  await fake.set_widget("dialog", "colour", "#0f", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.edits?.[BO]?.colour, "#00ff00", `half-typed codes aren't kept`);
  assert.deepEqual(fake.storage.changed?.people?.[0]?.name, "Bo");
  page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Changed Users \u{b7} 1") && includes(page, "#00ff00") && includes(page, "Reset all"),
    `${page}`,
  );
  fake.keep_drawings("edit-users-page");
  // Reset all asks first.
  await fake.click("settings.page", "reset_all", "");
  assert(includes(words(fake.slots.dialog), "Are you sure you want to reset all Users?"));
  await fake.click("dialog", "reset_all_yes", "");
  assert(isEmpty(must(asObject(fake.storage.edits))));
  assert((await fake.identity(BO, null, "bo")) == null);
  fake.assert_clean();
});

test("each_place_has_its_own_switch", async () => {
  const edit = [{ id: ADA, name: "Countess", colour: "", avatar: "", banner: "", pronouns: "" }];
  const fake = await new Builder("edit-users").setting("people", edit).start();
  const all = await fake.identity(ADA, "9", "ada");
  assert.deepEqual(all, { display_name: "Countess" }, `every place on names none`);
  for (const [key, place] of [
    ["in_messages", "message"],
    ["in_mentions", "mention"],
    ["in_members", "member_list"],
    ["in_voice", "voice"],
    ["in_typing", "typing"],
    ["in_profile", "profile"],
  ] as const) {
    await fake.change({ [key]: false });
    let places = structuredClone((await fake.identity(ADA, "9", "ada"))?.places);
    places = must(asArray(places)).map((p) => must(asString(p)));
    assert.deepEqual(size(places), 5, `${key}: ${inspect(places)}`);
    assert(!includes(places, place), `${key} off leaves out ${place}: ${inspect(places)}`);
    await fake.change({ [key]: true });
  }
  await fake.change({
    in_messages: false,
    in_mentions: false,
    in_members: false,
    in_voice: false,
    in_typing: false,
    in_profile: false,
  });
  assert.deepEqual(await fake.identity(ADA, "9", "ada"), null, `every place off changes nobody`);
  fake.assert_clean();
});

test("a local edit can be saved without a profile", async () => {
  const fake = await new Builder("edit-users").answer("people.get", () => "unsupported").start();
  await fake.menu("edit", BO);
  await fake.set_widget("dialog", "name", "Bobby", "");
  await fake.click("dialog", "save", "");
  assert.equal(fake.storage.edits[BO].name, "Bobby");
});
