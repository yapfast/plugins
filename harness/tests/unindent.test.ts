import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
// Unindent in the helper: sends and edits lose the indentation of their blocks.
test("a_block_is_unindented_on_send_and_edit", async () => {
  const fake = await new Builder("unindent").start();
  const sent = await fake.send("discord:1:2", "```py\n    if x:\n        y\n```");
  assert.deepEqual(sent.changed?.draft?.body, "```py\nif x:\n    y\n```");
  assert.deepEqual(await fake.send("discord:1:2", "plain `  code`"), "unchanged");
  const edit = await fake.hook("message_pre_edit", {
    draft: { room: "discord:1:2", body: "```\n  a\n```", attachments: [] },
  });
  assert.deepEqual(edit.changed?.draft?.body, "```\na\n```");
  fake.assert_clean();
});

test("edits_follow_their_switch", async () => {
  const fake = await new Builder("unindent").setting("edits", false).start();
  const edit = await fake.hook("message_pre_edit", {
    draft: { room: "discord:1:2", body: "```\n  a\n```", attachments: [] },
  });
  assert.deepEqual(edit, "unchanged");
});
