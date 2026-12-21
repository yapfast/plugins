import { register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** How a server is muted for a setting, as `discord.set_mute` takes it. */
export function muting(setting: string) {
  if (setting === "always") return "always";
  if (setting === "hour")
    return {
      minutes: 60,
    };
  if (setting === "day")
    return {
      minutes: 1440,
    };
}

export class NewServer {
  host = new Host();

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    if (event.kind !== "server_join") return;
    const payload = event.payload;
    const entry = [
      h.as_str(h.get(payload, "server")),
      h.as_str(h.get(payload, "name")) ?? "a server",
    ] as const;
    if (entry[0] == null) return;
    const [server, name] = entry;
    const mutingResult = muting(this.host.string("mute"));
    if (mutingResult == null) return;
    const how = mutingResult;
    post("discord.set_mute", {
      room: server,
      muting: how,
    });
    if (this.host.boolean("toast")) {
      uiLib.toast(`Muted ${name}, which you just joined`);
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "menu") return;
    const action = input.action;
    const target = input.target;
    if (action !== "apply") return;
    const how = muting(this.host.string("mute"));
    if (how != null) {
      post("discord.set_mute", {
        room: target,
        muting: how,
      });
      if (this.host.boolean("toast")) {
        uiLib.toast("Muted the server");
      }
    } else {
      uiLib.toast("Mute is set to Never, so there is nothing to apply");
    }
  }
}

const plugin = new NewServer();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
