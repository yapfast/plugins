import { Builder, asString, includes, isEmpty, must, ok, pending, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Copy Profile Colors with real shapes: the person menu hands a BARE snowflake, the
// server profile asks with the BARE guild, and the open room is learned even when the
// plugin was never told `room_selected` (it was woken by the menu).
function profile() {
  return ok({ id: real.ALICE, name: "Alice", username: "alice", created_ms: 1, theme_colours: [1052945, 6631526] });
}

function open_room_answer() {
  return ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general"));
}

test("main_and_server_rows_ask_with_bare_ids_and_copy_plain_hex", async () => {
  const fake = await new Builder("copy-profile-colors").answer("people.profile", () => pending("profile")).start();
  await fake.event(
    "room_selected",
    real.room(real.GUILD, real.CHANNEL),
    null,
    true,
    real.room_view(real.room(real.GUILD, real.CHANNEL), "general"),
  );
  await fake.menu("main", real.menu_person(real.ALICE));
  assert.deepEqual(fake.waiting("people.profile"), [{ person: real.ALICE }]);
  await fake.finish("people.profile", profile());
  const copied = must(asString(fake.last("clipboard.write").text));
  assert.deepEqual(copied, "Primary-color #101111, Secondary-Color #653066");
  assert(!includes(copied, "discord:") && !includes(copied, real.ALICE));
  // Server profile: the guild is the BARE one.
  await fake.menu("server", real.menu_person(real.ALICE));
  assert.deepEqual(fake.waiting("people.profile"), [{ person: real.ALICE, server: real.GUILD }]);
  await fake.finish("people.profile", profile());
  // In a DM the server row falls back to the main profile and says so.
  await fake.event(
    "room_selected",
    real.dm_room(real.DM_CHANNEL),
    null,
    true,
    real.room_view(real.dm_room(real.DM_CHANNEL), "Alice"),
  );
  await fake.menu("server", real.menu_person(real.ALICE));
  assert.deepEqual(fake.waiting("people.profile"), [{ person: real.ALICE }]);
  assert(
    fake.toasts.some((t) => includes(t, "This is a DM")),
    `${inspect(fake.toasts)}`,
  );
});

// The plugin is woken by the menu with the room already open: no `room_selected` was seen.
test("the_server_row_finds_the_open_room_itself", async () => {
  const fake = await new Builder("copy-profile-colors")
    .answer("people.profile", () => pending("profile"))
    .answer("rooms.selected", () => open_room_answer())
    .start();
  await fake.menu("server", real.menu_person(real.ALICE));
  assert.deepEqual(fake.waiting("people.profile"), [{ person: real.ALICE, server: real.GUILD }]);
  assert(!fake.toasts.some((t) => includes(t, "This is a DM")), `${inspect(fake.toasts)}`);
});

test("format_and_case_settings_change_the_text", async () => {
  const fake = await new Builder("copy-profile-colors")
    .answer("people.profile", () => pending("profile"))
    .setting("format", "rgb")
    .setting("upper", true)
    .start();
  await fake.menu("main", real.ALICE);
  await fake.finish("people.profile", profile());
  assert.deepEqual(fake.last("clipboard.write").text, "rgb(16, 17, 17), rgb(101, 48, 102)");
  await fake.change({ format: "hex", upper: true });
  await fake.menu("main", real.ALICE);
  await fake.finish("people.profile", profile());
  assert.deepEqual(fake.last("clipboard.write").text, "#101111, #653066");
  await fake.change({ toast: false });
  fake.toasts.length = 0;
  await fake.menu("main", real.ALICE);
  await fake.finish("people.profile", profile());
  assert(isEmpty(fake.toasts));
});
