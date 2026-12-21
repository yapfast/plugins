import {
  Builder,
  asArray,
  denied,
  includes,
  isEmpty,
  message,
  must,
  ok,
  person,
  size,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Show Message Embeds in the helper: Show embed unfurls the links that have no
// embed and draws them under the message; Remove embed hides the message's embeds.
const ROOM = "discord:1:2";
const ID = "d:123456789012345678";
async function with_links(embeds) {
  const view: Record<string, any> = message(
    ROOM,
    ID,
    person("9", "Ada", null),
    "look https://youtu.be/dQw4w9WgXcQ and https://plain.example/page",
    "look https://youtu.be/dQw4w9WgXcQ and https://plain.example/page",
  );
  view.embeds = embeds;
  return await new Builder("show-message-embeds")
    .answer("messages.get", () => ok(structuredClone(view)))
    .unfurls((url) => {
      return includes(url, "plain.example")
        ? [
            {
              type: "link",
              url: url,
              title: "A page",
              description: "What the page says",
              provider: "Plain",
              colour: "#336699",
              thumbnail: { proxy_url: "https://images-ext-1.discordapp.net/t.png" },
            },
          ]
        : [];
    })
    .start();
}

function plain(d) {
  return d == null || ["tree", "hide_embeds"].every((k) => d?.[k] == null);
}

test("show_embed_unfurls_only_the_links_without_one", async () => {
  const fake = await with_links([{ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", title: "A video" }]);
  assert(plain(await fake.decorate(ROOM, ID, "9", "x", false)));
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  const asked = fake.called_with("discord.unfurl");
  assert.deepEqual(size(asked), 1);
  assert.deepEqual(asked[0]?.urls, ["https://plain.example/page"], `the YouTube link already has its embed`);
  const drawn = await fake.decorate(ROOM, ID, "9", "x", false);
  const text = words(drawn.tree);
  assert(includes(text, "A page") && includes(text, "What the page says") && includes(text, "Plain"), `${text}`);
  assert.deepEqual(drawn.tree?.rows?.[0]?.colour, "#336699", `${drawn}`);
  assert(drawn.hide_embeds == null);
  assert(includes(fake.methods(), "ui.redecorate"));
  fake.assert_clean();
});

test("the_pictures_setting_and_the_host_check_for_pictures", async () => {
  const fake = await with_links([]);
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  const withValue = must(JSON.stringify(await fake.decorate(ROOM, ID, "9", "x", false)));
  assert(includes(withValue, "images-ext-1.discordapp.net"), `${withValue}`);
  await fake.change({ pictures: false });
  const without = must(JSON.stringify(await fake.decorate(ROOM, ID, "9", "x", false)));
  assert(!includes(without, "images-ext-1"), `${without}`);
  fake.assert_clean();
});

test("max_links_limits_the_lookup", async () => {
  const fake = await with_links([]);
  await fake.change({ max_links: 1 });
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  assert.deepEqual(size(must(asArray(fake.called_with("discord.unfurl")[0]?.urls))), 1);
});

test("remove_embed_hides_for_this_person_and_show_brings_it_back", async () => {
  const fake = await with_links([]);
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  await fake.menu_with("sme-remove", ID, ROOM, null);
  const hidden = await fake.decorate(ROOM, ID, "9", "x", false);
  assert.deepEqual(hidden.hide_embeds, true, `${hidden}`);
  assert(hidden.tree == null, `what was shown goes too`);
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  const back = await fake.decorate(ROOM, ID, "9", "x", false);
  assert(back.hide_embeds == null && back.tree != null, `${back}`);
  fake.assert_clean();
});

test("a_message_with_every_embed_or_no_embed_found_says_so_quietly", async () => {
  const fake = await with_links([
    { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    { url: "https://plain.example/page" },
  ]);
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  assert(isEmpty(fake.called_with("discord.unfurl")));
  assert(plain(await fake.decorate(ROOM, ID, "9", "x", false)));
  assert(includes(fake.methods(), "ui.toast"));
  // Discord gives no embed for the link: a toast, nothing drawn.
  const none = await new Builder("show-message-embeds")
    .answer("messages.get", () =>
      ok(message(ROOM, ID, person("9", "Ada", null), "https://plain.example/", "https://plain.example/")),
    )
    .unfurls(() => [])
    .start();
  await none.menu_with("sme-show", ID, ROOM, null);
  await none.settle();
  assert(plain(await none.decorate(ROOM, ID, "9", "x", false)));
  assert(includes(none.methods(), "ui.toast"));
  none.assert_clean();
});

test("the_failure_toast_can_be_turned_off", async () => {
  const fake = await new Builder("show-message-embeds")
    .setting("failure_toast", false)
    .answer("messages.get", () =>
      ok(message(ROOM, ID, person("9", "Ada", null), "https://plain.example/", "https://plain.example/")),
    )
    .unfurls(() => [])
    .start();
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  assert(!includes(fake.methods(), "ui.toast"));
  fake.assert_clean();
});

test("a_failed_read_is_quiet_and_start_up_needs_no_settings", async () => {
  const fake = await new Builder("show-message-embeds").answer("messages.get", () => denied("no")).start();
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  assert(plain(await fake.decorate(ROOM, ID, "9", "x", false)));
  fake.assert_clean();
});

test("drawn_for_the_screenshots", async () => {
  const fake = await with_links([]);
  await fake.menu_with("sme-show", ID, ROOM, null);
  await fake.settle();
  await fake.decorate(ROOM, ID, "9", "look", false);
  fake.assert_clean();
  fake.keep_drawings("show-message-embeds");
});

test("remove_embed_on_a_message_without_embeds_says_so_and_hides_nothing", async () => {
  const fake = await with_links([]);
  await fake.menu_with("sme-remove", ID, ROOM, null);
  await fake.settle();
  assert.deepEqual(size(fake.called_with("messages.get")), 1);
  assert(includes(fake.methods(), "ui.toast"));
  assert(plain(await fake.decorate(ROOM, ID, "9", "x", false)), `nothing to hide`);
  fake.assert_clean();
});

test("remove_embed_on_a_message_with_embeds_hides_them_quietly", async () => {
  const fake = await with_links([{ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }]);
  await fake.menu_with("sme-remove", ID, ROOM, null);
  await fake.settle();
  assert(!includes(fake.methods(), "ui.toast"));
  assert.deepEqual((await fake.decorate(ROOM, ID, "9", "x", false))?.hide_embeds, true);
  fake.assert_clean();
});
