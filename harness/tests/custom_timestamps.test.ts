import {
  Builder,
  asObject,
  asString,
  includes,
  isEmpty,
  mapValue,
  must,
  noneOr,
  ok,
  size,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// custom-timestamps in the helper: the four patterns reach `ui.time_options`
// (a day's own, else the one for every day, else the preset's), a change is
// sent again, nothing set takes the patterns back, and the page previews them.
async function start(settings) {
  let fake = new Builder("custom-timestamps").answer("app.locale", () =>
    ok({ locale: "en-GB", time_zone: "Europe/London", utc_offset_minutes: 60 }),
  );
  for (const [key, value] of settings) {
    fake = fake.setting(key, value);
  }
  return await fake.start();
}

test("starts_with_no_settings_and_keeps_yapfasts_times", async () => {
  const fake = await start([]);
  // Nothing set: no pattern is given, the page says so.
  assert(
    mapValue(fake.time_options, (o) => noneOr(asObject(o), (m) => isEmpty(m))) ?? true,
    `${inspect(fake.time_options)}`,
  );
  assert(includes(stringify(fake.slots["settings.page"]), "Yapfast's own"));
  fake.assert_clean();
});

test("a_preset_gives_every_day_a_pattern", async () => {
  const fake = await start([["preset", "calendar24"]]);
  const options = must(structuredClone(fake.time_options), "patterns sent");
  assert.deepEqual(options.same_day, "[Today at] HH:mm");
  assert.deepEqual(options.last_day, "[Yesterday at] HH:mm");
  assert.deepEqual(options.last_week, "[Last] dddd [at] HH:mm");
  assert.deepEqual(options.other, "DD/MM/YYYY");
  fake.assert_clean();
});

test("own_pattern_beats_every_day_beats_preset", async () => {
  let fake = await start([
    ["preset", "iso"],
    ["every_day", "HH:mm:ss"],
    ["same_day", "[Today at] h:mm A"],
  ]);
  let options = must(structuredClone(fake.time_options));
  assert.deepEqual(options.same_day, "[Today at] h:mm A");
  for (const day of ["last_day", "last_week", "other"]) {
    assert.deepEqual(options[day], "HH:mm:ss", `${day}`);
  }
  // Only one day set on top of Yapfast's own: the others are left out.
  fake = await start([["other", "YYYY-MM-DD"]]);
  options = must(structuredClone(fake.time_options));
  assert.deepEqual(options, { other: "YYYY-MM-DD" });
  fake.assert_clean();
});

test("changing_a_setting_sends_the_patterns_again_and_clearing_takes_them_back", async () => {
  const fake = await start([["every_day", "HH:mm"]]);
  assert.deepEqual(must(structuredClone(fake.time_options)).same_day, "HH:mm");
  await fake.change({ every_day: "h:mm a" });
  assert.deepEqual(must(structuredClone(fake.time_options)).other, "h:mm a");
  await fake.change({ every_day: "" });
  assert(
    mapValue(fake.time_options, (o) => noneOr(asObject(o), (m) => isEmpty(m))) ?? true,
    `${inspect(fake.time_options)}`,
  );
  fake.assert_clean();
});

test("long_or_multi_line_patterns_are_cut_to_what_yapfast_takes", async () => {
  const fake = await start([
    ["same_day", "HH:mm\nignored"],
    ["other", "Y".repeat(100)],
  ]);
  const options = must(structuredClone(fake.time_options));
  assert.deepEqual(options.same_day, "HH:mm");
  assert.deepEqual(size(must(asString(options.other))), 64);
  fake.assert_clean();
});

test("the_page_previews_each_day", async () => {
  const fake = await start([["every_day", "[at] YYYY"]]);
  const page = stringify(fake.slots["settings.page"]);
  for (const label of ["Today", "Yesterday", "Three days ago", "A year ago"]) {
    assert(includes(page, label), `${page}`);
  }
  assert(includes(page, "at 20"), `${page}`);
  fake.assert_clean();
});
