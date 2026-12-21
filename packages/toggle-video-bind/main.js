import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export function camera_on(call) {
  return (
    (h.as_bool(call?.["video"]) ?? false) ||
    h.any(
      h.iter(h.as_array(call?.["people"])),
      (p) => (h.as_bool(p?.["own"]) ?? false) && (h.as_bool(p?.["video"]) ?? false),
    )
  );
}
export function in_call(call) {
  return h.is_some_and(h.as_str(call?.["room"]), (room) => !h.is_empty(room));
}
export class ToggleVideoBind {
  host = new hostLib.Host();
  $flip(answer) {
    let value1 = h.filter(requestLib.answer(answer), in_call);
    if (!(value1 != null)) {
      if (this.host.boolean("say_no_call")) {
        uiLib.toast_icon("Join a call to turn a camera on", "eye-off");
      }

      return;
    }
    let call = value1;
    let on = !camera_on(call);
    {
      let value2;
      let answer3;
      if (
        ((value2 = voiceLib.set_camera(on).$ask(
          this.host,
          (() => {
            if (on) {
              return "on";
            } else {
              return "off";
            }
          })(),
        )),
        value2 != null) &&
        ((answer3 = value2), true)
      ) {
        this.$said(on, answer3);
      }
    }
  }
  $said(on, answer) {
    if (requestLib.refusal(answer) == null && this.host.boolean("say_result")) {
      uiLib.toast_icon(
        (() => {
          if (on) {
            return "Camera on";
          } else {
            return "Camera off";
          }
        })(),
        (() => {
          if (on) {
            return "eye";
          } else {
            return "eye-off";
          }
        })(),
      );
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item4 of h.items(answers.replies)) {
      let tag = item4[0];
      let answer = item4[1];
      {
        const value5 = h.as_str(tag);
        if (value5 === "state") {
          this.$flip(answer);
        } else if (value5 === "on") {
          this.$said(true, answer);
        } else if (value5 === "off") {
          this.$said(false, answer);
        } else {
        }
      }
    }
  }
  $input(_ctx, input) {
    let value6;
    let action;
    let value7;
    let answer;
    if (
      ((value6 = input), value6?.kind === "keybind") &&
      ((action = value6.action), true) &&
      h.equal(action, "toggle_camera") &&
      ((value7 = requestLib.Request.new_("voice.state", {}).$ask(this.host, "state")), value7 != null) &&
      ((answer = value7), true)
    ) {
      this.$flip(answer);
    }
  }
}
const plugin = new ToggleVideoBind();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
