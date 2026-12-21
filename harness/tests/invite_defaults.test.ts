import { Builder, asArray, asString, includes, isEmpty, must, range, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as real from "../src/real";
import { inspect } from "node:util";
// Invite Defaults: the Quick Invite rows make an invite with the saved defaults.
const M = "invites.create";
async function start() {
  return await new Builder("invite-defaults").new_invite("abc123").start();
}

function calls(fake: Fake) {
  return fake.called_with(M);
}

test("starts_with_no_settings_and_asks_nothing", async () => {
  const fake = await start();
  assert(isEmpty(calls(fake)));
  assert(isEmpty(fake.called_with("clipboard.write")));
  fake.assert_clean();
});

test("a_channel_row_invites_with_the_defaults_of_the_original", async () => {
  const fake = await start();
  const room = real.room("4100", "7");
  await fake.menu("quick", room);
  const c = calls(fake);
  assert.deepEqual(size(c), 1, `${inspect(c)}`);
  assert.deepEqual(c[0], { room: room, max_age: 0, max_uses: 0, temporary: false });
  assert.deepEqual(fake.called_with("clipboard.write")[0]?.text, "https://discord.gg/abc123");
  assert(
    fake.toasts.some((t) => includes(t, "https://discord.gg/abc123")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("every_setting_reaches_the_call", async () => {
  const fake = await new Builder("invite-defaults")
    .setting("invite_duration", "604800")
    .setting("max_uses", "25")
    .setting("temporary_membership", true)
    .new_invite("x")
    .start();
  await fake.menu("quick", real.room("1", "2"));
  const c = calls(fake);
  assert.deepEqual(c[0]?.max_age, 604800);
  assert.deepEqual(c[0]?.max_uses, 25);
  assert.deepEqual(c[0]?.temporary, true);
  fake.assert_clean();
});

test("copy_link_off_keeps_the_clipboard_alone", async () => {
  const fake = await new Builder("invite-defaults").setting("copy_link", false).new_invite("x").start();
  await fake.menu("quick", real.room("1", "2"));
  assert.deepEqual(size(calls(fake)), 1);
  assert(isEmpty(fake.called_with("clipboard.write")));
  assert(
    fake.toasts.some((t) => t.startsWith("Invite made")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("say_done_off_keeps_quiet_but_still_copies", async () => {
  const fake = await new Builder("invite-defaults").setting("say_done", false).new_invite("x").start();
  await fake.menu("quick", real.room("1", "2"));
  assert.deepEqual(size(fake.called_with("clipboard.write")), 1);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_server_row_uses_the_open_room_of_that_server", async () => {
  const fake = await start();
  const open = real.room("4100", "9");
  await fake.menu_with("quick", real.menu_server("4100"), open, null);
  assert.deepEqual(calls(fake)[0]?.room, open);
  fake.assert_clean();
});

test("a_server_row_elsewhere_takes_the_first_text_channel_of_the_sidebar", async () => {
  const fake = await new Builder("invite-defaults")
    .new_invite("x")
    .answer("rooms.list", () => {
      return {
        ok: [
          { id: "discord:4100:1", server: "4100", voice: true, name: "vc" },
          { id: "discord:5:2", server: "5", name: "other" },
          { id: "discord:4100:3", server: "4100", name: "general" },
        ],
      };
    })
    .start();
  const elsewhere = real.room("5", "2");
  await fake.menu_with("quick", real.menu_server("4100"), elsewhere, null);
  assert.deepEqual(calls(fake)[0]?.room, "discord:4100:3");
  fake.assert_clean();
});

test("a_server_with_no_known_channel_says_so_and_asks_nothing", async () => {
  const fake = await new Builder("invite-defaults")
    .new_invite("x")
    .answer("rooms.list", () => ({ ok: [] }))
    .start();
  await fake.menu("quick", real.menu_server("4100"));
  assert(isEmpty(calls(fake)));
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't tell which channel")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_refusal_is_said_even_when_quiet", async () => {
  const fake = await new Builder("invite-defaults")
    .setting("say_done", false)
    .answer(M, () => ({ error: { message: "Missing Permissions" } }))
    .start();
  await fake.menu("quick", real.room("1", "2"));
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't make the invite")),
    `${inspect(fake.toasts)}`,
  );
  assert(isEmpty(fake.called_with("clipboard.write")));
  fake.assert_clean();
});

test("a_late_answer_is_handled", async () => {
  const fake = await new Builder("invite-defaults").start();
  await fake.menu("quick", real.room("1", "2"));
  if (!isEmpty(fake.waiting(M))) {
    await fake.finish(M, { ok: { code: "late", url: "https://discord.gg/late" } });
    assert(
      fake.toasts.some((t) => includes(t, "discord.gg/late")),
      `${inspect(fake.toasts)}`,
    );
  }
  fake.assert_clean();
});

test("rows_are_on_server_header_and_channel_menus_for_those_who_may_invite", async () => {
  const m = must(
    JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dir, "../../packages/invite-defaults/yapfast-plugin.json"), "utf8"),
    ),
  );
  const rows = must(asArray(m.menus));
  const targets = rows.map((r) => must(asString(r.target)));
  assert.deepEqual(targets, ["channel", "server", "server_header"]);
  assert(rows.every((r) => r.when?.permission === "create_instant_invite" && r.action === "quick"));
  const caps = must(asArray(m.permissions?.capabilities));
  for (const c of ["servers.manage", "servers.read", "clipboard.write"]) {
    assert(includes(caps, c), `${c}`);
  }
});

test("a_server_row_tries_the_next_channel_when_one_refuses", async () => {
  const fake = await new Builder("invite-defaults")
    .answer("rooms.list", () => {
      return {
        ok: [
          { id: "discord:4100:1", server: "4100", name: "rules" },
          { id: "discord:4100:2", server: "4100", name: "general" },
        ],
      };
    })
    .answer(M, (p) => {
      return Bun.deepEquals(p.room, "discord:4100:1")
        ? { error: { message: "Missing Permissions" } }
        : { ok: { code: "ok2", url: "https://discord.gg/ok2" } };
    })
    .start();
  const elsewhere = real.room("5", "2");
  await fake.menu_with("quick", real.menu_server("4100"), elsewhere, null);
  const rooms = calls(fake).map((c) => structuredClone(c.room));
  assert.deepEqual(rooms, ["discord:4100:1", "discord:4100:2"]);
  assert(
    fake.toasts.some((t) => includes(t, "discord.gg/ok2")),
    `${inspect(fake.toasts)}`,
  );
  assert(!fake.toasts.some((t) => includes(t, "Couldn't make")), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_server_row_gives_up_after_three_refusals", async () => {
  const rooms = range(1, 5 + 1).map((n) => ({ id: `discord:4100:${n}`, server: "4100" }));
  const fake = await new Builder("invite-defaults")
    .answer("rooms.list", () => ({ ok: structuredClone(rooms) }))
    .answer(M, () => ({ error: { message: "Missing Permissions" } }))
    .start();
  await fake.menu_with("quick", real.menu_server("4100"), real.room("5", "2"), null);
  assert.deepEqual(size(calls(fake)), 3);
  assert(
    fake.toasts.some((t) => includes(t, "Couldn't make the invite")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});
