import { register, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, post, putStored, removeStored } from "../../kit/host";

/** What to do for a call being on or off, given what was saved and what is set now: the status to put on, if any. */
export function next(inCall: boolean, saved: string | undefined, current: string, wanted: string) {
  if (inCall) return saved == null && current !== wanted ? wanted : undefined;
  return h.filter(saved, (nextSaved) => nextSaved !== wanted);
}

export class Active {
  host = new Host();

  current() {
    const askResult = this.host.ask("account.me", {}, "me");
    if (askResult != null && h.has(askResult, "ok")) {
      const me = askResult.ok;
      return h.as_str(h.get(me, "status")) ?? "online";
    } else {
      return "online";
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    if (event.kind !== "voice_state") return;
    const inCall = h.is_string(h.get(event.payload, "room"));
    const saved = getStored(this.host, "saved");
    const wanted = this.host.string("status");
    const current = this.current();
    const status = next(inCall, saved, current, wanted);
    if (status != null) {
      if (inCall) {
        putStored(this.host, "saved", current);
      } else {
        removeStored(this.host, "saved");
      }
      post("discord.set_status", {
        status,
      });
    } else if (!inCall && saved != null) {
      removeStored(this.host, "saved");
    }
  }
}

const plugin = new Active();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
