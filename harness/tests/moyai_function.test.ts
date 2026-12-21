import { Builder, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Moyai, function pass: a live (raw) message or a reaction with a moyai plays `audio.play`;
// the rules (open room, own, bots, blocked, focus) use the ids the real host sends.
// The plugin, with the recording it downloads on the first boom answered.
function moyai() {
  return new Builder("moyai").answer("http.fetch", (request) => {
    return ok({ status: 200, headers: [], url: request.url, bytes: 4, body_base64: "UklGRg==" });
  });
}

function room() {
  return real.room(real.GUILD, real.CHANNEL);
}

async function said(fake: Fake, room, author, parts) {
  const view = real.message(room, real.MESSAGE, author, "Alice", parts);
  await fake.event("message_create", room, author, author === real.ME, view);
}

function booms(fake: Fake) {
  return size(fake.called_with("audio.play"));
}

test("a_moyai_in_the_open_room_plays_and_plain_text_does_not", async () => {
  const fake = await moyai().start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await said(fake, room(), real.ALICE, [real.Text("nice 🗿")]);
  assert.deepEqual(fake.last("audio.play"), { sound_base64: "UklGRg==", volume: 50 });
  await said(fake, room(), real.ALICE, [real.Text("<:moyai:1500000000000000001>")]);
  assert.deepEqual(booms(fake), 2, `a custom emoji named moyai counts`);
  await said(fake, room(), real.ALICE, [real.Text("hello "), { kind: "User", id: real.BOB, name: "Bob" }]);
  assert.deepEqual(booms(fake), 2);
  fake.assert_clean();
});

test("current_channel_only_works_when_the_room_was_never_announced", async () => {
  const selected = room();
  const fake = await moyai()
    .answer("rooms.selected", () => ok(real.room_view(selected, "general")))
    .start();
  await said(fake, room(), real.ALICE, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 1, `no room_selected was ever sent`);
  const other = real.room(real.GUILD, real.THREAD);
  await said(fake, other, real.ALICE, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 1, `another room stays quiet`);
  await fake.change({ open_only: false });
  await said(fake, other, real.ALICE, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 2);
});

test("reactions_use_the_key_and_emoji_the_host_sends", async () => {
  const fake = await moyai().start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await fake.event("reaction_add", room(), real.ALICE, false, real.reaction_unicode(real.MESSAGE, "🗿", real.ALICE));
  assert.deepEqual(booms(fake), 1);
  await fake.event(
    "reaction_add",
    room(),
    real.ALICE,
    false,
    real.reaction(real.MESSAGE, "moyai", real.EMOJI, real.ALICE),
  );
  assert.deepEqual(booms(fake), 2, `custom :moyai: reaction`);
  await fake.event("reaction_add", room(), real.ALICE, false, real.reaction_unicode(real.MESSAGE, "👍", real.ALICE));
  assert.deepEqual(booms(fake), 2);
  await fake.change({ reactions: false });
  await fake.event("reaction_add", room(), real.ALICE, false, real.reaction_unicode(real.MESSAGE, "🗿", real.ALICE));
  assert.deepEqual(booms(fake), 2);
});

test("blocked_people_are_compared_bare_to_bare", async () => {
  const fake = await moyai()
    .answer("people.blocked", () => ok([{ id: real.BOB, name: "Bob" }]))
    .start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await said(fake, room(), real.BOB, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 0, `blocked author (bare id in a live event)`);
  await fake.event("reaction_add", room(), real.BOB, false, real.reaction_unicode(real.MESSAGE, "🗿", real.BOB));
  assert.deepEqual(booms(fake), 0, `blocked reactor`);
  await said(fake, room(), real.ALICE, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 1);
  await fake.change({ ignore_blocked: false });
  await said(fake, room(), real.BOB, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 2);
});

test("own_bots_and_focus_settings_apply", async () => {
  const fake = await moyai().start();
  await fake.event("room_selected", room(), null, false, real.room_view(room(), "general"));
  await said(fake, room(), real.ME, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 1, `own plays by default`);
  await fake.change({ own: false });
  await said(fake, room(), real.ME, [real.Text("🗿")]);
  assert.deepEqual(booms(fake), 1);
  const bot = real.message(room(), real.MESSAGE, real.ALICE, "Bot", [real.Text("🗿")]);
  bot.author.bot = true;
  await fake.event("message_create", room(), real.ALICE, false, structuredClone(bot));
  assert.deepEqual(booms(fake), 1, `bots ignored`);
  await fake.change({ ignore_bots: false, unfocused: false });
  await fake.event("app_focus", null, null, false, { focused: false });
  await fake.event("message_create", room(), real.ALICE, false, structuredClone(bot));
  assert.deepEqual(booms(fake), 1, `unfocused off`);
  await fake.event("app_focus", null, null, false, { focused: true });
  await fake.event("message_create", room(), real.ALICE, false, bot);
  assert.deepEqual(booms(fake), 2);
});
