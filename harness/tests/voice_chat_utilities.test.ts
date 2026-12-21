import { Builder, test } from "../src/helpers";
// voice-chat-utilities in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("voice-chat-utilities").start();
  fake.assert_clean();
});
