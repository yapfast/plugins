import { Builder, asString, isEmpty, mapValue, noneOr, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// streaming-channels in the helper: a channel or category marked from its menu hides (row and messages) only while
// the trigger holds; the settings change what hides; Unmark on the page takes a mark back.

const ROOM = "discord:1400000000000000001:1400000000000000002";
const OTHER = "discord:1400000000000000001:1400000000000000003";
const CATEGORY = "discord:1400000000000000001:1400000000000000009";
async function start(settings, stored) {
  let builder = new Builder("streaming-channels").answer("rooms.list", () => {
    return ok([
      { room: ROOM, name: "secret" },
      { room: OTHER, name: "kids", category_id: CATEGORY, category_name: "Private" },
    ]);
  });
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  for (const [key, value] of stored) {
    builder = builder.stored(key, value);
  }
  return await builder.start();
}

async function streaming(fake: Fake, on) {
  await fake.event("voice_state", null, null, false, { streaming: on, video: false });
}

async function hides(fake: Fake, room) {
  const out = await fake.decorate(room, "d:1400000000000000050", "1400000000000000009", "private words", false);
  return out?.hide === true;
}

function hidden_rows(fake: Fake) {
  return fake
    .called_with("ui.mark_row")
    .filter((m) => m.hidden === true)
    .map((m) => mapValue(asString(m.room), String))
    .filter((x) => x != null);
}

test("starts_quiet", async () => {
  const fake = await start([], []);
  fake.assert_clean();
});

test("a_marked_channel_hides_only_while_streaming", async () => {
  const fake = await start([], [["channels", [ROOM]]]);
  assert(!(await hides(fake, ROOM)), `not streaming`);
  await streaming(fake, true);
  assert(await hides(fake, ROOM));
  assert(!(await hides(fake, OTHER)), `an unmarked channel stays`);
  assert.deepEqual(hidden_rows(fake), [ROOM]);
  await streaming(fake, false);
  assert(!(await hides(fake, ROOM)));
  assert(!isEmpty(fake.called_with("ui.clear_rows")), `the row comes back`);
  fake.assert_clean();
});

test("a_marked_category_hides_its_channels", async () => {
  const fake = await start([], [["categories", [CATEGORY]]]);
  await streaming(fake, true);
  assert((await hides(fake, OTHER)) && !(await hides(fake, ROOM)));
  assert.deepEqual(hidden_rows(fake), [OTHER]);
});

test("the_menus_mark_and_unmark", async () => {
  const fake = await start([], []);
  await fake.menu("mark_channel", ROOM);
  assert.deepEqual(fake.storage.channels, [ROOM]);
  await fake.menu("mark_category", CATEGORY);
  assert.deepEqual(fake.storage.categories, [CATEGORY]);
  await fake.menu("mark_channel", ROOM);
  assert.deepEqual(fake.storage.channels, []);
  fake.assert_clean();
});

test("settings_change_what_hides", async () => {
  const fake = await start(
    [
      ["trigger", "always"],
      ["hide_rows", false],
      ["placeholder", false],
    ],
    [["channels", [ROOM]]],
  );
  assert(isEmpty(hidden_rows(fake)), `rows stay`);
  const out = await fake.decorate(ROOM, "d:1400000000000000050", "1400000000000000009", "x", false);
  assert.deepEqual(out?.hide, true);
  assert(
    noneOr(out?.collapse, (c) => c === false),
    `${out}`,
  );
});

test("unmark_on_the_page_takes_the_mark_back", async () => {
  const fake = await start([], [["channels", [ROOM]]]);
  await fake.click("settings.page", "channel.0", "");
  assert.deepEqual(fake.storage.channels, []);

  fake.assert_clean();
});
