import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Always Trust in the helper: with the switch on the plugin tells Yapfast to open masked links without
// asking (`ui.link_options { ask_masked: false }`), and with it off it takes the ask back.
test("masked_links_open_without_asking_by_default", async () => {
  const fake = await new Builder("always-trust").start();
  assert.deepEqual(fake.last("ui.link_options").ask_masked, false);
  fake.assert_clean();
});

test("turning_it_off_takes_the_ask_back_and_on_puts_it_away_again", async () => {
  const fake = await new Builder("always-trust").start();
  await fake.change({ domain: false });
  assert(fake.last("ui.link_options").ask_masked == null, `${inspect(fake.last("ui.link_options"))}`);
  await fake.change({ domain: true });
  assert.deepEqual(fake.last("ui.link_options").ask_masked, false);
  fake.assert_clean();
});

test("a_setting_left_off_at_the_start_never_asks_the_window_to_skip_the_question", async () => {
  const fake = await new Builder("always-trust").setting("domain", false).start();
  assert(fake.last("ui.link_options").ask_masked == null);
  fake.assert_clean();
});
