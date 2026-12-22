import { Builder, asArray, includes, isEmpty, must, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as real from "../src/real";
import { inspect } from "node:util";
// Pause Invites Forever: the server menu rows call servers.set_invites_disabled.
const M = "servers.set_invites_disabled";
async function start() {
  return await new Builder("pause-invites-forever").later_true([M]).start();
}

function calls(fake: Fake) {
  return fake.called_with(M);
}

test("starts_with_no_settings_and_asks_nothing", async () => {
  const fake = await start();
  assert(isEmpty(calls(fake)));
  fake.assert_clean();
});

test("pause_row_pauses_with_no_end", async () => {
  const fake = await start();
  await fake.menu("pause", real.menu_server("4100"));
  const c = calls(fake);
  assert.deepEqual(size(c), 1, `${inspect(c)}`);
  assert.deepEqual(c[0]?.server, "4100");
  assert.deepEqual(c[0]?.disabled, true);
  assert(
    fake.toasts.some((t) => t === "Invites paused with no end"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("resume_row_lets_invites_in_again", async () => {
  const fake = await start();
  await fake.menu("resume", real.menu_server("4100"));
  const c = calls(fake);
  assert.deepEqual(size(c), 1);
  assert.deepEqual(c[0]?.disabled, false);
  assert(
    fake.toasts.some((t) => t === "Invites let in again"),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_network_prefixed_target_is_read", async () => {
  const fake = await start();
  await fake.menu("pause", "discord:4100");
  assert.deepEqual(calls(fake)[0]?.server, "4100");
});

test("say_done_off_keeps_quiet", async () => {
  const fake = await new Builder("pause-invites-forever").setting("say_done", false).later_true([M]).start();
  await fake.menu("pause", real.menu_server("1"));
  assert.deepEqual(size(calls(fake)), 1);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_refusal_is_said_even_when_quiet", async () => {
  const fake = await new Builder("pause-invites-forever")
    .setting("say_done", false)
    .answer(M, () => ({ error: { message: "Missing Permissions" } }))
    .start();
  await fake.menu("pause", real.menu_server("1"));
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't pause the invites")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_late_answer_is_handled", async () => {
  const fake = await new Builder("pause-invites-forever").start();
  await fake.menu("resume", real.menu_server("1"));
  assert.deepEqual(fake.toasts, []);
  await fake.finish(M, { ok: true });
  assert.deepEqual(fake.toasts, ["Invites let in again"]);
  fake.assert_clean();
});

test("rows_are_for_those_who_may_manage_the_server", async () => {
  const m = must(
    JSON.parse(
      fs.readFileSync(
        path.resolve(import.meta.dir, "../../packages/pause-invites-forever/yapfast-plugin.json"),
        "utf8",
      ),
    ),
  );
  const rows = must(asArray(m.menus));
  assert.deepEqual(size(rows), 4);
  for (const r of rows) {
    assert.deepEqual(r.when?.permission, "manage_guild");
    assert(r.target === "server" || r.target === "server_header");
  }
  const resume = rows.filter((r) => r.action === "resume");
  assert.deepEqual(size(resume), 2);
  assert(
    resume.every((r) => r.when?.setting == null),
    `Resume must always show`,
  );
  assert(must(asArray(m.settings)).every((s) => s.key !== "show_resume"));
  assert(includes(must(asArray(m.permissions?.capabilities)), "servers.manage"));
});
