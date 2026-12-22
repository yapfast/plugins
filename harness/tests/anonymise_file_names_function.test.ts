import { Builder, asString, includes, ok, pending, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Anonymise File Names, function test with snowflake-length real ids: the new
// name is what goes up, only in the places the scope covers, as settings say.
function rooms() {
  return ok([
    real.room_view(real.room(real.GUILD, real.CHANNEL), "general"),
    real.room_view(real.room(real.GUILD, real.THREAD), "a-thread"),
    real.room_view(real.dm_room(real.DM_CHANNEL), "Bob"),
  ]);
}

async function makeFake() {
  return await new Builder("anonymise-file-names")
    .answer("rooms.list", () => rooms())
    .answer("servers.list", () => pending("later"))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .start();
}

async function name_in(fake: Fake, room, name) {
  const out = await fake.upload(room, name, 100, 7);
  return asString(out?.changed?.attachment?.name) ?? name;
}

test("a_listed_server_covers_its_threads_and_a_dm_is_not_a_server", async () => {
  const fake = await makeFake();
  const chan = real.room(real.GUILD, real.CHANNEL);
  const thread = real.room(real.GUILD, real.THREAD);
  const dm = real.dm_room(real.DM_CHANNEL);
  await fake.change({ method: "consistent", consistent_name: "photo" });
  // the picker lists servers by the bare guild id servers.list gives
  await fake.event("room_selected", chan, null, true, { id: chan, name: "general" });
  await fake.finish("servers.list", ok([{ id: real.GUILD, name: "Fox Den", muted: false }]));
  await fake.set_widget("settings.page", "scope.pick.servers", "Fox Den", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(fake.storage.scope?.servers?.[0]?.id, real.GUILD);
  // default mode is "everywhere except": the server is left alone, a thread of it too
  assert.deepEqual(await name_in(fake, chan, "me.png"), "me.png");
  assert.deepEqual(await name_in(fake, thread, "me.png"), "me.png");
  assert.deepEqual(await name_in(fake, dm, "me.png"), "photo.png", `a DM is not in any server`);
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  assert.deepEqual(await name_in(fake, thread, "me.png"), "photo.png");
  assert.deepEqual(await name_in(fake, dm, "me.png"), "me.png");
  fake.assert_clean();
});

test("the_name_never_holds_an_id_or_the_original_and_settings_switch_it", async () => {
  const fake = await makeFake();
  const chan = real.room(real.GUILD, real.CHANNEL);
  const secret = "me at the beach.JPG";
  const out = await name_in(fake, chan, secret);
  assert(
    out.endsWith(".JPG") && !includes(out, "beach") && !includes(out, real.GUILD) && !includes(out, "discord"),
    `${out}`,
  );
  await fake.change({ method: "pattern", pattern: "{prefix}{original}-{suffix}", prefix: "x", suffix: "y" });
  assert.deepEqual(await name_in(fake, chan, "a.png"), "xa-y.png");
  await fake.change({ anonymise: false });
  assert.deepEqual(await name_in(fake, chan, "a.png"), "a.png");
  await fake.change({ spoiler: true });
  assert.deepEqual(await name_in(fake, chan, "a.png"), "SPOILER_a.png");
  await fake.change({
    anonymise: true,
    method: "consistent",
    consistent_name: "i",
    prefix: "",
    suffix: "",
    extension_mode: "only",
    extensions: "png, gif",
    spoiler: false,
  });
  assert.deepEqual(await name_in(fake, chan, "x.PNG"), "i.PNG");
  assert.deepEqual(await name_in(fake, chan, "x.zip"), "x.zip");
  await fake.change({ extension_mode: "except" });
  assert.deepEqual(await name_in(fake, chan, "x.zip"), "i.zip");
  fake.assert_clean();
});

test("the_button_is_drawn_when_started_with_a_room_open", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const answer = structuredClone(room);
  const fake = await new Builder("anonymise-file-names")
    .answer("rooms.selected", () => ok(real.room_view(answer, "general")))
    .answer("rooms.list", () => rooms())
    .answer("servers.list", () => pending("later"))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .start();
  assert(Object.hasOwn(fake.slots, "composer"), `the composer button, though no room_selected was heard`);
  fake.assert_clean();
});

test("repeated uploads use the full hex alphabet", async () => {
  const fake = await makeFake();
  await fake.change({ method: "random", random_chars: "hex", random_length: 12 });
  const names = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const name = await name_in(fake, real.room(real.GUILD, real.CHANNEL), "a.png");
    assert.match(name, /^[a-f0-9]{12}\.png$/);
    names.add(name.slice(0, 12));
  }
  assert(names.size >= 99);
  assert.equal(new Set([...names].join("")).size, 16);
});
