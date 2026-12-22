import { Builder, append, asString, includes, must, occurrences, range, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Split Large Messages in the helper: a long draft goes out as its first
// part, and each timer sends the next.
test("a_long_draft_is_sent_in_parts", async () => {
  const fake = await new Builder("split-messages").setting("limit", 100).start();
  const text = range(0, 40)
    .map((n) => `line ${n}`)
    .join("\n");
  const outcome = await fake.send("discord:1:2", text);
  const first = must(asString(outcome?.changed?.draft?.body));
  assert(Array.from(first).length <= 100 && first.startsWith("line 0"));
  // Calls the hook posts can come after its answer.
  await fake.settle();
  assert.deepEqual(fake.last("timers.after").interval_ms, 1000, `Equicord's default second`);
  const sent = [first];
  for (const _ of range(0, 10)) {
    await fake.tick("next-part");
  }
  for (const part of fake.called_with("messages.send")) {
    assert.deepEqual(part.room, "discord:1:2");
    sent.push(must(asString(part.body)));
  }
  assert(size(sent) >= 3);
  assert.deepEqual(sent.join("\n"), text);
  assert.deepEqual(await fake.send("discord:1:2", "short"), "unchanged");
  fake.assert_clean();
});

test("half_second_delays_txt_files_and_the_most_parts", async () => {
  let fake = await new Builder("split-messages").setting("limit", 100).setting("delay", 1.5).start();
  const text = range(0, 40)
    .map((n) => `line ${n}`)
    .join("\n");
  await fake.send("discord:1:2", text);
  await fake.settle();
  assert.deepEqual(fake.last("timers.after").interval_ms, 1500);
  // BetterDiscord's attachment limit: over it, one .txt file instead.
  await fake.change({ txt_after: 150 });
  const outcome = await fake.send("discord:1:3", text);
  assert(includes(stringify(outcome), "Sent as a .txt file"), `${outcome}`);
  await fake.settle();
  const sent = fake.last("messages.send");
  assert.deepEqual(sent.attachments?.[0]?.name, "message.txt");
  // Most parts 2, dropping the rest.
  fake = await new Builder("split-messages")
    .setting("limit", 100)
    .setting("most", 2)
    .setting("over_most", "drop")
    .start();
  await fake.send("discord:1:4", text);
  for (const _ of range(0, 10)) {
    await fake.tick("next-part");
  }
  assert.deepEqual(size(fake.called_with("messages.send")), 1, `one more part, then no more`);
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("split-messages").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, '"Sending"'), `${page}`);
  fake.keep_drawings("split-messages-settings");
});

test("every_part_keeps_its_number_and_notification_preference", async () => {
  const f = await new Builder("split-messages").setting("numbered", true).setting("limit", 100).start();
  const first = await f.send("discord:1:2", `@silent ${"x".repeat(120)}`);
  for (const _ of range(0, 5)) {
    await f.tick("next-part");
  }
  const parts = [structuredClone(first.changed?.draft?.body)];
  append(
    parts,
    f.called_with("messages.send").map((p) => structuredClone(p.body)),
  );
  assert(size(parts) >= 2);
  assert.deepEqual(
    parts.map((p) => occurrences(must(asString(p)), "x").length).reduce((a, b) => a + b, 0),
    120,
  );
  for (const [i, body] of Array.from(parts.entries())) {
    const text = must(asString(body));
    assert(text.startsWith("@silent ") && text.endsWith(` (${i + 1}/${size(parts)})`), `${text}`);
    assert(size(text) <= 100);
  }
});
