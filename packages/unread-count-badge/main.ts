import { call, register, setting } from "@yapfast/sdk";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { value, settingsChanges } from "../../kit/replies";
import { RowMark, clear } from "../../kit/rows";

const counts = new Map<string, number>();
const marked = new Set<string>();
let open: string | undefined;
let settingsChanged: ReturnType<typeof settingsChanges>;

function unmark(room: string) {
  if (marked.delete(room)) clear(room).done();
}

function mark(room: string, direct = false, muted = false) {
  if (room === open || (muted && !setting("show_muted", false)) || (direct && !setting("dms", true))) {
    return unmark(room);
  }

  // A room may already have been unread when we started counting.
  const count = counts.get(room);
  const label = !count ? "1+" : count > 99 && setting("limit", false) ? "99+" : String(count);
  const look = BadgeLook.parse(setting("look", "solid")) ?? "Solid";
  const badge = MemberBadge.create(label, setting("tone", "accent")).withLook(look);
  if (RowMark.room(room).badge(badge).send()) marked.add(room);
}

function refresh() {
  const rooms = value(call("rooms.list", {}));
  if (!Array.isArray(rooms)) return;
  for (const { id, unread, mentions, dm, muted } of rooms) {
    if ((unread ?? 0) > 0 || (mentions ?? 0) > 0) {
      mark(id, dm, muted);
    } else {
      counts.delete(id);
      unmark(id);
    }
  }
}

register({
  activate() {
    settingsChanged = settingsChanges();
    open = value(call("rooms.selected"))?.id;
    refresh();
  },
  event(batch) {
    if (settingsChanged(batch)) refresh();
    for (const { kind, room, own } of batch.events) {
      if (kind === "room_selected") {
        open = room;
        if (room) {
          counts.delete(room);
          unmark(room);
        }
        refresh();
      } else if (kind === "message_create" && room && !own && room !== open) {
        counts.set(room, (counts.get(room) ?? 0) + 1);
        const view = value(call("rooms.get", { room }));
        mark(room, view === undefined ? room.startsWith("discord:@me") : view?.dm, view?.muted);
      }
    }
  },
});
