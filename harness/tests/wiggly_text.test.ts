import { Builder, includes, isEmpty, unchangedBody, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Wiggly Text in the helper: the words between each pair get a moving mark,
// each syntax in its style, and /wiggle writes the syntax into the composer.

test("words_between_the_delimiters_wiggle", async () => {
  const fake = await new Builder("wiggly-text").setting("circle_style", "rainbow").start();
  const shown = await fake.decorate("discord:1:2", "d:1", "7", "so <~wiggly~> and )~gay~(", false);
  assert.deepEqual(shown.marks, [
    {
      text: "wiggly",
      style: "wiggle",
    },
    {
      text: "gay",
      style: "rainbow",
    },
  ]);
  assert.deepEqual(
    shown.replace,
    [
      {
        from: "<~wiggly~>",
        to: "wiggly",
      },
      {
        from: ")~gay~(",
        to: "gay",
      },
    ],
    `the delimiters come off the screen`,
  );
  assert(unchangedBody(await fake.decorate("discord:1:2", "d:2", "7", "plain words", false)));
  const again = await fake.decorate("discord:1:2", "d:6", "7", "wiggly <~wiggly~>", false);
  assert.deepEqual(again.marks, [
    {
      text: "<~wiggly~>",
      style: "wiggle",
    },
  ]);
  assert(again.replace == null, `words said twice keep their pair`);
  const coded = await fake.decorate("discord:1:2", "d:8", "7", "<~hi~> and `<~hi~>`", false);
  assert(coded.replace == null, `a pair also in code keeps its delimiters`);
  const mixed = await fake.decorate("discord:1:2", "d:9", "7", "<~yo~> and ```\n<~hi~>\n```", false);
  assert.deepEqual(mixed.replace, [
    {
      from: "<~yo~>",
      to: "yo",
    },
  ]);
  await fake.change({
    hide_delimiters: false,
  });
  const kept = await fake.decorate("discord:1:2", "d:7", "7", "so <~wiggly~>", false);
  assert.deepEqual(kept.marks, [
    {
      text: "wiggly",
      style: "wiggle",
    },
  ]);
  assert(kept.replace == null, `delimiters kept when asked`);
  await fake.change({
    hide_delimiters: true,
  });
  await fake.change({
    custom_open: "{~",
    custom_close: "~}",
  });
  const custom = await fake.decorate("discord:1:2", "d:3", "7", "{~mine~}", false);
  assert.deepEqual(custom.marks, [
    {
      text: "mine",
      style: "rainbow",
    },
  ]);
  await fake.change({
    x_style: "off",
    own: false,
  });
  assert(
    unchangedBody(await fake.decorate("discord:1:2", "d:4", "7", "<~still~>", false)),
    `a syntax turned off`,
  );
  assert(
    unchangedBody(await fake.decorate("discord:1:2", "d:5", "me", "^~mine~^", true)),
    `your own left alone`,
  );
  assert(!isEmpty(fake.called_with("ui.redecorate")));
  await fake.command("wiggle", {
    text: "hello",
    way: "up-down",
  });
  assert.deepEqual(fake.last("composer.insert"), {
    room: "discord:1:2",
    text: "^~hello~^",
  });
  fake.keep_drawings("wiggly-text");
  fake.assert_clean();
});
test("the_page_says_the_syntaxes_in_groups", async () => {
  const fake = await new Builder("wiggly-text").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "You can make text wiggle with the following syntaxes.") &&
      includes(page, "Syntaxes") &&
      includes(page, "Your own pair") &&
      includes(page, "custom_style") &&
      includes(page, "hide_delimiters"),
    `${page}`,
  );
  fake.keep_drawings("wiggly-text-page");
  fake.assert_clean();
});
