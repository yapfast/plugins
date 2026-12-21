import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Auto DND While Playing in the helper: a game switches the status, the last
// one closing puts it back, and every setting changes what happens.
function status_of(current) {
  return () => ok({ id: "1", name: "me", status: structuredClone(current.value) });
}

async function start(fake: Fake, name) {
  await fake.event("game_start", null, null, true, { name: name, started_ms: 1 });
}

async function stop(fake: Fake, name) {
  await fake.event("game_stop", null, null, true, { name: name });
}

async function boot(current) {
  const now = { value: current };
  const fake = await new Builder("auto-dnd-while-playing")
    .answer("account.me", status_of(now))
    .setting("startup_online", false)
    .start();
  return [fake, now] as const;
}

function set_to(fake: Fake) {
  return fake.called_with("discord.set_status").map((call) => must(asString(call.status)));
}

test("a_game_switches_the_status_and_its_end_puts_it_back", async () => {
  let [fake, now] = await boot("idle");
  await start(fake, "Minecraft");
  assert.deepEqual(set_to(fake), ["dnd"], `Do Not Disturb by default, at once`);
  assert.deepEqual(fake.storage.saved, "idle");
  assert(
    fake.toasts.some((t) => includes(t, "Minecraft") && includes(t, "Do Not Disturb")),
    `${inspect(fake.toasts)}`,
  );
  now.value = "dnd";
  fake.clear();
  await start(fake, "Valorant");
  assert(isEmpty(set_to(fake)), `a second game changes nothing`);
  await stop(fake, "Minecraft");
  assert(isEmpty(fake.called_with("timers.after")), `another game still runs: no wait begins`);
  await stop(fake, "Valorant");
  const after = fake.called_with("timers.after");
  assert.deepEqual(size(after), 1);
  assert.deepEqual(after[0]?.interval_ms, 10_000, `${inspect(after)}`);
  assert(isEmpty(set_to(fake)), `the status stays until the wait is over`);
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["idle"], `the one before the game`);
  assert(fake.storage.switched == null && fake.storage.saved == null);
  assert(fake.toasts.some((t) => includes(t, "Idle")));
  fake.assert_clean();
});

test("no_wait_when_set_to_zero_and_a_fixed_status_after", async () => {
  let [fake, now] = await boot("online");
  await fake.change({ stop_delay: 0, after: "invisible", status: "idle" });
  await start(fake, "Doom");
  assert.deepEqual(set_to(fake), ["idle"]);
  now.value = "idle";
  await stop(fake, "Doom");
  assert.deepEqual(set_to(fake), ["idle", "invisible"], `at once, to the status chosen`);
  fake.assert_clean();
});

test("coming_back_to_a_game_before_the_wait_ends_keeps_the_status", async () => {
  let [fake, now] = await boot("online");
  await start(fake, "Doom");
  now.value = "dnd";
  await stop(fake, "Doom");
  await start(fake, "Doom");
  assert(!isEmpty(fake.called_with("timers.cancel")), `the wait is cancelled`);
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["dnd"], `the late timer does nothing while a game runs`);
  fake.assert_clean();
});

test("a_status_you_changed_yourself_is_kept", async () => {
  let [fake, now] = await boot("online");
  await start(fake, "Doom");
  now.value = "idle";
  fake.clear();
  await stop(fake, "Doom");
  await fake.tick("revert");
  assert(isEmpty(set_to(fake)), `idle is neither dnd nor online: yours`);
  assert(fake.storage.switched == null);
  // Off: it is put back over yours.
  [fake, now] = await fake_with_manual_off();
  await start(fake, "Doom");
  now.value = "idle";
  fake.clear();
  await stop(fake, "Doom");
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["online"]);
});

async function fake_with_manual_off() {
  let [fake, now] = await boot("online");
  await fake.change({ keep_manual: false });
  return [fake, now] as const;
}

test("already_there_and_invisible_change_nothing", async () => {
  let [fake] = await boot("dnd");
  await start(fake, "Doom");
  assert(isEmpty(set_to(fake)), `already Do Not Disturb`);
  assert(fake.storage.switched == null);
  await stop(fake, "Doom");
  await fake.tick("revert");
  assert(isEmpty(set_to(fake)));
  [fake] = await boot("invisible");
  await start(fake, "Doom");
  assert(isEmpty(set_to(fake)), `Leave Invisible alone is on`);
  [fake] = await boot("invisible");
  await fake.change({ skip_invisible: false });
  await start(fake, "Doom");
  assert.deepEqual(set_to(fake), ["dnd"]);
  fake.assert_clean();
});

test("a_start_wait_holds_the_switch_back_until_the_timer", async () => {
  let [fake] = await boot("online");
  await fake.change({ start_delay: 3 });
  await start(fake, "Launcher");
  assert(isEmpty(set_to(fake)));
  const after = fake.called_with("timers.after");
  assert.deepEqual(after[0]?.interval_ms, 3_000);
  await stop(fake, "Launcher");
  assert(!isEmpty(fake.called_with("timers.cancel")));
  await fake.tick("begin");
  assert(isEmpty(set_to(fake)), `the game is gone: nothing to switch for`);
  await start(fake, "Doom");
  await fake.tick("begin");
  assert.deepEqual(set_to(fake), ["dnd"]);
  fake.assert_clean();
});

test("the_game_list_decides_which_games_count", async () => {
  let [fake, now] = await boot("online");
  await fake.change({ games_mode: "allow" });
  await start(fake, "Minecraft");
  assert(isEmpty(set_to(fake)), `allow list is empty`);
  // The page lists it, and a switch puts it on the list.
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Minecraft"), `${page}`);
  await fake.set_widget("settings.page", `game.${Buffer.from("Minecraft").toString("hex")}`, "true", "");
  assert.deepEqual(fake.storage.listed, ["Minecraft"]);
  await start(fake, "minecraft");
  assert.deepEqual(set_to(fake), ["dnd"], `names match without case`);
  now.value = "dnd";
  await stop(fake, "minecraft");
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["dnd", "online"]);
  now.value = "online";
  await fake.change({ games_mode: "block" });
  fake.clear();
  await start(fake, "Minecraft");
  assert(isEmpty(set_to(fake)), `blocked game`);
  await start(fake, "Doom");
  assert.deepEqual(set_to(fake), ["dnd"]);
  fake.assert_clean();
});

test("the_page_adds_a_game_by_name_and_shows_every_setting", async () => {
  let [fake] = await boot("online");
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "No games yet"), `an empty list says so`);
  for (const key of [
    "status",
    "start_delay",
    "skip_invisible",
    "after",
    "stop_delay",
    "keep_manual",
    "startup_online",
    "change_limit",
    "games_mode",
    "toast",
  ]) {
    assert(includes(page, `\"${key}\"`), `${key} missing from the page`);
  }
  await fake.set_widget("settings.page", "add.name", "Hadès 🎮", "");
  await fake.click("settings.page", "add.go", "");
  assert.deepEqual(fake.storage.listed, ["Hadès 🎮"]);
  assert(includes(words(fake.slots["settings.page"]), "Hadès 🎮"));
  fake.keep_drawings("auto-dnd-while-playing");
  // Off again: gone from the list, still seen? it was never seen, so gone.
  const id = `game.${Buffer.from("Hadès 🎮").toString("hex")}`;
  assert(includes(stringify(fake.slots["settings.page"]), id));
  await fake.set_widget("settings.page", "game.4g", "true", "");
  assert.deepEqual(fake.storage.listed, ["Hadès 🎮"]);
  await fake.set_widget("settings.page", id, "false", "");
  assert.deepEqual(fake.storage.listed, []);
  fake.assert_clean();
});

test("the_toast_can_be_turned_off", async () => {
  let [fake, now] = await boot("online");
  await fake.change({ toast: false, stop_delay: 0 });
  await start(fake, "Doom");
  now.value = "dnd";
  await stop(fake, "Doom");
  assert.deepEqual(set_to(fake), ["dnd", "online"]);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_status_that_cannot_be_read_is_taken_as_online", async () => {
  const fake = await new Builder("auto-dnd-while-playing").answer("account.me", () => denied("no")).start();
  await start(fake, "Doom");
  assert.deepEqual(set_to(fake), ["dnd"]);
  assert.deepEqual(fake.storage.saved, "online");
  await stop(fake, "Doom");
  await fake.tick("revert");
  assert.deepEqual(set_to(fake), ["dnd", "online"]);
  fake.assert_clean();
});

test("it_starts_with_nothing_and_ignores_empty_names", async () => {
  let [fake] = await boot("online");
  assert(fake.calls.every((call) => call.method !== "discord.set_status"));
  await start(fake, "  ");
  await stop(fake, "Nothing");
  assert(isEmpty(set_to(fake)));
  fake.assert_clean();
});

test("set_online_on_startup_as_betterdiscord_does", async () => {
  const now = { value: "dnd" };
  let fake = await new Builder("auto-dnd-while-playing")
    .answer("account.me", status_of(now))
    .stored("switched", true)
    .stored("saved", "idle")
    .start();
  assert.deepEqual(set_to(fake), ["online"], `not online at start: set online`);
  assert(fake.storage.switched == null, `a switch from before the restart is forgotten`);
  const online = { value: "online" };
  fake = await new Builder("auto-dnd-while-playing").answer("account.me", status_of(online)).start();
  assert(isEmpty(set_to(fake)), `already online`);
  fake = await new Builder("auto-dnd-while-playing")
    .answer("account.me", status_of(now))
    .setting("startup_online", false)
    .start();
  assert(isEmpty(set_to(fake)), `the setting off`);
  fake.assert_clean();
});

test("only_so_many_automatic_changes_in_ten_minutes", async () => {
  const now = { value: "online" };
  const fake = await new Builder("auto-dnd-while-playing")
    .answer("account.me", status_of(now))
    .setting("change_limit", 2)
    .start();
  for (const game of ["A", "B", "C"]) {
    await start(fake, game);
    await stop(fake, game);
    await fake.tick("revert");
  }
  const sets = set_to(fake);
  assert.deepEqual(sets.filter((s) => asString(s) === "dnd").length, 2, `${inspect(sets)}`);
});
