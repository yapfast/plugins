import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export function next(in_call, saved, current, wanted) {
  if (in_call) {
    return saved == null && !h.equal(current, wanted) ? (() => wanted)() : undefined;
  } else {
    current;
    return h.map(
      h.filter(saved, (saved1) => !h.equal(saved1, wanted)),
      h.to_owned,
    );
  }
}
export class Active {
  host = new hostLib.Host();
  $current() {
    const value2 = this.host.ask("account.me", {}, "me");
    if (value2 != null && h.has(value2, "ok")) {
      let me = value2.ok;
      return h.as_str(me?.["status"]) ?? "online";
    } else {
      return "online";
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "voice_state")) {
      return undefined;
    }

    let in_call = h.is_string(event.payload?.["room"]);
    let saved = this.host.get("saved");
    let wanted = this.host.string("status");
    let current = this.$current();
    {
      let status = next(in_call, saved, current, wanted);
      if (status != null) {
        if (in_call) {
          this.host.put("saved", current);
        } else {
          this.host.remove("saved");
        }

        hostLib.post("discord.set_status", { status: status });
      } else {
        if (!in_call && saved != null) {
          this.host.remove("saved");
        }
      }
    }
    return undefined;
  }
}
const plugin = new Active();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
