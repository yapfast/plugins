import {
  Builder,
  asArray,
  asString,
  includes,
  isEmpty,
  must,
  range,
  size,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Markdown Tables in the helper: a table in the text is drawn as a table.
const TABLE = "see this\n| Name | Qty |\n|---|---:|\n| apples | 3 |\n| pears | 5 |";
const SOURCE = "| Name | Qty |\n|---|---:|\n| apples | 3 |\n| pears | 5 |";
function rows(card) {
  return asArray(card?.tree?.rows) ?? (() => assert.fail(`no tree: ${card}`))();
}

test("a_table_becomes_a_table_widget_and_its_text_goes", async () => {
  const fake = await new Builder("markdown-tables").start();
  const card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  const table = rows(card)[0]?.cells?.[0];
  assert.deepEqual(table.kind, "table", `${card}`);
  // The header is the first row, in bold, as the original's.
  const matchedValue = asArray(table.header);
  assert(matchedValue == null || isEmpty(matchedValue), `${table}`);
  assert.deepEqual(table.table, [
    ["**Name**", "**Qty**"],
    ["apples", "3"],
    ["pears", "5"],
  ]);
  // The pipes text is shown as nothing (with the line break before it, as it ends the message): "see this" stays.
  assert.deepEqual(card?.replace, [{ from: `\n${SOURCE}`, to: "" }], `${card}`);
  await fake.change({ markdown: false });
  const plain = await fake.decorate("discord:1:2", "d:3", "9", TABLE, false);
  assert.deepEqual(rows(plain)[0]?.cells?.[0]?.header, ["Name", "Qty"], `no Markdown: the widget's own header`);
  assert((await fake.decorate("discord:1:2", "d:2", "9", "just | a pipe", false)) == null);
  fake.assert_clean();
});

test("the_text_of_a_table_in_the_middle_takes_its_line_break", async () => {
  const fake = await new Builder("markdown-tables").start();
  let card = await fake.decorate("discord:1:2", "d:1", "9", `before\n${SOURCE}\nafter`, false);
  assert.deepEqual(card?.replace?.[0]?.from, `${SOURCE}\n`, `${card}`);
  card = await fake.decorate("discord:1:2", "d:2", "9", `${SOURCE}\nafter`, false);
  assert.deepEqual(card?.replace?.[0]?.from, `${SOURCE}\n`, `${card}`);
});

test("the_text_can_stay_above_the_table", async () => {
  const fake = await new Builder("markdown-tables").setting("hide_source", false).start();
  const card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert(card?.replace == null, `${card}`);
  assert.deepEqual(rows(card)[0]?.cells?.[0]?.kind, "table");
});

test("aligned_text_replaces_the_table_in_place", async () => {
  const fake = await new Builder("markdown-tables").setting("style", "text").start();
  const card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert(card?.tree == null, `no widget, no toggle: ${card}`);
  assert.deepEqual(card?.replace?.[0]?.from, SOURCE);
  assert.deepEqual(
    card?.replace?.[0]?.to,
    "```\n| Name   | Qty |\n|--------|-----|\n| apples |   3 |\n| pears  |   5 |\n```",
  );
  await fake.change({ rows: 1, max_cell: 8 });
  const cut = await fake.decorate(
    "discord:1:2",
    "d:2",
    "9",
    "| Name | Qty |\n|---|---|\n| a very long cell | 1 |\n| b | 2 |",
    false,
  );
  const text = must(asString(cut.replace?.[0]?.to));
  assert(includes(text, "a very …") && includes(text, "… 1 more rows"), `${text}`);
  fake.assert_clean();
});

test("long_tables_are_cut_and_say_so", async () => {
  let body = "| n | v |\n|---|---|\n";
  for (const i of range(0, 30)) {
    body += `| r${i} | ${i} |\n`;
  }
  const fake = await new Builder("markdown-tables").setting("rows", 5).setting("mine", false).start();
  const card = await fake.decorate("discord:1:2", "d:1", "9", body, false);
  assert.deepEqual(size(must(asArray(rows(card)[0]?.cells?.[0]?.table))), 6, `the header and 5 rows`);
  assert(includes(words(card?.tree), "25 more rows not drawn"));
  // 500-character pieces, the first one's words shown as nothing.
  assert(
    must(asArray(card?.replace)).every((s) => Array.from(must(asString(s.from))).length <= 500 && s.to === ""),
    `${card}`,
  );
  assert((await fake.decorate("discord:1:2", "d:2", "9", TABLE, true)) == null);
});

test("code_blocks_and_one_table_too_wide_to_take_away_stay_as_they_are", async () => {
  const fake = await new Builder("markdown-tables").start();
  assert((await fake.decorate("discord:1:2", "d:1", "9", `\`\`\`\n${SOURCE}\n\`\`\``, false)) == null);
  const wide = `| a | b |\n|---|---|\n| ${"x".repeat(520)} | 1 |`;
  const card = await fake.decorate("discord:1:2", "d:2", "9", wide, false);
  assert(card?.replace == null, `a line over 500 characters can't be found: ${card}`);
  assert.deepEqual(rows(card)[0]?.cells?.[0]?.kind, "table");
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("markdown-tables").start();
  const body =
    "the plan\n| Who | Task | When | Notes |\n|---|---|---|---|\n| Ada | **Design** the new settings page | Monday | waiting on the copy from Bob, who is away |\n| Bob | Copy | Tuesday | `draft.md` |\n| Cy | Review | Friday | ~~maybe~~ yes |";
  const card = await fake.decorate("discord:1:2", "d:1", "9", body, false);
  assert.deepEqual(rows(card)[0]?.cells?.[0]?.kind, "table", `${card}`);
  fake.assert_clean();
  fake.keep_drawings("markdown-tables");
});

test("the_table_raw_toggle_when_not_hidden", async () => {
  const fake = await new Builder("markdown-tables").start();
  let card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert.deepEqual(rows(card)[0]?.cells?.[0]?.kind, "table", `hidden by default, as the original`);
  await fake.change({ hide_toggle: false });
  card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert.deepEqual(rows(card)[0]?.cells?.[0], {
    kind: "segmented",
    id: "view",
    options: ["Table", "Raw"],
    value: "Table",
  });
  assert.deepEqual(rows(card)[1]?.cells?.[0]?.kind, "table");
  await fake.set_widget("message", "view", "Raw", "d:1");
  assert(!isEmpty(fake.called_with("ui.redecorate")));
  card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert.deepEqual(size(rows(card)), 1, `Raw: only the toggle; ${card}`);
  assert.deepEqual(rows(card)[0]?.cells?.[0]?.value, "Raw");
  // The table's own text, as markdown code, is the original's Raw.
  assert.deepEqual(card?.replace, [{ from: SOURCE, to: `\`\`\`markdown\n${SOURCE}\n\`\`\`` }], `${card}`);
  const other = await fake.decorate("discord:1:2", "d:2", "9", TABLE, false);
  assert.deepEqual(rows(other)[1]?.cells?.[0]?.kind, "table", `another message keeps its table`);
  await fake.set_widget("message", "view", "Table", "d:1");
  assert.deepEqual(rows(await fake.decorate("discord:1:2", "d:1", "9", TABLE, false))[1]?.cells?.[0]?.kind, "table");
  fake.keep_drawings("markdown-tables-toggle");
  fake.assert_clean();
});

test("the_toggle_works_for_aligned_text_too", async () => {
  const fake = await new Builder("markdown-tables").setting("style", "text").setting("hide_toggle", false).start();
  let card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert.deepEqual(size(rows(card)), 1);
  assert(must(asString(card?.replace?.[0]?.to)).startsWith("```\n| Name"));
  await fake.set_widget("message", "view", "Raw", "d:1");
  card = await fake.decorate("discord:1:2", "d:1", "9", TABLE, false);
  assert(must(asString(card?.replace?.[0]?.to)).startsWith("```markdown\n"));
});
