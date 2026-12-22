import { Builder, asString, includes, isEmpty, must, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Text Replace in the real helper: its rules change a draft on its way out
// and an edit, leave code alone, and its command shows a dry run.
function rules() {
  return [
    { find: "teh", replace: "the", regex: false, case: false, word: true, only_if: "", on: true },
    { find: "(\\d+)c\\b", replace: "${1}°C", regex: true, case: false, word: false, only_if: "", on: true },
    { find: "x", replace: "y", regex: false, case: false, word: false, only_if: "", on: false },
  ];
}

test("a_draft_is_sent_with_the_rules_applied", async () => {
  const fake = await new Builder("text-replace").setting("rules", rules()).start();
  const outcome = await fake.send("discord:1:2", "teh weather is 20c, see `teh` x");
  assert.deepEqual(outcome?.changed?.draft?.body, "the weather is 20°C, see `teh` x", `${outcome}`);
  assert.deepEqual(await fake.send("discord:1:2", "nothing to do"), "unchanged");
  fake.assert_clean();
});

test("edits_follow_their_switch_and_dms_theirs", async () => {
  const fake = await new Builder("text-replace")
    .setting("rules", rules())
    .setting("edits", false)
    .setting("skip_dms", true)
    .start();
  const edit = await fake.hook("message_pre_edit", {
    draft: { room: "discord:1:2", body: "teh", attachments: [] },
  });
  assert.deepEqual(edit, "unchanged");
  assert.deepEqual(await fake.send("discord:@me:3", "teh"), "unchanged");
  assert.deepEqual((await fake.send("discord:1:2", "teh"))?.changed?.draft?.body, "the");
});

test("the_command_is_a_dry_run", async () => {
  const fake = await new Builder("text-replace").setting("rules", rules()).start();
  const outcome = await fake.command("replace-test", { text: "teh end" });
  assert.deepEqual(outcome?.notice?.text, "Would send: the end");
  assert(isEmpty(fake.called_with("messages.send")));
});

test("the_page_tests_rules_and_exports_them", async () => {
  const fake = await new Builder("text-replace")
    .setting("rules", rules())
    .answer("files.save", () => ok({ saved: true, name: "textreplace-rules.json" }))
    .start();
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Test rules") && !includes(page, "Result"), `no result before a test: ${page}`);
  await fake.set_widget("settings.page", "test", "teh 5c", "");
  assert(
    includes(stringify(fake.slots["settings.page"]), "the 5°C") &&
      includes(stringify(fake.slots["settings.page"]), "Result"),
    `${fake.slots["settings.page"]}`,
  );
  await fake.click("settings.page", "export", "");
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, "textreplace-rules.json");
  assert(includes(must(asString(saved.text)), '"stringRules"'));
  assert.deepEqual(must(fake.toasts.at(-1)), "Exported your rules");
  fake.keep_drawings("text-replace");
  fake.assert_clean();
});

test("regex rules match whole Unicode characters and saved named groups", async () => {
  const fake = await new Builder("text-replace").start();
  for (const [find, replace, input, expected] of [
    ["[😀😃]", ":)", "launch 🚀 ok 😀", "launch 🚀 ok :)"],
    ["(.)", "$1 ", "👍", "👍 "],
    ["^.$", "yes", "👍", "yes"],
    ["(?s)(?P<whole>a.b)", "[${whole}]", "a\nb", "[a\nb]"],
  ]) {
    await fake.change({ rules: [{ ...rules()[1], find, replace }] });
    assert.equal((await fake.send("discord:1:2", input))?.changed?.draft?.body, expected);
  }
  fake.assert_clean();
});

test("broken or nested rules are identified before sending", async () => {
  const fake = await new Builder("text-replace")
    .setting(
      "rules",
      ["(", "(a+)+$", "(\\w+\\s?)*$"].map((find) => ({ ...rules()[1], find })),
    )
    .start();
  const page = words(fake.slots["settings.page"]);
  for (const id of [1, 2, 3]) assert(page.includes("Rule " + id + " is skipped"), page);
  assert.equal(await fake.send("discord:1:2", "aaaaa!"), "unchanged");
  fake.assert_clean();
});
