import { Builder, asString, includes, must, ok, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Message Link Tooltip with the real host's shapes: held messages are
// `d:<snowflake>`, a message from another channel is Discord's raw text and
// reads as words in the tooltip, never as `<@id>` or `<:name:id>`.
function url(guild, channel, message) {
  return `https://discord.com/channels/${guild}/${channel}/${message}`;
}

test("a_timeline_message_of_the_open_room_is_found_by_its_link", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const linked = "1400000000000000060";
  const shown = real.timeline_message(room, real.message_id(linked), real.BOB, "Bob", [
    real.Text("meet "),
    { kind: "User", id: real.ALICE, name: "Alice" },
    real.Text(" at "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: false },
  ]);
  const history = [shown];
  const fake = await new Builder("message-link-tooltip")
    .answer(
      "rooms.list",
      (() => {
        return () => ok([{ id: room, name: "general", server: real.GUILD, network: "discord" }]);
      })(),
    )
    .answer("messages.history", () => ok(structuredClone(history)))
    .start();
  await fake.event("room_selected", room, null, true, {});
  const link = url(real.GUILD, real.CHANNEL, linked);
  const decoration = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", `see ${link}`, false);
  assert.deepEqual(decoration?.tooltips?.[0]?.link, link);
  assert.deepEqual(decoration?.tooltips?.[0]?.text, "[#general] Bob: meet @Alice at :wave:", `${decoration}`);
});

test("a_message_from_another_channel_is_fetched_and_its_raw_text_is_made_readable", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const other = real.room(real.GUILD, "1300000000000000009");
  const linked = "1400000000000000061";
  const live = real.message(other, linked, real.BOB, "Bob", [
    real.Text("hi "),
    { kind: "User", id: real.ALICE, name: "Alice" },
    real.Text(" "),
    { kind: "Role", id: real.ROLE, name: "Mods" },
    real.Text(" "),
    { kind: "Channel", id: real.CHANNEL, name: "general" },
    real.Text(" "),
    { kind: "Emoji", name: "wave", id: real.EMOJI, animated: true },
    real.Text(" "),
    { kind: "Time", unix: 1_767_225_600, style: "R", shown: "31 Dec 2025" },
  ]);
  const fake = await new Builder("message-link-tooltip")
    .answer("messages.get", () => ok(structuredClone(live)))
    .start();
  const link = url(real.GUILD, "1300000000000000009", linked);
  const body = `see ${link}`;
  const first = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", body, false);
  assert(includes(must(asString(first.tooltips?.[0]?.text)), "Loading"), `${first}`);
  await fake.tick("fetch");
  assert.deepEqual(fake.last("messages.get"), { room: other, message: linked });
  const again = await fake.decorate(room, real.message_id(real.MESSAGE), "Alice", body, false);
  const text = must(asString(again.tooltips?.[0]?.text));
  assert(
    !includes(text, "<@") &&
      !includes(text, "<#") &&
      !includes(text, "<:") &&
      !includes(text, "<a:") &&
      !includes(text, "<t:"),
    `raw markup in a tooltip: ${text}`,
  );
  assert(includes(text, "Bob: hi @Alice"), `${text}`);
  assert(
    includes(text, "@Mods #general :wave:") && (includes(text, "2026") || includes(text, "31 Dec 2025")),
    `${text}`,
  );
});

test("an_own_nonce_row_and_dm_links", async () => {
  const dm = real.dm_room(real.DM_CHANNEL);
  const linked = "1400000000000000062";
  const got = real.message(dm, linked, real.BOB, "Bob", [real.Text("dm text")]);
  const fake = await new Builder("message-link-tooltip").answer("messages.get", () => ok(structuredClone(got))).start();
  const link = url("@me", real.DM_CHANNEL, linked);
  await fake.decorate(real.room(real.GUILD, real.CHANNEL), real.message_id(real.MESSAGE), "Alice", link, false);
  await fake.tick("fetch");
  assert.deepEqual(fake.last("messages.get"), { room: dm, message: linked });
  const again = await fake.decorate(
    real.room(real.GUILD, real.CHANNEL),
    real.message_id(real.MESSAGE),
    "Alice",
    link,
    false,
  );
  assert(includes(must(asString(again.tooltips?.[0]?.text)), "Bob: dm text"), `${again}`);
});
