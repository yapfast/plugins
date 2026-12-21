import { call, register, setting } from "@yapfast/sdk";
import { replies, value } from "../../kit/replies";
import { toast_icon as toast } from "../../kit/ui";

const { receive, event } = replies();

register({
  event,
  input({ kind, action }) {
    if (kind !== "keybind" || action !== "toggle_camera") return;

    receive(call("voice.state"), (reply) => {
      const state = value(reply);
      if (!state?.room) {
        if (setting("say_no_call", true)) toast("Join a call to turn a camera on", "eye-off");
        return;
      }

      const on = !state.video && !state.people?.some((person) => person.own && person.video);
      receive(call("voice.set_camera", { on }), (result) => {
        if (value(result) && setting("say_result", false)) {
          toast(on ? "Camera on" : "Camera off", on ? "eye" : "eye-off");
        }
      });
    });
  },
});
