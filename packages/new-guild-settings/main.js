import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function muting(setting) {
  const value1 = setting;
  if (value1 === "always") {
    return "always";
  } else if (value1 === "hour") {
    return { minutes: 60 };
  } else if (value1 === "day") {
    return { minutes: 1440 };
  } else {
    return undefined;
  }
}
export class NewServer {
  host = new hostLib.Host();
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "server_join")) {
      return undefined;
    }

    let payload = event.payload;
    let value2 = [h.as_str(payload?.["server"]), h.as_str(payload?.["name"]) ?? "a server"];
    if (!(value2[0] != null)) {
      return undefined;
    }
    let server = value2[0];
    let name = value2[1];
    let value3 = muting(this.host.string("mute"));
    if (!(value3 != null)) {
      return undefined;
    }
    let how = value3;
    hostLib.post("discord.set_mute", { room: server, muting: how });
    if (this.host.boolean("toast")) {
      uiLib.toast(`Muted ${name}, which you just joined`);
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value4 = input;
    if (!(value4?.kind === "menu")) {
      return;
    }
    let action = value4.action;
    let target = value4.target;
    if (!h.equal(action, "apply")) {
      return;
    }

    {
      const value5 = muting(this.host.string("mute"));
      if (value5 != null) {
        let how = value5;

        hostLib.post("discord.set_mute", { room: target, muting: how });
        if (this.host.boolean("toast")) {
          uiLib.toast("Muted the server");
        }
      } else if (value5 == null) {
        uiLib.toast("Mute is set to Never, so there is nothing to apply");
      }
    }
  }
}
const plugin = new NewServer();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
