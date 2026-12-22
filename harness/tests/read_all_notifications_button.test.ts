import { Builder, asString, denied, includes, isEmpty, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Read All Notifications Button in the helper: the rail button marks servers
// (and DMs) read, as the settings say.
const NAME = "read-all-notifications-button";
function servers() {
  return [
    { id: "1001", name: "Loud", muted: false },
    { id: "1002", name: "Quiet", muted: true },
    { id: "1003", name: "Games", muted: false },
  ];
}

function rooms() {
  return [
    { id: "discord:@me:5", name: "ann", dm: true },
    { id: "discord:1001:7", name: "general", dm: false },
    { id: "discord:@me:6", name: "group", dm: true },
  ];
}

function makeFake() {
  return new Builder(NAME).answer("servers.list", () => ok(servers())).answer("rooms.list", () => ok(rooms()));
}

function marked(fake: Fake) {
  return fake.called_with("discord.mark_read").map((call) => must(asString(call.room)));
}

test("the_rail_button_marks_every_server_with_no_settings", async () => {
  const fake = await makeFake().start();
  await fake.menu("read_all", "discord:1:2");
  assert.deepEqual(marked(fake), ["1001", "1002", "1003"], `muted servers are marked as Vencord does, DMs are off`);
  assert.deepEqual(must(fake.toasts.at(-1)), "Marked 3 servers read");
  assert(isEmpty(fake.called_with("messages.send")));
  fake.assert_clean();
});

test("muted_servers_and_dms_follow_their_switches", async () => {
  const keeps = await makeFake().setting("muted", false).start();
  await keeps.menu("read_all", "");
  await keeps.wait_for("mark-read report", (app) => app.toasts.length > 0);
  assert.deepEqual(marked(keeps), ["1001", "1003"], `muted off: muted servers keep their marks`);
  assert.deepEqual(must(keeps.toasts.at(-1)), "Marked 2 servers read");
  keeps.assert_clean();
  const with_dms = await makeFake().setting("dms", true).start();
  await with_dms.menu("read_all", "");
  await with_dms.wait_for("mark-read report", (app) => app.toasts.length > 0);
  assert.deepEqual(marked(with_dms), ["1001", "1002", "1003", "discord:@me:5", "discord:@me:6"]);
  assert.deepEqual(must(with_dms.toasts.at(-1)), "Marked 3 servers and 2 conversations read");
  with_dms.assert_clean();
});

test("servers_off_leaves_only_dms", async () => {
  const fake = await makeFake().setting("servers", false).setting("dms", true).start();
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["discord:@me:5", "discord:@me:6"]);
  assert(isEmpty(fake.called_with("servers.list")));
  assert.deepEqual(must(fake.toasts.at(-1)), "Marked 2 conversations read");
});

test("both_off_says_so_and_marks_nothing", async () => {
  const fake = await makeFake().setting("servers", false).start();
  await fake.menu("read_all", "");
  assert(isEmpty(marked(fake)));
  assert(must(fake.toasts.at(-1)).startsWith("Nothing to mark"));
});

test("the_server_list_leaves_out_or_lets_in", async () => {
  let fake = await makeFake().setting("scope_mode", "leave_out").setting("servers_off", ["discord:1001"]).start();
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1002", "1003"]);
  fake = await fake_only();
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1002", "1003"]);
});

async function fake_only() {
  return await makeFake()
    .setting("scope_mode", "only")
    .setting("servers_only", ["discord:1003", "discord:1002"])
    .start();
}

test("only_with_an_empty_list_marks_nothing", async () => {
  const fake = await makeFake().setting("scope_mode", "only").start();
  await fake.menu("read_all", "");
  assert(isEmpty(marked(fake)));
  assert.deepEqual(must(fake.toasts.at(-1)), "Nothing to mark");
});

test("asking_first_waits_for_the_yes", async () => {
  const fake = await makeFake().setting("confirm", true).start();
  await fake.menu("read_all", "");
  assert(isEmpty(marked(fake)), `nothing before the yes`);
  assert(includes(words(fake.slots.dialog), "Mark everything read?"));
  await fake.click("dialog", "ask.cancel", "");
  assert(isEmpty(marked(fake)));
  await fake.menu("read_all", "");
  await fake.click("dialog", "ask.ok", "");
  assert.deepEqual(marked(fake), ["1001", "1002", "1003"]);
  fake.keep_drawings("read-all-notifications-button");
  fake.assert_clean();
});

test("the_command_picks_what_to_mark_and_the_report_can_be_off", async () => {
  const fake = await makeFake().setting("report", false).start();
  await fake.command("read-all", { what: "dms" });
  assert.deepEqual(marked(fake), ["discord:@me:5", "discord:@me:6"]);
  await fake.command("read-all", { what: "all" });
  assert.deepEqual(
    marked(fake).slice(2),
    ["1001", "1002", "1003", "discord:@me:5", "discord:@me:6"],
    `all includes muted`,
  );
  await fake.command("read-all", {});
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
});

test("a_failed_list_is_quiet_and_says_so_once", async () => {
  // No answer for servers.list: the helper's default is not a list.
  const fake = await new Builder(NAME).start();
  await fake.menu("read_all", "");
  assert(isEmpty(marked(fake)));
  assert.deepEqual(size(fake.toasts), 1, `${inspect(fake.toasts)}`);
  assert(fake.toasts[0].startsWith("Couldn't mark"));
});

test("a_refused_mark_is_reported", async () => {
  const fake = await makeFake()
    .answer("discord.mark_read", () => denied("no"))
    .start();
  await fake.menu("read_all", "");
  assert(must(fake.toasts.at(-1)).startsWith("Couldn't mark everything read"));
});
