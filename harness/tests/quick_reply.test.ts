import { Builder, includes, ok, range, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Quick Reply in the helper: the four keybinds step through the room's
// messages with start_reply / start_edit.
const ROOM = "discord:1:2";
function message(id, at, author, own, bot) {
  return { id: id, room: ROOM, body: "hi", at: at, author: { id: author, name: "n", own: own, bot: bot } };
}

async function fake(settings) {
  // newest first, as messages.history answers
  let b = new Builder("quick-reply")
    .answer("messages.history", () =>
      ok([
        message("5", 5, "me", true, false),
        message("4", 4, "bot", false, true),
        message("3", 3, "bad", false, false),
        message("2", 2, "me", true, false),
        message("1", 1, "ann", false, false),
      ]),
    )
    .answer("people.blocked", () => ok([{ id: "bad", name: "bad" }]));
  for (const [k, v] of settings) {
    b = b.setting(k, structuredClone(v));
  }
  const f = await b.start();
  await f.event("room_selected", ROOM, null, true, {});
  return f;
}

async function key(f, action) {
  await f.input({ kind: "keybind", action: action });
}

test("reply_steps_up_and_down_skipping_blocked", async () => {
  const f = await fake([]);
  await key(f, "reply_up");
  assert.deepEqual(f.last("discord.start_reply"), { room: ROOM, message: "5" });
  await key(f, "reply_up");
  assert.deepEqual(f.last("discord.start_reply").message, "4");
  await key(f, "reply_up");
  assert.deepEqual(f.last("discord.start_reply").message, "2", `3 is blocked`);
  await key(f, "reply_down");
  assert.deepEqual(f.last("discord.start_reply").message, "4");
  assert.deepEqual(size(f.called_with("messages.jump_to")), 4, `scrolls to each message by default, as Vencord does`);
  f.assert_clean();
});

test("the_ends_stay_or_wrap", async () => {
  const f = await fake([]);
  for (const _ of range(0, 6)) {
    await key(f, "reply_up");
  }
  assert.deepEqual(
    size(f.called_with("discord.start_reply")),
    4,
    `1, 2, 4, 5 then it stays on the oldest: ${inspect(f.called_with("discord.start_reply"))}`,
  );
  const w = await fake([["at_end", "wrap"]]);
  for (const _ of range(0, 5)) {
    await key(w, "reply_up");
  }
  assert.deepEqual(w.last("discord.start_reply").message, "5", `wrapped from the oldest`);
});

test("edit_only_your_own_and_settings_change_what_is_skipped", async () => {
  const f = await fake([]);
  await key(f, "edit_up");
  assert.deepEqual(f.last("discord.start_edit").message, "5");
  await key(f, "edit_up");
  assert.deepEqual(f.last("discord.start_edit").message, "2");
  await key(f, "edit_up");
  assert.deepEqual(size(f.called_with("discord.start_edit")), 2, `nothing older of yours`);
  const g = await fake([
    ["ignore_blocked", false],
    ["ignore_bots", true],
    ["reply_own", false],
    ["jump", true],
  ]);
  await key(g, "reply_up");
  assert.deepEqual(g.last("discord.start_reply").message, "3", `bots and your own skipped, blocked kept`);
  assert.deepEqual(g.last("messages.jump_to").message, "3");
});

test("sending_and_new_messages_reset_and_extend", async () => {
  const f = await fake([]);
  await key(f, "reply_up");
  await key(f, "reply_up");
  await f.event("message_create", ROOM, "me", true, message("6", 6, "me", true, false));
  await key(f, "reply_up");
  assert.deepEqual(f.last("discord.start_reply").message, "6", `after sending it starts at the newest`);
  await f.event("message_delete", ROOM, null, false, { id: "6" });
  await f.event("room_selected", "discord:1:9", null, true, {});
  await key(f, "reply_up");
  assert.deepEqual(size(f.called_with("discord.start_reply")), 3, `an empty room does nothing`);
});

test("starts_with_no_settings_and_a_page", async () => {
  const f = await new Builder("quick-reply").start();
  assert(includes(stringify(f.slots["settings.page"]), "Which messages"));
  f.assert_clean();
});
