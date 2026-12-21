import {
  Builder,
  asArray,
  asString,
  includes,
  must,
  ok,
  size,
  someValue,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Keyword Notify in the helper: matches toast, are logged, and respect the rules.
function message(id, room, body, bot) {
  return { id: id, room: room, body: body, at: 1, author: { id: "7", name: "ada", display_name: "Ada", bot: bot } };
}

test("matches_toast_and_are_logged", async () => {
  const fake = await new Builder("keyword-notify")
    .setting("keywords", [
      { find: "pizza", ignore_case: true, bots: false, only_in: "", never_in: "", priority: "blacklist" },
      { find: "bu+g\\d", ignore_case: false, bots: true, only_in: "", never_in: "99", priority: "blacklist" },
    ])
    .start();
  await fake.event(
    "message_create",
    "discord:@me:3",
    "7",
    false,
    message("m1", "discord:@me:3", "who wants PIZZA", false),
  );
  assert(includes(words(fake.slots.toast), "Ada"));
  assert(includes(stringify(fake.slots.toast), "who wants PIZZA"), `${fake.slots.toast}`);
  await fake.event("message_create", "discord:@me:3", "7", false, message("m2", "discord:@me:3", "buuug3 found", true));
  assert(!includes(stringify(fake.slots.toast), "open.2"), `bots are skipped for that keyword`);
  await fake.event(
    "message_create",
    "discord:@me:3",
    "7",
    false,
    message("m3", "discord:@me:3", "buuug3 found", false),
  );
  assert(includes(stringify(fake.slots.toast), "open.2"));
  await fake.event(
    "message_create",
    "discord:@me:3",
    "7",
    true,
    (() => {
      const own: Record<string, any> = message("m4", "discord:@me:3", "pizza", false);
      own.author.own = true;
      return own;
    })(),
  );
  assert.deepEqual(size(must(asArray(fake.storage.log))), 2);
  const log = await fake.command("keyword-log", {});
  assert(includes(must(asString(log.notice?.text)), "buuug3"));
  assert.deepEqual(
    fake.storage.entries?.[1]?.blacklist?.[0]?.id,
    "99",
    `the old rows' typed ids moved into the editor`,
  );
  fake.assert_clean();
});

test("toasts_for_the_screenshot", async () => {
  const fake = await new Builder("keyword-notify")
    .setting("keywords", [
      { find: "release", ignore_case: true, bots: true, only_in: "", never_in: "", priority: "blacklist" },
      { find: "yapfast", ignore_case: true, bots: true, only_in: "", never_in: "", priority: "blacklist" },
    ])
    .answer("rooms.get", () => ok({ id: "discord:5:77", name: "announcements", network: "discord" }))
    .start();
  const one = message(
    "m1",
    "discord:5:77",
    "the release is out! grab it from the downloads page, and tell us in #feedback if anything breaks for you",
    false,
  );
  one.author.display_name = "Priya";
  await fake.event("message_create", "discord:5:77", "7", false, one);
  await fake.event(
    "message_create",
    "discord:@me:3",
    "7",
    false,
    message("m2", "discord:@me:3", "is Yapfast faster than the web app?", false),
  );
  assert.deepEqual(size(must(asArray(fake.slots.toast?.rows))), 3, `a row each with a divider between`);
  assert(includes(words(fake.slots.toast), "Priya (#announcements)"));
  fake.keep_drawings("keyword-notify");
  fake.assert_clean();
});

test("the_editor_adds_an_entry_and_picks_its_lists_by_name", async () => {
  const fake = await new Builder("keyword-notify")
    .answer("servers.list", () => ok([{ id: "5", name: "Lantern", muted: false }]))
    .answer("rooms.list", () => ok([{ id: "discord:5:77", name: "general", network: "discord", server: "5" }]))
    .answer("people.friends", () => ok([{ id: "7", name: "ada", display_name: "Ada" }]))
    .start();
  await fake.click("settings.page", "#opened", "");
  assert(includes(words(fake.slots["settings.page"]), "No keywords yet"));
  await fake.click("settings.page", "kw.new", "");
  await fake.set_widget("settings.page", "kw.0.find", "pizza", "");
  await fake.set_widget("settings.page", "kw.0.white.pick", "#general \u{b7} Lantern", "");
  await fake.click("settings.page", "kw.0.white.add", "");
  await fake.set_widget("settings.page", "kw.0.black.pick", "Ada", "");
  await fake.click("settings.page", "kw.0.black.add", "");
  const entry = fake.storage.entries?.[0];
  assert.deepEqual(entry.find, "pizza");
  assert.deepEqual(entry.whitelist?.[0]?.id, "77");
  assert.deepEqual(entry.blacklist?.[0]?.id, "7");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Keyword Entry 1") && includes(page, "List priority (Advanced)"), `${page}`);
  fake.keep_drawings("keyword-notify-page");
  // Only #general counts, and Ada is on the blacklist.
  const bo = message("m1", "discord:5:77", "pizza time", false);
  bo.author.id = "8";
  await fake.event("message_create", "discord:5:77", "8", false, bo);
  assert(someValue(fake.slots.toast, (t) => includes(stringify(t), "pizza time")));
  await fake.event("message_create", "discord:5:77", "7", false, message("m2", "discord:5:77", "pizza again", false));
  assert(!includes(stringify(fake.slots.toast), "pizza again"), `Ada is blacklisted`);
  await fake.event(
    "message_create",
    "discord:5:78",
    "8",
    false,
    (() => {
      const m = message("m3", "discord:5:78", "pizza elsewhere", false);
      m.author.id = "8";
      return m;
    })(),
  );
  assert(!includes(stringify(fake.slots.toast), "pizza elsewhere"), `not on the whitelist`);
  await fake.click("settings.page", "kw.0.delete", "");
  assert.deepEqual(fake.storage.entries, []);
  fake.assert_clean();
});
