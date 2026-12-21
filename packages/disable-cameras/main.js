import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const AGAIN_MS = 1000;
export function camera_on(call) {
  return (
    (h.as_bool(call?.["video"]) ?? false) ||
    h.any(
      h.iter(h.as_array(call?.["people"])),
      (p) => (h.as_bool(p?.["own"]) ?? false) && (h.as_bool(p?.["video"]) ?? false),
    )
  );
}
export function must_stop(mode, window_s, joined_at, now) {
  return (
    h.equal(mode, "always") ||
    (h.equal(mode, "join") && h.saturating_sub(now, joined_at) <= h.integer(Math.max(window_s, 0)) * 1000)
  );
}
export class DisableCameras {
  host = new hostLib.Host();
  room = undefined;
  joined_at = 0;
  asked_at = undefined;
  told_room = false;
  cameraRequest = 0;
  first_seen = false;
  hiding = false;
  $others() {
    let want = this.host.boolean("hide_others");
    if (h.equal(want, this.hiding)) {
      return;
    }

    if (h.is_ok(h.volume_hide_video(want, []))) {
      this.hiding = want;
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.first_seen = true;
    this.$others();
    return undefined;
  }
  $answered(ctx) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) this.$others();
    for (const [tag, answer] of answers.replies) this.$cameraResult(tag, answer);
  }
  $cameraResult(tag, answer) {
    if (tag !== String(this.cameraRequest) || this.told_room || answer?.ok !== true) return;
    this.told_room = true;
    uiLib.toast_icon("Disable Cameras turned your camera off", "eye-off");
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "voice_state")) {
      return undefined;
    }

    let value1 = [event.at, event.payload];
    let at = value1[0];
    let call = value1[1];
    let room = h.map(h.as_str(call?.["room"]), h.to_owned);
    if (!h.equal(room, this.room)) {
      this.room = room;
      this.joined_at = at;
      this.asked_at = undefined;
      this.told_room = false;
      this.cameraRequest++; // Discard answers from a previous call, even on rejoining the same room.
      this.hiding = false;
      this.$others();
      if (this.first_seen && this.room != null && h.equal(h.as_str(call?.["phase"]), "connected")) {
        this.joined_at = 0;
      }
    }

    this.first_seen = false;
    if (this.room == null || !camera_on(call)) {
      return undefined;
    }

    if (
      !must_stop(this.host.string("mode"), hostLib.integer(this.host, "join_seconds"), this.joined_at, at)
    ) {
      return undefined;
    }

    if (h.is_some_and(this.asked_at, (then) => h.saturating_sub(at, then) < AGAIN_MS)) {
      return undefined;
    }

    this.asked_at = at;
    const tag = String(++this.cameraRequest);
    const answer = voiceLib.set_camera(false).$ask(this.host, tag);
    if (answer != null) this.$cameraResult(tag, answer);

    return undefined;
  }
}
const plugin = new DisableCameras();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
