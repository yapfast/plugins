import {
  Builder,
  append,
  asString,
  base64,
  completeChunks,
  includes,
  intBytes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  unbase64,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
// Animalese in the helper: the original's 30 samples are fetched one after
// another from Equibored when it starts, and a message in the open room plays
// as one WAV made of them, as Equicord's Animalese makes its buffer.
const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/animalese";
// A sample whose every value is its number, so a babble shows which played.
function sample_wav(number) {
  const pcm = Buffer.alloc(11324 * 2, Buffer.from(intBytes(number * 100, 2, true)));
  const file: any[] = [];
  append(file, Buffer.from("RIFF", "latin1"));
  append(file, intBytes(36 + size(pcm), 4, true));
  append(file, Buffer.from("WAVEfmt ", "latin1"));
  append(file, intBytes(16, 4, true));
  append(file, intBytes(1, 2, true));
  append(file, intBytes(1, 2, true));
  append(file, intBytes(44_100, 4, true));
  append(file, intBytes(88_200, 4, true));
  append(file, intBytes(2, 2, true));
  append(file, intBytes(16, 2, true));
  append(file, Buffer.from("data", "latin1"));
  append(file, intBytes(size(pcm), 4, true));
  append(file, pcm);
  return file;
}

// Equibored as the plugin fetches it: `<BASE>/<quality>/soundNN.wav`.
function equibored(request) {
  const url = asString(request.url) ?? "";
  const hit = url.startsWith(BASE) ? /\/sound(\d+)\.wav$/.exec(url) : null;
  const number = hit ? Number(hit[1]) : null;
  if (number == null) {
    return ok({ status: 404, headers: [], url: url, bytes: 0, body_base64: "" });
  }
  const file = sample_wav(number);
  return ok({
    status: 200,
    headers: [["content-type", "audio/wav"]],
    url: url,
    bytes: size(file),
    body_base64: base64(file),
  });
}

function message(body) {
  return { id: "d:1", room: "discord:1:2", body: body, body_raw: body, at: 1, author: { id: "7", name: "ada" } };
}

// The played sound's rate and samples.
function played(fake: Fake) {
  const file = unbase64(must(asString(fake.last("audio.play").sound_base64)));
  assert.deepEqual(file.slice(0, 4), Buffer.from("RIFF", "latin1"));
  const rate = Buffer.from(must(file.slice(24, 28))).readUInt32LE();
  return [rate, completeChunks(file.slice(44), 2).map((b) => Buffer.from([b[0], b[1]]).readInt16LE())];
}

test("the_originals_samples_are_fetched_one_after_another", async () => {
  const fake = await new Builder("animalese").start();
  const first = fake.waiting("http.fetch");
  assert.deepEqual(size(first), 1, `one at a time, as the original awaits each`);
  assert.deepEqual(first[0]?.url, `${BASE}/high/sound01.wav`);
  await fake.finish("http.fetch", equibored(first[0]));
  assert.deepEqual(fake.waiting("http.fetch")[0]?.url, `${BASE}/high/sound02.wav`);
  fake.assert_clean();
});

test("lowest_loads_the_low_samples_as_the_originals_option_does", async () => {
  let fake = await new Builder("animalese").setting("quality", "lowest").start();
  assert.deepEqual(fake.waiting("http.fetch")[0]?.url, `${BASE}/low/sound01.wav`);
  fake = await new Builder("animalese").setting("quality", "med").start();
  assert.deepEqual(fake.waiting("http.fetch")[0]?.url, `${BASE}/med/sound01.wav`);
  fake.assert_clean();
});

test("a_message_is_babbled_with_the_samples", async () => {
  const fake = await new Builder("animalese").answer("http.fetch", equibored).setting("volume", 50).start();
  await fake.wait_for("all sound samples", (f) => f.called_with("http.fetch").length === 30);
  assert.deepEqual(size(fake.called_with("http.fetch")), 30, `all thirty`);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.event("message_create", "discord:1:3", "7", false, message("other room"));
  assert(isEmpty(fake.called_with("audio.play")));
  await fake.event("message_create", "discord:1:2", "7", false, message("ab"));
  assert.deepEqual(fake.last("audio.play").volume, 100, `the gain is in the samples, as the original's gain node`);
  const [rate, samples] = played(fake);
  assert.deepEqual(rate, 44_100, `pitch 1 plays at the samples' own rate`);
  assert.deepEqual(size(samples), 8_820, `a tenth of a second a letter`);
  assert.deepEqual(samples[0], 50, `sound01 at half volume`);
  assert.deepEqual(samples[3_969], 100, `sound02 in the next 90 ms slot`);
  // Pitch is the playback rate too.
  await fake.change({ pitch: 1.25 });
  await fake.event("message_create", "discord:1:2", "7", false, message("ab"));
  assert.deepEqual(played(fake)[0], 55_125);
  fake.clear();
  for (const skipped of ["see https://x.y", "12 :)", ""]) {
    await fake.event("message_create", "discord:1:2", "7", false, message(skipped));
  }
  assert(isEmpty(fake.called_with("audio.play")), `a link silences the message, as in the original`);
  const bot = { id: "d:2", room: "discord:1:2", body: "beep boop", at: 1, author: { id: "8", name: "bot", bot: true } };
  await fake.event("message_create", "discord:1:2", "8", false, bot);
  assert(isEmpty(fake.called_with("audio.play")), `bots are skipped`);
  const long = "a long message ".repeat(4);
  await fake.event("message_create", "discord:1:2", "7", false, message(long));
  assert(isEmpty(fake.called_with("audio.play")), `over the length it is skipped`);
  await fake.change({ own: false });
  await fake.event("message_create", "discord:1:2", "1", true, message("mine"));
  assert(isEmpty(fake.called_with("audio.play")));
  fake.assert_clean();
});

test("the_page_is_the_originals_settings", async () => {
  const fake = await new Builder("animalese").answer("http.fetch", equibored).start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"Animalese"') && includes(page, '"quality"'), `${page}`);
  assert(!includes(page, "cut_long") && !includes(page, "bots"), `${page}`);
  fake.keep_drawings("animalese-page");
  fake.assert_clean();
});
