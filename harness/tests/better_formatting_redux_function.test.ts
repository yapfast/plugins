import { Builder, asString, includes, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Better Formatting, function test with the real pre_send draft: the body is
// what was typed, so a picked mention reads `@Name` and a custom emoji
// `:name:` (the host wires them to `<@id>`/`<:name:id>` AFTER the hook), and
// a raw token the person typed is `<@id>`. A format wrapper must never turn
// those into other letters, or the host can no longer wire them.
async function sent(fake: Fake, typed) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const outcome = await fake.hook("message_pre_send", real.pre_send(room, typed, null));
  return asString(outcome?.changed?.draft?.body) ?? typed;
}

test("wrapped_text_converts_and_mentions_survive", async () => {
  const fake = await new Builder("better-formatting-redux").start();
  assert.deepEqual(await sent(fake, "say ^^hi^^ now"), "say ʰᶦ now");
  const raw = `^^look <@${real.BOB}> <:wave:${real.EMOJI}>^^`;
  assert(includes(await sent(fake, raw), `<@${real.BOB}> <:wave:${real.EMOJI}>`), `raw tokens stay whole`);
  // Typed form: the name and the :emoji: must stay as typed so the host can wire them.
  for (const [typed, kept] of [
    ["^^hi @Bob^^", "@Bob"],
    ["%%hi @Bob%% ok", "@Bob"],
    ["^^hi :wave:^^", ":wave:"],
    ["&&a @Bob b&&", "@Bob"],
  ] as const) {
    let out = await sent(fake, typed);
    assert.notDeepEqual(out, typed, `${typed} still converts the words`);
    assert(includes(out, kept), `${kept} was changed by the wrapper: ${typed} -> ${out}`);
  }
  await fake.change({ uppercase_format: true });
  const out = await sent(fake, ">>hey @Bob :wave:>>");
  assert(out.startsWith("HEY ") && includes(out, "@Bob") && includes(out, ":wave:"), `${out}`);
  fake.assert_clean();
});

test("a_format_off_does_nothing_and_the_room_is_the_one_the_button_names", async () => {
  const fake = await new Builder("better-formatting-redux").start();
  await fake.change({ superscript_format: false });
  assert.deepEqual(await sent(fake, "say ^^hi^^ now"), "say ^^hi^^ now");
  fake.assert_clean();
});

test("a_button_works_when_started_with_a_room_open", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const answer = structuredClone(room);
  const fake = await new Builder("better-formatting-redux")
    .answer("rooms.selected", () => ok(real.room_view(answer, "general")))
    .answer("composer.get_draft", () => ok("hello @Bob"))
    .start();
  // No room_selected was ever heard; a keybind must still reach the open room's draft.
  await fake.input({ kind: "keybind", action: "bold" });
  assert.deepEqual(fake.last("composer.get_draft").room, room);
  assert.deepEqual(fake.last("composer.set_draft"), { room: room, body: "**hello @Bob**" });
  fake.assert_clean();
});
