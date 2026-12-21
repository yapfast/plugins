import { Builder, asArray, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Tone Indicators in the helper: each indicator's meaning on hover, and a
// line under the message as an option.
test("each_tone_gets_its_meaning_on_hover", async () => {
  const fake = await new Builder("tone-indicators").start();
  const marked = await fake.decorate("discord:1:2", "d:1", "9", "that is fine /srs thanks /s", false);
  assert.deepEqual(
    marked.marks,
    [
      { text: "/srs", style: "italic", tooltip: "Serious" },
      { text: "/s", style: "italic", tooltip: "Sarcastic" },
    ],
    `${marked}`,
  );
  assert(marked.annotation == null, `${marked}`);
  await fake.change({ line: true });
  const line = await fake.decorate("discord:1:2", "d:1", "9", "that is fine /srs thanks /gen", false);
  assert.deepEqual(line.annotation?.text, "/srs = serious · /gen = genuine", `${line}`);
  await fake.change({ line: false, look: "none" });
  const bare = await fake.decorate("discord:1:2", "d:1", "9", "that is fine /srs", false);
  assert(bare.marks == null && bare.annotation?.text === "/srs = serious", `${bare}`);
  const none = await fake.decorate("discord:1:2", "d:2", "9", "a/b/c", false);
  assert(none?.annotation == null);
  fake.assert_clean();
});

test("own_indicators_and_prefix_and_own_messages", async () => {
  const fake = await new Builder("tone-indicators")
    .setting("prefix", "\\")
    .setting("mine", false)
    .setting("custom", [{ short: "zz", meaning: "sleepy" }])
    .start();
  assert.deepEqual((await fake.decorate("discord:1:2", "d:1", "9", "ok \\ZZ", false))?.marks?.[0], {
    text: "\\ZZ",
    style: "italic",
    tooltip: "Sleepy",
  });
  assert((await fake.decorate("discord:1:2", "d:2", "9", "ok \\zz", true)) == null);
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("tone-indicators").start();
  const line = await fake.decorate(
    "discord:1:2",
    "d:1",
    "9",
    "i am leaving the project /j /hj but also /srs we need to talk /gen /nm",
    false,
  );
  const value = asArray(line.marks);
  assert.deepEqual(value == null ? null : size(value), 5, `${line}`);
  fake.assert_clean();
  fake.keep_drawings("tone-indicators");
});
