import { Builder, asString, includes, must, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Message Latency in the helper: a late message gets a note, a prompt one doesn't.
const NOW = 1_767_225_600_000;
function id_at(ms) {
  return String((BigInt(ms - 1_420_070_400_000) << 22n) | 5n);
}

function message(id) {
  return { id: id, room: "discord:1:2", body: "hi", at: 1, author: { id: "7", name: "ada" } };
}

test("late_messages_are_marked", async () => {
  const fake = await new Builder("message-latency").start();
  const late = id_at(NOW - 7_000);
  const prompt = id_at(NOW - 300);
  await fake.event("message_create", "discord:1:2", "7", false, message(late));
  await fake.event("message_create", "discord:1:2", "7", false, message(prompt));
  assert(size(fake.called_with("ui.redecorate")) >= 1);
  const marked = await fake.decorate("discord:1:2", `d:${late}`, "7", "hi", false);
  assert.deepEqual(marked.author?.[0]?.text, "7 s", `${marked}`);
  assert.deepEqual(marked.author?.[0]?.tooltip, "This message was sent with a delay of 7 s.");
  assert.deepEqual(marked.author?.[0]?.tone, "danger", `7 s is over twice the 2 s threshold: ${marked}`);
  const none = await fake.decorate("discord:1:2", prompt, "7", "hi", false);
  assert(none == null || none?.author == null, `${none}`);
  const very = id_at(NOW - 75_000);
  await fake.event("message_create", "discord:1:2", "7", false, message(very));
  const warned = await fake.decorate("discord:1:2", `d:${very}`, "7", "sorry, my train went into a tunnel", false);
  assert.deepEqual(warned.author?.[0]?.text, "1 min 15 s", `${warned}`);
  assert.deepEqual(warned.author?.[0]?.tone, "danger");
  const near = id_at(NOW - 3_000);
  await fake.event("message_create", "discord:1:2", "7", false, message(near));
  const gold = await fake.decorate("discord:1:2", `d:${near}`, "7", "on my way", false);
  assert.deepEqual(gold.author?.[0]?.tone, "warning", `${gold}`);
  assert(gold.author?.[0]?.colour == null, `${gold}`);
  fake.keep_drawings("message-latency");
  // Your own are marked too, as the original's Ignore self starts off.
  const mine = (id) => ({ id: id, room: "discord:1:2", body: "hi", at: 1, author: { id: "9", name: "me", own: true } });
  const own = id_at(NOW - 6_000);
  await fake.event("message_create", "discord:1:2", "9", true, mine(own));
  assert(!((await fake.decorate("discord:1:2", `d:${own}`, "9", "hi", true))?.author == null));
  await fake.change({ own: false });
  let later = id_at(NOW - 6_000);
  later = `${must(Number(later)) + 1}`;
  await fake.event("message_create", "discord:1:2", "9", true, mine(later));
  const left = await fake.decorate("discord:1:2", `d:${later}`, "9", "hi", true);
  assert(left == null || left.author == null, `${left}`);
  await fake.change({ show: "both" });
  const both = await fake.decorate("discord:1:2", `d:${late}`, "7", "hi", false);
  assert.deepEqual(both.annotation?.tone, "warning", `API 2 reserves red for badges ${both}`);
  assert(Array.isArray(both.author), `${both}`);
  await fake.change({ show: "line" });
  const line = await fake.decorate("discord:1:2", `d:${late}`, "7", "hi", false);
  assert(line.author == null && includes(must(asString(line.annotation?.text)), "7 s"), `${line}`);
  fake.assert_clean();
});
