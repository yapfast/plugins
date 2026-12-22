import { Builder, asString, includes, indexOf, must, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Voice Stats in the helper: time with each person adds up across the
// changes of a call and a timer's tick, and shows on their profile.
function call(at, people) {
  return [
    {
      kind: "voice_state",
      network: "discord",
      at: at,
      room: null,
      author: null,
      own: true,
      payload: { room: "discord:1:9", name: "Lounge", phase: "connected", people: people },
    },
  ];
}

const T0 = 1_767_225_600_000;
test("time_with_each_person_adds_up", async () => {
  const fake = await new Builder("voice-stats").start();
  await fake.events(
    call(T0, [
      { id: "1", name: "me", own: true },
      { id: "2", name: "Ada" },
    ]),
  );
  await fake.events(
    call(T0 + 30 * 60_000, [
      { id: "1", name: "me", own: true },
      { id: "2", name: "Ada" },
      { id: "3", name: "Bo" },
    ]),
  );
  await fake.events(
    call(T0 + 60 * 60_000, [
      { id: "1", name: "me", own: true },
      { id: "3", name: "Bo" },
    ]),
  );
  const totals = fake.storage.totals;
  assert.deepEqual(totals["2"]?.ms, 60 * 60_000, `Ada was with you for the whole hour`);
  assert.deepEqual(totals["3"]?.ms, 30 * 60_000);
  assert.deepEqual(totals["2"]?.calls, 1);
  await fake.events([
    {
      kind: "voice_state",
      network: "discord",
      at: T0 + 61 * 60_000,
      room: null,
      author: null,
      own: true,
      payload: { room: null, people: [] },
    },
  ]);
  // Their profile opens: the time together is a line on it, for them alone.
  await fake.profile_open("2", "1");
  const line = words(must(fake.person_slot("profile.section", "2"), "a line for Ada"));
  assert(includes(line, "1h 0m 0s"), `${line}`);
  await fake.profile_open("77", "1");
  assert(fake.person_slot("profile.section", "77") == null, `nobody to say anything of`);
  assert(fake.slots["profile.section"] == null);
  await fake.menu("together", "3");
  assert(includes(words(fake.slots.dialog), "30m") || includes(words(fake.slots.dialog), "31m"));
  const said = await fake.command("voicestats", {});
  assert(
    must(indexOf(must(asString(said.notice?.text)), "Ada")) < must(indexOf(must(asString(said.notice?.text)), "Bo")),
  );
  fake.keep_drawings("voice-stats");
  fake.assert_clean();
});
