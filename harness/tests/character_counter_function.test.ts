import { Builder, includes, ok, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Character Counter, function test with real room ids and the real
// `composer_change` payload `{room, text}` (the text as typed).
async function typed(fake: Fake, room, text) {
  await fake.event("composer_change", room, null, true, { room: room, text: text });
}

test("counts_per_room_and_the_settings_change_the_numbers", async () => {
  let fake = await new Builder("character-counter").answer("composer.get_draft", () => ok("hey")).start();
  const a = real.room(real.GUILD, real.CHANNEL);
  const b = real.dm_room(real.DM_CHANNEL);
  await fake.event("room_selected", a, null, false, {});
  await typed(fake, a, "hello world");
  assert(includes(words(fake.slots.composer), "11/2000"));
  // A draft in another room doesn't change the open room's counter.
  await typed(fake, b, "hey");
  assert(includes(words(fake.slots.composer), "11/2000"));
  await fake.event("room_selected", b, null, false, {});
  assert(includes(words(fake.slots.composer), "3/2000"), `${words(fake.slots.composer)}`);
  await fake.change({ count_spaces: false });
  await typed(fake, b, "a b c");
  assert(includes(words(fake.slots.composer), "3/2000"));
  await fake.change({ plan: "nitro" });
  assert(includes(words(fake.slots.composer), "/4000"));
  await fake.change({ plan: "custom", custom_limit: 280, format: "left" });
  assert(includes(words(fake.slots.composer), "277 left"), `${words(fake.slots.composer)}`);
  fake.assert_clean();
});

// OPEN: the box holds `@Name` and `:emoji:`, which the host sends as `<@id>`
// (22 characters) and `<:name:id>`; Discord's 2000 limit counts what is sent.
// Needs a host draft read that gives the sent form.
// "counts the typed form, not the wired form (see HOST-BUGS: character-counter)"
test.skip("a_mention_counts_as_much_as_it_sends", async () => {
  const fake = await new Builder("character-counter").start();
  const room = real.room(real.GUILD, real.CHANNEL);
  await fake.event("room_selected", room, null, false, {});
  await typed(fake, room, "@Bob");
  assert(includes(words(fake.slots.composer), "22/2000"), `${words(fake.slots.composer)}`);
});
