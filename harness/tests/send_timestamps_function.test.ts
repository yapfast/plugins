import { Builder, asString, includes, mapValue, must, ok, size, test, words, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Send Timestamps on the wire: `<t:unix:style>` out, and what else is in the
// draft (mentions, ids, custom emoji, links, existing timestamps) is sent as
// it was, even with every plain shortcut on.
const MIDNIGHT = 1_767_225_600 - 3600;
async function fake_with(settings) {
  let builder = new Builder("send-timestamps").answer("app.locale", () =>
    ok({ locale: "en-GB", utc_offset_minutes: 60 }),
  );
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

async function sent(fake: Fake, typed) {
  const room = real.room(real.GUILD, real.CHANNEL);
  const out = await fake.hook("message_pre_send", real.pre_send(room, typed, null));
  return mapValue(asString(out?.changed?.draft?.body), String) ?? (() => typed)();
}

test("a_backtick_time_is_a_discord_timestamp_and_the_rest_is_untouched", async () => {
  const fake = await fake_with([]);
  const raw = [
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
    real.Text(" "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "x" },
    real.Text(" https://discord.com/channels/1300000000000000001/1300000000000000002/1400000000000000001"),
  ];
  const typed = `\`18:30\` ${real.raw_text(raw)}`;
  const body = await sent(fake, typed);
  assert.deepEqual(body, typed.replaceAll("`18:30`", `<t:${MIDNIGHT + 18 * 3600 + 30 * 60}:t>`));
  assert(!includes(body, "t:t") && !includes(body, "discord:"), `${body}`);
});

test("with_every_plain_shortcut_on_ids_and_markup_survive", async () => {
  const fake = await fake_with([
    ["plain_shortcuts", true],
    ["plain_times", true],
    ["plain_dates", true],
    ["plain_relative", true],
  ]);
  const raw = [
    real.Text("hi "),
    { kind: "User", id: real.BOB, name: "Bob" },
    real.Text(" "),
    { kind: "Role", id: real.ROLE, name: "Mods" },
    real.Text(" "),
    { kind: "Channel", id: real.CHANNEL, name: "general" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: true },
    real.Text(" "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "x" },
    real.Text(
      " https://discord.com/channels/1300000000000000001/1300000000000000002/1400000000000000001 v1.2.3 id 1400000000000000001",
    ),
  ];
  const typed = real.raw_text(raw);
  let body = await sent(fake, typed);
  assert.deepEqual(body, typed, `nothing in it is a time or a date`);
  // And a real plain time still works next to those.
  body = await sent(fake, `${typed} at 17:45`);
  assert(body.startsWith(typed), `everything before it is as it was: ${body}`);
  assert(body.slice(size(typed)).startsWith(" at <t:") && body.endsWith(">"), `${body}`);
});

test("the_picker_inserts_into_the_open_room_with_a_discord_timestamp", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await fake_with([]);
  await fake.click("composer", "open", room);
  assert(includes(words(fake.slots.dialog), "Timestamp Picker"));
  await fake.set_widget("dialog", "date", "2026-12-24", "");
  await fake.set_widget("dialog", "time", "18:30", "");
  await fake.click("dialog", "fmt.R", "");
  await fake.click("dialog", "insert", "");
  const inserted = fake.last("composer.insert");
  assert.deepEqual(inserted.room, room);
  const text = must(asString(inserted.text));
  const unix = 1_798_070_400 + 18 * 3600 + 30 * 60 - 3600;
  // 2026-12-24 00:00 UTC + 18:30 at UTC+1
  assert.deepEqual(text, `<t:${unix}:R> `);
  // From a keybind there is no room in the click: the last opened one.
  await fake.event("room_selected", room, null, true, real.room_view(room, "general"));
  await fake.input({ kind: "keybind", action: "picker" });
  assert(includes(words(fake.slots.dialog), "Timestamp Picker"));
});
