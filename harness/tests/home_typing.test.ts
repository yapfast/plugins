import { Builder, asArray, asString, isEmpty, must, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// home-typing in the helper: a DM's typing event marks the home button (icon, badge, tooltip), a message or the
// hold time takes it back, and every setting changes what is drawn.
const DM = "discord:@me:900";
const GROUP = "discord:@me:901";
const SERVER = "discord:1:9";
const ADA = "1400000000000000012";
const BO = "1400000000000000013";
async function makeFake() {
  return await new Builder("home-typing").start();
}

async function typing(fake: Fake, room, person, name) {
  await fake.event("typing", room, person, false, { name: name });
}

function home(fake: Fake) {
  return fake.place("home", "");
}

function tooltip(fake: Fake) {
  const matchedMark = home(fake);
  return (matchedMark == null ? null : (asString(matchedMark?.tooltip) ?? "")) ?? "";
}

test("starts_with_nothing_drawn", async () => {
  const fake = await makeFake();
  assert(home(fake) == null);
  fake.assert_clean();
});

test("a_dm_typing_swaps_the_home_icon_and_names_who", async () => {
  const fake = await makeFake();
  await typing(fake, DM, ADA, "Ada");
  const mark = must(home(fake), "the home is marked");
  assert.deepEqual(mark?.icon, "message");
  assert.deepEqual(mark?.tooltip, "Ada is typing");
  const matchedBadges = asArray(mark?.badges);
  assert(matchedBadges == null || isEmpty(matchedBadges), `${mark}`);
  await typing(fake, GROUP, BO, "Bo");
  assert.deepEqual(tooltip(fake), "Ada and Bo are typing");
  fake.assert_clean();
});

test("servers_and_the_account_itself_do_not_count", async () => {
  const fake = await makeFake();
  await typing(fake, SERVER, ADA, "Ada");
  await fake.event("typing", DM, ADA, true, { name: "Me" });
  assert(home(fake) == null);
  fake.assert_clean();
});

test("the_mark_goes_when_the_hold_time_runs_out", async () => {
  const fake = await new Builder("home-typing").setting("hold_seconds", 3).start();
  await typing(fake, DM, ADA, "Ada");
  await fake.tick("sweep");
  await fake.tick("sweep");
  assert(home(fake) != null);
  await fake.tick("sweep");
  assert(home(fake) == null);
  fake.assert_clean();
});

test("typing_again_restarts_the_hold", async () => {
  const fake = await new Builder("home-typing").setting("hold_seconds", 3).start();
  await typing(fake, DM, ADA, "Ada");
  await fake.tick("sweep");
  await fake.tick("sweep");
  await typing(fake, DM, ADA, "Ada");
  await fake.tick("sweep");
  await fake.tick("sweep");
  assert(home(fake) != null);
  await fake.tick("sweep");
  assert(home(fake) == null);
});

test("their_message_ends_it_at_once_and_only_theirs", async () => {
  const fake = await makeFake();
  await typing(fake, DM, ADA, "Ada");
  await typing(fake, DM, BO, "Bo");
  await fake.event("message_create", DM, ADA, false, { body: "hi" });
  assert.deepEqual(tooltip(fake), "Bo is typing");
  await fake.event("message_create", DM, BO, false, { body: "hi" });
  assert(home(fake) == null);
  fake.assert_clean();
});

test("settings_choose_the_icon_badge_and_tooltip", async () => {
  const fake = await new Builder("home-typing")
    .setting("icon", "pencil")
    .setting("badge", true)
    .setting("tooltip", false)
    .start();
  await typing(fake, DM, ADA, "Ada");
  await typing(fake, GROUP, BO, "Bo");
  let mark = must(home(fake));
  assert.deepEqual(mark?.icon, "pencil");
  assert.deepEqual(mark?.badges?.[0]?.text, "2");
  assert(isEmpty(asString(mark?.tooltip) ?? ""), `${mark}`);
  await fake.change({ icon: "logo", tooltip: true });
  mark = must(home(fake));
  assert(isEmpty(asString(mark?.icon) ?? ""), `${mark}`);
  assert.deepEqual(mark?.tooltip, "Ada and Bo are typing");
  fake.assert_clean();
});

test("ignored_people_never_mark_the_home", async () => {
  const fake = await new Builder("home-typing").setting("ignored_people", [ADA]).start();
  await typing(fake, DM, ADA, "Ada");
  assert(home(fake) == null);
  await typing(fake, DM, BO, "Bo");
  assert.deepEqual(tooltip(fake), "Bo is typing");
  fake.assert_clean();
});
