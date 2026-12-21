import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Split View in the helper: every way in, the controls while a split shows
// (Swap sides in its head, Ctrl+Tab, Ctrl+W, the unread dot), a row dragged
// beside, the notification button and the reopening on start.
const A = "discord:1:2";
const B = "discord:1:3";
const C = "discord:4:5";
async function started() {
  const fake = await new Builder("split-view").start();
  await fake.select_room(A);
  return fake;
}

function called(fake: Fake, method) {
  return fake.calls.filter((c) => c.method === method).map((c) => structuredClone(c.payload));
}

test("it_starts_quietly_and_draws_nothing_without_a_split", async () => {
  const fake = await new Builder("split-view").start();
  assert(
    fake.calls.every(
      (c) =>
        !includes(
          ["ui.open_beside", "ui.close_beside", "ui.swap_beside", "ui.toast", "discord.open_room", "notify.send"],
          asString(c.method),
        ),
    ),
    `${inspect(fake.calls)}`,
  );
  assert(!Object.hasOwn(fake.slots, "composer"));
  assert(!Object.hasOwn(fake.slots, "aside.header"));
  assert(includes(stringify(fake.slots["settings.page"]), "Split view"));
  fake.assert_clean();
});

test("the_manifest_names_the_menu_rows_and_clicks", async () => {
  const fake = await new Builder("split-view").start();
  const menus = must(asArray(fake.manifest.menus));
  const targets = menus.map((m) => must(asString(m.target)));
  assert.deepEqual(targets, ["channel", "thread", "group_dm"]);
  assert(menus.every((m) => m.label === "Open in split view"));
  assert.deepEqual(fake.manifest.row_clicks, ["ctrl", "middle"]);
  assert.deepEqual(fake.manifest.row_drags, ["beside"]);
  // Ctrl+Tab and Ctrl+W, in the window alone and only while a split shows.
  const keys = must(asArray(fake.manifest.keybinds)).map((k) => [
    must(asString(k.action)),
    must(asString(k.default)),
    must(asString(k.scope)),
    must(asString(k.when?.beside)),
  ]);
  assert.deepEqual(keys, [
    ["other_side", "Ctrl+Tab", "window", "split"],
    ["close", "Ctrl+W", "window", "split"],
  ]);
});

test("the_menu_row_a_ctrl_click_and_a_middle_click_open_the_room_beside", async () => {
  const fake = await started();
  await fake.input({ kind: "menu", action: "open", target: B });
  assert.deepEqual(fake.api.beside, B);
  await fake.row_click(C, "ctrl");
  assert.deepEqual(fake.api.beside, C);
  await fake.row_click(B, "middle");
  assert.deepEqual(fake.api.beside, B);
  assert(isEmpty(called(fake, "discord.open_room")), `no plain opening`);
  // Typing goes to the split's composer as it opens.
  assert.deepEqual(fake.api.focus, "beside");
  fake.assert_clean();
});

test("a_row_dragged_beside_opens_there_unless_its_setting_is_off", async () => {
  const fake = await started();
  await fake.row_drop(B, "beside");
  assert.deepEqual(fake.api.beside, B);
  // The open room dropped there moves to the split, the room before opening.
  await fake.select_room(C);
  await fake.row_drop(C, "beside");
  // (The fake doesn't move the conversation for discord.open_room, so it
  // refuses C beside itself; Yapfast shows it.)
  assert.deepEqual(called(fake, "discord.open_room"), [{ room: A }]);
  assert.deepEqual(called(fake, "ui.open_beside").at(-1), { room: C });
  const off = await new Builder("split-view").setting("split_drag", false).start();
  await off.select_room(A);
  await off.row_drop(B, "beside");
  assert(isEmpty(called(off, "ui.open_beside")), `letting go does nothing`);
});

test("ctrl_clicking_the_open_room_moves_it_to_the_split_and_the_room_before_opens", async () => {
  const fake = await started();
  // Nothing before it: nothing to do.
  await fake.row_click(A, "ctrl");
  assert(fake.calls.every((c) => c.method !== "ui.open_beside" && c.method !== "discord.open_room"));
  await fake.select_room(B);
  await fake.row_click(B, "ctrl");
  assert.deepEqual(called(fake, "discord.open_room"), [{ room: A }], `the conversation goes back`);
  const order = fake.calls
    .map((c) => asString(c.method))
    .filter((m) => m === "discord.open_room" || m === "ui.open_beside");
  assert.deepEqual(order, ["discord.open_room", "ui.open_beside"]);
  assert.deepEqual(called(fake, "ui.open_beside"), [{ room: B }]);
});

test("with_the_click_setting_off_the_clicks_open_the_room_plainly", async () => {
  const fake = await new Builder("split-view").setting("split_click", false).start();
  await fake.select_room(A);
  await fake.row_click(B, "ctrl");
  assert.deepEqual(called(fake, "discord.open_room"), [{ room: B }]);
  assert(isEmpty(called(fake, "ui.open_beside")));
  // The menu row still works.
  await fake.input({ kind: "menu", action: "open", target: C });
  assert.deepEqual(fake.api.beside, C);
});

test("a_room_that_cannot_split_says_so_once", async () => {
  const fake = await started();
  await fake.input({ kind: "menu", action: "open", target: "matrix:!a:b" });
  assert(isEmpty(called(fake, "ui.open_beside")));
  assert.deepEqual(size(fake.toasts), 1, `${inspect(fake.toasts)}`);
  // The open room with no room before it has nowhere to go back to.
  await fake.input({ kind: "menu", action: "open", target: A });
  assert(isEmpty(called(fake, "ui.open_beside")));
  // Yapfast refuses a room it cannot show (here, the harness's rule: the open one).
  await fake.select_room(B);
  await fake.input({ kind: "menu", action: "open", target: C });
  assert.deepEqual(fake.api.beside, C);
});

test("while_a_split_shows_its_head_has_swap_and_the_keys_move_typing_and_close", async () => {
  const fake = await started();
  await fake.beside_change(B, true);
  const tree = stringify(fake.slots["aside.header"]);
  assert(includes(tree, "Swap sides") && includes(tree, "arrows-left-right"), `${tree}`);
  assert(!Object.hasOwn(fake.slots, "composer"), `nothing beside the composer`);
  fake.keep_drawings("split-view-controls");
  await fake.click("aside.header", "swap", B);
  assert.deepEqual([fake.api.open_room, fake.api.beside], [B, A]);
  // Ctrl+Tab moves typing to the other side; Ctrl+W closes the split.
  await fake.input({ kind: "keybind", action: "other_side" });
  assert.deepEqual(fake.api.focus, "other");
  await fake.input({ kind: "keybind", action: "close" });
  assert.deepEqual(fake.api.beside, null);
  await fake.beside_change(null, false);
  assert(isEmpty(words(fake.slots["aside.header"] ?? "")), `the button goes with the split`);
  fake.assert_clean();
});

test("a_plugin_that_starts_with_a_room_open_learns_it_for_the_swap_button", async () => {
  // The host has no room to give as the plugin starts and sends no
  // `room_selected`: the room is learned from the host later, on any event.
  const open: { value: string | null } = { value: null };
  const seen = open;
  const fake = await new Builder("split-view")
    .answer("rooms.selected", () =>
      (() => {
        const matchValue = seen.value;
        if (matchValue != null) {
          const room = matchValue;
          return { ok: { id: room, name: "room", dm: false } };
        } else if (matchValue == null) {
          return { ok: null };
        }
      })(),
    )
    .start();
  fake.api.open_room = A;
  open.value = A;
  // The split opens (a menu row): its head has Swap sides at once.
  await fake.input({ kind: "menu", action: "open", target: B });
  await fake.beside_change(B, true);
  const tree = stringify(fake.slots["aside.header"]);
  assert(includes(tree, "Swap sides"), `${tree}`);
  assert(size(called(fake, "rooms.selected")) >= 2, `asked again once a room was open`);
  fake.assert_clean();
});

test("a_plugin_that_starts_with_a_room_open_asks_for_it_at_once", async () => {
  const fake = await new Builder("split-view")
    .answer("rooms.selected", () => ({ ok: { id: A, name: "room", dm: false } }))
    .start();
  fake.api.open_room = A;
  await fake.beside_change(B, true);
  assert(includes(stringify(fake.slots["aside.header"]), "Swap sides"));
  assert(!isEmpty(called(fake, "rooms.selected")));
});

test("after_a_swap_the_plugin_knows_which_room_is_open_and_which_is_beside", async () => {
  const fake = await started();
  await fake.select_room(B);
  await fake.select_room(C);
  await fake.beside_change(A, true);
  await fake.click("aside.header", "swap", A);
  assert.deepEqual([fake.api.open_room, fake.api.beside], [A, C]);
  // Ctrl+click on the room that was open (C, now beside): it stays beside and
  // the conversation is not sent back to the room before it (B).
  await fake.row_click(C, "ctrl");
  assert(isEmpty(called(fake, "discord.open_room")), `${inspect(called(fake, "discord.open_room"))}`);
  // Ctrl+click on the open room (A) moves it beside and the room before it (C) opens.
  await fake.row_click(A, "ctrl");
  assert.deepEqual(called(fake, "discord.open_room"), [{ room: C }]);
});

test("someone_writing_in_the_split_while_typing_is_elsewhere_puts_a_dot_by_it", async () => {
  const fake = await started();
  await fake.beside_change(B, true);
  // Typing is in the split: no dot.
  await fake.beside_focus(true);
  await fake.event("message_create", B, "9", false, {});
  assert(!fake.api.beside_dot);
  // Typing moved to the conversation: a message from someone else there
  // dots it, one of the account's own doesn't.
  await fake.beside_focus(false);
  await fake.event("message_create", B, "1", true, {});
  assert(!fake.api.beside_dot, `its own message`);
  await fake.event("message_create", A, "9", false, {});
  assert(!fake.api.beside_dot, `the conversation's`);
  await fake.event("message_create", B, "9", false, {});
  assert(fake.api.beside_dot);
  // It goes as typing moves to it.
  await fake.beside_focus(true);
  assert(!fake.api.beside_dot);
  // With Unread dot off, none.
  const off = await new Builder("split-view").setting("split_dot", false).start();
  await off.select_room(A);
  await off.beside_change(B, true);
  await off.beside_focus(false);
  await off.event("message_create", B, "9", false, {});
  assert(!off.api.beside_dot);
});

test("a_thread_beside_is_not_a_split_and_draws_nothing", async () => {
  const fake = await started();
  await fake.beside_change("discord:1:9", false);
  assert(fake.slots["aside.header"] == null || isEmpty(words(fake.slots["aside.header"])));
  assert(fake.storage.split_room == null);
  await fake.input({ kind: "keybind", action: "close" });
  assert(isEmpty(called(fake, "ui.close_beside")));
});

test("the_split_is_kept_and_comes_back_on_the_next_start", async () => {
  const fake = await started();
  await fake.beside_change(B, true);
  assert.deepEqual(fake.storage.split_room, B);
  await fake.beside_change(null, false);
  assert(fake.storage.split_room == null || fake.storage.split_room == null, `closing forgets it`);
  const next = await new Builder("split-view").stored("split_room", B).start();
  await next.select_room(A);
  assert.deepEqual(called(next, "ui.open_beside"), [{ room: B }]);
  next.assert_clean();
});

test("the_kept_room_is_not_reopened_when_it_is_the_open_one_or_the_setting_is_off", async () => {
  const fake = await new Builder("split-view").stored("split_room", A).start();
  await fake.select_room(A);
  assert(isEmpty(called(fake, "ui.open_beside")));
  const off = await new Builder("split-view").stored("split_room", B).setting("split_restore", false).start();
  await off.select_room(A);
  assert(isEmpty(called(off, "ui.open_beside")));
  assert(
    off.storage.split_room == null || off.storage.split_room == null,
    `turning it off forgets the room: ${inspect(off.storage)}`,
  );
});

test("turning_the_switch_off_closes_the_split", async () => {
  const fake = await started();
  await fake.beside_change(B, true);
  await fake.change({ split_view: false });
  assert.deepEqual(size(called(fake, "ui.close_beside")), 1);
  assert(fake.slots["aside.header"] == null || isEmpty(words(fake.slots["aside.header"])));
  await fake.row_click(C, "ctrl");
  assert.deepEqual(called(fake, "discord.open_room"), [{ room: C }], `a taken click still opens the room`);
  await fake.input({ kind: "menu", action: "open", target: C });
  assert(isEmpty(called(fake, "ui.open_beside")));
});

test("a_notification_gets_the_button_after_open_and_the_button_opens_the_room_beside", async () => {
  const fake = await started();
  const outcome = await fake.notification({ room: B, title: "Ann in #general", body: "hi" });
  const shown = outcome?.changed?.notification;
  assert.deepEqual(shown.title, "Ann in #general", `Yapfast's own notification, its words kept: ${outcome}`);
  assert.deepEqual(shown.buttons, [{ id: `split|${B}`, label: "Open in split view" }]);
  assert(isEmpty(fake.api.notifications), `no notification of the plugin's own`);
  await fake.notification_click(`split|${B}`);
  assert.deepEqual(fake.api.beside, B);
  let off = await new Builder("split-view").setting("split_notify", false).start();
  off = off;
  assert.deepEqual(await off.notification({ room: B }), "unchanged");
  fake.assert_clean();
});

test("a_notification_is_left_alone_when_it_would_not_show_or_is_for_a_room_in_view", async () => {
  const fake = await started();
  assert.deepEqual(await fake.notification({ room: A }), "unchanged", `the open room`);
  assert.deepEqual(await fake.notification({ room: B, dnd: true, show: false }), "unchanged", `Do Not Disturb`);
  assert.deepEqual(await fake.notification({ room: B, show: false }), "unchanged", `held back`);
  assert.deepEqual(await fake.notification({ room: "matrix:!a:b" }), "unchanged");
  await fake.beside_change(C, true);
  assert.deepEqual(await fake.notification({ room: C }), "unchanged", `the split's room`);
  assert(isEmpty(fake.api.notifications));
});
