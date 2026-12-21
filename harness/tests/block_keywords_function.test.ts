import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Block Keywords, function test with the real decorate request: `author` is
// the display NAME, `message` is `d:<id>`, `body` is the RENDERED timeline text
// (`@Name`, `:emoji:`, date text), `own` a flag.
function hidden(decoration) {
  return Bun.deepEquals(decoration?.hide, true);
}

test("the_rendered_body_is_matched_and_ids_are_not", async () => {
  const fake = await new Builder("block-keywords").setting("words", "spoiler, bob").start();
  const room = real.room(real.GUILD, real.CHANNEL);
  const msg = real.message_id(real.MESSAGE);
  const body = real.shown_text([
    real.Text("big spoiler "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  ]);
  assert(hidden(await fake.decorate(room, msg, "Alice", body, false)));
  // A mention reads @Bob in the rendered body: the word list sees the name, as a reader does.
  const mention = real.shown_text([real.Text("hi "), { kind: "User", id: real.BOB, name: "Bob" }]);
  assert(hidden(await fake.decorate(room, msg, "Alice", mention, false)));
  // Ids never match: a keyword made of digits of an id does nothing on a message whose body has no ids.
  await fake.change({ words: "1206166457415639041" });
  assert(!hidden(await fake.decorate(room, msg, "Alice", mention, false)));
  // Own messages by flag (an own message's decorate id is still d:<id>), by the setting.
  await fake.change({ words: "spoiler", own: false });
  assert(!hidden(await fake.decorate(room, msg, "Me", "a spoiler", true)));
  await fake.change({ own: true });
  assert(hidden(await fake.decorate(room, msg, "Me", "a spoiler", true)));
  // The same words in a DM room.
  const dm = real.dm_room(real.DM_CHANNEL);
  assert(hidden(await fake.decorate(dm, msg, "Bob", "a spoiler", false)));
  fake.assert_clean();
});
