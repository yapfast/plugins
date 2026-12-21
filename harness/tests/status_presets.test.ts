import { Builder, asString, includes, must, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Status Presets in the helper: presets from settings and from commands set
// the custom status, with the emoji and the time it clears after.
test("presets_are_set_saved_and_deleted", async () => {
  const fake = await new Builder("status-presets")
    .setting("presets", [{ name: "Lunch", text: "eating", emoji: "🍜", minutes: 30 }])
    .start();
  assert(includes(words(fake.slots["settings.page"]), "eating"));
  const said = await fake.command("status", { name: "lunch" });
  assert(includes(must(asString(said.notice?.text)), "eating"));
  assert.deepEqual(fake.last("discord.set_custom_status"), { text: "eating", emoji: "🍜", clear_after: 1800 });
  await fake.command("status-save", { name: "Focus", text: "heads down" });
  await fake.click("settings.page", "p0", "");
  assert.deepEqual(fake.last("discord.set_custom_status").text, "heads down", `Focus sorts before Lunch`);
  assert(includes(must(asString((await fake.command("status-list", {}))?.notice?.text)), "`Focus`"));
  await fake.command("status-delete", { name: "focus" });
  assert(typeof (await fake.command("status", { name: "focus" }))?.failed?.message === "string");
  await fake.command("status-clear", {});
  assert.deepEqual(fake.last("discord.set_custom_status"), { text: "" });
  fake.keep_drawings("status-presets");
  fake.assert_clean();
});

test("custom_status_presets_choices", async () => {
  const fake = await new Builder("status-presets")
    .setting("presets", [
      { name: "Gym", text: "lifting", emoji: "", clear: "60", minutes: 0, status: "dnd", on: true },
      { name: "Old", text: "hidden", emoji: "", clear: "minutes", minutes: 0, status: "keep", on: false },
    ])
    .start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "lifting") &&
      includes(page, "clears after 1 hour") &&
      includes(page, "Do Not Disturb") &&
      !includes(page, "hidden"),
    `${page}`,
  );
  await fake.click("settings.page", "p0", "");
  assert.deepEqual(fake.last("discord.set_custom_status"), { text: "lifting", clear_after: 3600 });
  assert.deepEqual(fake.last("discord.set_status"), { status: "dnd" });
  assert(includes(must(asString((await fake.command("status", { name: "old" }))?.failed?.message)), "turned off"));
  fake.assert_clean();
});
