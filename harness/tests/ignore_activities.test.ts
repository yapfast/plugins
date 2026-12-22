import { Builder, asArray, includes, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// ignore-activities in the helper: the activity_pre_publish hook leaves out what the settings and the lists ignore
// and nothing else; the page lists what was seen and takes ignores.
function game() {
  return { type: 0, name: "Minecraft", application_id: "111111111111111111" };
}

function music() {
  return { type: 2, name: "Spotify", application_id: "222222222222222222" };
}

function custom() {
  return { type: 4, name: "Custom Status", state: "busy" };
}

function kept(out) {
  return asArray(out?.changed?.activity);
}

test("nothing_is_left_out_by_default", async () => {
  const fake = await new Builder("ignore-activities").start();
  const out = await fake.activity_pre_publish([game(), music(), custom()]);
  assert(out?.changed == null, `${out}`);
  fake.assert_clean();
});

test("a_whole_kind_is_left_out_and_the_custom_status_stays", async () => {
  const fake = await new Builder("ignore-activities").setting("ignore_playing", true).start();
  const out = await fake.activity_pre_publish([game(), music(), custom()]);
  assert.deepEqual(kept(out), [music(), custom()], `${out}`);
  const all = await new Builder("ignore-activities")
    .setting("ignore_playing", true)
    .setting("ignore_listening", true)
    .start();
  assert.deepEqual(kept(await all.activity_pre_publish([game(), music(), custom()])), [custom()]);
});

test("one_app_is_left_out_and_the_whitelist_saves_it", async () => {
  const ignored = [{ key: "111111111111111111", name: "Minecraft" }];
  const fake = await new Builder("ignore-activities").stored("ignored", structuredClone(ignored)).start();
  assert.deepEqual(kept(await fake.activity_pre_publish([game(), music()])), [music()]);
  const saved = await new Builder("ignore-activities")
    .stored("ignored", ignored)
    .stored("filter", [{ key: "111111111111111111", name: "" }])
    .start();
  assert(
    (await saved.activity_pre_publish([game(), music()]))?.changed == null,
    `whitelist mode keeps a filter-list app`,
  );
});

test("blacklist_mode_ignores_the_filter_list", async () => {
  const fake = await new Builder("ignore-activities")
    .setting("list_mode", "blacklist")
    .stored("filter", [{ key: "222222222222222222", name: "" }])
    .start();
  assert.deepEqual(kept(await fake.activity_pre_publish([game(), music()])), [game()]);
});

test("a_game_without_an_id_is_matched_by_its_name", async () => {
  const fake = await new Builder("ignore-activities")
    .stored("ignored", [{ key: "minecraft", name: "Minecraft" }])
    .start();
  const detected = { type: 0, name: "Minecraft" };
  assert.deepEqual(kept(await fake.activity_pre_publish([detected])), []);
});

test("seen_apps_are_listed_and_can_be_ignored_from_the_page", async () => {
  const fake = await new Builder("ignore-activities").start();
  await fake.activity_pre_publish([game()]);
  await fake.tick("seen");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Minecraft") && includes(page, "seen.0.ignore"), `${page}`);
  await fake.click("settings.page", "seen.0.ignore", "");
  assert.deepEqual(kept(await fake.activity_pre_publish([game()])), []);
  fake.assert_clean();
});
