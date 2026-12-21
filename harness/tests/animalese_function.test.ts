import { Builder, asString, isEmpty, must, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Animalese, function test with the real host's live message shape: raw Discord
// text (`<@id>`, `<:e:id>`, `<t:..>`) reaches the plugin and is babbled as the
// original babbles `message.content`: digits and marks are silent, the
// letters of an emoji's name are said.
function makeRoom() {
  return real.room(real.GUILD, real.CHANNEL);
}

async function sound(fake: Fake, parts, author, bot) {
  fake.clear();
  const room = makeRoom();
  const view = real.message(room, real.MESSAGE, author, "Alice", parts);
  view.author.bot = bot;
  await fake.event("message_create", room, author, author === real.ME, view);
  const matchedCall = fake.called_with("audio.play").pop();
  return matchedCall == null ? null : must(asString(matchedCall.sound_base64));
}

test("raw_text_is_babbled_as_the_original_reads_it", async () => {
  const fake = await new Builder("animalese").setting("max_length", 300).start();
  await fake.event("room_selected", makeRoom(), null, true, {});
  const plain = must(await sound(fake, [real.Text("hello there")], real.ALICE, false), "babble");
  // A mention, a channel and a role are digits and marks: nothing is added.
  const raw = [
    real.Text("hello "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Channel", id: real.CHANNEL, name: "general" },
    real.Text(" "),
    { kind: "Role", id: real.ROLE, name: "mods" },
    real.Text(" there"),
  ];
  assert.deepEqual(size(must(await sound(fake, raw, real.ALICE, false), "babble")), size(plain), `ids add no letters`);
  // An emoji's name is letters in Discord's text, so the original says it.
  const emoji = [
    real.Text("hello "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" there"),
  ];
  assert(size(must(await sound(fake, emoji, real.ALICE, false), "babble")) > size(plain));
  fake.assert_clean();
});

test("settings_change_what_plays_on_a_live_message", async () => {
  const fake = await new Builder("animalese").setting("volume", 40).start();
  await fake.event("room_selected", makeRoom(), null, true, {});
  assert((await sound(fake, [real.Text("hi")], real.ALICE, false)) != null);
  assert.deepEqual(fake.last("audio.play").volume, 100, `the volume is the samples' gain, as the original's gain node`);
  // Another room is skipped; a bot always; own only when asked.
  const other = real.room(real.GUILD, real.THREAD);
  const view = real.message(other, real.MESSAGE, real.ALICE, "Alice", [real.Text("hi")]);
  fake.clear();
  await fake.event("message_create", other, real.ALICE, false, view);
  assert(isEmpty(fake.called_with("audio.play")));
  assert((await sound(fake, [real.Text("beep")], real.BOB, true)) == null);
  await fake.change({ own: false });
  assert((await sound(fake, [real.Text("mine")], real.ME, false)) == null, `own flag comes from the envelope`);
  await fake.change({ own: true });
  assert((await sound(fake, [real.Text("mine")], real.ME, false)) != null);
  // The DM room shape.
  const dm = real.dm_room(real.DM_CHANNEL);
  await fake.event("room_selected", dm, null, true, {});
  fake.clear();
  await fake.event(
    "message_create",
    dm,
    real.BOB,
    false,
    real.message(dm, real.MESSAGE, real.BOB, "Bob", [real.Text("yo")]),
  );
  assert.deepEqual(size(fake.called_with("audio.play")), 1, `a DM room counts as the open room`);
  fake.assert_clean();
});

test("started_with_a_room_already_open_it_still_babbles_there", async () => {
  const open = makeRoom();
  const answer = structuredClone(open);
  const fake = await new Builder("animalese")
    .answer("rooms.selected", () => ok(real.room_view(answer, "general")))
    .start();
  // No room_selected was ever heard.
  assert((await sound(fake, [real.Text("hello")], real.ALICE, false)) != null);
  fake.assert_clean();
});
