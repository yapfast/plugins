import { Builder, denied, includes, isEmpty, must, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Game Activity Toggle, function pass: the exact `discord.set_activity` payload, the settings
// that move the button, and the user-menu row the real host can (not) show.
function sets(fake: Fake) {
  return fake.called_with("discord.set_activity");
}

test("the_wire_payload_is_only_enabled_and_a_menu_target_is_ignored", async () => {
  const fake = await new Builder("game-activity-toggle").start();
  // The user menu's target is a BARE snowflake (own or not): it must not matter or leak.
  await fake.menu("toggle", real.menu_person(real.ME));
  await fake.click("account.panel", "toggle", "");
  await fake.menu("toggle", real.person_id(real.ALICE));
  assert.deepEqual(sets(fake), [{ enabled: false }, { enabled: true }, { enabled: false }]);
  for (const call of fake.calls) {
    const text = stringify(call.payload);
    assert(!includes(text, real.ME) && !includes(text, "discord:"), `${call.method} leaked ${text}`);
  }
  fake.assert_clean();
});

test("place_and_button_settings_move_or_remove_the_button", async () => {
  const fake = await new Builder("game-activity-toggle").setting("place", "voice").start();
  assert(Object.hasOwn(fake.slots, "voice.panel") && !Object.hasOwn(fake.slots, "account.panel"));
  await fake.change({ place: "call" });
  assert(Object.hasOwn(fake.slots, "call.actions") && !Object.hasOwn(fake.slots, "voice.panel"));
  await fake.change({ show_button: false });
  assert(!Object.hasOwn(fake.slots, "call.actions"));
  // Keys still work with the button gone.
  await fake.input({ kind: "keybind", action: "disable" });
  assert.deepEqual(sets(fake), [{ enabled: false }]);
});

test("hidden_state_is_restored_at_start_only_when_asked_and_a_refusal_rolls_back", async () => {
  let fake = await new Builder("game-activity-toggle").stored("shown", false).setting("restore", true).start();
  assert.deepEqual(sets(fake), [{ enabled: false }], `restore asks the host once`);
  fake = await new Builder("game-activity-toggle").stored("shown", false).setting("restore", false).start();
  assert(isEmpty(sets(fake)));
  const refused = await new Builder("game-activity-toggle")
    .answer("discord.set_activity", () => denied("not now"))
    .start();
  await refused.click("account.panel", "toggle", "");
  assert.deepEqual(refused.storage.shown, true, `the refused change is undone`);
  assert(includes(must(refused.toasts.at(-1)), "not now"));
});

test("the_menu_row_is_gated_on_own_which_the_real_host_never_matches", async () => {
  // Manifest fact for the host-bugs list (seed #5): `when.own` on the user menu.
  const fake = await new Builder("game-activity-toggle").start();
  assert.deepEqual(fake.manifest.menus?.[0]?.when?.own, true);
});
