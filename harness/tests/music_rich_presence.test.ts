import {
  Builder,
  asArray,
  asNumber,
  asString,
  folder,
  http_text,
  includes,
  isEmpty,
  must,
  occurrences,
  size,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
// Music Rich Presence in the helper: the song comes from the service, the
// activity follows the settings, Spotify and games hide it.
const NOW = 1_767_225_600_000;
function lastfm(name, playing) {
  const attr = playing ? ',"@attr":{"nowplaying":"true"}' : "";
  return `{\"recenttracks\":{\"track\":[{\"name\":\"${name}\",\"url\":\"https://www.last.fm/music/B/_/${name}\",\"artist\":{\"#text\":\"The Beatles\"},\"album\":{\"#text\":\"1\"},\"image\":[{\"size\":\"large\",\"#text\":\"https://lastfm.freetls.fastly.net/i/u/174s/abc.png\"}]${attr}}]}}`;
}

function base() {
  return new Builder("music-rich-presence").setting("username", "me");
}

function url_of(call) {
  return must(asString(call.url));
}

test("last_fm_song_becomes_the_activity", async () => {
  const fake = await base().start();
  // Start-up asks once; no scrobbler key of its own means Vencord's shared key.
  const asked = url_of(fake.waiting("http.fetch")[0]);
  assert(asked.startsWith("https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks"), `${asked}`);
  assert(
    includes(asked, "user=me") &&
      includes(asked, "limit=1") &&
      includes(asked, "api_key=790c37d90400163a5a5fe00d6ca32ef0"),
    `${asked}`,
  );
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  const set = fake.last("activity.set");
  assert.deepEqual(set.name, "some music");
  assert.deepEqual(set.kind, "playing");
  assert.deepEqual([asString(set.details), asString(set.state)], ["Hey Jude", "The Beatles"]);
  assert.deepEqual(set.large_image, "https://lastfm.freetls.fastly.net/i/u/174s/abc.png");
  assert.deepEqual(set.large_text, "1");
  assert.deepEqual([asString(set.small_image), asString(set.small_text)], ["lastfm-small", "lastfm"]);
  assert.deepEqual(set.application_id, "1108588077900898414");
  assert(set.buttons == null && set.start_ms == null);
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Hey Jude") && includes(page, "The Beatles - 1"), `${page}`);
  // The same song again costs the one request and no new activity.
  await fake.tick("poll");
  assert.deepEqual(size(fake.waiting("http.fetch")), 1);
  const before = size(fake.called_with("activity.set"));
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  assert.deepEqual(size(fake.called_with("activity.set")), before);
  // Nothing playing clears it.
  await fake.tick("poll");
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", false)));
  assert.deepEqual(size(fake.called_with("activity.clear")), 1);
  fake.keep_drawings("music-rich-presence");
  fake.assert_clean();
});

test("every_setting_changes_the_activity", async () => {
  const fake = await base()
    .setting("name_format", "artist_first")
    .setting("use_listening", true)
    .setting("state_format", "artist_album")
    .start();
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  let set = fake.last("activity.set");
  assert.deepEqual(
    [asString(set.name), asString(set.kind), asString(set.state)],
    ["The Beatles - Hey Jude", "listening", "The Beatles - 1"],
  );
  await fake.change({
    name_format: "status_name",
    status_name: "{title} by {artist}",
    show_elapsed: true,
    share_username: true,
    track_button: true,
  });
  set = fake.last("activity.set");
  assert.deepEqual(set.name, "Hey Jude by The Beatles");
  assert(asNumber(set.start_ms) != null);
  assert.deepEqual(set.buttons, [
    { label: "Last.FM Profile", url: "https://www.last.fm/user/me" },
    { label: "Open on Last.FM", url: "https://www.last.fm/music/B/_/Hey Jude" },
  ]);
  await fake.change({ show_album_cover: false, missing_art: "placeholder" });
  assert.deepEqual(fake.last("activity.set").large_image, "placeholder");
  await fake.change({ missing_art: "logo" });
  set = fake.last("activity.set");
  assert.deepEqual(set.large_image, "lastfm-large");
  assert(set.small_image == null);
  await fake.change({ show_album_cover: true, show_logo: false });
  set = fake.last("activity.set");
  assert(set.small_image == null && must(asString(set.large_image)).startsWith("https://"));
  // Another username asks again at once.
  await fake.change({ username: "you", api_key: "mine" });
  const asked = url_of(fake.waiting("http.fetch")[0]);
  assert(includes(asked, "user=you") && includes(asked, "api_key=mine"), `${asked}`);
  fake.assert_clean();
});

test("spotify_and_games_hide_it", async () => {
  const fake = await base().start();
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  const sets = size(fake.called_with("activity.set"));
  await fake.event("spotify_state", null, null, true, { playing: true });
  assert.deepEqual(size(fake.called_with("activity.clear")), 1);
  // Hidden, it asks nothing.
  await fake.tick("poll");
  assert(isEmpty(fake.waiting("http.fetch")));
  assert(includes(stringify(fake.slots["settings.page"]), "Hidden while Spotify is playing"));
  await fake.event("spotify_state", null, null, true, { playing: false });
  assert.deepEqual(size(fake.waiting("http.fetch")), 1, `it asks again when it can show`);
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  assert.deepEqual(size(fake.called_with("activity.set")), sets + 1);
  // Games hide it only when asked to.
  await fake.event("game_start", null, null, true, { name: "Factorio", started_ms: NOW });
  assert.deepEqual(size(fake.called_with("activity.clear")), 1);
  await fake.change({ hide_with_activity: true });
  assert.deepEqual(size(fake.called_with("activity.clear")), 2);
  await fake.event("game_stop", null, null, true, { name: "Factorio" });
  await fake.change({ hide_with_spotify: false });
  await fake.event("spotify_state", null, null, true, { playing: true });
  assert.deepEqual(size(fake.called_with("activity.clear")), 2, `Hide With Spotify off keeps it shown`);
  fake.assert_clean();
});

test("the_start_with_no_settings_and_failures_are_quiet", async () => {
  const fake = await new Builder("music-rich-presence").start();
  assert(isEmpty(fake.waiting("http.fetch")), `no username, no request`);
  assert(includes(stringify(fake.slots["settings.page"]), "Enter your username"));
  await fake.change({ username: "me" });
  await fake.finish("http.fetch", http_text(500, "oops"));
  assert(isEmpty(fake.called_with("activity.set")));
  assert(includes(stringify(fake.slots["settings.page"]), "error 500"));
  // As the originals: every check asks again, no backing off.
  await fake.tick("poll");
  assert.deepEqual(size(fake.waiting("http.fetch")), 1);
  await fake.finish("http.fetch", http_text(403, '{"error":6,"message":"User not found"}'));
  assert(includes(stringify(fake.slots["settings.page"]), "User not found"));
  assert(isEmpty(fake.called_with("ui.toast")) && isEmpty(fake.called_with("messages.send")));
  fake.assert_clean();
});

test("deezers_unmarked_scrobble_counts_for_a_while", async () => {
  const body = lastfm("Song", false).replaceAll('"image"', '"date":{"uts":"1767225400"},"image"');
  const fake = await base().setting("recent_minutes", 7).start();
  await fake.finish("http.fetch", http_text(200, body));
  assert.deepEqual(fake.last("activity.set").details, "Song");
  // Off (the default), the same unmarked scrobble is nothing playing.
  const off = await base().start();
  await off.finish("http.fetch", http_text(200, body));
  assert(isEmpty(off.called_with("activity.set")));
});

test("listenbrainz_with_ids_asks_for_a_cover", async () => {
  const now =
    '{"payload":{"listens":[{"playing_now":true,"track_metadata":{"track_name":"Song","artist_name":"Band","release_name":"LP","additional_info":{"recording_mbid":"rec1","release_mbid":"rel1","release_group_mbid":"grp1","artist_mbids":["art1"],"music_service_name":"tidal.com"}}}]}}';
  const fake = await base().setting("backend", "listenbrainz").setting("name_format", "service_name").start();
  assert.deepEqual(url_of(fake.waiting("http.fetch")[0]), "https://api.listenbrainz.org/1/user/me/playing-now");
  await fake.finish("http.fetch", http_text(200, now));
  assert.deepEqual(url_of(fake.waiting("http.fetch")[0]), "https://coverartarchive.org/release/rel1");
  // The release has no art: the release group is tried.
  await fake.finish("http.fetch", http_text(404, "{}"));
  assert.deepEqual(url_of(fake.waiting("http.fetch")[0]), "https://coverartarchive.org/release-group/grp1");
  await fake.finish(
    "http.fetch",
    http_text(200, '{"images":[{"thumbnails":{"large":"http://coverartarchive.org/release/rel1/1-500.jpg"}}]}'),
  );
  const set = fake.last("activity.set");
  assert.deepEqual(set.name, "tidal.com");
  assert.deepEqual(set.large_image, "https://coverartarchive.org/release/rel1/1-500.jpg");
  assert.deepEqual([asString(set.small_image), asString(set.small_text)], ["listenbrainz-small", "listenbrainz"]);
  // Its links are ListenBrainz's.
  await fake.change({ track_button: true, share_username: true });
  assert.deepEqual(fake.last("activity.set").buttons, [
    { label: "ListenBrainz Profile", url: "https://listenbrainz.org/user/me" },
    { label: "Open on ListenBrainz", url: "https://listenbrainz.org/track/rec1" },
  ]);
  // The song is known for 15 minutes: the next check is the one request.
  await fake.tick("poll");
  await fake.finish("http.fetch", http_text(200, now));
  assert(isEmpty(fake.waiting("http.fetch")));
  fake.assert_clean();
});

test("listenbrainz_without_ids_searches_musicbrainz", async () => {
  const now =
    '{"payload":{"listens":[{"playing_now":true,"track_metadata":{"track_name":"Song","artist_name":"Band","release_name":"LP","additional_info":{"isrc":"US123"}}}]}}';
  const fake = await base().setting("backend", "listenbrainz").start();
  await fake.finish("http.fetch", http_text(200, now));
  const first = url_of(fake.waiting("http.fetch")[0]);
  assert(first.startsWith("https://musicbrainz.org/ws/2/recording/?fmt=json&limit=1&query=isrc%3AUS123"), `${first}`);
  // Nothing by ISRC: by name.
  await fake.finish("http.fetch", http_text(200, '{"recordings":[]}'));
  const second = url_of(fake.waiting("http.fetch")[0]);
  assert(
    includes(second, "artist%3A%22Band%22%20AND%20recording%3A%22Song%22%20AND%20release%3A%22LP%22"),
    `${second}`,
  );
  await fake.finish(
    "http.fetch",
    http_text(
      200,
      '{"recordings":[{"id":"rec9","releases":[{"id":"relA","title":"Other","release-group":{"id":"grpA"}},{"id":"relB","title":"LP","release-group":{"id":"grpB"}}]}]}',
    ),
  );
  assert.deepEqual(
    url_of(fake.waiting("http.fetch")[0]),
    "https://coverartarchive.org/release/relB",
    `the release named as the scrobble's is picked`,
  );
  await fake.finish("http.fetch", http_text(200, '{"images":[{"thumbnails":{"large":"https://x/a.jpg"}}]}'));
  assert.deepEqual(fake.last("activity.set").large_image, "https://x/a.jpg");
  fake.assert_clean();
});

test("a_self_hosted_server_and_its_missing_addresses", async () => {
  const fake = await base().setting("backend", "listenbrainz_compatible").start();
  assert(isEmpty(fake.waiting("http.fetch")));
  assert(includes(stringify(fake.slots["settings.page"]), "Provide both the API Base URL"));
  await fake.change({ instance_url: "https://lb.example.org/", instance_api_url: "https://api.lb.example.org" });
  assert.deepEqual(url_of(fake.waiting("http.fetch")[0]), "https://api.lb.example.org/1/user/me/playing-now");
  await fake.finish(
    "http.fetch",
    http_text(
      200,
      '{"payload":{"listens":[{"playing_now":true,"track_metadata":{"track_name":"S","artist_name":"B","additional_info":{"recording_mbid":"r"}}}]}}',
    ),
  );
  // No release ids and no video: no cover to look for.
  assert(isEmpty(fake.waiting("http.fetch")));
  await fake.change({ track_button: true });
  assert.deepEqual(fake.last("activity.set").buttons?.[0]?.url, "https://lb.example.org/track/r");
});

test("the_youtube_and_soundcloud_buttons_look_the_song_up_once", async () => {
  const fake = await base().setting("youtube_button", true).setting("soundcloud_key", "secret").start();
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  assert.deepEqual(url_of(fake.waiting("http.fetch")[0]), "https://www.last.fm/music/B/_/Hey Jude");
  await fake.finish("http.fetch", http_text(200, '<a data-youtube-url="https://www.youtube.com/watch?v=abc">'));
  const sc = structuredClone(fake.waiting("http.fetch")[0]);
  assert(
    url_of(sc).startsWith("https://api-v2.soundcloud.com/search?q=The%20Beatles%20-%201%20-%20Hey%20Jude"),
    `${sc}`,
  );
  assert(includes(stringify(sc.headers), "OAuth secret"), `${sc}`);
  await fake.finish(
    "http.fetch",
    http_text(
      200,
      '{"collection":[{"kind":"track","title":"Hey Jude","permalink_url":"https://soundcloud.com/b/hj"}]}',
    ),
  );
  assert.deepEqual(fake.last("activity.set").buttons, [
    { label: "Listen on YouTube", url: "https://www.youtube.com/watch?v=abc" },
    { label: "Listen on Soundcloud", url: "https://soundcloud.com/b/hj" },
  ]);
  // Asked again, the same song is not looked up again.
  await fake.tick("poll");
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  assert(isEmpty(fake.waiting("http.fetch")));
  fake.assert_clean();
});

test("the_page_draws_every_setting_once", async () => {
  const fake = await base().start();
  const manifest = must(
    JSON.parse(must(fs.readFileSync(path.join(folder("music-rich-presence"), "yapfast-plugin.json"), "utf8"))),
  );
  const page = stringify(fake.slots["settings.page"]);
  for (const setting of must(asArray(manifest.settings))) {
    const key = must(asString(setting.key));
    assert.deepEqual(occurrences(page, `\"${key}\"`).length, 1, `${key}`);
  }
});

test("the_first_failure_clears_the_presence_unless_asked_to_wait_and_backing_off_is_a_setting", async () => {
  const fake = await base().start();
  await fake.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  assert.deepEqual(size(fake.called_with("activity.set")), 1);
  await fake.tick("poll");
  await fake.finish("http.fetch", http_text(500, "oops"));
  assert.deepEqual(size(fake.called_with("activity.clear")), 1, `cleared on the first failure, as Vencord's`);
  const slow = await base().setting("clear_after", 3).setting("back_off", true).start();
  await slow.finish("http.fetch", http_text(200, lastfm("Hey Jude", true)));
  await slow.tick("poll");
  await slow.finish("http.fetch", http_text(500, "oops"));
  assert(isEmpty(slow.called_with("activity.clear")), `waits for three`);
  await slow.tick("poll");
  assert(isEmpty(slow.waiting("http.fetch")), `backs off after a failure`);
});

test("a_listenbrainz_scrobble_with_no_album_says_unknown_as_the_original", async () => {
  const now =
    '{"payload":{"listens":[{"playing_now":true,"track_metadata":{"track_name":"Song","artist_name":"Band","additional_info":{"recording_mbid":"rec1"}}}]}}';
  const fake = await base().setting("backend", "listenbrainz").start();
  await fake.finish("http.fetch", http_text(200, now));
  const set = fake.last("activity.set");
  assert(includes(stringify(set), "Unknown"), `${set}`);
});
