import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { Request, answer as requestAnswer, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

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

/** Whether the answer to `voice.state` is a call at all. */
export function inCall(call: Json) {
  return h.is_some_and(h.as_str(h.get(call, "room")), (room) => !h.is_empty(room));
}

export class ToggleVideoBind {
  host = new Host();

  /** `voice.state` has answered: ask for the opposite of the camera's state, or say there is no call. */
  flip(answer: Answer) {
    const filterResult = h.filter(requestAnswer(answer), inCall);
    if (filterResult == null) {
      if (this.host.boolean("say_no_call")) {
        uiLib.toast_icon("Join a call to turn a camera on", "eye-off");
      }
      return;
    }
    const call = filterResult;
    const on = !cameraOn(call);
    const nextAnswer = voiceLib.set_camera(on).ask(this.host, on ? "on" : "off");
    if (nextAnswer != null) {
      this.said(on, nextAnswer);
    }
  }

  /** A camera request has been answered: say so, if asked. A failed one (the call ended between the two calls) is quiet. */
  said(on: boolean, answer: Answer) {
    if (refusal(answer) == null && this.host.boolean("say_result")) {
      uiLib.toast_icon(on ? "Camera on" : "Camera off", on ? "eye" : "eye-off");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "state") {
        this.flip(answer);
      } else if (asStrResult === "on") {
        this.said(true, answer);
      } else if (asStrResult === "off") {
        this.said(false, answer);
      }
    }
  }

  handleInput(input: Input) {
    let entry;
    let answer;
    if (input.kind === "keybind") {
      const action = input.action;
      if (
        action === "toggle_camera" &&
        ((entry = Request.create("voice.state", {}).ask(this.host, "state")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.flip(answer);
      }
    }
  }
}

const plugin = new ToggleVideoBind();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
