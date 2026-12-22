import { Builder, asString, http_text, includes, isEmpty, must, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Steam Workshop Embed in the helper: an item's page is asked for once, then
// a card is drawn under the message; every setting changes the card.
const ROOM = "discord:1:2";
const LINK = "https://steamcommunity.com/sharedfiles/filedetails/?id=463939057";
const ANSWER =
  '{"embed":{"title":"ace","author":{"name":"acemod","url":"https://steamcommunity.com/id/acemod/"},"color":10743164,\n"description":"# Advanced Combat Environment 3 (ACE3)\\r\\nA realism mod with a very long description that goes on and on past the limit.",\n"fields":[{"name":"Subscriptions","value":"1475499","inline":true},{"name":"Favorites","value":"45488","inline":true},{"name":"Followers","value":"0","inline":true},{"name":"Tags","value":"Mod, Content Review, x64","inline":false}],\n"thumbnail":{"url":"https://images.steamusercontent.com/ugc/964230428541162652/F7DC4A5DD2A4896E2D572D7E9E085489426FC64B/"},"footer":{"text":"Last Updated"},"timestamp":"2026-11-28T09:11:44.000Z","type":"rich","url":"https://steamcommunity.com/sharedfiles/filedetails/?id=463939057"}}';
const SERVICE = "https://doggybootsy.com/api/v1/plugins/SteamWorkshopEmbedder/463939057";
async function loaded(settings) {
  const builder = new Builder("steam-workshop-embed");
  for (const [key, value] of settings) {
    builder.setting(key, value);
  }
  const fake = await builder.start();
  const body = `look ${LINK}`;
  assert((await fake.decorate(ROOM, "d:1", "9", body, false))?.tree == null, `nothing until the page is in`);
  await fake.finish("http.fetch", http_text(200, ANSWER));
  const card = await fake.decorate(ROOM, "d:1", "9", body, false);
  return [fake, card] as const;
}

test("a_link_is_asked_about_once_and_then_drawn", async () => {
  let [fake, card] = await loaded([]);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  assert.deepEqual(
    fake.last("http.fetch").url,
    SERVICE,
    `the original's own service, the item's number in place of %c`,
  );
  assert(includes(fake.methods(), "ui.redecorate"));
  const shown = words(card?.tree);
  for (const wanted of [
    "acemod",
    "ace",
    "Advanced Combat",
    "Subscriptions",
    "1475499",
    "Favorites",
    "Followers",
    "Tags",
    "Mod, Content Review, x64",
    "Last Updated",
  ]) {
    assert(includes(shown, wanted), `${wanted}: ${shown}`);
  }
  assert(!includes(shown, "Open in Steam"), `off by default: ${shown}`);
  assert(includes(stringify(card?.tree), "#a3ed7c"), `the embed's colour: ${card}`);
  assert(includes(stringify(card?.tree), "https://images.steamusercontent.com/ugc/964230428541162652/"), `${card}`);
  assert(card?.hide_embeds == null, `Discord's own preview stays by default`);
  // Drawn again from what is kept: no second request.
  await fake.decorate(ROOM, "d:2", "9", LINK, false);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  fake.keep_drawings("steam-workshop-embed");
  fake.assert_clean();
});

test("the_buttons_open_the_item", async () => {
  let [fake] = await loaded([["button_steam", true]]);
  await fake.click("message", "web.463939057", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: LINK });
  await fake.click("message", "steam.463939057", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: "steam://url/CommunityFilePage/463939057" });
  const card = await fake.decorate(ROOM, "d:1", "9", LINK, false);
  assert(includes(words(card?.tree), "Open in Steam"));
  await fake.click("message", "web.not-a-number", "d:1");
  fake.assert_clean();
});

test("every_setting_changes_the_card", async () => {
  let [fake] = await loaded([]);
  const shown = async (fake) => await fake.decorate(ROOM, "d:1", "9", LINK, false);
  for (const [key, gone] of [
    ["show_author", "acemod"],
    ["show_fields", "Subscriptions"],
    ["show_footer", "Last Updated"],
    ["description", "Advanced Combat"],
  ] as const) {
    await fake.change({ [key]: false });
    let card = await shown(fake);
    assert(!includes(words(card?.tree), gone), `${key}: ${card}`);
    await fake.change({ [key]: true });
    assert(includes(words((await shown(fake))?.tree), gone), `${key} back on`);
  }
  await fake.change({ picture: false });
  assert(!includes(stringify(await shown(fake)), "steamusercontent"));
  await fake.change({ picture: true, description_length: 40 });
  const card = await shown(fake);
  assert(includes(words(card?.tree), "…") && !includes(words(card?.tree), "past the limit"), `${card}`);
  await fake.change({ url: "https://doggybootsy.com/other/%c" });
  await fake.decorate(ROOM, "d:9", "9", "https://steamcommunity.com/sharedfiles/filedetails/?id=5", false);
  assert.deepEqual(fake.last("http.fetch").url, "https://doggybootsy.com/other/5", `the address is a setting`);
  await fake.change({ hide_discord: true });
  assert.deepEqual((await shown(fake))?.hide_embeds, true);
  fake.assert_clean();
});

test("which_messages_and_links_count", async () => {
  const fake = await new Builder("steam-workshop-embed").start();
  // Not a workshop link, a link in code, a suppressed link, a bare steam link: nothing is asked.
  for (const body of [
    "no links",
    "https://steamcommunity.com/app/10",
    `\`${LINK}\``,
    `<${LINK}>`,
    "steam://url/CommunityFilePage/5",
  ]) {
    assert((await fake.decorate(ROOM, "d:1", "9", body, false))?.tree == null, `${body}`);
  }
  assert(isEmpty(fake.called_with("http.fetch")));
  await fake.decorate(ROOM, "d:3", "9", "<steam://url/CommunityFilePage/777>", false);
  assert(must(asString(fake.last("http.fetch").url)).endsWith("/777"));
  await fake.change({ steam_links: false });
  const before = size(fake.called_with("http.fetch"));
  await fake.decorate(ROOM, "d:4", "9", "<steam://url/CommunityFilePage/888>", false);
  assert.deepEqual(size(fake.called_with("http.fetch")), before, `steam:// links off`);
  // Own messages.
  await fake.change({ own: false });
  await fake.decorate(ROOM, "d:5", "9", `${LINK}`, true);
  assert.deepEqual(size(fake.called_with("http.fetch")), before);
  // The most items under one message.
  await fake.change({ most: 1 });
  await fake.decorate(
    ROOM,
    "d:6",
    "9",
    "https://steamcommunity.com/sharedfiles/filedetails/?id=11 https://steamcommunity.com/sharedfiles/filedetails/?id=12",
    false,
  );
  const urls = fake.called_with("http.fetch").map((r) => must(asString(r.url)));
  assert(urls.some((u) => u.endsWith("/11")) && !urls.some((u) => u.endsWith("/12")), `${inspect(urls)}`);
});

test("a_failed_or_empty_page_draws_nothing_and_is_quiet", async () => {
  const fake = await new Builder("steam-workshop-embed").start();
  await fake.decorate(ROOM, "d:1", "9", LINK, false);
  await fake.finish("http.fetch", http_text(500, "oops"));
  assert((await fake.decorate(ROOM, "d:1", "9", LINK, false))?.tree == null);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1, `not asked again at once`);
  const other = await new Builder("steam-workshop-embed").start();
  await other.decorate(ROOM, "d:1", "9", LINK, false);
  await other.finish("http.fetch", http_text(200, '{"error":"not found"}'));
  assert((await other.decorate(ROOM, "d:1", "9", LINK, false))?.tree == null, `an item the service has no embed for`);
  fake.assert_clean();
  other.assert_clean();
});

test("the_page_draws_its_groups", async () => {
  const fake = await new Builder("steam-workshop-embed").start();
  const page = stringify(fake.slots["settings.page"]);
  for (const key of [
    "Service",
    "Which links",
    "What a card shows",
    "hide_discord",
    "cache_minutes",
    "show_fields",
    '"url"',
  ]) {
    assert(includes(page, key), `${key}: ${page}`);
  }
});
