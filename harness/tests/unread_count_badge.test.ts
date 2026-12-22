import { Builder, asString, isEmpty, ok, range, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
import { ALICE, CHANNEL, GUILD } from "../src/real";
// Unread Count Badge in the helper: messages arriving in a room that isn't open count up as a badge on its row, opening
// the room takes it away, muted rooms follow their switch, and 99+ caps the number.
function makeRoom() {
  return `discord:${GUILD}:${CHANNEL}`;
}

async function said(fake: Fake, room, text) {
  const view = real.message(room, real.MESSAGE, ALICE, "Alice", [real.Text(text)]);
  await fake.event("message_create", room, ALICE, false, view);
}

function badge(fake: Fake) {
  const matchedMark = fake.called_with("ui.mark_row").at(-1);
  return matchedMark == null ? null : asString(matchedMark?.badges?.[0]?.text);
}

function builder() {
  return new Builder("unread-count-badge")
    .answer("rooms.list", () => ok([]))
    .answer("rooms.get", () => ok({ dm: false, muted: false }));
}

test("each_message_counts_up_and_opening_the_room_takes_it_away", async () => {
  const fake = await builder().start();
  const room = makeRoom();
  await said(fake, room, "one");
  assert.deepEqual(badge(fake), "1");
  await said(fake, room, "two");
  await said(fake, room, "three");
  assert.deepEqual(badge(fake), "3");
  fake.clear();
  await fake.event("room_selected", room, null, false, { id: room });
  assert(
    fake.called_with("ui.clear_rows").some((call) => Bun.deepEquals(call.room, room)),
    `${inspect(fake.methods())}`,
  );
  fake.assert_clean();
});

test("a_muted_room_has_no_badge_until_its_switch_is_on", async () => {
  let fake = await new Builder("unread-count-badge")
    .answer("rooms.list", () => ok([]))
    .answer("rooms.get", () => ok({ dm: false, muted: true }))
    .start();
  await said(fake, makeRoom(), "quiet");
  assert(isEmpty(fake.called_with("ui.mark_row")));
  fake = await new Builder("unread-count-badge")
    .setting("show_muted", true)
    .answer("rooms.list", () => ok([]))
    .answer("rooms.get", () => ok({ dm: false, muted: true }))
    .start();
  await said(fake, makeRoom(), "quiet");
  assert.deepEqual(badge(fake), "1");
});

test("a_room_unread_before_the_count_began_says_one_plus_and_the_limit_caps", async () => {
  let fake = await new Builder("unread-count-badge")
    .answer("rooms.list", () => ok([{ id: room_id(), name: "general", unread: 1 }]))
    .start();
  assert.deepEqual(badge(fake), "1+");
  fake = await new Builder("unread-count-badge")
    .setting("limit", true)
    .answer("rooms.list", () => ok([]))
    .answer("rooms.get", () => ok({}))
    .start();
  for (const n of range(0, 100)) {
    await said(fake, makeRoom(), `m${n}`);
  }
  assert.deepEqual(badge(fake), "99+");
});

function room_id() {
  return makeRoom();
}

test("a_dm_follows_the_dms_switch", async () => {
  const fake = await new Builder("unread-count-badge")
    .setting("dms", false)
    .answer("rooms.list", () => ok([]))
    .answer("rooms.get", () => ok({ dm: true }))
    .start();
  await said(fake, "discord:@me:77", "hello");
  assert(isEmpty(fake.called_with("ui.mark_row")));
});
