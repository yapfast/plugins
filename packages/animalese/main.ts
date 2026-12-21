import type { Input } from "../../kit/input";
import { RIFF, WAVE_FORMAT, data as fileBytesData } from "../../kit/markers";
import { post, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  base64_encode as base64Encode,
  clamp,
  get as getField,
  http_HttpRequest_get as httpGet,
  http_HttpResponse_is_success as successful,
  http_body as httpBody,
  ok as success,
  parse as parseInteger,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting, numericSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

export const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/animalese";
export const SOUNDS = 30;

export const LONGEST_SECONDS = 10.0;
export const MOST_BYTES = 512 << 10;

/** The folder a Sound Quality loads. The original's Lowest option has the value `low`, so it loads the Low samples. */
export function folder(quality: string) {
  if (quality === "med") return "med";
  if (quality === "low" || quality === "lowest") return "low";
  return "high";
}

/** The address of one sample, `index` from 0. */
export function url(nextFolder: string, index: number) {
  return `${BASE}/${nextFolder}/sound${String(index + 1).padStart(2, "0")}.wav`;
}

/** The samples a message says, by index from 0, as the original's `generateAnimalese` picks them. */
export function sounds(text: string) {
  const lower = Array.from(text.toLowerCase());
  const sounds: number[] = [];
  for (let i = 0; i < lower.length; i++) {
    const c = lower[i];
    if ((c === "s" || c === "t") && lower[i + 1] === "h") {
      sounds.push(c === "s" ? 26 : 27);
      i++;
    } else if (c === "," || c === "?") sounds.push(29);
    else if (c !== lower[i - 1] && c >= "a" && c <= "z") sounds.push(c.charCodeAt(0) - 97);
  }
  return sounds;
}

/** A WAV file's rate and first channel, 16-bit PCM. */
export function readWav(file: number[] | Uint8Array) {
  const bytes = file instanceof Uint8Array ? file : new Uint8Array(file);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (magic(0) !== "RIFF" || magic(8) !== "WAVE") return;
  let channels = 0,
    rate = 0;
  for (let at = 12; at + 8 <= bytes.length; ) {
    const id = magic(at),
      length = view.getUint32(at + 4, true);
    at += 8;
    if (id === "fmt " && length >= 16 && at + 16 <= bytes.length) {
      if (![1, 65534].includes(view.getUint16(at, true)) || view.getUint16(at + 14, true) !== 16) return;
      channels = Math.max(1, view.getUint16(at + 2, true));
      rate = view.getUint32(at + 4, true);
    }
    if (id === "data" && channels) {
      const data = new Int16Array(Math.floor(Math.min(length, bytes.length - at) / (2 * channels)));
      for (let i = 0; i < data.length; i++) data[i] = view.getInt16(at + 2 * channels * i, true);
      return {
        rate,
        data,
      };
    }
    at += length + (length & 1);
  }
}

/** The babble at the samples' own rate, as the original's buffer holds it before it plays: `random` gives each letter its pitch variation, 0 to 1. */
export function babble(
  text: string,
  samples: (Sample | undefined)[],
  pitch: number,
  speed: number,
  random: () => number,
) {
  const indices = sounds(text);
  if (!indices?.length) return;
  const rate = samples.find((sample) => sample != null)?.rate ?? 44_100;
  const sampleRate = Number(rate);
  const count = indices.length;
  const frames = Math.max(Math.floor(sampleRate * (count * 0.1)), 1);
  const nextFrames = Math.min(frames, Math.ceil(sampleRate * pitch * LONGEST_SECONDS));
  const out = new Int16Array(nextFrames);
  const letter = Math.floor(sampleRate * (0.09 / speed));
  const question = text.toLowerCase().endsWith("?");
  let offset = 0;
  for (const [i, index] of indices.entries()) {
    if (offset >= nextFrames) break;
    const sample = samples[index];
    if (sample == null) continue;
    let shift = 2.8 * pitch + random() * 0.15;
    if (question && i >= count * 0.8) {
      const progress = (i - count * 0.8) / (count * 0.2);
      shift += progress * 0.1 + 0.1;
    }
    const length = Math.floor(sample.data.length / shift);
    for (let j = 0; j < length; j++) {
      const from = Math.floor(j * shift);
      const to = offset + j;
      if (from < sample.data.length && to < nextFrames) {
        out[to] = sample.data[from];
      }
    }
    offset += letter;
  }
  return [rate, out] as const;
}

export function wav(rate: number, samples: Int16Array, pitch: number, volume: number) {
  const played = Math.max(Math.round(Number(rate) * pitch), 1.0);
  const kept = Math.min(samples.length, Math.trunc(played * LONGEST_SECONDS));
  const gain = clamp(volume / 100.0, 0.0, 1.0);
  const every = Math.max(Math.ceil((kept * 2) / (MOST_BYTES - 44)), 1);
  const nextRate = Math.round(played / every);
  const count = Math.ceil(kept / every);
  const bytes = new Uint8Array(44 + count * 2);
  const view = new DataView(bytes.buffer);
  bytes.set(RIFF);
  bytes.set(WAVE_FORMAT, 8);
  bytes.set(fileBytesData, 36);
  for (const [at, n] of [
    [4, bytes.length - 8],
    [16, 16],
    [24, nextRate],
    [28, nextRate * 2],
    [40, count * 2],
  ])
    view.setUint32(at, n, true);
  for (const [at, n] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    view.setUint16(at, n, true);
  for (let i = 0; i < count; i++) {
    const start = i * every,
      end = Math.min(kept, start + every);
    let sum = 0;
    for (let j = start; j < end; j++) sum += samples[j];
    view.setInt16(44 + i * 2, clamp(Math.round((sum / (end - start)) * gain), -32768, 32767), true);
  }
  return bytes;
}

export function hasLink(text: string) {
  return /https?:\/\/\S/u.test(text);
}

const host = new Host();
let currentRoom = "";
/** The quality folder the samples come from, once loading started. */
let currentFolder = "";
/** The samples by index (sound01 is 0), as their own rate and channel 0. */
let currentSamples: (Sample | undefined)[] = [];
let currentRandom = 0;
/** The next sample of the folder being loaded, one after another as the original awaits each. */
function fetchSample(index: number) {
  if (index >= SOUNDS) return;
  const tag = `sound:${currentFolder}:${index}`;
  const request = httpGet(url(currentFolder, index));
  const answer = host.ask("http.fetch", request, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "room") {
    if (answer !== "unsupported" && "ok" in answer) {
      const room = answer.ok;
      if (currentRoom.length === 0) {
        currentRoom = asString(getField(room, "id")) ?? "";
      }
    }
    return;
  }
  const [kind, quality, number] = tag.split(":");
  const index = parseInteger(number);
  if (
    kind !== "sound" ||
    quality !== currentFolder ||
    index == null ||
    answer === "unsupported" ||
    !("ok" in answer)
  )
    return;
  if (!successful(answer.ok)) return;
  const file = success(httpBody(answer.ok));
  const sample = file && readWav(file);
  if (!sample) return;
  currentSamples[index] = sample;
  fetchSample(index + 1);
}

function randomPitch() {
  let x = Math.max(currentRandom, 1);
  x ^= x >> 12;
  x ^= x << 25;
  x ^= x >> 27;
  currentRandom = x;
  return (Math.imul(x, 0x4f6cdd1d) >>> 0) / 4294967296;
}

function playMessage(event: Event<"message_create">) {
  if (event.room !== currentRoom || !("author" in event.payload)) return;
  const message = event.payload;
  const text = message.body_raw || message.body;
  if (!text || message.author.bot || (!host.boolean("own") && event.own)) return;
  if (text.length > (integerSetting(host, "max_length") || 100) || hasLink(text)) return;
  const pitch = numericSetting(host, "pitch");
  const made = babble(text, currentSamples, pitch, numericSetting(host, "speed"), randomPitch);
  if (made == null) return;
  const [rate, nextBabble] = made;
  const sound = wav(rate, nextBabble, pitch, numericSetting(host, "volume"));
  post("audio.play", {
    sound_base64: base64Encode(sound),
    volume: 100,
  });
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  } else if (event.kind === "message_create") {
    playMessage(event);
  }
}

type Sample = {
  rate: number;
  data: Int16Array;
};

register({
  activate() {
    host.load(manifest);
    currentRandom = appNowMs() ^ 0x9e37_79b9_7f4a_7c15;
    const answer = host.ask("rooms.selected", {}, "room");
    if (answer != null) {
      handleReply("room", answer);
    }
    currentFolder = folder(host.string("quality"));
    currentSamples = Array.from(
      {
        length: SOUNDS,
      },
      () => undefined,
    );
    fetchSample(0);
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id } = input;
      if (slot === "settings.page" && id === "#opened") {
        const form = ui.row([ui.settings_form(["volume", "speed", "pitch", "max_length", "own", "quality"])]);
        ui.set_slot("settings.page", ui.tree(ui.group("Animalese", [form])));
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
