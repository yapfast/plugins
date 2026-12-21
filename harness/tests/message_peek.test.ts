import { Builder, asString, must, ok, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
import { ALICE, DM_CHANNEL } from "../src/real";
// Message Peek in the helper: a DM's last message (asked at start, then as it arrives) becomes the words under its name and
// a how-long-ago badge (ui.mark_row line + badge); muted DMs and old messages follow their switches.
function dm() {
  return `discord:@me:${DM_CHANNEL}`;
}

function builder(muted) {
  const room = dm();
  const at = real.AT;
  return new Builder("message-peek")
    .answer("rooms.list", () =>
      ok([
        { id: room, name: "Ann", dm: true, muted: muted },
        { id: "discord:1:2", name: "general" },
      ]),
    )
    .answer("messages.history", () =>
      ok([
        {
          id: "d:5",
          body: "see you at 8",
          at: at,
          author: { id: ALICE, name: "Ann", display_name: "Ann", own: false },
        },
      ]),
    );
}

function makeMark(fake: Fake) {
  return fake.called_with("ui.mark_row").findLast((mark) => Bun.deepEquals(mark?.room, dm()));
}

test("the_last_message_asked_at_start_is_the_line_with_its_age", async () => {
  const fake = await builder(false).start();
  assert.deepEqual(fake.last("messages.history").limit, 1);
  const mark = must(makeMark(fake), "the DM is marked");
  assert.deepEqual(mark?.line, "Ann: see you at 8", `${mark}`);
  const matchedText = asString(mark?.badges?.[0]?.text);
  assert(
    matchedText != null &&
      (matchedText.endsWith("m") ||
        matchedText.endsWith("h") ||
        matchedText.endsWith("d") ||
        matchedText.endsWith("mo") ||
        matchedText.endsWith("y")),
    `${mark}`,
  );
  assert(
    fake.called_with("ui.mark_row").every((m) => !Bun.deepEquals(m.room, "discord:1:2")),
    `a channel is not a DM`,
  );
  fake.keep_drawings("message-peek");
  fake.assert_clean();
});

test("a_new_message_replaces_the_line_and_your_own_says_you", async () => {
  const fake = await builder(false).setting("fetch", false).start();
  assert(makeMark(fake) == null, `nothing known yet`);
  const room = dm();
  const view = real.message(room, real.MESSAGE, ALICE, "Ann", [real.Text("on my way")]);
  view.at = real.AT;
  await fake.event("message_create", room, ALICE, false, structuredClone(view));
  assert.deepEqual(must(makeMark(fake)).line, "Ann: on my way");
  view.author.own = true;
  await fake.event("message_create", room, ALICE, true, view);
  assert.deepEqual(must(makeMark(fake)).line, "You: on my way");
  fake.keep_drawings("message-peek");
  fake.assert_clean();
});

test("muted_dms_and_the_switches_leave_things_off", async () => {
  let fake = await builder(true).setting("hide_muted", true).start();
  assert(makeMark(fake) == null);
  fake = await builder(false).setting("preview", false).start();
  assert(must(makeMark(fake)).line == null);
  fake = await builder(false).setting("time", false).start();
  assert(must(makeMark(fake)).badges == null);
});

test("a_deleted_last_message_takes_the_line_away", async () => {
  const fake = await builder(false).start();
  const room = dm();
  await fake.event("message_delete", room, null, false, { id: "d:5", room: room });
  assert(
    fake.called_with("ui.clear_rows").some((call) => Bun.deepEquals(call.room, room)),
    `${inspect(fake.methods())}`,
  );
});
