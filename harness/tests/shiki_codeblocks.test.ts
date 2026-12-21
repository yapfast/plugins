import { Builder, asArray, asString, includes, must, test } from "../src/helpers";
import assert from "node:assert/strict";
// Shiki Codeblocks in the helper: a block is answered with spans that spell
// it, coloured by language, and a skipped language stays plain.
function spelled(spans) {
  return must(asArray(spans))
    .map((s) => must(asString(s.text)))
    .join("");
}

test("blocks_are_coloured_and_spelled_exactly", async () => {
  const fake = await new Builder("shiki-codeblocks").start();
  const text = 'fn main() {\n    let s = "hi"; // greet\n    println!("{s} {}", 42);\n}';
  const spans = await fake.code_block("rust", text);
  assert.deepEqual(spelled(spans), text);
  const tones = must(asArray(spans)).map((s) => must(asString(s.tone)));
  for (const tone of ["keyword", "function", "string", "comment", "number"]) {
    assert(includes(tones, tone), `${tone} in ${spans}`);
  }
  const py = "def f():\n    return None  # nothing";
  assert.deepEqual(spelled(await fake.code_block("py", py)), py);
  const guessed = await fake.code_block(null, "int x = 1; /* c */");
  assert(Array.isArray(guessed));
  assert.deepEqual(await fake.code_block("txt", "plain words"), null);
  assert.deepEqual(await fake.code_block("ansi", "\u{1b}[31mred"), null, `Equicord's default: ansi stays Yapfast's`);
  // The rich fixture's block, for the screenshot.
  const fixture =
    "fn load(path: &Path) -> Result<Theme, Error> {\n    let text = std::fs::read_to_string(path)?;\n    // this clones the whole map every frame\n    let theme: Theme = serde_json::from_str(&text)?;\n    Ok(theme.clone())\n}";
  fake.answers_kept.length = 0;
  assert.deepEqual(spelled(await fake.code_block("rust", fixture)), fixture);
  fake.keep_drawings("shiki-codeblocks");
  fake.assert_clean();
});

test("types_can_take_another_tone", async () => {
  const fake = await new Builder("shiki-codeblocks").start();
  const tone_of = (spans, word) => {
    const value = must(asArray(spans)).find((s) => s.text === word);
    return value == null ? null : structuredClone(value.tone);
  };
  let spans = await fake.code_block("rust", "let x: Theme = 1;");
  assert.deepEqual(tone_of(spans, "Theme"), "type", `${spans}`);
  await fake.change({ types_as: "function" });
  spans = await fake.code_block("rust", "let y: Theme = 1;");
  assert.deepEqual(tone_of(spans, "Theme"), "function", `${spans}`);
});

test("guessing_can_be_turned_off", async () => {
  const fake = await new Builder("shiki-codeblocks").setting("guess", false).start();
  assert.deepEqual(await fake.code_block(null, "int x = 1;"), null);
  assert(Array.isArray(await fake.code_block("c", "int x = 1;")));
});
