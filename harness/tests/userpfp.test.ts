import { Builder, asArray, http_text, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// UserPFP in the helper: the database is fetched once and avatars answered,
// and Set avatar keeps one of your own.
const ADA = "559426966151757824";
const BOB = "659426966151757824";
function database() {
  return `{\"avatars\":{\"${ADA}\":\"https://raw.githubusercontent.com/UserPFP/img/main/Avatars/5/${ADA}.gif\",\"${BOB}\":\"https://elsewhere.test/bob.png\"}}`;
}

test("the_database_gives_avatars_after_it_arrives", async () => {
  const fake = await new Builder("userpfp").start();
  assert((await fake.identity(`discord:${ADA}`, null, "ada")) == null);
  assert.deepEqual(fake.last("http.fetch").url, "https://userpfp.github.io/UserPFP/source/data.json");
  await fake.finish("http.fetch", http_text(200, database()));
  assert(includes(fake.methods(), "identity.refresh"));
  const ada = await fake.identity(`discord:${ADA}`, null, "ada");
  assert.deepEqual(ada.avatar, `https://raw.githubusercontent.com/UserPFP/img/main/Avatars/5/${ADA}.gif`, `${ada}`);
  assert.deepEqual((await fake.identity(`discord:${BOB}`, null, "bob"))?.avatar, "https://elsewhere.test/bob.png");
  assert((await fake.identity("discord:759426966151757824", null, "cy")) == null);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1, `fetched once`);
  fake.assert_clean();
});

test("own_list_wins_and_the_database_can_be_off", async () => {
  const fake = await new Builder("userpfp")
    .setting("database", false)
    .setting("mine", [
      { person: ADA, url: "https://me.test/ada.webp" },
      { person: BOB, url: "http://bad.test/x.png" },
    ])
    .start();
  assert.deepEqual((await fake.identity(`discord:${ADA}`, null, "ada"))?.avatar, "https://me.test/ada.webp");
  assert((await fake.identity(`discord:${BOB}`, null, "bob")) == null);
  assert(isEmpty(fake.called_with("http.fetch")));
  // The old typed list moved once into your avatars, listed on the page.
  assert.deepEqual(fake.storage.local?.[ADA], "https://me.test/ada.webp");
  assert(fake.storage.local?.[BOB] == null, `not https: dropped`);
  assert.deepEqual(fake.storage.avatars?.people?.[0]?.id, ADA);
});

test("set_avatar_from_their_menu", async () => {
  const fake = await new Builder("userpfp").setting("database", false).start();
  await fake.menu("set", ADA);
  assert(includes(words(fake.slots.dialog), "Custom Avatar"));
  await fake.set_widget("dialog", "url", "https://me.test/ada.gif", "");
  fake.keep_drawings("userpfp");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.local?.[ADA], "https://me.test/ada.gif");
  assert.deepEqual((await fake.identity(`discord:${ADA}`, null, "ada"))?.avatar, "https://me.test/ada.gif");
  assert.deepEqual(fake.storage.avatars?.people?.[0]?.id, ADA, `listed on the page once saved`);
  fake.assert_clean();
});

test("the_page_has_the_about_buttons_and_picks_people_by_name", async () => {
  const fake = await new Builder("userpfp")
    .setting("database", false)
    .answer("people.friends", () =>
      ok([{ id: BOB, name: "bob", display_name: "Bob", avatar: "https://cdn.discordapp.com/avatars/b.png" }]),
    )
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "local only") &&
      includes(page, "Join UserPFP server") &&
      includes(page, "Avatars of your own") &&
      includes(page, "Set an avatar for"),
    `${page}`,
  );
  assert(!includes(stringify(fake.slots["settings.page"]), '"mine"'), `the old list isn't drawn`);
  await fake.click("settings.page", "join", "");
  assert.deepEqual(fake.last("open.url"), { url: "https://discord.gg/userpfp-1129784704267210844" });
  // Picking Bob opens the Custom Avatar window; saved, he is listed.
  await fake.set_widget("settings.page", "avatars.pick", "Bob", "");
  await fake.click("settings.page", "avatars.add", "");
  assert(includes(words(fake.slots.dialog), "Custom Avatar"));
  assert(isEmpty(must(asArray(fake.storage.avatars?.people))), `not listed before Save`);
  await fake.set_widget("dialog", "url", "https://me.test/bob.png", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.local?.[BOB], "https://me.test/bob.png");
  assert.deepEqual(fake.storage.avatars?.people?.[0]?.name, "Bob");
  fake.keep_drawings("userpfp-page");
  // Remove takes the avatar away.
  await fake.click("settings.page", "avatars.remove.0", "");
  assert(fake.storage.local?.[BOB] == null);
  assert((await fake.identity(`discord:${BOB}`, null, "bob")) == null);
  fake.assert_clean();
});
