import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, numericSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  return `${BASE}/${nextFolder}/sound${h.format(index + 1, "02")}.wav`;
}

/** The samples a message says, by index from 0, as the original's `generateAnimalese` picks them. */
export function sounds(text: string) {
  const lower = h.collect(h.chars(text.toLowerCase()));
  let out = [];
  let i = 0;
  while (i < lower.length) {
    const c = lower[i];
    const next = h.get(lower, i + 1);
    const previous = h.map(h.checked_sub(i, 1), (at) => lower[at]);
    if (c === "s" && next === "h") {
      out = h.append(out, 26);
      i += 1;
    } else if (c === "t" && next === "h") {
      out = h.append(out, 27);
      i += 1;
    } else if (!(c === "h" && !!(previous != null && (previous === "s" || previous === "t"))))
      if (c === "," || c === "?") {
        out = h.append(out, 29);
      } else if (!h.equal(c, previous) && h.is_ascii_lowercase(c)) {
        out = h.append(out, h.integer(c) - h.integer("a"));
      }
    i += 1;
  }
  return out;
}

/** A WAV file's rate and first channel, 16-bit PCM. */
export function readWav(file: number[]) {
  const bytes = file instanceof Uint8Array ? file : new Uint8Array(file);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (magic(0) !== "RIFF" || magic(8) !== "WAVE") return;
  let channels = 0,
    rate;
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
  if (h.is_empty(indices)) return;
  const rate = h.map(h.flatten(h.iter(samples)), (sample) => sample.rate).next() ?? 44_100;
  const sampleRate = Number(rate);
  const count = h.len(indices);
  const frames = Math.max(Math.trunc(Math.floor(sampleRate * (count * 0.1))), 1);
  const nextFrames = Math.min(frames, Math.trunc(Math.ceil(sampleRate * pitch * LONGEST_SECONDS)));
  const out = new Int16Array(nextFrames);
  const letter = Math.trunc(Math.floor(sampleRate * (0.09 / speed)));
  const question = text.toLowerCase().endsWith("?");
  let offset = 0;
  for (const item of h.items(h.enumerate(h.iter(indices)))) {
    const [i, index] = item;
    if (offset >= nextFrames) break;
    const getResult = h.get(samples, index);
    if (getResult == null) continue;
    const sample = getResult;
    let shift = 2.8 * pitch + random() * 0.15;
    if (question && i >= count * 0.8) {
      const progress = (i - count * 0.8) / (count * 0.2);
      shift += progress * 0.1 + 0.1;
    }
    const length = Math.trunc(Math.floor(h.len(sample.data) / shift));
    for (const j of h.items(h.range(0, length))) {
      const from = Math.trunc(Math.floor(j * shift));
      const to = offset + j;
      if (from < h.len(sample.data) && to < nextFrames) {
        out[to] = sample.data[from];
      }
    }
    offset += letter;
  }
  return [rate, out];
}

export function wav(rate: number, samples: number[], pitch: number, volume: number) {
  const played = Math.max(Math.round(Number(rate) * pitch), 1.0);
  const kept = Math.min(samples.length, Math.trunc(played * LONGEST_SECONDS));
  const gain = h.clamp(volume / 100.0, 0.0, 1.0);
  const every = Math.max(h.div_ceil(kept * 2, MOST_BYTES - 44), 1);
  const nextRate = Math.trunc(Math.round(played / every));
  const count = Math.ceil(kept / every);
  const bytes = new Uint8Array(44 + count * 2);
  const view = new DataView(bytes.buffer);
  bytes.set(fileBytes.RIFF);
  bytes.set(fileBytes.WAVE_FORMAT, 8);
  bytes.set(fileBytes.data, 36);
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
    view.setInt16(44 + i * 2, h.clamp(Math.round((sum / (end - start)) * gain), -32768, 32767), true);
  }
  return bytes;
}

export function hasLink(text: string) {
  return ["http://", "https://"].some((scheme) =>
    h.any(h.match_indices(text, scheme), (item) => {
      const at = item[0];
      return h.is_some_and(
        h.chars(text.slice(at + scheme.length, undefined)).next(),
        (c) => !h.is_whitespace(c),
      );
    }),
  );
}

export class Animalese {
  host = new Host();
  room = "";

  /** The quality folder the samples come from, once loading started. */
  folder = "";

  /** The samples by index (sound01 is 0), as their own rate and channel 0. */
  samples: (Sample | undefined)[] = [];
  random = 0;

  /** The next sample of the folder being loaded, one after another as the original awaits each. */
  fetch(index: number) {
    if (index >= SOUNDS) return;
    const tag = `sound:${this.folder}:${index}`;
    const request = h.http_HttpRequest_get(url(this.folder, index));
    const answer = this.host.ask("http.fetch", request, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "room") {
      if (h.has(answer, "ok")) {
        const room = answer.ok;
        if (this.room.length === 0) {
          this.room = h.as_str(h.get(room, "id")) ?? "";
        }
      }
      return;
    }
    const parts = h.split(tag, ":");
    const entry = [parts.next(), parts.next(), h.and_then(parts.next(), (i) => h.ok(h.parse(i)))] as const;
    if (!(entry[0] != null && entry[0] === "sound" && entry[1] != null && entry[2] != null)) return;
    const nextFolder = entry[1];
    const index = entry[2];
    if (!h.equal(nextFolder, this.folder)) return;
    let sample;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      sample = h.and_then(
        h.and_then(h.filter(h.ok(value), h.http_HttpResponse_is_success), (response) =>
          h.ok(h.http_body(response)),
        ),
        (file) => readWav(file),
      );
    } else {
      sample = undefined;
    }
    const nextSample = sample;
    if (nextSample != null) {
      this.samples[index] = nextSample;
      this.fetch(index + 1);
    }
  }

  withRandom() {
    let x = Math.max(this.random, 1);
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    this.random = x;
    return (Math.imul(x, 0x4f6cdd1d) >>> 0) / 4294967296;
  }

  withMessage(event: Event) {
    if (!h.equal(event.room, this.room)) return;
    const messageResult = h.message(event);
    if (messageResult == null) return;
    const message = messageResult;
    const text = h.is_empty(message.body_raw) ? h.clone(message.body) : h.clone(message.body_raw);
    if (h.is_empty(text) || message.author.bot) return;
    let nextLimit;
    const limit = integerSetting(this.host, "max_length");
    if (limit === 0) {
      nextLimit = 100;
    } else {
      nextLimit = limit;
    }
    if (
      hasLink(text) ||
      Math.trunc(h.encode_utf16(text).count()) > nextLimit ||
      (!this.host.boolean("own") && event.own)
    )
      return;
    const entry = [numericSetting(this.host, "pitch"), numericSetting(this.host, "speed")] as const;
    const [pitch, speed] = entry;
    const samples = h.take(this.samples, (next) => (this.samples = next));
    const made = babble(text, samples, pitch, speed, () => this.withRandom());
    this.samples = samples;
    if (made == null) return;
    const [rate, nextBabble] = made;
    const sound = wav(rate, nextBabble, pitch, numericSetting(this.host, "volume"));
    post("audio.play", {
      sound_base64: h.base64_encode(sound),
      volume: 100,
    });
  }

  activate() {
    this.host.load(manifest);
    this.random = appNowMs() ^ 0x9e37_79b9_7f4a_7c15;
    const answer = this.host.ask("rooms.selected", {}, "room");
    if (answer != null) {
      this.handleReply("room", answer);
    }
    this.folder = folder(this.host.string("quality"));
    this.samples = Array.from(
      {
        length: SOUNDS,
      },
      () => undefined,
    );
    this.fetch(0);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        const form = uiLib.row([
          uiLib.settings_form(["volume", "speed", "pitch", "max_length", "own", "quality"]),
        ]);
        uiLib.set_slot("settings.page", uiLib.tree(uiLib.group("Animalese", [form])));
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    } else if (event?.kind === "message_create") {
      this.withMessage(event);
    }
  }
}

export class Sample {
  rate = 0;
  data: number[] = [];
}

const plugin = new Animalese();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
