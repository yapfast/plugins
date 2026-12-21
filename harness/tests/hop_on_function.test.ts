import { Builder, includes, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Hop On, function pass: live events (raw text, bare ids) become a toast and an open.url.
function live(room, parts) {
  return real.message(room, real.MESSAGE, real.ALICE, "Alice", parts);
}

test("a_live_match_in_the_open_room_toasts_words_not_ids", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const other = real.room(real.GUILD, real.THREAD);
  const fake = await new Builder("hop-on").setting("url", "steam://run/1").start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  const parts = [
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" hop on fn "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  ];
  await fake.event("message_create", other, real.ALICE, false, live(other, parts));
  assert(!Object.hasOwn(fake.slots, "toast"), `another room`);
  await fake.event("message_create", room, real.ALICE, false, live(room, parts));
  const toast = words(fake.slots.toast);
  assert(includes(toast, "Alice: @Bob hop on fn :wave:"), `${toast}`);
  assert(
    !includes(toast, "<@") && !includes(toast, real.BOB) && !includes(toast, real.EMOJI),
    `raw ids in the toast: ${toast}`,
  );
  assert(includes(stringify(fake.slots.toast), "Opens Steam"));
  await fake.click("toast", "hop", room);
  assert.deepEqual(fake.last("open.url"), { url: "steam://run/1" });
});

test("the_open_room_is_found_when_started_after_it_was_opened", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const selected = structuredClone(room);
  const fake = await new Builder("hop-on")
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  // No room_selected event ever reaches it: the account opened the room before the plugin started.
  await fake.event("message_create", room, real.ALICE, false, live(room, [real.Text("hop on fn")]));
  assert(Object.hasOwn(fake.slots, "toast"), `calls: ${inspect(fake.methods())}`);
});

test("own_messages_and_the_pattern_setting", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await new Builder("hop-on").setting("own", false).start();
  await fake.event("room_selected", room, null, false, real.room_view(room, "general"));
  await fake.event("message_create", room, real.ME, true, live(room, [real.Text("hop on fn")]));
  assert(!Object.hasOwn(fake.slots, "toast"), `own off`);
  await fake.change({ own: true });
  await fake.event("message_create", room, real.ME, true, live(room, [real.Text("hop on fn")]));
  assert(Object.hasOwn(fake.slots, "toast"), `own on`);
  await fake.change({ regex: "^pizza$" });
  await fake.click("toast", "hop", room);
  await fake.event("message_create", room, real.ALICE, false, live(room, [real.Text("hop on fn")]));
  assert(!Object.hasOwn(fake.slots, "toast"), `regex changed`);
});
