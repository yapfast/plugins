import { Builder, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";

test("only_the_followed_friend_offers_a_voice_join", async () => {
  const room = "discord:1:9";
  const fake = await new Builder("follow-voice-user")
    .answer("people.friends", () => ok([{ id: "7", name: "Ada" }]))
    .answer("rooms.get", () => ok({ id: room, name: "Lounge" }))
    .answer("voice.state", () => ok({ room: "discord:1:8" }))
    .answer("voice.join", () => ok(true))
    .start();
  await fake.menu("fvu-follow-user", "7");
  await fake.voice_join(room, "8", "Ben");
  assert.equal(fake.slots.toast, undefined);
  await fake.voice_join(room, "7", "Ada");
  assert.match(words(fake.slots.toast), /Ada moved to Lounge/);
  assert.deepEqual(fake.called_with("voice.join"), []);
  await fake.click("toast", "join:" + room, "");
  assert.deepEqual(fake.called_with("voice.join"), [{ room, video: false }]);
  fake.assert_clean();
});
