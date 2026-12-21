import { Builder, asString, includes, isEmpty, ok, someValue, stringify, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// View icons in the helper: each row asks for its picture, the window shows it,
// its buttons open and copy the full-size link, and every setting changes it.
const ROOM = "discord:111111111111111111:222222222222222222";
function toasts(fake: Fake) {
  return fake
    .called_with("ui.toast")
    .map((c) => stringify(c))
    .join(" ");
}

const AVATAR = "https://cdn.discordapp.com/avatars/5/abc.png?size=128";
async function makeFake() {
  return await new Builder("view-icons")
    .answer("people.get", () => ok({ id: "5", name: "ada", display_name: "Ada", avatar: AVATAR }))
    .answer("people.member", () =>
      ok({ id: "5", name: "ada", avatar: "https://cdn.discordapp.com/guilds/1/users/5/avatars/a_srv.webp?size=128" }),
    )
    .answer("people.profile", () =>
      ok({ id: "5", name: "ada", accent: 0x5865f2, banner: "https://cdn.discordapp.com/banners/5/ban.png?size=600" }),
    )
    .answer("servers.list", () =>
      ok([
        {
          id: "111111111111111111",
          name: "Den",
          icon: "https://cdn.discordapp.com/icons/111111111111111111/ic.png?size=64",
        },
        { id: "9", name: "Bare" },
      ]),
    )
    .start();
}

test("avatar_window_and_buttons", async () => {
  const fake = await makeFake();
  await fake.menu("avatar", "5");
  const window = structuredClone(fake.slots.dialog);
  const text = stringify(window);
  assert(includes(text, "Ada's avatar") && includes(text, "avatars/5/abc.webp?size=512"), `${text}`);
  assert(includes(words(window), "Opens as WEBP, 4096 px"), `${words(window)}`);
  // The picture is asked for at 512 px and shown in a 512 px cell, not the 240 x 135 default.
  const picture = window.rows?.[1]?.cells?.[0];
  assert.deepEqual([structuredClone(picture.width), structuredClone(picture.height)], [512, 512], `${window}`);
  assert(
    someValue(asString(picture.src), (src) => src.endsWith("abc.webp?size=512")),
    `${picture}`,
  );
  fake.keep_drawings("view-icons-avatar");
  await fake.click("dialog", "open", "");
  assert.deepEqual(fake.last("open.url"), { url: "https://cdn.discordapp.com/avatars/5/abc.webp?size=4096" });
  await fake.click("dialog", "copy", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://cdn.discordapp.com/avatars/5/abc.webp?size=4096" });
  fake.assert_clean();
});

test("settings_change_the_link", async () => {
  const fake = await makeFake();
  await fake.change({ format: "jpg", full_size: false, size: "256" });
  await fake.menu("avatar", "5");
  await fake.click("dialog", "open", "");
  assert.deepEqual(fake.last("open.url").url, "https://cdn.discordapp.com/avatars/5/abc.jpg?size=256");
  assert(includes(words(fake.slots.dialog), "JPG, 256 px"));
  await fake.change({ details: false });
  await fake.menu("avatar", "5");
  assert(!includes(words(fake.slots.dialog), "Opens as"));
  fake.assert_clean();
});

test("animated_format_applies_to_moving_pictures", async () => {
  const fake = await new Builder("view-icons")
    .setting("animated_format", "gif")
    .answer("people.get", () =>
      ok({ id: "5", name: "ada", avatar: "https://cdn.discordapp.com/avatars/5/a_x.webp?size=128" }),
    )
    .start();
  await fake.menu("avatar", "5");
  await fake.click("dialog", "copy", "");
  assert.deepEqual(fake.last("clipboard.write").text, "https://cdn.discordapp.com/avatars/5/a_x.gif?size=4096");
  fake.assert_clean();
});

test("click_modes", async () => {
  const fake = await makeFake();
  await fake.change({ click: "browser" });
  await fake.menu("avatar", "5");
  assert.deepEqual(fake.last("open.url").url, "https://cdn.discordapp.com/avatars/5/abc.webp?size=4096");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  await fake.change({ click: "copy" });
  await fake.menu("icon", "111111111111111111");
  assert.deepEqual(
    fake.last("clipboard.write").text,
    "https://cdn.discordapp.com/icons/111111111111111111/ic.webp?size=4096",
  );
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("server_icon_and_missing_icon", async () => {
  const fake = await makeFake();
  await fake.menu("icon", "111111111111111111");
  assert(includes(stringify(fake.slots.dialog), "Den's icon"));
  delete fake.slots["dialog"];
  fake.clear();
  await fake.menu("icon", "9");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("server_avatar_needs_a_server_and_a_different_picture", async () => {
  const fake = await makeFake();
  await fake.event("room_selected", ROOM, null, true, {});
  await fake.menu("server_avatar", "5");
  assert(includes(stringify(fake.slots.dialog), "Ada's server avatar"));
  await fake.click("dialog", "copy", "");
  assert.deepEqual(
    fake.last("clipboard.write").text,
    "https://cdn.discordapp.com/guilds/1/users/5/avatars/a_srv.webp?size=4096",
  );
  fake.assert_clean();
  // The server shows the same picture as everywhere: no server avatar.
  const same = await new Builder("view-icons")
    .answer("people.get", () => ok({ id: "5", name: "ada", avatar: AVATAR }))
    .answer("people.member", () => ok({ id: "5", name: "ada", avatar: AVATAR }))
    .start();
  await same.event("room_selected", ROOM, null, true, {});
  await same.menu("server_avatar", "5");
  assert(!Object.hasOwn(same.slots, "dialog"));
  assert(includes(toasts(same), "no server avatar"), `${toasts(same)}`);
  same.assert_clean();
  // In a DM there is no server.
  const dm = await fake_dm();
  await dm.event("room_selected", "discord:@me:7", null, true, {});
  await dm.menu("server_avatar", "5");
  assert(!Object.hasOwn(dm.slots, "dialog"));
  assert(isEmpty(dm.called_with("people.member")));
  dm.assert_clean();
});

async function fake_dm() {
  return await new Builder("view-icons")
    .answer("people.get", () => ok({ id: "5", name: "ada", avatar: AVATAR }))
    .start();
}

test("banner_and_its_colour", async () => {
  // Default: the colour only when there is no banner picture.
  const fake = await makeFake();
  await fake.menu("banner", "5");
  let text = stringify(fake.slots.dialog);
  assert(
    includes(text, "ada's banner") &&
      includes(text, "banners/5/ban.webp?size=512") &&
      includes(text, '"height":205') &&
      includes(text, '"width":512') &&
      !includes(text, "#5865f2"),
    `${text}`,
  );
  await fake.change({ banner_colour: "always" });
  await fake.menu("banner", "5");
  text = stringify(fake.slots.dialog);
  assert(includes(text, "#5865f2") && includes(text, "banners/5/ban.webp"), `${text}`);
  fake.keep_drawings("view-icons-banner");
  await fake.click("dialog", "copy_colour", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "#5865f2" });
  const bare = await new Builder("view-icons")
    .answer("people.profile", () => ok({ id: "5", name: "ada", accent: 0x5865f2 }))
    .start();
  await bare.menu("banner", "5");
  text = stringify(bare.slots.dialog);
  assert(includes(text, "banner colour") && includes(text, "#5865f2") && !includes(text, "Open full size"), `${text}`);
  await bare.change({ banner_colour: "never" });
  delete bare.slots["dialog"];
  await bare.menu("banner", "5");
  assert(!Object.hasOwn(bare.slots, "dialog"));
  assert(includes(toasts(bare), "no banner"));
  fake.assert_clean();
  bare.assert_clean();
});

test("quiet_when_it_fails_or_toasts_are_off", async () => {
  const failing = await new Builder("view-icons").answer("people.get", () => ({ denied: { reason: "no" } })).start();
  await failing.menu("avatar", "5");
  assert(!Object.hasOwn(failing.slots, "dialog"));
  assert(includes(toasts(failing), "Couldn't read"), `said once, quietly`);
  failing.assert_clean();
  const quiet = await new Builder("view-icons")
    .setting("toast", false)
    .answer("people.get", () => ok({ id: "5", name: "ada" }))
    .start();
  await quiet.menu("avatar", "5");
  assert(!Object.hasOwn(quiet.slots, "dialog") && isEmpty(quiet.called_with("ui.toast")));
  quiet.assert_clean();
});

test("starts_with_no_settings_and_draws_its_page", async () => {
  const fake = await new Builder("view-icons").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Picture") && includes(page, "show_icon") && includes(page, "banner_colour"), `${page}`);
  fake.assert_clean();
});
