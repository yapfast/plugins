import {
  Builder,
  asString,
  denied,
  includes,
  isEmpty,
  occurrences,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Server List Undo in the helper: the line offering Undo after a change of
// the list, Folder settings from a folder's menu, and a new folder's colour.
function lone(id) {
  return { servers: [id] };
}

function folder(id, name, colour, servers) {
  const f: Record<string, any> = { id: id };
  {
    if (name != null) {
      f.name = name;
    }
  }
  {
    if (colour != null) {
      f.colour = colour;
    }
  }
  return { folder: f, servers: servers };
}

async function start(settings) {
  let builder = new Builder("server-list-undo");
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  const fake = await builder.start();
  // The first list after start: only the baseline, nothing offered.
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2"]), lone("3")]);
  return fake;
}

function undo_offered(fake: Fake) {
  return fake.slots.banner != null && includes(words(fake.slots.banner), "Your server list changed.");
}

test("a_drop_offers_undo_which_sends_the_old_list_back_once", async () => {
  const fake = await start([]);
  assert(!undo_offered(fake), `the first list says nothing`);
  const before = structuredClone(fake.api.rail);
  // Server 3 dropped into the folder.
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2", "3"])]);
  assert(undo_offered(fake));
  const toast = stringify(fake.slots.banner);
  assert(includes(toast, "Undo") && includes(toast, "Dismiss") && includes(toast, "folder"), `${toast}`);
  await fake.click("banner", "undo", "");
  await fake.finish("servers.arrange", ok(true));
  assert.deepEqual(fake.api.rail, before, `the whole list as it was`);
  assert.deepEqual(size(fake.called_with("servers.arrange")), 1);
  assert(!undo_offered(fake), `the line goes`);
  // Its own write coming back offers nothing new; a second Undo does nothing.
  await fake.folders_change(structuredClone(before));
  assert(!undo_offered(fake));
  await fake.click("banner", "undo", "");
  assert.deepEqual(size(fake.called_with("servers.arrange")), 1);
  fake.assert_clean();
});

test("dismissed_or_a_joined_server_leaves_nothing_to_undo", async () => {
  const fake = await start([]);
  await fake.folders_change([folder("7", "Games", null, ["2", "3"]), lone("1")]);
  assert(undo_offered(fake));
  await fake.input({ kind: "dismissed", slot: "banner" });
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")), `gone after the line went`);
  // A server joined is not a drop.
  await fake.folders_change([lone("1"), lone("2"), lone("3"), lone("9")]);
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")));
});

test("undo_can_be_turned_off", async () => {
  const fake = await start([["undo", false]]);
  await fake.folders_change([lone("3"), lone("1"), folder("7", "Games", null, ["2"])]);
  assert(!undo_offered(fake));
  assert(isEmpty(fake.called_with("servers.arrange")));
});

test("a_refused_undo_says_so", async () => {
  const fake = await start([]);
  await fake.folders_change([lone("3"), lone("1"), folder("7", "Games", null, ["2"])]);
  await fake.click("banner", "undo", "");
  await fake.finish("servers.arrange", denied("refused"));
  const matchedValue = fake.toasts.at(-1);
  assert(
    matchedValue != null && includes(matchedValue, "Couldn't put your server list back"),
    `${inspect(fake.toasts)}`,
  );
});

test("folder_settings_name_and_colour_save_in_the_whole_list", async () => {
  const fake = await start([]);
  await fake.menu("settings", "discord-folder:7");
  const dialog = stringify(fake.slots.dialog);
  for (const expected of ["Folder settings", "Folder name", "Folder colour", "Cancel", "Done", '"Games"']) {
    assert(includes(dialog, expected), `${expected} in ${dialog}`);
  }
  assert.deepEqual(occurrences(dialog, '"kind":"tile"').length, 21, `Discord's 21 swatches`);
  assert(includes(dialog, "assets/swatch-20.png"));
  await fake.set_widget("dialog", "name", "  Raids ", "");
  await fake.click("dialog", "c.5", "");
  const picked = stringify(fake.slots.dialog);
  assert(includes(picked, '"selected":true'), `the chosen swatch is lit`);
  await fake.click("dialog", "save", "");
  await fake.finish("servers.arrange", ok(true));
  const saved = fake.api.rail[1]?.folder;
  assert.deepEqual([asString(saved.name), asString(saved.colour)], ["Raids", "#e91e63"]);
  assert.deepEqual(fake.api.rail[1]?.servers, ["2"]);
  assert.deepEqual(size(fake.api.rail), 3, `the rest of the list is as it was`);
  assert(!undo_offered(fake), `a save is no drop`);
  await fake.folders_change(structuredClone(fake.api.rail));
  assert(!undo_offered(fake));
});

test("folder_settings_blank_name_default_colour_and_no_change", async () => {
  const fake = await start([]);
  await fake.menu("settings", "discord-folder:7");
  await fake.set_widget("dialog", "name", " ", "");
  await fake.click("dialog", "save", "");
  await fake.finish("servers.arrange", ok(true));
  assert(fake.api.rail[1]?.folder?.name == null, `blank is named by its servers`);
  // Unchanged sends nothing; Cancel and a server's menu send nothing.
  await fake.menu("settings", "discord-folder:7");
  await fake.click("dialog", "save", "");
  assert.deepEqual(size(fake.called_with("servers.arrange")), 1);
  await fake.menu("settings", "discord-folder:7");
  await fake.click("dialog", "cancel", "");
  await fake.menu("settings", "1");
  assert(!Object.hasOwn(fake.slots, "dialog") || fake.slots.dialog == null || isEmpty(words(fake.slots.dialog)));
  assert.deepEqual(size(fake.called_with("servers.arrange")), 1);
});

test("a_colour_another_client_picked_shows_as_its_own_and_is_kept", async () => {
  const fake = await new Builder("server-list-undo").start();
  await fake.folders_change([folder("7", "Games", "#123456", ["2", "3"])]);
  await fake.menu("settings", "discord-folder:7");
  const dialog = stringify(fake.slots.dialog);
  assert(includes(dialog, "#123456") && includes(dialog, "swatch"), `${dialog}`);
  await fake.set_widget("dialog", "name", "Play", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.last("servers.arrange").entries?.[0]?.folder?.colour, "#123456");
});

test("a_new_folder_takes_the_chosen_colour_and_an_old_one_keeps_its_own", async () => {
  const fake = await start([
    ["colour_new", true],
    ["new_colour", "#2ECC71"],
  ]);
  const made = [folder("8", null, null, ["1", "3"]), folder("7", "Games", null, ["2"])];
  await fake.folders_change(made);
  const sent = fake.last("servers.arrange");
  assert.deepEqual(sent.entries?.[0]?.folder?.colour, "#2ecc71");
  assert(sent.entries?.[1]?.folder?.colour == null, `an existing folder keeps its own`);
  await fake.finish("servers.arrange", ok(true));
  assert(undo_offered(fake), `Undo is still offered for the drop`);
  // Its own write coming back is quiet and keeps the undo to the list before the drop.
  const coloured = structuredClone(fake.api.rail);
  await fake.folders_change(coloured);
  await fake.click("banner", "undo", "");
  const back = fake.last("servers.arrange");
  assert.deepEqual(back.entries?.[0]?.servers, ["1"]);
  assert.deepEqual(size(fake.called_with("servers.arrange")), 2);
});

test("a_new_folder_stays_plain_by_default", async () => {
  const fake = await start([]);
  await fake.folders_change([folder("8", null, null, ["1", "3"]), folder("7", "Games", null, ["2"])]);
  assert(isEmpty(fake.called_with("servers.arrange")));
});

test("the_line_goes_after_six_seconds_or_on_dismiss", async () => {
  const fake = await start([]);
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2", "3"])]);
  assert(undo_offered(fake));
  await fake.tick("undo_gone.1");
  assert(!undo_offered(fake), `gone after the timer`);
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")));
  // A later drawing restarts the time: the first timer is ignored.
  await fake.folders_change([folder("7", "Games", null, ["2", "3"]), lone("1")]);
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2", "3"])]);
  await fake.tick("undo_gone.2");
  assert(undo_offered(fake));
  await fake.click("banner", "dismiss", "");
  assert(!undo_offered(fake));
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")));
});

test("undo_refuses_when_another_client_changed_the_list", async () => {
  const fake = await start([]);
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2", "3"])]);
  // Another client renames the folder; the event has not reached the plugin yet.
  fake.api.rail = [lone("1"), folder("7", "Renamed", null, ["2", "3"])];
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")), `nothing sent over the other change`);
  const matchedValue2 = fake.toasts.at(-1);
  assert(matchedValue2 != null && includes(matchedValue2, "Couldn't undo"), `${inspect(fake.toasts)}`);
});

test("undo_says_so_when_a_server_was_joined", async () => {
  const fake = await start([]);
  await fake.folders_change([lone("1"), folder("7", "Games", null, ["2", "3"])]);
  fake.api.rail = [lone("1"), lone("9"), folder("7", "Games", null, ["2", "3"])];
  await fake.click("banner", "undo", "");
  assert(isEmpty(fake.called_with("servers.arrange")));
  const matchedValue3 = fake.toasts.at(-1);
  assert(matchedValue3 != null && includes(matchedValue3, "joined or left"), `${inspect(fake.toasts)}`);
});

test("the_colour_goes_on_the_list_as_it_is_now", async () => {
  const fake = await start([
    ["colour_new", true],
    ["new_colour", "#2ECC71"],
  ]);
  // The list is read fresh before writing: a rename by another client in between stays.
  fake.api.rail = [folder("8", null, null, ["1", "3"]), folder("7", "Renamed", null, ["2"])];
  await fake.event("folders_change", null, null, false, {
    entries: [folder("8", null, null, ["1", "3"]), folder("7", "Games", null, ["2"])],
  });
  const sent = fake.last("servers.arrange");
  assert.deepEqual(sent.entries?.[0]?.folder?.colour, "#2ecc71");
  assert.deepEqual(sent.entries?.[1]?.folder?.name, "Renamed");
  assert(sent.entries?.[1]?.folder?.colour == null);
});
