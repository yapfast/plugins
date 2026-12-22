import { Builder, includes, isEmpty, ok, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Copy Emoji Markdown with the real host's shapes: an emoji's menu target is
// `name:id` (and its input carries the emoji, with whether it moves), and a
// message's `body_raw` has its custom emoji as `<:name:id>`. What is copied is
// Discord's `<:name:id>`.
const SECOND_EMOJI = "1500000000000000077";
function makeFake() {
  return new Builder("copy-emoji-markdown");
}

async function custom(fake: Fake, name, id, animated) {
  await fake.menu_with("reaction", real.menu_emoji(name, id), null, real.menu_emoji_input(name, id, animated));
}

test("a_custom_emoji_is_copied_as_discords_markdown", async () => {
  const fake = await makeFake().start();
  await custom(fake, "wave", real.EMOJI, false);
  assert.deepEqual(fake.last("clipboard.write").text, `<:wave:${real.EMOJI}>`);
  // Animated, as the menu input says.
  await custom(fake, "party", SECOND_EMOJI, true);
  assert.deepEqual(fake.last("clipboard.write").text, `<a:party:${SECOND_EMOJI}>`);
  // A unicode emoji is the character (Copy Unicode is on by default).
  await fake.menu("reaction", real.menu_emoji("👍", null));
  assert.deepEqual(fake.last("clipboard.write").text, "👍");
  await fake.change({ copy_unicode: false });
  await fake.menu("reaction", "👍");
  assert.deepEqual(fake.last("clipboard.write").text, ":thumbsup:");
  // Formats.
  await fake.change({ format: "url" });
  await custom(fake, "wave", real.EMOJI, false);
  assert.deepEqual(fake.last("clipboard.write").text, `https://cdn.discordapp.com/emojis/${real.EMOJI}.png?size=48`);
  assert(isEmpty(fake.called_with("servers.details")), `no server's emoji list is read for an id the host gave`);
});

test("a_message_on_screen_gives_its_custom_emoji_from_its_discord_text", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", [
    real.Text("hi "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  ]);
  assert.deepEqual(shown.body, "hi :wave:");
  const fake = await makeFake()
    .answer("messages.get", () => ok(structuredClone(shown)))
    .room_open(room)
    .start();
  await fake.menu("message", real.menu_message(real.MESSAGE));
  assert.deepEqual(fake.last("clipboard.write").text, `<:wave:${real.EMOJI}>`);
});

test("a_message_with_two_servers_emoji_and_a_standard_one_offers_a_list", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", [
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" "),
    { kind: "Emoji", name: "party", id: SECOND_EMOJI, animated: true },
    real.Text(" 👍 12:30:45"),
  ]);
  const fake = await makeFake()
    .answer("messages.get", () => ok(structuredClone(shown)))
    .room_open(room)
    .start();
  await fake.menu("message", real.menu_message(real.MESSAGE));
  const dialog = stringify(fake.slots.dialog);
  assert(
    includes(dialog, `<:wave:${real.EMOJI}>`) &&
      includes(dialog, `<a:party:${SECOND_EMOJI}>`) &&
      includes(dialog, "👍"),
    `${dialog}`,
  );
  await fake.click("dialog", "copy.all", "");
  assert.deepEqual(fake.last("clipboard.write").text, `<:wave:${real.EMOJI}> <a:party:${SECOND_EMOJI}> 👍`);
});
