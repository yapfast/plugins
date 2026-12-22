import { Builder, asString, http_text, includes, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// GIF Provider Switcher in the helper: the tab searches the chosen provider
// with the original's keys and a pick is sent, or goes into the composer.
test("a_search_shows_gifs_and_a_pick_is_sent_as_the_original_does", async () => {
  const fake = await new Builder("gif-provider-switcher")
    .answer("app.locale", () => ok({ locale: "en-US", utc_offset_minutes: 0 }))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.set_widget("picker.tab", "q", "cats", "discord:1:2");
  await fake.click("picker.tab", "search", "discord:1:2");
  const asked = fake.waiting("http.fetch");
  assert(
    must(asString(asked[0]?.url)).startsWith("https://api.tenor.com/v1/search?key=3Z0688EVWYKH&locale=en_us") &&
      includes(must(asString(asked[0]?.url)), "q=cats"),
  );
  const body = stringify({
    results: [
      {
        id: "77",
        title: "a cat",
        itemurl: "https://tenor.com/view/cat",
        media: [{ tinygif: { url: "https://media.tenor.com/c.gif" } }],
      },
    ],
  });
  await fake.finish("http.fetch", http_text(200, body));
  assert(includes(stringify(fake.slots["picker.tab"]), "https://media.tenor.com/c.gif"));
  await fake.click("picker.tab", "g0", "discord:1:2");
  assert.deepEqual(fake.last("messages.send"), { room: "discord:1:2", body: "https://tenor.com/view/cat" });
  const share = fake.waiting("http.fetch");
  assert.deepEqual(share[0]?.url, "https://api.tenor.com/v1/registershare?key=3Z0688EVWYKH&locale=en_us&id=77&q=cats");
  await fake.finish("http.fetch", http_text(200, "{}"));
  await fake.change({ when_picked: "insert" });
  await fake.click("picker.tab", "g0", "discord:1:2");
  assert.deepEqual(fake.last("composer.insert"), { room: "discord:1:2", text: "https://tenor.com/view/cat " });
  await fake.finish("http.fetch", http_text(200, "{}"));
  fake.keep_drawings("gif-provider-switcher");
  fake.assert_clean();
});

test("giphy_can_be_chosen_and_trending_needs_no_search_words", async () => {
  const fake = await new Builder("gif-provider-switcher").start();
  await fake.set_widget("picker.tab", "provider", "giphy", "");
  const url = must(asString(fake.waiting("http.fetch")[0]?.url));
  assert(
    url.startsWith("https://api.giphy.com/v1/gifs/trending?api_key=Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g&lang=en"),
    `${url}`,
  );
  assert(!includes(url, "rating="), `the original asks for no rating: ${url}`);
  fake.assert_clean();
});

test("several_providers_and_klipy", async () => {
  const fake = await new Builder("gif-provider-switcher").setting("both", true).start();
  await fake.set_widget("picker.tab", "q", "cats", "");
  await fake.click("picker.tab", "search", "");
  const asked = fake.waiting("http.fetch");
  assert.deepEqual(size(asked), 2, `Tenor and Giphy together: ${inspect(asked)}`);
  const tenor = stringify({
    results: [
      {
        id: "1",
        title: "t",
        itemurl: "https://tenor.com/view/t",
        media: [{ tinygif: { url: "https://media.tenor.com/t.gif" } }],
      },
    ],
  });
  const giphy = stringify({
    data: [
      {
        title: "g",
        url: "https://giphy.com/gifs/g",
        images: { fixed_height_small: { url: "https://media2.giphy.com/g.gif" } },
      },
    ],
  });
  for (const request of asked) {
    const url = must(asString(request.url));
    const body = includes(url, "tenor") ? tenor : giphy;
    await fake.finish("http.fetch", http_text(200, body));
  }
  const tab = stringify(fake.slots["picker.tab"]);
  assert(
    includes(tab, "media.tenor.com/t.gif") &&
      includes(tab, "media2.giphy.com/g.gif") &&
      includes(tab, "Search Tenor and Giphy"),
    `${tab}`,
  );
  await fake.set_widget("picker.tab", "provider", "Klipy", "");
  assert(includes(words(fake.slots["picker.tab"]), "Klipy is Discord's own GIF search"));
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"both"'), `${page}`);
  fake.keep_drawings("gif-provider-switcher-page");
  fake.assert_clean();
});

// The tab draws a picture's first frame and a picture may be 752 KiB: it asks for the still each
// provider sends (the original's `preview`), never the animated rendition that can be over the cap.
test("the_tab_draws_the_stills_not_the_animated_renditions", async () => {
  const fake = await new Builder("gif-provider-switcher").setting("both", true).start();
  await fake.set_widget("picker.tab", "q", "cats", "");
  await fake.click("picker.tab", "search", "");
  const asked = fake.waiting("http.fetch");
  const tenor = stringify({
    results: [
      {
        id: "1",
        title: "t",
        itemurl: "https://tenor.com/view/t",
        media: [{ tinygif: { url: "https://media.tenor.com/t/M.gif", preview: "https://media.tenor.com/t/N.png" } }],
      },
    ],
  });
  const giphy = stringify({
    data: [
      {
        title: "g",
        url: "https://giphy.com/gifs/g",
        images: {
          fixed_height_small: { url: "https://media1.giphy.com/g/100.gif" },
          fixed_height_small_still: { url: "https://media1.giphy.com/g/100_s.gif" },
        },
      },
    ],
  });
  for (const request of asked) {
    const body = includes(must(asString(request.url)), "tenor") ? tenor : giphy;
    await fake.finish("http.fetch", http_text(200, body));
  }
  const tab = stringify(fake.slots["picker.tab"]);
  assert(includes(tab, "t/N.png") && includes(tab, "g/100_s.gif"), `${tab}`);
  assert(!includes(tab, "M.gif") && !includes(tab, "g/100.gif"), `${tab}`);
});
