import { Builder, asObject, asString, includes, isEmpty, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Folding Lists in the helper: the folds it asks for from the settings, the
// pins it keeps across restarts, and Ctrl+Shift+B.
function folds(fake: Fake) {
  return structuredClone(fake.api.folds) ?? {};
}

test("it_folds_both_lists_with_the_pull_requests_defaults", async () => {
  const fake = await new Builder("folding-lists").start();
  const asked = folds(fake);
  const sidebar = asked.sidebar;
  assert.deepEqual([structuredClone(sidebar.open_ms), structuredClone(sidebar.close_ms)], [120, 300]);
  assert.deepEqual(sidebar.animate_ms, 250, `Extra animations on slides`);
  assert.deepEqual(sidebar.shadow, true);
  assert.deepEqual(sidebar.pin_button, true);
  assert.deepEqual(sidebar.pinned, false);
  assert.deepEqual(sidebar.sliver, { unread: true, voice: true, server_icon: true });
  assert(sidebar.width == null, `Yapfast's 34 px`);
  assert(asObject(asked.members) != null, `${asked}`);
  assert(asked.members?.sliver == null);
  assert(includes(stringify(fake.slots["settings.page"]), "Side panels"));
  fake.assert_clean();
});

test("the_settings_reach_the_fold_as_they_change", async () => {
  const fake = await new Builder("folding-lists").start();
  await fake.change({ unroll_delay: 400, animations: false, folded_voice: false, unrolled_shadow: false });
  const sidebar = structuredClone(folds(fake).sidebar);
  assert.deepEqual(sidebar.open_ms, 400);
  assert.deepEqual(sidebar.animate_ms, 0, `it snaps`);
  assert.deepEqual(sidebar.shadow, false);
  assert.deepEqual(sidebar.sliver?.voice, false);
  await fake.change({ fold_members: false });
  assert(folds(fake).members == null, `the member list unfolds`);
  await fake.change({ fold_channels: false });
  assert(fake.api.folds == null, `both unfolded: ${inspect(fake.api.folds)}`);
});

test("a_pin_is_kept_and_asked_for_on_the_next_start", async () => {
  const fake = await new Builder("folding-lists").start();
  await fake.pane_fold("sidebar", true, true);
  assert.deepEqual(fake.storage.pin_channels, true);
  await fake.pane_fold("members", true, true);
  await fake.pane_fold("members", false, false);
  assert.deepEqual(fake.storage.pin_members, false);
  const next = await new Builder("folding-lists").stored("pin_channels", true).start();
  assert.deepEqual(folds(next).sidebar?.pinned, true);
  assert.deepEqual(folds(next).members?.pinned, false);
});

test("ctrl_shift_b_pins_and_unpins_the_channel_list_while_it_folds", async () => {
  const fake = await new Builder("folding-lists").start();
  const key = fake.manifest.keybinds?.[0];
  assert.deepEqual([asString(key.default), asString(key.scope)], ["Ctrl+Shift+B", "window"]);
  await fake.input({ kind: "keybind", action: "pin_channels" });
  assert.deepEqual(fake.api.pins, [["sidebar", true]]);
  await fake.pane_fold("sidebar", true, true);
  await fake.input({ kind: "keybind", action: "pin_channels" });
  assert.deepEqual(fake.api.pins.at(-1), ["sidebar", false]);
  const off = await new Builder("folding-lists").setting("fold_channels", false).start();
  await off.input({ kind: "keybind", action: "pin_channels" });
  assert(isEmpty(off.api.pins), `nothing folds to pin`);
});
