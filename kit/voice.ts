import type { ShareSource } from "@yapfast/sdk";
import * as h from "./helpers";
import { Request, answer as requestAnswer } from "./request";
export const MAX_PERCENT = 400;
export function set_volume(person: string, stream: boolean, percent: number) {
  return Request.create("voice.set_person_volume", {
    person,
    stream,
    percent: Math.min(percent, MAX_PERCENT),
  });
}
export function volume_request(person: string, stream: boolean) {
  return Request.create("voice.person_volume", { person, stream });
}
export function volume(person: string, stream: boolean) {
  return requestAnswer(volume_request(person, stream).call());
}
export function set_camera(on: boolean) {
  return Request.create("voice.set_camera", { on });
}
export function go_live_with(
  resolution: string | undefined,
  fps: number | undefined,
  source?: ShareSource,
  audio?: string,
) {
  return Request.create("voice.go_live", {
    resolution: resolution == null ? undefined : h.enumName(resolution),
    fps: fps == null ? undefined : h.clamp(fps, 1, 120),
    source: source ?? undefined,
    audio: audio ?? undefined,
  });
}
export const go_live = go_live_with;
export function stop_live() {
  return Request.create("voice.stop_live", {});
}
export function join(room: string, video: boolean) {
  return Request.create("voice.join", { room: room.trim(), video });
}
export const Resolution = {
  parse(word: string) {
    const size = word
      .trim()
      .replace(/[pP]+$/, "")
      .toLowerCase();
    if (size === "source") return "Source";
    if (["480", "720", "1080", "1440"].includes(size)) return size;
  },
};
export const set_muted = (muted: boolean) => h.call_send("voice.set", { muted });
export const set_deafened = (deafened: boolean) => h.call_send("voice.set", { deafened });
