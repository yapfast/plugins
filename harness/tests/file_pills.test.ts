import { Builder, asArray, must, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// File Pills in the helper: a bare link to a Discord file is answered with a
// replacement under its name; masked ones, other links and plain text aren't.
const URL = "https://cdn.discordapp.com/attachments/1/2/cat_pic.png?ex=a&hm=b";
test("a_bare_file_link_is_replaced_by_its_name", async () => {
  const fake = await new Builder("file-pills").start();
  const answer = await fake.decorate("discord:1:2", "d:1", "5", `look ${URL}`, false);
  assert.deepEqual(answer, { replace: [{ from: URL, to: `[cat\\_pic.png](${URL})` }] });
  const own = await fake.decorate("discord:1:2", "d:2", "5", `${URL}`, true);
  assert.deepEqual(own.replace?.[0]?.from, URL, `your own too`);
  const media = "https://media.discordapp.net/attachments/1/2/clip.mp4?ex=1";
  const both = await fake.decorate("discord:1:2", "d:3", "5", `${URL} ${media}`, false);
  assert.deepEqual(size(must(asArray(both.replace))), 2);
  fake.assert_clean();
});

test("what_isnt_a_bare_file_link_is_left_alone", async () => {
  const fake = await new Builder("file-pills").start();
  for (const body of [
    "hello",
    "",
    `[words](${URL})`,
    `\`${URL}\``,
    "https://cdn.discordapp.com/avatars/1/a.png and https://example.com/attachments/1/2/a.png",
  ]) {
    assert.deepEqual(await fake.decorate("discord:1:2", "d:1", "5", body, false), null, `${body}`);
  }
  fake.assert_clean();
});

test("the_switches_change_the_words", async () => {
  const url = "https://cdn.discordapp.com/attachments/1/2/my%20pic.png";
  const fake = await new Builder("file-pills").setting("decode", true).start();
  let answer = await fake.decorate("discord:1:2", "d:1", "5", url, false);
  assert.deepEqual(answer?.replace?.[0]?.to, `[my pic.png](${url})`);
  await fake.change({ decode: false });
  answer = await fake.decorate("discord:1:2", "d:2", "5", url, false);
  assert.deepEqual(answer?.replace?.[0]?.to, `[my%20pic.png](${url})`);
  fake.assert_clean();
});
