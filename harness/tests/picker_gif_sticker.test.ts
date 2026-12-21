import { Builder, isEmpty, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Picker: GIFs and Stickers in the helper: the three settings become `ui.picker_options`.
test("starts_with_no_settings_and_asks_for_all_three", async () => {
  const fake = await new Builder("picker-gif-sticker").start();
  assert.deepEqual(fake.picker_options, { gif_pick: "insert", sticker_pick: "insert", gif_tab: "favourites" });
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("each_setting_changes_its_own_field", async () => {
  const fake = await new Builder("picker-gif-sticker").start();
  await fake.change({ gif_pick: "send" });
  assert.deepEqual(fake.picker_options, { sticker_pick: "insert", gif_tab: "favourites" });
  await fake.change({ sticker_pick: "send" });
  assert.deepEqual(fake.picker_options, { gif_tab: "favourites" });
  await fake.change({ gif_pick: "insert", gif_tab: "trending" });
  assert.deepEqual(fake.picker_options, { gif_pick: "insert" });
  fake.assert_clean();
});

test("yapfasts_own_ways_take_everything_back", async () => {
  const fake = await new Builder("picker-gif-sticker")
    .setting("gif_pick", "send")
    .setting("sticker_pick", "send")
    .setting("gif_tab", "trending")
    .start();
  assert.deepEqual(fake.picker_options, null);
  await fake.change({ gif_tab: "favourites" });
  assert.deepEqual(fake.picker_options, { gif_tab: "favourites" });
  await fake.change({ gif_tab: "trending" });
  assert.deepEqual(fake.picker_options, null);
  assert(isEmpty(fake.refusals));
  fake.assert_clean();
});

test("draws_nothing_and_asks_for_no_more_than_ui_modify", async () => {
  const fake = await new Builder("picker-gif-sticker").start();
  assert(isEmpty(fake.slots));
  assert(isEmpty(fake.suggestions));
  fake.assert_clean();
});
