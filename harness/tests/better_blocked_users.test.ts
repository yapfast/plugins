import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// better-blocked-users in the real plugin helper: starts clean with its settings read.
test("starts_clean", async () => {
  const fake = await new Builder("better-blocked-users").start();
  fake.assert_clean();
});

// A run of blocked people's rows: the first keeps its place (and, once the run is known, says how many more hide),
// the rows after it are hidden whole; a row of someone else, or the first row kept, is left alone.
test("a_run_of_blocked_rows_folds_into_its_first", async () => {
  const fake = await new Builder("better-blocked-users")
    .answer("people.blocked", () =>
      ok([
        { id: "66", name: "Troll", username: "troll" },
        { id: "67", name: "Spam", username: "spam" },
      ]),
    )
    .start();
  const row = (message, author, previous, previous_author) => {
    return {
      room: "discord:1:2",
      message: message,
      author: author,
      author_name: author,
      body: "x",
      body_raw: "x",
      own: false,
      pinned: false,
      stickers: [],
      previous_message: previous,
      previous_author: previous_author,
      first_of_group: previous_author !== author,
    };
  };
  await fake.settle();
  assert((await fake.decorate_request(row("d:10", "66", "", ""))) == null, `the first row kept: nothing above it`);
  assert((await fake.decorate_request(row("d:11", "5", "d:10", "66"))) == null, `someone else's row`);
  assert(
    (await fake.decorate_request(row("d:12", "66", "d:11", "5"))) == null,
    `a blocked row after someone else's: the run's first, nothing to say yet`,
  );
  assert.deepEqual(
    (await fake.decorate_request(row("d:13", "67", "d:12", "66")))?.hide,
    true,
    `a blocked row after a blocked row hides whole`,
  );
  assert.deepEqual((await fake.decorate_request(row("d:14", "66", "d:13", "67")))?.hide, true);
  await fake.tick("regroup");
  const head = await fake.decorate_request(row("d:12", "66", "d:11", "5"));
  assert.deepEqual(head.annotation?.text, "and 2 more blocked messages");
  fake.assert_clean();
  const off = await new Builder("better-blocked-users")
    .setting("group_messages", false)
    .answer("people.blocked", () =>
      ok([
        { id: "66", name: "Troll", username: "troll" },
        { id: "67", name: "Spam", username: "spam" },
      ]),
    )
    .start();
  assert((await off.decorate_request(row("d:13", "67", "d:12", "66"))) == null, `off: every row as Yapfast shows it`);
  off.assert_clean();
});
