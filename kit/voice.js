import * as h from "./helpers";
import * as requestLib from "./request";
export const MAX_PERCENT = 400;
export function set_volume(person, stream, percent) {
  return requestLib.Request.new_("voice.set_person_volume", {
    person: person,
    stream: stream,
    percent: Math.min(percent, MAX_PERCENT),
  });
}
export function volume_request(person, stream) {
  return requestLib.Request.new_("voice.person_volume", { person: person, stream: stream });
}
export function volume(person, stream) {
  return requestLib.answer(volume_request(person, stream).$call());
}
export function set_camera(on) {
  return requestLib.Request.new_("voice.set_camera", { on: on });
}
export function go_live(resolution, fps) {
  let payload = Object.create(null);
  {
    let resolution2 = resolution;
    if (resolution2 != null) {
      h.insert(payload, "resolution", h.from(h.enumName(resolution2)));
    }
  }
  {
    let fps4 = fps;
    if (fps4 != null) {
      h.insert(payload, "fps", h.from(h.clamp(fps4, 1, 120)));
    }
  }
  return requestLib.Request.new_("voice.go_live", payload);
}
export function go_live_with(resolution, fps, source, audio) {
  let request = go_live(resolution, fps);
  {
    let value5;
    let source6;
    let payload;
    if (
      ((value5 = [source, h.as_object_mut(request.payload)]), value5[0] != null && value5[1] != null) &&
      ((source6 = value5[0]), true) &&
      ((payload = value5[1]), true)
    ) {
      h.insert(payload, "source", source6);
    }
  }
  {
    let value7;
    let audio8;
    let payload;
    if (
      ((value7 = [audio, h.as_object_mut(request.payload)]), value7[0] != null && value7[1] != null) &&
      ((audio8 = value7[0]), true) &&
      ((payload = value7[1]), true)
    ) {
      h.insert(payload, "audio", h.from(audio8));
    }
  }
  return request;
}
export function stop_live() {
  return requestLib.Request.new_("voice.stop_live", {});
}
export function join(room, video) {
  return requestLib.Request.new_("voice.join", { room: room.trim(), video: video });
}
export function leave() {
  return requestLib.Request.new_("voice.leave", {});
}
export const JOINED = "voice_join";
export const LEFT = "voice_leave";
export class PersonVolume {
  percent = 0;
  muted = false;
}
export class VoiceMove {
  person = "";
  name = "";
  room = "";
  static read(payload) {
    return h.filter(h.ok(h.clone(payload)), (m) => !h.is_empty(m.person));
  }
}
export class Resolution {
  $name() {
    const value9 = this;
    if (value9 === "480") {
      return "480";
    } else if (value9 === "720") {
      return "720";
    } else if (value9 === "1080") {
      return "1080";
    } else if (value9 === "1440") {
      return "1440";
    } else if (value9 === "Source") {
      return "source";
    }
  }
  static parse(word) {
    const value10 = h.as_str(h.trim_end_matches(word.trim(), ["p", "P"]).toLowerCase());
    if (value10 === "480") {
      return "480";
    } else if (value10 === "720") {
      return "720";
    } else if (value10 === "1080") {
      return "1080";
    } else if (value10 === "1440") {
      return "1440";
    } else if (value10 === "source") {
      return "Source";
    } else {
      return undefined;
    }
  }
}
export const set_muted = (muted) => h.call_send("voice.set", { muted }),
  set_deafened = (deafened) => h.call_send("voice.set", { deafened });
