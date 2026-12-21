import { Builder, asArray, asBool, asString, isEmpty, mapValue, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Folders in the helper: the column lists the open folders as servers.folders reports them, follows
// folder_toggle, closes the other folders when asked, opens a server's folder as the server opens, closes
// them all for a server outside any or for home, badges the folders' tiles, and goes when the column is off.
const WORK = "discord-folder:1";
const GAMES = "discord-folder:2";
function entries(work_open, games_open) {
  return [
    { folder: { id: WORK, name: "Work", colour: "#5865f2", open: work_open }, servers: ["10", "11"] },
    { servers: ["20"] },
    { folder: { id: GAMES, open: games_open }, servers: ["30"] },
  ];
}

function builder(work_open, games_open) {
  const folders = entries(work_open, games_open);
  return new Builder("better-folders")
    .room_open("discord:20:200")
    .answer("servers.folders", () => ok(structuredClone(folders)));
}

function column(fake: Fake) {
  return fake.slots["rail.column"] ?? null;
}

function listed(fake: Fake) {
  return (
    mapValue(asArray(column(fake).items), (items) => {
      return items.map((item) => [asString(item?.kind) ?? "", asString(item?.id) ?? ""]);
    }) ?? []
  );
}

async function toggle(fake: Fake, folder, open, servers) {
  await fake.event("folder_toggle", null, null, false, { folder: folder, open: open, servers: servers });
}

function opened(fake: Fake) {
  return fake.called_with("ui.open_folder").map((call) => [asString(call.folder) ?? "", asBool(call.open) ?? false]);
}

test("the_column_lists_the_open_folders_with_lines_between_and_badges_the_tiles", async () => {
  const fake = await builder(true, false).start();
  assert.deepEqual(listed(fake), [["folder", WORK]]);
  assert.deepEqual(column(fake).folder_faces, true);
  const badges = fake.called_with("ui.mark_place");
  assert(
    badges.some((mark) => mark?.id === WORK && mark?.badges?.[0]?.text === "2"),
    `${inspect(badges)}`,
  );
  await toggle(fake, GAMES, true, ["30"]);
  const kinds = listed(fake).map(([kind]) => kind);
  assert.deepEqual(kinds, ["folder", "divider", "folder"]);
  await fake.change({ add_separators: false, show_folder_icon: "never" });
  assert.deepEqual(size(listed(fake)), 2);
  assert.deepEqual(column(fake).folder_faces, false);
  await fake.change({ show_folder_icon: "more_than_one" });
  assert.deepEqual(column(fake).folder_faces, true);
  await toggle(fake, GAMES, false, ["30"]);
  assert.deepEqual(column(fake).folder_faces, false, `one open folder`);
  assert.deepEqual(listed(fake), [["folder", WORK]]);
  fake.assert_clean();
});

test("opening_a_folder_closes_the_others_when_asked", async () => {
  const fake = await builder(true, false).setting("close_others", true).start();
  await toggle(fake, GAMES, true, ["30"]);
  assert.deepEqual(opened(fake), [[WORK, false]]);
  // The window reports the close: the column lists the games folder alone.
  await toggle(fake, WORK, false, ["10", "11"]);
  assert.deepEqual(listed(fake), [["folder", GAMES]]);
  fake.assert_clean();
});

test("a_servers_folder_opens_and_closes_as_you_switch", async () => {
  const fake = await builder(false, false).setting("force_open", true).start();
  await fake.event("room_selected", "discord:11:110", null, false, {
    id: "discord:11:110",
    name: "chat",
    server: "11",
    dm: false,
  });
  assert.deepEqual(opened(fake), [[WORK, true]]);
  await toggle(fake, WORK, true, ["10", "11"]);
  assert.deepEqual(listed(fake), [["folder", WORK]]);
  await fake.change({ force_open: false, close_server_folder: true });
  await fake.event("room_selected", "discord:10:100", null, false, {
    id: "discord:10:100",
    name: "chat",
    server: "10",
    dm: false,
  });
  assert.deepEqual(opened(fake).at(-1), [WORK, false]);
  fake.assert_clean();
});

test("leaving_for_a_server_outside_any_folder_or_home_closes_them_all", async () => {
  const fake = await builder(true, true)
    .setting("close_all_folders", true)
    .setting("close_all_home_button", true)
    .start();
  await fake.event("room_selected", "discord:20:200", null, false, {
    id: "discord:20:200",
    name: "chat",
    server: "20",
    dm: false,
  });
  assert(isEmpty(opened(fake)), `the start-up room's server is where we already are`);
  await fake.event("room_selected", "discord:10:100", null, false, {
    id: "discord:10:100",
    name: "chat",
    server: "10",
    dm: false,
  });
  await fake.event("room_selected", "discord:20:200", null, false, {
    id: "discord:20:200",
    name: "chat",
    server: "20",
    dm: false,
  });
  const closed = opened(fake)
    .filter(([, open]) => !open)
    .map(([folder]) => folder);
  assert.deepEqual(closed, [WORK, GAMES]);
  // Home: the DM list.
  await toggle(fake, WORK, true, ["10", "11"]);
  await fake.event("room_selected", "discord:@me:9", null, false, { id: "discord:@me:9", name: "Ann", dm: true });
  assert.deepEqual(opened(fake).at(-1), [WORK, false]);
  fake.assert_clean();
});

test("the_column_goes_when_turned_off_and_with_the_plugin", async () => {
  const fake = await builder(true, false).start();
  assert(Object.hasOwn(fake.slots, "rail.column"));
  await fake.change({ sidebar: false });
  assert(!Object.hasOwn(fake.slots, "rail.column"));
  assert(!isEmpty(fake.called_with("ui.clear_column")));
  await fake.change({ sidebar: true, show_count_badge: false });
  assert(Object.hasOwn(fake.slots, "rail.column"));
  assert(!isEmpty(fake.called_with("ui.clear_places")), `the badges go`);
  fake.assert_clean();
});
