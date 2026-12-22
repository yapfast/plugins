import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";

test("mention_all_inserts_the_other_callers_in_the_open_draft", async () => {
  const room = "discord:1:2";
  const fake = await new Builder("voice-chat-utilities")
    .answer("account.me", () => ok({ id: "7" }))
    .answer("rooms.selected", () => ok({ id: room }))
    .answer("rooms.get", () => ok({ server: "1", voice: [{ id: "7" }, { id: "8" }, { id: "9" }] }))
    .start();
  await fake.menu("voice-tools-mention-all", "discord:1:3");
  assert.deepEqual(fake.called_with("rooms.get"), [{ room: "discord:1:3" }]);
  assert.deepEqual(fake.called_with("composer.insert"), [{ room, text: "<@8> <@9> " }]);
  fake.assert_clean();
});

test("move all uses the selected channel when it differs from the first choice", async () => {
  const fake = await new Builder("voice-chat-utilities")
    .answer("account.me", () => ok({ id: "7" }))
    .answer("rooms.get", () => ok({ server: "1", voice: [{ id: "8" }] }))
    .answer("rooms.list", () =>
      ok([
        { id: "discord:1:3", server: "1", name: "First", voice: [] },
        { id: "discord:1:4", server: "1", name: "Second", voice: [] },
      ]),
    )
    .answer("discord.moderate", () => ok({}))
    .start();
  await fake.menu("voice-tools-move-all", "discord:1:2");
  await fake.set_widget("dialog", "target", "Second", "");
  assert.equal(fake.called_with("discord.moderate").length, 0);
  await fake.click("dialog", "move_go", "");
  assert.deepEqual(
    fake.called_with("discord.moderate").map((request) => request.channel),
    ["4"],
  );
  fake.assert_clean();
});

test("throttles moderation across menu actions and reports each result separately", async () => {
  const room = "discord:1:2";
  const fake = await new Builder("voice-chat-utilities")
    .setting("wait_after", 1)
    .answer("account.me", () => ok({ id: "7" }))
    .answer("rooms.get", () => ok({ server: "discord:1", voice: [{ id: "7" }, { id: "8" }, { id: "9" }] }))
    .answer("discord.moderate", () => ok(true))
    .start();
  await fake.menu("voice-tools-mute-all", room);
  await fake.menu("voice-tools-unmute-all", room);
  assert.equal(fake.called_with("discord.moderate").length, 1);
  await fake.tick("next");
  assert.deepEqual(fake.toasts, ["Muted 2 people"]);
  await fake.tick("next");
  await fake.tick("next");
  assert.deepEqual(
    fake.called_with("discord.moderate").map(({ action, person }) => [action, person]),
    [
      ["mute", "8"],
      ["mute", "9"],
      ["unmute", "8"],
      ["unmute", "9"],
    ],
  );
  assert.deepEqual(fake.toasts, ["Muted 2 people", "Unmuted 2 people"]);
  fake.assert_clean();
});
