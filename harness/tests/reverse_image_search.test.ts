import { Builder, asString, denied, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Reverse Image Search in the helper: a picture's row lists the engines that
// are on, a click opens one (or all), and the row can go straight to one.
const ROOM = "discord:111111111111111111:222222222222222222";
const CAT = "https://cdn.discordapp.com/attachments/2/3/cat.png?ex=1&is=2&hm=3";
const CAT_ENCODED = "https%3A%2F%2Fcdn.discordapp.com%2Fattachments%2F2%2F3%2Fcat.png%3Fex%3D1%26is%3D2%26hm%3D3";
function makeFake() {
  return new Builder("reverse-image-search")
    .answer("servers.list", () =>
      ok([
        {
          id: "111111111111111111",
          name: "Cats",
          icon: "https://cdn.discordapp.com/icons/111111111111111111/abc.png",
          muted: false,
        },
      ]),
    )
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "175928847299117063") {
          return ok({
            id: "175928847299117063",
            name: "ada",
            display_name: "Ada",
            avatar: "https://cdn.discordapp.com/avatars/175928847299117063/abc.webp?size=128",
          });
        } else {
          return ok({ id: "999", name: "nobody" });
        }
      })(),
    )
    .answer("messages.get", () => {
      return ok({
        id: "d:9",
        room: ROOM,
        body: "",
        at: 1,
        author: { id: "5", name: "bo" },
        attachments: [
          { id: "d:9:0", name: "notes.txt", bytes: 20, media: "https://cdn.discordapp.com/attachments/2/4/notes.txt" },
          { id: "d:9:1", name: "cat.png", bytes: 2000, media: CAT },
        ],
      });
    });
}

test("the_engines_are_offered_and_opened", async () => {
  const fake = await makeFake()
    .setting("tracemoe", true)
    .setting("custom", [
      { name: "Mine", url: "https://mine.test/find/{raw}", on: true },
      { name: "Off", url: "https://off.test/?u=", on: false },
    ])
    .start();
  // Its settings page is drawn, the manifest's form in sections.
  const page = fake.slots["settings.page"];
  assert(includes(words(page), "Your own engines") && includes(stringify(page), "settings_form"), `${page}`);
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("image", "d:9:1");
  const shown = words(fake.slots.dialog);
  for (const name of ["Google", "Yandex", "SauceNAO", "IQDB", "Bing", "TinEye", "ImgOps", "trace.moe", "Mine", "All"]) {
    assert(includes(shown, name), `${name} in ${shown}`);
  }
  assert(!includes(shown, "Baidu") && !includes(shown, "Off"), `${shown}`);
  fake.keep_drawings("reverse-image-search");
  await fake.click("dialog", "engine.0", ROOM);
  assert.deepEqual(fake.last("open.url"), { url: `https://lens.google.com/uploadbyurl?url=${CAT_ENCODED}` });
  // The custom engine, in the list after the built-in ones.
  await fake.click("dialog", "engine.8", ROOM);
  assert.deepEqual(fake.last("open.url"), { url: `https://mine.test/find/${CAT}` });
  fake.clear();
  await fake.click("dialog", "engine.all", ROOM);
  assert.deepEqual(size(fake.called_with("open.url")), 9);
  fake.assert_clean();
});

test("the_row_can_go_straight_to_one_or_all", async () => {
  // Woken by the menu, with no room seen yet: it asks which is open.
  const fake = await makeFake()
    .setting("row", "yandex")
    .answer("rooms.selected", () => ok({ id: ROOM, name: "general", network: "discord", server: "111111111111111111" }))
    .start();
  await fake.menu("image", "d:9:1");
  assert.deepEqual(fake.last("messages.get"), { room: ROOM, message: "d:9" });
  assert.deepEqual(fake.last("open.url"), { url: `https://yandex.com/images/search?rpt=imageview&url=${CAT_ENCODED}` });
  assert(!Object.hasOwn(fake.slots, "dialog"));
  await fake.change({ row: "all", bing: false });
  fake.clear();
  await fake.menu("sticker", "749054660769218631");
  let opened = fake.called_with("open.url");
  assert.deepEqual(size(opened), 6, `${inspect(opened)}`);
  assert(must(asString(opened[0]?.url)).endsWith("stickers%2F749054660769218631.png%3Fsize%3D320"));
  // A server's icon, from the server list.
  fake.clear();
  await fake.menu("server", "111111111111111111");
  opened = fake.called_with("open.url");
  assert.deepEqual(size(opened), 6, `${inspect(opened)}`);
  assert(
    must(asString(opened[0]?.url)).endsWith("icons%2F111111111111111111%2Fabc.png%3Fsize%3D1024"),
    `${inspect(opened)}`,
  );
  // A person's avatar, at its biggest as a PNG.
  fake.clear();
  await fake.menu("avatar", "175928847299117063");
  opened = fake.called_with("open.url");
  assert.deepEqual(size(opened), 6, `${inspect(opened)}`);
  assert(
    must(asString(opened[0]?.url)).endsWith("avatars%2F175928847299117063%2Fabc.png%3Fsize%3D1024"),
    `${inspect(opened)}`,
  );
  // A reaction's custom emoji (ImageUtilities' Custom Emojis place).
  fake.clear();
  await fake.menu("emoji", "kekw:123456789012345678");
  opened = fake.called_with("open.url");
  assert.deepEqual(size(opened), 6, `${inspect(opened)}`);
  assert(must(asString(opened[0]?.url)).endsWith("emojis%2F123456789012345678.png"), `${inspect(opened)}`);
  // Someone Yapfast has no avatar of: said.
  fake.clear();
  await fake.menu("avatar", "999");
  assert(isEmpty(fake.called_with("open.url")));
  assert(includes(must(fake.toasts.at(-1)), "no picture"), `${inspect(fake.toasts)}`);
  // Nothing on: said, nothing opened.
  const off = ["google_lens", "yandex", "saucenao", "iqdb", "tineye", "imgops"].map((k) => [stringify(k), false]);
  await fake.change(Object.fromEntries(off));
  fake.clear();
  await fake.menu("image", "d:9:1");
  assert(isEmpty(fake.called_with("open.url")));
  assert(fake.toasts.some((t) => includes(t, "No search engine is on")));
  fake.assert_clean();
});

test("a_late_open_is_offered_as_a_list_to_click", async () => {
  // The server list answered after the click had gone stale: Yapfast
  // refuses the open, and the engines are offered to click instead.
  const fake = await makeFake()
    .setting("row", "all")
    .answer("open.url", () => denied("`open.url` needs a recent click"))
    .start();
  await fake.menu("server", "111111111111111111");
  assert.deepEqual(size(fake.called_with("open.url")), 1, `it stops at the first refusal`);
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Google") && includes(shown, "Cats's icon"), `${shown}`);
  fake.assert_clean();
});
