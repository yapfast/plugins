import { Builder, isEmpty, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Picker: Emoji in the helper: the three settings become `ui.picker_options`.
test("starts_with_no_settings_and_asks_for_the_defaults", async () => {
  const fake = await new Builder("picker-emoji").start();
  assert.deepEqual(fake.picker_options, { hide_unavailable: true, favourites_first: true, suggest: "unicode" });
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("shown_emojis_picks_the_suggest_field", async () => {
  const fake = await new Builder("picker-emoji").start();
  await fake.change({ shown_emojis: "onlyUnicode" });
  assert.deepEqual(fake.picker_options, { hide_unavailable: true, favourites_first: true, suggest: "unicode" });
  await fake.change({ shown_emojis: "currentServer" });
  assert.deepEqual(fake.picker_options, { hide_unavailable: true, favourites_first: true, suggest: "here" });
  await fake.change({ shown_emojis: "all" });
  assert.deepEqual(fake.picker_options, { hide_unavailable: true, favourites_first: true });
  fake.assert_clean();
});

test("each_switch_changes_its_own_field", async () => {
  const fake = await new Builder("picker-emoji").start();
  await fake.change({ hide_unavailable: false });
  assert.deepEqual(fake.picker_options, { favourites_first: true, suggest: "unicode" });
  await fake.change({ favourites_first: false, shown_emojis: "all" });
  assert.deepEqual(fake.picker_options, null);
  await fake.change({ hide_unavailable: true });
  assert.deepEqual(fake.picker_options, { hide_unavailable: true });
  assert(isEmpty(fake.refusals));
  fake.assert_clean();
});

test("yapfasts_own_ways_take_everything_back", async () => {
  const fake = await new Builder("picker-emoji")
    .setting("hide_unavailable", false)
    .setting("favourites_first", false)
    .setting("shown_emojis", "all")
    .start();
  assert.deepEqual(fake.picker_options, null);
  fake.assert_clean();
});

test("draws_nothing", async () => {
  const fake = await new Builder("picker-emoji").start();
  assert(isEmpty(fake.slots));
  assert(isEmpty(fake.suggestions));
  fake.assert_clean();
});
