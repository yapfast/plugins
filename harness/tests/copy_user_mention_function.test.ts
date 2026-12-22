import { Builder, includes, isEmpty, must, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Copy User Mention with the real host's menu targets: a person's menu names
// them by the bare snowflake; a `discord:` one (the timeline's) copies the
// same Discord mention.
test("the_person_menu_copies_a_snowflake_mention", async () => {
  const fake = await new Builder("copy-user-mention").start();
  await fake.menu("copy", real.menu_person(real.BOB));
  assert.deepEqual(fake.last("clipboard.write"), { text: `<@${real.BOB}>` });
  await fake.menu("copy", real.person_id(real.ALICE));
  assert.deepEqual(fake.last("clipboard.write").text, `<@${real.ALICE}>`, `a discord: target copies the same mention`);
  assert(isEmpty(fake.toasts), `silent by default, as the original`);
  await fake.change({ toast: true });
  await fake.menu("copy", real.menu_person(real.BOB));
  assert(includes(must(fake.toasts.at(-1)), `<@${real.BOB}>`));
});
