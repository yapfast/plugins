import {
  Builder,
  asArray,
  asString,
  base64,
  includes,
  isEmpty,
  must,
  ok,
  range,
  size,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
// Whitelisted Emojis in the helper: the `:` suggestions hold only the
// allowed custom emoji, and the list changes from menus and the page.
const CATS = "500000000000000005";
test("the_suggestions_hold_the_list_and_menus_and_the_page_change_it", async () => {
  const fake = await new Builder("whitelisted-emojis")
    .stored("list", [{ id: "111", name: "kekw", text: "", server: CATS, server_name: "Cats" }])
    .answer("servers.details", () =>
      ok({
        roles: [],
        stickers: [],
        emojis: [
          {
            id: "333",
            name: "pog",
            animated: false,
            url: "https://cdn.discordapp.com/emojis/333.png",
            available: true,
          },
          {
            id: "444",
            name: "blob",
            animated: true,
            url: "https://cdn.discordapp.com/emojis/444.gif",
            available: true,
          },
        ],
      }),
    )
    .answer("servers.list", () => ok([{ id: CATS, name: "Cats", muted: false, muted_channels: [] }]))
    .answer("http.read", () => {
      const file =
        '{"emojis":[{"type":"emoji","id":"","name":"fire","surrogates":"🔥"},{"type":"emoji","id":"555","name":"blobcat","guildId":"9"}]}';
      return ok({ data_base64: base64(Buffer.from(file)), offset: 0, bytes: size(file), eof: true });
    })
    .start();
  // No server's emoji in the suggestions; the allowed one is the plugin's own.
  assert.deepEqual(fake.picker_options, { suggest: "unicode" });
  assert.deepEqual(size(fake.suggestions), 1, `${inspect(fake.suggestions)}`);
  assert.deepEqual(fake.suggestions[0]?.name, "kekw");
  assert.deepEqual(fake.suggestions[0]?.insert, "<:kekw:111>");
  assert(
    !includes(
      fs.readFileSync(path.resolve(import.meta.dir, "../../packages/whitelisted-emojis/yapfast-plugin.json"), "utf8"),
      '"decorate"',
    ),
  );
  // A reaction's menu allows 😂; a server's allows all its emoji.
  await fake.menu("emoji", "😂");
  assert(
    fake.toasts.some((t) => t === 'Added "😂" to the list'),
    `${inspect(fake.toasts)}`,
  );
  await fake.menu("allow-server", CATS);
  assert.deepEqual(fake.last("servers.details"), { server: CATS });
  assert(
    fake.toasts.some((t) => t === "Added 2 emojis to the list, 0 already in the list"),
    `${inspect(fake.toasts)}`,
  );
  let list = structuredClone(must(asArray(fake.storage.list)));
  assert.deepEqual(size(list), 4, `${inspect(list)}`);
  assert(
    list.some((entry) => entry.text === "😂") && list.some((entry) => entry.id === "444" && entry.server === CATS),
  );
  // The server's two emoji are suggested now, the moving one as `<a:...>`.
  const writes = fake.suggestions.map((item) => must(asString(item?.insert)));
  assert(
    includes(writes, "<:kekw:111>") && includes(writes, "<a:blob:444>") && includes(writes, "<:pog:333>"),
    `${inspect(writes)}`,
  );
  // The page draws the list by group and the pickers.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "😂") &&
      includes(page, "pog") &&
      includes(page, "Cats emojis") &&
      includes(page, "Default emojis") &&
      includes(page, "Server"),
    `${page}`,
  );
  await fake.click("settings.page", "rmgroup.0", "");
  assert.deepEqual(size(must(asArray(fake.storage.list))), 1);
  await fake.set_widget("settings.page", "typed", "ok 👍🏽 and 🔥", "");
  await fake.click("settings.page", "add.typed", "");
  assert(fake.toasts.some((t) => t === "Added 2 emojis to the list, 0 already in the list"));
  // The switches are the settings' own form, at the page's top level.
  const forms = must(asArray(fake.slots["settings.page"]?.rows)).filter(
    (row) => row?.cells?.[0]?.kind === "settings_form",
  ).length;
  assert.deepEqual(forms, 1);
  // Server Emojis off: Yapfast's own suggestions are back.
  await fake.change({ custom: false });
  assert.deepEqual(fake.picker_options, null);
  assert(isEmpty(fake.suggestions));
  fake.keep_drawings("whitelisted-emojis");
  // Export hands the list to the save dialog in the original's shape.
  await fake.click("settings.page", "export", "");
  const saved = fake.waiting("files.save");
  assert.deepEqual(saved[0]?.name, "whitelisted-emojis.json");
  assert(includes(must(asString(saved[0]?.text)), '"surrogates": "👍🏽"'));
  await fake.finish("files.save", ok({ saved: true, name: "whitelisted-emojis.json" }));
  // Import opens a file behind the click, reads it and replaces the list.
  await fake.click("settings.page", "import", "");
  assert(includes(words(fake.slots.dialog), "This will overwrite your current whitelist."));
  await fake.click("dialog", "import.yes", "");
  assert.deepEqual(fake.waiting("files.open")[0]?.extensions, ["json"]);
  await fake.finish(
    "files.open",
    ok({ opened: true, body: 7, name: "list.json", bytes: 120, type: "application/json" }),
  );
  assert.deepEqual(fake.last("http.read").body, 7);
  assert.deepEqual(fake.last("http.release"), { body: 7 });
  assert(
    fake.toasts.some((t) => t === "Successfully imported emojis"),
    `${inspect(fake.toasts)}`,
  );
  list = must(asArray(fake.storage.list));
  assert(size(list) === 2 && list.some((e) => e.text === "🔥") && list.some((e) => e.id === "555"), `${inspect(list)}`);
  fake.assert_clean();
});

test("a_server_with_many_emoji_is_searched", async () => {
  const fake = await new Builder("whitelisted-emojis")
    .answer("servers.list", () => ok([{ id: CATS, name: "Cats", muted: false, muted_channels: [] }]))
    .answer("servers.details", () => {
      const emojis = range(0, 100).map((n) => ({
        id: `${1000 + n}`,
        name: `cat${n}`,
        animated: false,
        url: "",
        available: true,
      }));
      return ok({ roles: [], stickers: [], emojis: emojis });
    })
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "36 more: search to find them.") && !includes(page, ":cat99:"), `${page}`);
  await fake.set_widget("settings.page", "find.emoji", "cat99", "");
  await fake.click("settings.page", "add.emoji", "");
  assert.deepEqual(fake.storage.list?.[0]?.id, "1099");
  fake.assert_clean();
});

test("show_toasts_off_becomes_disable_toasts_once", async () => {
  const fake = await new Builder("whitelisted-emojis").setting("toasts", false).start();
  assert.deepEqual(fake.last("settings.set"), { key: "disable_toasts", value: true });
  assert.deepEqual(fake.storage["kit.migrated.toasts.disable_toasts"], true);
  fake.assert_clean();
  const again = await new Builder("whitelisted-emojis")
    .setting("toasts", false)
    .stored("kit.migrated.toasts.disable_toasts", true)
    .start();
  assert(isEmpty(again.called_with("settings.set")), `only once`);
  again.assert_clean();
});
