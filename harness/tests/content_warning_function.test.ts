import { Builder, asArray, asString, includes, isEmpty, mapValue, must, noneOr, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Content Warning against the rendered body the real host decorates with:
// the marks name text that is really in the row, and the settings switch what is covered.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

function marks(answer) {
  return mapValue(asArray(answer?.marks), (m) => m.map((m) => must(asString(m.text)))) ?? [];
}

// The decorate request's `body` is the TIMELINE body: `@Bob`, `:wave:`, date text.
function makeBody() {
  return real.shown_text([
    real.Text("look at this gore "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" https://example.com/x "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "1 Jan 2026" },
  ]);
}

test("words_in_the_rendered_body_are_covered_and_no_id_shape_is_marked", async () => {
  let fake = await new Builder("content-warning").setting("words", [{ word: "gore" }, { word: "wave" }]).start();
  const body = makeBody();
  const answer = await fake.decorate(room(), real.message_id(real.MESSAGE), "Alice", body, false);
  const covered = marks(answer);
  assert(!isEmpty(covered), `${answer}`);
  for (const text of covered) {
    assert(includes(body, asString(text)), `a mark names text that is in the row: ${text}`);
    assert(!includes(text, "discord:") && !includes(text, "d:") && !includes(text, "<@"), `${text}`);
  }
  assert(includes(covered, "gore"));
  // A trigger word that is only inside a raw token isn't in the rendered body: not covered.
  fake = await new Builder("content-warning").setting("words", [{ word: "1206166457415639042" }]).start();
  assert(isEmpty(marks(await fake.decorate(room(), "d:1", "Alice", body, false))), `ids are not in the rendered body`);
});

test("the_settings_change_what_is_covered", async () => {
  const fake = await new Builder("content-warning").setting("words", [{ word: "gore" }]).start();
  const body = makeBody();
  // Notice says what, the whole message mode covers plain runs, links and mentions stay.
  await fake.change({ notice: "words", cover: "message", blur_media: false });
  const answer = await fake.decorate(room(), "d:1", "Alice", body, false);
  assert.deepEqual(answer?.annotation?.text, "Covered: gore");
  assert(noneOr(answer?.blur_media, (b) => b === false));
  assert(
    marks(answer).every((text) => !includes(text, "https://")),
    `${answer}`,
  );
  // Case sensitive + whole word make "Gore" not match "gore"; regex mode takes a pattern.
  await fake.change({ cover: "words", case: true, whole_word: true });
  assert(isEmpty(marks(await fake.decorate(room(), "d:2", "Alice", "GORE", false))));
  await fake.change({ case: false, regex: true, words: [{ word: "go+re" }] });
  assert.deepEqual(marks(await fake.decorate(room(), "d:3", "Alice", "a gooore b", false)), ["gooore"]);
  // Own messages: only when asked.
  await fake.change({ own: false });
  assert(isEmpty(marks(await fake.decorate(room(), "d:4", "Me", "gore", true))));
  await fake.change({ own: true });
  assert(!isEmpty(marks(await fake.decorate(room(), "d:5", "Me", "gore", true))));
  fake.assert_clean();
});
