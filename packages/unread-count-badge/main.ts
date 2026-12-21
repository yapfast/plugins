import { register, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";

/** What the badge says: the count, capped at `99+` when asked, `1+` for a room that was unread before the count began. */
export function label(counted: number, limit: boolean) {
  if (counted === 0) return "1+";
  if (limit && counted > 99) {
    return "99+";
  } else {
    return h.to_string(counted);
  }
}

/** Whether a room gets a badge at all. */
export function wanted(muted: boolean, showMuted: boolean, direct: boolean, dms: boolean) {
  return (showMuted || !muted) && (dms || !direct);
}

export class Unread {
  host = new Host();

  /** Messages seen arriving per unread room. */
  counted: Record<string, number> = Object.create(null);

  /** The rooms carrying a badge now. */
  marked: string[] = [];
  open = "";

  withLook() {
    return BadgeLook.parse(this.host.string("look")) ?? "Solid";
  }

  mark(room: string, direct: boolean, muted: boolean) {
    const show = wanted(muted, this.host.boolean("show_muted"), direct, this.host.boolean("dms"));
    if (!show || room === this.open) return this.unmark(room);
    const text = label(h.get(this.counted, room) ?? 0, this.host.boolean("limit"));
    const badge = MemberBadge.create(text, this.host.string("tone")).withLook(this.withLook());
    if (rowsLib.RowMark.room(room).badge(badge).send()) {
      h.insert(this.marked, room);
    }
  }

  unmark(room: string) {
    if (h.remove(this.marked, room)) {
      rowsLib.clear(room).done();
    }
  }

  /** Looks at the sidebar's rooms: an unread one gets its badge, one that was read elsewhere loses its count. */
  refresh() {
    const callResult = Request.create("rooms.list", {}).call();
    if (!(h.has(callResult, "ok") && Array.isArray(callResult.ok))) return;
    const list = callResult.ok;
    for (const room of h.items(list)) {
      const asStrResult = h.as_str(room?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const unread = (h.as_u64(room?.unread) ?? 0) > 0 || (h.as_u64(room?.mentions) ?? 0) > 0;
      if (unread) {
        this.mark(id, h.as_bool(room?.dm) ?? false, h.as_bool(room?.muted) ?? false);
      } else {
        h.remove(this.counted, id);
        this.unmark(id);
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const callSendResult = h.call_send("rooms.selected");
    if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
      const room = callSendResult.ok;
      this.open = h.as_str(room?.id) ?? "";
    }
    this.refresh();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.refresh();
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "room_selected") {
      this.open = event.room ?? "";
      h.remove(this.counted, this.open);
      const open = this.open;
      this.unmark(open);
      this.refresh();
    } else if (kind === "message_create") {
      const nextRoom = event.room;
      if (nextRoom == null) return;
      if (event.own || nextRoom === this.open) return;
      h.increment(this.counted, nextRoom, 1);
      const result = (() => {
        const callSendResult = h.call_send("rooms.get", {
          room: nextRoom,
        });
        if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
          const view = callSendResult.ok;
          return [h.as_bool(view?.dm) ?? false, h.as_bool(view?.muted) ?? false];
        } else {
          return [nextRoom.startsWith("discord:@me"), false];
        }
      })();
      const [direct, muted] = result;
      this.mark(nextRoom, direct, muted);
    }
  }
}

const plugin = new Unread();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
