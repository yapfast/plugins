import { Builder, isEmpty, must, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Image Zoom in the helper: the four settings become `ui.media_options`.
test("starts_with_no_settings_and_asks_for_the_wheel_zoom", async () => {
  const fake = await new Builder("image-zoom").start();
  assert.deepEqual(fake.media_options, { viewer_zoom: true, invert_scroll: false, zoom_speed: 0.5, max_zoom: 10 });
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("each_setting_changes_its_own_field", async () => {
  const fake = await new Builder("image-zoom").start();
  await fake.change({ invert_scroll: false });
  assert.deepEqual(must(fake.media_options).invert_scroll, true);
  await fake.change({ zoom_speed: 3.0 });
  assert.deepEqual(must(fake.media_options).zoom_speed, 3);
  await fake.change({ max_zoom: 40 });
  assert.deepEqual(must(fake.media_options).max_zoom, 40);
  assert(isEmpty(fake.refusals), `${inspect(fake.refusals)}`);
  fake.assert_clean();
});

test("wheel_zoom_off_takes_everything_back", async () => {
  const fake = await new Builder("image-zoom").setting("wheel_zoom", false).start();
  assert.deepEqual(fake.media_options, null);
  await fake.change({ wheel_zoom: true });
  assert(fake.media_options != null);
  await fake.change({ wheel_zoom: false });
  assert.deepEqual(fake.media_options, null);
  assert(isEmpty(fake.refusals));
  fake.assert_clean();
});

test("draws_nothing", async () => {
  const fake = await new Builder("image-zoom").start();
  assert(isEmpty(fake.slots));
  fake.assert_clean();
});
