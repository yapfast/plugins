import { Builder, includes, indexOf, must, ok, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Sessions, function test with Discord's real session shape (a long
// `id_hash`): a new device is told in words, never by its hash, and the
// settings choose how and what is said. The port holds no Discord ids.
const HASH_A = "mXq1u0P8v3R2c5G7t9Yw4eL6nB1dZ0aKsJhF2oIpVxM=";
const HASH_B = "Qe7Zk3Lw9Td1Vb5Ny8Hr2Fs6Gu4Jc0XmAoPiEtKgWl+=";
function list() {
  return [
    {
      id_hash: HASH_A,
      last_used: "2026-01-01T00:00:00.000000+00:00",
      os: "Linux",
      platform: "Firefox",
      location: "Berlin, Germany",
    },
    {
      id_hash: HASH_B,
      last_used: "2025-12-31T10:00:00+00:00",
      os: "Windows",
      platform: "Chrome",
      location: "Oslo, Norway",
    },
  ];
}

function start() {
  return new Builder("better-sessions")
    .answer("account.sessions", () => ok(list()))
    .answer("app.locale", () => ok({ utc_offset_minutes: 0 }))
    .stored("sessions", { [HASH_A]: { name: "Laptop", new: false } });
}

test("the_new_device_is_told_in_words_and_the_settings_pick_how", async () => {
  let fake = await start().start();
  const sent = fake.called_with("notify.send");
  assert.deepEqual(size(sent), 1);
  assert.deepEqual(sent[0]?.text, "New session: Windows \u{b7} Chrome \u{b7} Oslo, Norway");
  assert(!includes(stringify(sent[0]), HASH_B));
  // The own name is used where asked.
  await fake.change({ how: "toast", new_text: "$name = $os" });
  fake.assert_clean();
  fake = await start().setting("how", "both").setting("new_text", "$os signed in as $name").start();
  assert.deepEqual(
    fake.last("notify.send").text,
    "Windows signed in as Windows \u{b7} Chrome",
    `${inspect(fake.called_with("notify.send"))}`,
  );
  assert(
    fake.toasts.some((t) => includes(t, "Windows signed in")),
    `${inspect(fake.toasts)}`,
  );
  for (const text of [...fake.toasts, ...fake.logs]) {
    assert(!includes(text, HASH_B), `the hash leaked: ${text}`);
  }
});

test("a_real_length_hash_still_draws_a_page_the_host_takes_and_renames", async () => {
  // The host refuses a widget id over 64 plain characters: a 44-character hash must not become one.
  const fake = await start().start();
  const page = stringify(fake.slots["settings.page"]);
  const at = must(indexOf(page, "rename."), "a rename button");
  const id = page.slice(at).match(/^[a-z0-9.]+/i)?.[0] ?? "";
  assert(size(id) <= 64, `${id}`);
  await fake.click("settings.page", id, "");
  assert(Object.hasOwn(fake.slots, "dialog"), `the rename dialog opens`);
  fake.assert_clean();
});
