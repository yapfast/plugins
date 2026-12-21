import { Builder, http_text, includes, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// DeArrow with the real decorate request: the body is the TIMELINE body (mentions as `@Name`,
// links as typed), the message is `d:<snowflake>`, the click comes back from the row.
const BRANDING =
  '{"titles":[{"title":">Honest title","votes":2,"original":false}],"thumbnails":[{"timestamp":12.5,"original":false,"votes":1}]}';
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function body(link) {
  return real.shown_text([
    real.Text("hey "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(` watch ${link} `),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  ]);
}

test("a_video_in_a_rendered_body_is_asked_for_and_drawn_with_the_right_urls", async () => {
  const fake = await new Builder("dearrow").start();
  const id = real.message_id(real.MESSAGE);
  const text = body("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s");
  await fake.decorate(room(), id, "Alice", text, false);
  assert.deepEqual(fake.last("http.fetch").url, "https://sponsor.ajay.app/api/branding?videoID=dQw4w9WgXcQ");
  await fake.finish("http.fetch", http_text(200, BRANDING));
  const card = await fake.decorate(room(), id, "Alice", text, false);
  assert(includes(words(card?.tree), "Honest title"), `${card}`);
  const tree = stringify(card?.tree);
  assert(includes(tree, "getThumbnail?videoID=dQw4w9WgXcQ&time=12.5"), `${tree}`);
  assert(!includes(tree, "discord:") && !includes(tree, "d:1400"), `no Yapfast id in what is drawn: ${tree}`);
  // The click's widget id carries the VIDEO id, whatever message it is on.
  await fake.click("message", "dearrow.dQw4w9WgXcQ", id);
  const flipped = await fake.decorate(room(), id, "Alice", text, false);
  assert(!includes(words(flipped.tree), "Honest title"), `${flipped}`);
});

test("settings_choose_titles_thumbnails_and_the_button", async () => {
  const fake = await new Builder("dearrow").start();
  const text = body("https://youtu.be/aaaaaaaaaaa");
  await fake.decorate(room(), "d:1", "Alice", text, false);
  await fake.finish("http.fetch", http_text(200, BRANDING));
  await fake.change({ replace_elements: "titles" });
  const titles = await fake.decorate(room(), "d:1", "Alice", text, false);
  assert(includes(words(titles.tree), "Honest title") && !includes(stringify(titles), "getThumbnail"), `${titles}`);
  await fake.change({ replace_elements: "thumbnails" });
  const thumbs = await fake.decorate(room(), "d:1", "Alice", text, false);
  assert(!includes(words(thumbs.tree), "Honest title") && includes(stringify(thumbs), "getThumbnail"), `${thumbs}`);
  await fake.change({ replace_elements: "all", hide_button: true });
  assert(!includes(stringify(await fake.decorate(room(), "d:1", "Alice", text, false)), "dearrow.aaaaaaaaaaa"));
  // Your own links: only when asked.
  await fake.change({ mine: false, hide_button: false });
  assert((await fake.decorate(room(), "d:2", "Me", text, true))?.tree == null);
});
