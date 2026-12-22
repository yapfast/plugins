import { Builder, isEmpty, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Custom Commands with the real shapes: /tag posts to the room the command was typed
// in (the command carries it), and the inline prefix works on the draft as typed.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

test("a_tag_is_sent_to_the_room_it_was_typed_in_even_if_no_room_selected_was_seen", async () => {
  const fake = await new Builder("custom-commands")
    .setting("tags", [{ name: "hi", text: "Hello {{who=everyone}}! @Bob see <#1300000000000000002>", private: false }])
    .answer("rooms.selected", () => ok(real.room_view(real.room(real.GUILD, real.CHANNEL), "general")))
    .start();
  // Typed in a thread; the plugin only ever heard about another room.
  const thread = real.room(real.GUILD, real.THREAD);
  const outcome = await fake.command_in("tag", { name: "hi", args: "who=Ada" }, thread);
  assert.deepEqual(outcome, "none");
  // Posted to the room it was typed in, text exactly as saved (the host wires @Bob on send).
  assert.deepEqual(fake.last("messages.send"), { room: thread, body: "Hello Ada! @Bob see <#1300000000000000002>" });
});

test("a_private_tag_is_only_shown_and_a_public_one_goes_to_the_command_room", async () => {
  const fake = await new Builder("custom-commands")
    .setting("tags", [{ name: "hi", text: "yo", private: true }])
    .start();
  assert.deepEqual((await fake.command_in("tag", { name: "hi" }, room()))?.notice?.text, "yo");
  assert(isEmpty(fake.called_with("messages.send")));
  assert.deepEqual(await fake.command_in("tag", { name: "hi", private: false }, room()), "none");
  assert.deepEqual(fake.last("messages.send"), { room: room(), body: "yo" });
});

test("the_inline_prefix_expands_the_draft_as_typed", async () => {
  const fake = await new Builder("custom-commands")
    .setting("tags", [{ name: "shrug", text: "¯\\_(ツ)_/¯", private: false }])
    .setting("inline", ";;")
    .start();
  const out = await fake.hook("message_pre_send", real.pre_send(room(), "@Alice meh ;;shrug", real.MESSAGE));
  assert.deepEqual(out?.changed?.draft?.body, "@Alice meh ¯\\_(ツ)_/¯");
  assert.deepEqual(out?.changed?.draft?.reply_to, "d:1400000000000000001", `the reply stays`);
  await fake.change({ inline: "" });
  assert.deepEqual(await fake.hook("message_pre_send", real.pre_send(room(), "x ;;shrug", null)), "unchanged");
});
