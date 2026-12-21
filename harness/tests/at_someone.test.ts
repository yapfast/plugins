import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
// At Someone in the helper: @someone becomes a mention of someone who spoke.
function message(id, author, bot, own) {
  return { id: id, room: "discord:1:2", body: "hi", at: 1, author: { id: author, name: "n", bot: bot, own: own } };
}

test("someone_is_picked_from_who_spoke", async () => {
  const fake = await new Builder("at-someone")
    .answer("messages.history", () =>
      ok([
        message("1", "111111111111111111", false, false),
        message("2", "999", true, false),
        message("3", "888", false, true),
      ]),
    )
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  const out = await fake.send("discord:1:2", "hello @someone, and @someonelse");
  assert.deepEqual(out?.changed?.draft?.body, "hello <@111111111111111111>, and @someonelse", `${out}`);
  assert.deepEqual(await fake.send("discord:1:2", "no trigger"), "unchanged");
  assert.deepEqual(await fake.send("discord:1:99", "@someone"), "unchanged", `nobody known there`);
  await fake.event(
    "message_create",
    "discord:1:99",
    "5",
    false,
    (() => {
      const m = message("4", "5", false, false);
      m.room = "discord:1:99";
      return m;
    })(),
  );
  assert.deepEqual((await fake.send("discord:1:99", "@someone"))?.changed?.draft?.body, "<@5>");
  fake.assert_clean();
});
