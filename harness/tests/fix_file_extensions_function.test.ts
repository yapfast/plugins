import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Fix File Extensions, function pass: the renamed attachment is what the host uploads.
test("the_hook_returns_the_attachment_with_only_the_name_changed", async () => {
  const fake = await new Builder("fix-file-extensions").start();
  for (const room of [real.room(real.GUILD, real.CHANNEL), real.dm_room(real.DM_CHANNEL)]) {
    const outcome = await fake.upload(room, "Holiday.Clip.AVI", 123_456, 5);
    const attachment = outcome?.changed?.attachment;
    assert.deepEqual(attachment.name, "Holiday.Clip.mp4", `${outcome}`);
    assert.deepEqual(attachment.room, room);
    assert.deepEqual(attachment.bytes, 123_456);
    assert.deepEqual(attachment.upload, 5);
  }
  // Names that must not change.
  for (const name of ["cat.png", "noext", "archive.tar.gz", ".hidden", "clip.mp4"]) {
    assert.deepEqual(await fake.upload(real.room(real.GUILD, real.CHANNEL), name, 1, 6), "unchanged", `${name}`);
  }
  fake.assert_clean();
});

test("settings_switch_the_defaults_and_own_rules", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const off = await new Builder("fix-file-extensions").setting("defaults", false).start();
  assert.deepEqual(await off.upload(room, "a.avi", 1, 1), "unchanged", `defaults off`);
  const own = await new Builder("fix-file-extensions")
    .setting("defaults", false)
    .setting("rules", [
      { from: "avi", to: "webm" },
      { from: ".", to: "" },
    ])
    .start();
  assert.deepEqual(
    (await own.upload(room, "a.AVI", 1, 1))?.changed?.attachment?.name,
    "a.webm",
    `own rule, dot added, case ignored`,
  );
});
