import * as real from "./real";
import { test } from "bun:test";
import assert from "node:assert/strict";
const PARTS = [
  real.Text("hi "),
  { kind: "User", id: real.BOB, name: "Bob" },
  real.Text(" in "),
  { kind: "Channel", id: real.CHANNEL, name: "general" },
  { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  { kind: "Time", unix: 1_767_225_600, style: "R", shown: "1 Jan 2026" },
];
test("each_path_writes_the_message_its_own_way", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const live = real.message(room, real.MESSAGE, real.ALICE, "Alice", PARTS);
  assert.deepEqual(live["id"], "d:1400000000000000001");
  assert.deepEqual(live["author"]["id"], real.ALICE);
  assert.deepEqual(live["body"], "hi @Bob in #general:wave:1 Jan 2026");
  assert.deepEqual(live["body_raw"], `hi <@${real.BOB}> in <#${real.CHANNEL}><:wave:${real.EMOJI}><t:1767225600:R>`);
  const shown = real.timeline_message(room, real.message_id(real.MESSAGE), real.ALICE, "Alice", PARTS);
  assert.deepEqual(shown["author"]["id"], real.ALICE);
  assert.deepEqual(shown["body"], "hi @Bob in #general:wave:1 Jan 2026");
  assert.deepEqual(shown["body_raw"], `hi <@${real.BOB}> in <#${real.CHANNEL}><:wave:${real.EMOJI}>1 Jan 2026`);
  const request = real.decorate_request(room, real.MESSAGE, real.ALICE, "Alice", PARTS);
  assert.deepEqual([String(request["author"]), String(request["author_name"])], [real.ALICE, "Alice"]);
});

test("ids_and_targets", async () => {
  assert.deepEqual(real.dm_room(real.DM_CHANNEL), "discord:@me:1300000000000000004");
  assert.deepEqual(real.room_view(real.dm_room(real.DM_CHANNEL), "Bob")["server"], null);
  assert.deepEqual(real.room_view(real.room(real.GUILD, real.THREAD), "t")["server"], real.GUILD);
  assert.deepEqual(real.menu_server(real.GUILD), real.GUILD);
  assert.deepEqual(real.menu_role(real.GUILD, real.ROLE), `${real.GUILD}:${real.ROLE}`);
  assert.deepEqual(real.menu_image(real.message_id(real.MESSAGE), 0), "d:1400000000000000001:0");
  assert.deepEqual(real.reaction(real.MESSAGE, "wave", real.EMOJI, real.BOB)["emoji"], `wave:${real.EMOJI}`);
});
