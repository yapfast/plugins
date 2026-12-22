import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
// Fix File Extensions in the helper: an upload is renamed, or left alone.
test("uploads_are_renamed_by_the_list", async () => {
  const fake = await new Builder("fix-file-extensions").start();
  const outcome = await fake.upload("discord:1:2", "holiday.avi", 5000, 1);
  assert.deepEqual(outcome?.changed?.attachment?.name, "holiday.mp4", `${outcome}`);
  assert.deepEqual(await fake.upload("discord:1:2", "cat.png", 5000, 2), "unchanged");
  fake.assert_clean();
});

test("own_rules_win_and_the_list_can_go", async () => {
  const fake = await new Builder("fix-file-extensions")
    .setting("defaults", false)
    .setting("rules", [{ from: "dat", to: ".txt" }])
    .start();
  assert.deepEqual((await fake.upload("discord:1:2", "notes.DAT", 10, 1))?.changed?.attachment?.name, "notes.txt");
  assert.deepEqual(await fake.upload("discord:1:2", "a.avi", 10, 2), "unchanged");
});
