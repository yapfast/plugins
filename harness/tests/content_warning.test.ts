import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  ok,
  pending,
  size,
  unchangedBody,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Content Warning in the helper: trigger words are covered with spoiler
// marks, the page picks where it works, and the tester shows what is covered.
function rooms() {
  return [
    { id: "discord:10:11", name: "general", network: "discord", server: "10" },
    { id: "discord:20:21", name: "memes", network: "discord", server: "20" },
    { id: "discord:@me:30", name: "Ada", network: "discord", dm: true },
  ];
}
test("trigger_words_are_covered_until_clicked", async () => {
  const fake = await new Builder("content-warning")
    .setting("words", [
      {
        word: "spider",
      },
      {
        word: "gore",
      },
    ])
    .answer("rooms.list", () => ok(rooms()))
    .answer("servers.list", () => pending("later"))
    .start();
  const covered = await fake.decorate("discord:10:11", "d:1", "7", "a big Spider and some gore", false);
  assert.deepEqual(covered.marks, [
    {
      text: "Spider",
      style: "spoiler",
    },
    {
      text: "gore",
      style: "spoiler",
    },
  ]);
  assert.deepEqual(covered.annotation?.tone, "warning");
  assert.deepEqual(covered.blur_media, true);
  assert(unchangedBody(await fake.decorate("discord:10:11", "d:2", "7", "nothing to see", false)));
  await fake.change({
    notice: "words",
    blur_media: false,
  });
  const named = await fake.decorate("discord:10:11", "d:3", "7", "gore", false);
  assert.deepEqual(named.annotation?.text, "Covered: gore");
  assert((named.blur_media ?? false) === false);
  // Back to the default (pictures covered too), so the kept rows show it.
  await fake.change({
    blur_media: true,
  });
  assert(!isEmpty(fake.called_with("ui.redecorate")), `a changed setting asks again`);
  await fake.change({
    own: false,
  });
  assert(
    unchangedBody(await fake.decorate("discord:10:11", "d:4", "me", "gore", true)),
    `your own are left alone`,
  );
  // The pickers offer the sidebar's channels and servers, a server named
  // by one of its channels until servers.list answers, which redraws the
  // page and doesn't ask again.
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"#general"') &&
      includes(page, "Server with #general") &&
      includes(page, "#memes") &&
      includes(page, "Ada"),
    `${page}`,
  );
  await fake.finish(
    "servers.list",
    ok([
      {
        id: "10",
        name: "Fox Den",
        muted: false,
      },
    ]),
  );
  assert.deepEqual(size(fake.called_with("servers.list")), 1, `a late answer doesn't ask again`);
  page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "#general · Fox Den") &&
      includes(page, '"Fox Den"') &&
      includes(page, "Server with #memes"),
    `${page}`,
  );
  assert(
    includes(page, "Matching") &&
      includes(page, "What is covered") &&
      includes(page, '["regex","whole_word","case"]'),
    `sections: ${page}`,
  );
  // Only a listed channel now.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert(unchangedBody(await fake.decorate("discord:10:11", "d:5", "7", "gore", false)), `nothing is listed`);
  await fake.set_widget("settings.page", "scope.pick.channels", "#general · Fox Den", "");
  await fake.click("settings.page", "scope.add.channels", "");
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.id, "discord:10:11");
  assert(!unchangedBody(await fake.decorate("discord:10:11", "d:6", "7", "gore", false)));
  assert(unchangedBody(await fake.decorate("discord:20:21", "d:7", "7", "gore", false)), `another channel`);
  await fake.change({
    cover: "message",
  });
  const whole = await fake.decorate("discord:10:11", "d:8", "7", "the **gore** was bad", false);
  const marks = must(asArray(whole.marks)).map((m) => must(asString(m.text)));
  assert.deepEqual(marks, ["was bad", "gore", "the"]);
  await fake.set_widget("settings.page", "probe", "no spiders here", "");
  page = words(fake.slots["settings.page"]);
  assert(includes(page, "Would be covered") && includes(page, "spider"), `${page}`);
  fake.keep_drawings("content-warning");
  fake.assert_clean();
});
test("a_bad_pattern_says_why_and_the_rest_still_work", async () => {
  const fake = await new Builder("content-warning")
    .setting("regex", true)
    .setting("words", [{ word: "(" }, { word: "blood(y)?" }])
    .answer("rooms.list", () => ok(rooms()))
    .start();
  const covered = await fake.decorate("discord:10:11", "d:1", "7", "bloody", false);
  assert.deepEqual(covered.marks?.[0]?.text, "bloody");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Works") && includes(page, "blood(y)?"), `${page}`);
  fake.assert_clean();
});
