import { Builder, asArray, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Sticker Blocker in the helper: stickers, people and servers hidden from
// their menus and the page's pickers, and a row carrying a hidden sticker
// has its media hidden, with a card saying so and Unblock and Show once.
const WAVE = "900000000000000001";
const HEART = "900000000000000002";
test("menus_and_the_page_keep_the_lists", async () => {
  const fake = await new Builder("sticker-blocker")
    .answer("servers.list", () => ok([{ id: "500000000000000005", name: "Cats", muted: false, muted_channels: [] }]))
    .answer("servers.details", () =>
      ok({
        roles: [],
        emojis: [],
        stickers: [
          { id: WAVE, name: "wave", format: 1, url: "https://media.discordapp.net/stickers/1.png" },
          { id: HEART, name: "heart", format: 1, url: "https://media.discordapp.net/stickers/2.png" },
        ],
      }),
    )
    .answer("people.friends", () => ok([{ id: "420000000000000042", name: "Ada", avatar: "" }]))
    .answer("people.blocked", () => ok([]))
    .start();
  // A message tells it the sticker's name; the sticker's menu blocks it.
  await fake.event("message_create", "discord:500000000000000005:6", "7", false, {
    id: "d:1",
    room: "discord:500000000000000005:6",
    body: "",
    at: 1,
    author: { id: "700000000000000007", name: "bob" },
    stickers: [{ id: WAVE, name: "wave" }],
  });
  await fake.menu("sticker", WAVE);
  assert(
    fake.toasts.some((t) => t === "wave is hidden now"),
    `${inspect(fake.toasts)}`,
  );
  assert.deepEqual(fake.storage.lists?.blocked?.[0], { id: WAVE, name: "wave" });
  assert(!isEmpty(fake.called_with("ui.redecorate")));
  // A row without stickers is left alone; one carrying the blocked
  // sticker has its media hidden, with a card.
  assert((await fake.decorate("discord:500000000000000005:6", "d:2", "7", "hi", false)) == null);
  const row = await fake.decorate_row("discord:500000000000000005:6", "d:3", "700000000000000007", "", false, true, [
    WAVE,
  ]);
  assert.deepEqual(row?.hide_media, true, `${row}`);
  const card = words(row?.tree);
  assert(includes(card, "Unblock wave") && includes(card, "Show once"), `${card}`);
  assert(includes(stringify(row?.tree), "asset:assets/blocked.png"));
  assert(
    (await fake.decorate_row("discord:500000000000000005:6", "d:4", "7", "", false, false, [HEART])) == null,
    `not blocked`,
  );
  await fake.click("message", "show", "d:3");
  assert(
    (await fake.decorate_row("discord:500000000000000005:6", "d:3", "7", "", false, false, [WAVE])) == null,
    `shown once`,
  );
  // Every sticker, as a setting, from the page's form; a sticker whose
  // name isn't known yet is "this sticker", then its name once seen.
  await fake.change({ block_all: true });
  let all = await fake.decorate_row("discord:500000000000000005:6", "d:5", "7", "", false, false, [HEART]);
  assert(includes(words(all.tree), "Always show this sticker"), `${all}`);
  await fake.event("message_create", "discord:500000000000000005:6", "7", false, {
    id: "d:7",
    room: "discord:500000000000000005:6",
    body: "",
    at: 2,
    author: { id: "700000000000000007", name: "bob" },
    stickers: [{ id: HEART, name: "heart" }],
  });
  all = await fake.decorate_row("discord:500000000000000005:6", "d:5", "7", "", false, false, [HEART]);
  assert(includes(words(all.tree), "Always show heart"), `${all}`);
  await fake.change({ block_all: false });
  // The blocked one again, with the original's red Unblock <name>.
  const blocked = await fake.decorate_row(
    "discord:500000000000000005:6",
    "d:10",
    "700000000000000007",
    "",
    false,
    false,
    [WAVE],
  );
  assert(includes(words(blocked.tree), "Unblock wave"), `${blocked}`);
  // The page lists it, and its pickers add from the server's stickers,
  // friends and servers.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "wave") && includes(page, "Cats") && includes(page, "Ada"), `${page}`);
  const forms = must(asArray(fake.slots["settings.page"]?.rows)).filter(
    (row) => row?.cells?.[0]?.kind === "settings_form",
  );
  assert.deepEqual(size(forms), 2, `the switches are the settings' own form, at the page's top level`);
  await fake.set_widget("settings.page", "pick.allowed.sticker", "heart", "");
  await fake.click("settings.page", "add.allowed", "");
  assert.deepEqual(fake.storage.lists?.allowed?.[0]?.name, "heart");
  await fake.click("settings.page", "add.people", "");
  assert.deepEqual(fake.storage.lists?.people?.[0], { id: "420000000000000042", name: "Ada" });
  await fake.click("settings.page", "add.servers", "");
  assert.deepEqual(fake.storage.lists?.servers?.[0], { id: "500000000000000005", name: "Cats" });
  await fake.click("settings.page", "remove.blocked.0", "");
  assert.deepEqual(fake.storage.lists?.blocked, []);
  fake.keep_drawings("sticker-blocker");
  // A person's and a server's menus flip them.
  await fake.menu("server", "500000000000000005");
  assert(
    fake.toasts.some((t) => t === "Stickers in Cats show again"),
    `${inspect(fake.toasts)}`,
  );
  await fake.menu("person", "discord:700000000000000007");
  assert(
    fake.toasts.some((t) => t === "bob's stickers are hidden now"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});
