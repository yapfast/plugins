import { Builder, includes, isEmpty, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Copy User Mention in the helper: the menu row copies a mention.
test("the_row_copies_the_mention", async () => {
  const fake = await new Builder("copy-user-mention").start();
  await fake.menu("copy", "123456789012345678");
  assert.deepEqual(fake.last("clipboard.write"), { text: "<@123456789012345678>" });
  assert(isEmpty(fake.called_with("composer.insert")), `Yapfast's own Mention row does the composer part`);
  assert(!fake.toasts.some((t) => includes(t, "Copied")), `the original copies silently`);
  fake.keep_drawings("copy-user-mention");
  await fake.menu("copy", "nobody");
  assert.deepEqual(size(fake.called_with("clipboard.write")), 1);
  fake.assert_clean();
});
