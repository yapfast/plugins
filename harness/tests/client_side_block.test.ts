import { Builder, includes, ok, someValue, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Client Side Block in the helper: chosen people's rows are hidden.
function plain(d) {
  return ["tree", "annotation", "marks", "hide", "hide_media"].every((k) => d?.[k] == null);
}

const ADA = "123456789012345678";
const BOB = "223456789012345678";
test("listed_people_are_hidden_and_others_are_not", async () => {
  const fake = await new Builder("client-side-block").setting("users", `${ADA}, 999`).start();
  const hidden = await fake.decorate("discord:1:2", "d:5", `discord:${ADA}`, "hi", false);
  assert.deepEqual(hidden.hide, true, `${hidden}`);
  assert.deepEqual(fake.storage.blocked?.people?.[0]?.id, ADA, `typed ids moved into Users To Block`);
  assert(plain(await fake.decorate("discord:1:2", "d:6", `discord:${BOB}`, "hi", false)));
  assert(plain(await fake.decorate("discord:1:2", "d:7", `discord:${ADA}`, "mine", true)));
  fake.keep_drawings("client-side-block");
  fake.assert_clean();
});

test("the_menu_hides_and_unhides_and_servers_can_be_left_out", async () => {
  const fake = await new Builder("client-side-block").setting("servers_off", "42424242424242424").start();
  await fake.menu("hide", `discord:${BOB}`);
  assert.deepEqual(fake.storage.blocked?.people?.[0]?.id, BOB);
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", `discord:${BOB}`, "x", false))?.hide, true);
  assert(plain(await fake.decorate("discord:42424242424242424:2", "d:2", `discord:${BOB}`, "x", false)));
  assert.deepEqual((await fake.decorate("discord:@me:9", "d:3", `discord:${BOB}`, "x", false))?.hide, true);
  await fake.menu("show", `discord:${BOB}`);
  assert(plain(await fake.decorate("discord:1:2", "d:4", `discord:${BOB}`, "x", false)));
  const listed = await fake.command("hidden-people", {});
  assert.deepEqual(listed.notice?.text, "Nobody is hidden");
});

test("the_one_menu_row_flips_a_person", async () => {
  const fake = await new Builder("client-side-block").start();
  await fake.menu("toggle", `discord:${BOB}`);
  assert.deepEqual(fake.storage.blocked?.people?.[0]?.id, BOB);
  assert(
    someValue(fake.toasts.at(-1), (t) => t.endsWith("is hidden now")),
    `${inspect(fake.toasts)}`,
  );
  await fake.menu("toggle", `discord:${BOB}`);
  assert(plain(await fake.decorate("discord:1:2", "d:1", `discord:${BOB}`, "x", false)));
  assert(
    someValue(fake.toasts.at(-1), (t) => t.endsWith("shows again")),
    `${inspect(fake.toasts)}`,
  );
});

test("guild_lists_are_picked_by_name", async () => {
  const fake = await new Builder("client-side-block")
    .setting("users", "123456789012345678")
    .setting("servers_off", "110000000000000010")
    .answer("servers.list", () =>
      ok([
        { id: "110000000000000010", name: "Loud", muted: false },
        { id: "220000000000000020", name: "Calm", icon: "https://cdn.discordapp.com/icons/2/a.png", muted: false },
      ]),
    )
    .start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Guild Black List") && includes(page, "Loud") && includes(page, "Guild White List"), `${page}`);
  assert(
    plain(await fake.decorate("discord:110000000000000010:1", "d:1", "123456789012345678", "hi", false)),
    `a black-listed guild`,
  );
  await fake.set_widget("settings.page", "only.pick", "Calm", "");
  await fake.click("settings.page", "only.add", "");
  assert.deepEqual(fake.last("settings.set"), { key: "servers_only", value: "220000000000000020" });
  assert.deepEqual(
    (await fake.decorate("discord:220000000000000020:1", "d:2", "123456789012345678", "hi", false))?.hide,
    true,
  );
  assert(plain(await fake.decorate("discord:30:1", "d:3", "123456789012345678", "hi", false)), `not on the white list`);
  fake.keep_drawings("client-side-block-page");
  fake.assert_clean();
});

test("people_hidden_from_the_menu_before_move_into_the_list", async () => {
  const fake = await new Builder("client-side-block").stored("hidden", { [BOB]: `discord:${BOB}` }).start();
  assert.deepEqual(fake.storage.blocked?.people?.[0]?.id, BOB);
  assert(fake.storage.hidden == null);
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", `discord:${BOB}`, "x", false))?.hide, true);
  fake.assert_clean();
});
