import * as fileBytes from "../../kit/markers";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/animalese";
export const SOUNDS = 30;
export const LONGEST_SECONDS = 10.0;
export const MOST_BYTES = 512 << 10;
export function folder(quality) {
  const value1 = quality;
  if (value1 === "med") {
    return "med";
  } else if (value1 === "low" || value1 === "lowest") {
    return "low";
  } else {
    return "high";
  }
}
export function url(folder2, index) {
  return `${BASE}/${folder2}/sound${h.format(index + 1, "02")}.wav`;
}
export function sounds(text) {
  let lower = h.collect(h.chars(text.toLowerCase()));
  let out = [];
  let i = 0;
  while (i < h.len(lower)) {
    let c = lower[i];
    let next = h.get(lower, i + 1);
    let previous = h.map(h.checked_sub(i, 1), (at) => lower[at]);
    if (h.equal(c, "s") && h.equal(next, "h")) {
      out = h.append(out, 26);
      i += 1;
    } else {
      if (h.equal(c, "t") && h.equal(next, "h")) {
        out = h.append(out, 27);
        i += 1;
      } else {
        if (
          h.equal(c, "h") &&
          (() => {
            const value3 = previous;
            if (value3 != null && (value3 === "s" || value3 === "t")) {
              return true;
            } else {
              return false;
            }
          })()
        ) {
        } else {
          if (h.equal(c, ",") || h.equal(c, "?")) {
            out = h.append(out, 29);
          } else {
            if (h.equal(c, previous)) {
            } else {
              if (h.is_ascii_lowercase(c)) {
                out = h.append(out, h.integer(c) - h.integer("a"));
              }
            }
          }
        }
      }
    }

    i += 1;
  }

  return out;
}
export function read_wav(file) {
  const bytes = file instanceof Uint8Array ? file : new Uint8Array(file);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = (at) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (magic(0) !== "RIFF" || magic(8) !== "WAVE") return;
  let channels = 0,
    rate;
  for (let at = 12; at + 8 <= bytes.length;) {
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
      return { rate, data };
    }
    at += length + (length & 1);
  }
}
export function babble(text, samples, pitch, speed, random) {
  let indices = sounds(text);
  if (h.is_empty(indices)) {
    return undefined;
  }

  let rate = h.map(h.flatten(h.iter(samples)), (sample) => sample.rate).next() ?? 44_100;
  let sample_rate = Number(rate);
  let count = h.len(indices);
  let frames = Math.max(h.integer(Math.floor(sample_rate * (count * 0.1))), 1);
  let frames9 = Math.min(frames, h.integer(Math.ceil(sample_rate * pitch * LONGEST_SECONDS)));
  let out = new Int16Array(frames9);
  let letter = h.integer(Math.floor(sample_rate * (0.09 / speed)));
  let question = h.ends_with(text.toLowerCase(), "?");
  let offset = 0;
  for (const item10 of h.items(h.enumerate(h.iter(indices)))) {
    let i = item10[0];
    let index = item10[1];
    if (offset >= frames9) {
      break;
    }

    let value11 = h.get(samples, index);
    if (!(value11 != null && value11 != null)) {
      continue;
    }
    let sample = value11;
    let shift = 2.8 * pitch + random() * 0.15;
    let i12 = i;
    if (question && i12 >= count * 0.8) {
      let progress = (i12 - count * 0.8) / (count * 0.2);
      shift += progress * 0.1 + 0.1;
    }

    let length = h.integer(Math.floor(h.len(sample.data) / shift));
    for (const item13 of h.items(h.range(0, length))) {
      let j = item13;
      let from = h.integer(Math.floor(j * shift));
      let to = offset + j;
      if (from < h.len(sample.data) && to < frames9) {
        out[to] = sample.data[from];
      }
    }
    offset += letter;
  }
  return [rate, out];
}
export function wav(rate, samples, pitch, volume) {
  let played = Math.max(Math.round(Number(rate) * pitch), 1.0);
  let kept = Math.min(h.len(samples), h.integer(played * LONGEST_SECONDS));
  let gain = h.clamp(volume / 100.0, 0.0, 1.0);
  let every = Math.max(h.div_ceil(kept * 2, MOST_BYTES - 44), 1);
  let rate14 = h.integer(Math.round(played / every));
  const count = Math.ceil(kept / every);
  const bytes = new Uint8Array(44 + count * 2);
  const view = new DataView(bytes.buffer);
  bytes.set(fileBytes.RIFF);
  bytes.set(fileBytes.WAVE_FORMAT, 8);
  bytes.set(fileBytes.data, 36);
  for (const [at, n] of [
    [4, bytes.length - 8],
    [16, 16],
    [24, rate14],
    [28, rate14 * 2],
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
export function has_link(text) {
  return h.any(h.iter(["http://", "https://"]), (scheme) =>
    h.any(h.match_indices(text, scheme), (arg16) => {
      let at = arg16[0];
      return h.is_some_and(
        h.chars(text.slice(at + h.len(scheme), undefined)).next(),
        (c) => !h.is_whitespace(c),
      );
    }),
  );
}
export class Animalese {
  host = new hostLib.Host();
  room = "";
  folder = "";
  samples = [];
  random = 0;
  $fetch(index) {
    if (index >= SOUNDS) {
      return;
    }

    let tag = `sound:${this.folder}:${index}`;
    let request = h.http_HttpRequest_get(url(this.folder, index));
    {
      let answer = this.host.ask("http.fetch", request, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    if (h.equal(tag, "room")) {
      {
        let value18;
        let room;
        if (
          ((value18 = answer), h.has(value18, "ok")) &&
          ((room = value18.ok), true) &&
          h.is_empty(this.room)
        ) {
          this.room = h.as_str(room?.["id"]) ?? "";
        }
      }
      return;
    }

    let parts = h.split(tag, ":");
    let value19 = [parts.next(), parts.next(), h.and_then(parts.next(), (i) => h.ok(h.parse(i)))];
    if (!(value19[0] != null && value19[0] === "sound" && value19[1] != null && value19[2] != null)) {
      return;
    }
    let folder20 = value19[1];
    let index = value19[2];
    if (!h.equal(folder20, this.folder)) {
      return;
    }

    let sample21;
    {
      const value22 = answer;
      if (h.has(value22, "ok")) {
        let value = value22.ok;
        sample21 = h.and_then(
          h.and_then(h.filter(h.ok(value), h.http_HttpResponse_is_success), (response) =>
            h.ok(h.http_body(response)),
          ),
          (file) => read_wav(file),
        );
      } else {
        sample21 = undefined;
      }
    }
    {
      let sample24 = sample21;
      if (sample24 != null) {
        this.samples[index] = sample24;
        this.$fetch(index + 1);
      }
    }
  }
  $random() {
    let x = Math.max(this.random, 1);
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    this.random = x;
    return (Math.imul(x, 0x4f6cdd1d) >>> 0) / 4294967296;
  }
  $message(event) {
    if (!h.equal(event.room, h.as_str(this.room))) {
      return;
    }

    let value25 = h.message(event);
    if (!(value25 != null)) {
      return;
    }
    let message = value25;
    let text26;
    if (h.is_empty(message.body_raw)) {
      text26 = h.clone(message.body);
    } else {
      text26 = h.clone(message.body_raw);
    }

    if (h.is_empty(text26) || message.author.bot) {
      return;
    }

    let limit27;
    {
      const value28 = hostLib.integer(this.host, "max_length");
      if (value28 === 0) {
        limit27 = 100;
      } else {
        let limit = value28;
        limit27 = limit;
      }
    }
    if (
      has_link(text26) ||
      h.integer(h.encode_utf16(text26).count()) > limit27 ||
      (!this.host.boolean("own") && event.own)
    ) {
      return;
    }

    let value29 = [hostLib.number(this.host, "pitch"), hostLib.number(this.host, "speed")];
    let pitch = value29[0];
    let speed = value29[1];
    let samples = h.take(this.samples, (next) => (this.samples = next));
    let made = babble(text26, samples, pitch, speed, () => this.$random());
    this.samples = samples;
    let value30 = made;
    if (!(value30 != null)) {
      return;
    }
    let rate = value30[0];
    let babble31 = value30[1];
    let sound = wav(rate, babble31, pitch, hostLib.number(this.host, "volume"));
    hostLib.post("audio.play", { sound_base64: h.base64_encode(sound), volume: 100 });
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.random = hostLib.now_ms() ^ 0x9e37_79b9_7f4a_7c15;
    {
      let answer = this.host.ask("rooms.selected", {}, "room");
      if (answer != null) {
        this.$reply("room", answer);
      }
    }
    this.folder = folder(this.host.string("quality"));
    this.samples = Array.from({ length: SOUNDS }, () => undefined);
    this.$fetch(0);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item33 of h.items(answers.replies)) {
      let tag = item33[0];
      let answer = item33[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    let value34;
    let slot;
    let id;
    if (
      ((value34 = input), value34?.kind === "widget") &&
      ((slot = value34.slot), true) &&
      ((id = value34.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      let form = uiLib.row([
        uiLib.settings_form(["volume", "speed", "pitch", "max_length", "own", "quality"]),
      ]);
      uiLib.set_slot("settings.page", uiLib.tree(uiLib.group("Animalese", [form])));
    }
  }
  $event(_ctx, event) {
    {
      const value35 = event;
      if (value35?.kind === "room_selected") {
        this.room = event.room ?? "";
      } else if (value35?.kind === "message_create") {
        this.$message(event);
      } else {
      }
    }
    return undefined;
  }
}
export class Sample {
  rate = 0;
  data = [];
}
const plugin = new Animalese();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
