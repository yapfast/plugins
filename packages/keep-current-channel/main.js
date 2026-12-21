import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
export const KEY = "previous_room";
export function kept(room, dm, thread, include_dms, include_threads) {
  return h.starts_with(room, "discord:") && (include_dms || !dm) && (include_threads || !thread);
}
export class KeepCurrentChannel {
  host = new hostLib.Host();
  started = false;
  $restore() {
    if (this.started) {
      return;
    }

    let saved = hostLib.get(this.host, KEY);
    let value1 = h.filter(saved, (r) => !h.is_empty(r));
    if (!(value1 != null)) {
      this.started = true;
      return;
    }
    let room = value1;
    if (!this.host.boolean("restore")) {
      this.started = true;
      return;
    }

    {
      const value2 = requestLib.Request.new_("discord.open_room", { room: room }).$call();
      if (h.has(value2, "ok")) {
        this.started = true;
      } else if (
        h.has(value2, "error") &&
        (() => {
          let message = value2.error?.message ?? value2.denied?.reason;
          return h.contains(message, "can't see") || h.contains(message, "no room");
        })()
      ) {
        let message = value2.error?.message ?? value2.denied?.reason;

        hostLib.remove(this.host, KEY);
        this.started = true;
      } else {
      }
    }
  }
  $remember(room, payload) {
    let dm = (h.as_bool(payload?.["dm"]) ?? false) || (h.as_bool(payload?.["group"]) ?? false);
    let thread = (h.as_bool(payload?.["thread"]) ?? false) || h.is_string(payload?.["parent"]);
    if (kept(room, dm, thread, this.host.boolean("include_dms"), this.host.boolean("include_threads"))) {
      hostLib.put(this.host, KEY, room);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$restore();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    {
      const value3 = h.as_str(h.to_string(event.kind));
      if (value3 === "account_ready") {
        this.$restore();
      } else if (value3 === "room_selected") {
        if (h.as_bool(event.payload?.["start"]) ?? false) {
          return undefined;
        }

        if (!this.started) {
          this.$restore();
        }

        {
          let value4;
          let room;
          if (this.started && ((value4 = event.room), value4 != null) && ((room = value4), true)) {
            let payload = h.clone(event.payload);
            this.$remember(room, payload);
          }
        }
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new KeepCurrentChannel();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
