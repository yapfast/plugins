import { Builder, denied, isEmpty, ok, pending, range, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// random-voice in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("random-voice").start();
  fake.assert_clean();
});

const ROOM = "discord:1:9";
// A voice channel with four people in it, which the default filters find.
function rooms() {
  const people = range(1, 4 + 1).map((n) => ({ id: `discord:${n}`, name: `P${n}` }));
  return [{ room: ROOM, name: "Lounge", kind: "voice", voice: people }];
}

// `voice.state`: no call at first, then the joined channel, connected.
function calls() {
  let asked = 0;
  return () => {
    asked += 1;
    return asked === 1 ? ok({ room: null, people: [] }) : ok({ room: ROOM, phase: "connected", people: [] });
  };
}

// The window answers a join late when it is busy. 1.1.2 read that as a refusal ("Couldn't
// join: Pending") and skipped what comes after a join; it is finished when the answer comes.
test("a_join_answered_later_is_finished_when_it_comes", async () => {
  const fake = await new Builder("random-voice")
    .setting("notify_join", true)
    .answer("voice.state", calls())
    .answer("rooms.list", () => ok(rooms()))
    .answer("voice.join", () => pending("join"))
    .start();
  await fake.click("account.panel", "random", "");
  assert.deepEqual(size(fake.waiting("voice.join")), 1);
  assert(isEmpty(fake.toasts), `nothing said before the answer: ${inspect(fake.toasts)}`);
  await fake.finish("voice.join", ok(true));
  assert.deepEqual(fake.toasts, ["Joining a random voice channel"]);
  fake.assert_clean();
});

test("a_join_refused_later_says_why", async () => {
  const fake = await new Builder("random-voice")
    .answer("voice.state", calls())
    .answer("rooms.list", () => ok(rooms()))
    .answer("voice.join", () => pending("join"))
    .start();
  await fake.click("account.panel", "random", "");
  await fake.finish("voice.join", denied("the channel is full"));
  assert.deepEqual(fake.toasts, ["Couldn't join: the channel is full"]);
});

// Auto camera and Auto stream: the first camera and the first share ask the person, so their
// answers come late; a refusal then says why instead of nothing.
test("a_camera_and_a_share_answered_later_say_a_refusal", async () => {
  const fake = await new Builder("random-voice")
    .setting("auto_camera", true)
    .setting("auto_stream", true)
    .answer("voice.state", calls())
    .answer("rooms.list", () => ok(rooms()))
    .answer("voice.join", () => ok(true))
    .answer("voice.set_camera", () => pending("camera"))
    .answer("voice.go_live", () => pending("share"))
    .start();
  await fake.click("account.panel", "random", "");
  await fake.tick("after");
  assert.deepEqual(fake.waiting("voice.set_camera"), [{ on: true }]);
  assert.deepEqual(size(fake.waiting("voice.go_live")), 1);
  await fake.finish("voice.set_camera", ok(true));
  await fake.finish("voice.go_live", denied("you said no"));
  assert.deepEqual(fake.toasts, ["Couldn't go live: you said no"]);
});
