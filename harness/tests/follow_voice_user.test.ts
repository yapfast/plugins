import { Builder, test } from "../src/helpers";
// follow-voice-user in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("follow-voice-user").start();
  fake.assert_clean();
});
