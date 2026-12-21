import { Builder, includes, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Write Uppercase in the real helper: a sent draft comes out capitalised.
test("a_draft_is_capitalised", async () => {
  const fake = await new Builder("write-uppercase").start();
  const outcome = await fake.send("discord:1:2", "hi there. ok then! see `a. b` now");
  assert.deepEqual(outcome?.changed?.draft?.body, "Hi there. ok then! See `a. b` now", `${outcome}`);
  assert.deepEqual(await fake.send("discord:1:2", "Already Fine."), "unchanged");
  fake.assert_clean();
});

test("settings_decide_what_is_left_alone", async () => {
  const fake = await new Builder("write-uppercase")
    .setting("blocked", "hi")
    .setting("lines", true)
    .setting("edits", false)
    .start();
  const outcome = await fake.send("discord:1:2", "hi there. ok\nnext");
  assert.deepEqual(outcome?.changed?.draft?.body, "hi there. Ok\nNext", `${outcome}`);
  const edit = await fake.hook("message_pre_edit", { draft: { room: "discord:1:2", body: "x", attachments: [] } });
  assert.deepEqual(edit, "unchanged");
});

test("edits_by_default_and_the_quick_toggle_turns_it_off_here", async () => {
  const fake = await new Builder("write-uppercase").start();
  const edit = await fake.hook("message_pre_edit", { draft: { room: "discord:1:2", body: "x", attachments: [] } });
  assert.deepEqual(edit.changed?.draft?.body, "X", `BetterDiscord edits too by default`);
  assert(!Object.hasOwn(fake.slots, "composer"));
  await fake.change({ quick_toggle: true });
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  assert(includes(words(fake.slots.composer), "Write Uppercase is on here"));
  const on = stringify(fake.slots.composer);
  assert(
    includes(on, '"icon":"text-case"') && includes(on, '"selected":true'),
    `on is an icon on the accent wash: ${on}`,
  );
  fake.keep_drawings("write-uppercase");
  await fake.click("composer", "toggle", "discord:1:2");
  assert.deepEqual(await fake.send("discord:1:2", "hi"), "unchanged", `off here`);
  const off = stringify(fake.slots.composer);
  assert(includes(off, '"icon":"text-case"') && !includes(off, "selected"), `off is the bare icon: ${off}`);
  assert.deepEqual((await fake.send("discord:1:3", "hi"))?.changed?.draft?.body, "Hi", `on elsewhere`);
  await fake.change({ normal: false });
  assert.deepEqual(await fake.send("discord:1:3", "hi"), "unchanged");
  fake.assert_clean();
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("write-uppercase").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"Where"'), `${page}`);
  fake.keep_drawings("write-uppercase-settings");
});
