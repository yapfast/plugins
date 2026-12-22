import { Builder, asString, denied, includes, isEmpty, must, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Auto Jump To Message, function test with the real live message shape: what
// the toast SAYS must be readable (no `<@id>`/`<:e:id>`/`<t:..>`), the jump goes
// to the `d:` message, mutes are compared as bare ids.
async function start() {
  return await new Builder("auto-jump-to-message")
    .answer("rooms.get", (payload) => ok(real.room_view(must(asString(payload?.room)), "general")))
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue != null && matchValue === real.ME) {
          const id = matchValue;
          return ok({ id: id, name: "me", display_name: "Mia" });
        } else {
          return denied("no such person");
        }
      })(),
    )
    .answer("servers.list", () => {
      return ok([
        { id: real.GUILD, name: "Fox", muted: false, muted_channels: [real.THREAD] },
        { id: "1300000000000000099", name: "Muted", muted: true, muted_channels: [] },
      ]);
    })
    .start();
}

async function say(fake: Fake, room, id, parts, mentions_me) {
  const view = real.message(room, id, real.ALICE, "Alice", parts);
  view.mentions_me = mentions_me;
  await fake.event("message_create", room, real.ALICE, false, view);
}

test("the_toast_reads_like_words_not_discord_markup", async () => {
  const fake = await start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const parts = [
    real.Text("hey "),
    { kind: "User", id: real.ME, name: "Me" },
    real.Text(" look "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" in "),
    { kind: "Channel", id: real.THREAD, name: "a-thread" },
    real.Text(" "),
    { kind: "Role", id: real.ROLE, name: "mods" },
    real.Text(" "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "1 Jan" },
  ];
  await say(fake, room, real.MESSAGE, parts, true);
  const text = must(asString(fake.last("ui.toast").text));
  for (const bad of ["<@", "<:", "<#", "<t:", real.ME, real.EMOJI, real.THREAD, real.ROLE, "discord:"]) {
    assert(!includes(text, bad), `${bad} leaked into the toast: ${text}`);
  }
  assert(text.startsWith("Alice in #general: hey "), `${text}`);
  // The host's rendered body already names people, channel and day.
  assert(includes(text, "hey @Me look :wave: in #a-thread @mods"), `${text}`);
  assert(!includes(text, "someone") && !includes(text, "a date"), `${text}`);
  fake.assert_clean();
});

test("the_click_jumps_to_the_d_message_and_mutes_compare_bare_ids", async () => {
  const fake = await start();
  const room = real.room(real.GUILD, real.CHANNEL);
  await say(fake, room, real.MESSAGE, [real.Text("hi")], true);
  const toast = fake.last("ui.toast");
  await fake.input({ kind: "clicked", from: "toast", id: toast.id });
  assert.deepEqual(fake.last("messages.jump_to"), { room: room, message: `d:${real.MESSAGE}` });
  // A channel muted by its bare id, and a muted server by its bare id, offer nothing.
  fake.clear();
  const thread = real.room(real.GUILD, real.THREAD);
  await say(fake, thread, "1400000000000000002", [real.Text("hi")], true);
  assert(isEmpty(fake.called_with("ui.toast")), `muted channel`);
  const muted = real.room("1300000000000000099", "1300000000000000010");
  await say(fake, muted, "1400000000000000003", [real.Text("hi")], true);
  assert(isEmpty(fake.called_with("ui.toast")), `muted server`);
  await fake.change({ muted: false });
  await say(fake, thread, "1400000000000000004", [real.Text("hi")], true);
  assert.deepEqual(size(fake.called_with("ui.toast")), 1, `Leave out muted off: offered`);
  // A DM is always offered, with no channel name; a plain message in a server is not.
  const dm = real.dm_room(real.DM_CHANNEL);
  await say(fake, dm, "1400000000000000005", [real.Text("psst")], false);
  assert.deepEqual(fake.last("ui.toast").text, "Alice: psst");
  const before = size(fake.called_with("ui.toast"));
  await say(fake, room, "1400000000000000006", [real.Text("not for you")], false);
  assert.deepEqual(size(fake.called_with("ui.toast")), before);
  fake.assert_clean();
});

test("raw_tags_still_read_as_the_real_name_channel_and_day", async () => {
  // A body Discord wrote (<@id>, <#id>, <t:..>) names the person asked about
  // with `people.get`, the channel with `rooms.get`, and the day it says.
  const fake = await start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const view = real.message(room, real.MESSAGE, real.ALICE, "Alice", [real.Text("x")]);
  // 12:00 UTC on 1 Jan 2026 is that day in every time zone.
  const raw = `hi <@${real.ME}> <@1300000000000000077> in <#${real.THREAD}> on <t:1767268800:D>`;
  view.body = raw;
  view.body_raw = raw;
  view.mentions_me = true;
  await fake.event("message_create", room, real.ALICE, false, view);
  const text = must(asString(fake.last("ui.toast").text));
  assert(text.endsWith("hi @Mia @user in #general on 1 Jan 2026"), `${text}`);
  fake.assert_clean();
});
