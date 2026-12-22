import assert from "node:assert/strict";
import { Builder, denied, ok, test, words, type Fake } from "../src/helpers";
import { AT } from "../src/real";

const room = "discord:@me:9";
const ada = { id: room, name: "Ada", dm: true, voice: [{ id: "8" }] };

function recentCall() {
  return new Builder("voice-rejoin")
    .answer("rooms.get", () => ok(ada))
    .answer("voice.state", () => ok(null))
    .answer("account.me", () => ok({ id: "7" }))
    .answer("voice.join", () => ok(true))
    .stored("last_call", { room, at: AT })
    .stored("in_call", true);
}

function signIn(fake: Fake) {
  return fake.event("account_ready", null, null, false, { account: "7", trusted: true });
}

test("offers once at the timeout boundary and only joins on a click", async () => {
  const fake = await recentCall().setting("rejoin_delay", 4).start();
  fake.clock_ms = AT + 26_000;
  await signIn(fake);
  assert.deepEqual(fake.last("timers.after"), { tag: "offer", interval_ms: 4000 });
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  assert.equal(fake.slots.toast, undefined);
  fake.clock_ms += 4000;
  await fake.tick("offer");
  await fake.tick("offer");
  assert.equal(fake.called_with("ui.set_slot").length, 1);
  assert.match(words(fake.slots.toast), /Rejoin Ada/);
  assert.deepEqual(fake.called_with("voice.join"), []);
  await fake.click("toast", "join:" + room, "");
  assert.deepEqual(fake.called_with("voice.join"), [{ room, video: false }]);
  assert.equal(fake.slots.toast, undefined);
  fake.assert_clean();
});

test("remembers a new call but not one the user left before restarting", async () => {
  const builder = recentCall().stored("in_call", false);
  const fake = await builder.start();
  const next = "discord:1:2";
  fake.clock_ms += 5000;
  await fake.event("voice_state", next, null, true, { room: next, people: [] });
  assert.deepEqual(fake.storage.last_call, { room: next, at: fake.clock_ms });
  assert.equal(fake.storage.in_call, true);
  await fake.event("voice_state", null, null, true, { room: null, people: [] });
  fake.assert_clean();

  const restarted = await builder.start();
  await signIn(restarted);
  await restarted.tick("offer");
  assert.equal(restarted.slots.toast, undefined);
  assert.equal(restarted.storage.last_call, undefined);
  restarted.assert_clean();
});

test("uses the timeout set while waiting for the offer", async () => {
  const fake = await recentCall().start();
  await signIn(fake);
  await fake.change({ rejoin_timeout: 5 });
  fake.clock_ms = AT + 5001;
  await fake.tick("offer");
  assert.equal(fake.slots.toast, undefined);
  fake.assert_clean();
});

test("does not offer to switch away from an active call", async () => {
  const fake = await recentCall()
    .answer("voice.state", () => ok({ room: "discord:1:2" }))
    .start();
  await signIn(fake);
  await fake.tick("offer");
  assert.equal(fake.slots.toast, undefined);
  fake.assert_clean();
});

test("joining during the delay keeps the new call for the next restart", async () => {
  const fake = await recentCall()
    .answer("voice.state", () => ok({ room: "discord:1:2" }))
    .start();
  await signIn(fake);
  await fake.event("voice_state", "discord:1:2", null, true, { room: "discord:1:2", people: [] });
  await fake.tick("offer");
  assert.equal(fake.slots.toast, undefined);
  assert.equal(fake.storage.in_call, true);
  assert.equal(fake.storage.last_call.room, "discord:1:2");
  fake.assert_clean();
});

test("ignores an incomplete voice update instead of treating it as a leave", async () => {
  const fake = await recentCall().start();
  await fake.event("voice_state", room, null, true, { room, people: [] });
  await fake.event("voice_state", room, null, true, { truncated: true, bytes: 100000, text: "" });
  assert.equal(fake.storage.in_call, true);
  fake.assert_clean();
});

for (const { name, view, mode = "both", onlyDMs = false, offer } of [
  { name: "a deleted room", view: null, mode: "none", offer: false },
  { name: "only the local participant", view: { ...ada, voice: [{ id: "local", own: true }] }, offer: false },
  { name: "only your own Discord ID", view: { ...ada, voice: [{ id: "discord:7" }] }, offer: false },
  {
    name: "an empty group DM when only servers are checked",
    view: { ...ada, dm: false, group: true, voice: [] },
    mode: "servers",
    onlyDMs: true,
    offer: true,
  },
  {
    name: "a populated server when restricted to DMs",
    view: { ...ada, dm: false },
    onlyDMs: true,
    offer: false,
  },
]) {
  test("rejoin eligibility for " + name, async () => {
    const fake = await recentCall()
      .answer("rooms.get", () => ok(view))
      .setting("prevent_reconnect_if_call_ended", mode)
      .setting("apply_only_to_dms", onlyDMs)
      .start();
    await signIn(fake);
    await fake.tick("offer");
    assert.equal(!!fake.slots.toast, offer);
    fake.assert_clean();
  });
}

test("explains a refused join and clears the offer", async () => {
  const fake = await recentCall()
    .answer("voice.join", () => denied("Room is full"))
    .start();
  await signIn(fake);
  await fake.tick("offer");
  await fake.click("toast", "join:" + room, "");
  assert.equal(fake.slots.toast, undefined);
  assert.deepEqual(fake.toasts, ["Couldn't rejoin: Room is full"]);
  fake.assert_clean();
});
