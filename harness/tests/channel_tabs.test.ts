import { Builder, asArray, asString, isEmpty, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// Channel Tabs in the helper: the strip opens with the open room as its tab, the plus button and a channel's
// menu add tabs, a tab's click and close move the open tab, keybinds cycle and close, the sidebar's channel
// switch follows the settings, a tab is bookmarked and the bookmark bar shows, and the strip goes when hidden.
const GENERAL = "discord:1:2";
const RANDOM = "discord:1:3";
const DEV = "discord:1:4";
function builder() {
  return new Builder("channel-tabs")
    .answer("rooms.selected", () => ok({ id: GENERAL, name: "general", server: "1", dm: false }))
    .answer("rooms.list", () => {
      return ok([
        { id: GENERAL, name: "general", server: "1" },
        { id: RANDOM, name: "random", server: "1" },
        { id: DEV, name: "dev", server: "1" },
        { id: "discord:@me:9", name: "Ann", dm: true },
      ]);
    });
}

// The strip the plugin last set.
function strip(fake: Fake) {
  return fake.slots.tabs ?? null;
}

function tab_rooms(fake: Fake) {
  return asArray(strip(fake).tabs)?.map((tab) => asString(tab.room) ?? "") ?? [];
}

function active_room(fake: Fake) {
  const matchedTab = (asArray(strip(fake).tabs) ?? []).find((tab) => tab.active === true);
  return matchedTab == null ? null : (asString(matchedTab.room) ?? "");
}

async function select_room(fake: Fake, room, name) {
  await fake.event("room_selected", room, null, false, { id: room, name: name, server: "1", dm: false });
}

test("the_strip_opens_with_the_open_room_and_the_plus_button_adds_a_tab", async () => {
  const fake = await builder().start();
  assert.deepEqual(tab_rooms(fake), [GENERAL]);
  assert.deepEqual(active_room(fake), GENERAL);
  const set = strip(fake);
  assert.deepEqual(set.add_button, true);
  assert.deepEqual(set.position, "top");
  assert.deepEqual(set.tabs?.[0]?.label, "general");
  await fake.input({ kind: "tab_add" });
  assert.deepEqual(tab_rooms(fake), [GENERAL, GENERAL]);
  assert(size(fake.called_with("ui.set_tabs")) >= 2);
  fake.assert_clean();
});

test("a_channels_menu_opens_it_in_a_new_tab_and_switches_to_it", async () => {
  const fake = await builder().start();
  await fake.menu("open_tab", RANDOM);
  assert.deepEqual(tab_rooms(fake), [GENERAL, RANDOM]);
  assert.deepEqual(active_room(fake), RANDOM, `open_in_new_tab_auto_switch is on`);
  const opened = fake.last("discord.open_room");
  assert.deepEqual(opened.room, RANDOM, `the plugin opens the room of the tab it moved to`);
  // The window reports the room it opened: the tabs stay as they are.
  await select_room(fake, RANDOM, "random");
  assert.deepEqual(tab_rooms(fake), [GENERAL, RANDOM]);
  fake.assert_clean();
});

test("a_tabs_click_moves_the_open_tab_and_a_close_goes_to_the_most_recent", async () => {
  const fake = await builder().start();
  await fake.menu("open_tab", RANDOM);
  await fake.menu("open_tab", DEV);
  assert.deepEqual(active_room(fake), DEV);
  // The window opened general already when the first tab was clicked.
  await fake.input({ kind: "tab_select", id: "t1" });
  await select_room(fake, GENERAL, "general");
  assert.deepEqual(active_room(fake), GENERAL);
  await fake.input({ kind: "tab_select", id: "t3" });
  await select_room(fake, DEV, "dev");
  await fake.input({ kind: "tab_close", id: "t3" });
  assert.deepEqual(tab_rooms(fake), [GENERAL, RANDOM]);
  assert.deepEqual(active_room(fake), GENERAL, `the most recently used tab`);
  assert.deepEqual(fake.last("discord.open_room").room, GENERAL);
  // The last tab never closes.
  await fake.input({ kind: "tab_close", id: "t2" });
  await fake.input({ kind: "tab_close", id: "t1" });
  assert.deepEqual(tab_rooms(fake), [GENERAL]);
  fake.assert_clean();
});

test("a_drag_reorders_and_the_keybinds_cycle_close_and_reopen", async () => {
  const fake = await builder().start();
  await fake.menu("open_tab", RANDOM);
  await fake.menu("open_tab", DEV);
  await fake.input({ kind: "tab_reorder", id: "t1", to: 2 });
  assert.deepEqual(tab_rooms(fake), [RANDOM, DEV, GENERAL]);
  await fake.input({ kind: "keybind", action: "tab_1" });
  assert.deepEqual(active_room(fake), RANDOM);
  await fake.input({ kind: "keybind", action: "next_tab" });
  assert.deepEqual(active_room(fake), DEV);
  await fake.input({ kind: "keybind", action: "previous_tab" });
  assert.deepEqual(active_room(fake), RANDOM);
  await fake.input({ kind: "keybind", action: "close_tab" });
  assert.deepEqual(tab_rooms(fake), [DEV, GENERAL]);
  await fake.input({ kind: "keybind", action: "reopen_tab" });
  assert.deepEqual(tab_rooms(fake), [DEV, GENERAL, RANDOM]);
  assert.deepEqual(active_room(fake), RANDOM);
  // The number keys reach three tabs by default and no more than the count.
  await fake.change({ number_key_switch_count: 1 });
  await fake.input({ kind: "keybind", action: "tab_2" });
  assert.deepEqual(active_room(fake), RANDOM);
  await fake.input({ kind: "keybind", action: "tab_1" });
  assert.deepEqual(active_room(fake), DEV);
  fake.assert_clean();
});

test("the_sidebars_switch_follows_the_tab_settings", async () => {
  const fake = await builder().start();
  // By default the current tab follows the person.
  await select_room(fake, RANDOM, "random");
  assert.deepEqual(tab_rooms(fake), [RANDOM]);
  // A new tab for each channel.
  await fake.change({ create_new_tab_if_not_exists: true });
  await select_room(fake, DEV, "dev");
  assert.deepEqual(tab_rooms(fake), [RANDOM, DEV]);
  assert.deepEqual(active_room(fake), DEV);
  // Switch to the existing tab rather than a new one.
  await fake.change({ switch_to_existing_tab: true });
  await select_room(fake, RANDOM, "random");
  assert.deepEqual(tab_rooms(fake), [RANDOM, DEV]);
  assert.deepEqual(active_room(fake), RANDOM);
  // One tab per server reuses the server's tab; Open in new tab bypasses it, as the original's menu does.
  await fake.change({ one_tab_per_server: true, create_new_tab_if_not_exists: false });
  await fake.input({ kind: "tab_add" });
  assert.deepEqual(size(tab_rooms(fake)), 2, `no third tab for the same server`);
  await fake.menu("open_tab", GENERAL);
  assert.deepEqual(size(tab_rooms(fake)), 3, `the menu bypasses the limit`);
  fake.assert_clean();
});

test("a_tab_is_bookmarked_and_the_bookmark_bar_and_look_follow_the_settings", async () => {
  const fake = await builder().start();
  await fake.menu("tab_bookmark", "t1");
  let set = strip(fake);
  assert.deepEqual(set.bookmarks?.[0]?.room, GENERAL);
  assert.deepEqual(set.bookmarks?.[0]?.id, "b0");
  assert.deepEqual(set.bookmarks?.[0]?.label, "general");
  // A bookmark opens apart from the tabs: the tabs stay, nothing is active.
  await fake.menu("open_tab", RANDOM);
  await fake.input({ kind: "tab_select", id: "b0", bookmark: true });
  await select_room(fake, GENERAL, "general");
  assert.deepEqual(tab_rooms(fake), [GENERAL, RANDOM]);
  assert.deepEqual(active_room(fake), null, `viewing a bookmark lights no tab`);
  await fake.change({
    show_bookmark_bar: false,
    tab_bar_position: "bottom",
    show_tab_numbers: true,
    tab_number_position: "right",
    wider_tabs_and_bookmarks: true,
  });
  set = strip(fake);
  const value = asArray(set.bookmarks);
  assert(value == null || isEmpty(value));
  assert.deepEqual(set.position, "bottom");
  assert.deepEqual(set.numbers, "right");
  assert.deepEqual(set.width_percent, 133);
  // A compact tab, and the strip hidden.
  await fake.menu("tab_compact", "t1");
  assert.deepEqual(strip(fake).tabs?.[0]?.compact, true);
  await fake.change({ show_tab_bar: false });
  assert(fake.slots.tabs == null, `cleared`);
  assert(!isEmpty(fake.called_with("ui.clear_tabs")));
  fake.assert_clean();
});

test("the_tabs_come_back_at_start_when_remembered", async () => {
  const saved = [
    { id: 1, room: GENERAL, compact: false },
    { id: 2, room: RANDOM, compact: true },
  ];
  const fake = await builder()
    .setting("on_startup", "remember")
    .stored("open_tabs", saved)
    .stored("open_index", 0)
    .start();
  assert.deepEqual(tab_rooms(fake), [GENERAL, RANDOM]);
  assert.deepEqual(active_room(fake), GENERAL);
  assert.deepEqual(strip(fake).tabs?.[1]?.compact, true, `a compact tab that isn't selected stays compact`);
  assert(isEmpty(fake.called_with("discord.open_room")), `the open room is the remembered tab's already`);
  fake.assert_clean();
});

test("the_tab_menu_rows_compact_and_close", async () => {
  const fake = await builder().start();
  await fake.menu("open_tab", RANDOM);
  await fake.menu("tab_compact", "t1");
  assert.deepEqual(strip(fake).tabs?.[0]?.compact, true);
  await fake.menu("tab_close", "t2");
  assert.deepEqual(tab_rooms(fake), [GENERAL]);
  fake.assert_clean();
});

test("saving_a_bookmark_closes_the_dialog_and_updates_the_strip", async () => {
  const fake = await builder().start();
  await fake.menu("tab_bookmark", "t1");
  await fake.menu("tab_bookmark", "b0");
  assert(Object.hasOwn(fake.slots, "dialog"));
  await fake.set_widget("dialog", "name", "Work", "");
  await fake.click("dialog", "save", "");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  assert.deepEqual(strip(fake).bookmarks?.[0]?.label, "Work");
  fake.assert_clean();
});
