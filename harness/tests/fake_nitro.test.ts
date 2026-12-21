import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";

test("an_animated_emoji_replaces_its_link_only_when_enabled", async () => {
  const fake = await new Builder("fake-nitro").start();
  const url = "https://cdn.discordapp.com/emojis/1400000000000000001.gif?name=wave";
  const decorate = () => fake.decorate("discord:1:2", "d:1", "9", url, false);
  const shown = await decorate();
  assert.deepEqual(shown?.replace, [{ from: url, to: "<a:wave:1400000000000000001>" }]);
  assert.deepEqual(shown?.hide_links, [url]);
  await fake.change({ transform_emojis: false });
  assert.equal(await decorate(), null);
  fake.assert_clean();
});
