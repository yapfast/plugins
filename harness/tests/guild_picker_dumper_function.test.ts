import { Builder, asString, base64, includes, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Guild Picker Dumper, function pass: the server menu's target is `discord:<guild>`, the lists use
// bare guilds; files are fetched from Discord's CDN by emoji/sticker id and saved with clean names.
async function makeFake(settings) {
  let builder = new Builder("guild-picker-dumper")
    .setting("packing", "files")
    .answer("servers.list", () =>
      ok([{ id: real.GUILD, name: 'Cats: the "best"/server', muted: false, muted_channels: [] }]),
    )
    .answer("servers.details", (payload) => {
      assert.deepEqual(payload?.server, real.GUILD, `servers.details gets the bare guild: ${payload}`);
      return ok({
        roles: [],
        permissions: "0",
        emojis: [
          { id: real.EMOJI, name: "kekw", animated: false, url: "u", available: true },
          { id: "1500000000000000009", name: "gone", animated: true, url: "u", available: false },
        ],
        stickers: [{ id: real.STICKER, name: "wave", format: 1, url: "u" }],
      });
    })
    .answer("media.get", () => {
      const bytes = Array.from(Buffer.from("\x89PNG\r\n\x1a\n", "latin1"));
      while (bytes.length < 100) bytes.push(1);
      return ok({ bytes: size(bytes), bytes_base64: base64(bytes) });
    });
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

test("the_prefixed_server_menu_target_is_stripped_and_files_come_from_the_cdn", async () => {
  const fake = await makeFake([["unavailable", false]]);
  await fake.menu("both", real.menu_server(real.GUILD));
  assert.deepEqual(fake.last("servers.details"), { server: real.GUILD });
  const urls = fake.called_with("media.get").map((p) => must(asString(p.url)));
  assert.deepEqual(
    urls,
    [
      `https://cdn.discordapp.com/emojis/${real.EMOJI}.png?size=512&quality=lossless`,
      `https://media.discordapp.net/stickers/${real.STICKER}.png`,
    ],
    `the unavailable emoji is left out`,
  );
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, 'Download Cats: the "best"/server\'s emojis and stickers'),
    `the real server name, not an id: ${dialog}`,
  );
  assert(includes(dialog, `Save kekw_${real.EMOJI}.png`), `${dialog}`);
  await fake.click("dialog", "save", "");
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, `kekw_${real.EMOJI}.png`);
  assert(!includes(must(asString(saved.name)), "discord:"));
});

test("zip_names_are_safe_and_the_server_header_target_is_the_same", async () => {
  const fake = await makeFake([["packing", "zip"]]);
  await fake.menu("emojis", real.menu_server(real.GUILD));
  await fake.click("dialog", "save", "");
  const name = must(asString(fake.last("files.save").name));
  assert.deepEqual(name, "Cats_ the _best__server-emojis.zip", `no path or quote characters in a file name`);
});

test("settings_choose_naming_size_and_extension", async () => {
  const fake = await makeFake([
    ["naming", "id"],
    ["emoji_size", "original"],
    ["unavailable", false],
  ]);
  await fake.menu("emojis", real.menu_server(real.GUILD));
  assert.deepEqual(fake.called_with("media.get")[0]?.url, `https://cdn.discordapp.com/emojis/${real.EMOJI}.png`);
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.last("files.save").name, `${real.EMOJI}.png`);
});

test("a_bare_target_and_an_unlisted_server_still_work", async () => {
  const fake = await new Builder("guild-picker-dumper")
    .setting("packing", "files")
    .answer("servers.list", () => ok([]))
    .answer("servers.details", () => ok({ roles: [], permissions: "0", emojis: [], stickers: [] }))
    .start();
  await fake.menu("both", real.GUILD);
  assert.deepEqual(fake.last("servers.details"), { server: real.GUILD });
  assert(includes(words(fake.slots.dialog), "no emoji or stickers"));
});
