import { post, register, setting } from "@yapfast/sdk";
import { toast } from "../../kit/ui";

function muting(mode: string) {
  if (mode === "always") return "always";
  if (mode === "hour")
    return {
      minutes: 60,
    };
  if (mode === "day")
    return {
      minutes: 1440,
    };
}

function mute(room: string, joined?: string) {
  const duration = muting(setting("mute", "always"));
  if (!duration) {
    if (joined === undefined) toast("Mute is set to Never, so there is nothing to apply");
    return;
  }
  post("discord.set_mute", {
    room,
    muting: duration,
  });
  if (setting("toast", true))
    toast(joined === undefined ? "Muted the server" : `Muted ${joined}, which you just joined`);
}

register({
  event({ events }) {
    for (const { kind, payload } of events) {
      if (kind === "server_join" && "server" in payload && typeof payload.server === "string")
        mute(payload.server, typeof payload.name === "string" ? payload.name : "a server");
    }
  },
  input(input) {
    if (input.kind === "menu" && input.action === "apply" && input.target != null) mute(input.target);
  },
});
