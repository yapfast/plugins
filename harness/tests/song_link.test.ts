import {
  Builder,
  asObject,
  asString,
  http_text,
  includes,
  isEmpty,
  must,
  noneOr,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Song Link in the helper: a song link is looked up once, the row is
// decorated again, and a button opens the other service.
const LINK = "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC";
function answer() {
  return stringify({
    entitiesByUniqueId: { "SPOTIFY_SONG::4u": { title: "Song", artistName: "Ada" } },
    linksByPlatform: {
      spotify: { url: LINK, nativeAppUriDesktop: "spotify:track:4u" },
      tidal: { url: "https://tidal.com/track/1", nativeAppUriDesktop: "tidal://track/1" },
      pandora: { url: "https://pandora.com/x" },
    },
  });
}

test("a_link_is_looked_up_and_shown", async () => {
  const fake = await new Builder("song-link").start();
  const body = `listen ${LINK}`;
  assert(
    noneOr(asObject(await fake.decorate("discord:1:2", "d:1", "7", body, false)), (o) =>
      Object.keys(o).every((key) => key === "body"),
    ),
  );
  const asked = fake.waiting("http.fetch");
  assert.deepEqual(size(asked), 1);
  assert(
    must(asString(asked[0]?.url)).startsWith(
      "https://api.song.link/v1-alpha.1/links?url=https%3A%2F%2Fopen.spotify.com",
    ),
  );
  await fake.decorate("discord:1:2", "d:2", "7", body, false);
  assert.deepEqual(size(fake.waiting("http.fetch")), 1, `asked once`);
  await fake.finish("http.fetch", http_text(200, answer()));
  assert(!isEmpty(fake.called_with("ui.redecorate")));
  const card = await fake.decorate("discord:1:2", "d:1", "7", body, false);
  let shown = words(card);
  assert(
    includes(shown, "Song") && includes(shown, "Tidal") && includes(shown, "Pandora"),
    `every service shows by default, as Equicord's: ${shown}`,
  );
  await fake.change({ show_pandora: false });
  shown = words(await fake.decorate("discord:1:2", "d:1", "7", body, false));
  assert(includes(shown, "Tidal") && !includes(shown, "Pandora"), `${shown}`);
  await fake.click("message", "go.tidal", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: "https://tidal.com/track/1" });
  // Spotify opens in its app by default (Equicord's native providers);
  // Tidal only with the switch for every service.
  await fake.click("message", "go.spotify", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: "spotify:track:4u" });
  await fake.change({ native_spotify: false });
  await fake.click("message", "go.spotify", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: LINK });
  await fake.change({ native: true });
  await fake.click("message", "go.tidal", "d:1");
  assert.deepEqual(fake.last("open.url"), { url: "tidal://track/1" });
  assert(Array.isArray(fake.storage.cache));
  fake.keep_drawings("song-link");
  fake.assert_clean();
});

test("the_page_has_equicords_sections", async () => {
  const fake = await new Builder("song-link").start();
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["Lookup", "Services", "Desktop app", "show_boomplay", "native_apple_music", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("song-link-page");
  fake.assert_clean();
});

test("the_command_shows_a_dialog", async () => {
  const fake = await new Builder("song-link").start();
  const said = await fake.command("songlink", { url: "https://listen.tidal.com/track/1" });
  assert(includes(must(asString(said.notice?.text)), "take a moment"));
  await fake.finish("http.fetch", http_text(200, answer()));
  assert(includes(words(fake.slots.dialog), "Spotify"));
  fake.assert_clean();
});

test("a_lookup_that_finds_nothing_says_so", async () => {
  const fake = await new Builder("song-link").start();
  await fake.command("songlink", { url: "https://example.com/not-music" });
  await fake.finish("http.fetch", http_text(400, "{}"));
  assert(
    fake.notices.some((n) => includes(stringify(n), "No alternative platforms")),
    `${inspect(fake.notices)}`,
  );
  fake.assert_clean();
});
