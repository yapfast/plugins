import { Builder, ok, test, words } from "../src/helpers";
import { AT } from "../src/real";
import assert from "node:assert/strict";

test("offers_to_rejoin_a_recent_call_and_waits_for_a_click", async () => {
  const room = "discord:@me:9";
  const fake = await new Builder("voice-rejoin")
    .answer("rooms.get", () => ok({ id: room, name: "Ada", dm: true, voice: [{ id: "8" }] }))
    .answer("voice.state", () => ok(null))
    .answer("account.me", () => ok({ id: "7" }))
    .answer("voice.join", () => ok(true))
    .stored("last_call", { room, at: AT })
    .stored("in_call", true)
    .start();
  await fake.event("account_ready", null, null, false, {});
  assert.equal(fake.last("timers.after").tag, "offer");
  await fake.tick("offer");
  assert.match(words(fake.slots.toast), /Rejoin Ada/);
  assert.deepEqual(fake.called_with("voice.join"), []);
  await fake.click("toast", "join:" + room, "");
  assert.deepEqual(fake.called_with("voice.join"), [{ room, video: false }]);
  fake.assert_clean();
});
