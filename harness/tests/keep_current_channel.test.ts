import { Builder, test } from "../src/helpers";
// keep-current-channel in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("keep-current-channel").start();
  fake.assert_clean();
});
