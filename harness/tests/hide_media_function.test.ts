import { Builder, asArray, asObject, must, range, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Hide Media, function pass: real item ids are kept by their digits and decorate finds them again.
test("toggle_by_the_hover_bar_item_then_decorate_by_the_same_item", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const item = real.message_id(real.MESSAGE);
  const fake = await new Builder("hide-media").start();
  await fake.click("message.actions", "toggle", item);
  assert.deepEqual(fake.storage.ids, [real.MESSAGE], `kept bare`);
  const d = await fake.decorate(room, item, "Alice", "look", false);
  assert.deepEqual(d?.hide_media, true, `${d}`);
  // A different message is untouched.
  assert((await fake.decorate(room, real.message_id("1400000000000000002"), "Alice", "x", false)) == null);
  // An own message sent this session still decorates by its `d:` item (decorate always uses the item).
  await fake.click("message.actions", "toggle", item);
  assert((await fake.decorate(room, item, "Alice", "look", false)) == null, `toggled back`);
  assert.deepEqual(fake.storage.ids, []);
  fake.assert_clean();
});

test("the_placeholder_and_the_button_settings", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const item = real.message_id(real.MESSAGE);
  const fake = await new Builder("hide-media").stored("ids", [real.MESSAGE]).setting("placeholder", false).start();
  const d = await fake.decorate(room, item, "Alice", "x", false);
  assert.deepEqual(d?.hide_media, true);
  assert(d?.tree == null, `no placeholder when off: ${d}`);
  await fake.change({ placeholder: true, button: false });
  assert(asObject((await fake.decorate(room, item, "Alice", "x", false))?.tree) != null);
  assert(!Object.hasOwn(fake.slots, "message.actions"));
  // The oldest are dropped past the cap (min 50).
  await fake.change({ button: true, most: 50 });
  for (const n of range(0, 60)) {
    await fake.click("message.actions", "toggle", real.message_id(`14000000000001${String(n).padStart(5, "0")}`));
  }
  assert.deepEqual(size(must(asArray(fake.storage.ids))), 50);
});
