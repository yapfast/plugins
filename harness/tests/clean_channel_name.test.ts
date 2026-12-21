import { Builder, asString, includes, isEmpty, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Clean Channel Name in the helper: a decorated channel or category is renamed in the sidebar (ui.mark_row name), a plain
// one is left alone, Keep original name takes the rename back, and each switch changes what is cleaned.
const FIRE = "discord:1:10";
const PLAIN = "discord:1:11";
function rooms() {
  return ok([
    { id: FIRE, name: "🔥┃general-chat", kind: "text", category_id: "9", category_name: "✨・TEXT・✨" },
    { id: PLAIN, name: "random", kind: "text" },
    { id: "discord:1:12", name: "🎮 | game night", kind: "voice" },
    { id: "discord:@me:5", name: "Ann", dm: true },
  ]);
}

function builder() {
  return new Builder("clean-channel-name").answer("rooms.list", () => rooms());
}

function names(fake: Fake) {
  return fake.called_with("ui.mark_row").map((mark) => [asString(mark?.room) ?? "", asString(mark?.name) ?? ""]);
}

test("decorated_names_are_renamed_and_plain_ones_left_alone", async () => {
  const fake = await builder().start();
  const marks = names(fake);
  assert(includes(marks, [FIRE, "general-chat"]), `${inspect(marks)}`);
  assert(includes(marks, ["discord:1:12", "game night"]), `a voice channel keeps its space: ${inspect(marks)}`);
  assert(
    marks.some(([id, name]) => id === "9" && name === "TEXT"),
    `the category is renamed by its id: ${inspect(marks)}`,
  );
  assert(!marks.some(([id]) => id === PLAIN || id === "discord:@me:5"), `${inspect(marks)}`);
  fake.keep_drawings("clean-channel-name");
  fake.assert_clean();
});

test("keep_original_name_takes_the_rename_back_and_again_cleans", async () => {
  const fake = await builder().start();
  await fake.menu("keep", FIRE);
  assert(
    fake.called_with("ui.clear_rows").some((call) => Bun.deepEquals(call.room, FIRE)),
    `${inspect(fake.methods())}`,
  );
  fake.clear();
  await fake.menu("keep", FIRE);
  assert(includes(names(fake), [FIRE, "general-chat"]));
  fake.keep_drawings("clean-channel-name");
  fake.assert_clean();
});

test("leaving_categories_alone_still_cleans_channels", async () => {
  const fake = await builder().setting("categories", false).start();
  const marks = names(fake);
  assert(includes(marks, [FIRE, "general-chat"]), inspect(marks));
  assert(!marks.some(([id]) => id === "9"), `${inspect(marks)}`);
  assert(marks.every(([, name]) => !isEmpty(name)));
  const off = await builder().setting("emoji", false).setting("bars", false).start();
  assert(!names(off).some(([id]) => id === FIRE), inspect(names(off)));
  off.assert_clean();
  fake.assert_clean();
});
