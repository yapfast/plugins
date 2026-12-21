import { Builder, range, test } from "../src/helpers";
import assert from "node:assert/strict";
// Ordinary long inputs must fit the production worker's hook budgets.
test("long_decorations_and_outgoing_messages_fit_the_worker_deadlines", async () => {
  const room = "discord:1:2";
  for (const plugin of ["fake-nitro", "message-colors"]) {
    const f = await new Builder(plugin).start();
    for (const _ of range(0, 3)) {
      await f.decorate(room, "d:1", "1", "a".repeat(1900), false);
    }
    f.assert_clean();
  }
  const format = await new Builder("better-formatting-redux").start();
  const replace = await new Builder("text-replace")
    .setting("rules", [{ find: "teh", replace: "the", on: true }])
    .start();
  const input = "teh paste: https://example.com/abc ".repeat(52);
  for (const _ of range(0, 3)) {
    await format.send(room, "a".repeat(1900));
    assert.deepEqual((await replace.send(room, input))?.changed?.draft?.body, input.replaceAll("teh", "the"));
  }
  format.assert_clean();
  replace.assert_clean();
});
