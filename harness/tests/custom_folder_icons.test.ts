import { Builder, asObject, includes, isEmpty, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Custom Folder Icons in the helper: a folder's menu opens its window, Save marks the folder on the rail
// (picture, open tint), Reset takes the mark back, and the page lists what was changed.
const GAMES = "7";
const WORK = "8";
const CDN = "https://cdn.discordapp.com/icons/1/new.png";
function rail() {
  return [
    { folder: { id: GAMES, name: "Games" }, servers: ["1", "2"] },
    { folder: { id: WORK }, servers: ["3"] },
    { servers: ["4"] },
  ];
}

function makeFake() {
  return new Builder("custom-folder-icons").answer("servers.list", () => {
    return ok([
      { id: "3", name: "Office", icon: "" },
      { id: "4", name: "Solo", icon: "" },
    ]);
  });
}

async function started() {
  const fake = await makeFake().start();
  await fake.folders_change(rail());
  return fake;
}

function target(id) {
  return `discord-folder:${id}`;
}

test("starts_with_no_settings_and_marks_nothing", async () => {
  const fake = await new Builder("custom-folder-icons").start();
  assert(isEmpty(fake.places));
  fake.assert_clean();
});

test("the_menu_opens_the_window_and_save_marks_the_folder", async () => {
  const fake = await started();
  await fake.menu("edit", target(GAMES));
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Change folder icon") && includes(dialog, "Games") && includes(dialog, "Folder Icon"),
    `${dialog}`,
  );
  await fake.set_widget("dialog", "icon", CDN, "");
  await fake.set_widget("dialog", "colour", "#12", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  fake.keep_drawings("custom-folder-icons");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.choices?.[GAMES]?.icon, CDN);
  const mark = structuredClone(must(fake.place("folder", GAMES), "the folder is marked"));
  assert.deepEqual(mark?.icon, CDN);
  assert.deepEqual(mark?.colour, "#00ff00");
  assert(fake.place("folder", WORK) == null);
  assert(
    fake.toasts.some((t) => includes(t, "Saved the icon of Games")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("an_unnamed_folder_is_named_by_its_servers", async () => {
  const fake = await started();
  await fake.menu("edit", target(WORK));
  assert(includes(words(fake.slots.dialog), "Office"));
  fake.assert_clean();
});

test("reset_and_remove_take_the_mark_back", async () => {
  const fake = await makeFake()
    .stored("choices", { [GAMES]: { icon: CDN }, [WORK]: { colour: "#112233" } })
    .start();
  assert(fake.place("folder", GAMES) != null && fake.place("folder", WORK) != null, `marked at start`);
  await fake.menu("reset", target(GAMES));
  assert(fake.place("folder", GAMES) == null);
  assert(fake.place("folder", WORK) != null);
  // Resetting a folder that was never changed says nothing.
  const toasts = size(fake.toasts);
  await fake.menu("reset", target(GAMES));
  assert.deepEqual(size(fake.toasts), toasts);
  // The window's own Unset button.
  await fake.menu("edit", target(WORK));
  await fake.click("dialog", "reset", "");
  assert(fake.place("folder", WORK) == null);
  assert(isEmpty(must(asObject(fake.storage.choices))));
  // A menu target that is no folder does nothing.
  await fake.menu("edit", "discord:5");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("a_picture_off_discords_cdn_is_not_kept_and_says_so", async () => {
  const fake = await started();
  await fake.menu("edit", target(GAMES));
  await fake.set_widget("dialog", "icon", "https://example.com/a.png", "");
  await fake.click("dialog", "save", "");
  assert(fake.place("folder", GAMES) == null);
  assert(
    fake.toasts.some((t) => includes(t, "not a Discord CDN picture")),
    `${inspect(fake.toasts)}`,
  );
  await fake.menu("edit", target(GAMES));
  await fake.set_widget("dialog", "icon", "https://example.com/a.png", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  await fake.click("dialog", "save", "");
  const mark = must(fake.place("folder", GAMES));
  assert(mark?.icon == null && mark?.colour === "#00ff00");
  fake.assert_clean();
});

test("the_switch_hides_and_shows_the_marks", async () => {
  const fake = await makeFake()
    .stored("choices", { [GAMES]: { icon: CDN } })
    .start();
  assert(fake.place("folder", GAMES) != null);
  await fake.change({ show_icons: false });
  assert(fake.place("folder", GAMES) == null, `off: Yapfast's own folder`);
  assert.deepEqual(fake.storage.choices?.[GAMES]?.icon, CDN, `the choice stays saved`);
  await fake.change({ show_icons: true });
  assert(fake.place("folder", GAMES) != null);
  fake.assert_clean();
});

test("the_page_lists_changed_folders_and_edits_a_picked_one", async () => {
  const fake = await makeFake()
    .stored("choices", { [GAMES]: { icon: CDN } })
    .start();
  await fake.folders_change(rail());
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = `${words(fake.slots["settings.page"])} ${JSON.stringify(fake.slots["settings.page"])}`;
  assert(
    includes(page, "Changed Folders") &&
      includes(page, "Games") &&
      includes(page, "Picture") &&
      includes(page, "Edit a folder"),
    `${page}`,
  );
  fake.keep_drawings("custom-folder-icons-page");
  await fake.set_widget("settings.page", "pick", "Office", "");
  await fake.click("settings.page", "edit_picked", "");
  assert(includes(words(fake.slots.dialog), "Office"));
  await fake.set_widget("dialog", "colour", "#abcdef", "");
  await fake.click("dialog", "save", "");
  assert(includes(words(fake.slots["settings.page"]), "Changed Folders \u{b7} 2"));
  await fake.click("settings.page", `remove.${WORK}`, "");
  assert(fake.place("folder", WORK) == null);
  await fake.click("settings.page", "reset_all", "");
  assert(includes(words(fake.slots.dialog), "reset every folder icon"));
  await fake.click("dialog", "reset_all_yes", "");
  assert(isEmpty(must(asObject(fake.storage.choices))));
  assert(fake.place("folder", GAMES) == null);
  fake.assert_clean();
});

test("a_changed_list_is_followed", async () => {
  const fake = await started();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  await fake.folders_change([{ folder: { id: "9", name: "Fresh" }, servers: ["1"] }]);
  await fake.menu("edit", target("9"));
  assert(includes(words(fake.slots.dialog), "Fresh"));
  fake.assert_clean();
});
