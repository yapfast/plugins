import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";

test("only_permanent_group_mutes_survive_a_restart", async () => {
  const room = "discord:@me:7";
  const fake = await new Builder("ignore-calls").start();
  await fake.menu("ignore-calls-temp", room);
  assert.deepEqual(fake.last("voice.ignore_call"), { room, ignore: true });
  assert.equal(fake.storage.rooms, undefined);
  await fake.menu("ignore-calls-temp", room);
  assert.deepEqual(fake.last("voice.ignore_call"), { room, ignore: false });
  await fake.menu("ignore-calls-perm", room);
  assert.deepEqual(fake.storage.rooms, [room]);
  fake.assert_clean();

  const again = await new Builder("ignore-calls").stored("rooms", fake.storage.rooms).start();
  assert.deepEqual(again.called_with("voice.ignore_call"), [{ room, ignore: true }]);
  await again.menu("ignore-calls-perm", room);
  assert.deepEqual(again.storage.rooms, []);
  assert.deepEqual(again.last("voice.ignore_call"), { room, ignore: false });
  again.assert_clean();
});
