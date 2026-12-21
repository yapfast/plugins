import { Builder, asString, base64, includes, isEmpty, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Expression Manager in the helper: a reaction's, a sticker's and a
// picture's menus open the clone dialog, which reads the file, adds it to a
// server, saves it and copies its link.
const PNG = Buffer.from("\x89PNG\r\n\x1a\n\0\0\0\rIHDR", "latin1");
const GIF = Buffer.from("GIF89a\x01\0\x01\0", "latin1");
const SERVER = "500000000000000005";
const OTHER = "600000000000000006";
async function makeFake() {
  return await new Builder("expression-manager")
    .answer("media.get", (payload) => {
      const url = asString(payload?.url) ?? "";
      const bytes = includes(url, "/stickers/777")
        ? Buffer.from('{"v":"5.7"}', "latin1")
        : url.endsWith(".gif")
          ? GIF
          : PNG;
      return ok({ bytes: size(bytes), bytes_base64: base64(bytes) });
    })
    .answer("messages.get", () =>
      ok({
        id: "d:55",
        room: "discord:500000000000000005:6",
        body: "",
        at: 1,
        author: { id: "7", name: "bob" },
        attachments: [
          {
            id: "1",
            name: "dancing cat.gif",
            bytes: 10,
            media: "https://cdn.discordapp.com/attachments/6/55/dancing_cat.gif",
          },
        ],
      }),
    )
    .answer("servers.list", () =>
      ok([
        {
          id: SERVER,
          name: "Cats",
          muted: false,
          muted_channels: [],
          permissions: "8796093022208",
          icon: "https://cdn.discordapp.com/icons/500000000000000005/abc.png",
        },
        { id: OTHER, name: "Dogs", muted: false, muted_channels: [], permissions: "1024" },
      ]),
    )
    .answer("servers.details", (payload) => {
      const emojis =
        payload?.server === SERVER
          ? [{ id: "123456", name: "kekw", animated: false, url: "", available: true }]
          : [{ id: "9", name: "party", animated: true, url: "", available: true }];
      return ok({ roles: [], emojis: emojis, stickers: [] });
    })
    .answer("rooms.selected", () =>
      ok({ id: "discord:500000000000000005:6", name: "general", network: "discord", server: SERVER }),
    )
    .start();
}

test("an_emoji_is_cloned_saved_and_its_link_copied", async () => {
  const fake = await makeFake();
  // The emoji menu names a custom emoji `name:id`, and its input carries the emoji.
  const input = (name, id, animated) => ({ key: `${name}:${id}`, id: id, name: name, animated: animated });
  await fake.menu_with("emoji", "kekw:123456", null, input("kekw", "123456", false));
  assert(isEmpty(fake.called_with("servers.details")), `no list is read for an emoji whose id came with the menu`);
  assert.deepEqual(fake.last("media.get").url, "https://cdn.discordapp.com/emojis/123456.png");
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Clone :kekw:") && includes(dialog, "PNG, 1 KB"), `${dialog}`);
  // Cats has an icon, so it's a round tile; Dogs isn't offered: no permission to add there.
  const tree = stringify(fake.slots.dialog);
  assert(
    includes(tree, '"kind":"tile"') &&
      includes(tree, "https://cdn.discordapp.com/icons/500000000000000005/abc.png?size=64"),
    `${tree}`,
  );
  assert(!includes(tree, "Dogs"), `${tree}`);
  await fake.click("dialog", "srv.0", "");
  const added = fake.last("discord.add_emoji");
  assert.deepEqual(added.server, SERVER);
  assert.deepEqual(added.name, "kekw");
  assert.deepEqual(added.image_base64, base64(PNG));
  assert(
    fake.toasts.some((t) => t === "Successfully cloned kekw to Cats!"),
    `${inspect(fake.toasts)}`,
  );
  fake.keep_drawings("expression-manager");
  await fake.set_widget("dialog", "name", "kekw2", "");
  await fake.click("dialog", "save", "");
  const saved = fake.waiting("files.save");
  assert.deepEqual(saved[0]?.name, "kekw2.png");
  await fake.finish("files.save", ok({ saved: true, name: "kekw2.png" }));
  await fake.click("dialog", "copy", "");
  assert.deepEqual(
    fake.last("clipboard.write").text,
    "https://cdn.discordapp.com/emojis/123456.png?size=128&quality=lossless",
  );
  // An animated one, as the input says.
  await fake.menu_with("emoji-copy", "party:9", null, input("party", "9", true));
  assert.deepEqual(
    fake.last("clipboard.write").text,
    "https://cdn.discordapp.com/emojis/9.gif?size=128&quality=lossless",
  );
  await fake.menu("emoji", "👍");
  assert(fake.toasts.some((t) => t.startsWith("That's a Unicode emoji")));
  // A picture's menu, with the conversation asked for.
  await fake.menu("image-emoji", "d:55:0");
  assert.deepEqual(fake.last("messages.get"), { message: "d:55", room: "discord:500000000000000005:6" });
  fake.assert_clean();
});

test("stickers_and_pictures", async () => {
  const fake = await makeFake();
  await fake.event("room_selected", "discord:500000000000000005:6", null, true, {});
  await fake.event("message_create", "discord:500000000000000005:6", "7", false, {
    id: "d:1",
    room: "discord:500000000000000005:6",
    body: "",
    at: 1,
    author: { id: "7", name: "bob" },
    stickers: [{ id: "777", name: "wave" }],
  });
  // A Lottie sticker can't be uploaded, and the dialog says why.
  await fake.menu("sticker", "777");
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Clone the sticker wave") && includes(dialog, "Lottie"), `${dialog}`);
  await fake.menu("sticker-open", "777");
  assert.deepEqual(fake.last("open.url").url, "https://media.discordapp.net/stickers/777.png?size=512&lossless=true");
  // A picture in a message becomes a sticker.
  await fake.menu("image-sticker", "d:55:0");
  assert.deepEqual(fake.last("messages.get"), { message: "d:55", room: "discord:500000000000000005:6" });
  assert.deepEqual(fake.last("media.get").url, "https://cdn.discordapp.com/attachments/6/55/dancing_cat.gif");
  await fake.click("dialog", "srv.0", "");
  const added = fake.last("discord.add_sticker");
  assert.deepEqual(added.name, "dancing cat");
  assert.deepEqual(added.tags, "👻");
  assert.deepEqual(added.image_base64, base64(GIF));
  fake.assert_clean();
});
