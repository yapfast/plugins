import { Builder, includes, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Blur NSFW in the helper: rows in an age-restricted channel cover their
// pictures, others don't, and the settings widen it.
test("nsfw_channels_are_covered", async () => {
  const fake = await new Builder("blur-nsfw")
    .answer("rooms.get", (payload) =>
      ok({ id: payload?.room, name: "x", network: "discord", nsfw: payload?.room === "discord:1:66" }),
    )
    .start();
  assert.deepEqual(await fake.decorate("discord:1:66", "d:1", "5", "", false), { blur_media: true });
  assert((await fake.decorate("discord:1:2", "d:2", "5", "", false))?.blur_media == null);
  assert((await fake.decorate("discord:1:66", "d:3", "5", "", true))?.blur_media == null, `your own aren't covered`);
  assert.deepEqual(size(fake.called_with("rooms.get")), 2, `each room is asked once`);
  await fake.change({ ignored: "5 66" });
  assert(
    (await fake.decorate("discord:1:66", "d:4", "5", "", false))?.blur_media == null,
    `an ignored channel isn't covered`,
  );
  fake.keep_drawings("blur-nsfw");
  fake.assert_clean();
});

test("listed_channels_and_dms", async () => {
  const fake = await new Builder("blur-nsfw")
    .setting("where", "listed")
    .setting("channels", "7, 8")
    .setting("dms", true)
    .answer("rooms.get", () => ok({ id: "x", name: "x", network: "discord", nsfw: false }))
    .start();
  assert.deepEqual(await fake.decorate("discord:1:8", "d:1", "5", "", false), { blur_media: true });
  assert.deepEqual(await fake.decorate("discord:@me:9", "d:2", "5", "", false), { blur_media: true });
  assert((await fake.decorate("discord:1:9", "d:3", "5", "", false))?.blur_media == null);
});

test("channels_are_picked_by_name_into_the_settings", async () => {
  const fake = await new Builder("blur-nsfw")
    .setting("ignored", "5")
    .answer("rooms.list", () =>
      ok([
        { id: "discord:1:66", name: "art", network: "discord", server: "1" },
        { id: "discord:1:5", name: "memes", network: "discord", server: "1" },
        { id: "discord:@me:9", name: "ada", network: "discord", dm: true },
      ]),
    )
    .answer("servers.list", () =>
      ok([{ id: "1", name: "Cool Server", icon: "https://cdn.discordapp.com/icons/1/a.png", muted: false }]),
    )
    .answer("rooms.get", () => ok({ id: "x", name: "x", network: "discord", nsfw: true }))
    .start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(
    includes(page, "Ignored Channels") && includes(page, "#memes \u{b7} Cool Server") && includes(page, "#art"),
    `${page}`,
  );
  assert(!includes(page, "Also these channels"), `only while the listed choice is on: ${page}`);
  await fake.set_widget("settings.page", "ignored.pick", "#art \u{b7} Cool Server", "");
  await fake.click("settings.page", "ignored.add", "");
  assert.deepEqual(fake.last("settings.set"), { key: "ignored", value: "5, 66" });
  assert(
    (await fake.decorate("discord:1:66", "d:1", "5", "", false))?.blur_media == null,
    `a picked channel is ignored at once`,
  );
  await fake.click("settings.page", "ignored.remove.0", "");
  assert.deepEqual(fake.last("settings.set"), { key: "ignored", value: "66" });
  await fake.change({ where: "listed" });
  assert(includes(words(fake.slots["settings.page"]), "Also these channels"));
  fake.keep_drawings("blur-nsfw-page");
  fake.assert_clean();
});

test("the_channel_menu_flips_a_channel", async () => {
  const fake = await new Builder("blur-nsfw")
    .answer("rooms.get", (payload) =>
      ok({ id: payload?.room, name: "x", network: "discord", nsfw: payload?.room === "discord:1:66" }),
    )
    .start();
  // An uncovered channel goes on Also these channels, the choice widened.
  await fake.menu("channel", "discord:1:2");
  assert.deepEqual(fake.last("settings.set"), { key: "channels", value: "2" });
  assert.deepEqual(await fake.decorate("discord:1:2", "d:1", "5", "", false), { blur_media: true });
  assert.deepEqual(
    await fake.decorate("discord:1:66", "d:2", "5", "", false),
    { blur_media: true },
    `age-restricted ones still`,
  );
  await fake.menu("channel", "discord:1:2");
  assert((await fake.decorate("discord:1:2", "d:3", "5", "", false))?.blur_media == null);
  // A covered age-restricted one goes on Ignored Channels.
  await fake.menu("channel", "discord:1:66");
  assert.deepEqual(fake.last("settings.set"), { key: "ignored", value: "66" });
  assert((await fake.decorate("discord:1:66", "d:4", "5", "", false))?.blur_media == null);
  assert(
    fake.toasts.some((t) => t === "Media here shows without a cover now"),
    `${inspect(fake.toasts)}`,
  );
});
