import { Builder, asArray, must, size, test } from "../src/helpers";
import assert from "node:assert/strict";
// Message Colors in the helper: colour codes drawn in their own colour.
test("colour_codes_are_coloured_in_the_text", async () => {
  const fake = await new Builder("message-colors").start();
  const answer = await fake.decorate("discord:1:2", "d:1", "9", "try #FF0042 or rgb(0, 128, 255)", false);
  const marks = must(asArray(answer?.marks), "marks");
  assert.deepEqual(size(marks), 2, `${answer}`);
  assert.deepEqual(marks[0], { text: "#FF0042", style: "colour", colour: "#ff0042" });
  assert.deepEqual(marks[1], { text: "rgb(0, 128, 255)", style: "colour", colour: "#0080ff" });
  assert(answer?.tree == null, `no card under it: ${answer}`);
  assert((await fake.decorate("discord:1:2", "d:2", "9", "nothing here, issue #123", false))?.marks == null);
  fake.assert_clean();
});

test("render_types", async () => {
  const fake = await new Builder("message-colors").setting("render", "background").start();
  const answer = await fake.decorate("discord:1:2", "d:1", "9", "#fc0 and #FF0042", false);
  assert.deepEqual(answer?.marks?.[0], { text: "#fc0", style: "colour", colour: "#1e1f22", background: "#ffcc00" });
  assert.deepEqual(answer?.marks?.[1]?.colour, "#ffffff", `${answer}`);
  await fake.change({ render: "block" });
  const card = await fake.decorate("discord:1:2", "d:2", "9", "#fc0 and #FF0042", false);
  const cells = must(asArray(card?.tree?.rows?.[0]?.cells), "cells");
  assert.deepEqual(cells[0], { kind: "swatch", colour: "#ffcc00", text: "#fc0" });
  assert(card?.marks == null, `${card}`);
  fake.assert_clean();
});

test("settings_narrow_what_counts", async () => {
  const fake = await new Builder("message-colors").setting("forms", "long").setting("mine", false).start();
  assert((await fake.decorate("discord:1:2", "d:1", "9", "#abc rgb(1,2,3)", false))?.marks == null);
  assert((await fake.decorate("discord:1:2", "d:2", "9", "#aabbcc", true))?.marks == null);
  assert((await fake.decorate("discord:1:2", "d:3", "9", "#aabbcc", false))?.marks != null);
});

test("short_hex_codes_can_be_left_out", async () => {
  const fake = await new Builder("message-colors").start();
  assert((await fake.decorate("discord:1:2", "d:1", "9", "#39f", false))?.marks != null, `on by default`);
  await fake.change({ short_hex: false });
  assert((await fake.decorate("discord:1:2", "d:2", "9", "#39f", false))?.marks == null);
  assert((await fake.decorate("discord:1:2", "d:3", "9", "#3399ff", false))?.marks != null);
  fake.assert_clean();
});

test("drawn_for_the_screenshots", async () => {
  const fake = await new Builder("message-colors").start();
  const answer = await fake.decorate(
    "discord:1:2",
    "d:1",
    "9",
    "palette: #FF0042, #39f, rgb(0, 128, 255), hsl(140, 60%, 45%) and #1e1e2eaa",
    false,
  );
  assert.deepEqual(size(must(asArray(answer?.marks))), 5, `${answer}`);
  // The other two render types, each on a row of its own.
  await fake.change({ render: "background" });
  await fake.decorate(
    "discord:1:2",
    "d:2",
    "9",
    "background: #FF0042, rgb(0, 128, 255), hsl(140, 60%, 45%), #fc0",
    false,
  );
  await fake.change({ render: "block" });
  await fake.decorate("discord:1:2", "d:3", "9", "block: #FF0042, rgb(0, 128, 255), hsl(140, 60%, 45%), #fc0", false);
  fake.assert_clean();
  fake.keep_drawings("message-colors");
});
