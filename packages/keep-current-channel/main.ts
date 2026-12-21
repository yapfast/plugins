import { call, post, register, setting } from "@yapfast/sdk";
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
// Do not let the startup selection overwrite the saved channel during restoration.
let started = false;

function restore() {
  if (started) return;
  const saved = call("storage.get", {
    key: KEY,
  });
  const room = saved !== "unsupported" && "ok" in saved ? saved.ok : null;
  if (typeof room !== "string" || !room || !setting("restore", true)) {
    started = true;
    return;
  }
  const result = call("discord.open_room", {
    room,
  });
  if (result === "unsupported") return;
  if ("ok" in result) started = true;
  else if ("error" in result && /can't see|no room/.test(result.error.message)) {
    post("storage.delete", {
      key: KEY,
    });
    started = true;
  }
}

register({
  activate() {
    restore();
  },
  event({ events }) {
    for (const { kind, room, payload } of events) {
      if (kind === "account_ready") restore();
      if (kind !== "room_selected" || ("start" in payload && payload.start)) continue;
      restore();
      if (!started || !room) continue;
      const dm = ("dm" in payload && !!payload.dm) || ("group" in payload && !!payload.group);
      const thread =
        ("thread" in payload && payload.thread === true) ||
        ("parent" in payload && typeof payload.parent === "string");
      if (kept(room, dm, thread, setting("include_dms", true), setting("include_threads", true)))
        post("storage.set", {
          key: KEY,
          value: room,
        });
    }
  },
});
