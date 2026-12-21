import { Builder, includes, mapValue, ok, stringify, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
// reaction-timestamps in the helper: reactions seen are timed, the message's menu opens the list with names and
// times, a removed reaction loses its time, the settings change the words.
const ROOM = "discord:1400000000000000001:1400000000000000002";
const MSG = "d:1400000000000000050";
const ADA = "1400000000000000012";
async function start(settings) {
  let builder = new Builder("reaction-timestamps")
    .answer("people.get", () => ok({ id: "1400000000000000012", name: "Ada", username: "ada" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }));
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

async function react(fake: Fake, kind) {
  await fake.event(kind, ROOM, ADA, false, { message: MSG, key: "🔥", emoji: "🔥", person: ADA });
}

function dialog(fake: Fake) {
  return mapValue(fake.slots.dialog, stringify) ?? "";
}

test("starts_quiet", async () => {
  const fake = await start([]);
  fake.assert_clean();
});

test("a_reaction_is_listed_with_who_and_when", async () => {
  const fake = await start([]);
  await react(fake, "reaction_add");
  await fake.menu("times", MSG);
  const words = dialog(fake);
  assert(includes(words, "Ada") && includes(words, "ada at ") && includes(words, "🔥"), `${words}`);
  fake.assert_clean();
});

test("a_removed_reaction_loses_its_time", async () => {
  const fake = await start([]);
  await react(fake, "reaction_add");
  await react(fake, "reaction_remove");
  await fake.menu("times", MSG);
  assert(includes(dialog(fake), "No times for this message"));
});

test("an_unseen_message_says_so", async () => {
  const fake = await start([]);
  await fake.menu("times", "d:1400000000000000099");
  assert(includes(dialog(fake), "No times"));
});

test("settings_change_the_words", async () => {
  const fake = await start([
    ["show_date", false],
    ["show_seconds", false],
    ["clock", "12"],
  ]);
  await react(fake, "reaction_add");
  await fake.menu("times", MSG);
  const words = dialog(fake);
  assert(includes(words, " AM") || includes(words, " PM"), `${words}`);
  assert(!includes(words, " 202"), `no date: ${words}`);
});

test("times_can_outlive_a_restart", async () => {
  const fake = await start([["remember_across_restarts", true]]);
  await react(fake, "reaction_add");
  assert(Object.hasOwn(fake.storage, "stamps"));
});

test("the_words_follow_the_language_as_the_originals_medium_format_does", async () => {
  const seen = async (locale) => {
    const fake = await new Builder("reaction-timestamps")
      .answer("people.get", () => ok({ id: "1400000000000000012", name: "Ada", username: "ada" }))
      .answer("app.locale", () => ok({ locale: locale, utc_offset_minutes: 0 }))
      .start();
    await react(fake, "reaction_add");
    await fake.menu("times", MSG);
    return dialog(fake);
  };
  const us = await seen("en-US");
  assert(includes(us, " AM") || includes(us, " PM"), `12 hours in US English: ${us}`);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  assert(
    months.some((m) => includes(us, `at ${m} `)),
    `month first in US English: ${us}`,
  );
  const gb = await seen("en-GB");
  assert(!includes(gb, " AM") && !includes(gb, " PM"), `24 hours elsewhere: ${gb}`);
});
