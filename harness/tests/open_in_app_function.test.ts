import { Builder, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Open In App, function pass: the link hook offers the app URI for each service, and each
// setting switches its service off.
async function offer(fake: Fake, url) {
  return await fake.hook("link_open", { link: { url: url } });
}

test("services_get_their_app_link", async () => {
  const fake = await new Builder("open-in-app").start();
  for (const [url, label, uri] of [
    [
      "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=abc",
      "Open in Spotify",
      "spotify:track:4uLU6hMCjMI75M1A2tKUQC",
    ],
    ["https://www.roblox.com/games/920587237/Adopt-Me", "Play in Roblox", "roblox://placeId=920587237"],
    ["https://t.me/durov", "Open in Telegram", "tg://resolve?domain=durov"],
  ] as const) {
    let out = await offer(fake, url);
    assert.deepEqual(out?.changed?.link?.offer, { label: label, uri: uri }, `${url}`);
  }
  const out = await offer(fake, "https://example.com/track/1");
  assert.deepEqual(out, "unchanged");
  fake.assert_clean();
});

test("a_switched_off_service_offers_nothing", async () => {
  const fake = await new Builder("open-in-app").setting("spotify", false).start();
  let out = await offer(fake, "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC");
  assert.deepEqual(out, "unchanged");
  out = await offer(fake, "https://store.steampowered.com/app/620/");
  assert.deepEqual(out?.changed?.link?.offer?.uri, "steam://openurl/https://store.steampowered.com/app/620/");
});
