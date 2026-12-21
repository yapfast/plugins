import { Builder, asObject, includes, size, someValue, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Block Keywords in the helper: a message that says a listed word is hidden,
// the tester on the settings page shows what matches.
test("own_messages_are_blocked_by_default", async () => {
  const fake = await new Builder("block-keywords").setting("words", "spoiler").start();
  assert.deepEqual(
    (await fake.decorate("discord:1:2", "d:1", "me", "a spoiler", true))?.hide,
    true,
    `ChatFilter's Filters/Blocks your own Messages is on`,
  );
  fake.assert_clean();
});

function quiet(answer) {
  return answer == null || someValue(asObject(answer), (o) => Object.keys(o).every((key) => key === "body"));
}

test("listed_words_hide_the_row", async () => {
  const fake = await new Builder("block-keywords").setting("words", "spoiler, [a,b]+x").start();
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", "7", "big SPOILER ahead", false))?.hide, true);
  assert(quiet(await fake.decorate("discord:1:2", "d:2", "7", "nothing here", false)));
  assert(quiet(await fake.decorate("discord:1:2", "d:3", "7", "spoilers", false)), `a whole word only`);
  await fake.change({ regex: true });
  assert.deepEqual((await fake.decorate("discord:1:2", "d:4", "7", "aabx", false))?.hide, true, `a pattern now`);
  await fake.change({ regex: false, own: false });
  assert(quiet(await fake.decorate("discord:1:2", "d:5", "me", "spoiler", true)), `your own are left alone`);
  assert(size(fake.called_with("ui.redecorate")) >= 2, `a changed setting asks again`);
  await fake.change({ exact: false });
  assert.deepEqual(
    (await fake.decorate("discord:1:2", "d:6", "7", "spoilers", false))?.hide,
    true,
    `Exact off: inside longer words too`,
  );
  await fake.change({ exact: true });
  await fake.change({ regex: true });
  await fake.set_widget("settings.page", "probe", "a spoiler", "");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Regex Helper") && includes(page, "Matches") && includes(page, "spoiler"), `${page}`);
  fake.keep_drawings("block-keywords");
  fake.assert_clean();
});
