import { Builder, asArray, asString, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
// Better Activities in the helper: marks in the member list from what the
// list says people are doing. Yapfast's own profile already shows every
// activity, so the plugin draws nothing on a profile and has no activities
// dialog.
const ADA = "discord:175928847299117063";
const BOB = "discord:275928847299117063";
const EVE = "discord:375928847299117063";
function start() {
  return new Builder("better-activities")
    .answer("people.members", () => {
      return ok([
        { id: ADA, name: "Ada", roles: [], activity: "Playing Factorio" },
        { id: BOB, name: "Bob", roles: [], activity: "Listening to Spotify" },
        { id: EVE, name: "Eve", roles: [], activity: "feeling great" },
      ]);
    })
    .answer("people.friends", () => ok([{ id: BOB, name: "Bob", avatar: "" }]));
}

test("marks_and_what_is_left_out", async () => {
  const fake = await start().start();
  const on = await fake.member(ADA, "Ada", false, []);
  assert(!(on == null), `playing icons start on, as in the original: ${on}`);
  assert(fake.slots["profile.section"] == null, `no profile section: Yapfast's profile shows every activity`);
  const ada = await fake.member(ADA, "Ada", false, []);
  assert.deepEqual([asString(ada.icon), asString(ada.look), asString(ada.tone)], ["gamepad", "plain", "success"]);
  assert.deepEqual((await fake.member(BOB, "Bob", false, []))?.icon, "music");
  assert((await fake.member(EVE, "Eve", false, [])) == null, `a custom status is no activity`);
  assert((await fake.member(ADA, "Ada", true, [])) == null, `bots are left out`);
  assert(isEmpty(fake.called_with("app.now")), `a member badge never asks the app for the time`);
  // The list is read once for a burst of rows.
  assert.deepEqual(size(fake.called_with("people.members")), 1);
  // Read again for the next burst, once its timer says the last is stale.
  await fake.tick("stale");
  await fake.member(ADA, "Ada", false, []);
  await fake.member(BOB, "Bob", false, []);
  assert.deepEqual(size(fake.called_with("people.members")), 2);
  // A profile opening or the old activities menu draws and asks nothing.
  const manifest = fs.readFileSync(
    path.resolve(import.meta.dir, "../../packages/better-activities/yapfast-plugin.json"),
    "utf8",
  );
  assert(
    !includes(manifest, "profile_open") && !includes(manifest, '"activities"') && !includes(manifest, "images.web"),
    `${manifest}`,
  );
  assert(isEmpty(fake.called_with("people.profile")));
  // Spotify's mark can be turned off, and someone left out from their menu.
  await fake.change({ spotify: false, names: true });
  assert((await fake.member(BOB, "Bob", false, [])) == null);
  await fake.menu("hide", ADA);
  assert.deepEqual(fake.storage.ignored_people?.[0]?.id, ADA);
  assert((await fake.member(ADA, "Ada", false, [])) == null);
  // The page picks activities to leave out from those seen.
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Leave an activity out") && includes(page, "Factorio"), `${page}`);
  for (const caption of ["Member list", "Which activities get an icon"]) {
    assert(includes(page, caption), `${caption}: ${page}`);
  }
  assert(!includes(page, "Profile"), `no profile settings: ${page}`);
  assert(!includes(stringify(fake.slots["settings.page"]), "render_gifs"));
  fake.keep_drawings("better-activities-page");
  await fake.set_widget("settings.page", "pick.activities", "Factorio", "");
  await fake.click("settings.page", "add.activities", "");
  assert.deepEqual(fake.storage.ignored_activities?.[0], "Factorio");
  await fake.click("settings.page", "remove.people.0", "");
  assert(isEmpty(must(asArray(fake.storage.ignored_people))));
  assert((await fake.member(ADA, "Ada", false, [])) == null, `Factorio is left out now`);
  fake.assert_clean();
});
