import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const AGAIN_MS = 1000;

/** Whether the call says this account's camera is on: the call's own `video`, or the `video` of the person marked `own`. */
export function cameraOn(call: Json) {
  return (
    (h.as_bool(h.get(call, "video")) ?? false) ||
    h.any(
      h.iter(h.as_array(h.get(call, "people"))),
      (p) => (h.as_bool(p?.own) ?? false) && (h.as_bool(p?.video) ?? false),
    )
  );
}

/** Whether a camera on at `now` must go off, in `mode`, for a call joined at `joined_at`. */
export function mustStop(mode: string, windowS: number, joinedAt: number, now: number) {
  return (
    mode === "always" ||
    (mode === "join" && h.saturating_sub(now, joinedAt) <= Math.trunc(Math.max(windowS, 0)) * 1000)
  );
}

export class DisableCameras {
  host = new Host();

  /** The call being watched and when it was first seen. */
  room: string | undefined = undefined;
  joined_at = 0;
  asked_at: number | undefined = undefined;

  /** Whether this call's first switch-off was already explained with a toast. */
  told_room = false;
  cameraRequest = 0;

  /** No event heard since the plugin started yet. */
  first_seen = false;

  /** Other people's cameras are hidden by this plugin now. */
  hiding = false;

  /** Hides other people's cameras (`voice.hide_video`) while the setting is on, and shows them again when it goes off. */
  others() {
    const want = this.host.boolean("hide_others");
    if (want === this.hiding) return;
    if (h.is_ok(h.volume_hide_video(want, []))) {
      this.hiding = want;
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.first_seen = true;
    this.others();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) this.others();
    for (const [tag, answer] of answers.replies) this.cameraResult(tag, answer);
  }

  cameraResult(tag: string, answer: any) {
    if (tag !== String(this.cameraRequest) || this.told_room || answer?.ok !== true) return;
    this.told_room = true;
    uiLib.toast_icon("Disable Cameras turned your camera off", "eye-off");
  }

  handleEvent(event: Event) {
    if (event.kind !== "voice_state") return;
    let [at, call] = [event.at, event.payload];
    const room = h.as_str(h.get(call, "room"));
    if (!h.equal(room, this.room)) {
      this.room = room;
      this.joined_at = at;
      this.asked_at = undefined;
      this.told_room = false;
      this.cameraRequest++; // Discard answers from a previous call, even on rejoining the same room.
      this.hiding = false;
      this.others();
      if (this.first_seen && this.room != null && h.as_str(h.get(call, "phase")) === "connected") {
        this.joined_at = 0;
      }
    }
    this.first_seen = false;
    if (this.room == null || !cameraOn(call)) return;
    if (!mustStop(this.host.string("mode"), integerSetting(this.host, "join_seconds"), this.joined_at, at))
      return;
    if (h.is_some_and(this.asked_at, (then) => h.saturating_sub(at, then) < AGAIN_MS)) return;
    this.asked_at = at;
    const tag = String(++this.cameraRequest);
    const answer = voiceLib.set_camera(false).ask(this.host, tag);
    if (answer != null) this.cameraResult(tag, answer);
  }
}

const plugin = new DisableCameras();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
