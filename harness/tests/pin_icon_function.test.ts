import { Builder, includes, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Pin Icon, function pass: with real room ids (`discord:<guild>:<channel>`, DMs `@me`) a
// pinned row gets the pin only where the stored scope (bare guild / full room id) allows,
// and the author is a display name that is never used as an id.
function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

test("pinned_rows_get_a_pin_unpinned_do_not", async () => {
  const fake = await new Builder("pin-icon").start();
  const pin = await fake.decorate_row(room(), "d:1400000000000000001", "Alice", "hi", false, true, []);
  assert.deepEqual(pin.author?.[0]?.icon, "pin", `${pin}`);
  assert((await fake.decorate_row(room(), "d:2", "Alice", "hi", false, false, [])) == null);
  // Direct messages count too (no guild to match, scope "everywhere").
  const dm = real.dm_room(real.DM_CHANNEL);
  assert((await fake.decorate_row(dm, "d:3", "Alice", "hi", false, true, []))?.author != null);
  fake.assert_clean();
});

test("scope_lists_use_the_bare_guild_and_the_room_id", async () => {
  const scope = { allow: true, servers: [{ id: real.GUILD, name: "S" }], channels: [] };
  let fake = await new Builder("pin-icon").stored("scope", scope).start();
  assert(
    (await fake.decorate_row(room(), "d:1", "Alice", "", false, true, []))?.author != null,
    `the listed server's room`,
  );
  assert(
    (await fake.decorate_row(real.room("1300000000000000099", "5"), "d:2", "Alice", "", false, true, [])) == null,
    `another server`,
  );
  assert(
    (await fake.decorate_row(real.dm_room(real.DM_CHANNEL), "d:3", "Alice", "", false, true, [])) == null,
    `a DM is not in a listed server`,
  );
  const channel = { allow: false, servers: [], channels: [{ id: room(), name: "general" }] };
  fake = await new Builder("pin-icon").stored("scope", channel).start();
  assert((await fake.decorate_row(room(), "d:1", "Alice", "", false, true, [])) == null, `listed channel is left out`);
  assert(
    (await fake.decorate_row(real.room(real.GUILD, real.THREAD), "d:2", "Alice", "", false, true, []))?.author != null,
  );
});

test("settings_change_the_pin", async () => {
  const fake = await new Builder("pin-icon").start();
  await fake.change({ own: false });
  assert(
    (await fake.decorate_row(room(), "d:1", "Alice", "", true, true, [])) == null,
    `own pinned message left alone`,
  );
  await fake.change({ own: true, place: "card", tooltip: "Pinned!" });
  const card = await fake.decorate_row(room(), "d:1", "Alice", "", true, true, []);
  assert(card?.tree != null && includes(stringify(card), "Pinned!"), `${card}`);
  await fake.change({ place: "author", icon: "custom", custom_icon: "PIN", tooltip: "" });
  const word = await fake.decorate_row(room(), "d:1", "Alice", "", false, true, []);
  assert.deepEqual(word.author?.[0]?.text, "PIN", `${word}`);
});
