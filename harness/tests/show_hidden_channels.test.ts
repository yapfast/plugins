import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";

test("marks_the_hidden_room_in_the_selected_server", async () => {
  const room = "discord:1:9";
  const fake = await new Builder("show-hidden-channels")
    .setting("show_mode", "lock_right")
    .hidden_rooms([{ room, name: "Staff", kind: 0 }])
    .start();
  await fake.select_room("discord:1:2");
  assert.deepEqual(fake.called_with("rooms.hidden"), [{ server: "discord:1" }]);
  const mark = fake.last("ui.mark_row");
  assert.equal(mark.room, room);
  assert.equal(mark.badges[0].icon, "lock");
  fake.assert_clean();
});
