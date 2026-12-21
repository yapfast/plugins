import { Builder, asString, http_text, includes, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// GIF Provider Switcher, function pass: what is fetched and what a pick puts on the wire.
const TENOR =
  '{"results":[{"content_description":"a cat","itemurl":"https://tenor.com/view/cat-1","id":"77","media":[{"tinygif":{"url":"https://media.tenor.com/c.gif"}}]}]}';
const GIPHY =
  '{"data":[{"title":"dog","url":"https://giphy.com/gifs/dog-2","images":{"fixed_height_small":{"url":"https://media2.giphy.com/d.gif"}}}]}';
test("a_pick_in_a_real_room_sends_or_inserts_the_page_link_only", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("gif-provider-switcher").setting("when_picked", "insert").start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  await fake.set_widget("picker.tab", "q", "a cat & dog", "");
  await fake.click("picker.tab", "search", "");
  const url = must(asString(fake.waiting("http.fetch")[0]?.url));
  assert(
    includes(url, "q=a%20cat%20%26%20dog") &&
      includes(url, "key=3Z0688EVWYKH&locale=en_gb") &&
      !includes(url, "contentfilter="),
    `${url}`,
  );
  await fake.finish("http.fetch", http_text(200, TENOR));
  // subject empty: the picker tab's room is the one last selected.
  await fake.click("picker.tab", "g0", "");
  assert.deepEqual(fake.last("composer.insert"), { room: room, text: "https://tenor.com/view/cat-1 " });
  await fake.change({ when_picked: "send" });
  await fake.click("picker.tab", "g0", "");
  assert.deepEqual(fake.last("messages.send"), { room: room, body: "https://tenor.com/view/cat-1" });
});

test("giphy_and_the_rating_and_count_settings", async () => {
  const fake = await new Builder("gif-provider-switcher")
    .setting("provider", "giphy")
    .setting("when_picked", "insert")
    .setting("rating", "pg-13")
    .setting("count", 7)
    .start();
  await fake.set_widget("picker.tab", "q", "dog", "");
  await fake.click("picker.tab", "search", "");
  const url = must(asString(fake.waiting("http.fetch")[0]?.url));
  assert.deepEqual(
    url,
    "https://api.giphy.com/v1/gifs/search?api_key=Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g&lang=en&q=dog&limit=7&rating=pg-13",
  );
  await fake.finish("http.fetch", http_text(200, GIPHY));
  const dm = real.dm_room(real.DM_CHANNEL);
  await fake.click("picker.tab", "g0", dm);
  assert.deepEqual(
    fake.last("composer.insert"),
    { room: dm, text: "https://giphy.com/gifs/dog-2 " },
    `a subject room wins`,
  );
});

test("started_after_the_room_was_opened", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const selected = structuredClone(room);
  const fake = await new Builder("gif-provider-switcher")
    .setting("when_picked", "insert")
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await fake.click("picker.tab", "search", "");
  await fake.finish("http.fetch", http_text(200, TENOR));
  await fake.click("picker.tab", "g0", "");
  assert.deepEqual(fake.last("composer.insert").room, room);
});
