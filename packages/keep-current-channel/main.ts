import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import { Request } from "../../kit/request";

export const KEY = "previous_room";

/** Whether a room is one the settings remember. */
export function kept(
  room: string,
  dm: boolean,
  thread: boolean,
  includeDms: boolean,
  includeThreads: boolean,
) {
  return room.startsWith("discord:") && (includeDms || !dm) && (includeThreads || !thread);
}

export class KeepCurrentChannel {
  host = new Host();

  /** Restoring is done (or not wanted): from now on a channel opened is remembered. Until then the room Yapfast opens by itself must not overwrite the one kept, as the original's `didStart`. */
  started = false;

  restore() {
    if (this.started) return;
    const saved = getStored(this.host, KEY);
    const filterResult = h.filter(saved, (r) => !h.is_empty(r));
    if (filterResult == null) {
      this.started = true;
      return;
    }
    const room = filterResult;
    if (!this.host.boolean("restore")) {
      this.started = true;
      return;
    }
    const callResult = Request.create("discord.open_room", {
      room,
    }).call();
    if (h.has(callResult, "ok")) {
      this.started = true;
    } else if (
      h.has(callResult, "error") &&
      (() => {
        const message = h.reason(callResult);
        return h.contains(message, "can't see") || h.contains(message, "no room");
      })()
    ) {
      removeStored(this.host, KEY);
      this.started = true;
    }
  }

  remember(room: string, payload: Json) {
    const dm = (h.as_bool(h.get(payload, "dm")) ?? false) || (h.as_bool(h.get(payload, "group")) ?? false);
    const thread = (h.as_bool(h.get(payload, "thread")) ?? false) || h.is_string(h.get(payload, "parent"));
    if (kept(room, dm, thread, this.host.boolean("include_dms"), this.host.boolean("include_threads"))) {
      putStored(this.host, KEY, room);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.restore();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "account_ready") {
      this.restore();
    } else if (kind === "room_selected") {
      if (h.as_bool(h.get(event.payload, "start")) ?? false) return;
      if (!this.started) {
        this.restore();
      }
      let entry;
      let room;
      if (this.started && ((entry = event.room), entry != null) && ((room = entry), true)) {
        const payload = h.clone(event.payload);
        this.remember(room, payload);
      }
    }
  }
}

const plugin = new KeepCurrentChannel();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
