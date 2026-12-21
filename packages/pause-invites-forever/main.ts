import { register, type Answer } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { equal } from "../../kit/helpers";
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import { server_id as serverId } from "../../kit/text";
import { toast_icon as toast } from "../../kit/ui";

const host = new Host();
function finished(action: string, answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || equal(answer.ok, { variant: "Bool", data: false })) {
    toast(`Couldn't ${action} the invites: ${refusal(answer) ?? "Discord said no"}`, "close");
    return;
  }
  if (!host.boolean("say_done")) return;
  if (action === "pause") toast("Invites paused with no end", "pause");
  else toast("Invites let in again", "play");
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  input({ kind, action, target }) {
    if (kind !== "menu" || (action !== "pause" && action !== "resume")) return;
    const server = serverId(target?.trim() ?? "");
    if (!server) {
      toast("Couldn't tell which server that is.", "close");
      return;
    }
    const answer = host.ask("servers.set_invites_disabled", { server, disabled: action === "pause" }, action);
    if (answer) finished(action, answer);
  },
  event(batch) {
    for (const [action, answer] of host.absorb(batch).replies) {
      if (action === "pause" || action === "resume") finished(action, answer);
    }
  },
});
