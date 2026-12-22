import { Builder, asArray, includes, isEmpty, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Pin DMs in the helper: the Pin DM window pins a DM into a category (storage, ui.mark_row order and badge), a second
// category and a move reorder them, the row's Unpin and fold buttons act, and the switches fold the rest away.
const ANN = "discord:@me:101";
const BOB = "discord:@me:102";
const CY = "discord:@me:103";
const CREW = "discord:@me:104";
function builder() {
  return new Builder("pin-dms")
    .answer("rooms.list", () => {
      return ok([
        { id: ANN, name: "Ann", dm: true },
        { id: BOB, name: "Bob", dm: true, mentions: 3 },
        { id: CY, name: "Cy", dm: true },
        { id: CREW, name: "Crew", dm: true, group: true },
        { id: "discord:1:2", name: "general" },
      ]);
    })
    .answer("messages.history", () => ok([]));
}

function mark(fake: Fake, room) {
  return fake.called_with("ui.mark_row").findLast((mark) => Bun.deepEquals(mark?.room, room));
}

async function pin_bob_into_a_new_category(fake: Fake) {
  await fake.menu("pin", BOB);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Pin DM") && includes(dialog, "Bob") && includes(dialog, "Add category"), `${dialog}`);
  await fake.click("dialog", "new", "");
  assert(includes(words(fake.slots.dialog), "New Category"));
  await fake.set_widget("dialog", "name", "Friends", "");
  await fake.set_widget("dialog", "colour", "#12", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  await fake.click("dialog", "save", "");
}

test("the_menu_pins_a_dm_into_a_new_category", async () => {
  const fake = await builder().start();
  assert(isEmpty(fake.called_with("ui.mark_row")), `nothing is pinned yet`);
  await pin_bob_into_a_new_category(fake);
  assert.deepEqual(fake.storage.categories?.[0]?.name, "Friends");
  assert.deepEqual(fake.storage.categories?.[0]?.colour, "#00ff00");
  assert.deepEqual(fake.storage.categories?.[0]?.dms, [BOB]);
  const bob = must(mark(fake, BOB), "Bob's row is marked");
  assert.deepEqual(bob.order, 0);
  assert.deepEqual(bob.section, "Friends", `the category is a heading on the DM home (host-r20)`);
  assert.deepEqual(bob.section_colour, "#00ff00", `the heading in the category's colour`);
  assert.deepEqual(bob.badges?.[0]?.text, "1", `the count; the heading names the category`);
  assert.deepEqual(bob.badges?.[1]?.text, "3", `the category's unread mentions`);
  assert(mark(fake, ANN) == null && mark(fake, "discord:1:2") == null, `only pinned DMs are marked`);
  assert(
    fake.toasts.some((t) => includes(t, "Pinned Bob in Friends")),
    `${inspect(fake.toasts)}`,
  );
  fake.keep_drawings("pin-dms");
  fake.assert_clean();
});

test("a_second_category_sorts_after_the_first_and_a_pin_moves_between_them", async () => {
  const fake = await builder().start();
  await pin_bob_into_a_new_category(fake);
  await fake.menu("pin", ANN);
  await fake.click("dialog", "new", "");
  await fake.set_widget("dialog", "name", "Work", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(must(mark(fake, ANN)).order, 1000);
  assert.deepEqual(must(mark(fake, BOB)).order, 0);
  // The window of a pinned DM offers moving it, and Unpin.
  await fake.menu("pin", ANN);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Pinned in Work") && includes(dialog, "Unpin DM") && includes(dialog, "Friends"),
    `${dialog}`,
  );
  await fake.click("dialog", "pin.c1", "");
  assert.deepEqual(fake.storage.categories?.[0]?.dms, [BOB, ANN]);
  assert.deepEqual(fake.storage.categories?.[1]?.dms, []);
  await fake.click("dialog", "close", "");
  fake.keep_drawings("pin-dms");
  fake.assert_clean();
});

test("the_rows_unpin_and_fold_buttons_act", async () => {
  const fake = await builder()
    .stored("categories", [{ id: "c1", name: "Friends", colour: "#ff0000", collapsed: false, dms: [ANN, BOB] }])
    .start();
  const ann = must(mark(fake, ANN), "marked at start");
  assert.deepEqual(ann.buttons?.[0]?.id, "fold");
  fake.clear();
  await fake.click("channel.rows", "fold", ANN);
  assert.deepEqual(fake.storage.categories?.[0]?.collapsed, true);
  assert.deepEqual(must(mark(fake, BOB)).hidden, true, `the rest of a folded category is hidden`);
  assert(must(mark(fake, ANN)).hidden == null, `its first DM stands in for it`);
  await fake.click("channel.rows", "unpin", BOB);
  assert.deepEqual(fake.storage.categories?.[0]?.dms, [ANN]);
  assert(
    fake.called_with("ui.clear_rows").some((call) => Bun.deepEquals(call.room, BOB)),
    `${inspect(fake.methods())}`,
  );
  assert(fake.toasts.some((t) => includes(t, "Unpinned Bob")));
  fake.keep_drawings("pin-dms");
  fake.assert_clean();
});

test("the_switches_fold_the_rest_away_and_make_a_groups_category", async () => {
  const fake = await builder()
    .setting("can_collapse_dm_section", true)
    .setting("dm_section_collapsed", true)
    .setting("group_category", true)
    .stored("categories", [{ id: "c1", name: "Friends", colour: "#ff0000", collapsed: false, dms: [ANN] }])
    .start();
  assert.deepEqual(must(mark(fake, CY)).hidden, true);
  const crew = must(mark(fake, CREW));
  assert.deepEqual(crew.section, "Groups");
  assert.deepEqual(crew.order, 1000);
  assert(must(mark(fake, ANN)).hidden == null);
  fake.assert_clean();
});

test("custom_order_offers_moving_and_unpin_all_asks_first", async () => {
  const fake = await builder()
    .setting("pin_order", "custom")
    .stored("categories", [{ id: "c1", name: "Friends", colour: "#ff0000", collapsed: false, dms: [ANN, BOB] }])
    .start();
  assert.deepEqual(must(mark(fake, ANN)).order, 0);
  await fake.menu("pin", ANN);
  assert(includes(words(fake.slots.dialog), "Move down"));
  await fake.click("dialog", "down", "");
  assert.deepEqual(fake.storage.categories?.[0]?.dms, [BOB, ANN]);
  assert.deepEqual(must(mark(fake, BOB)).order, 0);
  await fake.click("dialog", "close", "");
  // The page's own buttons move a DM and a category too, by the DM's channel number.
  await fake.click("settings.page", "dup.101", "");
  assert.deepEqual(fake.storage.categories?.[0]?.dms, [ANN, BOB]);
  await fake.click("settings.page", "fold.c1", "");
  assert.deepEqual(fake.storage.categories?.[0]?.collapsed, true);
  await fake.click("settings.page", "fold.c1", "");
  await fake.click("settings.page", "unpin_all", "");
  assert(includes(words(fake.slots.dialog), "Are you sure"));
  const matchedDms = asArray(fake.storage.categories?.[0]?.dms);
  assert(matchedDms != null && size(matchedDms) === 2, `nothing unpinned before the answer`);
  await fake.click("dialog", "unpin_all_yes", "");
  assert.deepEqual(fake.storage.categories, []);
  fake.keep_drawings("pin-dms");
  fake.assert_clean();
});

test("history_and_new_messages_both_reorder_the_pinned_rooms", async () => {
  const a = "discord:@me:101";
  const b = "discord:@me:102";
  const f = await new Builder("pin-dms")
    .answer("rooms.list", () =>
      ok([
        { id: a, dm: true, name: "Ann" },
        { id: b, dm: true, name: "Bob" },
      ]),
    )
    .answer("messages.history", (p) => ok([{ at: p.room === b ? 200 : 100 }]))
    .stored("categories", [{ id: "c1", name: "Friends", colour: "#ff0000", collapsed: false, dms: [a, b] }])
    .start();
  const order = (fake) => structuredClone(must(fake.called_with("ui.mark_row").findLast((x) => x.room === b)).order);
  assert.deepEqual(order(f), 0);
  await f.event("message_create", a, "7", false, {
    id: "d:99",
    room: a,
    author: { id: "7", name: "Ann" },
    at: 300,
    body: "hi",
  });
  assert.deepEqual(order(f), 1);
});
