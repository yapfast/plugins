import { Builder, asString, base64, includes, isEmpty, must, ok, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Expression Manager with the real shapes: the emoji menu gives `name:id` (and the emoji in its
// input), the picture menu gives `d:<id>:<index>`, servers are BARE everywhere (also for
// `discord.add_emoji`), and the open room arrives as a start-up `room_selected`.
const PNG = Buffer.from("\x89PNG\r\n\x1a\n\0\0\0\rIHDR", "latin1");
async function makeFake() {
  return await new Builder("expression-manager")
    .answer("media.get", () => ok({ bytes: size(PNG), bytes_base64: base64(PNG) }))
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .answer("servers.list", () =>
      ok([
        { id: real.GUILD, name: "Cats", muted: false, muted_channels: [], permissions: "8" },
        { id: "1300000000000000099", name: "Dogs", muted: false, muted_channels: [], permissions: "8" },
      ]),
    )
    .answer("servers.details", (p) => {
      const emojis =
        p.server === real.GUILD ? [{ id: real.EMOJI, name: "wave", animated: false, url: "", available: true }] : [];
      return ok({ roles: [], emojis: emojis, stickers: [] });
    })
    .answer("messages.get", (p) => {
      const view = real.timeline_message(
        real.room(real.GUILD, real.CHANNEL),
        must(asString(p.message)),
        real.ME,
        "Me",
        [],
      );
      view.attachments = [
        {
          id: `${must(asString(p.message))}:0`,
          name: "my cat.png",
          bytes: 10,
          media: "https://cdn.discordapp.com/attachments/1/2/my_cat.png",
        },
      ];
      return ok(view);
    })
    .start();
}

test("an_emoji_names_its_id_and_the_clone_goes_to_a_bare_server", async () => {
  const fake = await makeFake();
  await fake.menu_with(
    "emoji",
    real.menu_emoji("wave", real.EMOJI),
    null,
    real.menu_emoji_input("wave", real.EMOJI, false),
  );
  assert(isEmpty(fake.called_with("servers.details")), `the emoji's id came with the menu: no list is read for it`);
  assert.deepEqual(fake.last("media.get").url, `https://cdn.discordapp.com/emojis/${real.EMOJI}.png`);
  await fake.click("dialog", "srv.0", "");
  const added = fake.last("discord.add_emoji");
  assert(added.server === real.GUILD || added.server === "1300000000000000099", `${added}`);
  assert.deepEqual(added.name, "wave");
  fake.assert_clean();
});

test("copy_link_text_has_the_emoji_id_and_no_internal_prefix", async () => {
  const fake = await makeFake();
  await fake.menu_with(
    "emoji-copy",
    real.menu_emoji("wave", real.EMOJI),
    null,
    real.menu_emoji_input("wave", real.EMOJI, false),
  );
  const text = must(asString(fake.last("clipboard.write").text));
  assert.deepEqual(text, `https://cdn.discordapp.com/emojis/${real.EMOJI}.png?size=128&quality=lossless`);
  // An animated emoji, as the menu input says.
  await fake.menu_with(
    "emoji-copy",
    real.menu_emoji("wave", real.EMOJI),
    null,
    real.menu_emoji_input("wave", real.EMOJI, true),
  );
  assert(includes(must(asString(fake.last("clipboard.write").text)), `${real.EMOJI}.gif`));
  await fake.menu("sticker-copy", real.STICKER);
  assert.deepEqual(
    fake.last("clipboard.write").text,
    `https://media.discordapp.net/stickers/${real.STICKER}.png?size=512&lossless=true`,
  );
});

test("a_picture_on_your_own_sent_row_is_looked_up_by_its_row_id", async () => {
  const fake = await makeFake();
  const row = real.sent_row_id("1400000000000000777");
  await fake.menu("image-emoji", real.menu_image(row, 0));
  assert.deepEqual(fake.last("messages.get"), { room: real.room(real.GUILD, real.CHANNEL), message: row });
  assert.deepEqual(fake.last("media.get").url, "https://cdn.discordapp.com/attachments/1/2/my_cat.png");
  const dialog = stringify(fake.slots.dialog);
  assert(!includes(dialog, "n:1400"), `the row id never reaches the dialog: ${dialog}`);
  await fake.click("dialog", "srv.0", "");
  assert.deepEqual(fake.last("discord.add_emoji").name, "my_cat");
});

test("settings_put_the_last_server_first_name_the_sticker_tag_and_silence_toasts", async () => {
  const fake = await makeFake();
  await fake.change({ sticker_tags: "🐱" });
  await fake.menu("image-sticker", real.menu_image("d:1400000000000000001", 0));
  await fake.click("dialog", "srv.1", "");
  const sticker = fake.last("discord.add_sticker");
  assert.deepEqual(sticker.tags, "🐱");
  assert(!includes(must(asString(sticker.server)), ":"), `a bare server: ${sticker}`);
  assert(
    fake.toasts.some((t) => t.startsWith("Successfully cloned")),
    `${inspect(fake.toasts)}`,
  );
  fake.toasts.length = 0;
  await fake.change({ toasts: false });
  await fake.menu("image-sticker", real.menu_image("d:1400000000000000001", 0));
  await fake.click("dialog", "srv.0", "");
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
});
