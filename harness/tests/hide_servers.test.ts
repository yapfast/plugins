import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Hide servers in the helper: Hide server / Hide folder from the rail's menus,
// the marks on the rail, the Hidden servers button and its dialog, the
// settings page and the two settings.
function list() {
  return [
    { id: "1", name: "the hangout", icon: "https://cdn.discordapp.com/icons/1/a.png", muted: false },
    { id: "2", name: "raid night", muted: false },
    { id: "3", name: "book club", muted: false },
  ];
}

async function start(settings, stored) {
  let builder = new Builder("hide-servers").answer("servers.list", () => ok(list()));
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  for (const [key, value] of stored) {
    builder = builder.stored(key, value);
  }
  const fake = await builder.start();
  fake.api.rail = [{ servers: ["1"] }, { folder: { id: "f1", name: "Games" }, servers: ["2", "3"] }];
  await fake.settle();
  return fake;
}

function hidden(fake: Fake, place, id) {
  const matchedMark = fake.place(place, id);
  return matchedMark != null && matchedMark?.hidden === true;
}

function button_badge(fake: Fake) {
  const matchedMark2 = fake.place("rail_item", "hidden");
  return matchedMark2 == null ? null : (asString(matchedMark2?.badges?.[0]?.text) ?? "");
}

test("starts_with_nothing_hidden_and_a_page", async () => {
  const fake = await start([], []);
  assert(hidden(fake, "rail_item", "hidden"), `the button is off the rail with nothing hidden`);
  assert(size(fake.places) === 1, `${inspect(fake.places)}`);
  assert(includes(words(fake.slots["settings.page"]), "Nothing is hidden"));
  fake.assert_clean();
});

test("hide_server_marks_the_tile_hidden_and_counts_it_on_the_button", async () => {
  const fake = await start([], []);
  await fake.menu("hide_server", "1");
  assert(hidden(fake, "server", "1"));
  assert.deepEqual(button_badge(fake), "1");
  assert(includes(must(asString(must(fake.place("rail_item", "hidden")).tooltip)), "1 server hidden"));
  assert(includes(must(fake.toasts.at(-1)), "the hangout is hidden"), `${inspect(fake.toasts)}`);
  assert.deepEqual(fake.storage.hidden_servers, ["1"]);
  // The same menu again changes nothing and says nothing more.
  const toasts = size(fake.toasts);
  await fake.menu("hide_server", "discord:1");
  assert.deepEqual(size(fake.toasts), toasts);
  fake.assert_clean();
});

test("hiding_the_open_server_says_it_stays_until_another_opens", async () => {
  const fake = await new Builder("hide-servers")
    .answer("servers.list", () => ok(list()))
    .answer("rooms.selected", () => ok({ id: "discord:1:9", name: "general", network: "discord", server: "1" }))
    .start();
  await fake.settle();
  await fake.menu("hide_server", "1");
  assert(includes(must(fake.toasts.at(-1)), "leaves the rail when you open another server"), `${inspect(fake.toasts)}`);
  await fake.menu("hide_server", "2");
  assert(!includes(must(fake.toasts.at(-1)), "open another server"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("the_header_menu_hides_too", async () => {
  const fake = await start([], []);
  await fake.menu("hide_server", "discord:2");
  assert(hidden(fake, "server", "2"));
  fake.assert_clean();
});

test("hide_folder_hides_the_folder_and_counts_its_servers", async () => {
  const fake = await start([], []);
  await fake.menu("hide_folder", "discord-folder:f1");
  assert(hidden(fake, "folder", "f1"));
  assert.deepEqual(button_badge(fake), "2", `its two servers`);
  assert.deepEqual(fake.storage.hidden_folders, ["f1"]);
  fake.assert_clean();
});

test("the_button_lists_what_is_hidden_and_show_brings_one_back", async () => {
  const fake = await start(
    [],
    [
      ["hidden_servers", ["1", "3"]],
      ["hidden_folders", ["f1"]],
    ],
  );
  assert(hidden(fake, "server", "1") && hidden(fake, "folder", "f1"), `marked at start`);
  await fake.menu("hidden", "");
  const dialog = stringify(fake.slots.dialog);
  fake.keep_drawings("hide-servers");
  assert(
    includes(dialog, "Hidden servers") &&
      includes(dialog, "Games") &&
      includes(dialog, "the hangout") &&
      includes(dialog, "book club"),
    `${dialog}`,
  );
  assert(!includes(dialog, "raid night"));
  await fake.click("dialog", "s.1", "");
  assert(fake.place("server", "1") == null, `its mark is taken back`);
  assert(hidden(fake, "server", "3"));
  assert(!includes(stringify(fake.slots.dialog), "the hangout"), `the row went`);
  await fake.click("dialog", "f.f1", "");
  assert(fake.place("folder", "f1") == null);
  assert.deepEqual(button_badge(fake), "1");
  await fake.click("dialog", "close", "");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  assert.deepEqual(fake.storage.hidden_servers, ["3"]);
  assert.deepEqual(fake.storage.hidden_folders, []);
  fake.assert_clean();
});

test("show_all_empties_the_lists_and_the_button", async () => {
  const fake = await start(
    [],
    [
      ["hidden_servers", ["1", "2"]],
      ["hidden_folders", ["f1"]],
    ],
  );
  await fake.menu("hidden", "");
  await fake.click("dialog", "show_all", "");
  assert(hidden(fake, "rail_item", "hidden") && size(fake.places) === 1, `${inspect(fake.places)}`);
  assert(includes(words(fake.slots.dialog), "Nothing is hidden"));
  assert(includes(must(fake.toasts.at(-1)), "back on the rail"));
  fake.assert_clean();
});

test("the_settings_page_lists_them_and_shows_them_again", async () => {
  const fake = await start([], [["hidden_servers", ["2"]]]);
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "raid night") && includes(page, "Show all") && includes(page, "show_indicator"), `${page}`);
  await fake.click("settings.page", "s.2", "");
  assert(fake.place("server", "2") == null);
  assert(includes(words(fake.slots["settings.page"]), "Nothing is hidden"));
  fake.assert_clean();
});

test("a_server_left_is_not_counted_nor_listed", async () => {
  const fake = await start([], [["hidden_servers", ["1", "99"]]]);
  assert.deepEqual(button_badge(fake), "1");
  fake.assert_clean();
});

test("show_indicator_off_takes_the_button_away", async () => {
  const fake = await start([["show_indicator", false]], []);
  await fake.menu("hide_server", "1");
  assert(hidden(fake, "server", "1"));
  assert(hidden(fake, "rail_item", "hidden"));
  assert.deepEqual(button_badge(fake), "");
  fake.assert_clean();
});

test("tell_me_off_hides_quietly", async () => {
  const fake = await start([["tell_me", false]], []);
  await fake.menu("hide_server", "1");
  await fake.menu("hide_folder", "f1");
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  assert(hidden(fake, "server", "1") && hidden(fake, "folder", "f1"));
  fake.assert_clean();
});

test("a_failed_servers_list_is_quiet", async () => {
  const fake = await new Builder("hide-servers")
    .answer("servers.list", () => denied("no"))
    .stored("hidden_servers", ["1"])
    .start();
  await fake.menu("hidden", "");
  assert(hidden(fake, "server", "1"), `still hidden from the stored list`);
  assert(Object.hasOwn(fake.slots, "dialog"));
});
