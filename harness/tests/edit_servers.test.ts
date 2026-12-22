import { Builder, asObject, includes, isEmpty, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Edit Servers in the helper: a server's menu opens its window, Save marks its rail tile (name, picture, tint),
// Reset takes the mark back, and the page lists what was changed.
const LANTERN = "111111111111111111";
const OTHER = "222222222222222222";
const CDN = "https://cdn.discordapp.com/icons/1/new.png";
function servers() {
  return [
    { id: LANTERN, name: "Lantern", icon: "https://cdn.discordapp.com/icons/1/a.png" },
    { id: OTHER, name: "Other", icon: "" },
  ];
}

function makeFake() {
  return new Builder("edit-servers").answer("servers.list", () => ok(servers()));
}

test("starts_with_no_settings_and_marks_nothing", async () => {
  const fake = await new Builder("edit-servers").start();
  assert(isEmpty(fake.places));
  fake.assert_clean();
});

test("the_menu_opens_the_window_and_save_marks_the_tile", async () => {
  const fake = await makeFake().start();
  await fake.menu("edit", `discord:${LANTERN}`);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Local server settings") && includes(dialog, "Lantern") && includes(dialog, "Server Icon"),
    `${dialog}`,
  );
  await fake.set_widget("dialog", "name", "Home", "");
  await fake.set_widget("dialog", "icon", CDN, "");
  await fake.set_widget("dialog", "colour", "#12", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  fake.keep_drawings("edit-servers");
  await fake.click("dialog", "save", "");
  assert.deepEqual(fake.storage.edits?.[LANTERN]?.name, "Home");
  const mark = structuredClone(must(fake.place("server", LANTERN), "the tile is marked"));
  assert.deepEqual(mark?.name, "Home");
  assert.deepEqual(mark?.icon, CDN);
  assert.deepEqual(mark?.colour, "#00ff00");
  assert.deepEqual(mark?.tooltip, "Originally Lantern");
  assert(fake.place("server", OTHER) == null);
  assert(
    fake.toasts.some((t) => includes(t, "Saved Lantern")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("reset_and_remove_take_the_mark_back", async () => {
  const fake = await makeFake()
    .stored("edits", { [LANTERN]: { name: "Home" }, [OTHER]: { name: "Two" } })
    .start();
  assert(fake.place("server", LANTERN) != null && fake.place("server", OTHER) != null, `marked at start`);
  await fake.menu("reset", LANTERN);
  assert(fake.place("server", LANTERN) == null);
  assert(fake.place("server", OTHER) != null);
  // Resetting a server that was never changed says nothing.
  const toasts = size(fake.toasts);
  await fake.menu("reset", LANTERN);
  assert.deepEqual(size(fake.toasts), toasts);
  // The window's own Reset button.
  await fake.menu("edit", OTHER);
  await fake.click("dialog", "reset", "");
  assert(fake.place("server", OTHER) == null);
  assert(isEmpty(must(asObject(fake.storage.edits))));
  fake.assert_clean();
});

test("a_picture_off_discords_cdn_is_not_kept_and_says_so", async () => {
  const fake = await makeFake().start();
  await fake.menu("edit", LANTERN);
  await fake.set_widget("dialog", "name", "Home", "");
  await fake.set_widget("dialog", "icon", "https://example.com/a.png", "");
  await fake.click("dialog", "save", "");
  const mark = must(fake.place("server", LANTERN));
  assert(mark?.icon == null);
  assert(
    fake.toasts.some((t) => includes(t, "not a Discord CDN picture")),
    `${inspect(fake.toasts)}`,
  );
  // Nothing the rail can show: nothing is saved.
  await fake.menu("edit", OTHER);
  await fake.set_widget("dialog", "icon", "https://example.com/a.png", "");
  await fake.click("dialog", "save", "");
  assert(fake.place("server", OTHER) == null);
  fake.assert_clean();
});

test("the_settings_change_the_marks", async () => {
  const fake = await makeFake()
    .stored("edits", { [LANTERN]: { name: "Home" } })
    .start();
  assert.deepEqual(must(fake.place("server", LANTERN)).tooltip, "Originally Lantern");
  await fake.change({ add_original_tooltip: false });
  assert(must(fake.place("server", LANTERN)).tooltip == null);
  await fake.change({ guild_list: false });
  assert(fake.place("server", LANTERN) == null, `off: the rail shows Discord's names`);
  assert.deepEqual(fake.storage.edits?.[LANTERN]?.name, "Home", `the edits stay saved`);
  await fake.change({ guild_list: true });
  assert(fake.place("server", LANTERN) != null);
  fake.assert_clean();
});

test("the_page_lists_changed_servers_and_edits_a_picked_one", async () => {
  const fake = await makeFake()
    .stored("edits", { [LANTERN]: { name: "Home", colour: "#00ff00" } })
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = `${words(fake.slots["settings.page"])} ${JSON.stringify(fake.slots["settings.page"])}`;
  assert(
    includes(page, "Changed Servers") &&
      includes(page, "Name Home") &&
      includes(page, "#00ff00") &&
      includes(page, "Reset all") &&
      includes(page, "Edit a server"),
    `${page}`,
  );
  fake.keep_drawings("edit-servers-page");
  await fake.set_widget("settings.page", "pick", "Other", "");
  await fake.click("settings.page", "edit_picked", "");
  assert(includes(words(fake.slots.dialog), "Other"));
  await fake.set_widget("dialog", "name", "Two", "");
  await fake.click("dialog", "save", "");
  assert(includes(words(fake.slots["settings.page"]), "Changed Servers \u{b7} 2"));
  // Remove one, then Reset all asks first.
  await fake.click("settings.page", `remove.${OTHER}`, "");
  assert(fake.place("server", OTHER) == null);
  await fake.click("settings.page", "reset_all", "");
  assert(includes(words(fake.slots.dialog), "Are you sure you want to reset all Servers?"));
  await fake.click("dialog", "reset_all_yes", "");
  assert(isEmpty(must(asObject(fake.storage.edits))));
  assert(fake.place("server", LANTERN) == null);
  fake.assert_clean();
});

test("a_joined_server_is_listed_and_same_named_servers_pick_by_id", async () => {
  const asked = { value: 0 };
  const seen = asked;
  const fake = await new Builder("edit-servers")
    .answer("servers.list", () => {
      return seen.value++ === 0
        ? ok(servers())
        : ok([
            { id: LANTERN, name: "Lantern", icon: "" },
            { id: OTHER, name: "Lantern", icon: "" },
          ]);
    })
    .start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const before = asked.value;
  await fake.event("server_join", null, null, true, { server: "discord:9", name: "Lantern" });
  assert(asked.value > before, `the list is asked again on a join`);
  await fake.set_widget("settings.page", "pick", `Lantern · ${OTHER}`, "");
  await fake.click("settings.page", "edit_picked", "");
  await fake.set_widget("dialog", "name", "Second", "");
  await fake.click("dialog", "save", "");
  assert(fake.place("server", OTHER) != null);
  assert(fake.place("server", LANTERN) == null);
  fake.assert_clean();
});
