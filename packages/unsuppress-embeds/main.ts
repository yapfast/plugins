import { call, register, setting } from "@yapfast/sdk";
import { replies, value } from "../../kit/replies";
import { toast_icon as toast } from "../../kit/ui";

const { receive, event } = replies();

register({
  event,
  input({ kind, action, room, target }) {
    if (kind !== "menu" || !target || (action !== "suppress" && action !== "unsuppress")) return;
    if (!room) {
      toast("Couldn't tell which conversation that message is in.", "close");
      return;
    }

    const suppress = action === "suppress";
    receive(call("messages.suppress_embeds", { room, message: target, suppress }), (reply) => {
      if (reply !== "unsupported" && "error" in reply) {
        toast(`Couldn't ${suppress ? "hide" : "show"} the embeds: ${reply.error.message}`, "close");
      } else if (value(reply) && setting("say_done", true)) {
        toast(suppress ? "Embeds hidden" : "Embeds shown again", suppress ? "eye-off" : "image");
      }
    });
  },
});
