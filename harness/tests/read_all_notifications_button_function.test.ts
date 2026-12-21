import { Builder, asString, includes, must, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Read All Notifications Button, function pass: `discord.mark_read` takes a server as
// `servers.list` hands it out (bare), and the settings pick who is marked.
function servers() {
  return [
    { id: real.GUILD, name: "One", muted: false },
    { id: "1300000000000000077", name: "Two", muted: true },
    { id: "1300000000000000088", name: "Three", muted: false },
  ];
}

function rooms() {
  return [
    real.room_view(real.room(real.GUILD, real.CHANNEL), "general"),
    real.room_view(real.dm_room(real.DM_CHANNEL), "Bob"),
  ];
}

function marked(fake: Fake) {
  return fake.called_with("discord.mark_read").map((call) => must(asString(call.room)));
}

test("servers_are_marked_by_their_bare_id", async () => {
  const fake = await new Builder("read-all-notifications-button").answer("servers.list", () => ok(servers())).start();
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1300000000000000001", "1300000000000000077", "1300000000000000088"]);
  assert(
    fake.toasts.some((toast) => includes(toast, "3 servers")),
    `${inspect(fake.toasts)}`,
  );
});

test("settings_pick_servers_and_chats", async () => {
  const fake = await new Builder("read-all-notifications-button")
    .setting("muted", false)
    .setting("dms", true)
    .answer("servers.list", () => ok(servers()))
    .answer("rooms.list", () => ok(rooms()))
    .start();
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1300000000000000001", "1300000000000000088", "discord:@me:1300000000000000004"]);
  fake.clear();
  // The picker stores the bare guild; only-mode keeps exactly those.
  await fake.change({ scope_mode: "only", servers_only: [real.server_id("1300000000000000088")], dms: false });
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1300000000000000088"]);
  fake.clear();
  await fake.change({ scope_mode: "leave_out", servers_off: [real.server_id(real.GUILD)], muted: true });
  await fake.menu("read_all", "");
  assert.deepEqual(marked(fake), ["1300000000000000077", "1300000000000000088"]);
  fake.clear();
  await fake.command("read-all", { what: "dms" });
  assert.deepEqual(marked(fake), ["discord:@me:1300000000000000004"]);
});

test("nothing_raw_reaches_the_toast", async () => {
  const fake = await new Builder("read-all-notifications-button").answer("servers.list", () => ok(servers())).start();
  await fake.menu("read_all", "");
  for (const toast of fake.toasts) {
    assert(!includes(toast, "discord:") && !includes(toast, "<"), `${toast}`);
  }
});
