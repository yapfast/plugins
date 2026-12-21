import { Builder, asArray, asString, includes, isEmpty, mapValue, must, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as real from "../src/real";
import { inspect } from "node:util";
// Unsuppress Embeds: the menu rows call messages.suppress_embeds with the open room.
const ROOM = ["7000", "7001"];
async function start() {
  return await new Builder("unsuppress-embeds").later_true(["messages.suppress_embeds"]).start();
}

function calls(fake: Fake) {
  return fake.called_with("messages.suppress_embeds");
}

test("starts_with_no_settings", async () => {
  const fake = await start();
  fake.assert_clean();
});

test("unsuppress_row_clears_the_flag_in_the_open_room", async () => {
  const fake = await start();
  const room = real.room(ROOM[0], ROOM[1]);
  await fake.menu_with("unsuppress", real.menu_message("123"), room, null);
  const c = calls(fake);
  assert.deepEqual(size(c), 1, `${inspect(c)}`);
  assert.deepEqual(c[0]?.room, room);
  assert.deepEqual(c[0]?.message, "d:123");
  assert.deepEqual(c[0]?.suppress, false);
  assert(
    fake.toasts.some((t) => t === "Embeds shown again"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("suppress_row_sets_the_flag", async () => {
  const fake = await start();
  const room = real.dm_room("55");
  await fake.menu_with("suppress", real.menu_message("9"), room, null);
  const c = calls(fake);
  assert.deepEqual(size(c), 1);
  assert.deepEqual(c[0]?.suppress, true);
  assert(fake.toasts.some((t) => t === "Embeds hidden"));
  fake.assert_clean();
});

test("say_done_off_keeps_quiet", async () => {
  const fake = await new Builder("unsuppress-embeds")
    .setting("say_done", false)
    .later_true(["messages.suppress_embeds"])
    .start();
  await fake.menu_with("unsuppress", real.menu_message("1"), real.room("1", "2"), null);
  assert.deepEqual(size(calls(fake)), 1);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_refusal_is_said", async () => {
  const fake = await new Builder("unsuppress-embeds")
    .answer("messages.suppress_embeds", () => ({ error: { message: "Missing Permissions" } }))
    .start();
  await fake.menu_with("suppress", real.menu_message("1"), real.room("1", "2"), null);
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't hide the embeds")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("no_room_is_said_and_nothing_is_sent", async () => {
  const fake = await start();
  await fake.menu("unsuppress", real.menu_message("1"));
  assert(isEmpty(calls(fake)));
  assert.deepEqual(size(fake.toasts), 1);
  fake.assert_clean();
});

test("rows_follow_the_settings_and_who_may", async () => {
  const m = must(
    JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dir, "../../packages/unsuppress-embeds/yapfast-plugin.json"), "utf8"),
    ),
  );
  const rows = must(asArray(m.menus));
  assert.deepEqual(size(rows), 4);
  for (const r of rows) {
    const who = r.when;
    assert(Bun.deepEquals(who.own, true) || Bun.deepEquals(who.permission, "manage_messages"));
    assert(mapValue(asString(who.setting?.setting), (k) => k.startsWith("show_")) ?? false);
  }
});
