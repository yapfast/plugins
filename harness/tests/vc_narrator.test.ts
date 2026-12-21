import { Builder, asString, includes, isEmpty, must, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// VC Narrator in the helper: the call's changes are spoken, with names asked
// for and the lines' words from the settings.
function call(people) {
  return { room: "discord:1:9", name: "Lounge", phase: "connected", people: people };
}

test("joins_leaves_and_mutes_are_spoken", async () => {
  const fake = await new Builder("vc-narrator")
    .setting("mute", "{{USER}} went quiet")
    .setting("leave", "{{USER}} left {{CHANNEL}}")
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "2") {
          return ok({ id: "2", name: "bo", display_name: "Bo" });
        } else {
          return { error: { message: "not in the open room" } };
        }
      })(),
    )
    .start();
  await fake.event("voice_state", null, null, true, call([{ id: "1", own: true }]));
  assert.deepEqual(fake.last("audio.speak").text, "You joined Lounge");
  await fake.event("voice_state", null, null, false, call([{ id: "1", own: true }, { id: "2" }, { id: "3" }]));
  let said = fake.called_with("audio.speak").map((c) => must(asString(c.text)));
  assert(includes(said, "Bo joined") && includes(said, "Someone joined"), `${inspect(said)}`);
  await fake.event(
    "voice_state",
    null,
    null,
    false,
    call([
      { id: "1", own: true, muted: true },
      { id: "2", muted: true },
    ]),
  );
  said = fake.called_with("audio.speak").map((c) => must(asString(c.text)));
  assert(includes(said, " went quiet"), `your own mute is said, with no name, as the original does: ${inspect(said)}`);
  assert(!said.some((line) => includes(line, "Bo went quiet")), `others' mutes are not said: ${inspect(said)}`);
  assert(includes(said, "Someone left Lounge"), `the original's {{USER}} form works too: ${inspect(said)}`);
  fake.assert_clean();
});

test("names_come_with_the_call_and_the_voice_is_the_settings", async () => {
  const fake = await new Builder("vc-narrator").setting("voice", "en-gb").setting("rate", 130).start();
  await fake.event("voice_state", null, null, true, call([{ id: "1", name: "me", own: true }]));
  await fake.event(
    "voice_state",
    null,
    null,
    false,
    call([
      { id: "1", name: "me", own: true },
      { id: "8", name: "Ivy" },
    ]),
  );
  const said = fake.last("audio.speak");
  assert.deepEqual(said, { text: "Ivy joined", voice: "en-gb", rate: 130, volume: 100 });
  assert(isEmpty(fake.called_with("people.get")));
});

test("the_page_plays_example_sounds", async () => {
  const fake = await new Builder("vc-narrator").setting("leave", "{user} left {channel}").start();
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "Play example sounds") && includes(page, "sample.undeafen") && includes(page, "settings_form"),
    `${page}`,
  );
  await fake.click("settings.page", "sample.leave", "");
  assert.deepEqual(fake.last("audio.speak").text, "you left general");
  fake.keep_drawings("vc-narrator");
  fake.assert_clean();
});

test("moving_says_the_move_line_and_your_name_only_when_asked", async () => {
  const fake = await new Builder("vc-narrator").setting("say_own_name", true).start();
  await fake.event("voice_state", null, null, true, call([{ id: "1", name: "Ada", own: true }]));
  const elsewhere = {
    room: "discord:1:10",
    name: "Games",
    phase: "connected",
    people: [{ id: "1", name: "Ada", own: true }],
  };
  await fake.event("voice_state", null, null, true, elsewhere);
  assert.deepEqual(fake.last("audio.speak").text, "Ada moved to Games");
  await fake.change({ say_own_name: false, move: "moved to {channel}{user}" });
  await fake.event("voice_state", null, null, true, call([{ id: "1", name: "Ada", own: true }]));
  assert.deepEqual(fake.last("audio.speak").text, "moved to Lounge", `no name without Say Own Name`);
  await fake.click("settings.page", "#opened", "");
  const page = stringify(fake.slots["settings.page"]);
  for (const part of ["sample.move", '"Voice"', '"Messages"', "Added in this port", "say_own_name"]) {
    assert(includes(page, part), `${part}: ${page}`);
  }
  fake.keep_drawings("vc-narrator-page");
  fake.assert_clean();
});
