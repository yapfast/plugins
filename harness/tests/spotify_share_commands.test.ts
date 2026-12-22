import { Builder, asString, includes, isEmpty, must, ok, pending, test } from "../src/helpers";
import assert from "node:assert/strict";
// Spotify Share Commands in the helper: each command reads what plays and
// sends a link, with the message in front; nothing playing says so.
test("the_commands_share_what_plays", async () => {
  const fake = await new Builder("spotify-share-commands")
    .answer("spotify.now", () =>
      ok({ playing: true, track: "Song", artists: ["Ada"], album: "Alb", uri: "spotify:track:xyz" }),
    )
    .start();
  await fake.command_in("track", { message: "listen" }, "discord:1:2");
  assert.deepEqual(fake.last("messages.send"), {
    room: "discord:1:2",
    body: "listen https://open.spotify.com/track/xyz",
  });
  await fake.command_in("artist", {}, "discord:1:2");
  assert.deepEqual(fake.last("messages.send").body, "https://open.spotify.com/search/Ada/artists");
  await fake.command_in("album", {}, "discord:1:2");
  assert(must(asString(fake.last("messages.send").body)).endsWith("/albums"));
  fake.assert_clean();
});

test("a_late_answer_still_sends_and_silence_is_said", async () => {
  const fake = await new Builder("spotify-share-commands").answer("spotify.now", () => pending("1")).start();
  await fake.command_in("track", {}, "discord:1:2");
  assert(isEmpty(fake.called_with("messages.send")));
  await fake.finish("spotify.now", ok({ playing: false }));
  assert(isEmpty(fake.called_with("messages.send")));
  assert(
    includes(must(fake.toasts.at(-1)), "not listening") && isEmpty(fake.notices),
    `a corner card, no strip over the chat`,
  );
  fake.keep_drawings("spotify-share-commands");
  fake.assert_clean();
});
