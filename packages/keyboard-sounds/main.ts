import { post, register, type Answer } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  base64_encode as base64Encode,
  get as getField,
  http_HttpResponse_is_success as isHttpSuccess,
  http_body as httpBody,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";
export const AUDIO_LOAD = "audio.load";
export const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/keyboardSounds";
export const IGNORED_KEYS = [
  "CapsLock",
  "ShiftLeft",
  "ShiftRight",
  "ControlLeft",
  "ControlRight",
  "AltLeft",
  "AltRight",
  "MetaLeft",
  "MetaRight",
  "ArrowUp",
  "ArrowRight",
  "ArrowLeft",
  "ArrowDown",
  "MediaPlayPause",
  "MediaStop",
  "MediaTrackNext",
  "MediaTrackPrevious",
  "MediaSelect",
  "MediaEject",
  "MediaVolumeUp",
  "MediaVolumeDown",
  "AudioVolumeUp",
  "AudioVolumeDown",
];
export const ARROWS = ["ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"];

function pack(name: string) {
  const osu = name === "osu";
  const base = BASE + (osu ? "/osu/" : "/operagx/");
  return {
    others: osu
      ? [1, 2, 3, 4].map((n) => base + "key-press-" + n + ".mp3")
      : [1, 2, 3].map((n) => base + "click" + n + ".wav"),
    backspace: [base + (osu ? "key-delete.mp3" : "backspace.wav")],
    caps: osu ? [base + "key-caps.mp3"] : [],
    enter: osu ? [base + "key-confirm.mp3"] : [],
    arrows: osu ? [base + "key-movement.mp3"] : [],
  };
}

const host = new Host();
const pressed = new Set<string>();
const requested = new Set<string>();
const sounds = new Map<
  string,
  | {
      sound: string;
    }
  | {
      sound_base64: string;
    }
>();
let chosen = pack("operagx");
let warned = false;
let rolls = 0;

function load() {
  chosen = pack(host.string("sound"));
  for (const url of Object.values(chosen).flat()) {
    if (sounds.has(url) || requested.has(url)) continue;
    requested.add(url);
    const answer = host.ask(
      "http.fetch",
      {
        url,
        method: "GET",
        headers: [],
      },
      url,
    );
    if (answer) downloaded(url, answer);
  }
}

function downloaded(url: string, answer: Answer) {
  requested.delete(url);
  const response = answer !== "unsupported" && "ok" in answer ? answer.ok : null;
  const body = response && isHttpSuccess(response) ? httpBody(response) : undefined;
  if (!(body instanceof Uint8Array || Array.isArray(body)) || !body.length) {
    if (!warned) ui.toast("Keyboard Sounds couldn't download its sounds from GitHub");
    warned = true;
    return;
  }
  // Keep the bytes playable while audio.load is pending or unavailable.
  const payload = {
    sound_base64: base64Encode(body),
  };
  sounds.set(url, payload);
  const loaded = host.ask(AUDIO_LOAD, payload, "load " + url);
  if (loaded) remember(url, loaded);
}

function remember(url: string, answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer)) return;
  const sound = getField(answer.ok, "sound");
  if (typeof sound === "string")
    sounds.set(url, {
      sound,
    });
}

function soundsFor(code: string, key?: string) {
  if (
    IGNORED_KEYS.includes(code) &&
    !(chosen.caps.length && key && (key === "CapsLock" || ARROWS.includes(key)))
  )
    return;
  if (code === "Backspace") return chosen.backspace;
  if (code === "CapsLock") return chosen.caps;
  if (code === "Enter" && chosen.enter.length) return chosen.enter;
  if (ARROWS.includes(code)) return chosen.arrows;
  return chosen.others;
}

function play(code: string, key?: string) {
  if (pressed.has(code)) return;
  const urls = soundsFor(code, key);
  if (!urls) return;
  pressed.add(code);
  const ready = urls.filter((url) => sounds.has(url));
  if (!ready.length) return;
  let seed = appNowMs() ^ ++rolls ^ 0x9e37_79b9_7f4a_7c15;
  seed = Math.imul(seed ^ (seed >> 33), 0xff51_afd7_ed55_8ccd) >>> 0;
  const index = ((seed ^ (seed >> 33)) >>> 0) % ready.length;
  const volume = Math.min(100, Math.max(0, integerSetting(host, "volume")));
  post("audio.play", {
    ...sounds.get(ready[index]),
    volume,
  });
}

register({
  activate() {
    host.load(manifest);
    load();
  },
  event(batch) {
    const { settings, replies } = host.absorb(batch);
    for (const [tag, answer] of replies) {
      if (tag.startsWith("load ")) remember(tag.slice(5), answer);
      else downloaded(tag, answer);
    }
    if (settings.includes("sound")) load();
    for (const { kind, payload } of batch.events) {
      if (!("code" in payload)) continue;
      if (kind === "key_down") play(payload.code, payload.key);
      if (kind === "key_up") pressed.delete(payload.code);
    }
  },
});
