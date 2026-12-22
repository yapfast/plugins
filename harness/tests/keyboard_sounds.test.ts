import {
  Builder,
  asString,
  base64,
  http_text,
  includes,
  isEmpty,
  must,
  ok,
  size,
  test,
  unbase64,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Keyboard Sounds in the helper: the original's OperaGX and osu! packs are fetched from Equibored
// and played as sound bytes on `key_down`, as `index.ts`'s `keydown` listener does: a held key
// once, ignored keys skipped unless the pack allows them, and the pack's Backspace, Caps Lock,
// Enter and arrow sounds where it has them.
const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/keyboardSounds";
function sound(url) {
  const body = `sound of ${url}`;
  return ok({ status: 200, headers: [], url: url, bytes: size(body), body_base64: base64(Buffer.from(body)) });
}

// Answers every download that is waiting; returns the addresses asked for.
async function download(fake: Fake) {
  let asked: any[] = [];
  while (fake.waiting("http.fetch").length) {
    const request = fake.waiting("http.fetch")[0];
    const url = must(asString(request.url));
    await fake.finish("http.fetch", sound(url));
    asked.push(url);
  }
  return asked;
}

// A key going down, named as the web names it (`key` only for a key that types nothing).
async function down(fake: Fake, code, key, repeat) {
  const payload: Record<string, any> = { code: code, repeat: repeat };
  {
    if (key != null) {
      payload.key = key;
    }
  }
  await fake.event("key_down", null, null, false, payload);
}

async function up(fake: Fake, code) {
  await fake.event("key_up", null, null, false, { code: code, repeat: false });
}

// A key pressed and let go.
async function press(fake: Fake, code, key) {
  await down(fake, code, key, false);
  await up(fake, code);
}

function plays(fake: Fake) {
  return size(fake.called_with("audio.play"));
}

function played(fake: Fake) {
  const sent = fake.last("audio.play");
  const bytes = unbase64(must(asString(sent.sound_base64), "sound bytes"));
  return must(Buffer.from(bytes).toString());
}

test("the_operagx_pack_is_fetched_and_keys_play_its_files", async () => {
  const fake = await new Builder("keyboard-sounds").start();
  assert.deepEqual(fake.manifest.permissions?.capabilities, ["keys.read", "audio.play", "network"]);
  assert.deepEqual(fake.manifest.permissions?.network, ["raw.githubusercontent.com"]);
  const asked = await download(fake);
  const want = ["click1.wav", "click2.wav", "click3.wav", "backspace.wav"].map((f) => `${BASE}/operagx/${f}`);
  assert.deepEqual(asked, want, `the files of packs.ts's operagx pack, as it starts`);
  await press(fake, "KeyH", null);
  assert(includes(played(fake), "/operagx/click"));
  assert.deepEqual(fake.last("audio.play").volume, 100);
  await press(fake, "Backspace", "Backspace");
  assert(played(fake).endsWith("/operagx/backspace.wav"));
  await press(fake, "Enter", "Enter");
  assert(includes(played(fake), "/operagx/click"), `no Enter sound in this pack: a click`);
  assert.deepEqual(plays(fake), 3);
  // Ignored keys, and OperaGX allows none of them.
  for (const [code, key] of [
    ["ShiftLeft", "Shift"],
    ["CapsLock", "CapsLock"],
    ["ArrowUp", "ArrowUp"],
    ["ControlRight", "Control"],
    ["MetaLeft", "Meta"],
    ["AudioVolumeUp", "AudioVolumeUp"],
  ] as const) {
    await press(fake, code, key);
  }
  assert.deepEqual(plays(fake), 3, `ignored keys say nothing`);
  fake.assert_clean();
});

test("a_held_key_sounds_once_until_it_comes_up", async () => {
  const fake = await new Builder("keyboard-sounds").start();
  await download(fake);
  await down(fake, "KeyA", null, false);
  await down(fake, "KeyA", null, true);
  await down(fake, "KeyA", null, true);
  assert.deepEqual(plays(fake), 1, `the repeats of a held key are one sound`);
  await down(fake, "KeyB", null, false);
  assert.deepEqual(plays(fake), 2, `another key while one is held sounds`);
  await up(fake, "KeyA");
  await down(fake, "KeyA", null, false);
  assert.deepEqual(plays(fake), 3, `pressed again after it came up`);
  // A key whose up never came (let go in another app) is still down, as the original's set is.
  await down(fake, "KeyB", null, false);
  assert.deepEqual(plays(fake), 3);
});

test("the_osu_pack_has_its_own_caps_enter_arrow_and_delete_sounds", async () => {
  const fake = await new Builder("keyboard-sounds").setting("sound", "osu").setting("volume", 40).start();
  const asked = await download(fake);
  assert.deepEqual(size(asked), 8);
  assert(asked.every((url) => url.startsWith(`${BASE}/osu/`)));
  await press(fake, "KeyH", null);
  assert(includes(played(fake), "/osu/key-press-"));
  assert.deepEqual(fake.last("audio.play").volume, 40);
  await press(fake, "Backspace", "Backspace");
  assert(played(fake).endsWith("/osu/key-delete.mp3"));
  await press(fake, "CapsLock", "CapsLock");
  assert(played(fake).endsWith("/osu/key-caps.mp3"), `allowedIgnored lets Caps Lock sound`);
  await press(fake, "Enter", "Enter");
  assert(played(fake).endsWith("/osu/key-confirm.mp3"));
  for (const arrow of ["ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"]) {
    const before = plays(fake);
    await press(fake, arrow, arrow);
    assert.deepEqual(plays(fake), before + 1, `${arrow}`);
    assert(played(fake).endsWith("/osu/key-movement.mp3"), `${arrow}`);
  }
  const before = plays(fake);
  await press(fake, "ShiftLeft", "Shift");
  await press(fake, "MediaPlayPause", "MediaPlayPause");
  assert.deepEqual(plays(fake), before, `the ignored keys osu! doesn't allow`);
  // Choosing the other pack fetches it.
  await fake.change({ sound: "operagx" });
  assert.deepEqual(size(await download(fake)), 4);
  await press(fake, "KeyS", null);
  assert(includes(played(fake), "/operagx/click"));
  await press(fake, "CapsLock", "CapsLock");
  assert(includes(played(fake), "/operagx/click"), `Caps Lock is ignored in OperaGX: nothing new played`);
});

test("a_failed_download_says_so_and_plays_nothing", async () => {
  const fake = await new Builder("keyboard-sounds").start();
  while (!isEmpty(fake.waiting("http.fetch"))) {
    await fake.finish("http.fetch", http_text(404, "no"));
  }
  await press(fake, "KeyH", null);
  assert(isEmpty(fake.called_with("audio.play")));
  assert(
    fake.methods().some((m) => m.startsWith("ui.")),
    `${inspect(fake.methods())}`,
  );
});

// Each file is loaded once (`audio.load`), as the original's players preload theirs, and a key plays
// it by the name the host answered, with no bytes; Backspace's own sound by its own name.
test("each_sound_is_loaded_once_and_a_key_plays_it_by_name", async () => {
  const fake = await new Builder("keyboard-sounds")
    .answer("audio.load", (payload) => {
      const bytes = unbase64(must(asString(payload?.sound_base64), "the file"));
      const name = must(Buffer.from(bytes).toString()).endsWith("backspace.wav") ? "b" : "c";
      return ok({ sound: name.repeat(64), duration_ms: 30 });
    })
    .start();
  await download(fake);
  assert.deepEqual(size(fake.called_with("audio.load")), 4, `the pack's four files, once each`);
  await press(fake, "KeyH", null);
  const sent = fake.last("audio.play");
  assert.deepEqual(sent.sound, "c".repeat(64));
  assert(sent.sound_base64 == null, `no bytes once loaded: ${sent}`);
  await press(fake, "Backspace", "Backspace");
  assert.deepEqual(fake.last("audio.play").sound, "b".repeat(64));
  assert.deepEqual(size(fake.called_with("audio.load")), 4, `a press loads nothing again`);
  fake.assert_clean();
});
