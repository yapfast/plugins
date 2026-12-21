import { Builder, test } from "../src/helpers";
// show-hidden-channels in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("show-hidden-channels").start();
  fake.assert_clean();
});
