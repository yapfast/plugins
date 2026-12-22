import { Builder, includes, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Polish Wording in the helper: what goes out is tidied by the switches.
test("apostrophes_by_default_and_more_when_asked", async () => {
  const fake = await new Builder("polish-wording").start();
  assert.deepEqual((await fake.send("discord:1:2", "i dont know"))?.changed?.draft?.body, "i don't know");
  assert.deepEqual(await fake.send("discord:1:2", "`dont` ok"), "unchanged");
  await fake.change({ capitals: true, punctuate: true, frequency: 100 });
  assert.deepEqual((await fake.send("discord:1:2", "i dont know. ok"))?.changed?.draft?.body, "I don't know. Ok.");
  await fake.change({ off: true });
  assert.deepEqual(await fake.send("discord:1:2", "i dont know"), "unchanged");
  fake.assert_clean();
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("polish-wording").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"Sentences"'), `${page}`);
  fake.keep_drawings("polish-wording-settings");
});
