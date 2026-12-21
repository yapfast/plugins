import { Builder, asString, http_text, includes, isEmpty, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// DeArrow in the helper: a YouTube link is asked about once, then a card.
const BRANDING =
  '{"titles":[{"title":">Honest title","votes":2,"original":false}],"thumbnails":[{"timestamp":12.5,"original":false,"votes":1}]}';
test("a_link_is_asked_about_once_and_then_drawn", async () => {
  const fake = await new Builder("dearrow").start();
  const first = await fake.decorate("discord:1:2", "d:1", "9", "watch https://youtu.be/dQw4w9WgXcQ", false);
  assert(first?.tree == null);
  assert.deepEqual(fake.last("http.fetch").url, "https://sponsor.ajay.app/api/branding?videoID=dQw4w9WgXcQ");
  await fake.finish("http.fetch", http_text(200, BRANDING));
  assert(includes(fake.methods(), "ui.redecorate"));
  const card = await fake.decorate("discord:1:2", "d:1", "9", "watch https://youtu.be/dQw4w9WgXcQ", false);
  assert(includes(words(card?.tree), "Honest title"), `${card}`);
  // The embed's look: the YouTube line with Vencord's logo button, the title, the thumbnail.
  const logo = card?.tree?.rows?.[0]?.cells?.[1];
  assert.deepEqual([asString(logo.src), asString(logo.id)], ["asset:assets/logo.png", "dearrow.dQw4w9WgXcQ"]);
  const image = card?.tree?.rows?.[2]?.cells?.[0];
  assert.deepEqual(image.src, "https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=dQw4w9WgXcQ&time=12.5");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  // Vencord's Dearrow button restores the video, and dearrows it again.
  await fake.click("message", "dearrow.dQw4w9WgXcQ", "d:1");
  const restored = await fake.decorate("discord:1:2", "d:1", "9", "watch https://youtu.be/dQw4w9WgXcQ", false);
  assert(
    !includes(words(restored.tree), "Honest title") && includes(stringify(restored), "Click to dearrow"),
    `${restored}`,
  );
  await fake.click("message", "dearrow.dQw4w9WgXcQ", "d:1");
  const again = await fake.decorate("discord:1:2", "d:1", "9", "watch https://youtu.be/dQw4w9WgXcQ", false);
  assert(includes(words(again.tree), "Honest title"));
  fake.assert_clean();
});

test("text_without_youtube_and_unvoted_videos_draw_nothing", async () => {
  const fake = await new Builder("dearrow").start();
  assert((await fake.decorate("discord:1:2", "d:1", "9", "no links, only yo", false))?.tree == null);
  assert(isEmpty(fake.called_with("http.fetch")));
  await fake.decorate("discord:1:2", "d:2", "9", "https://youtu.be/aaaaaaaaaaa", false);
  await fake.finish("http.fetch", http_text(404, "{}"));
  assert((await fake.decorate("discord:1:2", "d:2", "9", "https://youtu.be/aaaaaaaaaaa", false))?.tree == null);
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("dearrow").start();
  const body = "this one https://youtu.be/dQw4w9WgXcQ and https://www.youtube.com/watch?v=aaaaaaaaaaa";
  await fake.decorate("discord:1:2", "d:1", "9", body, false);
  const long =
    '{"titles":[{"title":"A careful, two hour look at how the new rail line was planned, argued over and finally built, with every vote","votes":3,"original":false}],"thumbnails":[{"timestamp":61.0,"original":false,"votes":2}]}';
  const calls = fake.waiting("http.fetch");
  assert.deepEqual(size(calls), 2, `${inspect(calls)}`);
  await fake.finish("http.fetch", http_text(200, BRANDING));
  await fake.finish("http.fetch", http_text(200, long));
  const card = await fake.decorate("discord:1:2", "d:1", "9", body, false);
  assert(includes(words(card?.tree), "rail line"), `${card}`);
  fake.assert_clean();
  fake.keep_drawings("dearrow");
});
