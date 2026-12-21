import { Builder, ok, size, test, type Fake } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Exit Sounds with the real `voice_state` payloads: `server` is the BARE guild (absent for a DM),
// the room is `discord:<guild>:<channel>` / `discord:@me:<channel>`, and ending is `{room:null}`.
// Rules are stored with the bare guild from `servers.list`, so they must compare equal.
function voice(room, deafened) {
  const guild = real.room_view(room, "Lounge").server;
  const view: Record<string, any> = {
    room: room,
    name: "Lounge",
    phase: "connected",
    muted: false,
    deafened: deafened,
    streaming: false,
    video: false,
    people: [
      {
        id: real.ME,
        name: "me",
        own: true,
        muted: false,
        deafened: false,
        server_muted: false,
        speaking: false,
        streaming: false,
        video: false,
      },
    ],
  };
  {
    if (guild != null) {
      view.server = guild;
    }
  }
  return view;
}

function ended() {
  return { room: null, people: [] };
}

async function leave(fake: Fake, room, deafened) {
  await fake.event("voice_state", room, null, true, voice(room, deafened));
  await fake.event("voice_state", null, null, true, ended());
}

// A file of the person's own, switched on: what plays on this computer today.
async function with_sound(builder) {
  return await builder
    .stored("files", [{ id: 1, name: "bye" }])
    .stored("file.1", "UklGRg==")
    .stored("pool", ["f:1"])
    .start();
}

function board(volume) {
  return { sound_base64: "UklGRg==", volume: volume };
}

function plays(fake: Fake) {
  return size(fake.called_with("audio.play"));
}

test("leaving_a_server_call_plays_and_a_server_rule_by_bare_guild_silences_it", async () => {
  const fake = await with_sound(
    new Builder("exit-sounds")
      .stored("rules", [{ place: real.GUILD, name: "Cats", server: true, sound: "silent" }])
      .answer("servers.list", () => ok([{ id: real.GUILD, name: "Cats", muted: false, muted_channels: [] }])),
  );
  await leave(fake, real.room(real.GUILD, real.CHANNEL), false);
  assert.deepEqual(plays(fake), 0, `the rule is stored with the bare guild and the payload's server is bare`);
  await leave(fake, real.room("1300000000000000099", real.CHANNEL), false);
  assert.deepEqual(fake.last("audio.play"), board(70));
});

test("a_channel_rule_uses_the_room_id_and_picks_its_own_sound", async () => {
  const room = real.room(real.GUILD, real.CHANNEL);
  const fake = await with_sound(
    new Builder("exit-sounds").stored("rules", [{ place: room, name: "Lounge", server: false, sound: "f:1" }]),
  );
  await leave(fake, room, false);
  assert.deepEqual(fake.last("audio.play"), board(70));
});

test("dm_calls_deafened_and_moves_follow_their_settings", async () => {
  const dm = real.dm_room(real.DM_CHANNEL);
  const fake = await with_sound(new Builder("exit-sounds"));
  await leave(fake, dm, false);
  assert.deepEqual(plays(fake), 1, `a DM call (no server) plays by default`);
  await fake.change({ dm_calls: false });
  await leave(fake, dm, false);
  assert.deepEqual(plays(fake), 1, `DM calls off`);
  const room = real.room(real.GUILD, real.CHANNEL);
  await leave(fake, room, true);
  assert.deepEqual(plays(fake), 1, `deafened: silent by default`);
  await fake.change({ deafened: true });
  await leave(fake, room, true);
  assert.deepEqual(plays(fake), 2);
  // Moving between channels: only when asked.
  const other = real.room(real.GUILD, real.THREAD);
  await fake.event("voice_state", room, null, true, voice(room, false));
  await fake.event("voice_state", other, null, true, voice(other, false));
  assert.deepEqual(plays(fake), 2);
  await fake.change({ move: true });
  await fake.event("voice_state", room, null, true, voice(room, false));
  assert.deepEqual(plays(fake), 3, `left \`other\` for \`room\``);
  // A mute toggle inside the same call is not leaving.
  await fake.event("voice_state", room, null, true, voice(room, false));
  assert.deepEqual(plays(fake), 3);
  fake.assert_clean();
});

test("volume_is_the_setting", async () => {
  const fake = await with_sound(new Builder("exit-sounds").setting("volume", 25));
  await leave(fake, real.room(real.GUILD, real.CHANNEL), false);
  assert.deepEqual(fake.last("audio.play"), board(25));
});
