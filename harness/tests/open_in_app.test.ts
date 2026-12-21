import { Builder, includes, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Open In App in the helper: a store link is offered to its app, and a
// service turned off isn't.
async function link(fake: Fake, url) {
  return await fake.hook("link_open", { link: { url: url } });
}

test("links_are_offered_to_their_apps", async () => {
  const fake = await new Builder("open-in-app").setting("steam", false).start();
  const spotify = await link(fake, "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC");
  assert.deepEqual(spotify.changed?.link?.offer, {
    label: "Open in Spotify",
    uri: "spotify:track:4uLU6hMCjMI75M1A2tKUQC",
  });
  const roblox = await link(fake, "https://www.roblox.com/games/920587237/Adopt-Me");
  assert.deepEqual(roblox.changed?.link?.offer?.uri, "roblox://placeId=920587237");
  assert.deepEqual(await link(fake, "https://store.steampowered.com/app/620/"), "unchanged");
  assert.deepEqual(await link(fake, "https://example.com/"), "unchanged");
  // Equicord's two.
  const vrcx = await link(fake, "https://vrchat.com/home/user/usr_1");
  assert.deepEqual(vrcx.changed?.link?.offer, { label: "Open in VRCX", uri: "vrcx://user/usr_1" });
  const telegram = await link(fake, "https://t.me/durov");
  assert.deepEqual(telegram.changed?.link?.offer?.uri, "tg://resolve?domain=durov");
  // The page: the switches in three groups.
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"Music"') && includes(page, '"Other apps"') && includes(page, "telegram"), `${page}`);
  fake.keep_drawings("open-in-app");
  fake.assert_clean();
});
