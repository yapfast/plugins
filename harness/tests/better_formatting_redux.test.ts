import { Builder, includes, isEmpty, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Better Formatting in the helper: buttons and keybinds wrap the draft.
async function start(draft) {
  const fake = await new Builder("better-formatting-redux").answer("composer.get_draft", () => ok(draft)).start();
  await fake.event("room_selected", "discord:1:2", null, true, { id: "discord:1:2", name: "general" });
  return fake;
}

test("three_buttons_draw_and_a_click_wraps_the_draft", async () => {
  const fake = await start("hello there");
  const drawn = words(fake.slots.composer);
  assert(includes(drawn, "B") && includes(drawn, "I") && includes(drawn, "S"), `${drawn}`);
  await fake.click("composer", "fmt-bold", "discord:1:2");
  assert.deepEqual(fake.last("composer.get_draft").room, "discord:1:2");
  assert.deepEqual(fake.last("composer.set_draft").body, "**hello there**");
  fake.assert_clean();
});

test("keybinds_reach_every_format_and_target_can_change", async () => {
  const fake = await start("one two");
  await fake.change({ target: "word" });
  await fake.input({ kind: "keybind", action: "code" });
  assert.deepEqual(fake.last("composer.set_draft").body, "one `two`");
  await fake.input({ kind: "keybind", action: "spoiler" });
  assert.deepEqual(fake.last("composer.set_draft").body, "one ||two||");
});

test("an_empty_draft_says_so_and_buttons_follow_settings", async () => {
  const fake = await start("");
  await fake.click("composer", "fmt-italic", "discord:1:2");
  assert(isEmpty(fake.called_with("composer.set_draft")));
  assert(fake.toasts.some((t) => includes(t, "Write something")));
  await fake.change({ first: "none", second: "none", third: "none" });
  assert(!Object.hasOwn(fake.slots, "composer"));
});

test("drawn_for_the_screenshots", async () => {
  const fake = await start("a draft with some words");
  await fake.click("composer", "fmt-italic", "discord:1:2");
  fake.assert_clean();
  fake.keep_drawings("better-formatting-redux");
});

test("wrappers_convert_as_you_send_and_follow_the_settings", async () => {
  const fake = await start("");
  let sent = await fake.send("discord:1:2", "say ^^hi^^ and ==hello== `^^code^^`");
  assert.deepEqual(sent.changed?.draft?.body, "say ʰᶦ and HeLlO `^^code^^`", `${sent}`);
  // Leet is off by default, as in the original.
  assert.deepEqual(await fake.send("discord:1:2", "++leet++"), "unchanged");
  await fake.change({ leet_format: true, superscript_wrapper: "^", start_caps: false });
  sent = await fake.send("discord:1:2", "++leet++ ^up^ ==ab==");
  assert.deepEqual(sent.changed?.draft?.body, "1337 ᵘᵖ aB", `${sent}`);
  // A custom format's button wraps the draft in its wrapper.
  await fake.change({ first: "smallcaps", button_style: "text" });
  assert(includes(words(fake.slots.composer), "Smallcaps"));
  await fake.click("composer", "fmt-smallcaps", "discord:1:2");
  fake.assert_clean();
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("better-formatting-redux").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"Active formats"'), `${page}`);
  fake.keep_drawings("better-formatting-redux-settings");
});
