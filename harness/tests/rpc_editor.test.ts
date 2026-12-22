import {
  Builder,
  asArray,
  asNumber,
  asObject,
  asString,
  includes,
  must,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// RPCEditor in the helper: rules edit what is published, the rest goes as it was.
function game() {
  return {
    type: 0,
    name: "Minecraft",
    application_id: "111111111111111111",
    details: "Survival",
    state: "Day 3",
    timestamps: { start: 5 },
    assets: { large_image: "mc", large_text: "Blocks" },
  };
}

function rule(extra) {
  const base = {
    on: true,
    app: "111111111111111111",
    kind: "keep",
    stream_url: "",
    name: "",
    details: "",
    state: "",
    large_text: "",
    large_image: "",
    small_text: "",
    small_image: "",
    hide_assets: false,
    hide_timestamps: false,
    hide: false,
  };
  for (const [key, value] of Object.entries(must(asObject(extra)))) {
    base[key] = value;
  }
  return base;
}

test("starts_with_no_settings_and_changes_nothing", async () => {
  const fake = await new Builder("rpc-editor").start();
  const out = await fake.activity_pre_publish([game()]);
  assert(out?.changed == null && out?.block == null, `${out}`);
  fake.assert_clean();
});

test("a_rule_edits_the_game_and_keeps_the_custom_status", async () => {
  const custom = { type: 4, name: "Custom Status", state: "busy" };
  const fake = await new Builder("rpc-editor")
    .stored("rules", [
      rule({
        kind: "listening",
        name: "Music for :name:",
        state: "null",
        large_image: "https://x/y.png",
        hide_timestamps: true,
      }),
    ])
    .start();
  const out = await fake.activity_pre_publish([game(), structuredClone(custom)]);
  const list = asArray(out?.changed?.activity) ?? (() => assert.fail(`${out}`))();
  assert.deepEqual(size(list), 2);
  assert.deepEqual([asNumber(list[0]?.type), asString(list[0]?.name)], [2, "Music for Minecraft"]);
  assert(list[0]?.state == null && list[0]?.timestamps == null);
  assert.deepEqual(list[0]?.assets?.large_image, "https://x/y.png");
  assert.deepEqual(list[0]?.details, "Survival");
  assert.deepEqual(list[1], custom);
  fake.assert_clean();
});

test("off_switches_hide_and_other_apps", async () => {
  const spotify = { type: 2, name: "Spotify" };
  const fake = await new Builder("rpc-editor").stored("rules", [rule({ hide: true })]).start();
  let out = await fake.activity_pre_publish([game(), structuredClone(spotify)]);
  assert.deepEqual(out?.changed?.activity, [spotify], `the game is left out, the other kept`);
  const off = await new Builder("rpc-editor")
    .setting("on", false)
    .stored("rules", [rule({ hide: true })])
    .start();
  out = await off.activity_pre_publish([game()]);
  assert(out?.changed == null, `${out}`);
  const other = await new Builder("rpc-editor").stored("rules", [rule({ app: "999", hide: true })]).start();
  assert((await other.activity_pre_publish([game()]))?.changed == null);
  const disabled = await new Builder("rpc-editor").stored("rules", [rule({ on: false, hide: true })]).start();
  assert((await disabled.activity_pre_publish([game()]))?.changed == null);
});

test("running_apps_are_listed_on_the_page", async () => {
  const fake = await new Builder("rpc-editor").start();
  assert(includes(words(fake.slots["settings.page"]), "None seen yet"));
  await fake.activity_pre_publish([game()]);
  // The hook only notes the app; the timer stores it and redraws.
  assert(fake.storage.seen == null);
  await fake.tick("seen");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Minecraft (111111111111111111)"), `${page}`);
  assert.deepEqual(fake.storage.seen?.[0]?.[0], "Minecraft");
  assert(includes(page, "responsibility"));
  fake.assert_clean();
});

test("the_page_adds_and_edits_a_rule_that_then_applies", async () => {
  const fake = await new Builder("rpc-editor").start();
  await fake.activity_pre_publish([game()]);
  await fake.tick("seen");
  await fake.click("settings.page", "rule.new", "");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Application 1") && includes(page, "Pick a running app"), `${page}`);
  await fake.set_widget("settings.page", "rule.0.pick", "Minecraft (111111111111111111)", "");
  await fake.set_widget("settings.page", "rule.0.kind", "Watching", "");
  await fake.set_widget("settings.page", "rule.0.details", "so :details:", "");
  await fake.set_widget("settings.page", "rule.0.hide_timestamps", "true", "");
  assert.deepEqual(fake.storage.rules?.[0]?.app, "111111111111111111");
  const out = await fake.activity_pre_publish([game()]);
  const edited = out?.changed?.activity?.[0];
  assert.deepEqual([asNumber(edited.type), asString(edited.details)], [3, "so Survival"], `${out}`);
  assert(edited.timestamps == null);
  fake.keep_drawings("rpc-editor");
  await fake.click("settings.page", "rule.0.close", "");
  const closed = stringify(fake.slots["settings.page"]);
  assert(includes(closed, "Watching") && includes(closed, "111111111111111111"), `${closed}`);
  await fake.click("settings.page", "rule.0.open", "");
  await fake.click("settings.page", "rule.0.delete", "");
  assert((await fake.activity_pre_publish([game()]))?.changed == null, `no rules, no change`);
  fake.assert_clean();
});
