import { Builder, includes, isEmpty, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Duplicate Category in the helper: the row on a category opens Create Category (name, Copy Permissions), Create
// makes the category with the source's overwrites (or none).
const GUILD = real.GUILD;
const CATEGORY = "discord:1300000000000000001:1300000000000000099";

function overwrites() {
  return [
    { id: GUILD, kind: "role", allow: "0", deny: "1024" },
    { id: "1300000000000000040", kind: "role", allow: "1024", deny: "0" },
  ];
}

async function makeFake() {
  return await new Builder("duplicate-category")
    .answer("rooms.get", (asked) =>
      asked.room === CATEGORY
        ? ok({ id: CATEGORY, name: "Staff", category: true, server: GUILD, network: "discord", dm: false })
        : ok(null),
    )
    .room_overwrites(overwrites(), "16", false)
    .answer("channels.create", () => ok({ room: "discord:1300000000000000001:1300000000000000200" }))
    .start();
}

test("starts_with_no_settings", async () => {
  const fake = await new Builder("duplicate-category").start();
  fake.assert_clean();
});

test("the_manifest_row_is_for_managers_only", async () => {
  const fake = await new Builder("duplicate-category").start();
  const row = fake.manifest.menus?.[0];
  assert.deepEqual(row?.label, "Duplicate category");
  assert.deepEqual(row?.when, { permission: "manage_channels" });
});

test("the_dialog_opens_with_a_name_and_the_switch_on", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Create Category") &&
      includes(dialog, "Category Name") &&
      includes(dialog, "Copy Permissions") &&
      includes(dialog, "Cancel"),
    `${dialog}`,
  );
  assert(isEmpty(fake.called_with("channels.create")), `nothing made until Create`);
  fake.keep_drawings("duplicate-category");
  assert.deepEqual(fake.called_with("rooms.overwrites"), [{ room: CATEGORY }]);
  fake.assert_clean();
});

test("create_copies_the_overwrites_under_the_name_asked", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  await fake.set_widget("dialog", "name", "  Staff 2  ", "");
  await fake.click("dialog", "create", "");
  const made = fake.called_with("channels.create");
  assert.deepEqual(size(made), 1);
  assert.deepEqual(made[0]?.name, "Staff 2");
  assert.deepEqual(made[0]?.kind, "category");
  assert.deepEqual(made[0]?.server, "1300000000000000001");
  assert.deepEqual(made[0]?.overwrites, overwrites());
  assert(
    fake.toasts.some((t) => includes(t, "Category created")),
    `${inspect(fake.toasts)}`,
  );
  assert(!Object.hasOwn(fake.slots, "dialog"), `the dialog closes`);
  fake.assert_clean();
});

test("the_switch_off_makes_it_with_the_defaults", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  await fake.set_widget("dialog", "name", "Plain", "");
  await fake.click("dialog", "copy", "");
  await fake.click("dialog", "create", "");
  const made = fake.called_with("channels.create");
  assert.deepEqual(size(made), 1);
  assert(made[0]?.overwrites == null, `${inspect(made[0])}`);
  fake.assert_clean();
});

test("settings_choose_the_starting_switch_and_name", async () => {
  const fake = await new Builder("duplicate-category")
    .setting("copy_permissions", false)
    .setting("default_name", "Archive")
    .answer("rooms.get", () => ok(null))
    .room_overwrites(overwrites(), "16", false)
    .answer("channels.create", () => ok({ room: "discord:1:2" }))
    .start();
  await fake.menu("duplicate", CATEGORY);
  await fake.click("dialog", "create", "");
  const made = fake.called_with("channels.create");
  assert.deepEqual(made[0]?.name, "Archive");
  assert(made[0]?.overwrites == null);
  fake.assert_clean();
});

test("a_blank_name_asks_for_one_and_makes_nothing", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  await fake.set_widget("dialog", "name", "   ", "");
  await fake.click("dialog", "create", "");
  assert(isEmpty(fake.called_with("channels.create")));
  assert(includes(words(fake.slots.dialog), "Give the category a name"));
  fake.assert_clean();
});

test("a_failed_create_stays_in_the_dialog_with_the_error", async () => {
  // Discord answers both calls later, as the real host does.
  const fake = await new Builder("duplicate-category").answer("rooms.get", () => ok(null)).start();
  await fake.menu("duplicate", CATEGORY);
  await fake.finish("rooms.overwrites", ok({ overwrites: overwrites(), permissions: "16", hidden: false }));
  await fake.click("dialog", "create", "");
  assert(includes(words(fake.slots.dialog), "Creating..."));
  await fake.click("dialog", "create", "");
  assert.deepEqual(size(fake.called_with("channels.create")), 1, `a second click while it is out asks nothing`);
  await fake.finish("channels.create", { error: { message: "Missing Permissions" } });
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Could not create the category") && includes(dialog, "Create Category"), `${dialog}`);
  assert(fake.toasts.every((t) => !includes(t, "created")));
  fake.assert_clean();
});

test("create_waits_for_the_overwrites_when_they_are_late", async () => {
  const fake = await new Builder("duplicate-category").answer("rooms.get", () => ok(null)).start();
  await fake.menu("duplicate", CATEGORY);
  await fake.click("dialog", "create", "");
  assert(isEmpty(fake.called_with("channels.create")), `the overwrites have not come`);
  await fake.finish("rooms.overwrites", ok({ overwrites: overwrites(), permissions: "16", hidden: false }));
  const made = fake.called_with("channels.create");
  assert.deepEqual(size(made), 1);
  assert.deepEqual(made[0]?.overwrites, overwrites());
  await fake.finish("channels.create", ok({ room: "discord:1:2" }));
  assert(fake.toasts.some((t) => includes(t, "Category created")));
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("unreadable_overwrites_say_so_and_the_switch_off_still_works", async () => {
  const fake = await new Builder("duplicate-category").answer("rooms.get", () => ok(null)).start();
  await fake.menu("duplicate", CATEGORY);
  await fake.finish("rooms.overwrites", { error: { message: "no" } });
  await fake.click("dialog", "create", "");
  assert(isEmpty(fake.called_with("channels.create")));
  assert(includes(words(fake.slots.dialog), "could not be read"));
  await fake.click("dialog", "copy", "");
  await fake.click("dialog", "create", "");
  assert.deepEqual(size(fake.called_with("channels.create")), 1);
  fake.assert_clean();
});

test("the_dialog_starts_on_the_categorys_name", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  assert(includes(words(fake.slots.dialog), "Staff"), `${words(fake.slots.dialog)}`);
  assert.deepEqual(fake.manifest.menus?.[0]?.target, "category");
  fake.assert_clean();
});

test("cancel_closes_it_and_makes_nothing", async () => {
  const fake = await makeFake();
  await fake.menu("duplicate", CATEGORY);
  await fake.click("dialog", "cancel", "");
  assert(!Object.hasOwn(fake.slots, "dialog"));
  assert(isEmpty(fake.called_with("channels.create")));
  fake.assert_clean();
});
