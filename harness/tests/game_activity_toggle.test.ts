import {
  Builder,
  asArray,
  asBool,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  position,
  size,
  stringify,
  test,
  tree_fits,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Game Activity Toggle in the helper: a button over the account shows or
// hides your game, lit red while hidden; keys, the menu row and the page's
// buttons do the same; sounds follow their settings; the state is kept.
async function keybind(fake: Fake, action) {
  await fake.input({ kind: "keybind", action: action });
}

// Discord's own sounds asked for by name (`audio.play_builtin`).
function played(fake: Fake) {
  return size(fake.called_with("audio.play_builtin"));
}

function sets(fake: Fake) {
  return fake.called_with("discord.set_activity").map((c) => must(asBool(c.enabled)));
}

test("the_button_shows_and_hides_your_game_and_turns_red", async () => {
  const fake = await new Builder("game-activity-toggle").start();
  let tree = stringify(fake.slots["account.panel"]);
  assert(
    includes(tree, '"gamepad"') && includes(tree, "Disable Game Activity") && !includes(tree, "danger"),
    `${tree}`,
  );
  assert(!Object.hasOwn(fake.slots, "voice.panel") && !Object.hasOwn(fake.slots, "call.actions"));
  assert(isEmpty(sets(fake)), `nothing asked at start-up`);
  // Over the account the button sits at the strip's end, above mute and deafen.
  assert.deepEqual(fake.slots["account.panel"]?.rows?.[0]?.cells?.[0]?.end, true, `${tree}`);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  fake.keep_drawings("game-activity-toggle");
  await fake.click("account.panel", "toggle", "");
  assert.deepEqual(sets(fake), [false]);
  tree = stringify(fake.slots["account.panel"]);
  assert(
    includes(tree, "Enable Game Activity") && includes(tree, '"tone":"danger"') && includes(tree, '"selected":true'),
    `${tree}`,
  );
  assert.deepEqual(fake.storage.shown, false);
  // Discord's own sound by name, at the original's 0.4 (asked as 63: Yapfast squares a volume).
  assert.deepEqual(fake.last("audio.play_builtin"), { sound: "stream_ended", volume: 63 });
  assert(isEmpty(fake.toasts), `no notice unless asked: ${inspect(fake.toasts)}`);
  const hidden = structuredClone(fake.slots["account.panel"]);
  tree_fits(hidden);
  await fake.click("account.panel", "toggle", "");
  assert.deepEqual(sets(fake), [false, true]);
  assert.deepEqual(fake.last("audio.play_builtin"), { sound: "stream_started", volume: 63 });
  assert(includes(stringify(fake.slots["account.panel"]), "Disable Game Activity"));
  assert.deepEqual(fake.storage.shown, true);
  fake.assert_clean();
});

test("keys_menu_row_and_page_buttons_all_set_the_state", async () => {
  const fake = await new Builder("game-activity-toggle").setting("show_item", true).start();
  await keybind(fake, "disable");
  await keybind(fake, "disable");
  await keybind(fake, "enable");
  await keybind(fake, "toggle");
  await keybind(fake, "nonsense");
  assert.deepEqual(sets(fake), [false, false, true, false]);
  await fake.menu("toggle", "me");
  assert.deepEqual(sets(fake), [false, false, true, false, true]);
  // The manifest's menu row is only for yourself and only when asked for.
  const menu = fake.manifest.menus?.[0];
  assert.deepEqual(menu.target, "user");
  assert.deepEqual(menu.when?.own, true);
  assert.deepEqual(menu.when?.setting?.setting, "show_item");
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const caption of [
    "Button",
    "Feedback",
    "When Yapfast starts",
    "State",
    "Show my game",
    "Hide my game",
    "shown, as far as",
  ]) {
    assert(includes(page, caption), `${caption}: ${page}`);
  }
  await fake.click("settings.page", "page.hide", "");
  assert.deepEqual(sets(fake).at(-1), false);
  assert(includes(words(fake.slots["settings.page"]), "hidden, as far as"), `${words(fake.slots["settings.page"])}`);
  tree_fits(fake.slots["settings.page"]);
  fake.assert_clean();
});

test("places_icon_glow_and_the_button_can_all_change", async () => {
  for (const [place, slot] of [
    ["voice", "voice.panel"],
    ["call", "call.actions"],
  ] as const) {
    let fake = await new Builder("game-activity-toggle").setting("place", place).start();
    assert(Object.hasOwn(fake.slots, slot) && size(fake.slots) === 1, `${place}: ${inspect(Object.keys(fake.slots))}`);
    await fake.click(slot, "toggle", "");
    assert(includes(stringify(fake.slots[slot]), "Enable Game Activity"));
    fake.assert_clean();
  }
  let fake = await new Builder("game-activity-toggle").setting("icon", "eye").setting("glow", false).start();
  assert(includes(stringify(fake.slots["account.panel"]), '"eye"'));
  await fake.click("account.panel", "toggle", "");
  const tree = stringify(fake.slots["account.panel"]);
  assert(includes(tree, '"eye-off"') && !includes(tree, "danger") && includes(tree, '"selected":true'), `${tree}`);
  fake.assert_clean();
  fake = await new Builder("game-activity-toggle").setting("show_button", false).start();
  assert(isEmpty(fake.slots), `${inspect(Object.keys(fake.slots))}`);
});

test("sounds_and_notices_follow_their_settings", async () => {
  const fake = await new Builder("game-activity-toggle")
    .setting("play_disable", false)
    .setting("enable_sound", "user_join")
    .setting("volume", 75)
    .setting("notice", true)
    .start();
  await keybind(fake, "disable");
  assert.deepEqual(played(fake), 0, `the disable sound is off`);
  assert.deepEqual(must(fake.toasts.at(-1)), "Game activity hidden");
  await keybind(fake, "enable");
  assert.deepEqual(
    fake.last("audio.play_builtin"),
    { sound: "user_join", volume: 87 },
    `the enable sound is asked for`,
  );
  assert.deepEqual(must(fake.toasts.at(-1)), "Game activity shown");
  const quiet = await new Builder("game-activity-toggle").setting("volume", 0).start();
  await keybind(quiet, "disable");
  assert.deepEqual(played(quiet), 0, `volume 0 is silence`);
  const off = await new Builder("game-activity-toggle").setting("play_enable", false).start();
  await keybind(off, "disable");
  await keybind(off, "enable");
  assert.deepEqual(played(off), 1, `only the disable sound is asked for`);
  off.assert_clean();
  quiet.assert_clean();
  fake.assert_clean();
});

test("the_last_choice_is_kept_and_sent_again_at_start", async () => {
  let fake = await new Builder("game-activity-toggle").stored("shown", false).start();
  assert.deepEqual(sets(fake), [false], `put back as it was left`);
  assert(includes(stringify(fake.slots["account.panel"]), "Enable Game Activity"));
  fake.assert_clean();
  fake = await new Builder("game-activity-toggle").stored("shown", false).setting("restore", false).start();
  assert(isEmpty(sets(fake)));
  assert(includes(stringify(fake.slots["account.panel"]), "Enable Game Activity"), `still drawn as left`);
  fake.assert_clean();
  fake = await new Builder("game-activity-toggle").stored("shown", true).start();
  assert(isEmpty(sets(fake)), `shown is Discord's own start`);
  fake.assert_clean();
});

test("a_refused_call_puts_the_button_back", async () => {
  const fake = await new Builder("game-activity-toggle")
    .answer("discord.set_activity", () => denied("not now"))
    .start();
  await fake.click("account.panel", "toggle", "");
  assert(includes(stringify(fake.slots["account.panel"]), "Disable Game Activity"), `back to shown`);
  assert.deepEqual(fake.storage.shown, true);
  assert(includes(must(fake.toasts.at(-1)), "not now"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("the_glow_is_offered_only_where_it_can_be_drawn", async () => {
  const fake = await new Builder("game-activity-toggle").start();
  const glow = structuredClone(must(must(asArray(fake.manifest.settings)).find((s) => s.key === "glow")));
  const keys = must(asArray(fake.manifest.settings)).map((s) => must(asString(s.key)));
  assert(
    must(position(keys, (k) => k === "place")) < must(position(keys, (k) => k === "glow")),
    `a \`when\` names an earlier key`,
  );
  assert.deepEqual(glow.when?.show, [
    { setting: "show_button", is: true },
    { setting: "place", not: "call" },
  ]);
  // In a call's controls the hidden state is the lit wash only; no tone is asked of a host that ignores it.
  const call = await new Builder("game-activity-toggle").setting("place", "call").start();
  await call.click("call.actions", "toggle", "");
  const lit = stringify(call.slots["call.actions"]);
  assert(includes(lit, '"selected":true') && !includes(lit, "tone"), `${lit}`);
  // The other places keep their button where it was, not pushed to an end.
  const voice = await new Builder("game-activity-toggle").setting("place", "voice").start();
  await voice.click("voice.panel", "toggle", "");
  assert(
    includes(stringify(voice.slots["voice.panel"]), '"tone":"danger"') &&
      !includes(stringify(voice.slots["voice.panel"]), '"end"'),
  );
  call.assert_clean();
  voice.assert_clean();
});
