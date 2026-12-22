import { Builder, includes, isEmpty, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Edit Channels in the helper: the channel menu opens the window, Save renames the row (ui.mark_row name) and marks its
// colour, a category renames by its id and colours its channels, Reset and Remove take the mark back, and a renamed
// channel's mention reads with its new name under messages.
const GENERAL = "discord:1:10";
const RANDOM = "discord:1:11";
const TEXT = "discord:1:9";
function builder() {
  return new Builder("edit-channels")
    .answer("servers.list", () => ok([{ id: "1", name: "Lantern" }]))
    .answer("rooms.list", () => {
      return ok([
        { id: GENERAL, name: "general", server: "1", category_id: TEXT, category_name: "TEXT" },
        { id: RANDOM, name: "random", server: "1", category_id: TEXT, category_name: "TEXT" },
        { id: "discord:@me:5", name: "Ann", dm: true },
      ]);
    })
    .answer("rooms.get", () => ok({ id: TEXT, name: "TEXT", category: true }));
}

function mark(fake: Fake, room) {
  return fake.called_with("ui.mark_row").findLast((mark) => Bun.deepEquals(mark?.room, room));
}

async function rename_general(fake: Fake) {
  await fake.menu("edit", GENERAL);
  const dialog = words(fake.slots.dialog);
  assert(
    includes(dialog, "Local channel settings") && includes(dialog, "general") && includes(dialog, "Colour"),
    `${dialog}`,
  );
  assert(!includes(dialog, "Colour its channels"), `only a category colours its channels: ${dialog}`);
  await fake.set_widget("dialog", "name", "the den", "");
  await fake.set_widget("dialog", "colour", "#12", "");
  await fake.set_widget("dialog", "colour", "#00ff00", "");
  await fake.click("dialog", "save", "");
}

test("starts_with_nothing_changed_and_marks_nothing", async () => {
  const fake = await builder().start();
  assert(isEmpty(fake.called_with("ui.mark_row")));
  fake.assert_clean();
});

test("save_renames_the_row_and_marks_its_colour", async () => {
  const fake = await builder().start();
  await rename_general(fake);
  assert.deepEqual(fake.storage.edits?.[GENERAL]?.name, "the den");
  const general = must(mark(fake, GENERAL), "the row is marked");
  assert.deepEqual(general.name, "the den");
  assert.deepEqual(general.tooltip, "Originally general");
  assert.deepEqual(general.badges?.[0]?.colour, "#00ff00");
  assert(mark(fake, RANDOM) == null, `an unchanged channel is left alone`);
  assert(
    fake.toasts.some((t) => includes(t, "Saved general")),
    `${inspect(fake.toasts)}`,
  );
  fake.keep_drawings("edit-channels");
  fake.assert_clean();
});

test("reset_and_remove_take_the_mark_back", async () => {
  const fake = await builder()
    .stored("edits", { [GENERAL]: { name: "den" }, [RANDOM]: { name: "dice" }, "discord:@me:5": { name: "Annie" } })
    .start();
  assert(
    mark(fake, GENERAL) != null && mark(fake, RANDOM) != null && mark(fake, "discord:@me:5") != null,
    `a DM and channels are renamed at start`,
  );
  await fake.menu("reset", GENERAL);
  assert(
    fake.called_with("ui.clear_rows").some((call) => Bun.deepEquals(call.room, GENERAL)),
    `${inspect(fake.methods())}`,
  );
  assert(fake.storage.edits?.[GENERAL] == null);
  const toasts = size(fake.toasts);
  await fake.menu("reset", GENERAL);
  assert(
    fake.toasts.slice(toasts).some((t) => includes(t, "Nothing to reset")),
    `${inspect(fake.toasts)}`,
  );
  // The page's Remove, by the channel's widget id.
  await fake.click("settings.page", "remove.discord:1:11", "");
  assert(fake.storage.edits?.[RANDOM] == null);
  await fake.click("settings.page", "reset_all", "");
  assert(includes(words(fake.slots.dialog), "Are you sure"));
  await fake.click("dialog", "reset_all_yes", "");
  assert.deepEqual(fake.storage.edits, {});
  fake.keep_drawings("edit-channels");
  fake.assert_clean();
});

test("a_category_renames_by_its_id_and_colours_its_channels", async () => {
  const fake = await builder().start();
  await fake.menu("edit", TEXT);
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Local category settings") && includes(dialog, "Colour its channels"), `${dialog}`);
  await fake.set_widget("dialog", "name", "Words", "");
  await fake.set_widget("dialog", "colour", "#ff0000", "");
  await fake.click("dialog", "inherit", "");
  await fake.click("dialog", "save", "");
  assert.deepEqual(must(mark(fake, TEXT)).name, "Words");
  assert.deepEqual(must(mark(fake, GENERAL)).badges?.[0]?.colour, "#ff0000", `a channel takes its category's colour`);
  assert(must(mark(fake, GENERAL)).name == null);
  fake.keep_drawings("edit-channels");
  fake.assert_clean();
});

test("a_mention_of_a_renamed_channel_reads_with_its_new_name", async () => {
  let fake = await builder()
    .stored("edits", { [GENERAL]: { name: "the den" } })
    .start();
  const answer = await fake.decorate_request({
    room: RANDOM,
    message: "d:1",
    author: "5",
    author_name: "Ann",
    body: "see #general",
    body_raw: "see <#10> and <#11>",
    own: false,
    pinned: false,
    stickers: [],
  });
  assert.deepEqual(answer?.replace, [{ from: "<#10>", to: "#the den" }], `${answer}`);
  const none = await fake.decorate("discord:1:11", "d:2", "5", "plain words", false);
  assert(none == null);
  fake = await builder()
    .setting("mentions", false)
    .stored("edits", { [GENERAL]: { name: "the den" } })
    .start();
  const off = await fake.decorate_request({
    room: RANDOM,
    message: "d:3",
    author: "5",
    author_name: "Ann",
    body: "see #general",
    body_raw: "see <#10>",
    own: false,
    pinned: false,
    stickers: [],
  });
  assert(off == null, `the Mentions switch leaves mentions alone: ${off}`);
});

test("the_switches_leave_the_list_alone", async () => {
  let fake = await builder()
    .setting("channel_list", false)
    .stored("edits", { [GENERAL]: { name: "den" } })
    .start();
  assert(mark(fake, GENERAL) == null);
  fake.assert_clean();
  fake = await builder()
    .setting("change_channel_icon", false)
    .setting("add_original_tooltip", false)
    .stored("edits", { [GENERAL]: { name: "den", colour: "#00ff00" } })
    .start();
  const general = must(mark(fake, GENERAL));
  assert(general.badges == null && general.tooltip == null, `${general}`);
});
